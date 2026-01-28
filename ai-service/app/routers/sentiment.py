from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List

from app.models import get_sentiment_model, fallback_sentiment

router = APIRouter()

class SentimentRequest(BaseModel):
    text: str

class SentimentResponse(BaseModel):
    sentiment: float  # -1 to 1
    label: str  # positive, negative, neutral
    confidence: float

@router.post("", response_model=SentimentResponse)
async def analyze_sentiment(request: SentimentRequest):
    """
    Analyze the sentiment of a message.
    
    Returns:
    - sentiment: Float from -1 (negative) to 1 (positive)
    - label: positive, negative, or neutral
    - confidence: How confident the model is
    """
    try:
        model = get_sentiment_model()
        
        if model:
            result = model(request.text)[0]
            
            # Convert to -1 to 1 scale
            label = result["label"].lower()
            score = result["score"]
            
            if label == "positive":
                sentiment = score
            elif label == "negative":
                sentiment = -score
            else:
                sentiment = 0.0
            
            return SentimentResponse(
                sentiment=sentiment,
                label=label,
                confidence=score
            )
        else:
            # Fallback
            sentiment, label = fallback_sentiment(request.text)
            return SentimentResponse(
                sentiment=sentiment,
                label=label,
                confidence=0.7
            )
            
    except Exception as e:
        sentiment, label = fallback_sentiment(request.text)
        return SentimentResponse(
            sentiment=sentiment,
            label=label,
            confidence=0.5
        )

@router.post("/batch")
async def analyze_batch(texts: List[str]):
    """Analyze sentiment for multiple texts"""
    results = []
    for text in texts:
        req = SentimentRequest(text=text)
        result = await analyze_sentiment(req)
        results.append(result)
    return {"results": results}
