import React from 'react';
import { Conversation } from '../types';
import {
    FiMessageSquare,
    FiTrendingUp,
    FiTarget,
    FiZap,
    FiUsers,
    FiActivity,
    FiArrowRight,
    FiPlus
} from 'react-icons/fi';
import { RiRobot2Line } from 'react-icons/ri';
import { HiSparkles } from 'react-icons/hi2';

interface HomeDashboardProps {
    conversations: Conversation[];
    onNewConversation: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({ conversations, onNewConversation }) => {
    return (
        <div className="welcome-container" style={{ height: '100%', overflowY: 'auto', padding: '2rem' }}>
            <div className="welcome-content" style={{ maxWidth: '1200px', margin: '0 auto' }}>
                {/* Hero Section */}
                <div className="welcome-hero">
                    <div className="hero-icon-wrapper" style={{ overflow: 'hidden', padding: 0 }}>
                        <img src="/logo.jpeg" alt="AI CRM Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <h1 className="hero-title">AI Conversation Intelligence</h1>
                    <p className="hero-description">
                        Experience AI-powered customer support with real-time intent detection,
                        sentiment analysis, and intelligent reply suggestions.
                    </p>
                </div>

                {/* Stats Row */}
                <div className="stats-row">
                    <div className="stat-card">
                        <div className="stat-icon-wrapper stat-icon-blue">
                            <FiMessageSquare className="stat-icon" />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">{conversations.length}</span>
                            <span className="stat-label">Conversations</span>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon-wrapper stat-icon-green">
                            <FiUsers className="stat-icon" />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">{conversations.filter(c => c.status === 'active').length}</span>
                            <span className="stat-label">Active Chats</span>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon-wrapper stat-icon-purple">
                            <FiActivity className="stat-icon" />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">98%</span>
                            <span className="stat-label">AI Accuracy</span>
                        </div>
                    </div>
                </div>

                {/* Feature Cards */}
                <div className="feature-grid">
                    <div className="feature-card">
                        <div className="feature-header">
                            <div className="feature-icon-wrapper feature-icon-purple">
                                <HiSparkles className="feature-icon" />
                            </div>
                            <h3 className="feature-title">AI Suggestions</h3>
                        </div>
                        <p className="feature-description">
                            Get smart reply recommendations based on conversation context and customer intent.
                        </p>
                        <div className="feature-tags">
                            <span className="feature-tag">Professional</span>
                            <span className="feature-tag">Friendly</span>
                            <span className="feature-tag">Empathetic</span>
                        </div>
                    </div>

                    <div className="feature-card">
                        <div className="feature-header">
                            <div className="feature-icon-wrapper feature-icon-blue">
                                <FiTarget className="feature-icon" />
                            </div>
                            <h3 className="feature-title">Intent Detection</h3>
                        </div>
                        <p className="feature-description">
                            Automatically identify customer intent to prioritize and route conversations effectively.
                        </p>
                        <div className="feature-tags">
                            <span className="feature-tag tag-green">Buying</span>
                            <span className="feature-tag tag-red">Complaint</span>
                            <span className="feature-tag tag-blue">Support</span>
                        </div>
                    </div>

                    <div className="feature-card">
                        <div className="feature-header">
                            <div className="feature-icon-wrapper feature-icon-green">
                                <FiTrendingUp className="feature-icon" />
                            </div>
                            <h3 className="feature-title">Sentiment Analysis</h3>
                        </div>
                        <p className="feature-description">
                            Track customer emotions in real-time to identify satisfaction levels and escalation needs.
                        </p>
                        <div className="sentiment-meter">
                            <div className="sentiment-bar">
                                <div className="sentiment-fill" style={{ width: '75%' }}></div>
                            </div>
                            <span className="sentiment-label">Positive trend</span>
                        </div>
                    </div>
                </div>

                {/* CTA Section */}
                <div className="cta-section">
                    <button
                        onClick={onNewConversation}
                        className="cta-button btn-squared"
                    >
                        <FiPlus className="cta-icon" />
                        <span>Start New Conversation</span>
                        <FiArrowRight className="cta-arrow" />
                    </button>
                    <p className="cta-hint">
                        <FiZap className="hint-icon" />
                        <span>AI features activate automatically when you start chatting</span>
                    </p>
                </div>
            </div>
        </div>
    );
};
