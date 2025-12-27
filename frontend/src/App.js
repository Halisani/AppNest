import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { ThemeProvider } from "./context/ThemeContext";
import { CreditsProvider } from "./context/CreditsContext";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import AppBuilder from "./pages/AppBuilder";
import Templates from "./pages/Templates";
import Community from "./pages/Community";
import ImageGenerator from "./pages/ImageGenerator";
import VideoGenerator from "./pages/VideoGenerator";
import AIAssistant from "./pages/AIAssistant";
import Profile from "./pages/Profile";
import SharedProject from "./pages/SharedProject";
import "./App.css";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
const AuthCallback = () => {
  const navigate = useNavigate();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const hash = window.location.hash;
    const sessionIdMatch = hash.match(/session_id=([^&]+)/);
    
    if (sessionIdMatch) {
      const sessionId = sessionIdMatch[1];
      
      fetch(`${API}/auth/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ session_id: sessionId })
      })
        .then(res => res.json())
        .then(user => {
          window.history.replaceState(null, "", window.location.pathname);
          navigate("/dashboard", { state: { user } });
        })
        .catch(err => {
          console.error("Auth error:", err);
          navigate("/");
        });
    } else {
      navigate("/");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-purple border-t-transparent mx-auto mb-4"></div>
        <p className="text-ink font-outfit">Signing you in...</p>
      </div>
    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.user) {
      setUser(location.state.user);
      setIsAuthenticated(true);
      return;
    }

    const checkAuth = async () => {
      try {
        const response = await fetch(`${API}/auth/me`, {
          credentials: "include"
        });
        if (!response.ok) throw new Error("Not authenticated");
        const userData = await response.json();
        setUser(userData);
        setIsAuthenticated(true);
      } catch {
        setIsAuthenticated(false);
        navigate("/");
      }
    };
    
    checkAuth();
  }, [navigate, location.state]);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-purple border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return children({ user });
};

function AppRouter() {
  const location = useLocation();
  
  // Check for session_id in URL fragment before rendering routes
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          {({ user }) => <Dashboard user={user} />}
        </ProtectedRoute>
      } />
      <Route path="/builder/:projectId?" element={
        <ProtectedRoute>
          {({ user }) => <AppBuilder user={user} />}
        </ProtectedRoute>
      } />
      <Route path="/templates" element={
        <ProtectedRoute>
          {({ user }) => <Templates user={user} />}
        </ProtectedRoute>
      } />
      <Route path="/community" element={
        <ProtectedRoute>
          {({ user }) => <Community user={user} />}
        </ProtectedRoute>
      } />
      <Route path="/image-generator" element={
        <ProtectedRoute>
          {({ user }) => <ImageGenerator user={user} />}
        </ProtectedRoute>
      } />
      <Route path="/video-generator" element={
        <ProtectedRoute>
          {({ user }) => <VideoGenerator user={user} />}
        </ProtectedRoute>
      } />
      <Route path="/ai-assistant" element={
        <ProtectedRoute>
          {({ user }) => <AIAssistant user={user} />}
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          {({ user }) => <Profile user={user} />}
        </ProtectedRoute>
      } />
      <Route path="/shared/:shareLink" element={<SharedProject />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <CreditsProvider>
        <div className="App">
          <Toaster position="top-right" />
          <BrowserRouter>
            <AppRouter />
          </BrowserRouter>
        </div>
      </CreditsProvider>
    </ThemeProvider>
  );
}

export default App;
