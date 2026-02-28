import React, { useState } from 'react';
import { Plus, X, Utensils, Car, Home, ShoppingBag, Briefcase, Heart, Coffee, Zap, Globe, Music, Camera, Gift } from 'lucide-react';
import { Transaction, TransactionType } from '../types';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface TransactionFormProps {
  onAdd: (transaction: Omit<Transaction, 'id'>) => void;
  onClose: () => void;
}

const ICONS = [
  { name: 'Utensils', icon: Utensils },
  { name: 'Car', icon: Car },
  { name: 'Home', icon: Home },
  { name: 'ShoppingBag', icon: ShoppingBag },
  { name: 'Briefcase', icon: Briefcase },
  { name: 'Heart', icon: Heart },
  { name: 'Coffee', icon: Coffee },
  { name: 'Zap', icon: Zap },
  { name: 'Globe', icon: Globe },
  { name: 'Music', icon: Music },
  { name: 'Camera', icon: Camera },
  { name: 'Gift', icon: Gift },
];

export function TransactionForm({ onAdd, onClose }: TransactionFormProps) {
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('Utensils');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !category) return;

    onAdd({
      amount: parseFloat(amount),
      type,
      category,
      description,
      date: new Date(date).toISOString(),
      iconName: selectedIcon,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-lavender-900/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-md p-8 relative animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 hover:bg-lavender-50 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-lavender-400" />
        </button>

        <h2 className="text-xl font-bold text-gray-900 mb-6">New Transaction</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex p-1 bg-lavender-50 rounded-xl">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={cn(
                "flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all",
                type === 'expense' ? "bg-lavender-600 text-white shadow-md shadow-lavender-200" : "text-lavender-300"
              )}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={cn(
                "flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all",
                type === 'income' ? "bg-lavender-600 text-white shadow-md shadow-lavender-200" : "text-lavender-300"
              )}
            >
              Income
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-lavender-400 uppercase tracking-widest">Icon</label>
            <div className="grid grid-cols-6 gap-2">
              {ICONS.map(({ name, icon: Icon }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedIcon(name)}
                  className={cn(
                    "p-2 rounded-xl flex items-center justify-center transition-all border-2",
                    selectedIcon === name ? "bg-lavender-600 text-white border-lavender-600" : "bg-lavender-50 text-lavender-300 border-transparent hover:border-lavender-100"
                  )}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-lavender-400 uppercase tracking-widest">Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lavender-300 font-bold">$</span>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-4 bg-lavender-50 border-none rounded-2xl focus:ring-2 focus:ring-lavender-200 outline-none transition-all font-bold text-gray-900"
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-lavender-400 uppercase tracking-widest">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-4 bg-lavender-50 border-none rounded-2xl focus:ring-2 focus:ring-lavender-200 outline-none transition-all font-bold text-gray-900"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-lavender-400 uppercase tracking-widest">Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-4 bg-lavender-50 border-none rounded-2xl focus:ring-2 focus:ring-lavender-200 outline-none transition-all font-medium text-gray-900"
              placeholder="e.g. Food, Rent, Salary"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-lavender-400 uppercase tracking-widest">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-4 bg-lavender-50 border-none rounded-2xl focus:ring-2 focus:ring-lavender-200 outline-none transition-all font-medium text-gray-900"
              placeholder="What was this for?"
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-lavender-600 text-white rounded-2xl font-bold uppercase tracking-widest hover:bg-lavender-700 transition-all active:scale-[0.98] shadow-lg shadow-lavender-200"
          >
            Add Transaction
          </button>
        </form>
      </div>
    </div>
  );
}
