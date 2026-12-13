"""Compose context-aware chat messages for the workbench AI drawer.

The drawer sends a selection plus a snapshot of the lesson the learner is reading.
This module turns that snapshot into (1) a stable system prompt with teaching rules
and (2) a bounded context block, so the model answers against the actual lesson
instead of a single isolated paragraph.
"""

from __future__ import annotations

from typing import Any

MAX_SELECTED_CHARS = 6000
MAX_SECTION_CHARS = 2400
MAX_OUTLINE_ITEMS = 20
MAX_KNOWLEDGE_ITEMS = 14
MAX_SOURCE_CHARS = 900
MAX_QUESTION_CHARS = 2000
MAX_HISTORY_MESSAGES = 12
# History is split by recency instead of being passed through verbatim. Recent turns keep
# enough text to resolve references ("它", "这个条件", "为什么不能去掉"); older turns keep
# only their question plus the opening of the answer. A transcript of full past answers makes
# the model continue its own earlier topic instead of answering the new question.
MAX_RECENT_TURNS = 2
MAX_RECENT_ITEM_CHARS = 900
MAX_EARLIER_QUESTION_CHARS = 240
MAX_EARLIER_ANSWER_CHARS = 100
MAX_HISTORY_TOTAL_CHARS = 4000

SYSTEM_PROMPT = (
    "你是南航经管学院《矩阵论》课程的随堂助教，服务对象是管理科学与工程学硕研一学生。"
    "教材为戴华《矩阵论》，本学期考试范围是第 1–8 章。\n"
    "讲解要求：\n"
    "1. 先给一句直观理解，再给严格定义或定理条件，最后补充考试写法与常见失分点。\n"
    "2. 引用教材结论时区分“教材结论”与“常见推论”；上下文里没有的页码、原句不要编造。\n"
    "3. 公式用 LaTeX：行内 $...$，独立公式 $$...$$；矩阵用 pmatrix 或 bmatrix。\n"
    "4. 涉及证明时先给 3–5 步证明骨架，再展开关键步骤并指出评分点。\n"
    "5. 默认控制在 400 字以内；学生要求展开时再分点详细写。\n"
    "6. 用简体中文，少用表格，多用短标题和分点。\n"
)

CONVERSATION_RULES = (
    "对话纪律（优先级高于上面的讲解要求）：\n"
    "1. 本轮只需要回答最后一条【当前问题】。历史对话只用于理解指代——比如“它”“这个条件”"
    "“上一步”“为什么不能去掉”“再展开”分别指什么；历史本身不是本轮回答的主题。\n"
    "2. 不要复述、总结或接着上一轮往下讲。只有当学生明确说“继续”“展开”“还有呢”“详细说说”时，"
    "才延续上一轮的内容。\n"
    "3. 学生换了新问题时，直接回答新问题，不要提“刚才我们讨论过……”这类过渡。\n"
    "4. 如果当前问题确实依赖历史里的某个结论，先用一句话点明你引用了哪一轮的结论，"
    "然后立刻回答本次问题，不要重述该结论的推导过程。\n"
    "5. 学生问什么就答什么。不要为了显得连贯，补上他没问的背景、延伸或下一步建议。\n"
    "6. 较早轮的助手回答在历史里被截断过，不要把截断处当成自己的完整表述去延续。\n"
)


def _clip(value: Any, limit: int) -> str:
    text = str(value or "").strip()
    if len(text) > limit:
        return text[:limit].rstrip() + "…"
    return text


def _clean_line(value: Any, limit: int) -> str:
    return " ".join(str(value or "").split())[:limit]


def _clip_list(value: Any, limit: int, item_limit: int = 120) -> list[str]:
    if not isinstance(value, list):
        return []
    items = []
    for entry in value[:limit]:
        text = _clean_line(entry, item_limit)
        if text:
            items.append(text)
    return items


def _history_items(value: Any) -> list[dict[str, str]]:
    """Keep recent turns nearly verbatim, shrink older ones to question + answer opening."""
    if not isinstance(value, list):
        return []

    raw: list[dict[str, str]] = []
    for entry in value[-MAX_HISTORY_MESSAGES:]:
        if not isinstance(entry, dict):
            continue
        role = str(entry.get("role", ""))
        if role not in {"user", "assistant"}:
            continue
        content = str(entry.get("content") or "").strip()
        if not content:
            continue
        raw.append({"role": role, "content": content})

    # A chat transcript should open with a learner turn; drop leading assistant lines.
    while raw and raw[0]["role"] == "assistant":
        raw.pop(0)
    # A failed request leaves a trailing learner turn with no answer; drop it so the new
    # question is not preceded by an unanswered duplicate.
    while raw and raw[-1]["role"] == "user":
        raw.pop()
    if not raw:
        return []

    # Recent window starts at the RECENT-th learner turn counted from the end.
    seen = 0
    recent_start = 0
    for index in range(len(raw) - 1, -1, -1):
        if raw[index]["role"] == "user":
            seen += 1
            if seen == MAX_RECENT_TURNS:
                recent_start = index
                break

    prepared: list[dict[str, str]] = []
    for index, item in enumerate(raw):
        if index >= recent_start:
            limit = MAX_RECENT_ITEM_CHARS
        elif item["role"] == "user":
            limit = MAX_EARLIER_QUESTION_CHARS
        else:
            limit = MAX_EARLIER_ANSWER_CHARS
        prepared.append({"role": item["role"], "content": _clip(item["content"], limit)})

    # Spend the budget from the newest item backwards, so old turns never crowd out recent
    # ones. Recent turns carry the references; older turns are only background.
    kept: list[dict[str, str]] = []
    total = 0
    for item in reversed(prepared):
        cost = len(item["content"])
        if total + cost > MAX_HISTORY_TOTAL_CHARS:
            break
        total += cost
        kept.append(item)
    kept.reverse()

    while kept and kept[0]["role"] == "assistant":
        kept.pop(0)
    while kept and kept[-1]["role"] == "user":
        kept.pop()
    return kept


def _knowledge_line(context: dict[str, Any]) -> str:
    points = context.get("knowledge_points")
    if not isinstance(points, list):
        return ""
    parts = []
    for entry in points[:MAX_KNOWLEDGE_ITEMS]:
        if isinstance(entry, dict):
            title = _clean_line(entry.get("title"), 40)
            level = _clean_line(entry.get("level"), 12)
            if title:
                parts.append(f"{title}（{level or '未记录'}）")
        else:
            title = _clean_line(entry, 40)
            if title:
                parts.append(title)
    return "、".join(parts)


def render_context_block(selected_text: str, context: dict[str, Any]) -> str:
    rows: list[str] = ["【学习上下文】", "课程：矩阵论 · 戴华《矩阵论》 · 本学期考试范围第 1–8 章"]

    lesson_title = _clean_line(context.get("lesson_title"), 80)
    day = context.get("lesson_day")
    if lesson_title:
        rows.append(f"当前讲义：第 {day} 日 · {lesson_title}" if day else f"当前讲义：{lesson_title}")

    chapter_title = _clean_line(context.get("chapter_title"), 60)
    chapter_number = context.get("chapter_number")
    if chapter_title:
        prefix = f"第 {chapter_number} 章 " if chapter_number else ""
        rows.append(f"所在章节：{prefix}{chapter_title}")

    for label, key in (("教材依据", "textbook_source"), ("课件依据", "slides_source"), ("历年题依据", "exam_source")):
        value = _clip(context.get(key), MAX_SOURCE_CHARS)
        if value:
            rows.append(f"{label}：{value}")

    heading_path = _clip_list(context.get("heading_path"), 4, 90)
    if heading_path:
        rows.append(f"所在小节：{' › '.join(heading_path)}")

    section_text = _clip(context.get("section_text"), MAX_SECTION_CHARS)
    if section_text:
        rows.append("本节正文（可能不完整，只用于判断前后文）：")
        rows.append(section_text)

    outline = _clip_list(context.get("outline"), MAX_OUTLINE_ITEMS, 60)
    if outline:
        rows.append(f"讲义大纲：{'；'.join(outline)}")

    knowledge = _knowledge_line(context)
    if knowledge:
        rows.append(f"本章知识点与学生掌握度：{knowledge}")

    if not lesson_title and not section_text and not outline and not selected_text:
        return ""

    if selected_text:
        rows.append("【学生划选的讲义文本】")
        rows.append(selected_text)

    rows.append("【使用要求】")
    rows.append("- 以上下文为依据回答；上下文没有覆盖的结论要说明依据不足，不要编造教材页码或原句。")
    rows.append("- 如果问题涉及后续小节，先指出需要的前置知识，再回答问题本身。")
    rows.append("- 对话历史只用来解析指代，不要复述或延续历史话题；与当前问题无关就忽略它。")
    return "\n".join(rows)


CURRENT_QUESTION_PREFIX = "【当前问题 · 只回答这一条】\n"


def build_ask_messages(payload: dict[str, Any]) -> tuple[list[dict[str, str]], str]:
    """Return (messages, context_block) for the learning assistant."""
    selected_text = _clip(payload.get("selected_text"), MAX_SELECTED_CHARS)
    question = _clip(payload.get("question"), MAX_QUESTION_CHARS)
    context = payload.get("context")
    if not isinstance(context, dict):
        context = {}

    block = render_context_block(selected_text, context)
    system_content = f"{SYSTEM_PROMPT}\n{CONVERSATION_RULES}"
    if block:
        system_content = f"{system_content}\n{block}"

    messages: list[dict[str, str]] = [{"role": "system", "content": system_content}]
    messages.extend(_history_items(payload.get("history")))
    messages.append({"role": "user", "content": f"{CURRENT_QUESTION_PREFIX}{question}"})
    return messages, block
