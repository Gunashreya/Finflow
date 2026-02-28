import { useState, useEffect, useMemo } from 'react';
import { Plus, Settings2, Wallet, TrendingUp, TrendingDown, AlertTriangle, Sparkles, ChevronDown, Calendar as CalendarIcon, LayoutDashboard, PieChart as ChartIcon, Target, History } from 'lucide-react';
import { Transaction, FinanceState, Budget } from './types';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { AIAdvisor } from './components/AIAdvisor';
import { Settings } from './components/Settings';
import { Charts } from './components/Charts';
import { BudgetManager } from './components/BudgetManager';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { format, isSameMonth, parseISO, startOfMonth, isWithinInterval, startOfDay, endOfDay } from 'date-fns';

const STORAGE_KEY = 'finflow_data_v2';

type FilterType = 'all' | 'current' | 'specific' | 'range';
type TabType = 'dashboard' | 'analytics' | 'budgets' | 'history';

export default function App() {
  const [state, setState] = useState<FinanceState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    return {
      transactions: [],
      balance: 0,
      lowBalanceThreshold: 500,
      budgets: [],
    };
  });

  const [isAdding, setIsAdding] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [filter, setFilter] = useState<FilterType>('current');
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addTransaction = (newT: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newT,
      id: Math.random().toString(36).substring(2, 9),
    };

    setState(prev => ({
      ...prev,
      transactions: [transaction, ...prev.transactions],
      balance: prev.balance + (transaction.type === 'income' ? transaction.amount : -transaction.amount),
    }));
  };

  const deleteTransaction = (id: string) => {
    const transaction = state.transactions.find(t => t.id === id);
    if (!transaction) return;

    setState(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== id),
      balance: prev.balance - (transaction.type === 'income' ? transaction.amount : -transaction.amount),
    }));
  };

  const updateThreshold = (val: number) => {
    setState(prev => ({ ...prev, lowBalanceThreshold: val }));
  };

  const updateBudgets = (budgets: Budget[]) => {
    setState(prev => ({ ...prev, budgets }));
  };

  const filteredTransactions = useMemo(() => {
    if (filter === 'all') return state.transactions;
    if (filter === 'current') {
      const now = new Date();
      return state.transactions.filter(t => isSameMonth(parseISO(t.date), now));
    }
    if (filter === 'range' && dateRange.start && dateRange.end) {
      const start = startOfDay(parseISO(dateRange.start));
      const end = endOfDay(parseISO(dateRange.end));
      return state.transactions.filter(t => isWithinInterval(parseISO(t.date), { start, end }));
    }
    return state.transactions.filter(t => isSameMonth(parseISO(t.date), selectedMonth));
  }, [state.transactions, filter, selectedMonth, dateRange]);

  const stats = useMemo(() => {
    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    return { income, expenses };
  }, [filteredTransactions]);

  const months = useMemo(() => {
    const uniqueMonths = new Set<string>();
    const nowStr = startOfMonth(new Date()).toISOString();
    
    state.transactions.forEach(t => {
      const monthStr = startOfMonth(parseISO(t.date)).toISOString();
      if (monthStr !== nowStr) {
        uniqueMonths.add(monthStr);
      }
    });
    return Array.from(uniqueMonths).map(dateStr => parseISO(dateStr)).sort((a, b) => b.getTime() - a.getTime());
  }, [state.transactions]);

  const isLowBalance = state.balance < state.lowBalanceThreshold;

  return (
    <div className="min-h-screen bg-lavender-50 pb-24 relative overflow-hidden">
      {/* Decorative Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-lavender-300/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-lavender-400/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="max-w-6xl mx-auto px-6 pt-12 pb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-lavender-600 rounded-2xl flex items-center justify-center shadow-lg shadow-lavender-200">
            <Wallet className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">FinFlow</h1>
            <p className="text-[10px] font-bold text-lavender-400 uppercase tracking-widest">Personal Finance</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center bg-white/50 backdrop-blur-md rounded-2xl p-1 shadow-sm border border-lavender-100">
            <button
              onClick={() => setFilter('current')}
              className={cn(
                "px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all",
                filter === 'current' ? "bg-lavender-600 text-white shadow-lg shadow-lavender-200" : "text-gray-400 hover:bg-lavender-50"
              )}
            >
              Month
            </button>
            <button
              onClick={() => setFilter('all')}
              className={cn(
                "px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all",
                filter === 'all' ? "bg-lavender-600 text-white shadow-lg shadow-lavender-200" : "text-gray-400 hover:bg-lavender-50"
              )}
            >
              All
            </button>
            {months.length > 0 && (
              <div className="relative group">
                <button
                  className={cn(
                    "px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all flex items-center space-x-1",
                    filter === 'specific' ? "bg-lavender-600 text-white shadow-lg shadow-lavender-200" : "text-gray-400 hover:bg-lavender-50"
                  )}
                >
                  <span>{filter === 'specific' ? format(selectedMonth, 'MMM') : 'History'}</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white border border-lavender-100 rounded-2xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 py-2">
                  {months.map((month, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedMonth(month);
                        setFilter('specific');
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-lavender-50 transition-colors"
                    >
                      {format(month, 'MMMM yyyy')}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            <div className="h-6 w-px bg-lavender-100 mx-1" />
            
            <div className={cn(
              "flex items-center px-2 space-x-2 rounded-xl transition-all",
              filter === 'range' ? "bg-lavender-50" : ""
            )}>
              <CalendarIcon className={cn("w-3 h-3", filter === 'range' ? "text-lavender-600" : "text-lavender-300")} />
              <input 
                type="date" 
                value={dateRange.start}
                onChange={(e) => {
                  setDateRange(prev => ({ ...prev, start: e.target.value }));
                  setFilter('range');
                }}
                className="text-[10px] font-bold uppercase bg-transparent border-none outline-none text-gray-600 cursor-pointer"
              />
              <span className="text-gray-300">-</span>
              <input 
                type="date" 
                value={dateRange.end}
                onChange={(e) => {
                  setDateRange(prev => ({ ...prev, end: e.target.value }));
                  setFilter('range');
                }}
                className="text-[10px] font-bold uppercase bg-transparent border-none outline-none text-gray-600 cursor-pointer"
              />
            </div>
          </div>

          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-3 bg-white/50 backdrop-blur-md hover:bg-lavender-50 rounded-2xl transition-all border border-lavender-100 shadow-sm hover:shadow-md hover:shadow-lavender-100"
          >
            <Settings2 className="w-5 h-5 text-lavender-600" />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 space-y-8 relative z-10">
        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 bg-white/30 backdrop-blur-sm p-1.5 rounded-2xl border border-lavender-100 w-fit mx-auto md:mx-0">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'analytics', label: 'Analytics', icon: ChartIcon },
            { id: 'budgets', label: 'Budgets', icon: Target },
            { id: 'history', label: 'History', icon: History },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={cn(
                "flex items-center space-x-2 px-4 py-2.5 rounded-xl transition-all text-xs font-bold uppercase tracking-widest",
                activeTab === tab.id 
                  ? "bg-white text-lavender-600 shadow-sm" 
                  : "text-lavender-400 hover:bg-white/50"
              )}
            >
              <tab.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 card p-8 relative overflow-hidden flex flex-col justify-between min-h-[300px]">
                  {isLowBalance && state.transactions.length > 0 && (
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-500" />
                  )}
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <p className="text-xs font-bold text-lavender-400 uppercase tracking-widest">Total Balance</p>
                      {isLowBalance && state.transactions.length > 0 && (
                        <div className="flex items-center space-x-2 text-rose-500 animate-pulse">
                          <AlertTriangle className="w-4 h-4" />
                          <span className="text-[10px] font-bold uppercase tracking-widest">Low Balance</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-baseline space-x-3">
                      <span className="text-3xl font-light text-lavender-300">₹</span>
                      <h2 className="big-stat">{state.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h2>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-8 mt-12 pt-8 border-t border-lavender-50">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 text-emerald-500">
                        <TrendingUp className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Income</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-900">₹{stats.income.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 text-rose-500">
                        <TrendingDown className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Expenses</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-900">₹{stats.expenses.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 h-full">
                  <AIAdvisor 
                    balance={state.balance} 
                    transactions={filteredTransactions} 
                    threshold={state.lowBalanceThreshold} 
                  />
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Charts transactions={filteredTransactions} />
            </motion.div>
          )}

          {activeTab === 'budgets' && (
            <motion.div
              key="budgets"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-2xl mx-auto"
            >
              <BudgetManager 
                transactions={filteredTransactions}
                budgets={state.budgets}
                onUpdate={updateBudgets}
              />
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-3xl mx-auto"
            >
              <TransactionList 
                transactions={filteredTransactions} 
                onDelete={deleteTransaction} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsAdding(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-lavender-600 text-white rounded-2xl shadow-2xl shadow-lavender-300 flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 group"
      >
        <Plus className="w-8 h-8 group-hover:rotate-90 transition-transform duration-300" />
      </button>

      {/* Modals */}
      <AnimatePresence>
        {isAdding && (
          <TransactionForm 
            onAdd={addTransaction} 
            onClose={() => setIsAdding(false)} 
          />
        )}
        {isSettingsOpen && (
          <Settings 
            threshold={state.lowBalanceThreshold} 
            onUpdate={updateThreshold} 
            onClose={() => setIsSettingsOpen(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
