"""
api/routes_chat.py
---------------------
Endpoint السؤال والجواب (RAG) — دي الشاشة اللي المستخدم بيكتب فيها
سؤاله عن المستند ويستنى الرد.
"""

from fastapi import APIRouter, HTTPException
from app.schemas.chat import ChatRequest, ChatResponse
from app.core.rag_chain import ask_question
from app.services import document_service

router = APIRouter(prefix="/chat", tags=["Chat"])


@router.post("/ask", response_model=ChatResponse)
def ask(request: ChatRequest):
    """
    مثال استخدام من React:

    axios.post("/chat/ask", { doc_id: "abc-123", question: "إيه مدة العقد؟" })
    """
    document = document_service.get_document(request.doc_id)
    if not document:
        raise HTTPException(status_code=404, detail="المستند غير موجود")

    response = ask_question(doc_id=request.doc_id, question=request.question)
    return response
