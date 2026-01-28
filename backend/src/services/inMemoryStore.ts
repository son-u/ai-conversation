// In-memory data store for demo mode (when MongoDB is not available)

export interface InMemoryMessage {
    id: string;
    sender: 'customer' | 'agent' | 'system';
    text: string;
    timestamp: Date;
    aiInsights?: {
        intent?: string;
        intentConfidence?: number;
        sentiment?: number;
        emotions?: string[];
        objections?: string[];
    };
}

export interface InMemoryConversation {
    _id: string;
    customerName: string;
    customerEmail?: string;
    customerPhone?: string;
    channel: string;
    messages: InMemoryMessage[];
    status: string;
    priority: string;
    tags: string[];
    overallSentiment?: number;
    leadScore?: number;
    createdAt: Date;
    updatedAt: Date;
}

// In-memory storage
const conversations: Map<string, InMemoryConversation> = new Map();
let conversationCounter = 1;

// Demo conversations
const demoConversations: InMemoryConversation[] = [
    {
        _id: 'demo_conv_1',
        customerName: 'John Smith',
        customerEmail: 'john@example.com',
        channel: 'webchat',
        messages: [
            {
                id: 'msg_1',
                sender: 'customer',
                text: "Hi! I'm interested in your premium plan. Can you tell me more?",
                timestamp: new Date(Date.now() - 300000),
                aiInsights: {
                    intent: 'buying',
                    intentConfidence: 0.92,
                    sentiment: 0.6,
                },
            },
        ],
        status: 'active',
        priority: 'high',
        tags: ['potential-sale'],
        overallSentiment: 0.6,
        leadScore: 85,
        createdAt: new Date(Date.now() - 3600000),
        updatedAt: new Date(Date.now() - 300000),
    },
    {
        _id: 'demo_conv_2',
        customerName: 'Sarah Johnson',
        customerEmail: 'sarah@example.com',
        channel: 'email',
        messages: [
            {
                id: 'msg_2',
                sender: 'customer',
                text: "The product I received is broken! I'm very disappointed with the quality.",
                timestamp: new Date(Date.now() - 600000),
                aiInsights: {
                    intent: 'complaint',
                    intentConfidence: 0.95,
                    sentiment: -0.7,
                    objections: ['quality'],
                },
            },
        ],
        status: 'pending',
        priority: 'urgent',
        tags: ['complaint', 'needs-response'],
        overallSentiment: -0.7,
        leadScore: 20,
        createdAt: new Date(Date.now() - 7200000),
        updatedAt: new Date(Date.now() - 600000),
    },
];

// Initialize with demo data
demoConversations.forEach((conv) => conversations.set(conv._id, conv));

export const inMemoryStore = {
    // Get all conversations
    getConversations: (params?: { status?: string; limit?: number; skip?: number }) => {
        let result = Array.from(conversations.values());

        if (params?.status) {
            result = result.filter((c) => c.status === params.status);
        }

        result.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

        const skip = params?.skip || 0;
        const limit = params?.limit || 20;

        return {
            conversations: result.slice(skip, skip + limit),
            pagination: {
                total: result.length,
                limit,
                skip,
            },
        };
    },

    // Get single conversation
    getConversation: (id: string) => {
        return conversations.get(id) || null;
    },

    // Create conversation
    createConversation: (data: {
        customerName: string;
        customerEmail?: string;
        customerPhone?: string;
        channel?: string;
    }) => {
        const id = `conv_${Date.now()}_${conversationCounter++}`;
        const conversation: InMemoryConversation = {
            _id: id,
            customerName: data.customerName,
            customerEmail: data.customerEmail,
            customerPhone: data.customerPhone,
            channel: data.channel || 'demo',
            messages: [],
            status: 'active',
            priority: 'medium',
            tags: [],
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        conversations.set(id, conversation);
        return conversation;
    },

    // Add message
    addMessage: (conversationId: string, message: InMemoryMessage) => {
        const conversation = conversations.get(conversationId);
        if (!conversation) return null;

        conversation.messages.push(message);
        conversation.updatedAt = new Date();

        // Update sentiment if available
        if (message.aiInsights?.sentiment !== undefined) {
            const sentiments = conversation.messages
                .filter((m) => m.aiInsights?.sentiment !== undefined)
                .map((m) => m.aiInsights!.sentiment!);

            if (sentiments.length > 0) {
                conversation.overallSentiment = sentiments.reduce((a, b) => a + b, 0) / sentiments.length;
            }
        }

        return conversation;
    },

    // Update conversation
    updateConversation: (id: string, data: Partial<InMemoryConversation>) => {
        const conversation = conversations.get(id);
        if (!conversation) return null;

        Object.assign(conversation, data, { updatedAt: new Date() });
        return conversation;
    },

    // Delete conversation
    deleteConversation: (id: string) => {
        return conversations.delete(id);
    },

    // Check if using in-memory mode
    isInMemoryMode: true,
};
