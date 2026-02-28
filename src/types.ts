export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  type: TransactionType;
  iconName?: string;
}

export interface Budget {
  category: string;
  amount: number;
}

export interface FinanceState {
  transactions: Transaction[];
  balance: number;
  lowBalanceThreshold: number;
  budgets: Budget[];
}

export interface AIAdvice {
  status: 'save' | 'spend' | 'caution';
  message: string;
  reasoning: string;
}
