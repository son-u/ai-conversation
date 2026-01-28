import { useState, useEffect } from 'react';
import type { Conversation } from '../types';
import { conversationsApi } from '../services/api';
import {
    FiX,
    FiUser,
    FiMail,
    FiPhone,
    FiTag,
    FiMessageSquare,
    FiEdit3,
    FiSave,
    FiClock,
    FiTrendingUp,
    FiStar,
    FiFileText,
    FiActivity,
    FiCheck,
    FiLoader
} from 'react-icons/fi';

interface CustomerProfileProps {
    conversation: Conversation;
    isOpen: boolean;
    onClose: () => void;
    onUpdate?: (updatedConversation: Conversation) => void;
}

type TabType = 'details' | 'history' | 'notes';

export function CustomerProfile({ conversation, isOpen, onClose, onUpdate }: CustomerProfileProps) {
    const [activeTab, setActiveTab] = useState<TabType>('details');
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Editable fields
    const [customerName, setCustomerName] = useState(conversation.customerName);
    const [customerEmail, setCustomerEmail] = useState(conversation.customerEmail || '');
    const [customerPhone, setCustomerPhone] = useState(conversation.customerPhone || '');
    const [notes, setNotes] = useState('');
    const [tags, setTags] = useState<string[]>(conversation.tags || []);
    const [newTag, setNewTag] = useState('');

    useEffect(() => {
        if (isOpen) {
            setCustomerName(conversation.customerName);
            setCustomerEmail(conversation.customerEmail || '');
            setCustomerPhone(conversation.customerPhone || '');
            setTags(conversation.tags || []);
        }
    }, [isOpen, conversation]);

    if (!isOpen) return null;

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const updated = await conversationsApi.update(conversation._id, {
                customerName,
                customerEmail,
                customerPhone,
                tags,
            });
            onUpdate?.(updated);
            setIsEditing(false);
        } catch (error) {
            console.error('Failed to update customer:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddTag = () => {
        if (newTag.trim() && !tags.includes(newTag.trim())) {
            setTags([...tags, newTag.trim()]);
            setNewTag('');
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setTags(tags.filter(t => t !== tagToRemove));
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    // Calculate stats
    const totalMessages = conversation.messages.length;
    const customerMessages = conversation.messages.filter(m => m.sender === 'customer').length;
    const agentMessages = conversation.messages.filter(m => m.sender === 'agent').length;
    const avgSentiment = conversation.overallSentiment || 0;

    const tabs = [
        { id: 'details' as TabType, label: 'Details', icon: FiUser },
        { id: 'history' as TabType, label: 'History', icon: FiClock },
        { id: 'notes' as TabType, label: 'Notes', icon: FiFileText },
    ];

    return (
        <div className="customer-profile-overlay" onClick={handleBackdropClick}>
            <div className="customer-profile-modal">
                {/* Header */}
                <div className="profile-header">
                    <div className="profile-header-left">
                        <div className="profile-avatar">
                            {conversation.customerName.charAt(0).toUpperCase()}
                        </div>
                        <div className="profile-header-info">
                            <h2 className="profile-name">{conversation.customerName}</h2>
                            <span className="profile-status">Customer Profile</span>
                        </div>
                    </div>
                    <div className="profile-header-actions">
                        {activeTab === 'details' && !isEditing && (
                            <button onClick={() => setIsEditing(true)} className="profile-edit-btn">
                                <FiEdit3 className="btn-icon-sm" />
                                Edit
                            </button>
                        )}
                        {activeTab === 'details' && isEditing && (
                            <button onClick={handleSave} disabled={isSaving} className="profile-save-btn">
                                {isSaving ? (
                                    <FiLoader className="btn-icon-sm spinning" />
                                ) : (
                                    <FiSave className="btn-icon-sm" />
                                )}
                                Save
                            </button>
                        )}
                        <button onClick={onClose} className="profile-close-btn">
                            <FiX className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Stats Bar */}
                <div className="profile-stats-bar">
                    <div className="profile-stat">
                        <FiMessageSquare className="stat-icon-small" />
                        <span className="stat-value-small">{totalMessages}</span>
                        <span className="stat-label-small">Messages</span>
                    </div>
                    <div className="profile-stat">
                        <FiTrendingUp className="stat-icon-small" />
                        <span className="stat-value-small">{conversation.leadScore || 50}</span>
                        <span className="stat-label-small">Lead Score</span>
                    </div>
                    <div className="profile-stat">
                        <FiActivity className="stat-icon-small" />
                        <span className={`stat-value-small ${avgSentiment > 0 ? 'text-green' : avgSentiment < 0 ? 'text-red' : ''}`}>
                            {avgSentiment > 0 ? 'Positive' : avgSentiment < 0 ? 'Negative' : 'Neutral'}
                        </span>
                        <span className="stat-label-small">Sentiment</span>
                    </div>
                    <div className="profile-stat">
                        <FiStar className="stat-icon-small" />
                        <span className="stat-value-small capitalize">{conversation.priority}</span>
                        <span className="stat-label-small">Priority</span>
                    </div>
                </div>

                {/* Tabs */}
                <div className="profile-tabs">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`profile-tab ${activeTab === tab.id ? 'profile-tab-active' : ''}`}
                        >
                            <tab.icon className="tab-icon" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="profile-content">
                    {/* Details Tab */}
                    {activeTab === 'details' && (
                        <div className="profile-details">
                            <div className="detail-field">
                                <label className="detail-field-label">
                                    <FiUser className="field-icon" />
                                    Full Name
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={customerName}
                                        onChange={(e) => setCustomerName(e.target.value)}
                                        className="detail-field-input"
                                    />
                                ) : (
                                    <span className="detail-field-value">{customerName}</span>
                                )}
                            </div>

                            <div className="detail-field">
                                <label className="detail-field-label">
                                    <FiMail className="field-icon" />
                                    Email Address
                                </label>
                                {isEditing ? (
                                    <input
                                        type="email"
                                        value={customerEmail}
                                        onChange={(e) => setCustomerEmail(e.target.value)}
                                        placeholder="customer@example.com"
                                        className="detail-field-input"
                                    />
                                ) : (
                                    <span className="detail-field-value">
                                        {customerEmail || <span className="text-muted">Not provided</span>}
                                    </span>
                                )}
                            </div>

                            <div className="detail-field">
                                <label className="detail-field-label">
                                    <FiPhone className="field-icon" />
                                    Phone Number
                                </label>
                                {isEditing ? (
                                    <input
                                        type="tel"
                                        value={customerPhone}
                                        onChange={(e) => setCustomerPhone(e.target.value)}
                                        placeholder="+1 234 567 8900"
                                        className="detail-field-input"
                                    />
                                ) : (
                                    <span className="detail-field-value">
                                        {customerPhone || <span className="text-muted">Not provided</span>}
                                    </span>
                                )}
                            </div>

                            <div className="detail-field">
                                <label className="detail-field-label">
                                    <FiMessageSquare className="field-icon" />
                                    Channel
                                </label>
                                <span className="detail-field-value capitalize">{conversation.channel}</span>
                            </div>

                            <div className="detail-field">
                                <label className="detail-field-label">
                                    <FiTag className="field-icon" />
                                    Tags
                                </label>
                                <div className="tags-edit-container">
                                    <div className="profile-tags-list">
                                        {tags.map((tag) => (
                                            <span key={tag} className="profile-tag">
                                                {tag}
                                                {isEditing && (
                                                    <button onClick={() => handleRemoveTag(tag)} className="tag-remove-btn">
                                                        <FiX className="w-3 h-3" />
                                                    </button>
                                                )}
                                            </span>
                                        ))}
                                        {tags.length === 0 && !isEditing && (
                                            <span className="text-muted">No tags</span>
                                        )}
                                    </div>
                                    {isEditing && (
                                        <div className="tag-add-wrapper">
                                            <input
                                                type="text"
                                                value={newTag}
                                                onChange={(e) => setNewTag(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                                                placeholder="Add tag..."
                                                className="tag-add-input"
                                            />
                                            <button onClick={handleAddTag} className="tag-add-btn">
                                                <FiCheck className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* History Tab */}
                    {activeTab === 'history' && (
                        <div className="profile-history">
                            <div className="history-summary">
                                <div className="history-stat">
                                    <span className="history-stat-value">{customerMessages}</span>
                                    <span className="history-stat-label">Customer Messages</span>
                                </div>
                                <div className="history-stat">
                                    <span className="history-stat-value">{agentMessages}</span>
                                    <span className="history-stat-label">Agent Replies</span>
                                </div>
                                <div className="history-stat">
                                    <span className="history-stat-value">
                                        {new Date(conversation.createdAt).toLocaleDateString()}
                                    </span>
                                    <span className="history-stat-label">Started</span>
                                </div>
                            </div>

                            <div className="history-timeline">
                                <h4 className="history-section-title">Recent Activity</h4>
                                {conversation.messages.slice(-10).reverse().map((message, index) => (
                                    <div key={message.id || index} className="history-item">
                                        <div className={`history-icon ${message.sender === 'customer' ? 'history-icon-customer' : 'history-icon-agent'}`}>
                                            {message.sender === 'customer' ? 'C' : 'A'}
                                        </div>
                                        <div className="history-content">
                                            <p className="history-text">{message.text.substring(0, 100)}{message.text.length > 100 ? '...' : ''}</p>
                                            <span className="history-time">
                                                {new Date(message.timestamp).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Notes Tab */}
                    {activeTab === 'notes' && (
                        <div className="profile-notes">
                            <p className="notes-description">
                                Add notes about this customer for your team.
                            </p>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Enter notes about this customer..."
                                className="notes-textarea"
                                rows={8}
                            />
                            <button className="notes-save-btn">
                                <FiSave className="btn-icon-sm" />
                                Save Notes
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
