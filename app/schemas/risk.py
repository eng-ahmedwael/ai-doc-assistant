"""
schemas/risk.py
----------------
ده الـ schema بتاع أهم ميزة في المشروع كله: كشف البنود الخطرة.
اللجنة هتشوف الشكل ده مباشرة كـ JSON منظم بدل نص عادي، وده اللي بيدي
انطباع "المشروع ده مبني صح وليس مجرد chatbot بيرد كلام".
"""

from pydantic import BaseModel, Field
from typing import Literal


class RiskyClause(BaseModel):
    """بند واحد تم اكتشافه كـ "خطير" أو "غير عادل" داخل المستند"""

    clause_text: str = Field(
        ..., description="نص البند كما ورد في المستند (أو مقتطف منه)"
    )
    page_number: int = Field(..., description="رقم الصفحة اللي البند موجود فيها")

    risk_level: Literal["منخفض", "متوسط", "عالي"] = Field(
        ..., description="درجة خطورة البند على المستخدم"
    )

    category: Literal[
        "شرط جزائي مبالغ فيه",
        "تنازل عن حقوق",
        "تجديد تلقائي بدون علم واضح",
        "زيادة مالية أحادية الجانب",
        "فسخ تعسفي",
        "غموض متعمد",
        "أخرى",
    ] = Field(..., description="تصنيف نوع الخطورة، بيسهّل عرضه بالألوان في الواجهة")

    reason: str = Field(
        ..., description="ليه البند ده يعتبر خطير — شرح مبسط للمستخدم العادي"
    )

    recommendation: str = Field(
        ..., description="نصيحة عملية للمستخدم (مثلاً: اطلب تعديل البند ده قبل التوقيع)"
    )

    confidence_score: float = Field(
        ..., ge=0, le=1,
        description="نسبة ثقة النظام في التصنيف ده (0 إلى 1) — بتتحسب من تشابه "
                    "البند مع قاعدة بيانات بنود معروفة كمشكلة (embedding similarity)"
    )


class RiskAnalysisResult(BaseModel):
    """
    الشكل الكامل لرد /analysis/risky-clauses/{doc_id}
    """
    doc_id: str
    total_clauses_scanned: int = Field(..., description="عدد البنود اللي اتفحصت")
    risky_clauses: list[RiskyClause] = Field(default_factory=list)
    overall_risk_level: Literal["منخفض", "متوسط", "عالي"] = Field(
        ..., description="تقييم عام لخطورة المستند ككل، بيتحسب من متوسط البنود المكتشفة"
    )
