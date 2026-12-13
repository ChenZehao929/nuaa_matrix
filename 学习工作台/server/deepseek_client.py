"""DeepSeek requests through TokenRouter or the official API."""

from __future__ import annotations

import http.client
import json
import os
import tempfile
import urllib.error
import urllib.request
from pathlib import Path
from threading import Lock
from typing import Any

DEFAULT_MODEL = "deepseek-v4-flash"
PROVIDER_NAMES = {"tokenrouter": "TokenRouter 中转", "deepseek_official": "DeepSeek 官方"}
KEY_VARIABLES = {"tokenrouter": "TOKENROUTER_API_KEY", "deepseek_official": "DEEPSEEK_API_KEY"}
KEYS_PATH = Path.home() / ".matrix-workbench" / "api-keys.json"
_keys_lock = Lock()


def _read_saved_keys() -> dict[str, str]:
    try:
        saved = json.loads(KEYS_PATH.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}
    if not isinstance(saved, dict) or any(not isinstance(value, str) for value in saved.values()):
        raise ValueError("Invalid API settings")
    return saved


def _get_keys() -> dict[str, str]:
    saved = _read_saved_keys()
    return {provider: saved.get(provider, os.environ.get(variable, "").strip()) for provider, variable in KEY_VARIABLES.items()}


def provider_status() -> dict[str, bool]:
    return {provider: bool(key) for provider, key in _get_keys().items()}


def validate_provider_key(provider: str, value: object) -> str:
    if not isinstance(provider, str) or provider not in PROVIDER_NAMES:
        raise ValueError("请选择中转站或 DeepSeek 官方。")
    if not isinstance(value, str):
        raise ValueError("请输入 API Key。")
    key = value.strip()
    if len(key) > 512 or any(not 33 <= ord(char) <= 126 for char in key):
        raise ValueError("API Key 格式有误，请检查是否多复制了空格或其他字符。")
    return key


def save_provider_key(provider: str, value: object) -> dict[str, bool]:
    key = validate_provider_key(provider, value)
    with _keys_lock:
        saved = _read_saved_keys()
        saved[provider] = key
        KEYS_PATH.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=KEYS_PATH.parent, delete=False) as file:
            temporary_path = Path(file.name)
            try:
                json.dump(saved, file)
                file.close()
                temporary_path.replace(KEYS_PATH)
            finally:
                temporary_path.unlink(missing_ok=True)
        return provider_status()


def _error(code: str, message: str) -> dict[str, Any]:
    return {"ok": False, "error": {"code": code, "message": message}}


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        # A credential is only valid for its configured provider.
        return None


_opener = urllib.request.build_opener(_NoRedirect())


def _request(provider: str, key: str, messages: list[dict[str, str]], timeout: float, test: bool = False) -> dict[str, Any]:
    name = PROVIDER_NAMES[provider]
    if provider == "tokenrouter":
        root = (os.environ.get("TOKENROUTER_BASE_URL") or "https://moonup.dev/v1").strip().rstrip("/")
        endpoint = root if root.endswith("/responses") else f"{root}/responses"
        payload = {
            "model": os.environ.get("TOKENROUTER_MODEL") or DEFAULT_MODEL,
            "input": messages,
            "store": False,
            "max_output_tokens": 512 if test else 4096,
        }
    else:
        endpoint = "https://api.deepseek.com/chat/completions"
        payload = {
            "model": os.environ.get("DEEPSEEK_MODEL") or DEFAULT_MODEL,
            "messages": messages,
            "max_tokens": 32 if test else 4096,
        }
        if test:
            payload["thinking"] = {"type": "disabled"}

    try:
        request = urllib.request.Request(
            endpoint,
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {key}"},
            method="POST",
        )
        with _opener.open(request, timeout=timeout) as response:
            parsed = json.load(response)
        if provider == "tokenrouter":
            answer = "\n".join(
                part["text"]
                for item in parsed.get("output", [])
                if item.get("type") == "message" and item.get("role") == "assistant"
                for part in item.get("content", [])
                if part.get("type") == "output_text" and isinstance(part.get("text"), str)
            ).strip()
        else:
            choices = parsed.get("choices") or [{}]
            answer = choices[0].get("message", {}).get("content")

        if not isinstance(answer, str) or not answer.strip():
            return _error("API_EMPTY_RESPONSE", f"{name}返回了空答案。")
        return {"ok": True, "answer": answer.strip(), "provider": provider, "model": parsed.get("model", payload["model"]), "usage": parsed.get("usage")}
    except urllib.error.HTTPError as exc:
        exc.close()
        if exc.code in {401, 403}:
            return _error("API_AUTH_ERROR", f"{name}的 API Key 无效或无权访问该模型。")
        if exc.code == 402:
            return _error("API_BALANCE", f"{name}余额不足。")
        if exc.code == 429:
            return _error("API_RATE_LIMIT", f"{name}请求达到频率限制。")
        return _error("API_HTTP_ERROR", f"{name}返回 HTTP {exc.code}。")
    except TimeoutError:
        return _error("API_TIMEOUT", f"{name}请求超时。")
    except (OSError, http.client.HTTPException):
        return _error("API_NETWORK_ERROR", f"无法连接{name}。")
    except (ValueError, TypeError, AttributeError, KeyError, IndexError):
        return _error("API_INVALID_RESPONSE", f"{name}返回的内容无法解析。")


def test_provider(provider: str, value: object = "") -> dict[str, Any]:
    key = validate_provider_key(provider, value) or _get_keys()[provider]
    if not key:
        return _error("API_KEY_MISSING", "请输入 API Key，再测试连接。")
    messages = [{"role": "user", "content": "Reply with just OK."}]
    result = _request(provider, key, messages, timeout=15, test=True)
    if result["ok"]:
        return {"ok": True}
    return result


def ask_deepseek(messages: list[dict[str, str]]) -> dict[str, Any]:
    try:
        keys = _get_keys()
    except (OSError, ValueError):
        return _error("API_SETTINGS_ERROR", "无法读取已保存的 API 设置。")

    failures = []
    for provider, key in keys.items():
        if not key:
            continue
        timeout = 20 if provider == "tokenrouter" and keys["deepseek_official"] else 30
        result = _request(provider, key, messages, timeout=timeout)
        if result["ok"]:
            result["fallback"] = bool(failures)
            return result
        failures.append(result["error"])

    if failures:
        return _error(failures[-1]["code"], " ".join(error["message"] for error in failures))
    return _error("API_KEY_MISSING", "请在「API 设置」中添加中转站或 DeepSeek 官方 API Key。")
