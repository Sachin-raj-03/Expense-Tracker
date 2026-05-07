import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text, Surface, IconButton } from 'react-native-paper';
import { Expense } from '../types';
import { format } from 'date-fns';

interface ExpenseItemProps {
  expense: Expense;
  onDelete: (id: number) => void;
  onEdit: (id: number) => void;
}

export const ExpenseItem: React.FC<ExpenseItemProps> = ({ expense, onDelete, onEdit }) => {
  return (
    <View style={styles.container}>
      <Pressable onPress={() => onEdit(expense.id)} style={styles.left}>
        <View style={styles.iconContainer}>
          <Text style={styles.iconText}>{expense.title.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{expense.title}</Text>
          <Text style={styles.date}>{format(new Date(expense.date), 'EEE, dd MMMM yyyy')}</Text>
        </View>
      </Pressable>
      <View style={styles.right}>
        <Text style={styles.amount}>₹{expense.amount.toFixed(2)}</Text>
        <IconButton
          icon="close"
          iconColor="#c2c2c2"
          size={18}
          onPress={() => onDelete(expense.id)}
          style={{ margin: 0, padding: 0 }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginVertical: 4,
    marginHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#fff', // Pure white
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12, // Square-ish rounded corners
    backgroundColor: '#F3F4F6', // Light gray background for icon area
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  iconText: {
    color: '#1E202C',
    fontSize: 20,
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E202C',
  },
  date: {
    fontSize: 12,
    color: '#8A8D9F',
    marginTop: 4,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981', // Emerald green from image
    marginRight: 8,
  },
});
