"""
services/document_service.py
------------------------------
دي "طبقة التنسيق" (orchestration layer) بين الـ API endpoints والـ core logic.

ليه محتاجين الطبقة دي أصلًا ومش بننادي core/ مباشرة من api/؟
عشان لو الـ route عايز يعمل أكتر من خطوة مع بعض (مثلاً: يحفظ الملف،
يستخرج نصه، يخزنه في الـ vector DB، ويسجل بياناته)، منحطش المنطق ده
كله جوه route function، عشان الـ API تفضل بسيطة (بس بتستقبل request
وترجع response)، وده بيسهل الاختبار (testing) والصيانة لاحقًا.
"""

import uuid
import os
from fastapi import UploadFile
from app.config import settings
from app.core.pdf_processor import process_pdf
from app.core.vector_store import vector_store
from app.schemas.document import UploadedDocument


# تخزين بسيط في الذاكرة لبيانات المستندات (metadata فقط، مش المحتوى)
# في مشروع حقيقي هتستبدل ده بقاعدة بيانات (SQLite/PostgreSQL)
_documents_registry: dict[str, UploadedDocument] = {}


async def upload_and_process_document(file: UploadFile) -> UploadedDocument:
    """
    الخطوات الكاملة من لحظة رفع الملف لحد ما يبقى جاهز للأسئلة:
    1. توليد doc_id فريد
    2. حفظ الملف على الديسك
    3. استخراج النص وتقسيمه (pdf_processor)
    4. تخزين الـ chunks في الـ vector DB (vector_store)
    5. تسجيل بيانات المستند (metadata)
    """
    doc_id = str(uuid.uuid4())

    # 1. حفظ الملف
    file_path = os.path.join(settings.upload_dir, f"{doc_id}.pdf")
    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    # 2. استخراج + تقسيم النص
    chunks, total_pages = process_pdf(file_path)

    # 3. تخزين في الـ vector DB
    vector_store.add_chunks(doc_id=doc_id, chunks=chunks)

    # 4. تسجيل البيانات (هنستخدم قيمة مبدئية لنوع المستند، تتحدث لاحقًا بعد التحليل)
    doc_record = UploadedDocument(
        doc_id=doc_id,
        filename=file.filename,
        document_type="غير محدد بعد",
        total_pages=total_pages,
        status="ready",
    )
    _documents_registry[doc_id] = doc_record

    return doc_record


def list_documents() -> list[UploadedDocument]:
    """بترجع كل المستندات المرفوعة — مستخدمة في GET /documents/"""
    return list(_documents_registry.values())


def get_document(doc_id: str) -> UploadedDocument | None:
    return _documents_registry.get(doc_id)


def delete_document(doc_id: str) -> bool:
    """بتحذف المستند من الـ vector DB ومن السجل ومن الديسك"""
    if doc_id not in _documents_registry:
        return False

    vector_store.delete_document(doc_id)
    del _documents_registry[doc_id]

    file_path = os.path.join(settings.upload_dir, f"{doc_id}.pdf")
    if os.path.exists(file_path):
        os.remove(file_path)

    return True
