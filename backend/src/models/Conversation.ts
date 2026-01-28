import mongoose, { Schema, Document } from 'mongoose';

// Message interface
export interface IMessage {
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

// Conversation interface
export interface IConversation extends Document {
    customerId: mongoose.Types.ObjectId;
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    channel: 'whatsapp' | 'email' | 'webchat' | 'demo';
    messages: IMessage[];
    status: 'active' | 'pending' | 'resolved' | 'closed';
    assignedAgent?: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    tags: string[];
    aiSummary?: string;
    overallSentiment?: number;
    leadScore?: number;
    createdAt: Date;
    updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>({
    id: { type: String, required: true },
    sender: { type: String, enum: ['customer', 'agent', 'system'], required: true },
    text: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    aiInsights: {
        intent: String,
        intentConfidence: Number,
        sentiment: Number,
        emotions: [String],
        objections: [String],
    },
});

const ConversationSchema = new Schema<IConversation>(
    {
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
        customerName: { type: String, required: true },
        customerPhone: String,
        customerEmail: String,
        channel: {
            type: String,
            enum: ['whatsapp', 'email', 'webchat', 'demo'],
            default: 'demo'
        },
        messages: [MessageSchema],
        status: {
            type: String,
            enum: ['active', 'pending', 'resolved', 'closed'],
            default: 'active'
        },
        assignedAgent: String,
        priority: {
            type: String,
            enum: ['low', 'medium', 'high', 'urgent'],
            default: 'medium'
        },
        tags: [String],
        aiSummary: String,
        overallSentiment: { type: Number, min: -1, max: 1 },
        leadScore: { type: Number, min: 0, max: 100 },
    },
    {
        timestamps: true,
    }
);

// Indexes for better query performance
ConversationSchema.index({ status: 1, updatedAt: -1 });
ConversationSchema.index({ customerId: 1 });
ConversationSchema.index({ channel: 1 });

export const Conversation = mongoose.model<IConversation>('Conversation', ConversationSchema);
