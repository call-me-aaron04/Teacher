import json
from typing import Generator, List
import httpx
import settings_store as cfg


def _base() -> str:
    return cfg.get("ollama_base_url")


def get_embedding(text: str) -> List[float]:
    r = httpx.post(
        f"{_base()}/api/embeddings",
        json={"model": cfg.get("ollama_embed_model"), "prompt": text},
        timeout=60,
    )
    r.raise_for_status()
    return r.json()["embedding"]


def generate_stream(messages: list, system: str = "") -> Generator[str, None, None]:
    full_messages = []
    if system:
        full_messages.append({"role": "system", "content": system})
    full_messages.extend(messages)

    with httpx.stream(
        "POST",
        f"{_base()}/api/chat",
        json={"model": cfg.get("ollama_model"), "messages": full_messages, "stream": True},
        timeout=300,
    ) as r:
        r.raise_for_status()
        for line in r.iter_lines():
            if line:
                data = json.loads(line)
                if not data.get("done"):
                    yield data["message"]["content"]


def list_models() -> List[str]:
    try:
        r = httpx.get(f"{_base()}/api/tags", timeout=10)
        return [m["name"] for m in r.json().get("models", [])]
    except Exception:
        return []
