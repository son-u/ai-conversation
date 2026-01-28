import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ConversationList, ChatPanel } from '.';
import type { Conversation } from '../types';
import { FiMessageSquare, FiRefreshCw } from 'react-icons/fi';

interface ConversationsViewProps {
    conversations: Conversation[];
    activeConversation: Conversation | null;
    error: string | null;
    onSelectConversation: (conversation: Conversation) => void;
    onNewConversation: () => void;
    onDeleteConversation: (id: string) => void;
    onRetryConnection: () => void;
}

export const ConversationsView: React.FC<ConversationsViewProps> = ({
    conversations,
    activeConversation,
    error,
    onSelectConversation,
    onNewConversation,
    onDeleteConversation,
    onRetryConnection
}) => {
    const { conversationId } = useParams();

    useEffect(() => {
        if (conversationId && conversations.length > 0) {
            const conversation = conversations.find(c => c._id === conversationId);
            if (conversation && activeConversation?._id !== conversation._id) {
                onSelectConversation(conversation);
            }
        }
    }, [conversationId, conversations, activeConversation, onSelectConversation]);

    return (
        <div className="app-container">
            {/* Conversation List */}
            <div className="conversation-sidebar">
                <ConversationList
                    conversations={conversations}
                    onSelectConversation={onSelectConversation}
                    onNewConversation={onNewConversation}
                />
            </div>

            {/* Main Area */}
            <div className="main-area">
                {error ? (
                    <div className="error-container">
                        <div className="error-content">
                            <div className="error-icon-wrapper">
                                <FiMessageSquare className="error-icon" />
                            </div>
                            <h3 className="error-title">Connection Error</h3>
                            <p className="error-message">{error}</p>
                            <button onClick={onRetryConnection} className="btn-primary">
                                <FiRefreshCw className="btn-icon" />
                                <span>Retry Connection</span>
                            </button>
                        </div>
                    </div>
                ) : activeConversation ? (
                    <ChatPanel
                        conversation={activeConversation}
                        onDeleteConversation={onDeleteConversation}
                    />
                ) : (
                    <div className="empty-state-container" style={{
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#f9fafb',
                        color: '#6b7280'
                    }}>
                        <div style={{ textAlign: 'center' }}>
                            <FiMessageSquare size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <h3>Select a conversation to start chatting</h3>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
