from fastapi import APIRouter
from models import SettingsUpdate
import settings_store as cfg
from services.ollama_service import list_models

router = APIRouter()


@router.get("/")
def get_settings():
    return cfg.get_all()


@router.put("/")
def update_settings(data: SettingsUpdate):
    return cfg.update(data.model_dump(exclude_none=True))


@router.get("/models")
def get_models():
    return {"models": list_models()}
