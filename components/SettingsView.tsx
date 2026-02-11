
import React from 'react';

const SettingsView: React.FC = () => {
  const clearHistory = () => {
    if (confirm("Are you sure you want to delete all local history? This cannot be undone.")) {
      localStorage.removeItem('eon_sessions');
      window.location.reload();
    }
  };

  const exportData = () => {
    const data = localStorage.getItem('eon_sessions');
    if (!data) return;
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eon-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-950">
      <div className="max-w-3xl mx-auto space-y-12">
        <div className="border-b border-gray-800 pb-6">
          <h2 className="text-3xl font-bold mb-2">Settings & Privacy</h2>
          <p className="text-gray-400">Manage your local data and application preferences.</p>
        </div>

        <section className="space-y-6">
          <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              🛡️ Privacy First
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Eon is designed as a standalone interface. All chat logs, image prompts, and session data are stored directly in your browser's <code className="bg-gray-800 px-1 rounded text-blue-400">localStorage</code>. We never send your private metadata to our servers. Only direct prompts are processed by the Gemini API via secure HTTPS.
            </p>
          </div>

          <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 space-y-6">
            <h3 className="text-xl font-semibold">Data Management</h3>
            
            <div className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-950 rounded-xl border border-gray-800 gap-4">
              <div>
                <h4 className="font-medium">Export History</h4>
                <p className="text-xs text-gray-500">Download all conversations as a JSON file.</p>
              </div>
              <button 
                onClick={exportData}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors text-sm font-medium"
              >
                Export JSON
              </button>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-950 rounded-xl border border-red-900/20 gap-4">
              <div>
                <h4 className="font-medium text-red-400">Purge Data</h4>
                <p className="text-xs text-gray-500">Irreversibly delete all local storage data.</p>
              </div>
              <button 
                onClick={clearHistory}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors text-sm font-medium"
              >
                Clear Everything
              </button>
            </div>
          </div>

          <div className="bg-blue-600/10 p-6 rounded-2xl border border-blue-500/20 space-y-2">
            <h3 className="text-lg font-semibold text-blue-400">Technical Information</h3>
            <ul className="text-xs text-gray-500 space-y-1 list-disc pl-4">
              <li>Engine: Gemini 3 Flash / 2.5 Flash</li>
              <li>Real-time: WebSockets (Live API)</li>
              <li>Storage: Persistent Browser LocalStorage</li>
              <li>Grounding: Google Search Enabled</li>
            </ul>
          </div>
        </section>

        <footer className="text-center pt-20 text-gray-700 text-sm">
          TT TECH Private Assistant &copy; 2024
        </footer>
      </div>
    </div>
  );
};

export default SettingsView;
