import * as SQLite from 'expo-sqlite';
import { Expense, ReportMetadata } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

export const initDB = async (): Promise<void> => {
  if (db) return;
  db = await SQLite.openDatabaseAsync('expenses.db');
  
  // CRITICAL: Ensure BOTH tables are created immediately
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      uri TEXT NOT NULL,
      title TEXT NOT NULL,
      date TEXT NOT NULL
    );
  `);
  console.log('Database and reports table ready!');
};

export const addExpenseDb = async (title: string, amount: number, date: string): Promise<void> => {
  if (!db) await initDB();
  const createdAt = new Date().toISOString();
  await db!.runAsync(
    'INSERT INTO expenses (title, amount, date, createdAt) VALUES (?, ?, ?, ?)',
    title, amount, date, createdAt
  );
};

export const getExpensesDb = async (startDate?: string, endDate?: string): Promise<Expense[]> => {
  if (!db) await initDB();
  let query = 'SELECT * FROM expenses';
  let params: any[] = [];

  if (startDate && endDate) {
    query += ' WHERE date >= ? AND date <= ?';
    params = [startDate, endDate];
  } else if (startDate) {
    query += ' WHERE date = ?';
    params = [startDate];
  }
  
  query += ' ORDER BY date DESC, id DESC';
  return await db!.getAllAsync<Expense>(query, ...params);
};

export const deleteExpenseDb = async (id: number): Promise<void> => {
  if (!db) await initDB();
  await db!.runAsync('DELETE FROM expenses WHERE id = ?', id);
};

export const updateExpenseDb = async (id: number, title: string, amount: number, date: string): Promise<void> => {
  if (!db) await initDB();
  await db!.runAsync(
    'UPDATE expenses SET title = ?, amount = ?, date = ? WHERE id = ?',
    title, amount, date, id
  );
};

export const getDailyTotalDb = async (date: string): Promise<number> => {
  if (!db) await initDB();
  const result = await db!.getFirstAsync<{ "SUM(amount)": number }>(
    'SELECT SUM(amount) FROM expenses WHERE date = ?',
    date
  );
  return result?.["SUM(amount)"] || 0;
};

export const getMonthlyTotalDb = async (month: string, year: string): Promise<number> => {
  if (!db) await initDB();
  const prefix = `${year}-${month}%`;
  const result = await db!.getFirstAsync<{ "SUM(amount)": number }>(
    'SELECT SUM(amount) FROM expenses WHERE date LIKE ?',
    prefix
  );
  return result?.["SUM(amount)"] || 0;
};

export const getRangeTotalDb = async (startDate: string, endDate: string): Promise<number> => {
  if (!db) await initDB();
  const result = await db!.getFirstAsync<{ "SUM(amount)": number }>(
    'SELECT SUM(amount) FROM expenses WHERE date >= ? AND date <= ?',
    startDate, endDate
  );
  return result?.["SUM(amount)"] || 0;
};

export const deleteAllExpensesDb = async (): Promise<void> => {
  if (!db) await initDB();
  await db!.runAsync('DELETE FROM expenses');
};

// --- Report Functions ---

export const addReportDb = async (report: ReportMetadata): Promise<void> => {
  if (!db) await initDB();
  await db!.runAsync(
    'INSERT INTO reports (id, uri, title, date) VALUES (?, ?, ?, ?)',
    report.id, report.uri, report.title, report.date
  );
};

export const getReportsDb = async (): Promise<ReportMetadata[]> => {
  if (!db) await initDB();
  // Simple order by rowid or id to ensure absolute latest is seen
  return await db!.getAllAsync<ReportMetadata>('SELECT * FROM reports ORDER BY date DESC');
};

export const deleteReportDb = async (id: string): Promise<void> => {
  if (!db) await initDB();
  await db!.runAsync('DELETE FROM reports WHERE id = ?', id);
};
