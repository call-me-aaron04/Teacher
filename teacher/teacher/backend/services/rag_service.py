from typing import Generator, List, Optional, Dict
from services import ollama_service, chroma_service
import settings_store as cfg
import store

DEFAULT_SYSTEM = """You are a helpful teacher assistant. You answer questions strictly based on the provided study material context.
If the context is insufficient to answer the question, say so clearly and suggest what additional material might help.
Be thorough, educational, and cite which source your information comes from when possible."""


def _build_context(chunks: List[Dict]) -> str:
    if not chunks:
        return "No relevant context found in the study materials."
    parts = []
    for i, chunk in enumerate(chunks, 1):
        source = chunk["metadata"].get("source", "Unknown")
        parts.append(f"[Source {i} — {source}]\n{chunk['content']}")
    return "\n\n---\n\n".join(parts)


def _build_messages(user_query: str, context: str, history: List[Dict]) -> List[Dict]:
    messages = []
    # Include last 3 exchanges for context
    for msg in history[-6:]:
        messages.append({"role": msg["role"], "content": msg["content"]})
    messages.append({
        "role": "user",
        "content": (
            f"Use the following context from my study materials to answer my question.\n\n"
            f"CONTEXT:\n{context}\n\n"
            f"QUESTION: {user_query}"
        ),
    })
    return messages


def chat_stream(
    message: str,
    subject_id: Optional[str],
    history: List[Dict],
    custom_prompt: str = "",
) -> Generator[str, None, None]:
    embedding = ollama_service.get_embedding(message)

    if subject_id:
        chunks = chroma_service.query(subject_id, embedding, cfg.get("top_k"))
    else:
        all_ids = [s.id for s in store.get_subjects()]
        chunks = chroma_service.query_all_subjects(all_ids, embedding, cfg.get("top_k"))

    context = _build_context(chunks)
    messages = _build_messages(message, context, history)
    system = custom_prompt.strip() or DEFAULT_SYSTEM

    return ollama_service.generate_stream(messages, system)
