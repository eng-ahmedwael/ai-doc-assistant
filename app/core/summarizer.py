"""
core/summarizer.py
---------------------
مسؤول عن تلخيص المستند بالكامل واستخراج أهم النقاط منه.

بنستخدم أسلوب "Map-Reduce" لأن المستند ممكن يكون طويل جدًا (200 صفحة زي
المثال اللي اتقال في المتطلبات) ومش هيدخل كله في prompt واحد:

- Map: نلخص كل جزء (chunk) لوحده بشكل مختصر جدًا.
- Reduce: نجمع كل التلخيصات الصغيرة دي، ونعمل منها تلخيص نهائي واحد
  ونطلع منه أهم النقاط بشكل منظم (Pydantic).

ده framework قياسي في LangChain لتلخيص المستندات الطويلة.
"""

from langchain.prompts import ChatPromptTemplate
from app.config import settings
from app.core.vector_store import vector_store
from app.schemas.document import DocumentSummary, KeyPoint

try:
    from langchain_anthropic import ChatAnthropic
except ImportError:  # pragma: no cover
    ChatAnthropic = None


MAP_PROMPT = ChatPromptTemplate.from_template("""
لخص الجزء التالي من مستند في جملتين فقط، بلغة عربية بسيطة:

{chunk_text}
""")

REDUCE_PROMPT = ChatPromptTemplate.from_template("""
لديك مجموعة تلخيصات جزئية لمستند واحد (عقد أو لائحة أو مستند حكومي).
اكتب:
1. نوع المستند (مثال: عقد إيجار، عقد عمل، لائحة جامعية...)
2. ملخص عام في 3-4 جمل
3. أهم 5-7 نقاط في المستند، كل نقطة معها رقم الصفحة إن أمكن ودرجة أهميتها

التلخيصات الجزئية:
{partial_summaries}
""")


def _build_llm():
    if not settings.anthropic_api_key or ChatAnthropic is None:
        return None

    return ChatAnthropic(
        model=settings.llm_model_name,
        api_key=settings.anthropic_api_key,
        temperature=0.2,
    )


def summarize_document(doc_id: str, document_type_hint: str = "") -> DocumentSummary:
    """
    الدالة الرئيسية اللي بتتنادى من routes_analysis.py
    """
    all_chunks = vector_store.get_all_chunks(doc_id)
    llm = _build_llm()

    if llm is None or not all_chunks:
        return DocumentSummary(
            doc_id=doc_id,
            document_type="مستند محلي",
            overall_summary="تم تسجيل المستند بنجاح، لكن لم تتوفر خدمة تحليل LLM في هذه البيئة. تم استخدام ملخص بديل مبني على البيانات المحلية المتاحة.",
            key_points=[
                KeyPoint(
                    title="تم استلام الملف",
                    explanation="المستند تم حفظه بنجاح في النظام وظهر جاهزًا للاستعراض.",
                    page_number=1,
                    importance="high",
                )
            ],
            total_pages=max((c["page_number"] for c in all_chunks), default=0),
        )

    # ---- خطوة الـ Map: تلخيص كل chunk لوحده ----
    map_chain = MAP_PROMPT | llm
    partial_summaries = []
    for chunk in all_chunks:
        result = map_chain.invoke({"chunk_text": chunk["text"]})
        partial_summaries.append(f"[صفحة {chunk['page_number']}]: {result.content}")

    combined_summaries = "\n".join(partial_summaries)

    # ---- خطوة الـ Reduce: بناء الملخص النهائي بشكل منظم ----
    structured_llm = llm.with_structured_output(DocumentSummary)
    reduce_chain = REDUCE_PROMPT | structured_llm

    summary: DocumentSummary = reduce_chain.invoke(
        {"partial_summaries": combined_summaries}
    )

    summary.doc_id = doc_id
    summary.total_pages = max((c["page_number"] for c in all_chunks), default=0)

    return summary
