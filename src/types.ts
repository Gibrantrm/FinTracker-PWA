export type TransactionType = 'expense' | 'income' | 'transfer';
export type PaymentMethod = 'cash' | 'debit' | 'credit';

export interface Transaction {
  id?: string;
  userId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  category: string;
  paymentMethod: PaymentMethod;
  note: string;
  date: any; // Firestore Timestamp
  imageUrl?: string;
  isAICategorized: boolean;
  createdAt: any; // Firestore Timestamp
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  defaultCurrency: string;
  createdAt: any;
}

export interface Budget {
  id?: string;
  userId: string;
  categoryId: string;
  amountLimit: number;
  period: string;
  startDate: any;
  endDate: any;
  createdAt: any;
}

export const DEFAULT_CATEGORIES = [
  'Food',
  'Transport',
  'Housing',
  'Entertainment',
  'Utilities',
  'Shopping',
  'Health',
  'Income',
  'Transfer'
];

export const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'MXN', symbol: '$' },
  { code: 'JPY', symbol: '¥' }
];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}
