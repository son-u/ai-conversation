from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List
import httpx
import os

router = APIRouter()

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")

class Message(BaseModel):
    sender: str
    text: str

class SuggestionRequest(BaseModel):
    customer_name: str
    messages: List[Message]
    intent: Optional[str] = None
    sentiment: Optional[float] = None

class Suggestion(BaseModel):
    text: str
    confidence: float
    tone: str

class SuggestionResponse(BaseModel):
    suggestions: List[Suggestion]

# Template suggestions
TEMPLATES = {
    "buying": [
        {"text": "Thank you for your interest! I'd be happy to help you with your purchase. What specific product or plan are you looking at?", "tone": "professional"},
        {"text": "Great to hear you're interested! 🎉 Let me share our best options with you. What features are most important to you?", "tone": "friendly"},
        {"text": "I appreciate you reaching out about our products. I understand choosing the right solution is important. How can I help you make the best decision?", "tone": "empathetic"},
    ],
    "complaint": [
        {"text": "I sincerely apologize for the inconvenience you've experienced. Let me look into this right away and find a solution for you.", "tone": "professional"},
        {"text": "I'm really sorry to hear about this issue. Thank you for bringing it to our attention. Let me help fix this for you immediately.", "tone": "friendly"},
        {"text": "I completely understand your frustration, and I'm truly sorry this happened. Your satisfaction is our priority. Let's work together to resolve this.", "tone": "empathetic"},
    ],
    "support": [
        {"text": "I'd be happy to help you with that. Could you provide more details about what you're trying to accomplish?", "tone": "professional"},
        {"text": "No problem at all! I'm here to help. Let me walk you through the solution step by step.", "tone": "friendly"},
        {"text": "I understand this can be confusing. Don't worry, we'll figure this out together. What exactly are you seeing on your end?", "tone": "empathetic"},
    ],
    "inquiry": [
        {"text": "Thank you for reaching out. I'd be happy to provide you with more information. What specific details would you like to know?", "tone": "professional"},
        {"text": "Great question! Let me share all the details with you. Is there a particular aspect you're most curious about?", "tone": "friendly"},
        {"text": "I appreciate your interest in learning more. I'm here to answer all your questions. Where would you like to start?", "tone": "empathetic"},
    ],
}

async def get_ollama_suggestions(customer_name: str, messages: List[Message], intent: str, sentiment: float) -> List[Suggestion]:
    """Try to get suggestions from Ollama"""
    try:
        # Build conversation context
        context = "\n".join([f"{'Customer' if m.sender == 'customer' else 'Agent'}: {m.text}" for m in messages[-5:]])
        
        sentiment_label = "positive" if sentiment > 0 else ("negative" if sentiment < 0 else "neutral")
        
        prompt = f"""You are a helpful customer service agent. Generate 3 professional reply suggestions for the following conversation.

Customer name: {customer_name}
Recent conversation:
{context}

Detected intent: {intent}
Customer sentiment: {sentiment_label}

Generate exactly 3 short, professional replies (each under 100 words). Format as:
1. [Professional tone] Reply here
2. [Friendly tone] Reply here
3. [Empathetic tone] Reply here"""

        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(
                f"{OLLAMA_URL}/api/generate",
                json={
                    "model": "llama3.2",
                    "prompt": prompt,
                    "stream": False
                }
            )
            
            if response.status_code == 200:
                data = response.json()
                text = data.get("response", "")
                return parse_ollama_response(text)
    except Exception as e:
        print(f"Ollama error: {e}")
    
    return []

def parse_ollama_response(text: str) -> List[Suggestion]:
    """Parse Ollama response into suggestions"""
    suggestions = []
    lines = text.strip().split("\n")
    
    for line in lines:
        line = line.strip()
        if not line:
            continue
            
        # Try to match pattern like "1. [tone] text"
        import re
        match = re.match(r"^\d+\.\s*\[([^\]]+)\]\s*(.+)$", line)
        if match:
            tone = match.group(1).lower().strip()
            reply = match.group(2).strip()
            suggestions.append(Suggestion(
                text=reply,
                confidence=0.8,
                tone=tone
            ))
    
    return suggestions

@router.post("", response_model=SuggestionResponse)
async def generate_suggestions(request: SuggestionRequest):
    """
    Generate reply suggestions for a conversation.
    
    Uses Ollama if available, falls back to templates.
    """
    intent = request.intent or "inquiry"
    sentiment = request.sentiment or 0.0
    
    # Try Ollama first
    suggestions = await get_ollama_suggestions(
        request.customer_name,
        request.messages,
        intent,
        sentiment
    )
    
    # If Ollama failed or returned too few, use templates
    if len(suggestions) < 2:
        templates = TEMPLATES.get(intent, TEMPLATES["inquiry"])
        suggestions = [
            Suggestion(
                text=t["text"].replace("{customer_name}", request.customer_name),
                confidence=0.7,
                tone=t["tone"]
            )
            for t in templates
        ]
    
    return SuggestionResponse(suggestions=suggestions)
