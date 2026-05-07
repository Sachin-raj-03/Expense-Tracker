import React, { useState, useEffect } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { TextInput, Button, Appbar, Portal, Dialog, Text } from 'react-native-paper';
import { useExpenseStore } from '../store';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format, parseISO } from 'date-fns';
import { RouteProp } from '@react-navigation/native';

type AddExpenseNavigationProp = NativeStackNavigationProp<RootStackParamList, 'AddExpense'>;
type AddExpenseRouteProp = RouteProp<RootStackParamList, 'AddExpense'>;

interface Props {
  navigation: AddExpenseNavigationProp;
  route: AddExpenseRouteProp;
}

export const AddExpenseScreen: React.FC<Props> = ({ navigation, route }) => {
  const { addExpense, updateExpense, expenses } = useExpenseStore();
  const editId = route.params?.expenseId;
  const isEditing = !!editId;

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEditing) {
      const existing = expenses.find(e => e.id === editId);
      if (existing) {
        setTitle(existing.title);
        setAmount(existing.amount.toString());
        setDate(parseISO(existing.date));
      }
    }
  }, [isEditing, editId, expenses]);

  const handleSave = async () => {
    if (!title || !amount) return;
    
    setLoading(true);
    const dateStr = format(date, 'yyyy-MM-dd');
    
    if (isEditing) {
      await updateExpense(editId, title, parseFloat(amount), dateStr);
    } else {
      await addExpense(title, parseFloat(amount), dateStr);
    }
    
    setLoading(false);
    navigation.goBack();
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowPicker(Platform.OS === 'ios');
    if (selectedDate) setDate(selectedDate);
  };

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: isEditing ? '#10B981' : '#1E202C' }}>
        <Appbar.BackAction color="#fff" onPress={() => navigation.goBack()} />
        <Appbar.Content title={isEditing ? 'Edit Expense' : 'New Expense'} titleStyle={{ color: '#fff' }} />
      </Appbar.Header>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.form}>
          <TextInput
            label="Expense Name (e.g. Mandi, Petrol)"
            value={title}
            onChangeText={setTitle}
            mode="outlined"
            style={styles.input}
            outlineColor="#e0e0e0"
            activeOutlineColor="#7534FF"
          />

          <TextInput
            label="Amount (₹)"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
            outlineColor="#e0e0e0"
            activeOutlineColor="#10B981"
          />

          <Button 
            mode="outlined" 
            onPress={() => setShowPicker(true)} 
            style={[styles.input, styles.dateBtn]}
            icon="calendar"
          >
            {format(date, 'EEEE, dd MMMM yyyy')}
          </Button>

          {showPicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={onDateChange}
            />
          )}

          <Button 
            mode="contained" 
            onPress={handleSave} 
            loading={loading}
            disabled={!title || !amount}
            style={[styles.saveBtn, isEditing && { backgroundColor: '#10B981' }]}
            contentStyle={{ paddingVertical: 8 }}
          >
            {isEditing ? 'Update Expense' : 'Save Expense'}
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  form: {
    padding: 20,
    paddingTop: 30,
  },
  input: {
    marginBottom: 20,
    backgroundColor: '#fff',
  },
  dateBtn: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    justifyContent: 'center',
  },
  saveBtn: {
    marginTop: 20,
    borderRadius: 12,
    backgroundColor: '#7534FF',
  },
});
