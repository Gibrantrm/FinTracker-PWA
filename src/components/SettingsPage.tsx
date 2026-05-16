import React from 'react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType, clearCache } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { CURRENCIES } from '../types';
import { LogOut, User, Globe, Wallet, ChevronRight, ShieldCheck, RefreshCcw } from 'lucide-react';
import { motion } from 'motion/react';

export default function SettingsPage() {
  const { profile, logout } = useAuth();

  const handleReset = async () => {
    if (confirm("This will clear your local app cache and sign you out. Continue?")) {
      await logout();
      await clearCache();
    }
  };

  const handleCurrencyChange = async (currency: string) => {
    if (!profile) return;
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        defaultCurrency: currency
      });
      window.location.reload(); // Refresh to update all formatting
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${profile.uid}`);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black tracking-tighter mb-4">Settings.</h2>

      {/* User Profile */}
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 border-4 border-gray-50">
          <img 
            src={profile?.photoURL || `https://ui-avatars.com/api/?name=${profile?.displayName}`} 
            alt="Profile" 
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <h3 className="font-bold text-lg text-gray-900">{profile?.displayName}</h3>
          <p className="text-xs font-medium text-gray-400">{profile?.email}</p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[.2em] ml-2 mb-2">Preferences</p>
        
        <div className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-gray-100 divide-y divide-gray-50">
          <div className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <Globe size={20} />
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm">Default Currency</p>
              <p className="text-[10px] text-gray-400 font-medium">Applied to new transactions</p>
            </div>
            <select 
              value={profile?.defaultCurrency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="bg-gray-50 rounded-lg px-3 py-1 text-xs font-bold outline-none border-none cursor-pointer"
            >
              {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
            </select>
          </div>

          <div className="p-5 flex items-center gap-4 group cursor-pointer hover:bg-gray-50 transition-colors">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
              <Wallet size={20} />
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm">Manage Categories</p>
              <p className="text-[10px] text-gray-400 font-medium">Edit or add custom tags</p>
            </div>
            <ChevronRight size={16} className="text-gray-300" />
          </div>

          <div className="p-5 flex items-center gap-4 group cursor-pointer hover:bg-gray-50 transition-colors">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm">Privacy & Security</p>
              <p className="text-[10px] text-gray-400 font-medium">Data export and deletion</p>
            </div>
            <ChevronRight size={16} className="text-gray-300" />
          </div>
          <div onClick={handleReset} className="p-5 flex items-center gap-4 group cursor-pointer hover:bg-rose-50 transition-colors">
            <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center">
              <RefreshCcw size={20} />
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm text-rose-600">Reset App Cache</p>
              <p className="text-[10px] text-rose-400 font-medium">Clears local storage and signs out</p>
            </div>
            <ChevronRight size={16} className="text-rose-300" />
          </div>
        </div>
      </div>

      <div className="pt-4">
        <button
          onClick={logout}
          className="w-full py-5 bg-gray-50 text-gray-600 rounded-[2rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors"
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </div>

      <div className="text-center pt-8">
        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[.4em]">FinTrack v1.0.0</p>
      </div>
    </div>
  );
}
