import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { LanguageProvider } from "./i18n/LanguageContext";
import { useEffect } from "react";
import { registerServiceWorker, captureInstallPrompt } from "./utils/pwa";
import InstallPrompt from "./components/InstallPrompt";
import NotificationPrompt from "./components/NotificationPrompt";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import EarnCoins from "./pages/EarnCoins";
import Promote from "./pages/Promote";
import Leaderboard from "./pages/Leaderboard";
import Referrals from "./pages/Referrals";
import Profile from "./pages/Profile";
import AdminPanel from "./pages/AdminPanel";
import AuthCallback from "./pages/AuthCallback";
import ProtectedRoute from "./components/ProtectedRoute";

function AppRouter() {
  const location = useLocation();
  
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }
  
  return (
    <>
      <div className="noise-texture" />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/earn" element={<ProtectedRoute><EarnCoins /></ProtectedRoute>} />
        <Route path="/promote" element={<ProtectedRoute><Promote /></ProtectedRoute>} />
        <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
        <Route path="/referrals" element={<ProtectedRoute><Referrals /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
      </Routes>
    </>
  );
}

function App() {
  useEffect(() => {
    // Register service worker
    registerServiceWorker();
    
    // Capture install prompt
    captureInstallPrompt();
    
    // Log PWA status
    if (window.matchMedia('(display-mode: standalone)').matches) {
      console.log('Running as installed PWA');
    }
  }, []);

  return (
    <LanguageProvider>
      <div className="App">
        <BrowserRouter>
          <AppRouter />
          <InstallPrompt />
          <NotificationPrompt />
        </BrowserRouter>
        <Toaster />
      </div>
    </LanguageProvider>
  );
}

export default App;
