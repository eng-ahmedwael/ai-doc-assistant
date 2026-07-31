"""
api/routes_analysis.py
--------------------------
Endpoints التحليل: الملخص، والبنود الخطرة (أقوى ميزة في المشروع).
"""

from fastapi import APIRouter, HTTPException
from app.schemas.document import DocumentSummary
from app.schemas.risk import RiskAnalysisResult
from app.core.summarizer import summarize_document
from app.core.risk_detector import detect_risky_clauses
from app.services import document_service

router = APIRouter(prefix="/analysis", tags=["Analysis"])


@router.post("/summary/{doc_id}", response_model=DocumentSummary)
def get_summary(doc_id: str):
    """
    بيطلع ملخص المستند وأهم نقاطه.
    React هيعرض ده كـ بطاقات أو accordion، كل نقطة معاها لون حسب الأهمية.
    """
    document = document_service.get_document(doc_id)
    if not document:
        raise HTTPException(status_code=404, detail="المستند غير موجود")

    return summarize_document(doc_id=doc_id)


@router.post("/risky-clauses/{doc_id}", response_model=RiskAnalysisResult)
def get_risky_clauses(doc_id: str):
    """
    الـ endpoint الأهم في المشروع — بيطلع كل البنود الخطرة المكتشفة.
    React هيعرض ده كجدول ملون: أحمر (عالي)، برتقالي (متوسط)، أصفر (منخفض).

    ده اللي هتعمله live demo عليه قدام اللجنة.
    """
    document = document_service.get_document(doc_id)
    if not document:
        raise HTTPException(status_code=404, detail="المستند غير موجود")

    return detect_risky_clauses(doc_id=doc_id)
