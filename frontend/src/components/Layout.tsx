import { ReactNode, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    FiMessageSquare,
    FiUsers,
    FiBarChart2,
    FiSettings,
    FiMenu,
    FiBell,
    FiSearch,
    FiToggleLeft,
    FiToggleRight,
    FiLogOut,
    FiX,
    FiCheckCircle,
    FiAlertTriangle,
    FiInfo,
    FiCheck
} from 'react-icons/fi';
import { RiRobot2Line } from 'react-icons/ri';
import { UserButton } from "@clerk/clerk-react";
import { useStore } from '../store/useStore';

interface LayoutProps {
    children: ReactNode;
}

const navItems = [
    { id: 'conversations' as const, label: 'Conversations', icon: FiMessageSquare },
    { id: 'customers' as const, label: 'Customers', icon: FiUsers },
    { id: 'analytics' as const, label: 'Analytics', icon: FiBarChart2 },
];

const viewTitles: Record<string, { title: string; subtitle: string }> = {
    home: { title: 'Home', subtitle: 'Overview & Stats' },
    conversations: { title: 'Conversations', subtitle: 'Manage customer interactions' },
    customers: { title: 'Customers', subtitle: 'View customer profiles' },
    analytics: { title: 'Analytics', subtitle: 'Track performance metrics' },
    settings: { title: 'AI Settings', subtitle: 'Configure AI behavior' },
};

export function Layout({ children }: LayoutProps) {
    const navigate = useNavigate();
    const location = useLocation();

    const {
        sidebarOpen,
        toggleSidebar,
        setActiveConversation,
        globalSearch,
        setGlobalSearch,
        isAIEnabled,
        toggleAI,
        isNotificationOpen,
        toggleNotification,
        notifications,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearNotifications
    } = useStore();

    // Mock initial notifications for demo purposes
    useEffect(() => {
        if (notifications.length === 0) {
            addNotification({
                id: '1',
                title: 'New Lead Assigned',
                message: 'Sarah Johnson has been assigned to you',
                type: 'success',
                read: false,
                timestamp: new Date().toISOString()
            });
            addNotification({
                id: '2',
                title: 'System Update',
                message: 'AI Model v2.4 upgrade completed successfully',
                type: 'info',
                read: true,
                timestamp: new Date(Date.now() - 3600000).toISOString()
            });
            addNotification({
                id: '3',
                title: 'High Priority',
                message: 'Customer "TechCorp" requires immediate attention',
                type: 'warning',
                read: false,
                timestamp: new Date(Date.now() - 7200000).toISOString()
            });
        }
    }, []); // Run on mount only for demo

    // Determine active view from URL
    const getActiveViewId = () => {
        const path = location.pathname.substring(1);
        return path === '' ? 'home' : path;
    };
    const activeViewId = getActiveViewId();
    const currentView = viewTitles[activeViewId] || viewTitles.home;

    return (
        <div className="layout-container">
            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                {/* Logo */}
                <div className="sidebar-header">
                    <div
                        className="sidebar-logo"
                        onClick={() => {
                            navigate('/');
                            setActiveConversation(null);
                            setGlobalSearch('');
                        }}
                        style={{ cursor: 'pointer' }}
                        title="Go to Home"
                    >
                        <div className="logo-icon">
                            <img src="/logo.jpeg" alt="AI CRM Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                        </div>
                        {sidebarOpen && (
                            <div className="logo-text animate-fade-in">
                                <h1 className="logo-title">AI CRM</h1>
                                <p className="logo-subtitle">Intelligence Platform</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="sidebar-nav">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                navigate(`/${item.id}`);
                                if (item.id !== 'conversations') setActiveConversation(null);
                            }}
                            className={`nav-item ${activeViewId === item.id ? 'nav-item-active' : ''}`}
                        >
                            <item.icon className="nav-icon" />
                            {sidebarOpen && <span className="nav-label">{item.label}</span>}
                        </button>
                    ))}
                </nav>

                {/* Bottom actions */}
                <div className="sidebar-footer">
                    <button
                        className={`nav-item ${activeViewId === 'settings' ? 'nav-item-active' : ''}`}
                        onClick={() => navigate('/settings')}
                    >
                        <FiSettings className="nav-icon" />
                        {sidebarOpen && <span className="nav-label">Settings</span>}
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className="main-container">
                {/* Header */}
                <header className="main-header">
                    <div className="header-left">
                        <button onClick={toggleSidebar} className="menu-toggle">
                            <FiMenu className="menu-icon" />
                        </button>
                        <div className="header-title-group">
                            <h2 className="header-title">{currentView.title}</h2>
                            <p className="header-subtitle">{currentView.subtitle}</p>
                        </div>
                    </div>

                    <div className="header-right">
                        {/* Search */}
                        <div className="header-search">
                            <FiSearch className="search-icon" />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="search-input"
                                value={globalSearch}
                                onChange={(e) => setGlobalSearch(e.target.value)}
                            />
                        </div>

                        {/* AI Toggle */}
                        <button
                            onClick={toggleAI}
                            className={`ai-toggle ${isAIEnabled ? 'ai-toggle-on' : 'ai-toggle-off'}`}
                        >
                            {isAIEnabled ? (
                                <FiToggleRight className="toggle-icon" />
                            ) : (
                                <FiToggleLeft className="toggle-icon" />
                            )}
                            <span className="toggle-label">AI {isAIEnabled ? 'On' : 'Off'}</span>
                        </button>

                        {/* Notifications */}
                        {/* Notifications */}
                        <div className="notification-wrapper">
                            <button className="notification-btn" onClick={toggleNotification}>
                                <FiBell className="notification-icon" />
                                {notifications.some(n => !n.read) && (
                                    <span className="notification-badge">
                                        {notifications.filter(n => !n.read).length}
                                    </span>
                                )}
                            </button>

                            {isNotificationOpen && (
                                <>
                                    <div className="notification-backdrop" onClick={toggleNotification} />
                                    <div className="notification-dropdown">
                                        <div className="notification-header">
                                            <h3 className="notification-title">Notifications</h3>
                                            <div className="notification-actions">
                                                {notifications.length > 0 && (
                                                    <button
                                                        className="notification-action-btn"
                                                        onClick={markAllAsRead}
                                                        title="Mark all as read"
                                                    >
                                                        <FiCheck size={16} />
                                                    </button>
                                                )}
                                                {notifications.length > 0 && (
                                                    <button
                                                        className="notification-action-btn"
                                                        onClick={clearNotifications}
                                                        title="Clear all"
                                                    >
                                                        <FiX size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div className="notification-list scrollbar-thin">
                                            {notifications.length === 0 ? (
                                                <div className="notification-empty">
                                                    <FiBell size={24} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                                                    <p style={{ fontSize: '0.875rem' }}>No notifications</p>
                                                </div>
                                            ) : (
                                                notifications.map((notification) => (
                                                    <div
                                                        key={notification.id}
                                                        onClick={() => markAsRead(notification.id)}
                                                        className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                                                    >
                                                        <div style={{ marginTop: '0.125rem' }}>
                                                            {notification.type === 'success' && <FiCheckCircle color="#22c55e" />}
                                                            {notification.type === 'warning' && <FiAlertTriangle color="#f59e0b" />}
                                                            {notification.type === 'info' && <FiInfo color="#3b82f6" />}
                                                            {notification.type === 'error' && <FiAlertTriangle color="#ef4444" />}
                                                        </div>
                                                        <div className="notification-content">
                                                            <h4 className="notification-item-title">{notification.title}</h4>
                                                            <p className="notification-item-message">{notification.message}</p>
                                                            <span className="notification-time">
                                                                {new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                        {!notification.read && <div className="notification-dot" />}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Clerk User Button */}
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <UserButton afterSignOutUrl="/" />
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="main-content">
                    {children}
                </main>
            </div>
        </div>
    );
}
