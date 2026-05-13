import json
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from models import ChatRequest
from services.rag_service import chat_stream

router = APIRouter()


@router.post("/")
def chat(req: ChatRequest):
    def event_gen():
        try:
            stream = chat_stream(
                message=req.message,
                subject_id=req.subject_id,
                history=[m.model_dump() for m in req.history],
                custom_prompt=req.custom_prompt or "",
            )
            for chunk in stream:
                yield f"data: {json.dumps({'content': chunk})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(event_gen(), media_type="text/event-stream")
