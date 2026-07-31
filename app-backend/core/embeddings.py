"""
core/embeddings.py
--------------------
مسؤول عن تحويل النص (عربي أو إنجليزي) لـ vector من الأرقام (embedding)،
عشان نقدر نقارن "قرب المعنى" بين سؤال المستخدم وأجزاء المستند رياضيًا
(cosine similarity) بدل مقارنة كلمات حرفية.

ده هو الـ "Transformer" اللي اتكلمنا عنه — الموديل هنا نوعه sentence-transformer،
وهو نفسه بنية Transformer لكن متخصص إنه يطلع تمثيل رقمي (مش نص) للجملة كلها.

بنستخدم موديل multilingual تحديدًا (مش موديل إنجليزي بس) لأن المستندات
اللي هنشتغل عليها عربي في الأغلب (عقود، لوائح مصرية).
"""

import hashlib
import math
from app.config import settings


class EmbeddingModel:
    """Wrapper بسيط يدعم موديل فعلي أو fallback بسيط بدون الاعتماد على API."""

    def __init__(self):
        self.model = None

    def _ensure_model(self):
        if self.model is not None:
            return self.model

        try:
            from sentence_transformers import SentenceTransformer
            self.model = SentenceTransformer(settings.embedding_model_name)
        except Exception:
            self.model = "fallback"

        return self.model

    def _fallback_embed(self, text: str) -> list[float]:
        tokens = [t.lower() for t in text.replace("\n", " ").split() if t]
        vector = [0.0] * 8
        for token in tokens:
            digest = hashlib.sha256(token.encode("utf-8")).hexdigest()
            index = int(digest[:2], 16) % 8
            vector[index] += 1.0

        magnitude = math.sqrt(sum(value * value for value in vector))
        if magnitude:
            vector = [value / magnitude for value in vector]
        return vector

    def embed_texts(self, texts: list[str]) -> list[list[float]]:
        """تحويل قائمة نصوص إلى قائمة vectors دفعة واحدة."""
        if not texts:
            return []

        model = self._ensure_model()
        if model == "fallback":
            return [self._fallback_embed(text) for text in texts]

        return model.encode(texts, normalize_embeddings=True).tolist()

    def embed_query(self, text: str) -> list[float]:
        """تحويل سؤال المستخدم إلى vector واحد."""
        model = self._ensure_model()
        if model == "fallback":
            return self._fallback_embed(text)

        return model.encode([text], normalize_embeddings=True)[0].tolist()


embedding_model = EmbeddingModel()
