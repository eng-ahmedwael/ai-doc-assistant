"""
core/pdf_processor.py
----------------------
مسؤول عن حاجتين بس:
1. استخراج النص من الـ PDF صفحة بصفحة.
2. تقسيم النص لأجزاء صغيرة (chunks) مع الاحتفاظ برقم الصفحة لكل جزء.

ليه رقم الصفحة مهم؟ عشان لما الموديل يرد على سؤال، نقدر نقول للمستخدم
"المعلومة دي في صفحة 5" ونظلل مكانها فعليًا (شوف highlighter.py).

بنستخدم PyMuPDF (fitz) بدل pdfplumber هنا تحديدًا لأنه:
- أسرع بكتير في الاستخراج.
- بيدينا القدرة نبحث عن نص معين ونجيب إحداثياته (مطلوب في highlighter.py).
"""

import fitz  # PyMuPDF
from langchain.text_splitter import RecursiveCharacterTextSplitter
from app.config import settings


class PageContent:
    """تمثيل بسيط لصفحة واحدة من الـ PDF بعد الاستخراج"""

    def __init__(self, page_number: int, text: str):
        self.page_number = page_number
        self.text = text


def extract_pages(pdf_path: str) -> list[PageContent]:
    """
    بيفتح ملف الـ PDF ويرجع قايمة فيها نص كل صفحة لوحدها.

    ليه مش بنستخرج كل النص مرة واحدة كـ string واحد؟
    عشان لو عملنا كده هنفقد معرفة "الجملة دي كانت في أنهي صفحة"،
    وده أساسي لميزة تحديد مكان المعلومة.
    """
    doc = fitz.open(pdf_path)
    pages = []
    for i, page in enumerate(doc):
        text = page.get_text().strip()
        if text:  # تجاهل الصفحات الفاضية
            pages.append(PageContent(page_number=i + 1, text=text))
    doc.close()
    return pages


def chunk_pages(pages: list[PageContent]) -> list[dict]:
    """
    بياخد نصوص الصفحات ويقسمها لـ chunks صغيرة (حوالي 1000 حرف)
    مع overlap بسيط بين كل chunk والتاني عشان معلومة مهمة متتقطعش في النص.

    كل chunk بيخرج كـ dict فيه:
    - text: النص نفسه
    - page_number: رقم الصفحة اللي جه منها
    ده الشكل اللي هيتحول بعدين لـ embeddings ويتخزن في الـ vector DB.
    """
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
        separators=["\n\n", "\n", "۔", ".", " ", ""],  # بيحاول يقسم عند نهاية جملة/فقرة الأول
    )

    chunks = []
    for page in pages:
        page_chunks = splitter.split_text(page.text)
        for chunk_text in page_chunks:
            chunks.append({
                "text": chunk_text,
                "page_number": page.page_number,
            })
    return chunks


def process_pdf(pdf_path: str) -> tuple[list[dict], int]:
    """
    الدالة الرئيسية اللي بتتنادى من services/document_service.py
    بترجع: (قايمة الـ chunks الجاهزة للـ embeddings, عدد الصفحات الكلي)
    """
    pages = extract_pages(pdf_path)
    chunks = chunk_pages(pages)
    return chunks, len(pages)
