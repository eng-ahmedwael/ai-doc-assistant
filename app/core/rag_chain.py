"""
core/rag_chain.py
--------------------
ده قلب فكرة RAG (Retrieval-Augmented Generation):

1. Retrieval: نجيب أقرب أجزاء من المستند لسؤال المستخدم (من vector_store.py)
2. Augmented: نحط الأجزاء دي جوه الـ prompt كـ "context"
3. Generation: نبعت الـ prompt للـ LLM (Transformer) يرد بناءً على الـ context بس،
   مش من معرفته العامة — ده اللي بيمنع الـ "هلوسة" (hallucination)
   ويخلي الإجابة مبنية فعليًا على المستند.

بنستخدم LangChain هنا كـ framework لأنه بيسهل تبديل الـ LLM
(Claude / GPT / موديل مفتوح) من غير ما نغير باقي الكود.
"""

from langchain.prompts import ChatPromptTemplate
from app.config import settings
from app.core.vector_store import vector_store
from app.schemas.chat import ChatResponse, SourceReference

try:
    from langchain_anthropic import ChatAnthropic
except ImportError:  # pragma: no cover
    ChatAnthropic = None


# بنعرف الـ prompt template مرة واحدة برا الدالة (أسرع، ومش بيتعاد بناؤه كل مرة)
RAG_PROMPT = ChatPromptTemplate.from_template("""
أنت مساعد ذكي متخصص في شرح المستندات القانونية والحكومية بلغة عربية بسيطة وواضحة.

استخدم فقط المعلومات الموجودة في "السياق" التالي للإجابة على سؤال المستخدم.
لو الإجابة مش موجودة في السياق، قول بوضوح "المعلومة دي مش موجودة في المستند"
ولا تخترع معلومات من عندك.

السياق (مقتطفات من المستند):
{context}

سؤال المستخدم:
{question}

أجب بلغة عربية بسيطة ومباشرة:
""")


def _build_llm():
    """
    دالة منفصلة لبناء الـ LLM عشان لو حبينا نبدل من Claude لموديل تاني
    (زي GPT أو موديل مفتوح مصدر بعد fine-tuning)، نغير هنا بس.
    لو مفيش API key أو المكتبة مش متاحة، نرجع fallback بسيط بدل ما يكسّر المشروع.
    """
    if not settings.anthropic_api_key or ChatAnthropic is None:
        return None

    return ChatAnthropic(
        model=settings.llm_model_name,
        api_key=settings.anthropic_api_key,
        temperature=0,
    )


def ask_question(doc_id: str, question: str) -> ChatResponse:
    """
    الدالة الرئيسية اللي بتتنادى من routes_chat.py

    الخطوات:
    1. retrieval: نجيب أقرب chunks للسؤال من الـ vector store
    2. نبني الـ context من الـ chunks دي
    3. نبعت الـ prompt للـ LLM
    4. نرجع الرد + قايمة المصادر (لدعم ميزة "تحديد مكان المعلومة")
    """
    # 1. Retrieval
    matches = vector_store.search(doc_id=doc_id, query=question)

    if not matches:
        return ChatResponse(
            answer="لم يتم العثور على معلومات متعلقة بسؤالك في هذا المستند.",
            sources=[],
        )

    # 2. بناء الـ context من النصوص المسترجعة
    context = "\n\n".join(
        f"[صفحة {m['page_number']}]: {m['text']}" for m in matches
    )

    # 3. Generation
    llm = _build_llm()
    if llm is None:
        answer = (
            "تم استرجاع معلومات من المستند المحلي، لكن لا توجد خدمة LLM متاحة حالياً. "
            "الرد أدناه يعتمد على المحتوى المسترجع فقط."
        )
    else:
        chain = RAG_PROMPT | llm
        response = chain.invoke({"context": context, "question": question})
        answer = response.content

    # 4. تجهيز المصادر عشان الفرونت اند يقدر يعرضها/يظللها في الـ PDF
    sources = [
        SourceReference(page_number=m["page_number"], text_snippet=m["text"][:200])
        for m in matches
    ]

    return ChatResponse(answer=answer, sources=sources)
