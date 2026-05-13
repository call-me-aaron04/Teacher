"""
Pure-Python vector store using numpy cosine similarity.
Persists to JSON files — no C++ compiler needed, works on all platforms.
"""
import json
import os
import numpy as np
from typing import List, Dict
import settings_store as cfg


def _store_dir() -> str:
    d = os.path.join(cfg.get("chroma_persist_dir"), "collections")
    os.makedirs(d, exist_ok=True)
    return d


def _col_path(subject_id: str) -> str:
    safe = subject_id.replace("-", "_")
    return os.path.join(_store_dir(), f"{safe}.json")


def _load_col(subject_id: str) -> dict:
    path = _col_path(subject_id)
    if os.path.exists(path):
        with open(path) as f:
            return json.load(f)
    return {"ids": [], "documents": [], "embeddings": [], "metadatas": []}


def _save_col(subject_id: str, col: dict):
    with open(_col_path(subject_id), "w") as f:
        json.dump(col, f)


def _cosine_similarity(query: List[float], matrix: List[List[float]]) -> np.ndarray:
    q = np.array(query, dtype=np.float32)
    m = np.array(matrix, dtype=np.float32)
    q_norm = q / (np.linalg.norm(q) + 1e-10)
    m_norms = np.linalg.norm(m, axis=1, keepdims=True) + 1e-10
    m_normalized = m / m_norms
    return m_normalized @ q_norm


def get_or_create(subject_id: str):
    return _load_col(subject_id)


def add_chunks(
    subject_id: str,
    chunks: List[str],
    embeddings: List[List[float]],
    metadatas: List[dict],
    ids: List[str],
):
    col = _load_col(subject_id)
    existing_ids = set(col["ids"])
    for i, id_ in enumerate(ids):
        if id_ not in existing_ids:
            col["ids"].append(id_)
            col["documents"].append(chunks[i])
            col["embeddings"].append(embeddings[i])
            col["metadatas"].append(metadatas[i])
    _save_col(subject_id, col)


def query(subject_id: str, embedding: List[float], top_k: int = 5) -> List[Dict]:
    col = _load_col(subject_id)
    if not col["embeddings"]:
        return []

    scores = _cosine_similarity(embedding, col["embeddings"])
    top_indices = np.argsort(scores)[::-1][:top_k]

    return [
        {
            "content": col["documents"][i],
            "metadata": col["metadatas"][i],
            "score": float(scores[i]),
            "subject_id": subject_id,
        }
        for i in top_indices
    ]


def query_all_subjects(subject_ids: List[str], embedding: List[float], top_k: int = 5) -> List[Dict]:
    all_results = []
    for sid in subject_ids:
        try:
            all_results.extend(query(sid, embedding, top_k))
        except Exception:
            pass
    all_results.sort(key=lambda x: x["score"], reverse=True)
    return all_results[:top_k]


def delete_resource_chunks(subject_id: str, resource_id: str):
    col = _load_col(subject_id)
    keep = [
        i for i, m in enumerate(col["metadatas"])
        if m.get("resource_id") != resource_id
    ]
    col["ids"] = [col["ids"][i] for i in keep]
    col["documents"] = [col["documents"][i] for i in keep]
    col["embeddings"] = [col["embeddings"][i] for i in keep]
    col["metadatas"] = [col["metadatas"][i] for i in keep]
    _save_col(subject_id, col)


def delete_collection(subject_id: str):
    path = _col_path(subject_id)
    if os.path.exists(path):
        os.remove(path)
