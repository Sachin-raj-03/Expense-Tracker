import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense, ReportMetadata } from '../types';

const EXPENSES_KEY = '@expenses';
const REPORTS_KEY = '@reports';

export const initDB = async (): Promise<void> => {
  // No explicit initialization needed for AsyncStorage
};

const loadAll = async (): Promise<Expense[]> => {
  const data = await AsyncStorage.getItem(EXPENSES_KEY);
  return data ? JSON.parse(data) : [];
};

const loadReports = async (): Promise<ReportMetadata[]> => {
  const data = await AsyncStorage.getItem(REPORTS_KEY);
  return data ? JSON.parse(data) : [];
};

export const addExpenseDb = async (title: string, amount: number, date: string): Promise<void> => {
  const expenses = await loadAll();
  const newExpense: Expense = {
    id: Date.now(),
    title,
    amount,
    date,
    createdAt: new Date().toISOString(),
  };
  expenses.unshift(newExpense);
  await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
};

export const getExpensesDb = async (startDate?: string, endDate?: string): Promise<Expense[]> => {
  let expenses = await loadAll();
  if (startDate && endDate) {
    expenses = expenses.filter(e => e.date >= startDate && e.date <= endDate);
  } else if (startDate) {
    expenses = expenses.filter(e => e.date === startDate);
  }
  return expenses.sort((a, b) => b.date.localeCompare(a.date));
};

export const deleteExpenseDb = async (id: number): Promise<void> => {
  let expenses = await loadAll();
  expenses = expenses.filter(e => e.id !== id);
  await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
};

export const updateExpenseDb = async (id: number, title: string, amount: number, date: string): Promise<void> => {
  const expenses = await loadAll();
  const index = expenses.findIndex(e => e.id === id);
  if (index !== -1) {
    expenses[index] = { ...expenses[index], title, amount, date };
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  }
};

export const getDailyTotalDb = async (date: string): Promise<number> => {
  const expenses = await loadAll();
  return expenses
    .filter(e => e.date === date)
    .reduce((sum, e) => sum + e.amount, 0);
};

export const getMonthlyTotalDb = async (month: string, year: string): Promise<number> => {
  const expenses = await loadAll();
  const prefix = `${year}-${month}`;
  return expenses
    .filter(e => e.date.startsWith(prefix))
    .reduce((sum, e) => sum + e.amount, 0);
};

export const getRangeTotalDb = async (startDate: string, endDate: string): Promise<number> => {
  const expenses = await loadAll();
  return expenses
    .filter(e => e.date >= startDate && e.date <= endDate)
    .reduce((sum, e) => sum + e.amount, 0);
};

export const deleteAllExpensesDb = async (): Promise<void> => {
  await AsyncStorage.removeItem(EXPENSES_KEY);
};

export const addReportDb = async (report: ReportMetadata): Promise<void> => {
  const reports = await loadReports();
  reports.unshift(report);
  await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
};

export const getReportsDb = async (): Promise<ReportMetadata[]> => {
  return await loadReports();
};

export const deleteReportDb = async (id: string): Promise<void> => {
  const reports = await loadReports();
  const updated = reports.filter(r => r.id !== id);
  await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(updated));
};
