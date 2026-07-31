"""
utils/file_utils.py
----------------------
دوال مساعدة عامة، مش مرتبطة بموضوع معين، ممكن تتستخدم في أكتر من مكان.
"""

MAX_FILE_SIZE_MB = 20


def is_valid_pdf_size(file_bytes: bytes) -> bool:
    """التأكد إن حجم الملف المرفوع مش أكبر من الحد المسموح"""
    size_mb = len(file_bytes) / (1024 * 1024)
    return size_mb <= MAX_FILE_SIZE_MB
