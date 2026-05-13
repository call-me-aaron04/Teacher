import json
import os
import uuid
from datetime import datetime, timezone
from models import Subject, Resource

DATA_DIR = "./data"
SUBJECTS_FILE = os.path.join(DATA_DIR, "subjects.json")
RESOURCES_FILE = os.path.join(DATA_DIR, "resources.json")

os.makedirs(DATA_DIR, exist_ok=True)


def _load(path: str) -> list:
    if not os.path.exists(path):
        return []
    with open(path) as f:
        return json.load(f)


def _save(path: str, data: list):
    with open(path, "w") as f:
        json.dump(data, f, indent=2)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


# ── Subjects ─────────────────────────────────────────────────────────────────

def get_subjects() -> list[Subject]:
    return [Subject(**s) for s in _load(SUBJECTS_FILE)]


def get_subject(subject_id: str) -> Subject | None:
    for s in _load(SUBJECTS_FILE):
        if s["id"] == subject_id:
            return Subject(**s)
    return None


def create_subject(name: str, description: str = "", custom_prompt: str = "") -> Subject:
    rows = _load(SUBJECTS_FILE)
    subject = Subject(id=str(uuid.uuid4()), name=name, description=description,
                      custom_prompt=custom_prompt, created_at=_now())
    rows.append(subject.model_dump())
    _save(SUBJECTS_FILE, rows)
    return subject


def update_subject(subject_id: str, **kwargs) -> Subject | None:
    rows = _load(SUBJECTS_FILE)
    for row in rows:
        if row["id"] == subject_id:
            row.update({k: v for k, v in kwargs.items() if v is not None})
    _save(SUBJECTS_FILE, rows)
    return get_subject(subject_id)


def delete_subject(subject_id: str):
    _save(SUBJECTS_FILE, [s for s in _load(SUBJECTS_FILE) if s["id"] != subject_id])
    _save(RESOURCES_FILE, [r for r in _load(RESOURCES_FILE) if r["subject_id"] != subject_id])


# ── Resources ─────────────────────────────────────────────────────────────────

def get_resources(subject_id: str | None = None) -> list[Resource]:
    rows = _load(RESOURCES_FILE)
    if subject_id:
        rows = [r for r in rows if r["subject_id"] == subject_id]
    return [Resource(**r) for r in rows]


def get_resource(resource_id: str) -> Resource | None:
    for r in _load(RESOURCES_FILE):
        if r["id"] == resource_id:
            return Resource(**r)
    return None


def create_resource(subject_id: str, name: str, rtype: str, source: str) -> Resource:
    rows = _load(RESOURCES_FILE)
    resource = Resource(id=str(uuid.uuid4()), subject_id=subject_id, name=name,
                        type=rtype, source=source, chunk_count=0, created_at=_now())
    rows.append(resource.model_dump())
    _save(RESOURCES_FILE, rows)
    return resource


def update_resource_chunks(resource_id: str, chunk_count: int):
    rows = _load(RESOURCES_FILE)
    for row in rows:
        if row["id"] == resource_id:
            row["chunk_count"] = chunk_count
    _save(RESOURCES_FILE, rows)


def delete_resource(resource_id: str):
    _save(RESOURCES_FILE, [r for r in _load(RESOURCES_FILE) if r["id"] != resource_id])
