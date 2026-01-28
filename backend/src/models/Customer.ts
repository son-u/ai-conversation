import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomer extends Document {
    name: string;
    email?: string;
    phone?: string;
    company?: string;
    avatar?: string;
    channel: 'whatsapp' | 'email' | 'webchat' | 'demo';
    status: 'lead' | 'prospect' | 'customer' | 'churned';
    leadScore: number;
    lifetimeValue: number;
    churnRisk: number;
    preferences: {
        preferredLanguage?: string;
        timezone?: string;
        communicationPreference?: string;
        interests?: string[];
    };
    conversations: mongoose.Types.ObjectId[];
    tags: string[];
    notes: string;
    lastContactAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
    {
        name: { type: String, required: true },
        email: { type: String, sparse: true },
        phone: { type: String, sparse: true },
        company: String,
        avatar: String,
        channel: {
            type: String,
            enum: ['whatsapp', 'email', 'webchat', 'demo'],
            default: 'demo'
        },
        status: {
            type: String,
            enum: ['lead', 'prospect', 'customer', 'churned'],
            default: 'lead'
        },
        leadScore: { type: Number, default: 50, min: 0, max: 100 },
        lifetimeValue: { type: Number, default: 0 },
        churnRisk: { type: Number, default: 0, min: 0, max: 100 },
        preferences: {
            preferredLanguage: { type: String, default: 'en' },
            timezone: String,
            communicationPreference: String,
            interests: [String],
        },
        conversations: [{ type: Schema.Types.ObjectId, ref: 'Conversation' }],
        tags: [String],
        notes: { type: String, default: '' },
        lastContactAt: Date,
    },
    {
        timestamps: true,
    }
);

// Indexes
CustomerSchema.index({ email: 1 });
CustomerSchema.index({ phone: 1 });
CustomerSchema.index({ status: 1 });
CustomerSchema.index({ leadScore: -1 });

export const Customer = mongoose.model<ICustomer>('Customer', CustomerSchema);
