import { useState } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Button } from "../components/ui/button";
import { LogIn } from "lucide-react";

// Assuming Supabase or your custom Auth backend uses this format
const AUTH_URL = import.meta.env.VITE_AUTH_URL || "http://localhost:8000/auth/login";

export default function Login() {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      // Open the system browser for Google OAuth consent
      await openUrl(AUTH_URL);
      
      // The redirect flow should deep-link back into the Tauri app
      // e.g. recall://auth?token=... which is handled in App.tsx
    } catch (e) {
      console.error("Failed to open auth URL", e);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-zinc-50 p-4">
      <div className="w-full max-w-sm space-y-8 text-center">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tighter font-mono">Recall</h1>
          <p className="text-zinc-400 font-mono text-sm">
            DSA Spaced-Repetition Trainer
          </p>
        </div>
        
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 shadow-2xl">
          <Button 
            className="w-full h-12 bg-zinc-50 text-zinc-950 hover:bg-zinc-200 font-medium text-base rounded-lg transition-colors"
            onClick={handleLogin}
            disabled={loading}
          >
            <LogIn className="mr-2 h-5 w-5" />
            {loading ? "Waiting for browser..." : "Continue with Google"}
          </Button>
        </div>
      </div>
    </div>
  );
}
