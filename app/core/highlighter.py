"""
core/highlighter.py
----------------------
مسؤول عن ميزة "تحديد مكان المعلومة داخل الـ PDF" اللي طلبتها في المتطلبات.

الفكرة: لما الموديل يرد على سؤال ويقول "المعلومة دي جت من صفحة 5"،
احنا نقدر فعليًا نفتح الصفحة دي ونعمل تظليل (highlight) على النص المتطابق،
ونطلع نسخة جديدة من الـ PDF فيها التظليل ده، عشان React يعرضها للمستخدم.

بنستخدم PyMuPDF هنا لأنه بيدي قدرة search_for() اللي بترجع إحداثيات
النص بالظبط داخل الصفحة (bounding box)، مش بس "موجود ولا لأ".
"""

import fitz  # PyMuPDF
import os
from app.config import settings


def highlight_snippet_in_pdf(pdf_path: str, page_number: int, snippet: str) -> str:
    """
    بتفتح الـ PDF الأصلي، تظلل الجزء المطابق لـ snippet في الصفحة المحددة،
    وتحفظ نسخة جديدة من الملف، وترجع مسارها.

    ملاحظة: snippet ممكن يكون جزء طويل شوية من النص (200 حرف مثلاً)،
    فبنقسمه لجمل أقصر ونحاول نظلل كل جزء لوحده، لأن search_for()
    بيشتغل أحسن مع نصوص قصيرة نسبيًا.
    """
    doc = fitz.open(pdf_path)

    if page_number - 1 >= len(doc):
        doc.close()
        raise ValueError("رقم الصفحة غير موجود في هذا المستند")

    page = doc[page_number - 1]  # PyMuPDF بيبدأ العد من صفر

    # بنقسم الـ snippet لجمل قصيرة عشان نزود احتمالية إيجاد تطابق فعلي
    fragments = [f.strip() for f in snippet.split("،") if len(f.strip()) > 15]
    fragments = fragments or [snippet[:80]]  # fallback لو التقسيم فشل

    for fragment in fragments:
        instances = page.search_for(fragment)
        for inst in instances:
            page.add_highlight_annot(inst)

    # بنحفظ نسخة جديدة (متلوش النسخة الأصلية) في مجلد مؤقت
    output_dir = os.path.join(settings.upload_dir, "highlighted")
    os.makedirs(output_dir, exist_ok=True)

    output_filename = f"highlighted_p{page_number}_{os.path.basename(pdf_path)}"
    output_path = os.path.join(output_dir, output_filename)

    doc.save(output_path)
    doc.close()

    return output_path
