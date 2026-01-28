// Conversation types
export interface AIInsights {
    intent?: string;
    intentConfidence?: number;
    sentiment?: number;
    emotions?: string[];
    objections?: string[];
}

export interface Message {
    id: string;
    sender: 'customer' | 'agent' | 'system';
    text: string;
    timestamp: string;
    aiInsights?: AIInsights;
}

export interface Conversation {
    _id: string;
    customerId?: string;
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    channel: 'whatsapp' | 'email' | 'webchat' | 'demo';
    messages: Message[];
    status: 'active' | 'pending' | 'resolved' | 'closed';
    assignedAgent?: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    tags: string[];
    aiSummary?: string;
    overallSentiment?: number;
    leadScore?: number;
    createdAt: string;
    updatedAt: string;
}

// Customer types
export interface CustomerPreferences {
    preferredLanguage?: string;
    timezone?: string;
    communicationPreference?: string;
    interests?: string[];
}

export interface Customer {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    company?: string;
    avatar?: string;
    channel: string;
    status: 'lead' | 'prospect' | 'customer' | 'churned';
    leadScore: number;
    lifetimeValue: number;
    churnRisk: number;
    preferences: CustomerPreferences;
    conversations: string[];
    tags: string[];
    notes: string;
    lastContactAt?: string;
    createdAt: string;
    updatedAt: string;
}

// AI types
export interface Suggestion {
    text: string;
    confidence: number;
    tone: string;
}

export interface IntentResult {
    intent: string;
    confidence: number;
    allScores?: Record<string, number>;
}

export interface SentimentResult {
    sentiment: number;
    label: string;
    confidence: number;
}

// API response types
export interface ConversationsResponse {
    conversations: Conversation[];
    pagination: {
        total: number;
        limit: number;
        skip: number;
    };
}

export interface CustomersResponse {
    customers: Customer[];
    pagination: {
        total: number;
        limit: number;
        skip: number;
    };
}

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    read: boolean;
    timestamp: string;
}
