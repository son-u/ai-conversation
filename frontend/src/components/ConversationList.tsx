import { useState, ReactNode } from 'react';
import { formatDistanceToNow } from '../utils/date';
import type { Conversation } from '../types';
import { FiMessageSquare, FiPhone, FiMail, FiGlobe, FiPlus, FiSearch } from 'react-icons/fi';
import { useStore } from '../store/useStore';

interface ConversationListProps {
    conversations: Conversation[];
    onSelectConversation: (conversation: Conversation) => void;
    onNewConversation: () => void;
}

const channelIcons: Record<string, ReactNode> = {
    whatsapp: <FiPhone className="channel-icon-whatsapp" />,
    email: <FiMail className="channel-icon-email" />,
    webchat: <FiGlobe className="channel-icon-web" />,
    demo: <FiMessageSquare className="channel-icon-demo" />,
};

const statusColors: Record<string, string> = {
    active: 'status-active',
    pending: 'status-pending',
    resolved: 'status-resolved',
    closed: 'status-closed',
};

const priorityLabels: Record<string, { class: string; label: string }> = {
    low: { class: 'priority-low', label: 'Low' },
    medium: { class: 'priority-medium', label: 'Medium' },
    high: { class: 'priority-high', label: 'High' },
    urgent: { class: 'priority-urgent', label: 'Urgent' },
};

import { useNavigate } from 'react-router-dom';

export function ConversationList({ conversations, onSelectConversation, onNewConversation }: ConversationListProps) {
    const navigate = useNavigate();
    const { activeConversation, isLoadingConversations, globalSearch } = useStore();

    const filteredConversations = conversations.filter(
        (c) =>
            c.customerName.toLowerCase().includes(globalSearch.toLowerCase()) ||
            c.messages.some((m) => m.text.toLowerCase().includes(globalSearch.toLowerCase()))
    );

    const getSentimentClass = (sentiment?: number) => {
        if (sentiment === undefined) return 'sentiment-neutral';
        if (sentiment > 0.3) return 'sentiment-positive';
        if (sentiment < -0.3) return 'sentiment-negative';
        return 'sentiment-neutral';
    };

    const getLastMessage = (conversation: Conversation) => {
        const lastMsg = conversation.messages[conversation.messages.length - 1];
        if (!lastMsg) return 'No messages yet';
        const prefix = lastMsg.sender === 'agent' ? 'You: ' : '';
        return prefix + (lastMsg.text.length > 50 ? lastMsg.text.substring(0, 50) + '...' : lastMsg.text);
    };

    return (
        <div className="conversation-list">
            {/* Header */}
            <div className="conversation-list-header">
                <div className="conversation-list-title-row">
                    <h3 className="conversation-list-title">Conversations</h3>
                    <button onClick={onNewConversation} className="new-conversation-btn">
                        <FiPlus className="new-btn-icon" />
                    </button>
                </div>
                <div className="conversation-search">
                    {/* Integrated with Global Search */}
                </div>
            </div>

            {/* List */}
            <div className="conversation-list-body">
                {isLoadingConversations ? (
                    <div className="conversation-loading">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="conversation-skeleton">
                                <div className="skeleton-avatar"></div>
                                <div className="skeleton-content">
                                    <div className="skeleton-line skeleton-line-lg"></div>
                                    <div className="skeleton-line skeleton-line-sm"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredConversations.length === 0 ? (
                    <div className="conversation-empty">
                        <FiMessageSquare className="empty-icon" />
                        <p className="empty-text">No conversations found</p>
                        <button onClick={onNewConversation} className="btn-primary">
                            Start New Conversation
                        </button>
                    </div>
                ) : (
                    filteredConversations.map((conversation) => (
                        <div
                            key={conversation._id}
                            onClick={() => {
                                onSelectConversation(conversation);
                                navigate(`/conversations/${conversation._id}`);
                            }}
                            className={`conversation-item ${activeConversation?._id === conversation._id ? 'conversation-item-active' : ''
                                }`}
                        >
                            <div className="conversation-item-content">
                                {/* Avatar with status */}
                                <div className="conversation-avatar-wrapper">
                                    <div className="conversation-avatar">
                                        {conversation.customerName.charAt(0).toUpperCase()}
                                    </div>
                                    <div className={`conversation-status ${statusColors[conversation.status]}`} />
                                </div>

                                {/* Content */}
                                <div className="conversation-info">
                                    <div className="conversation-header-row">
                                        <h4 className="conversation-name">{conversation.customerName}</h4>
                                        <span className="conversation-time">
                                            {formatDistanceToNow(conversation.updatedAt)}
                                        </span>
                                    </div>

                                    <p className="conversation-preview">{getLastMessage(conversation)}</p>

                                    <div className="conversation-meta">
                                        {channelIcons[conversation.channel]}

                                        {/* Sentiment indicator */}
                                        {conversation.overallSentiment !== undefined && (
                                            <div className="conversation-sentiment">
                                                <div className={`sentiment-dot ${getSentimentClass(conversation.overallSentiment)}`} />
                                                <span className="sentiment-value">
                                                    {conversation.overallSentiment > 0 ? '+' : ''}
                                                    {(conversation.overallSentiment * 100).toFixed(0)}%
                                                </span>
                                            </div>
                                        )}

                                        {/* Lead score */}
                                        {conversation.leadScore !== undefined && (
                                            <span className="lead-score-badge">Score: {conversation.leadScore}</span>
                                        )}

                                        {/* Priority */}
                                        {conversation.priority !== 'medium' && (
                                            <span className={`priority-badge ${priorityLabels[conversation.priority].class}`}>
                                                {priorityLabels[conversation.priority].label}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
