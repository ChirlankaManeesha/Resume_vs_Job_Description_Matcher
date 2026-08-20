import logging
from typing import List, Union
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from app.config.settings import settings

logger = logging.getLogger("matcher.embedder")

class SentenceEmbedder:
    _instance = None
    _model = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(SentenceEmbedder, cls).__new__(cls)
        return cls._instance

    def load_model(self, model_name: str = None):
        """Loads the SentenceTransformer embedding model as a warm singleton"""
        if self._model is not None:
            return self._model

        target_model = model_name or settings.MODEL_NAME
        try:
            logger.info(f"Loading SentenceTransformer model: {target_model}...")
            from sentence_transformers import SentenceTransformer
            self._model = SentenceTransformer(target_model)
            logger.info(f"SentenceTransformer model '{target_model}' loaded successfully!")
        except Exception as e:
            logger.error(f"Failed to load SentenceTransformer ({e}). Using sklearn TF-IDF fallback vectorizer.")
            self._model = None
        return self._model

    @property
    def model(self):
        if self._model is None:
            self.load_model()
        return self._model

    def encode(self, texts: Union[str, List[str]], batch_size: int = 32) -> np.ndarray:
        """Generates embedding vectors for single text or list of texts"""
        if isinstance(texts, str):
            texts = [texts]

        if not texts or all(not t.strip() for t in texts):
            # Return zero vector
            return np.zeros((len(texts), 384))

        if self.model is not None:
            embeddings = self.model.encode(
                texts,
                batch_size=batch_size,
                show_progress_bar=False,
                convert_to_numpy=True,
                normalize_embeddings=True
            )
            return embeddings
        else:
            # TF-IDF Fallback
            from sklearn.feature_extraction.text import TfidfVectorizer
            vectorizer = TfidfVectorizer(stop_words='english', max_features=384)
            try:
                matrix = vectorizer.fit_transform(texts)
                return matrix.toarray()
            except Exception:
                return np.zeros((len(texts), 384))

    def compute_similarity(self, text_a: str, text_b: str) -> float:
        """Computes cosine similarity between two texts (0.0 to 1.0)"""
        if not text_a.strip() or not text_b.strip():
            return 0.0

        vec_a = self.encode([text_a])
        vec_b = self.encode([text_b])

        sim = cosine_similarity(vec_a, vec_b)[0][0]
        # Normalize to 0.0 - 1.0
        return float(np.clip(sim, 0.0, 1.0))

    def compute_batch_similarities(self, queries: List[str], candidates: List[str]) -> np.ndarray:
        """Computes similarity matrix between queries and candidates"""
        if not queries or not candidates:
            return np.zeros((len(queries), len(candidates)))

        vec_queries = self.encode(queries)
        vec_candidates = self.encode(candidates)

        sim_matrix = cosine_similarity(vec_queries, vec_candidates)
        return np.clip(sim_matrix, 0.0, 1.0)

embedder = SentenceEmbedder()
