import { useEffect, useState } from "react";
import { HashRouter as Router, Routes, Route, Navigate, NavLink } from "react-router-dom";
import { onOpenUrl } from "@tauri-apps/plugin-deep-link";
import { LayoutDashboard, GitBranch, ListTodo, Settings as SettingsIcon } from "lucide-react";
import { storeGet, storeSet } from "./lib/api";
import Login from "./screens/Login";
import LearningPath from "./screens/LearningPath";
import ProblemList from "./screens/ProblemList";
import ProblemDetail from "./screens/ProblemDetail";
import ReviewDashboard from "./screens/ReviewDashboard";
import Settings from "./screens/Settings";

function NavigationBar() {
  const navItems = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/path", label: "Curriculum", icon: GitBranch },
    { to: "/problems", label: "Problems", icon: ListTodo },
    { to: "/settings", label: "Settings", icon: SettingsIcon },
  ];

  return (
    <header className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur border-b border-zinc-800">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-mono font-bold text-lg text-zinc-100 tracking-wider">Recall</span>
          <nav className="flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                    isActive
                      ? "bg-zinc-800 text-zinc-100 font-semibold"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    // Check initial auth state safely
    const checkAuth = async () => {
      try {
        const session = await storeGet<{ access_token: string }>("session");
        setIsAuthenticated(!!session?.access_token);
      } catch (e) {
        console.warn("Auth check failed, defaulting to unauthenticated", e);
        setIsAuthenticated(false);
      }
    };
    checkAuth();

    // Listen for deep links (OAuth callback)
    let unlistenFn: (() => void) | null = null;
    try {
      onOpenUrl(async (urls) => {
        const url = urls[0];
        if (url && url.includes("recall://auth")) {
          try {
            const urlObj = new URL(url);
            const token = urlObj.searchParams.get("token");
            if (token) {
              await storeSet("session", { access_token: token });
              setIsAuthenticated(true);
            }
          } catch (e) {
            console.error("Failed to parse deep link URL", e);
          }
        }
      }).then((fn) => { unlistenFn = fn; }).catch(console.warn);
    } catch (e) {
      console.warn("Deep link listener unavailable", e);
    }

    return () => {
      if (unlistenFn) unlistenFn();
    };
  }, []);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-zinc-400 font-mono text-sm space-y-3">
        <div className="w-6 h-6 border-2 border-zinc-700 border-t-zinc-200 rounded-full animate-spin" />
        <span>Initializing Recall...</span>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans antialiased flex flex-col">
        {isAuthenticated && <NavigationBar />}
        <main className="flex-1">
          <Routes>
            <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />} />
            
            {/* Protected Routes */}
            <Route path="/" element={isAuthenticated ? <ReviewDashboard /> : <Navigate to="/login" replace />} />
            <Route path="/path" element={isAuthenticated ? <LearningPath /> : <Navigate to="/login" replace />} />
            <Route path="/problems" element={isAuthenticated ? <ProblemList /> : <Navigate to="/login" replace />} />
            <Route path="/problems/:id" element={isAuthenticated ? <ProblemDetail /> : <Navigate to="/login" replace />} />
            <Route path="/settings" element={isAuthenticated ? <Settings /> : <Navigate to="/login" replace />} />
            
            {/* Fallback Catch-all Route */}
            <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
