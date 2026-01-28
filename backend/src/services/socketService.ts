import { Server, Socket } from 'socket.io';
import { Conversation } from '../models';
import { analyzeMessage, generateReplySuggestions } from './aiService';

export function setupSocketHandlers(io: Server) {
    io.on('connection', (socket: Socket) => {
        console.log(`🔌 Client connected: ${socket.id}`);

        // Join conversation room
        socket.on('conversation:join', (conversationId: string) => {
            socket.join(`conversation:${conversationId}`);
            console.log(`Client ${socket.id} joined conversation ${conversationId}`);
        });

        // Leave conversation room
        socket.on('conversation:leave', (conversationId: string) => {
            socket.leave(`conversation:${conversationId}`);
            console.log(`Client ${socket.id} left conversation ${conversationId}`);
        });

        // Handle new message
        socket.on('message:send', async (data: {
            conversationId: string;
            text: string;
            sender: 'customer' | 'agent';
        }) => {
            try {
                const { conversationId, text, sender } = data;

                const conversation = await Conversation.findById(conversationId);
                if (!conversation) {
                    socket.emit('error', { message: 'Conversation not found' });
                    return;
                }

                // Create message
                const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                const message: any = {
                    id: messageId,
                    sender,
                    text,
                    timestamp: new Date(),
                };

                // Analyze if from customer
                if (sender === 'customer') {
                    const aiInsights = await analyzeMessage(text, conversation.messages);
                    message.aiInsights = aiInsights;
                }

                conversation.messages.push(message);
                await conversation.save();

                // Broadcast to room
                io.to(`conversation:${conversationId}`).emit('message:new', {
                    conversationId,
                    message,
                });

                // If customer message, generate suggestions for agents
                if (sender === 'customer') {
                    const suggestions = await generateReplySuggestions(conversation);
                    io.to(`conversation:${conversationId}`).emit('suggestions:new', {
                        conversationId,
                        suggestions,
                    });
                }

                // Broadcast conversation update
                io.emit('conversation:updated', conversation);

            } catch (error) {
                console.error('Socket message error:', error);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        // Request AI analysis
        socket.on('ai:analyze', async (data: { conversationId: string; messageId: string }) => {
            try {
                const conversation = await Conversation.findById(data.conversationId);
                if (!conversation) return;

                const message = conversation.messages.find(m => m.id === data.messageId);
                if (!message) return;

                const analysis = await analyzeMessage(message.text, conversation.messages);

                socket.emit('ai:analysis', {
                    conversationId: data.conversationId,
                    messageId: data.messageId,
                    analysis,
                });
            } catch (error) {
                console.error('AI analysis error:', error);
            }
        });

        // Request reply suggestions
        socket.on('ai:suggestions', async (data: { conversationId: string }) => {
            try {
                const conversation = await Conversation.findById(data.conversationId);
                if (!conversation) return;

                const suggestions = await generateReplySuggestions(conversation);

                socket.emit('suggestions:new', {
                    conversationId: data.conversationId,
                    suggestions,
                });
            } catch (error) {
                console.error('Suggestions error:', error);
            }
        });

        // Typing indicator
        socket.on('typing:start', (data: { conversationId: string; agentName: string }) => {
            socket.to(`conversation:${data.conversationId}`).emit('typing:start', {
                agentName: data.agentName,
            });
        });

        socket.on('typing:stop', (data: { conversationId: string }) => {
            socket.to(`conversation:${data.conversationId}`).emit('typing:stop', {});
        });

        // Disconnect
        socket.on('disconnect', () => {
            console.log(`🔌 Client disconnected: ${socket.id}`);
        });
    });
}
