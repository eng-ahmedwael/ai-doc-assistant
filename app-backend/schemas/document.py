"""
schemas/document.py
--------------------
شكل البيانات الخاص بالمستند نفسه وملخصه.

ليه Pydantic أصلاً؟
عادي لو سألت الـ LLM سؤال يرد بنص حر، بس النص الحر ده متقدرش تعرضه في React
كجدول أو بطاقات منظمة. فبنجبر الموديل (عن طريق الـ prompt) إنه يرجع JSON
بشكل معين، وبعدين Pydantic بيتأكد إن الشكل ده فعلاً صح، ولو الموديل غلط
في حاجة (مثلاً نسي حقل) بيديك error واضح بدل ما يوصل بيانات ناقصة لـ React.
"""

from pydantic import BaseModel, Field
from typing import Literal
from datetime import datetime


class UploadedDocument(BaseModel):
    """
    بيانات المستند بعد ما يترفع وتتعالج (مش ملخصه، ده الـ metadata بتاعه فقط).
    ده اللي بيتخزن في قاعدة بيانات بسيطة (أو حتى ملف JSON) عشان React
    يقدر يعرض "قايمة المستندات المرفوعة" للمستخدم.
    """
    doc_id: str = Field(..., description="معرف فريد للمستند (uuid)")
    filename: str = Field(..., description="اسم الملف الأصلي")
    document_type: str = Field(..., description="نوع المستند: عقد إيجار / عقد عمل / لائحة...")
    total_pages: int = Field(..., description="عدد صفحات الـ PDF")
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)
    status: Literal["processing", "ready", "failed"] = "processing"


class KeyPoint(BaseModel):
    """نقطة واحدة مهمة داخل المستند (تستخدم جوه DocumentSummary)"""
    title: str = Field(..., description="عنوان قصير للنقطة")
    explanation: str = Field(..., description="شرح النقطة بلغة بسيطة")
    page_number: int = Field(..., description="رقم الصفحة اللي النقطة موجودة فيها")
    importance: Literal["low", "medium", "high"] = Field(
        ..., description="مدى أهمية النقطة دي بالنسبة للمستخدم"
    )


class DocumentSummary(BaseModel):
    """
    الشكل النهائي لملخص المستند اللي بيرجع من /analysis/summary/{doc_id}
    هو ده بالظبط اللي React هياخده ويعرضه كبطاقات أو accordion في الواجهة.
    """
    doc_id: str
    document_type: str = Field(..., description="نوع المستند اللي الموديل اكتشفه")
    overall_summary: str = Field(..., description="ملخص عام في 3-4 جمل")
    key_points: list[KeyPoint] = Field(..., description="أهم النقاط في المستند")
    total_pages: int
