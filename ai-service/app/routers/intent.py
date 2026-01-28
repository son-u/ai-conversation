from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List

from app.models import get_intent_model, fallback_intent

router = APIRouter()

class IntentRequest(BaseModel):
    text: str
    conversation_history: Optional[List[str]] = None

class IntentResponse(BaseModel):
    intent: str
    confidence: float
    all_scores: Optional[dict] = None

# Intent labels
INTENT_LABELS = ["buying", "complaint", "support", "inquiry"]

@router.post("", response_model=IntentResponse)
async def detect_intent(request: IntentRequest):
    """
    Detect the intent of a customer message.
    
    Possible intents:
    - buying: Customer wants to purchase something
    - complaint: Customer is complaining about an issue
    - support: Customer needs help or assistance
    - inquiry: Customer is asking for information
    """
    try:
        model = get_intent_model()
        
        if model:
            # Use zero-shot classification
            result = model(request.text, INTENT_LABELS)
            
            return IntentResponse(
                intent=result["labels"][0],
                confidence=result["scores"][0],
                all_scores=dict(zip(result["labels"], result["scores"]))
            )
        else:
            # Fallback to rule-based
            intent, confidence = fallback_intent(request.text)
            return IntentResponse(
                intent=intent,
                confidence=confidence,
                all_scores=None
            )
            
    except Exception as e:
        # Fallback on error
        intent, confidence = fallback_intent(request.text)
        return IntentResponse(
            intent=intent,
            confidence=confidence,
            all_scores=None
        )

@router.get("/labels")
async def get_intent_labels():
    """Get all possible intent labels"""
    return {"labels": INTENT_LABELS}
