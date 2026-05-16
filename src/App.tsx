import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  Settings, 
  LogOut, 
  Wallet,
  ArrowUpCircle,
  ArrowDownCircle,
  ScanLine
} from 'lucide-react';
import { auth } from './lib/firebase';
import Dashboard from './components/Dashboard';
import AddTransaction from './components/AddTransaction';
import TransactionHistory from './components/TransactionHistory';
import SettingsPage from './components/SettingsPage';
import { cn } from './lib/utils';

function Navigation() {
  const { pathname } = useLocation();
  const { logout } = useAuth();

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/add', icon: PlusCircle, label: 'Add' },
    { path: '/history', icon: History, label: 'History' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex justify-between items-center z-50 overflow-hidden">
      {navItems.map((item) => {
        const isActive = pathname === item.path;
        const Icon = item.icon;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors relative",
              isActive ? "text-blue-600" : "text-gray-400 hover:text-gray-600"
            )}
          >
            {isActive && (
              <motion.div
                layoutId="nav-active"
                className="absolute -top-3 w-8 h-1 bg-blue-600 rounded-full"
              />
            )}
            <Icon size={24} />
            <span className="text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  
  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-gray-500 text-sm font-medium mb-8">Synchronizing account...</p>
      <button 
        onClick={() => logout()}
        className="text-xs text-gray-400 hover:text-gray-600 font-bold uppercase tracking-widest mb-4"
      >
        Sign Out
      </button>
      <button 
        onClick={() => window.location.reload()}
        className="text-[10px] text-blue-400 hover:text-blue-600 font-medium uppercase tracking-widest border-b border-blue-200 pb-1 mb-4"
      >
        Retry Connection
      </button>
      <button 
        onClick={async () => {
          await logout();
          await import('./lib/firebase').then(m => m.clearCache());
        }}
        className="text-[10px] text-rose-400 hover:text-rose-600 font-medium uppercase tracking-widest border-b border-rose-200 pb-1"
      >
        Reset App Cache
      </button>
    </div>
  );
  
  if (!user) return <Navigate to="/login" />;
  
  return (
    <div className="min-h-screen bg-gray-50 pb-24 max-w-md mx-auto relative shadow-sm min-h-screen">
      <header className="px-6 py-6 bg-white sticky top-0 z-40 border-b border-gray-50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <Wallet size={18} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">FinTrack</h1>
        </div>
      </header>
      <main className="px-6 py-6">
        {children}
      </main>
      <Navigation />
    </div>
  );
}

function LoginPage() {
  const { login, user } = useAuth();
  if (user) return <Navigate to="/" />;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white max-w-md mx-auto">
      <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center text-white mb-8 shadow-xl shadow-blue-100 rotate-3">
        <Wallet size={40} />
      </div>
      <h1 className="text-4xl font-black text-gray-900 mb-2 tracking-tighter">Budget Better.</h1>
      <p className="text-gray-500 mb-12 text-center max-w-[280px] leading-relaxed">
        Track every cent, categorize with AI, and master your financial future.
      </p>
      
      <button
        onClick={login}
        className="w-full py-4 px-6 bg-gray-900 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-transform active:scale-95 shadow-lg"
      >
        <img src="https://www.google.com/favicon.ico" className="w-5 h-5 grayscale invert" alt="Google" />
        Continue with Google
      </button>
      
      <p className="mt-8 text-xs text-gray-400 font-medium tracking-wide flex items-center gap-2">
        <ScanLine size={12} /> SECURE CRYPTOGRAPHIC AUTH
      </p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/add" element={<PrivateRoute><AddTransaction /></PrivateRoute>} />
            <Route path="/history" element={<PrivateRoute><TransactionHistory /></PrivateRoute>} />
            <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
          </Routes>
        </AnimatePresence>
      </BrowserRouter>
    </AuthProvider>
  );
}
