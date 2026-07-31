"""
schemas/chat.py
----------------
شكل الطلب والرد الخاصين بسؤال وجواب RAG العادي (POST /chat/ask)
"""

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    """اللي React هيبعته لما المستخدم يكتب سؤال"""
    doc_id: str = Field(..., description="المستند اللي هيتسأل عنه")
    question: str = Field(..., description="سؤال المستخدم بالعربي أو الإنجليزي")


class SourceReference(BaseModel):
    """
    مصدر واحد من المستند اتستخدم عشان يتبني منه الرد.
    ده اللي بيخلي المستخدم يقدر يضغط على المصدر ويشوف مكانه بالظبط في الـ PDF
    (متربط مع highlighter.py)
    """
    page_number: int
    text_snippet: str = Field(..., description="جزء من النص المستخدم كمصدر للإجابة")


class ChatResponse(BaseModel):
    """رد الـ RAG على سؤال المستخدم"""
    answer: str = Field(..., description="إجابة الموديل بلغة بسيطة وواضحة")
    sources: list[SourceReference] = Field(
        default_factory=list,
        description="أماكن المعلومة داخل المستند الأصلي (لدعم ميزة تحديد المكان)"
    )
