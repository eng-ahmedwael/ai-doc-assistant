"""
config.py
---------
ده الملف اللي فيه كل إعدادات المشروع في مكان واحد.
بدل ما تكرر os.getenv() في كل ملف، بتكتبها هنا مرة واحدة وتستوردها في أي مكان.

استخدام pydantic-settings هنا مش صدفة: هو بيقرأ متغيرات البيئة (.env)
ويتأكد إن كل قيمة من النوع الصح (string, int...) قبل ما المشروع حتى يشتغل.
لو ناقص متغير مهم، هيديك error واضح فورًا بدل ما يكسر في نص التشغيل.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from pathlib import Path


class Settings(BaseSettings):
    # ---- LLM Settings ----
    anthropic_api_key: str = ""
    llm_model_name: str = "claude-sonnet-4-6"

    # ---- Embeddings ----
    embedding_model_name: str = "intfloat/multilingual-e5-large"

    # ---- Storage Paths ----
    upload_dir: str = "storage/uploads"
    vector_db_dir: str = "storage/vectordb"

    # ---- Chunking (تقسيم النص لأجزاء صغيرة قبل ما يتحول لـ embeddings) ----
    chunk_size: int = 1000
    chunk_overlap: int = 150

    # ---- Retrieval ----
    retriever_top_k: int = 5

    # ---- CORS (عشان React يقدر يكلم الـ API من دومين تاني) ----
    frontend_origin: str = "http://localhost:3000,http://localhost:5173"

    # بيقول لـ pydantic يقرأ القيم دي من ملف .env تلقائيًا
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


# نعمل نسخة واحدة بس من الإعدادات ونستخدمها في كل المشروع (Singleton pattern)
settings = Settings()

# نتأكد إن مجلدات التخزين موجودة فعليًا وقت أول تشغيل
Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
Path(settings.vector_db_dir).mkdir(parents=True, exist_ok=True)
