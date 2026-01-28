from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import routers
from app.routers import intent, sentiment, suggestions

# Lifespan for model loading
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Load models
    print("🚀 Loading AI models...")
    from app.models.nlp_models import load_models
    await load_models()
    print("✅ AI models loaded successfully")
    yield
    # Shutdown
    print("👋 Shutting down AI service")

app = FastAPI(
    title="AI Conversation Intelligence Service",
    description="AI-powered NLP service for intent detection, sentiment analysis, and reply suggestions",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(intent.router, prefix="/api/intent", tags=["Intent Detection"])
app.include_router(sentiment.router, prefix="/api/sentiment", tags=["Sentiment Analysis"])
app.include_router(suggestions.router, prefix="/api/suggestions", tags=["Reply Suggestions"])

@app.get("/")
async def root():
    return {
        "name": "AI Conversation Intelligence Service",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "intent": "/api/intent",
            "sentiment": "/api/sentiment",
            "suggestions": "/api/suggestions",
            "health": "/health"
        }
    }

@app.get("/health")
async def health_check():
    from app.models.nlp_models import get_model_status
    return {
        "status": "healthy",
        "models": get_model_status()
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
