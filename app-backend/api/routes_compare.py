"""
api/routes_compare.py
------------------------
Endpoint مقارنة مستندين ببعض (مثلاً عقدي إيجار مختلفين).
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.schemas.comparison import ComparisonResult
from app.core.comparator import compare_documents
from app.services import document_service

router = APIRouter(prefix="/compare", tags=["Compare"])


class CompareRequest(BaseModel):
    """شكل الطلب البسيط اللي React هيبعته: بس معرفي المستندين"""
    doc_1_id: str
    doc_2_id: str


@router.post("/", response_model=ComparisonResult)
def compare(request: CompareRequest):
    """
    مثال استخدام من React:

    axios.post("/compare/", { doc_1_id: "abc", doc_2_id: "xyz" })
    """
    doc_1 = document_service.get_document(request.doc_1_id)
    doc_2 = document_service.get_document(request.doc_2_id)

    if not doc_1 or not doc_2:
        raise HTTPException(status_code=404, detail="أحد المستندين غير موجود")

    return compare_documents(doc_1_id=request.doc_1_id, doc_2_id=request.doc_2_id)
