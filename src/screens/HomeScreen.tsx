import React, { useEffect, useState, useMemo } from 'react';
import { View, FlatList, StyleSheet, Platform, Dimensions } from 'react-native';
import { Text, FAB, Card, Appbar, ActivityIndicator, Button, Dialog, Portal, Snackbar, Menu } from 'react-native-paper';
import { useExpenseStore } from '../store';
import { ExpenseItem } from '../components/ExpenseItem';
import { RangeTotalCard } from '../components/RangeTotalCard';
import { format, parseISO } from 'date-fns';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Expense } from '../types';
import { PieChart } from 'react-native-chart-kit';
import { getCategory } from '../utils/categorization';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

const screenWidth = Dimensions.get('window').width;

export const HomeScreen: React.FC<{ navigation: HomeScreenNavigationProp }> = ({ navigation }) => {
  const { expenses, loading, dailyTotal, monthlyTotal, selectedDate, initialize, setDate, deleteExpense, undoDelete, deleteAllExpenses } = useExpenseStore();
  const [showPicker, setShowPicker] = useState(false);
  const [filterByDate, setFilterByDate] = useState(false);
  
  const [itemToDelete, setItemToDelete] = useState<Expense | null>(null);
  const [deleteAllVisible, setDeleteAllVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [showUndo, setShowUndo] = useState(false);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const onDateChange = (event: any, selectedDates?: Date) => {
    setShowPicker(Platform.OS === 'ios');
    if (selectedDates) setDate(format(selectedDates, 'yyyy-MM-dd'));
  };

  const chartData = useMemo(() => {
    const cats: Record<string, number> = {};
    const chartExpenses = filterByDate ? expenses.filter(e => e.date === selectedDate) : expenses;
    
    chartExpenses.forEach(e => {
      const cat = getCategory(e.title);
      cats[cat] = (cats[cat] || 0) + e.amount;
    });

    const colors = ['#7534FF', '#FF5722', '#10B981', '#FFD700', '#8A8D9F'];
    return Object.entries(cats).map(([name, amount], index) => ({
      name: name,
      population: amount,
      color: colors[index % colors.length],
      legendFontColor: '#7F7F7F',
      legendFontSize: 12,
    })).sort((a, b) => b.population - a.population);
  }, [expenses, selectedDate, filterByDate]);

  const HeaderComponent = () => (
    <>
      <View style={styles.summaryContainer}>
        <Card style={[styles.card, { backgroundColor: '#FF5722' }]}>
          <Card.Content style={styles.cardContent}>
            <Text variant="labelLarge" style={[styles.cardTitle, { color: 'rgba(255,255,255,0.8)' }]}>Daily Expense</Text>
            <Text variant="headlineSmall" style={[styles.cardAmount, { color: '#fff' }]}>₹{dailyTotal.toFixed(2)}</Text>
            <Button 
              mode="text" 
              onPress={() => setShowPicker(true)} 
              compact 
              labelStyle={{ color: '#fff', fontSize: 12, marginLeft: 0 }}
              style={styles.pickerButton}
            >
              {format(parseISO(selectedDate), 'MMM dd, yyyy')} ▼
            </Button>
          </Card.Content>
        </Card>

        <Card style={[styles.card, { backgroundColor: '#1E202C' }]}>
          <Card.Content style={styles.cardContent}>
            <Text variant="labelLarge" style={[styles.cardTitle, { color: 'rgba(255,255,255,0.8)' }]}>Total Expense</Text>
            <Text variant="headlineSmall" style={[styles.cardAmount, { color: '#fff' }]}>₹{monthlyTotal.toFixed(2)}</Text>
            <Text variant="bodySmall" style={{ marginTop: 8, color: 'rgba(255,255,255,0.6)' }}>
              {format(parseISO(selectedDate), 'MMMM yyyy')}
            </Text>
          </Card.Content>
        </Card>
      </View>

      {chartData.length > 0 && (
        <Card style={styles.chartCard}>
          <Card.Content>
            <Text variant="titleMedium" style={{ fontWeight: 'bold', marginBottom: 10 }}>Expense Analytics</Text>
            <PieChart
              data={chartData}
              width={screenWidth - 64}
              height={180}
              chartConfig={{
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </Card.Content>
        </Card>
      )}

      {showPicker && (
        <DateTimePicker value={parseISO(selectedDate)} mode="date" display="default" onChange={onDateChange} />
      )}

      <RangeTotalCard />

      <View style={styles.listHeader}>
        <Text variant="titleMedium" style={styles.transactionsTitle}>Transactions</Text>
        <Button mode="text" onPress={() => setFilterByDate(!filterByDate)} compact labelStyle={{color: '#8A8D9F'}}>
          {filterByDate ? 'Show All' : 'Filter Daily'}
        </Button>
      </View>
    </>
  );

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: '#7534FF' }}>
        <Appbar.Content title="Expense Tracker" titleStyle={{ color: '#fff', fontWeight: 'bold' }} />
        <Appbar.Action icon="file-pdf-box" iconColor="#fff" onPress={() => navigation.navigate('Export')} />
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={<Appbar.Action icon="dots-vertical" iconColor="#fff" onPress={() => setMenuVisible(true)} />}
        >
          <Menu.Item onPress={() => { setMenuVisible(false); setDeleteAllVisible(true); }} title="Clear All Data" leadingIcon="delete-sweep-outline" titleStyle={{ color: '#FF5722' }} />
        </Menu>
      </Appbar.Header>

      <View style={styles.content}>
        {loading ? <ActivityIndicator size="large" style={{ marginTop: 20 }} /> : (
          <FlatList
            data={filterByDate ? expenses.filter(e => e.date === selectedDate) : expenses}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => (
              <ExpenseItem expense={item} onDelete={() => setItemToDelete(item)} onEdit={() => navigation.navigate('AddExpense', { expenseId: item.id })} />
            )}
            ListHeaderComponent={HeaderComponent}
            ListFooterComponent={<View style={{ height: 100 }} />}
            ListEmptyComponent={<Text style={styles.emptyText}>No expenses found</Text>}
          />
        )}
      </View>

      <Portal>
        <Dialog visible={!!itemToDelete} onDismiss={() => setItemToDelete(null)} style={styles.dialog}>
          <Dialog.Title style={styles.dialogTitle}>Delete Transaction?</Dialog.Title>
          <Dialog.Content><Text variant="bodyMedium">Delete <Text style={{ fontWeight: 'bold' }}>{itemToDelete?.title}</Text>? This can be undone.</Text></Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setItemToDelete(null)}>Cancel</Button>
            <Button mode="contained" buttonColor="#FF5722" onPress={async () => { await deleteExpense(itemToDelete!.id); setItemToDelete(null); setShowUndo(true); }}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
        <Dialog visible={deleteAllVisible} onDismiss={() => setDeleteAllVisible(false)} style={styles.dialog}>
          <Dialog.Title style={[styles.dialogTitle, { color: '#FF5722' }]}>Clear All Data?</Dialog.Title>
          <Dialog.Content><Text variant="bodyMedium">Permanently delete ALL expenses?</Text></Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteAllVisible(false)}>Keep</Button>
            <Button mode="contained" buttonColor="#FF5722" onPress={async () => { await deleteAllExpenses(); setDeleteAllVisible(false); }}>Clear All</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar visible={showUndo} onDismiss={() => setShowUndo(false)} action={{ label: 'Undo', onPress: undoDelete }} duration={4000} style={styles.snackbar}>Expense deleted.</Snackbar>
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('AddExpense', { expenseId: undefined })} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB' },
  content: { flex: 1 },
  summaryContainer: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, gap: 16 },
  card: { flex: 1, borderRadius: 20, elevation: 6 },
  cardContent: { padding: 16, paddingBottom: 20 },
  cardTitle: { fontSize: 13, marginBottom: 6 },
  cardAmount: { fontWeight: 'bold' },
  pickerButton: { marginTop: 8, alignSelf: 'flex-start', marginLeft: -8 },
  chartCard: { marginHorizontal: 16, marginBottom: 16, borderRadius: 20, backgroundColor: '#fff', elevation: 4 },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 8, marginTop: 10 },
  transactionsTitle: { fontWeight: 'bold', fontSize: 18, color: '#1E202C' },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#757575' },
  fab: { position: 'absolute', margin: 20, right: 0, bottom: 0, backgroundColor: '#FF5722', borderRadius: 30 },
  dialog: { borderRadius: 24, backgroundColor: '#fff' },
  dialogTitle: { fontWeight: 'bold', textAlign: 'center' },
  snackbar: { marginBottom: 80, backgroundColor: '#1E202C' }
});
