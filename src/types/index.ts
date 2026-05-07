export interface Expense {
  id: number;
  title: string;
  amount: number;
  date: string; // ISO format or YYYY-MM-DD
  createdAt: string; // ISO Format
}

export interface ReportMetadata {
  id: string;
  uri: string;
  title: string;
  date: string;
}

export type RootStackParamList = {
  Home: undefined;
  AddExpense: { expenseId?: number };
  Export: undefined;
  Reports: undefined;
};
