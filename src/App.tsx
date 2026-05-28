import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, Compass, Users, User, Shield, RefreshCw, LogOut, 
  HelpCircle, Sparkles, Bell, ArrowRight, ShieldCheck 
} from 'lucide-react';
import { User as UserType, DashboardData } from './types';
import Auth from './components/Auth';
import NotificationBanner from './components/NotificationBanner';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import Referrals from './components/Referrals';
import Profile from './components/Profile';
import AdminPanel from './components/AdminPanel';

export default function App() {
  // Authentication Session
  const [token, setToken] = useState<string | null>(localStorage.getItem('gi_session_token'));
  const [currentUser, setCurrentUser] = useState<{ id: string; fullName: string; phone: string; role: 'user' | 'admin'; balance: number } | null>(null);
  
  // Dashboard overall retrieved states
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  // Active Bottom Navigation Tab Switcher
  const [activeTab, setActiveTab] = useState<'home' | 'products' | 'referrals' | 'profile'>('home');

  // Trigger reloading and backend polling sync
  const loadDashboardData = async (sessionToken: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/dashboard', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${sessionToken}`
        }
      });

      if (!response.ok) {
        // Session expired or invalid
        handleLogout();
        throw new Error("La session a expiré. Veuillez vous reconnecter.");
      }

      const backendData: DashboardData = await response.json();
      setData(backendData);
      
      // Update logged user info
      setCurrentUser({
        id: backendData.user.id,
        fullName: backendData.user.fullName,
        phone: backendData.user.phone,
        role: backendData.user.role,
        balance: backendData.user.balance
      });

    } catch (err) {
      console.error("Failed loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Check login states on mount
  useEffect(() => {
    const sessionToken = localStorage.getItem('gi_session_token');
    if (sessionToken) {
      setToken(sessionToken);
      loadDashboardData(sessionToken).then(() => {
        setAuthChecking(false);
      });
    } else {
      setAuthChecking(false);
    }
  }, []);

  const handleAuthSuccess = (newToken: string, user: { id: string; fullName: string; phone: string; role: 'user' | 'admin'; balance: number }) => {
    setToken(newToken);
    setCurrentUser(user);
    loadDashboardData(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('gi_session_token');
    localStorage.removeItem('gi_user_fullName');
    localStorage.removeItem('gi_user_phone');
    localStorage.removeItem('gi_user_role');
    setToken(null);
    setCurrentUser(null);
    setData(null);
    setActiveTab('home');
  };

  const handleTriggerStateRefresh = () => {
    if (token) {
      loadDashboardData(token);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] bg-cyber-gradient flex flex-col justify-center items-center text-white font-mono text-xs space-y-3" id="app-loading-gate">
        <RefreshCw className="h-6 w-6 animate-spin text-blue-500" />
        <p className="tracking-widest uppercase">Global Invest Security Gate...</p>
      </div>
    );
  }

  // Not logged in -> Show Auth Center Page
  if (!token || !data) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0c] bg-cyber-gradient flex flex-col relative overflow-hidden" id="app-viewport">
      {/* Background Accent Lights */}
      <div className="absolute -bottom-48 -left-48 w-96 h-96 bg-blue-600/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute -top-48 right-0 w-96 h-96 bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none"></div>
      
      {/* Dynamic Upper Notification Ticker Banner */}
      <NotificationBanner notifications={data.notifications} />

      {/* Primary Global App Header */}
      <header className="sticky top-0 z-40 bg-[#0d0d12]/80 backdrop-blur-md border-b border-white/5 py-3 px-4 sm:px-6 flex items-center justify-between" id="app-global-header">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="font-bold text-white text-base italic">GI</span>
          </div>
          <div>
            <h1 className="font-display font-bold text-sm text-white tracking-widest uppercase">
              GLOBAL <span className="text-blue-500 text-glow-blue font-extrabold">INVEST</span>
            </h1>
            <span className="text-[9px] text-emerald-400 font-mono flex items-center uppercase tracking-wide">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping mr-1"></span>
              Serveur Optimal
            </span>
          </div>
        </div>

        {/* Dynamic header stats widget */}
        <div className="flex items-center space-x-3 text-xs font-mono" id="app-header-auth-badge">
          {loading && <RefreshCw className="h-3.5 w-3.5 text-blue-400 animate-spin" />}
          
          <div className="hidden sm:block text-right">
            <p className="text-[10px] text-slate-400 font-bold">{currentUser?.fullName}</p>
            <p className="text-[9px] text-gray-500">{currentUser?.phone}</p>
          </div>

          <button 
            id="btn-trigger-refresh-all"
            onClick={handleTriggerStateRefresh} 
            title="Actualiser les informations de mon compte"
            className="p-1.5 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-all cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Tab View Viewport Router */}
      <main className="flex-1 max-w-lg md:max-w-4xl mx-auto w-full px-4 pt-6 pb-24" id="app-main-view">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="h-full"
          >
            {activeTab === 'home' && (
              <Dashboard 
                user={data.user} 
                investments={data.investments} 
                transactions={data.transactions} 
                products={data.products}
                onTriggerRefresh={handleTriggerStateRefresh}
              />
            )}

            {activeTab === 'products' && (
              <Products 
                products={data.products} 
                user={data.user} 
                onTriggerRefresh={handleTriggerStateRefresh}
              />
            )}

            {activeTab === 'referrals' && (
              <Referrals 
                user={data.user} 
                referrals={data.referrals} 
                transactions={data.transactions}
              />
            )}

            {activeTab === 'profile' && (
              <Profile 
                user={data.user} 
                transactions={data.transactions}
                onTriggerRefresh={handleTriggerStateRefresh}
                onLogout={handleLogout}
                onAdminUnlock={() => {}}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Floating Banking Style Navigation Tab Bar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto" id="app-bottom-navbar">
        <div className="bg-[#0d0d12]/90 border border-white/10 px-3 py-2 rounded-2xl flex justify-between items-center shadow-2xl backdrop-blur-md">
          
          <button
            id="nav-tab-home"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center flex-1 py-1 text-center transition-colors cursor-pointer select-none ${
              activeTab === 'home' ? 'text-blue-500 font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Home className="h-5 w-5 mb-0.5 mx-auto" strokeWidth={activeTab === 'home' ? 2.5 : 2} />
            <span className="text-[10px] tracking-tight">Accueil</span>
          </button>

          <button
            id="nav-tab-products"
            onClick={() => setActiveTab('products')}
            className={`flex flex-col items-center flex-1 py-1 text-center transition-colors cursor-pointer select-none ${
              activeTab === 'products' ? 'text-blue-500 font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Compass className="h-5 w-5 mb-0.5 mx-auto" strokeWidth={activeTab === 'products' ? 2.5 : 2} />
            <span className="text-[10px] tracking-tight">Produits</span>
          </button>

          <button
            id="nav-tab-referrals"
            onClick={() => setActiveTab('referrals')}
            className={`flex flex-col items-center flex-1 py-1 text-center transition-colors cursor-pointer select-none ${
              activeTab === 'referrals' ? 'text-blue-500 font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Users className="h-5 w-5 mb-0.5 mx-auto" strokeWidth={activeTab === 'referrals' ? 2.5 : 2} />
            <span className="text-[10px] tracking-tight">Équipe</span>
          </button>

          <button
            id="nav-tab-profile"
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center flex-1 py-1 text-center transition-colors cursor-pointer select-none ${
              activeTab === 'profile' ? 'text-blue-500 font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            <User className="h-5 w-5 mb-0.5 mx-auto" strokeWidth={activeTab === 'profile' ? 2.5 : 2} />
            <span className="text-[10px] tracking-tight">Profil</span>
          </button>

        </div>
      </nav>

    </div>
  );
}
