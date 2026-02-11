
import React from 'react';
import { ViewMode, ChatSession } from '../types';

interface SidebarProps {
  currentView: ViewMode;
  setView: (v: ViewMode) => void;
  sessions: ChatSession[];
  currentSessionId: string | null;
  setCurrentSessionId: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  setView,
  sessions,
  currentSessionId,
  setCurrentSessionId,
  onNewSession,
  onDeleteSession
}) => {
  return (
    <div className="w-64 md:w-72 bg-gray-900 border-r border-gray-800 flex flex-col h-full z-20 transition-all duration-300">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500"></div>
          Eon
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 space-y-2">
        <div className="space-y-1 py-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2">Primary</p>
          <button 
            onClick={() => setView(ViewMode.CHAT)}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center gap-3 ${currentView === ViewMode.CHAT ? 'bg-gray-800 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
          >
            <span className="text-xl">💬</span>
            <span className="font-medium">Vault Chat</span>
          </button>
          <button 
            onClick={() => setView(ViewMode.VOICE)}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center gap-3 ${currentView === ViewMode.VOICE ? 'bg-gray-800 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
          >
            <span className="text-xl">🎙️</span>
            <span className="font-medium">Aura Voice</span>
          </button>
          <button 
            onClick={() => setView(ViewMode.IMAGE)}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center gap-3 ${currentView === ViewMode.IMAGE ? 'bg-gray-800 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
          >
            <span className="text-xl">🎨</span>
            <span className="font-medium">Visionary Lab</span>
          </button>
        </div>

        <div className="pt-6 border-t border-gray-800">
          <div className="flex items-center justify-between mb-2 px-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">History</p>
            <button onClick={onNewSession} className="text-blue-400 hover:text-blue-300 transition-colors">
              <span className="text-lg">＋</span>
            </button>
          </div>
          <div className="space-y-1">
            {sessions.map(s => (
              <div key={s.id} className="group relative">
                <button
                  onClick={() => {
                    setCurrentSessionId(s.id);
                    setView(ViewMode.CHAT);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-all text-sm truncate pr-8 ${currentSessionId === s.id ? 'bg-gray-800 text-blue-400 font-medium' : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'}`}
                >
                  {s.title}
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDeleteSession(s.id); }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button 
          onClick={() => setView(ViewMode.SETTINGS)}
          className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center gap-3 ${currentView === ViewMode.SETTINGS ? 'bg-gray-800 text-white' : 'text-gray-400 hover:bg-gray-800'}`}
        >
          <span>⚙️</span>
          <span className="text-sm">Settings & Privacy</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
