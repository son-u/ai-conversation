from typing import Optional
import torch

# Global model storage
_models = {
    "sentiment": None,
    "intent": None,
    "embeddings": None,
    "loaded": False
}

async def load_models():
    """Load NLP models on startup"""
    global _models
    
    try:
        from transformers import pipeline
        
        # Load sentiment analysis model
        print("  Loading sentiment model...")
        _models["sentiment"] = pipeline(
            "sentiment-analysis",
            model="distilbert-base-uncased-finetuned-sst-2-english",
            device=-1  # CPU
        )
        
        # Load zero-shot classification for intent
        print("  Loading intent classifier...")
        _models["intent"] = pipeline(
            "zero-shot-classification",
            model="facebook/bart-large-mnli",
            device=-1
        )
        
        # Load sentence transformer for embeddings
        print("  Loading embeddings model...")
        from sentence_transformers import SentenceTransformer
        _models["embeddings"] = SentenceTransformer('all-MiniLM-L6-v2')
        
        _models["loaded"] = True
        
    except Exception as e:
        print(f"⚠️ Error loading models: {e}")
        print("  Some features may use fallback methods")
        _models["loaded"] = False

def get_sentiment_model():
    return _models.get("sentiment")

def get_intent_model():
    return _models.get("intent")

def get_embeddings_model():
    return _models.get("embeddings")

def get_model_status():
    return {
        "sentiment": "loaded" if _models.get("sentiment") else "not loaded",
        "intent": "loaded" if _models.get("intent") else "not loaded",
        "embeddings": "loaded" if _models.get("embeddings") else "not loaded",
        "all_loaded": _models.get("loaded", False)
    }

# Fallback keywords for when models aren't available
INTENT_KEYWORDS = {
    "buying": ["buy", "purchase", "order", "price", "cost", "pricing", "interested", "want to get", "looking for", "how much", "subscribe", "plan"],
    "complaint": ["problem", "issue", "broken", "not working", "disappointed", "frustrated", "angry", "terrible", "worst", "refund", "complaint"],
    "support": ["help", "assist", "question", "how do", "how to", "can you", "support", "guide", "explain", "trouble", "stuck"],
    "inquiry": ["information", "details", "tell me about", "what is", "describe", "features", "options"],
}

SENTIMENT_KEYWORDS = {
    "positive": ["great", "excellent", "amazing", "wonderful", "love", "thank", "happy", "pleased", "fantastic", "perfect", "awesome", "good"],
    "negative": ["bad", "terrible", "awful", "hate", "disappointed", "angry", "frustrated", "annoyed", "poor", "worst", "horrible"],
}

def fallback_intent(text: str) -> tuple[str, float]:
    """Rule-based intent detection fallback"""
    text_lower = text.lower()
    max_score = 0
    detected = "inquiry"
    
    for intent, keywords in INTENT_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        if score > max_score:
            max_score = score
            detected = intent
    
    confidence = min(0.5 + (max_score * 0.1), 0.85) if max_score > 0 else 0.4
    return detected, confidence

def fallback_sentiment(text: str) -> tuple[float, str]:
    """Rule-based sentiment analysis fallback"""
    text_lower = text.lower()
    pos = sum(1 for w in SENTIMENT_KEYWORDS["positive"] if w in text_lower)
    neg = sum(1 for w in SENTIMENT_KEYWORDS["negative"] if w in text_lower)
    
    total = pos + neg
    if total == 0:
        return 0.0, "neutral"
    
    score = (pos - neg) / total
    label = "positive" if score > 0.2 else ("negative" if score < -0.2 else "neutral")
    return score, label
