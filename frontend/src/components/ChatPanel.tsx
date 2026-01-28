import { useEffect, useRef, useState, ReactNode } from 'react';
import type { Conversation, Suggestion } from '../types';
import { MessageBubble } from './MessageBubble';
import { AISuggestions } from './AISuggestions';
import { DemoSimulator } from './DemoSimulator';
import { CustomerProfile } from './CustomerProfile';
import { useStore } from '../store/useStore';
import { conversationsApi } from '../services/api';
import { useWebSocket } from '../hooks/useWebSocket';
import {
    FiSend,
    FiMail,
    FiPhone,
    FiMoreVertical,
    FiUser,
    FiLoader,
    FiTrendingUp,
    FiTrendingDown,
    FiMinus,
    FiAlertCircle,
    FiCheckCircle,
    FiClock,
    FiXCircle,
    FiHash,
    FiTag,
    FiExternalLink,
    FiTrash2,
} from 'react-icons/fi';
import { RiRobot2Line } from 'react-icons/ri';

interface ChatPanelProps {
    conversation: Conversation;
    onDeleteConversation?: (id: string) => void;
}

const statusConfig: Record<string, { icon: ReactNode; class: string; label: string }> = {
    active: { icon: <FiAlertCircle className="status-icon" />, class: 'chat-status-active', label: 'Active' },
    pending: { icon: <FiClock className="status-icon" />, class: 'chat-status-pending', label: 'Pending' },
    resolved: { icon: <FiCheckCircle className="status-icon" />, class: 'chat-status-resolved', label: 'Resolved' },
    closed: { icon: <FiXCircle className="status-icon" />, class: 'chat-status-closed', label: 'Closed' },
};

export function ChatPanel({ conversation, onDeleteConversation }: ChatPanelProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const { suggestions, setSuggestions, setIsLoadingSuggestions, updateConversation } = useStore();
    const { joinConversation, leaveConversation } = useWebSocket();

    useEffect(() => {
        if (conversation._id) {
            joinConversation(conversation._id);
            loadSuggestions();
        }
        return () => {
            if (conversation._id) {
                leaveConversation(conversation._id);
            }
        };
    }, [conversation._id]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

        // Auto-refresh suggestions when customer sends a message
        const lastMsg = conversation.messages[conversation.messages.length - 1];
        if (lastMsg && lastMsg.sender === 'customer') {
            loadSuggestions();
        }
    }, [conversation.messages]);

    const loadSuggestions = async () => {
        if (!conversation._id) return;
        setIsLoadingSuggestions(true);
        try {
            const { suggestions } = await conversationsApi.getSuggestions(conversation._id);
            setSuggestions(suggestions);
        } catch (error) {
            console.error('Failed to load suggestions:', error);
        } finally {
            setIsLoadingSuggestions(false);
        }
    };

    const handleSend = async () => {
        if (!message.trim() || isSending) return;

        setIsSending(true);
        try {
            const result = await conversationsApi.addMessage(conversation._id, {
                text: message.trim(),
                sender: 'agent',
            });
            updateConversation(result.conversation);
            setMessage('');
            loadSuggestions();
        } catch (error) {
            console.error('Failed to send message:', error);
        } finally {
            setIsSending(false);
        }
    };

    const handleSuggestionSelect = (suggestion: Suggestion) => {
        setMessage(suggestion.text);
        inputRef.current?.focus();
    };

    const handleDeleteChat = async () => {
        if (onDeleteConversation) {
            try {
                await conversationsApi.delete(conversation._id);
                onDeleteConversation(conversation._id);
            } catch (error) {
                console.error('Failed to delete conversation:', error);
            }
        }
        setShowDeleteConfirm(false);
        setIsMenuOpen(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const getSentimentDisplay = () => {
        const sentiment = conversation.overallSentiment;
        if (sentiment === undefined) return null;

        if (sentiment > 0.2) {
            return (
                <div className="chat-sentiment sentiment-positive">
                    <FiTrendingUp className="sentiment-trend-icon" />
                    <span>Positive</span>
                </div>
            );
        }
        if (sentiment < -0.2) {
            return (
                <div className="chat-sentiment sentiment-negative">
                    <FiTrendingDown className="sentiment-trend-icon" />
                    <span>Negative</span>
                </div>
            );
        }
        return (
            <div className="chat-sentiment sentiment-neutral">
                <FiMinus className="sentiment-trend-icon" />
                <span>Neutral</span>
            </div>
        );
    };

    const status = statusConfig[conversation.status];

    return (
        <div className="chat-panel">
            {/* Chat area */}
            <div className="chat-main">
                {/* Chat header */}
                <header className="chat-header">
                    <div className="chat-header-left">
                        <div className="chat-avatar">
                            {conversation.customerName.charAt(0).toUpperCase()}
                        </div>
                        <div className="chat-header-info">
                            <h3 className="chat-customer-name">{conversation.customerName}</h3>
                            <div className="chat-header-meta">
                                <span className={`chat-status ${status.class}`}>
                                    {status.icon}
                                    {status.label}
                                </span>
                                <span className={`chat-priority priority-${conversation.priority}`}>
                                    <FiAlertCircle className="meta-icon" />
                                    {conversation.priority}
                                </span>
                                {conversation.customerEmail && (
                                    <span className="chat-email">
                                        <FiMail className="meta-icon" />
                                        {conversation.customerEmail}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="chat-header-right">
                        {getSentimentDisplay()}
                        {conversation.leadScore !== undefined && (
                            <div className="lead-score-chip">
                                <FiHash className="chip-icon" />
                                <span>Score: {conversation.leadScore}</span>
                            </div>
                        )}
                        <div className="chat-menu-container">
                            <button
                                className="more-options-btn"
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                            >
                                <FiMoreVertical className="more-icon" />
                            </button>

                            {isMenuOpen && (
                                <>
                                    <div
                                        className="menu-backdrop"
                                        onClick={() => setIsMenuOpen(false)}
                                    />
                                    <div className="chat-dropdown-menu">
                                        <button
                                            className="dropdown-menu-item"
                                            onClick={() => {
                                                setIsProfileOpen(true);
                                                setIsMenuOpen(false);
                                            }}
                                        >
                                            <FiUser className="menu-item-icon" />
                                            View Profile
                                        </button>
                                        <div className="dropdown-divider" />
                                        <button
                                            className="dropdown-menu-item dropdown-menu-item-danger"
                                            onClick={() => {
                                                setShowDeleteConfirm(true);
                                                setIsMenuOpen(false);
                                            }}
                                        >
                                            <FiTrash2 className="menu-item-icon" />
                                            Delete Chat
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Messages */}
                <div className="chat-messages">
                    {conversation.messages.length === 0 ? (
                        <div className="chat-empty">
                            <div className="empty-robot-icon">
                                <RiRobot2Line className="robot-icon" />
                            </div>
                            <h3 className="empty-title">Start the conversation</h3>
                            <p className="empty-description">
                                Send a message or use the Demo Simulator to simulate customer messages
                            </p>
                        </div>
                    ) : (
                        <>
                            {conversation.messages.map((msg) => (
                                <MessageBubble
                                    key={msg.id}
                                    message={msg}
                                    customerName={conversation.customerName}
                                />
                            ))}
                            <div ref={messagesEndRef} />
                        </>
                    )}
                </div>

                {/* Input area */}
                <div className="chat-input-area">
                    <div className="chat-input-wrapper">
                        <textarea
                            ref={inputRef}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type your message..."
                            className="chat-input"
                            rows={1}
                        />
                        <span className="input-hint">Press Enter to send</span>
                    </div>
                    <button
                        onClick={handleSend}
                        disabled={!message.trim() || isSending}
                        className="chat-send-btn"
                    >
                        {isSending ? (
                            <FiLoader className="send-icon animate-spin" />
                        ) : (
                            <FiSend className="send-icon" />
                        )}
                    </button>
                </div>
            </div>

            {/* Right sidebar */}
            <aside className="chat-sidebar">
                <AISuggestions
                    suggestions={suggestions}
                    onSelectSuggestion={handleSuggestionSelect}
                    onRefresh={loadSuggestions}
                />




                {/* Demo Simulator */}
                <DemoSimulator conversation={conversation} />
            </aside>

            {/* Customer Profile Modal */}
            <CustomerProfile
                conversation={conversation}
                isOpen={isProfileOpen}
                onClose={() => setIsProfileOpen(false)}
                onUpdate={updateConversation}
            />

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="delete-confirm-overlay" onClick={() => setShowDeleteConfirm(false)}>
                    <div className="delete-confirm-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="delete-confirm-icon">
                            <FiTrash2 className="w-6 h-6" />
                        </div>
                        <h3 className="delete-confirm-title">Delete Conversation</h3>
                        <p className="delete-confirm-message">
                            Are you sure you want to delete this conversation with <strong>{conversation.customerName}</strong>?
                            This action cannot be undone.
                        </p>
                        <div className="delete-confirm-actions">
                            <button
                                className="delete-confirm-cancel"
                                onClick={() => setShowDeleteConfirm(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="delete-confirm-delete"
                                onClick={handleDeleteChat}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
