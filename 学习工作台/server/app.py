"""Local HTTP server for the Matrix Theory learning workbench."""

from __future__ import annotations

import json
import hashlib
import mimetypes
import os
import re
import shutil
import subprocess
import sys
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

if __package__ in {None, ""}:
    sys.path.insert(0, str(Path(__file__).resolve().parent))

from db import (  # type: ignore  # noqa: E402
    get_progress,
    get_study_time,
    init_db,
    save_feedback,
    save_lesson_progress,
    save_question_attempt,
    save_study_session,
    set_knowledge_mastery,
)
from deepseek_client import ask_deepseek, provider_status, save_provider_key, test_provider  # type: ignore  # noqa: E402
from ask_context import build_ask_messages  # type: ignore  # noqa: E402


PROJECT_ROOT = Path(__file__).resolve().parents[2]
WORKBENCH_ROOT = PROJECT_ROOT / "学习工作台"
DATA_ROOT = WORKBENCH_ROOT / "data"
DB_PATH = WORKBENCH_ROOT / "storage" / "matrix_learning.db"
ALLOWED_LEVELS = {"未开始", "接触过", "基本掌握", "熟练", "需要复习"}
STATIC_PREFIXES = ("学习工作台", "html讲义", "知识点整理", "矩阵论历年试卷和答案", "课件_按单元划分", "课本_pdf版本", "课本课后习题答案")
STATIC_SUFFIXES = {".html", ".css", ".js", ".png", ".jpg", ".jpeg", ".svg", ".webp", ".ico", ".woff2", ".woff", ".ttf", ".pdf", ".md", ".txt", ".ppt", ".pptx", ".doc", ".docx"}
MATERIAL_ROOTS = {
    "html讲义",
    "知识点整理",
    "矩阵论历年试卷和答案",
    "课件_按单元划分",
    "课本_pdf版本",
    "课本课后习题答案",
}
MATERIAL_SUFFIXES = {".html", ".pdf", ".png", ".jpg", ".jpeg", ".svg", ".webp", ".md", ".txt", ".ppt", ".pptx", ".doc", ".docx"}
OFFICE_SUFFIXES = {".ppt", ".pptx", ".doc", ".docx"}


def load_json(name: str):
    return json.loads((DATA_ROOT / name).read_text(encoding="utf-8"))


def discover_lesson_files() -> dict[str, list[dict[str, object]]]:
    """Find lesson HTML files and report gaps without inventing course metadata."""
    curated = {item["id"]: item for item in load_json("lessons.json")}
    discovered: list[dict[str, object]] = []
    for path in sorted((PROJECT_ROOT / "html讲义").glob("lesson*/lesson*.html")):
        relative = path.relative_to(PROJECT_ROOT).as_posix()
        html = path.read_text(encoding="utf-8", errors="replace")
        question_ids = sorted(set(re.findall(r'data-question-id=["\']([^"\']+)', html)))
        lesson_id = path.parent.name
        discovered.append({"id": lesson_id, "path": relative, "question_ids": question_ids})
    discovered_ids = {item["id"] for item in discovered}
    unregistered = [item for item in discovered if item["id"] not in curated]
    missing_files = [
        {"id": lesson_id, "path": item.get("path", "")}
        for lesson_id, item in curated.items()
        if item.get("path") not in {entry["path"] for entry in discovered}
    ]
    question_mismatches = []
    for item in discovered:
        lesson = curated.get(item["id"])
        if not lesson:
            continue
        expected = sorted(lesson.get("question_ids", []))
        actual = sorted(item["question_ids"])
        if expected != actual:
            question_mismatches.append({"id": item["id"], "expected": expected, "actual": actual})
    return {
        "discovered": discovered,
        "unregistered": unregistered,
        "missing_files": missing_files,
        "question_mismatches": question_mismatches,
    }


def normalize_text(value: str) -> str:
    return re.sub(r"[\s\u3000，。；：、“”‘’（）()【】\[\]{}<>《》,.;:()\\/]+", "", value.lower())


def evaluate_locally(question: dict, answer: str) -> dict:
    text = normalize_text(answer)
    rubric = question.get("rubric", [])
    if not text:
        return {
            "level": "未开始",
            "score": 0,
            "error_types": ["表达"],
            "covered_points": [],
            "missing_points": rubric,
            "next_action": "先写出你的理解，再对照提示补充关键条件。",
            "feedback_source": "local",
        }
    variants = {
        "k不等于零": ["k不等于零", "k≠0", "k!=0", "k非零"],
        "α=0": ["α=0", "alpha=0", "阿尔法=0", "α为0"],
        "b不等于零": ["b不等于零", "b≠0", "b!=0", "b非零"],
    }
    covered = []
    missing = []
    for point in rubric:
        options = variants.get(point, [point])
        if any(normalize_text(option) in text for option in options):
            covered.append(point)
        else:
            missing.append(point)
    score = round(len(covered) / len(rubric) * 100) if rubric else 0
    if score >= 85:
        level = "熟练"
    elif score >= 50:
        level = "基本掌握"
    elif score > 0:
        level = "接触过"
    else:
        level = "需要复习"
    error_types = []
    if missing:
        error_types.append("条件" if question.get("type") in {"proof", "judgment"} else "概念")
    if question.get("type") == "proof" and len(covered) < len(rubric):
        error_types.append("证明")
    if not error_types:
        error_types.append("未发现明显错误")
    next_action = "保持当前表达，并用一道变式题检验。" if level == "熟练" else "补写缺失要点后重新回答。"
    return {
        "level": level,
        "score": score,
        "error_types": list(dict.fromkeys(error_types)),
        "covered_points": covered,
        "missing_points": missing,
        "next_action": next_action,
        "feedback_source": "local",
    }


def evaluate_with_deepseek(question: dict, answer: str) -> dict | None:
    prompt = (
        "请根据题目、评分要点和学习者回答给出严格 JSON。字段必须是："
        "level（只能是未开始、接触过、基本掌握、熟练、需要复习之一）、"
        "score（0到100整数）、error_types（字符串数组）、covered_points（字符串数组）、"
        "missing_points（字符串数组）、next_action（字符串）。不要输出 Markdown。\n\n"
        f"题目：{question['prompt']}\n评分要点：{json.dumps(question.get('rubric', []), ensure_ascii=False)}\n"
        f"学习者回答：{answer[:6000]}"
    )
    result = ask_deepseek([
        {"role": "system", "content": "你是矩阵论课程助教，只依据题目和评分要点评价回答。"},
        {"role": "user", "content": prompt},
    ])
    if not result.get("ok"):
        return None
    raw = str(result.get("answer", "")).strip()
    raw = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw, flags=re.IGNORECASE)
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        return None
    required = {"level", "score", "error_types", "covered_points", "missing_points", "next_action"}
    if not isinstance(parsed, dict) or not required.issubset(parsed):
        return None
    if not isinstance(parsed["level"], str) or parsed["level"] not in ALLOWED_LEVELS:
        return None
    try:
        parsed["score"] = max(0, min(100, int(parsed["score"])))
    except (TypeError, ValueError):
        return None
    for key in ("error_types", "covered_points", "missing_points"):
        if not isinstance(parsed[key], list):
            return None
    parsed["feedback_source"] = result["provider"]
    return parsed


def safe_path(relative: str) -> Path:
    relative = unquote(relative or ".")
    raw_parts = Path(relative.replace("\\", "/")).parts
    if Path(relative).is_absolute() or ".." in raw_parts:
        raise PermissionError("unsafe path")
    candidate = (PROJECT_ROOT / relative).resolve()
    try:
        candidate.relative_to(PROJECT_ROOT)
    except ValueError as exc:
        raise PermissionError("path outside project root") from exc
    return candidate


def is_visible_material(relative: str, path: Path) -> bool:
    """Keep the tree focused on learner-facing materials, not project internals."""
    parts = Path(relative.replace("\\", "/")).parts
    if not parts:
        return False
    if len(parts) == 1:
        return parts[0] in MATERIAL_ROOTS
    if parts[0] == "html讲义":
        # The lesson folders and their figures are materials. Shared CSS, templates,
        # workflow notes and agent instructions are implementation details.
        if len(parts) == 2:
            return path.is_dir() and parts[1].startswith("lesson")
        if parts[1].startswith("lesson"):
            return not any(item in {"AGENTS.md", "workflow.md", "css", "_templates"} for item in parts[2:])
        return False
    return path.name not in {"AGENTS.md", "MEMORY.md", "workflow.md"} and not path.name.startswith(".")


def is_material_file(relative: str, path: Path) -> bool:
    return path.is_file() and is_visible_material(relative, path) and path.suffix.lower() in MATERIAL_SUFFIXES


def tree_node(path: Path, relative: str, include_children: bool = True) -> dict:
    lesson_paths = {item["path"] for item in load_json("lessons.json")}
    node = {
        "path": relative.replace("\\", "/"),
        "name": path.name or PROJECT_ROOT.name,
        "kind": "directory" if path.is_dir() else "file",
        "openable": path.is_file() and (relative in lesson_paths or is_material_file(relative, path)),
        "has_children": path.is_dir(),
    }
    if path.is_dir() and include_children:
        children = []
        for child in sorted(path.iterdir(), key=lambda item: (not item.is_dir(), item.name.lower())):
            if child.name.startswith(".") or child.name in {"__pycache__", "storage"}:
                continue
            child_relative = child.relative_to(PROJECT_ROOT).as_posix()
            if not is_visible_material(child_relative, child):
                continue
            children.append(tree_node(child, child_relative, include_children=False))
        node["children"] = children
    return node


def json_bytes(payload: dict, status: int = HTTPStatus.OK) -> tuple[int, bytes]:
    return status, json.dumps(payload, ensure_ascii=False).encode("utf-8")


class WorkbenchHandler(BaseHTTPRequestHandler):
    server_version = "MatrixWorkbench/0.1"

    def log_message(self, format: str, *args) -> None:
        print(f"[{self.log_date_time_string()}] {format % args}")

    def send_json(self, payload: dict, status: int = HTTPStatus.OK) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_payload(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length > 2_000_000:
            raise ValueError("payload too large")
        raw = self.rfile.read(length).decode("utf-8")
        payload = json.loads(raw or "{}")
        if not isinstance(payload, dict):
            raise ValueError("请求体必须是 JSON 对象。")
        return payload

    def allow_local_ai_request(self) -> bool:
        port = self.server.server_port
        hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
        if port == 80:
            hosts.update({"127.0.0.1", "localhost"})
        host = self.headers.get("Host")
        origin = self.headers.get("Origin")
        if host in hosts and (origin is None or origin == f"http://{host}"):
            return True
        self.send_json({"error": {"code": "ORIGIN_FORBIDDEN", "message": "请从本机工作台打开 AI 功能。"}}, HTTPStatus.FORBIDDEN)
        return False

    def do_GET(self) -> None:
        parsed = urlsplit(self.path)
        if parsed.path == "/api/ai-settings":
            if self.allow_local_ai_request():
                try:
                    self.send_json({"ok": True, "providers": provider_status()})
                except (OSError, ValueError):
                    self.send_json({"error": {"code": "API_SETTINGS_ERROR", "message": "无法读取已保存的 API 设置。"}}, HTTPStatus.INTERNAL_SERVER_ERROR)
            return
        try:
            if parsed.path == "/api/workspace-tree":
                query = parse_qs(parsed.query)
                requested = query.get("path", ["."])[0]
                target = safe_path(requested)
                if not target.exists() or not target.is_dir():
                    self.send_json({"error": {"code": "NOT_DIRECTORY", "message": "目录不存在。"}}, HTTPStatus.NOT_FOUND)
                    return
                relative = target.relative_to(PROJECT_ROOT).as_posix() if target != PROJECT_ROOT else "."
                self.send_json(tree_node(target, relative, include_children=True))
                return
            if parsed.path == "/api/progress":
                progress = get_progress(DB_PATH)
                progress["study_time"] = get_study_time(DB_PATH)
                self.send_json({"ok": True, **progress})
                return
            if parsed.path == "/api/knowledge":
                self.send_json({"ok": True, "knowledge": load_json("knowledge.json")})
                return
            if parsed.path == "/api/chapters":
                self.send_json({"ok": True, "chapters": load_json("chapters.json")})
                return
            if parsed.path == "/api/lessons":
                self.send_json({"ok": True, "lessons": load_json("lessons.json"), "catalog_diagnostics": discover_lesson_files()})
                return
            self.serve_static(parsed.path)
        except PermissionError:
            self.send_json({"error": {"code": "PATH_FORBIDDEN", "message": "不能访问项目根目录之外的路径。"}}, HTTPStatus.FORBIDDEN)
        except FileNotFoundError:
            self.send_json({"error": {"code": "NOT_FOUND", "message": "请求的文件不存在。"}}, HTTPStatus.NOT_FOUND)
        except Exception as exc:
            self.send_json({"error": {"code": "SERVER_ERROR", "message": str(exc)}}, HTTPStatus.INTERNAL_SERVER_ERROR)

    def serve_static(self, url_path: str) -> None:
        relative = unquote(url_path.lstrip("/"))
        if not relative or relative.endswith("/"):
            relative = f"{relative}index.html" if relative else "学习工作台/index.html"
        target = safe_path(relative)
        if not target.is_file():
            raise FileNotFoundError(relative)
        parts = Path(relative.replace("\\", "/")).parts
        if not parts or parts[0] not in STATIC_PREFIXES or target.suffix.lower() not in STATIC_SUFFIXES:
            raise PermissionError("static file type is not allowed")
        suffix = target.suffix.lower()
        if suffix in OFFICE_SUFFIXES:
            body = self.office_preview_bytes(target, relative)
            content_type = "application/pdf"
        else:
            body = target.read_bytes()
            content_type = mimetypes.guess_type(str(target))[0] or "application/octet-stream"
        if target.suffix.lower() == ".js":
            content_type = "text/javascript"
        if suffix == ".md":
            content_type = "text/plain"
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", f"{content_type}; charset=utf-8" if content_type.startswith("text/") else content_type)
        self.send_header("Content-Length", str(len(body)))
        # The workbench is served from a local process that gets edited and restarted;
        # never let the browser keep a stale app.js or bridge script.
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(body)

    @staticmethod
    def office_preview_bytes(source: Path, relative: str) -> bytes:
        """Convert legacy Office material to a temporary PDF for in-workbench viewing."""
        preview_root = WORKBENCH_ROOT / "storage" / "material-previews"
        preview_root.mkdir(parents=True, exist_ok=True)
        digest = hashlib.sha256(relative.encode("utf-8")).hexdigest()[:16]
        preview = preview_root / f"{digest}.pdf"
        if not preview.exists() or preview.stat().st_mtime < source.stat().st_mtime:
            soffice_candidates = (
                "/Applications/LibreOffice.app/Contents/MacOS/soffice",
                str(Path.home() / "Applications/LibreOffice.app/Contents/MacOS/soffice"),
                "soffice",
                r"D:\LibreOffice\program\soffice.exe",
                r"D:\LibreOffice\program\soffice.com",
            )
            soffice = next(
                (executable for candidate in soffice_candidates
                 if (executable := shutil.which(candidate)) is not None),
                None,
            )
            if soffice is None:
                raise FileNotFoundError("未找到 LibreOffice，暂时无法预览 Office 课件。")
            profile = preview_root / "lo-profile"
            profile.mkdir(exist_ok=True)
            output_dir = preview_root / f"tmp-{digest}"
            output_dir.mkdir(exist_ok=True)
            try:
                result = subprocess.run(
                    [
                        str(soffice),
                        f"-env:UserInstallation={profile.as_uri()}",
                        "--headless",
                        "--convert-to",
                        "pdf",
                        "--outdir",
                        str(output_dir),
                        str(source),
                    ],
                    capture_output=True,
                    timeout=90,
                    check=False,
                )
                generated = output_dir / f"{source.stem}.pdf"
                if result.returncode != 0 or not generated.exists():
                    detail = (result.stderr or result.stdout).decode("utf-8", errors="replace").strip()
                    raise RuntimeError(detail or "LibreOffice 转换失败。")
                shutil.copyfile(generated, preview)
            finally:
                shutil.rmtree(output_dir, ignore_errors=True)
        return preview.read_bytes()

    def update_ai_settings(self, test: bool) -> None:
        if not self.allow_local_ai_request():
            return
        if self.headers.get_content_type() != "application/json":
            self.send_json({"error": {"code": "INVALID_CONTENT_TYPE", "message": "API 设置需要 JSON 请求。"}}, HTTPStatus.UNSUPPORTED_MEDIA_TYPE)
            return
        try:
            payload = self.read_payload()
            provider = payload.get("provider")
            if test:
                result = test_provider(provider, payload.get("key", ""))
                self.send_json(result, HTTPStatus.OK if result["ok"] else HTTPStatus.SERVICE_UNAVAILABLE)
            else:
                self.send_json({"ok": True, "providers": save_provider_key(provider, payload.get("key"))})
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.send_json({"error": {"code": "INVALID_SETTINGS", "message": "无法读取 API 设置请求。"}}, HTTPStatus.BAD_REQUEST)
        except ValueError as exc:
            self.send_json({"error": {"code": "INVALID_SETTINGS", "message": str(exc)}}, HTTPStatus.BAD_REQUEST)
        except OSError:
            self.send_json({"error": {"code": "API_SETTINGS_ERROR", "message": "无法访问本机 API 设置。"}}, HTTPStatus.INTERNAL_SERVER_ERROR)

    def do_POST(self) -> None:
        parsed = urlsplit(self.path)
        if parsed.path in {"/api/ai-settings", "/api/ai-settings/test"}:
            self.update_ai_settings(test=parsed.path.endswith("/test"))
            return
        if parsed.path in {"/api/progress/attempt", "/api/evaluate-answer", "/api/ask"} and not self.allow_local_ai_request():
            return
        try:
            payload = self.read_payload()
            if parsed.path == "/api/progress/lesson":
                lesson_ids = {item["id"] for item in load_json("lessons.json")}
                if str(payload.get("lesson_id", "")) not in lesson_ids:
                    self.send_json({"error": {"code": "LESSON_NOT_FOUND", "message": "讲义不存在。"}}, HTTPStatus.NOT_FOUND)
                    return
                save_lesson_progress(DB_PATH, payload)
                self.send_json({"ok": True, "progress": get_progress(DB_PATH)})
                return
            if parsed.path == "/api/study-sessions":
                result = save_study_session(DB_PATH, payload)
                self.send_json({"ok": True, **result})
                return
            if parsed.path == "/api/progress/knowledge":
                level = str(payload.get("level", ""))
                knowledge_ids = {item["id"] for item in load_json("knowledge.json")}
                if str(payload.get("knowledge_id", "")) not in knowledge_ids:
                    self.send_json({"error": {"code": "KNOWLEDGE_NOT_FOUND", "message": "知识点不存在。"}}, HTTPStatus.NOT_FOUND)
                    return
                if level not in ALLOWED_LEVELS:
                    self.send_json({"error": {"code": "INVALID_LEVEL", "message": "掌握等级无效。"}}, HTTPStatus.BAD_REQUEST)
                    return
                set_knowledge_mastery(DB_PATH, payload)
                self.send_json({"ok": True, "progress": get_progress(DB_PATH)})
                return
            if parsed.path in {"/api/progress/attempt", "/api/evaluate-answer"}:
                question_id = str(payload.get("question_id", ""))
                question = next((item for item in load_json("questions.json") if item["id"] == question_id), None)
                if not question:
                    self.send_json({"error": {"code": "QUESTION_NOT_FOUND", "message": "问答题不存在。"}}, HTTPStatus.NOT_FOUND)
                    return
                answer = str(payload.get("answer", ""))
                attempt_id = save_question_attempt(DB_PATH, {"question_id": question_id, "answer": answer})
                feedback = evaluate_with_deepseek(question, answer) or evaluate_locally(question, answer)
                save_feedback(DB_PATH, attempt_id, question_id, feedback)
                for knowledge_id in question.get("knowledge_ids", []):
                    set_knowledge_mastery(DB_PATH, {"knowledge_id": knowledge_id, "level": feedback["level"], "evidence_question_id": question_id})
                self.send_json({"ok": True, "attempt_id": attempt_id, "feedback": feedback, "progress": get_progress(DB_PATH)})
                return
            if parsed.path == "/api/ask":
                selected_text = str(payload.get("selected_text", "")).strip()
                question = str(payload.get("question", "")).strip()
                context = payload.get("context") if isinstance(payload.get("context"), dict) else {}
                has_context = bool(
                    context.get("lesson_title")
                    or context.get("section_text")
                    or context.get("outline")
                    or context.get("heading_path")
                )
                if not question:
                    self.send_json({"error": {"code": "ASK_INPUT_REQUIRED", "message": "请先输入问题。"}}, HTTPStatus.BAD_REQUEST)
                    return
                if not selected_text and not has_context:
                    self.send_json(
                        {"error": {"code": "ASK_CONTEXT_REQUIRED", "message": "请先打开一份讲义，或在讲义中划选一段文字。"}},
                        HTTPStatus.BAD_REQUEST,
                    )
                    return
                messages, context_block = build_ask_messages(payload)
                result = ask_deepseek(messages)
                status = HTTPStatus.OK if result.get("ok") else HTTPStatus.SERVICE_UNAVAILABLE
                if result.get("ok"):
                    result["context"] = {
                        "chars": sum(len(item["content"]) for item in messages),
                        "block_chars": len(context_block),
                        "turns": max(0, len(messages) - 2),
                        "has_selection": bool(selected_text),
                    }
                self.send_json(result, status)
                return
            self.send_json({"error": {"code": "NOT_FOUND", "message": "接口不存在。"}}, HTTPStatus.NOT_FOUND)
        except (ValueError, KeyError, json.JSONDecodeError) as exc:
            self.send_json({"error": {"code": "BAD_REQUEST", "message": str(exc)}}, HTTPStatus.BAD_REQUEST)
        except Exception as exc:
            self.send_json({"error": {"code": "SERVER_ERROR", "message": str(exc)}}, HTTPStatus.INTERNAL_SERVER_ERROR)


def main() -> None:
    port = int(os.environ.get("WORKBENCH_PORT", "8765"))
    init_db(DB_PATH)
    server = ThreadingHTTPServer(("127.0.0.1", port), WorkbenchHandler)
    print(f"Matrix workbench running at http://127.0.0.1:{port}/学习工作台/")
    try:
        if os.environ.get("WORKBENCH_OPEN_BROWSER") == "1":
            webbrowser.open(f"http://127.0.0.1:{port}/")
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping Matrix workbench")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
