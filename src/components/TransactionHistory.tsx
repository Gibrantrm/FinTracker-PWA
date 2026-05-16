import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Transaction, DEFAULT_CATEGORIES } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { motion } from 'motion/react';
import { Filter, Search, Calendar, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

export default function TransactionHistory() {
  const { profile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  useEffect(() => {
    if (!profile) return;

    let q = query(
      collection(db, 'transactions'),
      where('userId', '==', profile.uid),
      orderBy('date', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      
      if (filterType !== 'all') {
        docs = docs.filter(t => t.type === filterType);
      }
      if (filterCategory !== 'all') {
        docs = docs.filter(t => t.category === filterCategory);
      }
      
      setTransactions(docs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'transactions');
    });

    return unsubscribe;
  }, [profile, filterType, filterCategory]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black tracking-tighter mb-4">History.</h2>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
        <select 
          className="bg-white border border-gray-100 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-widest outline-none"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">All Types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
          <option value="transfer">Transfers</option>
        </select>

        <select 
          className="bg-white border border-gray-100 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-widest outline-none"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {DEFAULT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="space-y-4">
        {transactions.map((t, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            key={t.id}
            className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50 flex items-center gap-4"
          >
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-900 truncate">{t.note}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{t.category}</span>
                <span className="w-1 h-1 bg-gray-200 rounded-full" />
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  {t.date?.toDate ? format(t.date.toDate(), 'MMM dd, yyyy') : 'Recently'}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className={cn(
                "font-bold text-lg tracking-tight",
                t.type === 'income' ? "text-emerald-600" : 
                t.type === 'transfer' ? "text-blue-600" : "text-gray-900"
              )}>
                {t.type === 'expense' ? '-' : t.type === 'income' ? '+' : ''}
                {formatCurrency(t.amount, t.currency)}
              </p>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{t.paymentMethod}</p>
            </div>
            <ChevronRight size={16} className="text-gray-300" />
          </motion.div>
        ))}

        {transactions.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
             <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
              <Search size={24} />
            </div>
            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">No matching records</p>
          </div>
        )}
      </div>
    </div>
  );
}
