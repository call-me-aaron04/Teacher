from typing import List
from langchain_text_splitters import RecursiveCharacterTextSplitter
from services import chroma_service, ollama_service
import settings_store as cfg


def ingest_text(text: str, resource_id: str, subject_id: str, source: str) -> int:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=cfg.get("chunk_size"),
        chunk_overlap=cfg.get("chunk_overlap"),
    )
    chunks = splitter.split_text(text)
    if not chunks:
        return 0

    embeddings = [ollama_service.get_embedding(chunk) for chunk in chunks]
    ids = [f"{resource_id}_{i}" for i in range(len(chunks))]
    metadatas = [
        {"resource_id": resource_id, "source": source, "chunk_index": i}
        for i in range(len(chunks))
    ]

    chroma_service.add_chunks(subject_id, chunks, embeddings, metadatas, ids)
    return len(chunks)
