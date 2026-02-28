import { useState, useMemo } from 'react';
import { Transaction, Budget } from '../types';
import { Target, Plus, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface BudgetManagerProps {
  transactions: Transaction[];
  budgets: Budget[];
  onUpdate: (budgets: Budget[]) => void;
}

export function BudgetManager({ transactions, budgets, onUpdate }: BudgetManagerProps) {
  const [newCategory, setNewCategory] = useState('');
  const [newAmount, setNewAmount] = useState('');

  const categorySpending = useMemo(() => {
    const map: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return map;
  }, [transactions]);

  const handleAdd = () => {
    if (!newCategory || !newAmount) return;
    const updated = [...budgets, { category: newCategory, amount: parseFloat(newAmount) }];
    onUpdate(updated);
    setNewCategory('');
    setNewAmount('');
  };

  const handleDelete = (category: string) => {
    onUpdate(budgets.filter(b => b.category !== category));
  };

  return (
    <div className="card p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Target className="w-5 h-5 text-lavender-600" />
          <h3 className="font-semibold text-gray-900">Monthly Budgets</h3>
        </div>
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto max-h-[300px] pr-2">
        {budgets.map((budget) => {
          const spent = categorySpending[budget.category] || 0;
          const percentage = Math.min((spent / budget.amount) * 100, 100);
          const isOver = spent > budget.amount;

          return (
            <div key={budget.category} className="space-y-2 group">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-sm font-medium text-gray-900">{budget.category}</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest">
                    ₹{spent.toLocaleString('en-IN')} of ₹{budget.amount.toLocaleString('en-IN')}
                  </p>
                </div>
                <button 
                  onClick={() => handleDelete(budget.category)}
                  className="p-1 text-gray-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
              <div className="h-2 bg-lavender-100 rounded-full overflow-hidden">
                <div 
                  className={cn(
                    "h-full transition-all duration-500",
                    isOver ? "bg-rose-500" : "bg-lavender-500"
                  )}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}

        {budgets.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-8">No budgets set yet.</p>
        )}
      </div>

      <div className="mt-6 pt-6 border-t border-lavender-100 space-y-3">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Category"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="flex-1 px-3 py-2 bg-lavender-50 border-none rounded-lg text-xs focus:ring-2 focus:ring-lavender-200 outline-none"
          />
          <input
            type="number"
            placeholder="Limit"
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            className="w-20 px-3 py-2 bg-lavender-50 border-none rounded-lg text-xs focus:ring-2 focus:ring-lavender-200 outline-none"
          />
          <button 
            onClick={handleAdd}
            className="p-2 bg-lavender-600 text-white rounded-lg hover:bg-lavender-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
