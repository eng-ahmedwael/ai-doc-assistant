"""
core/risk_detector.py
-----------------------
دي أهم ميزة في المشروع كله — كشف البنود الخطرة/غير العادلة داخل المستند.

الفكرة:
1. ناخد كل الـ chunks بتاعة المستند (مش بحث، المستند كله).
2. نبعتهم للـ LLM مع تعليمات واضحة تدور على أنماط بنود خطرة معروفة
   (شرط جزائي مبالغ فيه، تنازل عن حقوق، تجديد تلقائي مخفي...).
3. نجبر الموديل يرجع النتيجة بشكل JSON مطابق تمامًا لـ RiskAnalysisResult
   (عن طريق with_structured_output بتاعة LangChain، اللي بتستخدم Pydantic
   عشان تتأكد إن شكل الرد مضمون قبل ما يوصل للفرونت اند).

---------------------------------------------------------------------
ملاحظة عن Fine-tuning و Quantization (الجزء ده مش لازم تنفذه فعليًا
في نسخة المشروع الأولى، بس اذكره في العرض كـ "خطة تطوير"):

- **Fine-tuning**: بدل ما نعتمد على الـ LLM العام (Claude/GPT) في كل مرة،
  ممكن ندرب موديل تصنيف صغير (زي AraBERT) على مجموعة بيانات فيها
  "بند خطير" مقابل "بند عادي"، باستخدام تقنية LoRA (تدريب جزء بسيط
  من الموديل بدل كله، أسرع وأرخص). الموديل ده هيكون أسرع وأرخص
  من نداء API خارجي في كل مرة.

- **Quantization**: بعد التدريب، نقلل حجم الموديل (مثلاً من 32-bit
  لـ 8-bit أو 4-bit) عشان يشتغل بسرعة أعلى واستهلاك ذاكرة أقل،
  حتى على جهاز عادي بدون GPU قوي — مهم جدًا لو هتعمل deployment
  حقيقي مش مجرد demo.

في نسخة المشروع الحالية بنستخدم الـ LLM العام مباشرة (أسهل وأسرع للتنفيذ
في وقت المسابقة)، والموديل المدرّب ده يبقى "الخطوة الجاية" في العرض.
---------------------------------------------------------------------
"""

from langchain.prompts import ChatPromptTemplate
from app.config import settings
from app.core.vector_store import vector_store
from app.schemas.risk import RiskAnalysisResult

try:
    from langchain_anthropic import ChatAnthropic
except ImportError:  # pragma: no cover
    ChatAnthropic = None


RISK_DETECTION_PROMPT = ChatPromptTemplate.from_template("""
أنت خبير قانوني متخصص في حماية حقوق المستهلك في العقود والمستندات.

اقرأ نص المستند التالي بعناية، وحدد كل البنود التي قد تكون:
- شرط جزائي مبالغ فيه أو غير متناسب
- تنازل عن حقوق قانونية للمستخدم
- تجديد تلقائي بدون توضيح كافٍ
- زيادة مالية بقرار أحادي من طرف واحد
- فسخ تعسفي أو غير متوازن بين الطرفين
- صياغة غامضة عمدًا لصالح طرف على حساب الآخر

لكل بند تكتشفه، حدد رقم الصفحة، ودرجة الخطورة، وسبب واضح، ونصيحة عملية للمستخدم.
لو المستند عادل وخالي من البنود الخطرة، أرجع قايمة فاضية.

نص المستند:
{document_text}
""")


def _build_llm():
    """نفس فكرة rag_chain.py — بناء الـ LLM في مكان واحد قابل للتبديل"""
    if not settings.anthropic_api_key or ChatAnthropic is None:
        return None

    return ChatAnthropic(
        model=settings.llm_model_name,
        api_key=settings.anthropic_api_key,
        temperature=0,
    )


def detect_risky_clauses(doc_id: str) -> RiskAnalysisResult:
    """
    الدالة الرئيسية اللي بتتنادى من routes_analysis.py

    بترجع RiskAnalysisResult مضمونة الشكل بفضل with_structured_output،
    يعني React مش هيتفاجئ أبدًا بشكل بيانات مختلف عن المتوقع.
    """
    # نجيب كل نص المستند (مش بحث، هنا محتاجين نشوف المستند كله)
    all_chunks = vector_store.get_all_chunks(doc_id)
    document_text = "\n\n".join(
        f"[صفحة {c['page_number']}]: {c['text']}" for c in all_chunks
    )

    llm = _build_llm()

    # هنا السحر: بنجبر الموديل يرجع Pydantic object مباشرة، مش نص حر بعدين نبارسه يدويًا.
    # لو الموديل رجع شكل غلط، LangChain هيرمي error واضح بدل ما نستقبل بيانات فاسدة.
    structured_llm = llm.with_structured_output(RiskAnalysisResult)

    chain = RISK_DETECTION_PROMPT | structured_llm
    result: RiskAnalysisResult = chain.invoke({"document_text": document_text})

    # نضمن إن doc_id وعدد الـ chunks مظبوطين حتى لو الموديل نساهم
    result.doc_id = doc_id
    result.total_clauses_scanned = len(all_chunks)

    return result
