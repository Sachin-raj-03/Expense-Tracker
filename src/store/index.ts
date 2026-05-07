import { create } from 'zustand';
import { Expense } from '../types';
import { addExpenseDb, deleteExpenseDb, getDailyTotalDb, getExpensesDb, getMonthlyTotalDb, initDB, deleteAllExpensesDb, updateExpenseDb } from '../database';
import { format } from 'date-fns';

interface ExpenseState {
  expenses: Expense[];
  deletedHistory: Expense[];
  loading: boolean;
  dailyTotal: number;
  monthlyTotal: number;
  selectedDate: string; // YYYY-MM-DD
  
  initialize: () => Promise<void>;
  fetchExpenses: (startDate?: string, endDate?: string) => Promise<void>;
  addExpense: (title: string, amount: number, date: string) => Promise<void>;
  updateExpense: (id: number, title: string, amount: number, date: string) => Promise<void>;
  deleteExpense: (id: number) => Promise<void>;
  undoDelete: () => Promise<void>;
  deleteAllExpenses: () => Promise<void>;
  setDate: (date: string) => void;
}

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  deletedHistory: [],
  loading: false,
  dailyTotal: 0,
  monthlyTotal: 0,
  selectedDate: format(new Date(), 'yyyy-MM-dd'),
  
  initialize: async () => {
    set({ loading: true });
    await initDB();
    await get().fetchExpenses();
    set({ loading: false });
  },

  fetchExpenses: async (startDate?: string, endDate?: string) => {
    set({ loading: true });
    const expenses = await getExpensesDb(startDate, endDate);
    
    const date = get().selectedDate;
    const [year, month] = date.split('-');
    
    const dailyTotal = await getDailyTotalDb(date);
    const monthlyTotal = await getMonthlyTotalDb(month, year);
    
    set({ expenses, dailyTotal, monthlyTotal, loading: false });
  },

  addExpense: async (title: string, amount: number, date: string) => {
    set({ loading: true });
    await addExpenseDb(title, amount, date);
    await get().fetchExpenses();
  },

  updateExpense: async (id: number, title: string, amount: number, date: string) => {
    set({ loading: true });
    await updateExpenseDb(id, title, amount, date);
    await get().fetchExpenses();
  },

  deleteExpense: async (id: number) => {
    const itemToDelete = get().expenses.find(e => e.id === id);
    if (!itemToDelete) return;

    set({ loading: true });
    await deleteExpenseDb(id);
    
    // Manage history (max 5)
    const newHistory = [itemToDelete, ...get().deletedHistory].slice(0, 5);
    set({ deletedHistory: newHistory });

    await get().fetchExpenses();
  },

  undoDelete: async () => {
    const history = get().deletedHistory;
    if (history.length === 0) return;

    const [lastItem, ...remainingHistory] = history;
    set({ loading: true, deletedHistory: remainingHistory });
    
    await addExpenseDb(lastItem.title, lastItem.amount, lastItem.date);
    await get().fetchExpenses();
  },

  deleteAllExpenses: async () => {
    set({ loading: true });
    await deleteAllExpensesDb();
    set({ deletedHistory: [] });
    await get().fetchExpenses();
  },
  
  setDate: async (date: string) => {
    set({ selectedDate: date });
    await get().fetchExpenses(); 
  }
}));
