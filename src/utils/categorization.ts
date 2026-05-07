export type Category = 'Food' | 'Petrol' | 'Travel' | 'Xerox and Printout' | 'Others';

const KEYWORDS: Record<Exclude<Category, 'Others'>, string[]> = {
  'Food': ['morning', 'evening', 'night', 'mandi', 'tea', 'coffee', 'milk', 'juice', 'apple', 'banana', 'orange', 'mango', 'grapes', 'watermelon', 'cucumber', 'snacks', 'mario'],
  'Petrol': ['petrol'],
  'Travel': ['cab', 'rapido', 'bus', 'train', 'ticket', 'auto'],
  'Xerox and Printout': ['a4', 'spiral', 'xerox', 'printout', 'pen', 'glue'],
};

export const getCategory = (title: string): Category => {
  const lowerTitle = title.toLowerCase();
  
  for (const [category, keywords] of Object.entries(KEYWORDS)) {
    if (keywords.some(keyword => lowerTitle.includes(keyword))) {
      return category as Category;
    }
  }
  
  return 'Others';
};

export const calculateSubtotals = (expenses: { title: string, amount: number }[]) => {
  const subtotals: Record<Category, number> = {
    'Food': 0,
    'Petrol': 0,
    'Travel': 0,
    'Xerox and Printout': 0,
    'Others': 0,
  };

  expenses.forEach(expense => {
    const category = getCategory(expense.title);
    subtotals[category] += expense.amount;
  });

  return subtotals;
};
