import type { Message } from '../types';
import { formatTime } from '../utils/date';
import {
    FiTrendingUp,
    FiTrendingDown,
    FiAlertTriangle,
    FiShoppingCart,
    FiHelpCircle,
    FiMessageCircle,
    FiMinus
} from 'react-icons/fi';

interface MessageBubbleProps {
    message: Message;
    showAIInsights?: boolean;
    customerName?: string;
}

const intentConfig: Record<string, { icon: React.ReactNode; class: string; label: string }> = {
    buying: {
        icon: <FiShoppingCart className="intent-icon" />,
        class: 'intent-buying',
        label: 'Buying Intent',
    },
    complaint: {
        icon: <FiAlertTriangle className="intent-icon" />,
        class: 'intent-complaint',
        label: 'Complaint',
    },
    support: {
        icon: <FiHelpCircle className="intent-icon" />,
        class: 'intent-support',
        label: 'Support',
    },
    inquiry: {
        icon: <FiMessageCircle className="intent-icon" />,
        class: 'intent-inquiry',
        label: 'Inquiry',
    },
};

export function MessageBubble({ message, showAIInsights = true, customerName = 'Customer' }: MessageBubbleProps) {
    const isCustomer = message.sender === 'customer';
    const getSentimentDisplay = (sentiment?: number) => {
        if (sentiment === undefined) return null;
        if (sentiment > 0.2) {
            return { icon: <FiTrendingUp className="sentiment-icon" />, label: 'Positive', class: 'sentiment-positive' };
        }
        if (sentiment < -0.2) {
            return { icon: <FiTrendingDown className="sentiment-icon" />, label: 'Negative', class: 'sentiment-negative' };
        }
        return { icon: <FiMinus className="sentiment-icon" />, label: 'Neutral', class: 'sentiment-neutral' };
    };

    const sentiment = message.aiInsights?.sentiment !== undefined
        ? getSentimentDisplay(message.aiInsights.sentiment)
        : null;
    const isSystem = message.sender === 'system';
    // ...
    return (
        <div className={`message-row ${isCustomer ? 'message-customer' : 'message-agent'}`}>
            {/* Avatar */}
            <div className={`message-avatar ${isCustomer ? 'avatar-customer' : 'avatar-agent'}`}>
                {isCustomer ? customerName.charAt(0).toUpperCase() : 'A'}
            </div>

            <div className="message-content-wrapper">
                {/* Message bubble */}
                <div className={`message-bubble ${isCustomer ? 'bubble-customer' : 'bubble-agent'}`}>
                    <p className="message-text">{message.text}</p>
                </div>

                {/* Timestamp */}
                <div className="message-timestamp">
                    {formatTime(message.timestamp)}
                </div>

                {/* AI Insights (only for customer messages) */}
                {isCustomer && showAIInsights && message.aiInsights && (
                    <div className="ai-insights">
                        {/* Intent badge */}
                        {message.aiInsights.intent && (
                            <div className={`insight-badge ${intentConfig[message.aiInsights.intent]?.class || 'intent-default'}`}>
                                {intentConfig[message.aiInsights.intent]?.icon}
                                <span className="insight-label">{intentConfig[message.aiInsights.intent]?.label}</span>
                                {message.aiInsights.intentConfidence && (
                                    <span className="insight-confidence">
                                        {(message.aiInsights.intentConfidence * 100).toFixed(0)}%
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Sentiment */}
                        {sentiment && (
                            <div className={`insight-badge ${sentiment.class}`}>
                                {sentiment.icon}
                                <span className="insight-label">{sentiment.label}</span>
                            </div>
                        )}

                        {/* Objections */}
                        {message.aiInsights.objections && message.aiInsights.objections.length > 0 && (
                            <div className="insight-badge insight-objection">
                                <FiAlertTriangle className="insight-icon" />
                                <span className="insight-label">Objection: {message.aiInsights.objections.join(', ')}</span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
