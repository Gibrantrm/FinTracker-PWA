import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_CATEGORIES, CURRENCIES, TransactionType, PaymentMethod } from '../types';
import { motion } from 'motion/react';
import { Camera, X, Check, Loader2, DollarSign, Tag, Calendar, FileText, Magnet } from 'lucide-react';
import { parseReceiptImage } from '../services/aiService';
import { cn } from '../lib/utils';

export default function AddTransaction() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    amount: '',
    currency: profile?.defaultCurrency || 'USD',
    type: 'expense' as TransactionType,
    category: 'Food',
    paymentMethod: 'debit' as PaymentMethod,
    note: '',
    date: new Date().toISOString().split('T')[0],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !formData.amount) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'transactions'), {
        userId: profile.uid,
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        type: formData.type,
        category: formData.category,
        paymentMethod: formData.paymentMethod,
        note: formData.note || formData.category,
        date: Timestamp.fromDate(new Date(formData.date)),
        isAICategorized: !!aiAnalysis,
        createdAt: serverTimestamp(),
      });
      navigate('/');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const analysis = await parseReceiptImage(file);
      setAiAnalysis(analysis);
      setFormData(prev => ({
        ...prev,
        amount: analysis.amount?.toString() || prev.amount,
        category: analysis.category || prev.category,
        type: analysis.type || prev.type,
        note: analysis.merchant || prev.note,
        date: analysis.date || prev.date
      }));
    } catch (err) {
      console.error(err);
      alert('AI analysis failed. Please enter manually.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-black tracking-tighter">Add Money.</h2>
        <button 
          onClick={() => navigate('/')}
          className="p-2 bg-gray-100 rounded-full text-gray-500"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex gap-2">
        {(['expense', 'income', 'transfer'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setFormData({ ...formData, type: t })}
            className={cn(
              "flex-1 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all",
              formData.type === t 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-100" 
                : "bg-white text-gray-500 border border-gray-100"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {!aiAnalysis && (
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          className="w-full py-8 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group hover:border-blue-400 transition-colors bg-white/50"
        >
          {loading ? (
            <Loader2 className="animate-spin text-blue-600" size={32} />
          ) : (
            <>
              <Camera size={32} className="text-gray-300 group-hover:text-blue-500" />
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest group-hover:text-blue-600">Scan Receipt</p>
            </>
          )}
        </button>
      )}

      <input 
        type="file" 
        accept="image/*" 
        capture="environment"
        className="hidden" 
        ref={fileInputRef}
        onChange={handleFileChange}
      />

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Amount Input */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center gap-4 border-b border-gray-50 pb-4">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
              <DollarSign size={20} />
            </div>
            <div className="flex-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Amount</label>
              <div className="flex items-center gap-2">
                <select 
                  value={formData.currency}
                  onChange={(e) => setFormData({...formData, currency: e.target.value})}
                  className="text-lg font-bold bg-transparent outline-none border-none p-0 cursor-pointer"
                >
                  {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
                </select>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  className="text-4xl font-black w-full outline-none p-0 border-none tracking-tighter"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                <Tag size={10} /> Category
              </label>
              <select
                className="w-full bg-gray-50 rounded-xl py-3 px-4 text-sm font-bold appearance-none border-none outline-none"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {DEFAULT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                <Magnet size={10} /> Method
              </label>
              <select
                className="w-full bg-gray-50 rounded-xl py-3 px-4 text-sm font-bold appearance-none border-none outline-none"
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as PaymentMethod })}
              >
                {(['debit', 'credit', 'cash'] as const).map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-1 pt-2">
             <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
              <Calendar size={10} /> Date
            </label>
            <input
              type="date"
              className="w-full bg-gray-50 rounded-xl py-3 px-4 text-sm font-bold outline-none border-none"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>

          <div className="space-y-1 pt-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
              <FileText size={10} /> Note
            </label>
            <input
              type="text"
              placeholder="What was this for?"
              className="w-full bg-gray-50 rounded-xl py-3 px-4 text-sm font-medium outline-none border-none"
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
            />
          </div>
        </div>

        <button
          disabled={loading}
          className="w-full py-5 bg-gray-900 text-white rounded-[2rem] font-black text-lg tracking-tight active:scale-95 transition-transform disabled:opacity-50 mt-4 shadow-xl shadow-gray-200"
        >
          {loading ? 'Processing...' : 'Save Transaction'}
        </button>
      </form>
    </div>
  );
}
