import json
import os

DATA_DIR = "./data"
SETTINGS_FILE = os.path.join(DATA_DIR, "settings.json")

DEFAULTS = {
    "ollama_base_url": "http://localhost:11434",
    "ollama_model": "llama3.2",
    "ollama_embed_model": "nomic-embed-text",
    "chroma_persist_dir": "./chroma_db",
    "chunk_size": 1000,
    "chunk_overlap": 200,
    "top_k": 5,
}

os.makedirs(DATA_DIR, exist_ok=True)


def _load() -> dict:
    if os.path.exists(SETTINGS_FILE):
        with open(SETTINGS_FILE) as f:
            return {**DEFAULTS, **json.load(f)}
    return DEFAULTS.copy()


def _persist(data: dict):
    with open(SETTINGS_FILE, "w") as f:
        json.dump(data, f, indent=2)


_state = _load()


def get_all() -> dict:
    return dict(_state)


def get(key: str):
    return _state.get(key, DEFAULTS.get(key))


def update(updates: dict) -> dict:
    global _state
    _state.update({k: v for k, v in updates.items() if v is not None})
    _persist(_state)
    return dict(_state)
