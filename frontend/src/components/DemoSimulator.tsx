import { useState } from 'react';
import type { Conversation } from '../types';
import { conversationsApi } from '../services/api';
import { useStore } from '../store/useStore';
import {
    FiMessageCircle,
    FiSend,
    FiLoader,
    FiPlay,
    FiShoppingCart,
    FiAlertTriangle,
    FiHelpCircle,
    FiZap
} from 'react-icons/fi';

interface DemoSimulatorProps {
    conversation: Conversation;
}

const SAMPLE_MESSAGES = [
    { text: "Hi, I'm interested in purchasing your premium plan. Can you tell me more?", intent: 'buying' },
    { text: "The product I received is broken and doesn't work. I'm very disappointed!", intent: 'complaint' },
    { text: "How do I reset my password? I can't seem to find the option.", intent: 'support' },
    { text: "What are the different pricing options available?", intent: 'buying' },
    { text: "This is unacceptable! I've been waiting for 2 weeks for my order.", intent: 'complaint' },
    { text: "Can you help me understand how to use the analytics dashboard?", intent: 'support' },
    { text: "I love your product! It's been amazing so far. Thank you!", intent: 'inquiry' },
];

const QUICK_ACTIONS = [
    {
        label: 'Random',
        icon: <FiZap className="quick-btn-icon" />,
        message: null,
        class: 'quick-btn-random'
    },
    {
        label: 'Buying',
        icon: <FiShoppingCart className="quick-btn-icon" />,
        message: "I'm very interested in buying your premium plan. What's the pricing?",
        class: 'quick-btn-buying'
    },
    {
        label: 'Complaint',
        icon: <FiAlertTriangle className="quick-btn-icon" />,
        message: "This is terrible! The product broke after just 2 days. I want a refund!",
        class: 'quick-btn-complaint'
    },
    {
        label: 'Support',
        icon: <FiHelpCircle className="quick-btn-icon" />,
        message: "Can you help me set up the integration with my existing tools?",
        class: 'quick-btn-support'
    },
];

export function DemoSimulator({ conversation }: DemoSimulatorProps) {
    const [customMessage, setCustomMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const { updateConversation } = useStore();

    const sendCustomerMessage = async (text: string) => {
        if (!text.trim() || isSending) return;

        setIsSending(true);
        try {
            const result = await conversationsApi.addMessage(conversation._id, {
                text: text.trim(),
                sender: 'customer',
            });
            updateConversation(result.conversation);
            setCustomMessage('');
        } catch (error) {
            console.error('Failed to send message:', error);
        } finally {
            setIsSending(false);
        }
    };

    const sendRandomMessage = () => {
        const randomMessage = SAMPLE_MESSAGES[Math.floor(Math.random() * SAMPLE_MESSAGES.length)];
        sendCustomerMessage(randomMessage.text);
    };

    const handleQuickAction = (action: typeof QUICK_ACTIONS[0]) => {
        if (action.message === null) {
            sendRandomMessage();
        } else {
            sendCustomerMessage(action.message);
        }
    };

    return (
        <div className="demo-simulator">
            {/* Header */}
            <div className="demo-header">
                <div className="demo-icon-wrapper">
                    <FiPlay className="demo-icon" />
                </div>
                <div className="demo-header-text">
                    <h4 className="demo-title">Demo Simulator</h4>
                    <p className="demo-subtitle">Test AI features</p>
                </div>
            </div>

            {/* Description */}
            <p className="demo-description">
                Simulate customer messages to see AI intent detection, sentiment analysis, and reply suggestions in action.
            </p>

            {/* Quick action buttons */}
            <div className="demo-quick-actions">
                <span className="quick-actions-label">Quick Send:</span>
                <div className="quick-actions-grid">
                    {QUICK_ACTIONS.map((action) => (
                        <button
                            key={action.label}
                            onClick={() => handleQuickAction(action)}
                            disabled={isSending}
                            className={`quick-action-btn ${action.class}`}
                        >
                            {action.icon}
                            <span>{action.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Custom message input */}
            <div className="demo-input-section">
                <label className="demo-input-label">Custom Message</label>
                <div className="demo-input-wrapper">
                    <input
                        type="text"
                        value={customMessage}
                        onChange={(e) => setCustomMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && sendCustomerMessage(customMessage)}
                        placeholder="Type a customer message..."
                        className="demo-input"
                        disabled={isSending}
                    />
                    <button
                        onClick={() => sendCustomerMessage(customMessage)}
                        disabled={!customMessage.trim() || isSending}
                        className="demo-send-btn"
                    >
                        {isSending ? (
                            <FiLoader className="demo-send-icon spinning" />
                        ) : (
                            <FiSend className="demo-send-icon" />
                        )}
                    </button>
                </div>
            </div>

            {/* Hint */}
            <p className="demo-hint">
                <FiMessageCircle className="hint-icon-small" />
                Messages appear as customer in the chat
            </p>
        </div>
    );
}
