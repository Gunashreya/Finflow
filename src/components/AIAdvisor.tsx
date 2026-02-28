import { useState, useEffect } from 'react';
import { Sparkles, Loader2, AlertCircle, TrendingUp, TrendingDown, ShieldAlert } from 'lucide-react';
import { AIAdvice, Transaction } from '../types';
import { getFinanceAdvice } from '../services/gemini';
import { cn } from '../lib/utils';

interface AIAdvisorProps {
  balance: number;
  transactions: Transaction[];
  threshold: number;
}

export function AIAdvisor({ balance, transactions, threshold }: AIAdvisorProps) {
  const [advice, setAdvice] = useState<AIAdvice | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchAdvice = async () => {
    setLoading(true);
    const result = await getFinanceAdvice(balance, transactions.slice(0, 10), threshold);
    setAdvice(result);
    setLoading(false);
  };

  useEffect(() => {
    if (transactions.length > 0) {
      fetchAdvice();
    }
  }, [balance, transactions.length]);

  if (transactions.length === 0) return null;

  return (
    <div className="card p-6 overflow-hidden relative h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-lavender-500" />
          <h3 className="font-semibold text-gray-900">AI Insight</h3>
        </div>
        {!loading && (
          <button 
            onClick={fetchAdvice}
            className="text-[10px] font-bold uppercase tracking-widest text-lavender-600 hover:text-lavender-700"
          >
            Refresh
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse flex-1">
          <div className="h-20 bg-lavender-50 rounded-2xl w-full" />
          <div className="space-y-2">
            <div className="h-3 bg-lavender-50 rounded w-full" />
            <div className="h-3 bg-lavender-50 rounded w-5/6" />
            <div className="h-3 bg-lavender-50 rounded w-4/6" />
          </div>
        </div>
      ) : advice ? (
        <div className="space-y-4 flex-1 flex flex-col">
          <div className={cn(
            "p-4 rounded-2xl flex items-start space-x-3",
            advice.status === 'spend' ? "bg-emerald-50 text-emerald-900" : 
            advice.status === 'save' ? "bg-amber-50 text-amber-900" : "bg-rose-50 text-rose-900"
          )}>
            <div className="mt-1">
              {advice.status === 'spend' ? <TrendingUp className="w-5 h-5" /> : 
               advice.status === 'save' ? <TrendingDown className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
            </div>
            <div>
              <p className="font-bold text-[10px] uppercase tracking-widest mb-1 opacity-70">
                {advice.status === 'spend' ? 'Safe to Spend' : 
                 advice.status === 'save' ? 'Time to Save' : 'Caution'}
              </p>
              <p className="text-lg font-bold leading-tight tracking-tight">{advice.message}</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 leading-relaxed px-1 flex-1">
            {advice.reasoning}
          </p>
        </div>
      ) : (
        <div className="flex items-center space-x-2 text-gray-400 py-4">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm">Add more transactions for AI insights.</p>
        </div>
      )}
    </div>
  );
}
