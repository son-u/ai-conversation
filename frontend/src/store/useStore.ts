import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Conversation, Message, Suggestion, Notification } from '../types';

interface AppState {
    // Conversations
    conversations: Conversation[];
    activeConversation: Conversation | null;
    isLoadingConversations: boolean;

    // Messages
    isLoadingMessages: boolean;

    // AI Suggestions
    suggestions: Suggestion[];
    isLoadingSuggestions: boolean;

    // UI State
    sidebarOpen: boolean;
    activeView: 'conversations' | 'customers' | 'analytics' | 'settings';
    globalSearch: string;
    isAIEnabled: boolean;
    isNotificationOpen: boolean;
    notifications: Notification[];

    // Actions
    setConversations: (conversations: Conversation[]) => void;
    addConversation: (conversation: Conversation) => void;
    updateConversation: (conversation: Conversation) => void;
    removeConversation: (id: string) => void;
    setActiveConversation: (conversation: Conversation | null) => void;
    addMessage: (conversationId: string, message: Message) => void;
    setSuggestions: (suggestions: Suggestion[]) => void;
    setIsLoadingConversations: (loading: boolean) => void;
    setIsLoadingMessages: (loading: boolean) => void;
    setIsLoadingSuggestions: (loading: boolean) => void;
    toggleSidebar: () => void;
    setActiveView: (view: 'conversations' | 'customers' | 'analytics' | 'settings') => void;
    setGlobalSearch: (term: string) => void;
    toggleAI: () => void;
    toggleNotification: () => void;
    addNotification: (notification: Notification) => void;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    clearNotifications: () => void;
}

export const useStore = create<AppState>()(persist((set) => ({
    // Initial state
    conversations: [],
    activeConversation: null,
    isLoadingConversations: false,
    isLoadingMessages: false,
    suggestions: [],
    isLoadingSuggestions: false,
    sidebarOpen: true,
    activeView: 'conversations',
    globalSearch: '',
    isAIEnabled: true,
    isNotificationOpen: false,
    notifications: [],

    // Actions
    setConversations: (conversations) => set({ conversations }),

    addConversation: (conversation) =>
        set((state) => {
            // Prevent duplicates - check if conversation already exists
            const exists = state.conversations.some((c) => c._id === conversation._id);
            if (exists) {
                return state; // Don't add duplicate
            }
            return {
                conversations: [conversation, ...state.conversations],
            };
        }),

    updateConversation: (conversation) =>
        set((state) => ({
            conversations: state.conversations.map((c) =>
                c._id === conversation._id ? conversation : c
            ),
            activeConversation:
                state.activeConversation?._id === conversation._id
                    ? conversation
                    : state.activeConversation,
        })),

    removeConversation: (id) =>
        set((state) => ({
            conversations: state.conversations.filter((c) => c._id !== id),
            activeConversation:
                state.activeConversation?._id === id ? null : state.activeConversation,
        })),

    setActiveConversation: (conversation) => set({ activeConversation: conversation }),

    addMessage: (conversationId, message) =>
        set((state) => {
            const updatedConversations = state.conversations.map((c) => {
                if (c._id === conversationId) {
                    // Prevent duplicates
                    if (c.messages.some(m => m.id === message.id)) return c;
                    return { ...c, messages: [...c.messages, message] };
                }
                return c;
            });

            const updatedActive =
                state.activeConversation?._id === conversationId &&
                    !state.activeConversation.messages.some(m => m.id === message.id)
                    ? {
                        ...state.activeConversation,
                        messages: [...state.activeConversation.messages, message],
                    }
                    : state.activeConversation;

            return {
                conversations: updatedConversations,
                activeConversation: updatedActive,
            };
        }),

    setSuggestions: (suggestions) => set({ suggestions }),

    setIsLoadingConversations: (loading) => set({ isLoadingConversations: loading }),

    setIsLoadingMessages: (loading) => set({ isLoadingMessages: loading }),

    setIsLoadingSuggestions: (loading) => set({ isLoadingSuggestions: loading }),

    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

    setActiveView: (view) => set({ activeView: view }),

    setGlobalSearch: (term) => set({ globalSearch: term }),

    toggleAI: () => set((state) => ({ isAIEnabled: !state.isAIEnabled })),

    toggleNotification: () => set((state) => ({ isNotificationOpen: !state.isNotificationOpen })),

    addNotification: (notification) => set((state) => ({
        notifications: [notification, ...state.notifications]
    })),

    markAsRead: (id) => set((state) => ({
        notifications: state.notifications.map(n =>
            n.id === id ? { ...n, read: true } : n
        )
    })),

    markAllAsRead: () => set((state) => ({
        notifications: state.notifications.map(n => ({ ...n, read: true }))
    })),

    clearNotifications: () => set({ notifications: [] }),
}), {
    name: 'ai-crm-storage',
    partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        activeView: state.activeView,
        activeConversation: state.activeConversation,
        isAIEnabled: state.isAIEnabled,
        notifications: state.notifications
    })
}));
