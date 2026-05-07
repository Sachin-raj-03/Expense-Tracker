import React, { useState } from 'react';
import { View, StyleSheet, Platform, ToastAndroid } from 'react-native';
import { Appbar, Button, Surface, Text, Switch, Divider } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { getExpensesDb } from '../database';
import { generatePdf } from '../utils/pdf';
import { calculateSubtotals } from '../utils/categorization';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Export'>;

export const ExportScreen: React.FC<{ navigation: NavigationProp }> = ({ navigation }) => {
  const [startDate, setStartDate] = useState<Date>(new Date(new Date().setDate(1))); // First of month
  const [endDate, setEndDate] = useState<Date>(new Date());
  
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [personalUse, setPersonalUse] = useState(false);

  const handleExport = async () => {
    setGenerating(true);
    try {
      const from = format(startDate, 'yyyy-MM-dd');
      const to = format(endDate, 'yyyy-MM-dd');
      
      const expenses = await getExpensesDb(from, to);
      const total = expenses.reduce((acc: number, curr: { amount: number }) => acc + curr.amount, 0);

      const subtotals = personalUse ? calculateSubtotals(expenses) : undefined;
      await generatePdf(expenses, total, `Expense Report (${from} to ${to})`, subtotals);
      
      if (Platform.OS === 'android') {
        ToastAndroid.show('PDF Generated Successfully!', ToastAndroid.SHORT);
      }
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setGenerating(false);
    }
  };

  const onStartChange = (_: any, date?: Date) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (date) setStartDate(date);
  };

  const onEndChange = (_: any, date?: Date) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (date) setEndDate(date);
  };

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: '#7534FF' }}>
        <Appbar.BackAction color="#fff" onPress={() => navigation.goBack()} />
        <Appbar.Content title="Export Report" titleStyle={{ color: '#fff' }} />
      </Appbar.Header>

      <Surface style={styles.card} elevation={2}>
        <Text variant="titleLarge" style={styles.headerTitle}>Select Date Range</Text>
        
        <View style={styles.dateSelector}>
          <Text variant="bodyLarge">From Date:</Text>
          <Button mode="outlined" onPress={() => setShowStartPicker(true)}>
            {format(startDate, 'MMM dd, yyyy')}
          </Button>
        </View>

        {showStartPicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onChange={onStartChange}
            maximumDate={endDate}
          />
        )}

        <View style={styles.dateSelector}>
          <Text variant="bodyLarge">To Date:</Text>
          <Button mode="outlined" onPress={() => setShowEndPicker(true)}>
            {format(endDate, 'MMM dd, yyyy')}
          </Button>
        </View>

        {showEndPicker && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            onChange={onEndChange}
            minimumDate={startDate}
          />
        )}

        <Divider style={{ marginVertical: 20 }} />

        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall">Personal Use Breakdown</Text>
            <Text variant="bodySmall" style={{ color: '#8A8D9F' }}>Include category-wise subtotals</Text>
          </View>
          <Switch value={personalUse} onValueChange={setPersonalUse} color="#7534FF" />
        </View>

        <Button 
          mode="contained" 
          icon="file-pdf-box"
          onPress={handleExport} 
          loading={generating}
          style={styles.exportBtn}
          contentStyle={{ paddingVertical: 8 }}
        >
          Generate PDF Report
        </Button>
      </Surface>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
  card: {
    margin: 16,
    padding: 24,
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  headerTitle: {
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#1E202C',
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  exportBtn: {
    marginTop: 10,
    backgroundColor: '#7534FF',
    borderRadius: 12,
  },
});
