"""
tests/test_api.py
--------------------
اختبارات أساسية للتأكد إن الـ API شغالة صح. مفيدة كمان وقت العرض
عشان تقول للجنة "المشروع فيه tests" — ده بيدي مصداقية إضافية.

تشغيل الاختبارات:
    pytest tests/
"""

from fastapi.testclient import TestClient
from app.main import app
from app.schemas.document import UploadedDocument
from app.services import document_service
from app.core.vector_store import vector_store

client = TestClient(app)


def test_health_check():
    """التأكد إن السيرفر بيرد أساسًا"""
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_list_documents_empty():
    """التأكد إن endpoint عرض المستندات شغال (حتى لو القايمة فاضية)"""
    response = client.get("/documents/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_upload_rejects_non_pdf():
    """التأكد إن النظام بيرفض أي ملف مش PDF"""
    fake_file = ("test.txt", b"hello world", "text/plain")
    response = client.post("/documents/upload", files={"file": fake_file})
    assert response.status_code == 400


def test_summary_falls_back_without_api_key():
    """لو مفيش API key، يجب أن يرجع تحليلًا منظمًا بديلًا بدل ما يكسّر"""
    doc_id = "fallback-doc"
    document_service._documents_registry[doc_id] = UploadedDocument(
        doc_id=doc_id,
        filename="sample.pdf",
        document_type="عقد إيجار",
        total_pages=1,
        status="ready",
    )
    vector_store.add_chunks(doc_id, [{"text": "هذا عقد إيجار لمدة سنة", "page_number": 1}])

    response = client.post(f"/analysis/summary/{doc_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["doc_id"] == doc_id
    assert data["overall_summary"]
    assert data["key_points"]
