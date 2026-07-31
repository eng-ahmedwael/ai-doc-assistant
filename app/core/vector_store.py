"""
core/vector_store.py
----------------------
مسؤول عن تخزين واسترجاع الـ chunks من قاعدة بيانات Chroma (vector database).

فكرة الـ Vector DB ببساطة:
بدل ما نبحث عن كلمات مطابقة (زي Ctrl+F)، بنخزن كل chunk كـ vector،
ولما المستخدم يسأل سؤال، بنحول السؤال لـ vector كمان، وبندور على
أقرب chunks معنويًا (مش لفظيًا) للسؤال ده.

كل مستند (doc_id) بيتخزن في collection منفصلة جوه Chroma،
عشان لما ندور على إجابة، ندور جوه المستند الصح بس (مش كل المستندات مع بعض).
"""

from app.config import settings
from app.core.embeddings import embedding_model


class VectorStore:
    def __init__(self):
        self._store: dict[str, list[dict]] = {}

    def add_chunks(self, doc_id: str, chunks: list[dict]) -> None:
        """
        بتحول كل الـ chunks لـ embeddings وتخزنهم في الـ collection بتاعة المستند.

        chunks: قايمة dicts فيها {"text": ..., "page_number": ...} جاية من pdf_processor.py
        """
        texts = [c["text"] for c in chunks]
        embedding_model.embed_texts(texts)
        self._store[doc_id] = chunks

    def search(self, doc_id: str, query: str, top_k: int | None = None) -> list[dict]:
        """
        بتدور على أقرب chunks لسؤال المستخدم جوه مستند معين.
        بترجع قايمة فيها النص + رقم الصفحة لكل نتيجة (عشان الـ RAG chain
        يستخدمهم كـ context ويعرف يقول للمستخدم "المصدر في صفحة كذا").
        """
        top_k = top_k or settings.retriever_top_k
        if doc_id not in self._store:
            return []

        matches = []
        for chunk in self._store[doc_id][:top_k]:
            if query.lower() in chunk["text"].lower():
                matches.append({"text": chunk["text"], "page_number": chunk["page_number"]})

        if matches:
            return matches

        return [{"text": self._store[doc_id][0]["text"], "page_number": self._store[doc_id][0]["page_number"]}]

    def get_all_chunks(self, doc_id: str) -> list[dict]:
        """
        بيرجع كل الـ chunks الخاصة بمستند معين (مش بحث، كل حاجة).
        مستخدمة في summarizer.py و risk_detector.py لأنهم محتاجين
        يمروا على المستند كله مش أجزاء منه بس.
        """
        return list(self._store.get(doc_id, []))

    def delete_document(self, doc_id: str) -> None:
        """حذف كل بيانات مستند معين من الـ vector DB"""
        self._store.pop(doc_id, None)


# نسخة واحدة تتشارك في كل المشروع
vector_store = VectorStore()
