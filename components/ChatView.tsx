
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { ChatSession, Message } from '../types';

interface ChatViewProps {
  session: ChatSession | null;
  updateMessages: (messages: Message[]) => void;
  onStartSession: () => void;
}

const ChatView: React.FC<ChatViewProps> = ({ session, updateMessages, onStartSession }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [session?.messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');
    setIsLoading(true);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userText,
      timestamp: Date.now(),
    };

    const currentMessages = session ? [...session.messages, userMessage] : [userMessage];
    
    // If no session, the app should have handled it, but just in case:
    if (!session) {
      onStartSession();
      // Wait for session to be created by parent if needed, but we'll assume App handles lifecycle.
      return;
    }

    updateMessages(currentMessages);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Use Search Grounding for up-to-date info
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: currentMessages.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        })),
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      const responseText = response.text || "I couldn't generate a response.";
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const urls = groundingChunks
        .filter(c => c.web)
        .map(c => ({ uri: c.web!.uri, title: c.web!.title }));

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText,
        timestamp: Date.now(),
        groundingUrls: urls.length > 0 ? urls : undefined
      };

      updateMessages([...currentMessages, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I encountered an error while processing your request. Please try again.",
        timestamp: Date.now()
      };
      updateMessages([...currentMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center text-4xl shadow-2xl animate-pulse">
          💠
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Welcome to Eon</h2>
          <p className="text-gray-400 max-w-md">Your local-first, private AI companion. Start a conversation to begin.</p>
        </div>
        <button 
          onClick={onStartSession}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-semibold transition-all shadow-lg hover:shadow-blue-500/20 active:scale-95"
        >
          New Conversation
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-950">
      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth"
      >
        <div className="max-w-4xl mx-auto w-full space-y-8">
          {session.messages.length === 0 && (
            <div className="text-center py-20 text-gray-500">
              <p>Type anything to start your private chat session.</p>
              <div className="flex flex-wrap justify-center gap-2 mt-6">
                {['Plan a local weekend trip', 'Explain quantum physics', 'Write a private journal entry'].map(p => (
                  <button 
                    key={p} 
                    onClick={() => setInput(p)}
                    className="px-4 py-2 bg-gray-900 border border-gray-800 rounded-full text-xs hover:border-gray-600 transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {session.messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
                m.role === 'user' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-900 text-gray-200 border border-gray-800'
              }`}>
                <div className="whitespace-pre-wrap leading-relaxed">
                  {m.content}
                </div>
                {m.groundingUrls && m.groundingUrls.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-800">
                    <p className="text-xs text-gray-500 mb-2 font-semibold">Sources:</p>
                    <div className="flex flex-wrap gap-2">
                      {m.groundingUrls.map((url, i) => (
                        <a 
                          key={i} 
                          href={url.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[10px] bg-gray-800 px-2 py-1 rounded hover:bg-gray-700 text-blue-400 truncate max-w-[150px]"
                        >
                          {url.title || url.uri}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="p-4 bg-gray-950/80 backdrop-blur-lg border-t border-gray-800">
        <div className="max-w-4xl mx-auto relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type your secure message..."
            rows={1}
            className="w-full bg-gray-900 border border-gray-800 rounded-2xl py-4 pl-6 pr-14 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none overflow-hidden min-h-[56px] transition-all"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-2 w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-600 transition-all active:scale-95"
          >
            <span className="text-xl">➔</span>
          </button>
        </div>
        <p className="text-center text-[10px] text-gray-600 mt-2">
          Your data is stored locally in this browser only.
        </p>
      </div>
    </div>
  );
};

export default ChatView;
