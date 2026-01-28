import { useMemo } from 'react';
import type { Conversation } from '../types';
import {
    FiMessageSquare,
    FiUsers,
    FiTrendingUp,
    FiTrendingDown,
    FiTarget,
    FiActivity,
    FiClock,
    FiCheckCircle,
    FiAlertCircle,
    FiPieChart
} from 'react-icons/fi';

interface AnalyticsDashboardProps {
    conversations: Conversation[];
}

export function AnalyticsDashboard({ conversations }: AnalyticsDashboardProps) {
    // Calculate analytics from conversations
    const analytics = useMemo(() => {
        const totalConversations = conversations.length;
        const totalMessages = conversations.reduce((sum, c) => sum + c.messages.length, 0);
        const activeConversations = conversations.filter(c => c.status === 'active').length;
        const resolvedConversations = conversations.filter(c => c.status === 'resolved').length;

        // Intent distribution
        const intentCounts: Record<string, number> = {
            buying: 0,
            complaint: 0,
            support: 0,
            inquiry: 0,
            unknown: 0,
        };

        conversations.forEach(conv => {
            conv.messages.forEach(msg => {
                if (msg.aiInsights?.intent) {
                    const intent = msg.aiInsights.intent.toLowerCase();
                    if (intentCounts[intent] !== undefined) {
                        intentCounts[intent]++;
                    } else {
                        intentCounts.unknown++;
                    }
                }
            });
        });

        // Sentiment distribution
        let positiveCount = 0;
        let negativeCount = 0;
        let neutralCount = 0;

        conversations.forEach(conv => {
            const sentiment = conv.overallSentiment;
            if (sentiment !== undefined) {
                if (sentiment > 0.2) positiveCount++;
                else if (sentiment < -0.2) negativeCount++;
                else neutralCount++;
            }
        });

        // Priority distribution
        const priorityCounts = {
            low: conversations.filter(c => c.priority === 'low').length,
            medium: conversations.filter(c => c.priority === 'medium').length,
            high: conversations.filter(c => c.priority === 'high').length,
            urgent: conversations.filter(c => c.priority === 'urgent').length,
        };

        // Channel distribution
        const channelCounts: Record<string, number> = {};
        conversations.forEach(conv => {
            channelCounts[conv.channel] = (channelCounts[conv.channel] || 0) + 1;
        });

        // Calculate unique customers
        const uniqueCustomers = new Set(conversations.map(c => c.customerName)).size;

        // Average lead score
        const avgLeadScore = conversations.length > 0
            ? Math.round(conversations.reduce((sum, c) => sum + (c.leadScore || 50), 0) / conversations.length)
            : 0;

        return {
            totalConversations,
            totalMessages,
            activeConversations,
            resolvedConversations,
            uniqueCustomers,
            avgLeadScore,
            intentCounts,
            positiveCount,
            negativeCount,
            neutralCount,
            priorityCounts,
            channelCounts,
        };
    }, [conversations]);

    const totalIntents = Object.values(analytics.intentCounts).reduce((a, b) => a + b, 0);
    const totalSentiments = analytics.positiveCount + analytics.negativeCount + analytics.neutralCount;

    const getIntentColor = (intent: string) => {
        const colors: Record<string, string> = {
            buying: '#22c55e',
            complaint: '#ef4444',
            support: '#3b82f6',
            inquiry: '#8b5cf6',
            unknown: '#9ca3af',
        };
        return colors[intent] || '#9ca3af';
    };

    const getChannelColor = (channel: string) => {
        const colors: Record<string, string> = {
            whatsapp: '#22c55e',
            email: '#3b82f6',
            webchat: '#8b5cf6',
            demo: '#f59e0b',
        };
        return colors[channel] || '#9ca3af';
    };

    return (
        <div className="analytics-dashboard">
            {/* Header */}
            <div className="analytics-header">
                <div className="analytics-header-left">
                    <h1 className="analytics-title">Analytics Dashboard</h1>
                    <p className="analytics-subtitle">Insights from your conversations</p>
                </div>
                <div className="analytics-header-right">
                    <span className="analytics-period">All Time</span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="analytics-stats-grid">
                <div className="analytics-stat-card">
                    <div className="stat-card-icon stat-icon-blue">
                        <FiMessageSquare />
                    </div>
                    <div className="stat-card-content">
                        <span className="stat-card-value">{analytics.totalConversations}</span>
                        <span className="stat-card-label">Total Conversations</span>
                    </div>
                </div>

                <div className="analytics-stat-card">
                    <div className="stat-card-icon stat-icon-green">
                        <FiUsers />
                    </div>
                    <div className="stat-card-content">
                        <span className="stat-card-value">{analytics.uniqueCustomers}</span>
                        <span className="stat-card-label">Unique Customers</span>
                    </div>
                </div>

                <div className="analytics-stat-card">
                    <div className="stat-card-icon stat-icon-purple">
                        <FiActivity />
                    </div>
                    <div className="stat-card-content">
                        <span className="stat-card-value">{analytics.totalMessages}</span>
                        <span className="stat-card-label">Total Messages</span>
                    </div>
                </div>

                <div className="analytics-stat-card">
                    <div className="stat-card-icon stat-icon-orange">
                        <FiTarget />
                    </div>
                    <div className="stat-card-content">
                        <span className="stat-card-value">{analytics.avgLeadScore}</span>
                        <span className="stat-card-label">Avg Lead Score</span>
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="analytics-charts-row">
                {/* Intent Distribution */}
                <div className="analytics-chart-card">
                    <div className="chart-card-header">
                        <h3 className="chart-title">
                            <FiTarget className="chart-title-icon" />
                            Intent Distribution
                        </h3>
                        <span className="chart-total">{totalIntents} detected</span>
                    </div>
                    <div className="chart-content">
                        <div className="bar-chart">
                            {Object.entries(analytics.intentCounts).map(([intent, count]) => (
                                <div key={intent} className="bar-chart-item">
                                    <div className="bar-label">
                                        <span className="bar-name">{intent}</span>
                                        <span className="bar-value">{count}</span>
                                    </div>
                                    <div className="bar-track">
                                        <div
                                            className="bar-fill"
                                            style={{
                                                width: totalIntents > 0 ? `${(count / totalIntents) * 100}%` : '0%',
                                                backgroundColor: getIntentColor(intent)
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sentiment Analysis */}
                <div className="analytics-chart-card">
                    <div className="chart-card-header">
                        <h3 className="chart-title">
                            <FiTrendingUp className="chart-title-icon" />
                            Sentiment Analysis
                        </h3>
                        <span className="chart-total">{totalSentiments} analyzed</span>
                    </div>
                    <div className="chart-content">
                        <div className="donut-chart-container">
                            <div className="donut-chart">
                                <svg viewBox="0 0 100 100" className="donut-svg">
                                    {totalSentiments > 0 ? (
                                        <>
                                            <circle
                                                cx="50"
                                                cy="50"
                                                r="40"
                                                fill="none"
                                                stroke="#22c55e"
                                                strokeWidth="12"
                                                strokeDasharray={`${(analytics.positiveCount / totalSentiments) * 251.2} 251.2`}
                                                strokeDashoffset="0"
                                                transform="rotate(-90 50 50)"
                                            />
                                            <circle
                                                cx="50"
                                                cy="50"
                                                r="40"
                                                fill="none"
                                                stroke="#9ca3af"
                                                strokeWidth="12"
                                                strokeDasharray={`${(analytics.neutralCount / totalSentiments) * 251.2} 251.2`}
                                                strokeDashoffset={`${-(analytics.positiveCount / totalSentiments) * 251.2}`}
                                                transform="rotate(-90 50 50)"
                                            />
                                            <circle
                                                cx="50"
                                                cy="50"
                                                r="40"
                                                fill="none"
                                                stroke="#ef4444"
                                                strokeWidth="12"
                                                strokeDasharray={`${(analytics.negativeCount / totalSentiments) * 251.2} 251.2`}
                                                strokeDashoffset={`${-((analytics.positiveCount + analytics.neutralCount) / totalSentiments) * 251.2}`}
                                                transform="rotate(-90 50 50)"
                                            />
                                        </>
                                    ) : (
                                        <circle
                                            cx="50"
                                            cy="50"
                                            r="40"
                                            fill="none"
                                            stroke="#e5e7eb"
                                            strokeWidth="12"
                                        />
                                    )}
                                </svg>
                                <div className="donut-center">
                                    <span className="donut-value">
                                        {totalSentiments > 0
                                            ? Math.round((analytics.positiveCount / totalSentiments) * 100)
                                            : 0}%
                                    </span>
                                    <span className="donut-label">Positive</span>
                                </div>
                            </div>
                            <div className="donut-legend">
                                <div className="legend-item">
                                    <span className="legend-dot" style={{ backgroundColor: '#22c55e' }}></span>
                                    <span className="legend-label">Positive</span>
                                    <span className="legend-value">{analytics.positiveCount}</span>
                                </div>
                                <div className="legend-item">
                                    <span className="legend-dot" style={{ backgroundColor: '#9ca3af' }}></span>
                                    <span className="legend-label">Neutral</span>
                                    <span className="legend-value">{analytics.neutralCount}</span>
                                </div>
                                <div className="legend-item">
                                    <span className="legend-dot" style={{ backgroundColor: '#ef4444' }}></span>
                                    <span className="legend-label">Negative</span>
                                    <span className="legend-value">{analytics.negativeCount}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Channel Distribution */}
                <div className="analytics-chart-card">
                    <div className="chart-card-header">
                        <h3 className="chart-title">
                            <FiPieChart className="chart-title-icon" />
                            Channel Distribution
                        </h3>
                        <span className="chart-total">{analytics.totalConversations} conversations</span>
                    </div>
                    <div className="chart-content">
                        <div className="channel-grid">
                            {Object.entries(analytics.channelCounts).map(([channel, count]) => (
                                <div key={channel} className="channel-stat">
                                    <div
                                        className="channel-stat-bar"
                                        style={{ backgroundColor: getChannelColor(channel) }}
                                    >
                                        <span className="channel-stat-value">{count}</span>
                                    </div>
                                    <span className="channel-stat-label">{channel}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Status and Priority Row */}
            <div className="analytics-charts-row">
                {/* Conversation Status */}
                <div className="analytics-chart-card analytics-chart-half">
                    <div className="chart-card-header">
                        <h3 className="chart-title">
                            <FiCheckCircle className="chart-title-icon" />
                            Conversation Status
                        </h3>
                    </div>
                    <div className="chart-content">
                        <div className="status-grid">
                            <div className="status-item status-active">
                                <FiAlertCircle className="status-item-icon" />
                                <span className="status-item-value">{analytics.activeConversations}</span>
                                <span className="status-item-label">Active</span>
                            </div>
                            <div className="status-item status-resolved">
                                <FiCheckCircle className="status-item-icon" />
                                <span className="status-item-value">{analytics.resolvedConversations}</span>
                                <span className="status-item-label">Resolved</span>
                            </div>
                            <div className="status-item status-pending">
                                <FiClock className="status-item-icon" />
                                <span className="status-item-value">
                                    {conversations.filter(c => c.status === 'pending').length}
                                </span>
                                <span className="status-item-label">Pending</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Priority Distribution */}
                <div className="analytics-chart-card analytics-chart-half">
                    <div className="chart-card-header">
                        <h3 className="chart-title">
                            <FiTrendingDown className="chart-title-icon" />
                            Priority Levels
                        </h3>
                    </div>
                    <div className="chart-content">
                        <div className="priority-bars">
                            {Object.entries(analytics.priorityCounts).map(([priority, count]) => (
                                <div key={priority} className="priority-bar-item">
                                    <span className="priority-label">{priority}</span>
                                    <div className="priority-bar-track">
                                        <div
                                            className={`priority-bar-fill priority-${priority}`}
                                            style={{
                                                width: analytics.totalConversations > 0
                                                    ? `${(count / analytics.totalConversations) * 100}%`
                                                    : '0%'
                                            }}
                                        />
                                    </div>
                                    <span className="priority-count">{count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
