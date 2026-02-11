
import React, { useState, useEffect } from 'react';
import { ViewMode, ChatSession, Message } from './types';
import Sidebar from './components/Sidebar';
import ChatView from './components/ChatView';
import VoiceView from './components/VoiceView';
import ImageGenerator from './components/ImageGenerator';
import SettingsView from './components/SettingsView';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.CHAT);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedSessions = localStorage.getItem('eon_sessions');
    if (savedSessions) {
      try {
        const parsed = JSON.parse(savedSessions);
        setSessions(parsed);
        if (parsed.length > 0) {
          setCurrentSessionId(parsed[0].id);
        }
      } catch (e) {
        console.error("Failed to load sessions", e);
      }
    }
  }, []);

  // Save to localStorage when sessions change
  useEffect(() => {
    localStorage.setItem('eon_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Conversation',
      messages: [],
      createdAt: Date.now()
    };
    setSessions([newSession, ...sessions]);
    setCurrentSessionId(newSession.id);
    setViewMode(ViewMode.CHAT);
  };

  const deleteSession = (id: string) => {
    const filtered = sessions.filter(s => s.id !== id);
    setSessions(filtered);
    if (currentSessionId === id) {
      setCurrentSessionId(filtered.length > 0 ? filtered[0].id : null);
    }
  };

  const currentSession = sessions.find(s => s.id === currentSessionId) || null;

  const updateSessionMessages = (sessionId: string, messages: Message[]) => {
    setSessions(prev => prev.map(s => {
      if (s.id === sessionId) {
        const title = messages[0]?.content.slice(0, 30) + (messages[0]?.content.length > 30 ? '...' : '') || s.title;
        return { ...s, messages, title };
      }
      return s;
    }));
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
      <Sidebar 
        currentView={viewMode}
        setView={setViewMode}
        sessions={sessions}
        currentSessionId={currentSessionId}
        setCurrentSessionId={setCurrentSessionId}
        onNewSession={createNewSession}
        onDeleteSession={deleteSession}
      />
      
      <main className="flex-1 relative flex flex-col h-full overflow-hidden">
        {viewMode === ViewMode.CHAT && (
          <ChatView 
            session={currentSession} 
            updateMessages={(msgs) => currentSessionId && updateSessionMessages(currentSessionId, msgs)}
            onStartSession={createNewSession}
          />
        )}
        {viewMode === ViewMode.VOICE && <VoiceView />}
        {viewMode === ViewMode.IMAGE && <ImageGenerator />}
        {viewMode === ViewMode.SETTINGS && <SettingsView />}
      </main>
    </div>
  );
};

export default App;
