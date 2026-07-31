"""
schemas/comparison.py
----------------------
شكل البيانات الخاص بمقارنة مستندين (مثلاً: عقدين إيجار مختلفين)
"""

from pydantic import BaseModel, Field
from typing import Optional, Literal


class ComparisonAspect(BaseModel):
    """نقطة مقارنة واحدة بين المستندين (مثلاً: "القيمة الإيجارية")"""
    aspect: str = Field(..., description="اسم نقطة المقارنة")
    document_1_value: str = Field(..., description="قيمة/نص هذه النقطة في المستند الأول")
    document_2_value: str = Field(..., description="قيمة/نص هذه النقطة في المستند الثاني")
    difference_summary: str = Field(..., description="شرح الفرق بينهم بلغة بسيطة")
    which_is_better: Optional[Literal["document_1", "document_2", "متساويين"]] = Field(
        None, description="رأي الموديل في مين أفضل للمستخدم في النقطة دي (اختياري)"
    )


class ComparisonResult(BaseModel):
    """الشكل الكامل لرد POST /compare/"""
    doc_1_id: str
    doc_2_id: str
    aspects: list[ComparisonAspect] = Field(
        ..., description="كل نقاط المقارنة اللي الموديل طلعها"
    )
    overall_recommendation: str = Field(
        ..., description="خلاصة عامة: أنهي مستند أفضل للمستخدم وليه"
    )
