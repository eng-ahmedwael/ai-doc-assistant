<<<<<<< HEAD
# AI Government Form Assistant — Backend

مساعد ذكي لفهم وتحليل المستندات القانونية والحكومية (عقود، لوائح، شروط)
باستخدام RAG + LLM، وبيطلع تحليل منظم (Pydantic) لأهم النقاط والبنود الخطرة.

---

## الفكرة العامة للـ Architecture

```
PDF Upload → Extraction (PyMuPDF) → Chunking → Embeddings → Vector DB (Chroma)
                                                                    │
User Question ──────────────────────────────────────────────────▶ RAG Chain (LangChain)
                                                                    │
                                                          Structured Output (Pydantic)
                                                                    │
                                                          FastAPI JSON Response
                                                                    │
                                                          React Frontend (منفصل)
```

**ليه FastAPI مش Streamlit؟**
لأنك قلت هتبني الـ frontend بـ React، فالـ backend لازم يكون REST API عادي بيرجع JSON،
مش Streamlit (اللي بيرندر HTML بنفسه). FastAPI هو المعيار في السوق لعمل كده مع بايثون.

---

## هيكل المشروع (Project Structure)

```
ai-doc-assistant/
│
├── app/
│   ├── main.py                    # نقطة تشغيل FastAPI + تجميع كل الـ routers
│   ├── config.py                  # كل الإعدادات (API keys, paths, models) في مكان واحد
│   │
│   ├── schemas/                   # Pydantic models = شكل البيانات اللي بتدخل وتخرج من الـ API
│   │   ├── document.py            # DocumentSummary, KeyPoint
│   │   ├── risk.py                # RiskyClause, RiskAnalysisResult
│   │   ├── chat.py                # ChatRequest, ChatResponse, SourceReference
│   │   └── comparison.py          # ComparisonResult, ComparisonAspect
│   │
│   ├── core/                      # المنطق الأساسي (AI/ML logic) — قلب المشروع
│   │   ├── pdf_processor.py       # استخراج نص + احداثيات كل صفحة من الـ PDF
│   │   ├── embeddings.py          # تحويل النص لـ vectors (multilingual model)
│   │   ├── vector_store.py        # تخزين/بحث الـ vectors في ChromaDB
│   │   ├── rag_chain.py           # خط أنابيب RAG: retrieve + generate
│   │   ├── risk_detector.py       # كشف البنود الخطرة (الميزة المميزة للمشروع)
│   │   ├── summarizer.py          # تلخيص المستند (map-reduce)
│   │   ├── comparator.py          # مقارنة مستندين ببعض
│   │   └── highlighter.py         # تظليل مكان الإجابة داخل الـ PDF الأصلي
│   │
│   ├── services/                  # طبقة تنسيق بين الـ API والـ core (orchestration)
│   │   └── document_service.py
│   │
│   ├── api/                       # الـ endpoints اللي React هيكلمها
│   │   ├── routes_documents.py    # رفع/حذف/عرض المستندات
│   │   ├── routes_chat.py         # سؤال وجواب (RAG)
│   │   ├── routes_analysis.py     # ملخص + بنود خطرة
│   │   └── routes_compare.py      # مقارنة مستندين
│   │
│   └── utils/
│       └── file_utils.py          # دوال مساعدة عامة (validation, ids...)
│
├── storage/
│   ├── uploads/                   # ملفات الـ PDF المرفوعة
│   └── vectordb/                  # قاعدة بيانات Chroma (persist على الديسك)
│
├── tests/
│   └── test_api.py                # اختبارات أساسية للـ endpoints
│
├── requirements.txt
├── .env.example
└── README.md
```

---

## إزاي تشغله

```bash
python -m venv venv
source venv/bin/activate          # على ويندوز: venv\Scripts\activate

pip install -r requirements.txt

cp .env.example .env              # وحط فيه الـ API key بتاعك

uvicorn app.main:app --reload --port 8000
```

بعد كده افتح: `http://localhost:8000/docs`
هتلاقي Swagger UI فيه كل الـ endpoints جاهزة تجربها من المتصفح قبل ما تعمل React أصلاً.

---

## خريطة الـ Endpoints (اللي React هيتكلم معاها)

| Method | Endpoint | الوظيفة |
|---|---|---|
| POST | `/documents/upload` | رفع PDF جديد ومعالجته |
| GET | `/documents/` | عرض كل المستندات المرفوعة |
| DELETE | `/documents/{doc_id}` | حذف مستند |
| POST | `/chat/ask` | سؤال عن مستند (RAG) |
| POST | `/analysis/summary/{doc_id}` | ملخص المستند |
| POST | `/analysis/risky-clauses/{doc_id}` | كشف البنود الخطرة |
| POST | `/compare/` | مقارنة مستندين |

---

## إزاي كل حاجة اتكلمنا فيها اتحطت هنا

| الموضوع | فين في المشروع |
|---|---|
| Transformer | جوه `embeddings.py` (embedding model) و `rag_chain.py` (الـ LLM نفسه) |
| RAG | `rag_chain.py` + `vector_store.py` |
| LangChain | مستخدم كـ framework جوه `rag_chain.py`, `summarizer.py`, `comparator.py` |
| Pydantic | كل ملفات `schemas/` — تضمن إن أي رد من الموديل يبقى منظم ومضمون الشكل |
| Streamlit | اتشال، لأن React هيبقى بديله كـ frontend |
| NGROK | هتستخدمه وقت العرض بس عشان تعرض الـ FastAPI/React لايف من غير deployment حقيقي |
| Fine-tuning | ملحوظة في `risk_detector.py` — فين بالظبط ينفع تحط موديل مدرّب بدل الـ prompt |
| Quantization | نفس الملحوظة — إزاي تقلل حجم الموديل المدرّب عشان يشتغل بسرعة |

---

## خطوة بعد كده

لما تيجي تعمل React، كل اللي محتاجه إنه يعمل `fetch`/`axios` على الـ endpoints اللي فوق،
والـ response شكله ثابت ومضمون بسبب Pydantic، فمش هتتفاجئ بشكل بيانات غريب أبدًا.
=======
# ai-doc-assistant
>>>>>>> 45fbb3e67d0cf085fb180f83c4f6d025de65977a
