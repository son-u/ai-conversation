import axios from 'axios';
import { Conversation, Customer, Suggestion, ConversationsResponse, CustomersResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Conversations API
export const conversationsApi = {
    getAll: async (params?: { status?: string; limit?: number; skip?: number }): Promise<ConversationsResponse> => {
        const { data } = await api.get('/conversations', { params });
        return data;
    },

    getById: async (id: string): Promise<Conversation> => {
        const { data } = await api.get(`/conversations/${id}`);
        return data;
    },

    create: async (payload: { customerName: string; customerEmail?: string; customerPhone?: string; channel?: string }): Promise<Conversation> => {
        const { data } = await api.post('/conversations', payload);
        return data;
    },

    addMessage: async (id: string, payload: { text: string; sender: 'customer' | 'agent' }): Promise<{ message: any; conversation: Conversation }> => {
        const { data } = await api.post(`/conversations/${id}/messages`, payload);
        return data;
    },

    getSuggestions: async (id: string): Promise<{ suggestions: Suggestion[] }> => {
        const { data } = await api.get(`/conversations/${id}/suggestions`);
        return data;
    },

    update: async (id: string, payload: Partial<Conversation>): Promise<Conversation> => {
        const { data } = await api.patch(`/conversations/${id}`, payload);
        return data;
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/conversations/${id}`);
    },
};

// Customers API
export const customersApi = {
    getAll: async (params?: { status?: string; limit?: number; skip?: number }): Promise<CustomersResponse> => {
        const { data } = await api.get('/customers', { params });
        return data;
    },

    getById: async (id: string): Promise<Customer> => {
        const { data } = await api.get(`/customers/${id}`);
        return data;
    },

    create: async (payload: Partial<Customer>): Promise<Customer> => {
        const { data } = await api.post('/customers', payload);
        return data;
    },

    update: async (id: string, payload: Partial<Customer>): Promise<Customer> => {
        const { data } = await api.patch(`/customers/${id}`, payload);
        return data;
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/customers/${id}`);
    },
};

// AI API
export const aiApi = {
    analyze: async (text: string, conversationHistory?: any[]): Promise<any> => {
        const { data } = await api.post('/ai/analyze', { text, conversationHistory });
        return data;
    },

    detectIntent: async (text: string): Promise<{ intent: string; confidence: number }> => {
        const { data } = await api.post('/ai/intent', { text });
        return data;
    },

    analyzeSentiment: async (text: string): Promise<{ sentiment: number; label: string }> => {
        const { data } = await api.post('/ai/sentiment', { text });
        return data;
    },

    getSuggestions: async (conversationId?: string, text?: string, conversationHistory?: any[]): Promise<{ suggestions: Suggestion[] }> => {
        const { data } = await api.post('/ai/suggestions', { conversationId, text, conversationHistory });
        return data;
    },

    getStatus: async (): Promise<any> => {
        const { data } = await api.get('/ai/status');
        return data;
    },
};

// Settings API
export const settingsApi = {
    get: async (): Promise<any> => {
        const { data } = await api.get('/settings');
        return data;
    },
    update: async (payload: any): Promise<any> => {
        const { data } = await api.put('/settings', payload);
        return data;
    },
};

export default api;
