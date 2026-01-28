import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SignedIn, SignedOut } from '@clerk/clerk-react';
import {
  Layout,
  ConversationsView,
  HomeDashboard,
  CustomersList,
  AnalyticsDashboard,
  AISettingsPage,
  SignInPage,
  NewConversationModal
} from './components';
import { useStore } from './store/useStore';
import { conversationsApi } from './services/api';
import { useWebSocket } from './hooks/useWebSocket';
import type { Conversation } from './types';
import './index.css';

function App() {
  const {
    conversations,
    activeConversation,
    setConversations,
    setActiveConversation,
    addConversation,
    removeConversation,
    setIsLoadingConversations,
  } = useStore();

  const [isNewConversationOpen, setIsNewConversationOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [error, setError] = useState<string | null>(null);

  useWebSocket();

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    setIsLoadingConversations(true);
    setError(null);
    try {
      const { conversations } = await conversationsApi.getAll({ limit: 50 });
      setConversations(conversations);
    } catch (err) {
      console.error('Failed to load conversations:', err);
      setError('Failed to connect to server. Make sure the backend is running.');
    } finally {
      setIsLoadingConversations(false);
    }
  };

  const handleSelectConversation = (conversation: Conversation) => {
    setActiveConversation(conversation);
  };

  const handleNewConversation = async (data: {
    customerName: string;
    customerEmail?: string;
    customerPhone?: string;
    channel?: string;
  }) => {
    try {
      const conversation = await conversationsApi.create(data);
      addConversation(conversation);
      setActiveConversation(conversation);
      setIsNewConversationOpen(false);
    } catch (err) {
      console.error('Failed to create conversation:', err);
    }
  };

  const handleDeleteConversation = (id: string) => {
    removeConversation(id);
    if (activeConversation?._id === id) {
      setActiveConversation(null);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleViewCustomerConversations = (_customerName: string) => {
    // Navigation is handled by Link/Router now
  };

  return (
    <BrowserRouter>
      <SignedOut>
        <SignInPage />
      </SignedOut>
      <SignedIn>
        <Layout>
          <Routes>
            <Route path="/" element={
              <HomeDashboard
                conversations={conversations}
                onNewConversation={() => setIsNewConversationOpen(true)}
              />
            } />
            <Route path="/conversations" element={
              <ConversationsView
                conversations={conversations}
                activeConversation={activeConversation}
                error={error}
                onSelectConversation={handleSelectConversation}
                onNewConversation={() => setIsNewConversationOpen(true)}
                onDeleteConversation={handleDeleteConversation}
                onRetryConnection={loadConversations}
              />
            } />
            <Route path="/conversations/:conversationId" element={
              <ConversationsView
                conversations={conversations}
                activeConversation={activeConversation}
                error={error}
                onSelectConversation={handleSelectConversation}
                onNewConversation={() => setIsNewConversationOpen(true)}
                onDeleteConversation={handleDeleteConversation}
                onRetryConnection={loadConversations}
              />
            } />
            <Route path="/customers" element={
              <CustomersList
                conversations={conversations}
              />
            } />
            <Route path="/analytics" element={<AnalyticsDashboard conversations={conversations} />} />
            <Route path="/settings" element={<AISettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
        <NewConversationModal
          isOpen={isNewConversationOpen}
          onClose={() => setIsNewConversationOpen(false)}
          onSubmit={handleNewConversation}
        />
      </SignedIn>
    </BrowserRouter>
  );
}

export default App;
