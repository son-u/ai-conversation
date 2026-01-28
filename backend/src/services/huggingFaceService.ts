import axios from 'axios';

// HuggingFace Inference API configuration
const HF_API_URL = 'https://api-inference.huggingface.co/models';
const HF_API_KEY = process.env.HUGGINGFACE_API_KEY || '';

// Models to use - using serverless inference compatible models
const MODELS = {
    // Text classification for sentiment - using a smaller, serverless-compatible model
    sentiment: 'cardiffnlp/twitter-roberta-base-sentiment-latest',
    // Zero-shot classification for intent
    zeroShot: 'MoritzLaworski/multilingual-e5-small-nli',
    // Text2Text for generation
    textGen: 'google/flan-t5-large',
};

// Intent labels for classification
const INTENT_LABELS = ['buying intent', 'complaint', 'support request', 'information inquiry'];

// Map HuggingFace results to our intent types
const INTENT_MAP: Record<string, string> = {
    'buying intent': 'buying',
    'complaint': 'complaint',
    'support request': 'support',
    'information inquiry': 'inquiry',
};

interface HFClassificationResult {
    label: string;
    score: number;
}

interface HFZeroShotResult {
    sequence: string;
    labels: string[];
    scores: number[];
}

interface HFTextGenResult {
    generated_text: string;
}

/**
 * Make a request to HuggingFace Inference API with robust error handling
 */
async function hfRequest<T>(model: string, payload: object, retries = 2): Promise<T | null> {
    if (!HF_API_KEY) {
        console.log('⚠️ HuggingFace API key not configured');
        return null;
    }

    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const response = await axios.post(
                `${HF_API_URL}/${model}`,
                payload,
                {
                    headers: {
                        'Authorization': `Bearer ${HF_API_KEY}`,
                        'Content-Type': 'application/json',
                    },
                    timeout: 60000, // 60 second timeout for model loading
                }
            );

            // Handle model loading response (as object with error)
            if (response.data?.error?.includes('loading') || response.data?.error?.includes('currently loading')) {
                const estimatedTime = response.data?.estimated_time || 20;
                console.log(`🔄 Model ${model} is loading, waiting ${estimatedTime}s...`);
                await new Promise(resolve => setTimeout(resolve, estimatedTime * 1000));
                continue;
            }

            console.log(`✅ HuggingFace ${model} responded successfully`);
            return response.data as T;
        } catch (error: any) {
            const status = error.response?.status;
            const errorData = error.response?.data;

            // Model is loading, wait and retry
            if (status === 503) {
                const estimatedTime = errorData?.estimated_time || 20;
                console.log(`🔄 Model ${model} loading (503), waiting ${estimatedTime}s...`);
                await new Promise(resolve => setTimeout(resolve, estimatedTime * 1000));
                continue;
            }

            // Rate limit, wait longer
            if (status === 429) {
                console.log('⏳ HuggingFace rate limit, waiting 30s...');
                await new Promise(resolve => setTimeout(resolve, 30000));
                continue;
            }

            // 410 Gone - model not available for free inference
            if (status === 410) {
                console.log(`❌ Model ${model} not available on free tier (410)`);
                return null;
            }

            // Unauthorized - bad API key
            if (status === 401) {
                console.log('❌ HuggingFace API key invalid or expired');
                return null;
            }

            console.error(`❌ HuggingFace API error for ${model}:`, error.message);
            if (attempt < retries) {
                await new Promise(resolve => setTimeout(resolve, 3000));
            }
        }
    }

    return null;
}

/**
 * Detect intent using zero-shot classification
 */
export async function detectIntentHF(text: string): Promise<{ intent: string; confidence: number } | null> {
    // Try zero-shot classification
    const result = await hfRequest<HFZeroShotResult>(MODELS.zeroShot, {
        inputs: text,
        parameters: {
            candidate_labels: INTENT_LABELS,
        },
    });

    if (result?.labels && result?.scores && result.labels.length > 0) {
        const topLabel = result.labels[0];
        const confidence = result.scores[0];
        const intent = INTENT_MAP[topLabel] || 'inquiry';
        console.log(`🎯 Intent: ${intent} (${(confidence * 100).toFixed(1)}%)`);
        return { intent, confidence };
    }

    return null;
}

/**
 * Analyze sentiment using RoBERTa model
 */
export async function analyzeSentimentHF(text: string): Promise<{ sentiment: number; label: string } | null> {
    const result = await hfRequest<HFClassificationResult[][]>(MODELS.sentiment, {
        inputs: text,
    });

    if (!result || !Array.isArray(result) || !result[0] || !Array.isArray(result[0])) {
        return null;
    }

    // Find sentiment scores
    const sentiments = result[0];
    let positiveScore = 0;
    let negativeScore = 0;
    let neutralScore = 0;

    for (const s of sentiments) {
        const label = s.label.toLowerCase();
        if (label.includes('positive') || label === 'pos') positiveScore = s.score;
        if (label.includes('negative') || label === 'neg') negativeScore = s.score;
        if (label.includes('neutral') || label === 'neu') neutralScore = s.score;
    }

    // Convert to -1 to 1 scale
    const sentiment = positiveScore - negativeScore;

    let label = 'neutral';
    if (sentiment > 0.3) label = 'positive';
    else if (sentiment < -0.3) label = 'negative';

    console.log(`💬 Sentiment: ${label} (${(sentiment * 100).toFixed(1)}%)`);
    return { sentiment, label };
}

/**
 * Generate a single reply suggestion using T5
 */
async function generateSingleSuggestion(
    customerMessage: string,
    customerName: string,
    intent: string,
    sentiment: number,
    tone: string
): Promise<string | null> {
    const sentimentWord = sentiment > 0.2 ? 'happy' : sentiment < -0.2 ? 'upset' : 'neutral';

    // Improved prompt for T5-Large
    const prompt = `Context: Customer ${customerName} is ${sentimentWord}. Intent: ${intent}.
Msg: "${customerMessage}"
Task: Write a short, ${tone} response.
Response:`;

    const result = await hfRequest<HFTextGenResult[]>(MODELS.textGen, {
        inputs: prompt,
        parameters: {
            max_new_tokens: 60,
            temperature: 0.8,
            do_sample: true,
            top_p: 0.9,
            return_full_text: false
        },
    });

    if (result && Array.isArray(result) && result[0]?.generated_text) {
        let text = result[0].generated_text;

        // Clean up
        text = text.replace(/^Response:\s*/i, '');
        text = text.replace(/^Reply:\s*/i, '');
        if (text.includes('Msg:')) text = text.split('Msg:')[0];

        text = text.trim();
        return text.length > 5 ? text : null;
    }

    return null;
}

/**
 * Generate reply suggestions using text generation
 */
export async function generateSuggestionsHF(
    customerMessage: string,
    customerName: string,
    intent: string,
    sentiment: number
): Promise<Array<{ text: string; confidence: number; tone: string }> | null> {
    const tones = ['professional', 'friendly', 'empathetic'];
    const suggestions: Array<{ text: string; confidence: number; tone: string }> = [];

    // Generate one suggestion per tone (in parallel for speed)
    const results = await Promise.all(
        tones.map(tone => generateSingleSuggestion(customerMessage, customerName, intent, sentiment, tone))
    );

    for (let i = 0; i < tones.length; i++) {
        const text = results[i];
        if (text) {
            suggestions.push({
                text,
                confidence: 0.75,
                tone: tones[i],
            });
        }
    }

    if (suggestions.length > 0) {
        console.log(`💡 Generated ${suggestions.length} AI suggestions`);
    }

    return suggestions.length > 0 ? suggestions : null;
}

/**
 * Check if HuggingFace API is configured and working
 */
export async function checkHFStatus(): Promise<{
    configured: boolean;
    working: boolean;
    models: Record<string, string>
}> {
    const configured = !!HF_API_KEY;
    let working = false;

    if (configured) {
        // Quick test with sentiment model
        const result = await hfRequest<any>(MODELS.sentiment, {
            inputs: 'This is great!',
        });
        working = result !== null;
    }

    return {
        configured,
        working,
        models: MODELS,
    };
}

export { MODELS };
