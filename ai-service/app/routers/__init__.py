from .intent import router as intent_router
from .sentiment import router as sentiment_router
from .suggestions import router as suggestions_router

# Make routers accessible as intent, sentiment, suggestions
from . import intent, sentiment, suggestions
