import { useState } from "react";
import { LogOut, Save, RefreshCw } from "lucide-react";
import { storeDelete } from "../lib/api";

export default function Settings() {
  const [username, setUsername] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);

  const handleLogout = async () => {
    await storeDelete("session");
    window.location.href = "/login";
  };

  const handleSync = async () => {
    setIsSyncing(true);
    // Mock sync
    setTimeout(() => {
      setIsSyncing(false);
    }, 1500);
  };

  return (
    <div className="max-w-2xl mx-auto p-8 space-y-12">
      <div>
        <h1 className="text-3xl font-bold font-mono tracking-tight text-zinc-50 mb-2">Settings</h1>
        <p className="text-zinc-400 text-sm">Manage your preferences and integrations.</p>
      </div>

      <div className="space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold font-mono text-zinc-100 mb-4">LeetCode Integration</h2>
          <p className="text-sm text-zinc-400 mb-6">Sync your solved problems and submissions directly from LeetCode to build your spaced-repetition deck.</p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-zinc-500 uppercase tracking-wider mb-2">LeetCode Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. neetcode"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 font-mono"
              />
            </div>
            
            <div className="flex gap-4">
              <button 
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm"
              >
                <Save className="h-4 w-4" /> Save Username
              </button>
              
              <button 
                onClick={handleSync}
                disabled={isSyncing || !username}
                className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 disabled:hover:bg-zinc-800 text-zinc-100 border border-zinc-700 rounded-lg font-medium transition-colors text-sm"
              >
                <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} /> 
                {isSyncing ? "Syncing..." : "Sync Now"}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold font-mono text-zinc-100 mb-4 text-red-400">Account Actions</h2>
          <div className="pt-4 border-t border-zinc-800">
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg font-medium transition-colors text-sm"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
