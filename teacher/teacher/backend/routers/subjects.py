from fastapi import APIRouter, HTTPException
from models import Subject, SubjectCreate
import store
from services import chroma_service

router = APIRouter()


@router.get("/", response_model=list[Subject])
def list_subjects():
    return store.get_subjects()


@router.post("/", response_model=Subject)
def create_subject(data: SubjectCreate):
    return store.create_subject(data.name, data.description, data.custom_prompt)


@router.put("/{subject_id}", response_model=Subject)
def update_subject(subject_id: str, data: SubjectCreate):
    if not store.get_subject(subject_id):
        raise HTTPException(404, "Subject not found")
    return store.update_subject(
        subject_id, name=data.name, description=data.description, custom_prompt=data.custom_prompt
    )


@router.delete("/{subject_id}")
def delete_subject(subject_id: str):
    if not store.get_subject(subject_id):
        raise HTTPException(404, "Subject not found")
    chroma_service.delete_collection(subject_id)
    store.delete_subject(subject_id)
    return {"ok": True}
