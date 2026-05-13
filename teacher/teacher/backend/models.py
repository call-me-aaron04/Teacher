from pydantic import BaseModel
from typing import Optional, List


class Subject(BaseModel):
    id: str
    name: str
    description: str = ""
    custom_prompt: str = ""
    created_at: str


class SubjectCreate(BaseModel):
    name: str
    description: str = ""
    custom_prompt: str = ""


class Resource(BaseModel):
    id: str
    subject_id: str
    name: str
    type: str          # pdf | txt | md | youtube | web
    source: str        # filename or URL
    chunk_count: int = 0
    created_at: str


class ChatMessage(BaseModel):
    role: str          # user | assistant
    content: str


class ChatRequest(BaseModel):
    subject_id: Optional[str] = None   # None → global
    message: str
    history: List[ChatMessage] = []
    custom_prompt: Optional[str] = None


class URLRequest(BaseModel):
    subject_id: str
    url: str
    type: str          # youtube | web


class SettingsUpdate(BaseModel):
    ollama_base_url: Optional[str] = None
    ollama_model: Optional[str] = None
    ollama_embed_model: Optional[str] = None
    chunk_size: Optional[int] = None
    chunk_overlap: Optional[int] = None
    top_k: Optional[int] = None
