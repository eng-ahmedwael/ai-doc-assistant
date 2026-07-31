"""
main.py
--------
ده نقطة التشغيل الأساسية للمشروع كله. دوره بس تجميعي:
1. يعمل instance من FastAPI
2. يفعّل CORS عشان React (اللي شغال على دومين/بورت مختلف) يقدر يكلم الـ API
3. يجمع كل الـ routers من api/ ويسجلهم

تشغيل السيرفر:
    uvicorn app.main:app --reload --port 8000

بعدها هتلاقي التوثيق التلقائي (Swagger) على:
    http://localhost:8000/docs
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.api import routes_documents, routes_chat, routes_analysis, routes_compare


app = FastAPI(
    title="AI Government Form Assistant API",
    description="مساعد ذكي لفهم وتحليل المستندات القانونية والحكومية",
    version="1.0.0",
)

# ---- CORS ----
# من غير الإعداد ده، المتصفح هيمنع React من عمل fetch/axios على الـ API
# لأنهم شغالين على origins مختلفة (localhost:3000 مقابل localhost:8000)
allowed_origins = [origin.strip() for origin in settings.frontend_origin.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- تسجيل كل الـ routers ----
# كل router فيه prefix خاص بيه (مثلاً /documents) اتحدد جوه ملفه هو
# ونضيف نسخة ثانية تحت /api عشان React يقدر يتكلم مع الـ backend بسهولة
app.include_router(routes_documents.router)
app.include_router(routes_chat.router)
app.include_router(routes_analysis.router)
app.include_router(routes_compare.router)

app.include_router(routes_documents.router, prefix="/api")
app.include_router(routes_chat.router, prefix="/api")
app.include_router(routes_analysis.router, prefix="/api")
app.include_router(routes_compare.router, prefix="/api")


@app.get("/")
def health_check():
    """endpoint بسيط للتأكد إن السيرفر شغال (مفيد وقت الـ demo والـ deployment)"""
    return {"status": "ok", "message": "AI Document Assistant API is running"}
