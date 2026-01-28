import { useMemo, useState } from 'react';
import type { Conversation } from '../types';
import {
    FiMail,
    FiPhone,
    FiMessageSquare,
    FiCalendar,
    FiTrendingUp,
    FiUser,
    FiChevronRight,
    FiSearch
} from 'react-icons/fi';

interface CustomersListProps {
    conversations: Conversation[];
}

interface CustomerData {
    name: string;
    email?: string;
    phone?: string;
    conversationCount: number;
    lastContact: string;
    leadScore: number;
    avgSentiment: number;
    channels: string[];
    status: 'lead' | 'prospect' | 'customer';
}

import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';

export function CustomersList({ conversations }: Omit<CustomersListProps, 'onViewConversations'>) {
    const { globalSearch, setGlobalSearch } = useStore();
    const navigate = useNavigate();
    // Extract unique customers from conversations
    const customers = useMemo(() => {
        const customerMap = new Map<string, CustomerData>();

        conversations.forEach((conv) => {
            const existing = customerMap.get(conv.customerName);

            if (existing) {
                existing.conversationCount += 1;
                if (new Date(conv.updatedAt) > new Date(existing.lastContact)) {
                    existing.lastContact = conv.updatedAt;
                }
                if (conv.customerEmail && !existing.email) {
                    existing.email = conv.customerEmail;
                }
                if (conv.customerPhone && !existing.phone) {
                    existing.phone = conv.customerPhone;
                }
                if (!existing.channels.includes(conv.channel)) {
                    existing.channels.push(conv.channel);
                }
                existing.leadScore = Math.round((existing.leadScore + (conv.leadScore || 50)) / 2);
                existing.avgSentiment = (existing.avgSentiment + (conv.overallSentiment || 0)) / 2;
            } else {
                customerMap.set(conv.customerName, {
                    name: conv.customerName,
                    email: conv.customerEmail,
                    phone: conv.customerPhone,
                    conversationCount: 1,
                    lastContact: conv.updatedAt,
                    leadScore: conv.leadScore || 50,
                    avgSentiment: conv.overallSentiment || 0,
                    channels: [conv.channel],
                    status: conv.leadScore && conv.leadScore > 70 ? 'customer' :
                        conv.leadScore && conv.leadScore > 40 ? 'prospect' : 'lead',
                });
            }
        });

        return Array.from(customerMap.values()).sort((a, b) =>
            new Date(b.lastContact).getTime() - new Date(a.lastContact).getTime()
        );
    }, [conversations]);

    const getStatusClass = (status: string) => {
        switch (status) {
            case 'customer': return 'status-customer';
            case 'prospect': return 'status-prospect';
            default: return 'status-lead';
        }
    };

    const getScoreClass = (score: number) => {
        if (score >= 70) return 'score-high';
        if (score >= 40) return 'score-medium';
        return 'score-low';
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };


    // Filter customers based on search

    // Filter customers based on search
    const filteredCustomers = useMemo(() => {
        if (!globalSearch.trim()) return customers;

        const term = globalSearch.toLowerCase();
        return customers.filter(customer =>
            customer.name.toLowerCase().includes(term) ||
            (customer.email && customer.email.toLowerCase().includes(term)) ||
            (customer.phone && customer.phone.includes(term)) ||
            customer.status.toLowerCase().includes(term)
        );
    }, [customers, globalSearch]);

    return (
        <div className="customers-list-container">
            {/* Header */}
            <div className="customers-header">
                <div className="customers-header-left">
                    <h2 className="customers-title">Customers</h2>
                    <span className="customers-count">{customers.length} total</span>
                </div>
                <div className="customers-search">
                    {/* Integrated with Global Search */}
                </div>
            </div>

            {/* Stats Summary */}
            <div className="customers-stats">
                <div className="stat-box">
                    <span className="stat-box-value">{filteredCustomers.filter(c => c.status === 'customer').length}</span>
                    <span className="stat-box-label">Customers</span>
                </div>
                <div className="stat-box">
                    <span className="stat-box-value">{filteredCustomers.filter(c => c.status === 'prospect').length}</span>
                    <span className="stat-box-label">Prospects</span>
                </div>
                <div className="stat-box">
                    <span className="stat-box-value">{filteredCustomers.filter(c => c.status === 'lead').length}</span>
                    <span className="stat-box-label">Leads</span>
                </div>
            </div>

            {/* Customer Cards */}
            <div className="customers-grid">
                {filteredCustomers.length === 0 ? (
                    <div className="customers-empty">
                        <FiUser className="empty-icon" />
                        <h3>{globalSearch ? 'No customers found' : 'No customers yet'}</h3>
                        <p>{globalSearch ? `No results for "${globalSearch}"` : 'Start conversations to see customers here'}</p>

                    </div>
                ) : (
                    filteredCustomers.map((customer) => (
                        <div key={customer.name} className="customer-card">
                            <div className="customer-card-header">
                                <div className="customer-avatar-large">
                                    {customer.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="customer-card-info">
                                    <h3 className="customer-card-name">{customer.name}</h3>
                                    <span className={`customer-status ${getStatusClass(customer.status)}`}>
                                        {customer.status}
                                    </span>
                                </div>
                                <div className={`customer-score ${getScoreClass(customer.leadScore)}`}>
                                    <FiTrendingUp className="score-icon" />
                                    <span>{customer.leadScore}</span>
                                </div>
                            </div>

                            <div className="customer-card-details">
                                {customer.email && (
                                    <div className="customer-detail">
                                        <FiMail className="detail-icon" />
                                        <span>{customer.email}</span>
                                    </div>
                                )}
                                {customer.phone && (
                                    <div className="customer-detail">
                                        <FiPhone className="detail-icon" />
                                        <span>{customer.phone}</span>
                                    </div>
                                )}
                                <div className="customer-detail">
                                    <FiMessageSquare className="detail-icon" />
                                    <span>{customer.conversationCount} conversation{customer.conversationCount !== 1 ? 's' : ''}</span>
                                </div>
                                <div className="customer-detail">
                                    <FiCalendar className="detail-icon" />
                                    <span>Last contact: {formatDate(customer.lastContact)}</span>
                                </div>
                            </div>

                            <div className="customer-card-channels">
                                {customer.channels.map((channel) => (
                                    <span key={channel} className={`channel-tag channel-tag-${channel}`}>
                                        {channel}
                                    </span>
                                ))}
                            </div>

                            <button
                                className="view-conversations-btn"
                                onClick={() => {
                                    setGlobalSearch(customer.name);
                                    navigate('/conversations');
                                }}
                            >
                                View Conversations
                                <FiChevronRight className="btn-arrow" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
