"""SQLite persistence for the local Matrix Theory learning workbench."""

from __future__ import annotations

import json
import random
import sqlite3
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any


SCHEMA = """
CREATE TABLE IF NOT EXISTS lesson_progress (
    lesson_id TEXT PRIMARY KEY,
    status TEXT NOT NULL DEFAULT 'not_started',
    scroll_top REAL NOT NULL DEFAULT 0,
    started_at TEXT,
    completed_at TEXT,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS question_attempts (
    id TEXT PRIMARY KEY,
    question_id TEXT NOT NULL,
    answer TEXT NOT NULL,
    attempt_number INTEGER NOT NULL DEFAULT 1,
    submitted_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS question_feedback (
    attempt_id TEXT PRIMARY KEY,
    question_id TEXT NOT NULL,
    level TEXT NOT NULL,
    score INTEGER NOT NULL,
    error_types TEXT NOT NULL,
    covered_points TEXT NOT NULL,
    missing_points TEXT NOT NULL,
    next_action TEXT NOT NULL,
    feedback_source TEXT NOT NULL DEFAULT 'local',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS knowledge_mastery (
    knowledge_id TEXT PRIMARY KEY,
    level TEXT NOT NULL DEFAULT '未开始',
    evidence_question_id TEXT,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS review_tasks (
    id TEXT PRIMARY KEY,
    knowledge_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    due_at TEXT NOT NULL,
    completed_at TEXT
);

CREATE TABLE IF NOT EXISTS chat_sessions (
    id TEXT PRIMARY KEY,
    lesson_path TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS study_sessions (
    id TEXT PRIMARY KEY,
    mode TEXT NOT NULL CHECK (mode IN ('focus', 'break')),
    started_at TEXT NOT NULL,
    ended_at TEXT NOT NULL,
    duration_seconds INTEGER NOT NULL CHECK (duration_seconds >= 0),
    completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
    outcome TEXT NOT NULL DEFAULT 'incomplete' CHECK (outcome IN ('success', 'failed', 'incomplete')),
    tomato_weight_grams REAL,
    client_token TEXT,
    created_at TEXT NOT NULL
);
"""


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _parse_iso_timestamp(value: Any, field_name: str) -> datetime:
    raw = str(value or "").strip()
    if not raw:
        raise ValueError(f"{field_name} 不能为空。")
    try:
        parsed = datetime.fromisoformat(raw.replace("Z", "+00:00"))
    except ValueError as exc:
        raise ValueError(f"{field_name} 不是有效的 ISO 时间。") from exc
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def generate_tomato_weight(
    duration_seconds: int,
    mode: str = "focus",
    completed: bool = True,
    outcome: str = "success",
) -> float | None:
    """Generate one bounded, lightly varied tomato weight for a success or withered focus session."""
    minimum_seconds = 1 if outcome == "failed" else 60
    if mode != "focus" or outcome not in {"success", "failed"} or duration_seconds < minimum_seconds:
        return None
    minutes = max(1, (duration_seconds + 30) // 60)
    base_weight = 4 + 0.95 * minutes
    variation = random.SystemRandom().gauss(0, base_weight * 0.12)
    return round(max(4, min(55, base_weight + variation)), 1)


class _ClosingConnection(sqlite3.Connection):
    """Commit or roll back, then release the file handle when used as a context manager."""

    def __exit__(self, exc_type: Any, exc_value: Any, traceback: Any) -> bool:
        try:
            return super().__exit__(exc_type, exc_value, traceback)
        finally:
            self.close()


def connect(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(str(db_path), factory=_ClosingConnection)
    connection.row_factory = sqlite3.Row
    return connection


def init_db(db_path: Path) -> None:
    with connect(db_path) as connection:
        connection.executescript(SCHEMA)
        columns = {row[1] for row in connection.execute("PRAGMA table_info(study_sessions)").fetchall()}
        if "client_token" not in columns:
            connection.execute("ALTER TABLE study_sessions ADD COLUMN client_token TEXT")
        if "outcome" not in columns:
            connection.execute("ALTER TABLE study_sessions ADD COLUMN outcome TEXT NOT NULL DEFAULT 'incomplete'")
        connection.execute("UPDATE study_sessions SET outcome = 'success' WHERE completed = 1 AND outcome != 'success'")
        duplicate_tokens = connection.execute(
            "SELECT client_token FROM study_sessions "
            "WHERE client_token IS NOT NULL GROUP BY client_token HAVING COUNT(*) > 1"
        ).fetchall()
        for duplicate in duplicate_tokens:
            connection.execute(
                "UPDATE study_sessions SET client_token = client_token || '|legacy-' || rowid "
                "WHERE client_token = ? AND rowid NOT IN "
                "(SELECT MIN(rowid) FROM study_sessions WHERE client_token = ?)",
                (duplicate[0], duplicate[0]),
            )
        connection.execute(
            "CREATE UNIQUE INDEX IF NOT EXISTS idx_study_sessions_client_token "
            "ON study_sessions(client_token) WHERE client_token IS NOT NULL"
        )
        # Older versions recorded the duration and chart data for failed focus
        # sessions but left their tomato weight empty. Backfill those rows once
        # so existing withered tomatoes also appear in the garden.
        missing_failed = connection.execute(
            "SELECT id, duration_seconds FROM study_sessions "
            "WHERE mode = 'focus' AND outcome = 'failed' "
            "AND duration_seconds > 0 AND tomato_weight_grams IS NULL"
        ).fetchall()
        for row in missing_failed:
            connection.execute(
                "UPDATE study_sessions SET tomato_weight_grams = ? WHERE id = ?",
                (generate_tomato_weight(int(row["duration_seconds"]), "focus", False, "failed"), row["id"]),
            )


def _rows(connection: sqlite3.Connection, query: str, params: tuple[Any, ...] = ()) -> list[dict[str, Any]]:
    return [dict(row) for row in connection.execute(query, params).fetchall()]


def get_progress(db_path: Path) -> dict[str, Any]:
    with connect(db_path) as connection:
        lessons = _rows(connection, "SELECT * FROM lesson_progress ORDER BY lesson_id")
        attempts = _rows(
            connection,
            "SELECT id, question_id, answer, attempt_number, submitted_at FROM question_attempts ORDER BY submitted_at DESC",
        )
        feedback = _rows(connection, "SELECT * FROM question_feedback ORDER BY created_at DESC")
        mastery = _rows(connection, "SELECT * FROM knowledge_mastery ORDER BY knowledge_id")
        reviews = _rows(
            connection,
            "SELECT * FROM review_tasks WHERE completed_at IS NULL ORDER BY due_at, knowledge_id",
        )
    for row in feedback:
        for key in ("error_types", "covered_points", "missing_points"):
            row[key] = json.loads(row[key])
    return {
        "lessons": lessons,
        "attempts": attempts,
        "feedback": feedback,
        "mastery": mastery,
        "reviews": reviews,
    }


def get_study_time(db_path: Path, now: datetime | None = None) -> dict[str, Any]:
    reference = now or datetime.now().astimezone()
    if reference.tzinfo is None:
        reference = reference.replace(tzinfo=timezone.utc)
    local_reference = reference.astimezone()
    today = local_reference.date()
    start_day = today - timedelta(days=6)
    with connect(db_path) as connection:
        rows = _rows(
            connection,
            "SELECT * FROM study_sessions WHERE mode = 'focus' ORDER BY created_at DESC",
        )
    daily_totals = {
        start_day + timedelta(days=offset): {"seconds": 0, "success_seconds": 0, "failed_seconds": 0}
        for offset in range(7)
    }
    total_seconds = 0
    today_seconds = 0
    focus_sessions = 0
    failed_sessions = 0
    recent_sessions = []
    total_weight = 0.0
    tomato_count = 0
    for row in rows:
        duration = int(row["duration_seconds"])
        total_seconds += duration
        started_at = _parse_iso_timestamp(row["started_at"], "started_at").astimezone()
        session_day = started_at.date()
        if start_day <= session_day <= today:
            daily_totals[session_day]["seconds"] += duration
            if row.get("outcome") == "failed":
                daily_totals[session_day]["failed_seconds"] += duration
            elif row.get("completed"):
                daily_totals[session_day]["success_seconds"] += duration
        if session_day == today:
            today_seconds += duration
        if row["completed"] and duration >= 60:
            focus_sessions += 1
        if row.get("outcome") == "failed" and duration > 0:
            failed_sessions += 1
        if row.get("outcome") in {"success", "failed"} and duration > 0:
            if row.get("tomato_weight_grams") is not None:
                total_weight += float(row["tomato_weight_grams"])
                tomato_count += 1
            if row.get("tomato_weight_grams") is not None and len(recent_sessions) < 12:
                recent_sessions.append(
                    {
                        "id": row["id"],
                        "started_at": row["started_at"],
                        "duration_seconds": duration,
                        "completed": bool(row["completed"]),
                        "outcome": row.get("outcome") or ("success" if row["completed"] else "incomplete"),
                        "tomato_weight_grams": row["tomato_weight_grams"],
                    }
                )
    return {
        "total_seconds": total_seconds,
        "today_seconds": today_seconds,
        "focus_sessions": focus_sessions,
        "failed_sessions": failed_sessions,
        "average_weight_grams": round(total_weight / tomato_count, 1) if tomato_count else None,
        "recent_sessions": recent_sessions,
        "daily_seconds": [
            {"date": day.isoformat(), **daily_totals[day]}
            for day in sorted(daily_totals)
        ],
    }


def save_study_session(db_path: Path, payload: dict[str, Any]) -> dict[str, Any]:
    mode = str(payload.get("mode", "")).strip()
    if mode not in {"focus", "break"}:
        raise ValueError("mode 必须是 focus 或 break。")
    raw_duration = payload.get("duration_seconds")
    if isinstance(raw_duration, bool) or not isinstance(raw_duration, int):
        raise ValueError("duration_seconds 必须是整数。")
    try:
        duration_seconds = int(raw_duration)
    except (TypeError, ValueError) as exc:
        raise ValueError("duration_seconds 必须是整数。") from exc
    if duration_seconds < 0 or duration_seconds > 24 * 60 * 60:
        raise ValueError("duration_seconds 必须在 0 到 86400 秒之间。")
    started_at = _parse_iso_timestamp(payload.get("started_at"), "started_at")
    ended_at = _parse_iso_timestamp(payload.get("ended_at"), "ended_at")
    if ended_at < started_at:
        raise ValueError("ended_at 不能早于 started_at。")
    completed = payload.get("completed", False)
    if not isinstance(completed, bool):
        raise ValueError("completed 必须是布尔值。")
    requested_outcome = str(payload.get("outcome", "")).strip().lower()
    if requested_outcome not in {"", "success", "failed", "incomplete"}:
        raise ValueError("outcome 必须是 success、failed 或 incomplete。")
    outcome = "success" if completed else (requested_outcome or "incomplete")
    if mode == "break":
        outcome = "incomplete"
    session_id = uuid.uuid4().hex
    created_at = now_iso()
    weight = generate_tomato_weight(duration_seconds, mode, completed, outcome)
    client_token = str(payload.get("client_token") or f"{mode}|{started_at.isoformat()}|{ended_at.isoformat()}|{duration_seconds}|{int(completed)}|{outcome}")
    with connect(db_path) as connection:
        existing = connection.execute(
            "SELECT * FROM study_sessions WHERE client_token = ?",
            (client_token,),
        ).fetchone()
        if existing:
            existing_session = dict(existing)
            existing_session["completed"] = bool(existing_session["completed"])
            existing_session.pop("client_token", None)
            existing_weight = existing_session.get("tomato_weight_grams")
            return {
                "session": existing_session,
                "tomato": None if existing_weight is None else {"weight_grams": existing_weight},
                "study_time": get_study_time(db_path),
            }
        try:
            connection.execute(
                """
                INSERT INTO study_sessions(
                  id, mode, started_at, ended_at, duration_seconds,
              completed, outcome, tomato_weight_grams, client_token, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    session_id,
                    mode,
                    started_at.isoformat(),
                    ended_at.isoformat(),
                    duration_seconds,
                    int(completed),
                    outcome,
                    weight,
                    client_token,
                    created_at,
                ),
            )
        except sqlite3.IntegrityError as exc:
            if "client_token" not in str(exc):
                raise
            existing = connection.execute(
                "SELECT * FROM study_sessions WHERE client_token = ?",
                (client_token,),
            ).fetchone()
            if not existing:
                raise
            existing_session = dict(existing)
            existing_session["completed"] = bool(existing_session["completed"])
            existing_session.pop("client_token", None)
            existing_weight = existing_session.get("tomato_weight_grams")
            return {
                "session": existing_session,
                "tomato": None if existing_weight is None else {"weight_grams": existing_weight},
                "study_time": get_study_time(db_path),
            }
    session = {
        "id": session_id,
        "mode": mode,
        "started_at": started_at.isoformat(),
        "ended_at": ended_at.isoformat(),
        "duration_seconds": duration_seconds,
        "completed": completed,
        "outcome": outcome,
        "tomato_weight_grams": weight,
        "client_token": client_token,
        "created_at": created_at,
    }
    tomato = None if weight is None else {"weight_grams": weight}
    return {"session": session, "tomato": tomato, "study_time": get_study_time(db_path)}


def save_lesson_progress(db_path: Path, payload: dict[str, Any]) -> None:
    lesson_id = str(payload["lesson_id"])
    status = str(payload.get("status", "reading"))
    scroll_top = float(payload.get("scroll_top", 0))
    timestamp = now_iso()
    started_at = timestamp if status in {"reading", "completed"} else None
    completed_at = timestamp if status == "completed" else None
    with connect(db_path) as connection:
        existing = connection.execute(
            "SELECT status, started_at, completed_at FROM lesson_progress WHERE lesson_id = ?",
            (lesson_id,),
        ).fetchone()
        if existing:
            # Completion is monotonic: reopening a finished lesson may update
            # its scroll position, but must never turn it back into reading.
            if existing["status"] == "completed" and status != "completed":
                status = "completed"
            started_at = existing["started_at"] or started_at
            completed_at = completed_at or existing["completed_at"]
        connection.execute(
            """
            INSERT INTO lesson_progress(lesson_id, status, scroll_top, started_at, completed_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(lesson_id) DO UPDATE SET
              status=excluded.status,
              scroll_top=excluded.scroll_top,
              started_at=excluded.started_at,
              completed_at=excluded.completed_at,
              updated_at=excluded.updated_at
            """,
            (lesson_id, status, scroll_top, started_at, completed_at, timestamp),
        )


def save_question_attempt(db_path: Path, payload: dict[str, Any]) -> str:
    question_id = str(payload["question_id"])
    answer = str(payload.get("answer", ""))
    attempt_id = uuid.uuid4().hex
    timestamp = now_iso()
    with connect(db_path) as connection:
        count = connection.execute(
            "SELECT COUNT(*) AS count FROM question_attempts WHERE question_id = ?",
            (question_id,),
        ).fetchone()["count"]
        connection.execute(
            "INSERT INTO question_attempts(id, question_id, answer, attempt_number, submitted_at) VALUES (?, ?, ?, ?, ?)",
            (attempt_id, question_id, answer, count + 1, timestamp),
        )
    return attempt_id


def save_feedback(db_path: Path, attempt_id: str, question_id: str, feedback: dict[str, Any]) -> None:
    timestamp = now_iso()
    with connect(db_path) as connection:
        connection.execute(
            """
            INSERT OR REPLACE INTO question_feedback(
              attempt_id, question_id, level, score, error_types,
              covered_points, missing_points, next_action, feedback_source, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                attempt_id,
                question_id,
                feedback["level"],
                int(feedback["score"]),
                json.dumps(feedback["error_types"], ensure_ascii=False),
                json.dumps(feedback["covered_points"], ensure_ascii=False),
                json.dumps(feedback["missing_points"], ensure_ascii=False),
                feedback["next_action"],
                feedback.get("feedback_source", "local"),
                timestamp,
            ),
        )


def set_knowledge_mastery(db_path: Path, payload: dict[str, Any]) -> None:
    knowledge_id = str(payload["knowledge_id"])
    level = str(payload.get("level", "未开始"))
    evidence_question_id = payload.get("evidence_question_id")
    timestamp = now_iso()
    with connect(db_path) as connection:
        connection.execute(
            """
            INSERT INTO knowledge_mastery(knowledge_id, level, evidence_question_id, updated_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(knowledge_id) DO UPDATE SET
              level=excluded.level,
              evidence_question_id=excluded.evidence_question_id,
              updated_at=excluded.updated_at
            """,
            (knowledge_id, level, evidence_question_id, timestamp),
        )
        if level == "需要复习":
            open_task = connection.execute(
                "SELECT id FROM review_tasks WHERE knowledge_id = ? AND completed_at IS NULL LIMIT 1",
                (knowledge_id,),
            ).fetchone()
            if not open_task:
                connection.execute(
                    """
                    INSERT INTO review_tasks(id, knowledge_id, reason, due_at)
                    VALUES (?, ?, ?, ?)
                    """,
                    (uuid.uuid4().hex, knowledge_id, "问答反馈标记为需要复习", timestamp),
                )
        else:
            connection.execute(
                "UPDATE review_tasks SET completed_at = ? WHERE knowledge_id = ? AND completed_at IS NULL",
                (timestamp, knowledge_id),
            )

