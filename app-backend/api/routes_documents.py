"""
api/routes_documents.py
--------------------------
كل الـ endpoints الخاصة بإدارة المستندات نفسها (رفع، عرض، حذف).
دي أول حاجة React هيتكلم معاها (شاشة رفع الملف).
"""

from fastapi import APIRouter, UploadFile, File, HTTPException
from app.schemas.document import UploadedDocument
from app.services import document_service

# APIRouter بيخلينا نقسم الـ endpoints على ملفات منفصلة حسب الموضوع
# وبعدين نجمعهم كلهم في main.py بدل ما نحط كل حاجة في ملف واحد ضخم
router = APIRouter(prefix="/documents", tags=["Documents"])


@router.post("/upload", response_model=UploadedDocument)
async def upload_document(file: UploadFile = File(...)):
    """
    رفع ملف PDF جديد. React هيستخدم FormData عشان يبعت الملف هنا:

    const formData = new FormData();
    formData.append("file", pdfFile);
    axios.post("/documents/upload", formData);
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="الملف لازم يكون PDF")

    document = await document_service.upload_and_process_document(file)
    return document


@router.get("/", response_model=list[UploadedDocument])
def get_all_documents():
    """عرض كل المستندات المرفوعة — لعمل شاشة "المستندات بتاعتي" في React"""
    return document_service.list_documents()


@router.get("/{doc_id}", response_model=UploadedDocument)
def get_document(doc_id: str):
    document = document_service.get_document(doc_id)
    if not document:
        raise HTTPException(status_code=404, detail="المستند غير موجود")
    return document


@router.delete("/{doc_id}")
def delete_document(doc_id: str):
    success = document_service.delete_document(doc_id)
    if not success:
        raise HTTPException(status_code=404, detail="المستند غير موجود")
    return {"message": "تم حذف المستند بنجاح"}
