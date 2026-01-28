import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';
import { Conversation, IMessage } from '../models';
import { analyzeMessage, generateReplySuggestions } from '../services/aiService';
import { inMemoryStore, InMemoryMessage } from '../services/inMemoryStore';

const router = Router();

// Helper to check if MongoDB is connected
const isMongoConnected = () => mongoose.connection.readyState === 1;

// Get all conversations
router.get('/', async (req: Request, res: Response) => {
    try {
        const { status, limit = 20, skip = 0 } = req.query;

        if (isMongoConnected()) {
            const query: any = {};
            if (status) query.status = status;

            const conversations = await Conversation.find(query)
                .sort({ updatedAt: -1 })
                .limit(Number(limit))
                .skip(Number(skip));

            const total = await Conversation.countDocuments(query);

            res.json({
                conversations,
                pagination: {
                    total,
                    limit: Number(limit),
                    skip: Number(skip),
                },
            });
        } else {
            // Use in-memory store
            const result = inMemoryStore.getConversations({
                status: status as string,
                limit: Number(limit),
                skip: Number(skip),
            });
            res.json(result);
        }
    } catch (error) {
        console.error('Error fetching conversations:', error);
        res.status(500).json({ error: 'Failed to fetch conversations' });
    }
});

// Get single conversation
router.get('/:id', async (req: Request, res: Response) => {
    try {
        let conversation;

        if (isMongoConnected()) {
            conversation = await Conversation.findById(req.params.id);
        } else {
            conversation = inMemoryStore.getConversation(req.params.id);
        }

        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }
        res.json(conversation);
    } catch (error) {
        console.error('Error fetching conversation:', error);
        res.status(500).json({ error: 'Failed to fetch conversation' });
    }
});

// Create new conversation
router.post('/', async (req: Request, res: Response) => {
    try {
        const { customerName, customerEmail, customerPhone, channel = 'demo' } = req.body;

        let conversation;

        if (isMongoConnected()) {
            conversation = new Conversation({
                customerName,
                customerEmail,
                customerPhone,
                channel,
                messages: [],
                status: 'active',
                priority: 'medium',
            });
            await conversation.save();
        } else {
            conversation = inMemoryStore.createConversation({
                customerName,
                customerEmail,
                customerPhone,
                channel,
            });
        }

        // Emit to connected clients
        const io = req.app.get('io');
        io.emit('conversation:new', conversation);

        res.status(201).json(conversation);
    } catch (error) {
        console.error('Error creating conversation:', error);
        res.status(500).json({ error: 'Failed to create conversation' });
    }
});

// Add message to conversation
router.post('/:id/messages', async (req: Request, res: Response) => {
    try {
        const { text, sender = 'customer' } = req.body;
        const conversationId = req.params.id;

        // Create message
        const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const message: any = {
            id: messageId,
            sender,
            text,
            timestamp: new Date(),
        };

        // Analyze message with AI (if from customer)
        if (sender === 'customer') {
            try {
                const aiInsights = await analyzeMessage(text, []);
                message.aiInsights = aiInsights;
            } catch (aiError) {
                console.error('AI analysis error:', aiError);
            }
        }

        let conversation;

        if (isMongoConnected()) {
            conversation = await Conversation.findById(conversationId);
            if (!conversation) {
                return res.status(404).json({ error: 'Conversation not found' });
            }

            conversation.messages.push(message);

            // Update sentiment
            if (message.aiInsights?.sentiment !== undefined) {
                const messages = conversation.messages;
                const avgSentiment = messages
                    .filter((m: any) => m.aiInsights?.sentiment !== undefined)
                    .reduce((sum: number, m: any) => sum + (m.aiInsights?.sentiment || 0), 0) /
                    messages.filter((m: any) => m.aiInsights?.sentiment !== undefined).length;
                conversation.overallSentiment = avgSentiment;
            }

            conversation.updatedAt = new Date();
            await conversation.save();
        } else {
            conversation = inMemoryStore.addMessage(conversationId, message as InMemoryMessage);
            if (!conversation) {
                return res.status(404).json({ error: 'Conversation not found' });
            }
        }

        // Emit to connected clients
        const io = req.app.get('io');
        io.emit('message:new', { conversationId, message });
        io.emit('conversation:updated', conversation);

        res.status(201).json({ message, conversation });
    } catch (error) {
        console.error('Error adding message:', error);
        res.status(500).json({ error: 'Failed to add message' });
    }
});

// Get AI suggestions for a conversation
router.get('/:id/suggestions', async (req: Request, res: Response) => {
    try {
        let conversation;

        if (isMongoConnected()) {
            conversation = await Conversation.findById(req.params.id);
        } else {
            conversation = inMemoryStore.getConversation(req.params.id);
        }

        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        const suggestions = await generateReplySuggestions(conversation as any);
        res.json({ suggestions });
    } catch (error) {
        console.error('Error generating suggestions:', error);
        res.status(500).json({ error: 'Failed to generate suggestions' });
    }
});

// Update conversation status
router.patch('/:id', async (req: Request, res: Response) => {
    try {
        const { status, priority, assignedAgent, tags, customerName, customerEmail, customerPhone } = req.body;
        const updateData: any = {};
        if (status) updateData.status = status;
        if (priority) updateData.priority = priority;
        if (assignedAgent) updateData.assignedAgent = assignedAgent;
        if (tags) updateData.tags = tags;
        if (customerName) updateData.customerName = customerName;
        if (customerEmail !== undefined) updateData.customerEmail = customerEmail;
        if (customerPhone !== undefined) updateData.customerPhone = customerPhone;

        let conversation;

        if (isMongoConnected()) {
            conversation = await Conversation.findByIdAndUpdate(
                req.params.id,
                updateData,
                { new: true }
            );
        } else {
            conversation = inMemoryStore.updateConversation(req.params.id, updateData);
        }

        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        const io = req.app.get('io');
        io.emit('conversation:updated', conversation);

        res.json(conversation);
    } catch (error) {
        console.error('Error updating conversation:', error);
        res.status(500).json({ error: 'Failed to update conversation' });
    }
});

// Delete conversation
router.delete('/:id', async (req: Request, res: Response) => {
    try {
        let deleted = false;

        if (isMongoConnected()) {
            const conversation = await Conversation.findByIdAndDelete(req.params.id);
            deleted = !!conversation;
        } else {
            deleted = inMemoryStore.deleteConversation(req.params.id);
        }

        if (!deleted) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        const io = req.app.get('io');
        io.emit('conversation:deleted', { id: req.params.id });

        res.json({ message: 'Conversation deleted successfully' });
    } catch (error) {
        console.error('Error deleting conversation:', error);
        res.status(500).json({ error: 'Failed to delete conversation' });
    }
});

export default router;
