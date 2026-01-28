import { useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useStore } from '../store/useStore';
import { Message, Conversation, Suggestion } from '../types';

const WS_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

let socket: Socket | null = null;

export function useWebSocket() {
    const socketRef = useRef<Socket | null>(null);
    const { addMessage, updateConversation, setSuggestions, addConversation, removeConversation } = useStore();

    useEffect(() => {
        // Initialize socket connection
        if (!socketRef.current) {
            socketRef.current = io(WS_URL, {
                transports: ['websocket', 'polling'],
                reconnectionAttempts: 5,
                reconnectionDelay: 1000,
            });

            socket = socketRef.current;

            // Connection events
            socketRef.current.on('connect', () => {
                console.log('🔌 WebSocket connected');
            });

            socketRef.current.on('disconnect', () => {
                console.log('🔌 WebSocket disconnected');
            });

            socketRef.current.on('connect_error', (error) => {
                console.error('WebSocket connection error:', error);
            });

            // Message events
            socketRef.current.on('message:new', (data: { conversationId: string; message: Message }) => {
                addMessage(data.conversationId, data.message);
            });

            // Conversation events
            socketRef.current.on('conversation:new', (conversation: Conversation) => {
                addConversation(conversation);
            });

            socketRef.current.on('conversation:updated', (conversation: Conversation) => {
                updateConversation(conversation);
            });

            socketRef.current.on('conversation:deleted', (data: { id: string }) => {
                removeConversation(data.id);
            });

            // AI events
            socketRef.current.on('suggestions:new', (data: { conversationId: string; suggestions: Suggestion[] }) => {
                setSuggestions(data.suggestions);
            });
        }

        return () => {
            // Don't disconnect on cleanup to maintain connection
        };
    }, [addMessage, updateConversation, setSuggestions, addConversation, removeConversation]);

    const joinConversation = useCallback((conversationId: string) => {
        if (socketRef.current) {
            socketRef.current.emit('conversation:join', conversationId);
        }
    }, []);

    const leaveConversation = useCallback((conversationId: string) => {
        if (socketRef.current) {
            socketRef.current.emit('conversation:leave', conversationId);
        }
    }, []);

    const sendMessage = useCallback((conversationId: string, text: string, sender: 'customer' | 'agent') => {
        if (socketRef.current) {
            socketRef.current.emit('message:send', { conversationId, text, sender });
        }
    }, []);

    const requestSuggestions = useCallback((conversationId: string) => {
        if (socketRef.current) {
            socketRef.current.emit('ai:suggestions', { conversationId });
        }
    }, []);

    const startTyping = useCallback((conversationId: string, agentName: string) => {
        if (socketRef.current) {
            socketRef.current.emit('typing:start', { conversationId, agentName });
        }
    }, []);

    const stopTyping = useCallback((conversationId: string) => {
        if (socketRef.current) {
            socketRef.current.emit('typing:stop', { conversationId });
        }
    }, []);

    return {
        socket: socketRef.current,
        joinConversation,
        leaveConversation,
        sendMessage,
        requestSuggestions,
        startTyping,
        stopTyping,
    };
}

export { socket };
