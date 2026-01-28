import { Router, Request, Response } from 'express';
import { analyzeMessage, generateReplySuggestions, detectIntent, analyzeSentiment, getAIServiceStatus } from '../services/aiService';
import { Conversation } from '../models';
import mongoose from 'mongoose';
import { inMemoryStore } from '../services/inMemoryStore';

const router = Router();

// Helper to check if MongoDB is connected
const isMongoConnected = () => mongoose.connection.readyState === 1;

// Analyze a single message
router.post('/analyze', async (req: Request, res: Response) => {
    try {
        const { text, conversationHistory = [] } = req.body;

        if (!text) {
            return res.status(400).json({ error: 'Text is required' });
        }

        const analysis = await analyzeMessage(text, conversationHistory);
        res.json(analysis);
    } catch (error) {
        console.error('Error analyzing message:', error);
        res.status(500).json({ error: 'Failed to analyze message' });
    }
});

// Detect intent
router.post('/intent', async (req: Request, res: Response) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({ error: 'Text is required' });
        }

        const result = await detectIntent(text);
        res.json(result);
    } catch (error) {
        console.error('Error detecting intent:', error);
        res.status(500).json({ error: 'Failed to detect intent' });
    }
});

// Analyze sentiment
router.post('/sentiment', async (req: Request, res: Response) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({ error: 'Text is required' });
        }

        const result = await analyzeSentiment(text);
        res.json(result);
    } catch (error) {
        console.error('Error analyzing sentiment:', error);
        res.status(500).json({ error: 'Failed to analyze sentiment' });
    }
});

// Generate reply suggestions
router.post('/suggestions', async (req: Request, res: Response) => {
    try {
        const { conversationId, text, conversationHistory = [] } = req.body;

        let conversation;
        if (conversationId) {
            if (isMongoConnected()) {
                conversation = await Conversation.findById(conversationId);
            } else {
                conversation = inMemoryStore.getConversation(conversationId);
            }

            if (!conversation) {
                return res.status(404).json({ error: 'Conversation not found' });
            }
        }

        const suggestions = await generateReplySuggestions(
            (conversation || { messages: conversationHistory, customerName: 'Customer' }) as any
        );

        res.json({ suggestions });
    } catch (error) {
        console.error('Error generating suggestions:', error);
        res.status(500).json({ error: 'Failed to generate suggestions' });
    }
});

// Get AI service status
router.get('/status', async (req: Request, res: Response) => {
    try {
        const status = await getAIServiceStatus();

        res.json({
            status: 'ok',
            aiBackends: {
                huggingface: {
                    configured: status.huggingface.configured,
                    working: status.huggingface.working,
                    status: status.huggingface.working ? 'active' : status.huggingface.configured ? 'error' : 'not configured',
                },
                ollama: {
                    status: status.ollama ? 'active' : 'offline',
                },
                fallback: {
                    status: 'active',
                    type: 'rule-based',
                },
            },
            models: {
                intent: status.huggingface.working ? 'HuggingFace (BART)' : status.ollama ? 'Ollama (Llama)' : 'Rule-based',
                sentiment: status.huggingface.working ? 'HuggingFace (DistilBERT)' : 'Rule-based',
                suggestions: status.huggingface.working ? 'HuggingFace (Flan-T5)' : status.ollama ? 'Ollama (Llama)' : 'Templates',
            },
        });
    } catch (error) {
        console.error('Error checking AI status:', error);
        res.status(500).json({ error: 'Failed to check AI status' });
    }
});

export default router;
