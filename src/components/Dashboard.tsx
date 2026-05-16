import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, Timestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Transaction } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { motion } from 'motion/react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowUpRight, ArrowDownRight, CreditCard, Wallet, Banknote } from 'lucide-react';
import { startOfMonth, endOfMonth } from 'date-fns';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'];

export default function Dashboard() {
  const { profile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState({ balance: 0, income: 0, expense: 0 });

  useEffect(() => {
    if (!profile) return;

    const start = startOfMonth(new Date());
    const end = endOfMonth(new Date());

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', profile.uid),
      orderBy('date', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      setTransactions(docs);

      let inc = 0;
      let exp = 0;
      docs.forEach(t => {
        if (t.type === 'income') inc += t.amount;
        if (t.type === 'expense') exp += t.amount;
      });
      setStats({ balance: inc - exp, income: inc, expense: exp });
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'transactions');
    });

    return unsubscribe;
  }, [profile]);

  const categoryStats = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
      return acc;
    }, {} as Record<string, number>);

  const categoryData = Object.keys(categoryStats).map(name => ({
    name,
    value: categoryStats[name]
  }));

  return (
    <div className="space-y-8 pb-8">
      {/* Hero Stats */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-900 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
          <Wallet size={120} />
        </div>
        <div className="relative z-10">
          <p className="text-gray-400 font-medium text-xs uppercase tracking-[0.2em] mb-2">Total Balance</p>
          <h2 className="text-4xl font-extrabold tracking-tighter mb-8">
            {formatCurrency(stats.balance, profile?.defaultCurrency)}
          </h2>
          <div className="flex gap-4">
            <div className="flex-1 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/5">
              <div className="flex items-center gap-2 text-emerald-400 mb-1">
                <ArrowUpRight size={16} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Income</span>
              </div>
              <p className="font-bold text-lg">{formatCurrency(stats.income, profile?.defaultCurrency)}</p>
            </div>
            <div className="flex-1 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/5">
              <div className="flex items-center gap-2 text-rose-400 mb-1">
                <ArrowDownRight size={16} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Spent</span>
              </div>
              <p className="font-bold text-lg">{formatCurrency(stats.expense, profile?.defaultCurrency)}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Chart */}
      {categoryData.length > 0 && (
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-sm font-bold text-gray-900 mb-6 uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-600 rounded-full" />
            Spending Breakdown
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontWeight: 600 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            {categoryData.map((item, i) => (
              <div key={item.name} className="flex items-center gap-2 overflow-hidden">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-xs text-gray-500 font-medium truncate">{item.name}</span>
                <span className="text-xs font-bold ml-auto">{formatCurrency(item.value, profile?.defaultCurrency)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent Transactions */}
      <section>
        <div className="flex items-center justify-between mb-4 px-2">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Recent Activity</h3>
        </div>
        <div className="space-y-3">
          {transactions.map((t, i) => (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              key={t.id}
              className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50 flex items-center gap-4 transition-transform active:scale-[0.98]"
            >
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                t.type === 'income' ? "bg-emerald-50 text-emerald-600" : 
                t.type === 'transfer' ? "bg-blue-50 text-blue-600" : "bg-rose-50 text-rose-600"
              )}>
                {t.paymentMethod === 'credit' ? <CreditCard size={20} /> : 
                 t.paymentMethod === 'cash' ? <Banknote size={20} /> : <Wallet size={20} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 truncate">{t.note}</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{t.category}</p>
              </div>
              <div className="text-right">
                <p className={cn(
                  "font-bold",
                  t.type === 'income' ? "text-emerald-600" : 
                  t.type === 'transfer' ? "text-blue-600" : "text-gray-900"
                )}>
                  {t.type === 'expense' ? '-' : t.type === 'income' ? '+' : ''}
                  {formatCurrency(t.amount, t.currency)}
                </p>
                <p className="text-[10px] text-gray-400 font-medium">
                  {t.paymentMethod}
                </p>
              </div>
            </motion.div>
          ))}
          {transactions.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <p className="text-sm font-medium">No transactions yet.</p>
              <p className="text-xs">Start by adding your first expense!</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
