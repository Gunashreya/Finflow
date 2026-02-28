import { Transaction } from '../types';
import { format, isSameDay, parseISO } from 'date-fns';
import { ArrowUpRight, ArrowDownLeft, Trash2, Utensils, Car, Home, ShoppingBag, Briefcase, Heart, Coffee, Zap, Globe, Music, Camera, Gift } from 'lucide-react';
import { cn } from '../lib/utils';
import { useMemo } from 'react';

const ICON_MAP: Record<string, any> = {
  Utensils, Car, Home, ShoppingBag, Briefcase, Heart, Coffee, Zap, Globe, Music, Camera, Gift
};

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

export function TransactionList({ transactions, onDelete }: TransactionListProps) {
  const groupedTransactions = useMemo(() => {
    const groups: { date: string; items: Transaction[] }[] = [];
    
    transactions.forEach(t => {
      const dateStr = format(parseISO(t.date), 'yyyy-MM-dd');
      const existingGroup = groups.find(g => g.date === dateStr);
      
      if (existingGroup) {
        existingGroup.items.push(t);
      } else {
        groups.push({ date: dateStr, items: [t] });
      }
    });

    return groups.sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions]);

  if (transactions.length === 0) {
    return (
      <div className="card p-12 flex flex-col items-center justify-center text-center space-y-4 border-dashed border-2 border-lavender-200 bg-lavender-50/30">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm">
          <ArrowDownLeft className="w-8 h-8 text-lavender-300" />
        </div>
        <div>
          <h3 className="font-bold text-gray-900">No activity yet</h3>
          <p className="text-sm text-lavender-400">Your financial journey starts with your first entry.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xs font-bold text-lavender-400 uppercase tracking-[0.2em]">Transaction History</h3>
      </div>

      <div className="space-y-8">
        {groupedTransactions.map((group) => (
          <div key={group.date} className="space-y-3">
            <div className="flex items-center space-x-4 px-2">
              <div className="h-px flex-1 bg-lavender-100" />
              <span className="text-[10px] font-black text-lavender-400 uppercase tracking-widest whitespace-nowrap">
                {isSameDay(parseISO(group.date), new Date()) ? 'Today' : format(parseISO(group.date), 'MMMM d, yyyy')}
              </span>
              <div className="h-px flex-1 bg-lavender-100" />
            </div>
            
            <div className="space-y-2">
              {group.items.map((t) => {
                const Icon = (t.iconName && ICON_MAP[t.iconName]) || (t.type === 'income' ? ArrowUpRight : ArrowDownLeft);
                return (
                  <div key={t.id} className="card p-4 flex items-center justify-between hover:shadow-xl hover:shadow-lavender-200/50 transition-all group border-transparent hover:border-lavender-200">
                    <div className="flex items-center space-x-4">
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm transition-transform group-hover:scale-110",
                        t.type === 'income' ? "bg-emerald-50 text-emerald-600" : "bg-lavender-50 text-lavender-500"
                      )}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{t.category}</p>
                        <p className="text-xs text-lavender-400 font-medium">{t.description || 'No description'}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6">
                      <div className="text-right">
                        <p className={cn(
                          "font-black text-lg tracking-tight",
                          t.type === 'income' ? "text-emerald-600" : "text-rose-600"
                        )}>
                          {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </p>
                        <p className="text-[10px] text-lavender-300 font-bold uppercase tracking-tighter">
                          {format(parseISO(t.date), 'h:mm a')}
                        </p>
                      </div>
                      <button
                        onClick={() => onDelete(t.id)}
                        className="p-2 text-lavender-200 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-50 rounded-xl"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
