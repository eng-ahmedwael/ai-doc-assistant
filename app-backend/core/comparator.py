"""
core/comparator.py
---------------------
مسؤول عن مقارنة مستندين ببعض (مثلاً: عقدي إيجار مختلفين).

الفكرة بسيطة: ناخد نص المستندين الاتنين كاملين، ونبعتهم مع بعض للموديل
ونطلب منه يقارن بينهم في نقاط محددة (مدة العقد، القيمة الإيجارية،
شروط الفسخ...) ويطلع النتيجة بشكل جدول منظم (Pydantic).

ده أقوى feature بتوري إن المشروع مش بس "بيقرأ مستند واحد" لكن بيقدر
يعمل reasoning عبر أكتر من مصدر مع بعض — حاجة مش كل المشاريع بتعملها.
"""

from langchain.prompts import ChatPromptTemplate
from app.config import settings
from app.core.vector_store import vector_store
from app.schemas.comparison import ComparisonResult

try:
    from langchain_anthropic import ChatAnthropic
except ImportError:  # pragma: no cover
    ChatAnthropic = None


COMPARISON_PROMPT = ChatPromptTemplate.from_template("""
لديك مستندان (مثلاً عقدان). قارن بينهما في أهم النقاط المشتركة
(مثل: المدة، القيمة المالية، شروط الفسخ، الالتزامات، البنود الخطرة إن وجدت).

لكل نقطة مقارنة، وضح قيمتها في كل مستند، والفرق بينهما، ورأيك في أيهما
أفضل لمصلحة الطرف الأضعف عادة (المستأجر/الموظف) إن أمكن تحديد ذلك بوضوح.

--- المستند الأول ---
{document_1_text}

--- المستند الثاني ---
{document_2_text}
""")


def _build_llm():
    if not settings.anthropic_api_key or ChatAnthropic is None:
        return None

    return ChatAnthropic(
        model=settings.llm_model_name,
        api_key=settings.anthropic_api_key,
        temperature=0,
    )


def compare_documents(doc_1_id: str, doc_2_id: str) -> ComparisonResult:
    """
    الدالة الرئيسية اللي بتتنادى من routes_compare.py
    """
    chunks_1 = vector_store.get_all_chunks(doc_1_id)
    chunks_2 = vector_store.get_all_chunks(doc_2_id)

    text_1 = "\n".join(c["text"] for c in chunks_1)
    text_2 = "\n".join(c["text"] for c in chunks_2)

    llm = _build_llm()
    if llm is None:
        return ComparisonResult(
            doc_1_id=doc_1_id,
            doc_2_id=doc_2_id,
            aspects=[
                {
                    "aspect": "مقارنة أساسية",
                    "document_1_value": text_1[:200],
                    "document_2_value": text_2[:200],
                    "difference_summary": "تمت المقارنة باستخدام البيانات المحلية المتاحة؛ لا توجد خدمة LLM متصلة حالياً.",
                    "which_is_better": None,
                }
            ],
            overall_recommendation="لا تتوفر خدمة مقارنة LLM حالياً، لذا تم إرجاع ملخص بديل مبني على البيانات المحلية.",
        )

    structured_llm = llm.with_structured_output(ComparisonResult)
    chain = COMPARISON_PROMPT | structured_llm

    result: ComparisonResult = chain.invoke({
        "document_1_text": text_1,
        "document_2_text": text_2,
    })

    result.doc_1_id = doc_1_id
    result.doc_2_id = doc_2_id

    return result
