from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from typing import Optional
from models import Resource, URLRequest
import store
from services import chroma_service
from services.ingestion import ingestor
from services.ingestion import pdf as pdf_ing
from services.ingestion import text as txt_ing
from services.ingestion import youtube as yt_ing
from services.ingestion import web as web_ing

router = APIRouter()


@router.get("/", response_model=list[Resource])
def list_resources(subject_id: Optional[str] = None):
    return store.get_resources(subject_id)


@router.post("/upload", response_model=Resource)
async def upload_file(subject_id: str = Form(...), file: UploadFile = File(...)):
    content = await file.read()
    filename = file.filename or "upload"
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if ext == "pdf":
        text = pdf_ing.extract_text(content)
        rtype = "pdf"
    elif ext in ("txt", "md"):
        text = txt_ing.extract_text(content)
        rtype = ext
    else:
        raise HTTPException(400, f"Unsupported file type: .{ext}. Allowed: pdf, txt, md")

    if not text.strip():
        raise HTTPException(400, "File appears to be empty or unreadable")

    resource = store.create_resource(subject_id, filename, rtype, filename)
    try:
        count = ingestor.ingest_text(text, resource.id, subject_id, filename)
        store.update_resource_chunks(resource.id, count)
        resource.chunk_count = count
    except Exception as e:
        store.delete_resource(resource.id)
        raise HTTPException(500, f"Ingestion failed: {e}")
    return resource


@router.post("/url", response_model=Resource)
def add_url(req: URLRequest):
    try:
        if req.type == "youtube":
            text = yt_ing.extract_text(req.url)
            name = yt_ing.get_title(req.url)
        elif req.type == "web":
            name, text = web_ing.extract_text(req.url)
        else:
            raise HTTPException(400, "type must be 'youtube' or 'web'")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(400, f"Failed to fetch URL: {e}")

    if not text.strip():
        raise HTTPException(400, "No content found at URL")

    resource = store.create_resource(req.subject_id, name, req.type, req.url)
    try:
        count = ingestor.ingest_text(text, resource.id, req.subject_id, req.url)
        store.update_resource_chunks(resource.id, count)
        resource.chunk_count = count
    except Exception as e:
        store.delete_resource(resource.id)
        raise HTTPException(500, f"Ingestion failed: {e}")
    return resource


@router.delete("/{resource_id}")
def delete_resource(resource_id: str):
    resource = store.get_resource(resource_id)
    if not resource:
        raise HTTPException(404, "Resource not found")
    chroma_service.delete_resource_chunks(resource.subject_id, resource_id)
    store.delete_resource(resource_id)
    return {"ok": True}
