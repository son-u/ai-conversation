import axios from 'axios';
import { IConversation, IMessage } from '../models';
import {
    detectIntentHF,
    analyzeSentimentHF,
    generateSuggestionsHF,
    checkHFStatus
} from './huggingFaceService';
import { getSettings } from './settingsService';

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

// Intent keywords for rule-based fallback
const INTENT_KEYWORDS = {
    buying: ['buy', 'purchase', 'order', 'price', 'cost', 'pricing', 'interested', 'want to get', 'looking for', 'how much', 'subscribe', 'plan', 'payment'],
    complaint: ['problem', 'issue', 'broken', 'not working', 'disappointed', 'frustrated', 'angry', 'terrible', 'worst', 'refund', 'complaint', 'unacceptable'],
    support: ['help', 'assist', 'question', 'how do', 'how to', 'can you', 'support', 'guide', 'explain', 'trouble', 'stuck', 'confused'],
    inquiry: ['information', 'details', 'tell me about', 'what is', 'describe', 'features', 'options', 'available'],
};

// Sentiment keywords
const SENTIMENT_KEYWORDS = {
    positive: ['great', 'excellent', 'amazing', 'wonderful', 'love', 'thank', 'happy', 'pleased', 'fantastic', 'perfect', 'awesome', 'good', 'nice'],
    negative: ['bad', 'terrible', 'awful', 'hate', 'disappointed', 'angry', 'frustrated', 'annoyed', 'poor', 'worst', 'horrible', 'unacceptable'],
};

// Objection keywords
const OBJECTION_KEYWORDS = {
    price: ['expensive', 'costly', 'cheaper', 'discount', 'afford', 'budget', 'too much', 'price is high'],
    trust: ['trust', 'reliable', 'legitimate', 'scam', 'reviews', 'reputation', 'safe', 'secure'],
    delivery: ['delivery', 'shipping', 'arrive', 'when will', 'how long', 'delayed', 'late'],
    competitor: ['competitor', 'alternative', 'other options', 'compared to', 'vs', 'better than'],
};

/**
 * Detect intent - HuggingFace first, then rule-based fallback
 */
export async function detectIntent(text: string): Promise<{ intent: string; confidence: number }> {
    const settings = await getSettings();
    if (!settings.intentDetectionEnabled) {
        return { intent: 'none', confidence: 0 };
    }

    // Try HuggingFace first
    const hfResult = await detectIntentHF(text);
    if (hfResult) {
        console.log('✅ Intent detected via HuggingFace:', hfResult);
        return hfResult;
    }

    // Try Ollama as secondary option
    try {
        const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
            model: 'llama3.2',
            prompt: `Classify this customer message into exactly one category: buying, complaint, support, or inquiry.

Message: "${text}"

Respond with only the category name, nothing else.`,
            stream: false,
        }, { timeout: 10000 });

        const result = response.data?.response?.toLowerCase().trim();
        if (['buying', 'complaint', 'support', 'inquiry'].includes(result)) {
            console.log('✅ Intent detected via Ollama:', result);
            return { intent: result, confidence: 0.85 };
        }
    } catch {
        // Fall back to rule-based
    }

    // Rule-based fallback
    console.log('📋 Using rule-based intent detection');
    const textLower = text.toLowerCase();
    let maxScore = 0;
    let detectedIntent = 'inquiry';

    for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
        let score = 0;
        for (const keyword of keywords) {
            if (textLower.includes(keyword)) {
                score += 1;
            }
        }
        if (score > maxScore) {
            maxScore = score;
            detectedIntent = intent;
        }
    }

    const confidence = maxScore > 0 ? Math.min(settings.intentConfidenceThreshold + (maxScore * 0.1), 0.9) : 0.4;
    return { intent: detectedIntent, confidence };
}

/**
 * Analyze sentiment - HuggingFace first, then rule-based fallback
 */
export async function analyzeSentiment(text: string): Promise<{ sentiment: number; label: string }> {
    const settings = await getSettings();
    if (!settings.sentimentAnalysisEnabled) {
        return { sentiment: 0, label: 'neutral' };
    }

    // Try HuggingFace first
    const hfResult = await analyzeSentimentHF(text);
    if (hfResult) {
        console.log('✅ Sentiment analyzed via HuggingFace:', hfResult);
        return hfResult;
    }

    // Rule-based sentiment analysis
    console.log('📋 Using rule-based sentiment analysis');
    const textLower = text.toLowerCase();
    let positiveCount = 0;
    let negativeCount = 0;

    for (const word of SENTIMENT_KEYWORDS.positive) {
        if (textLower.includes(word)) positiveCount++;
    }
    for (const word of SENTIMENT_KEYWORDS.negative) {
        if (textLower.includes(word)) negativeCount++;
    }

    const total = positiveCount + negativeCount;
    let sentiment = 0;

    if (total > 0) {
        sentiment = (positiveCount - negativeCount) / total;
    }

    let label = 'neutral';
    if (sentiment > 0.2) label = 'positive';
    else if (sentiment < -0.2) label = 'negative';

    return { sentiment, label };
}

/**
 * Detect objections in customer message
 */
export function detectObjections(text: string): string[] {
    const textLower = text.toLowerCase();
    const objections: string[] = [];

    for (const [type, keywords] of Object.entries(OBJECTION_KEYWORDS)) {
        for (const keyword of keywords) {
            if (textLower.includes(keyword)) {
                objections.push(type);
                break;
            }
        }
    }

    return objections;
}

/**
 * Full message analysis
 */
export async function analyzeMessage(
    text: string,
    _conversationHistory: IMessage[] = []
): Promise<{
    intent?: string;
    intentConfidence?: number;
    sentiment?: number;
    emotions?: string[];
    objections?: string[];
}> {
    const [intentResult, sentimentResult] = await Promise.all([
        detectIntent(text),
        analyzeSentiment(text),
    ]);

    const objections = detectObjections(text);

    // Detect emotions based on sentiment and keywords
    const emotions: string[] = [];
    if (sentimentResult.sentiment > 0.3) emotions.push('happy');
    if (sentimentResult.sentiment < -0.3) emotions.push('frustrated');
    if (objections.includes('price')) emotions.push('concerned');

    return {
        intent: intentResult.intent,
        intentConfidence: intentResult.confidence,
        sentiment: sentimentResult.sentiment,
        emotions,
        objections,
    };
}

/**
 * Generate reply suggestions - HuggingFace first, then templates
 */
export async function generateReplySuggestions(
    conversation: Partial<IConversation>
): Promise<Array<{ text: string; confidence: number; tone: string }>> {
    const settings = await getSettings();
    if (!settings.replySuggestionsEnabled) {
        return [];
    }

    const messages = conversation.messages || [];
    const lastMessage = messages[messages.length - 1];
    const customerName = conversation.customerName || 'Customer';

    if (!lastMessage || lastMessage.sender !== 'customer') {
        return getDefaultSuggestions();
    }

    const intent = lastMessage.aiInsights?.intent || 'inquiry';
    const sentiment = lastMessage.aiInsights?.sentiment || 0;

    // Try HuggingFace for AI-generated suggestions
    const hfSuggestions = await generateSuggestionsHF(
        lastMessage.text,
        customerName,
        intent,
        sentiment
    );

    if (hfSuggestions && hfSuggestions.length >= 2) {
        console.log('✅ Suggestions generated via HuggingFace');
        return hfSuggestions;
    }

    // Try Ollama as secondary option
    try {
        const conversationContext = messages
            .slice(-5)
            .map(m => `${m.sender === 'customer' ? 'Customer' : 'Agent'}: ${m.text}`)
            .join('\n');

        const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
            model: 'llama3.2',
            prompt: `You are a helpful customer service agent. Generate 3 professional reply suggestions for the following conversation.

Customer name: ${customerName}
Recent conversation:
${conversationContext}

Detected intent: ${intent}
Customer sentiment: ${sentiment > 0 ? 'positive' : sentiment < 0 ? 'negative' : 'neutral'}

Generate exactly 3 short, professional replies (each under 100 words). Format as:
1. [Professional tone] Reply here
2. [Friendly tone] Reply here  
3. [Empathetic tone] Reply here`,
            stream: false,
        }, { timeout: 15000 });

        const suggestions = parseOllamaSuggestions(response.data?.response || '');
        if (suggestions.length >= 2) {
            console.log('✅ Suggestions generated via Ollama');
            return suggestions;
        }
    } catch (error) {
        console.error('Ollama suggestion error:', error);
    }

    // Template-based fallback suggestions
    console.log('📋 Using template-based suggestions');
    return getTemplateSuggestions(intent, sentiment, customerName);
}

function parseOllamaSuggestions(response: string): Array<{ text: string; confidence: number; tone: string }> {
    const suggestions: Array<{ text: string; confidence: number; tone: string }> = [];
    const lines = response.split('\n').filter(l => l.trim());

    for (const line of lines) {
        const match = line.match(/^\d+\.\s*\[([^\]]+)\]\s*(.+)/);
        if (match) {
            suggestions.push({
                text: match[2].trim(),
                confidence: 0.8,
                tone: match[1].toLowerCase(),
            });
        }
    }

    return suggestions;
}

function getTemplateSuggestions(
    intent: string,
    sentiment: number,
    customerName: string
): Array<{ text: string; confidence: number; tone: string }> {
    const templates: Record<string, Array<{ text: string; tone: string }>> = {
        buying: [
            { text: `Thank you for your interest, ${customerName}! I'd be happy to help you with your purchase. What specific product or plan are you looking at?`, tone: 'professional' },
            { text: `Great to hear you're interested! Let me share our best options with you. What features are most important to you?`, tone: 'friendly' },
            { text: `I appreciate you reaching out about our products. I understand choosing the right solution is important. How can I help you make the best decision?`, tone: 'empathetic' },
            // Variations
            { text: `Hello ${customerName}, I can definitely assist you with placing an order. Do you have a specific item in mind?`, tone: 'direct' },
            { text: `That's a great choice! I can help you get started with that. Shall we review the pricing options?`, tone: 'enthusiastic' },
            { text: `Thanks for considering us! To ensure you get the perfect fit, could you tell me a bit more about your needs?`, tone: 'consultative' }
        ],
        complaint: [
            { text: `I sincerely apologize for the inconvenience you've experienced, ${customerName}. Let me look into this right away and find a solution for you.`, tone: 'professional' },
            { text: `I'm really sorry to hear about this issue. Thank you for bringing it to our attention. Let me help fix this for you immediately.`, tone: 'friendly' },
            { text: `I completely understand your frustration, and I'm truly sorry this happened. Your satisfaction is our priority. Let's work together to resolve this.`, tone: 'empathetic' },
            // Variations
            { text: `I'm on it. Please give me a moment to investigate what went wrong here.`, tone: 'action-oriented' },
            { text: `Thank you for your patience. I'm going to make this right for you. Can you confirm your order details?`, tone: 'reassuring' },
            { text: `I see the issue and I apologize. Let's get this sorted out as quickly as possible.`, tone: 'direct' }
        ],
        support: [
            { text: `I'd be happy to help you with that, ${customerName}. Could you provide more details about what you're trying to accomplish?`, tone: 'professional' },
            { text: `No problem at all! I can walk you through the steps. Where exactly are you getting stuck?`, tone: 'friendly' },
            { text: `I understand that can be efficient. Let's troubleshoot this together so you can get back on track.`, tone: 'empathetic' },
            // Variations
            { text: `Let's solve this. Can you tell me what error message you're seeing, if any?`, tone: 'troubleshooting' },
            { text: `Sure thing! I have the manual right here. Let's go through it step-by-step.`, tone: 'helpful' },
            { text: `I can certainly assist. To better guide you, are you on desktop or mobile?`, tone: 'investigative' }
        ],
        inquiry: [
            { text: `Thanks for asking, ${customerName}. I can certainly provide more information about that. What specific details would you like to know?`, tone: 'professional' },
            { text: `Happy to help! We have a lot of great features. Is there one in particular that caught your eye?`, tone: 'friendly' },
            { text: `That's a great question. I want to make sure I give you the most relevant answer. Could you clarify what you're looking for?`, tone: 'helpful' },
            // Variations
            { text: `Here is the info you requested. Is there anything else you'd like to explore?`, tone: 'direct' },
            { text: `We'd love to tell you more! Let me send you a quick overview.`, tone: 'enthusiastic' },
            { text: `Good question. Let me check the documentation to give you a precise answer.`, tone: 'precise' }
        ]
    };

    const pool = templates[intent] || templates.inquiry;

    // Shuffle and pick 3 unique
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3).map(t => ({
        text: t.text,
        confidence: 0.7 + (Math.random() * 0.2), // Random confidence 0.7-0.9
        tone: t.tone
    }));
}

function getDefaultSuggestions(): Array<{ text: string; confidence: number; tone: string }> {
    return [
        { text: 'Hello! How can I assist you today?', confidence: 0.6, tone: 'professional' },
        { text: 'Hi there! What brings you here today?', confidence: 0.6, tone: 'friendly' },
        { text: 'Welcome! I\'m here to help. What can I do for you?', confidence: 0.6, tone: 'empathetic' },
    ];
}

/**
 * Get AI service status
 */
export async function getAIServiceStatus(): Promise<{
    huggingface: { configured: boolean; working: boolean };
    ollama: boolean;
    fallback: boolean;
}> {
    const hfStatus = await checkHFStatus();

    let ollamaWorking = false;
    try {
        await axios.get(`${OLLAMA_URL}/api/tags`, { timeout: 2000 });
        ollamaWorking = true;
    } catch {
        // Ollama not available
    }

    return {
        huggingface: {
            configured: hfStatus.configured,
            working: hfStatus.working,
        },
        ollama: ollamaWorking,
        fallback: true, // Rule-based always available
    };
}
