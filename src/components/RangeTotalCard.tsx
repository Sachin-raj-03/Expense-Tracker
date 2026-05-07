import React, { useState } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Text, Card, Button, ActivityIndicator, Divider, Switch, List } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { getExpensesDb, getRangeTotalDb } from '../database';
import { calculateSubtotals, getCategory, Category } from '../utils/categorization';

export const RangeTotalCard: React.FC = () => {
  const today = new Date();
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [startDate, setStartDate] = useState<Date>(firstOfMonth);
  const [endDate, setEndDate] = useState<Date>(today);
  const [rangeTotal, setRangeTotal] = useState<number | null>(null);
  const [subtotals, setSubtotals] = useState<Record<Category, number> | null>(null);
  const [otherExpenses, setOtherExpenses] = useState<{ title: string, amount: number }[]>([]);
  const [loading, setLoading] = useState(false);
  const [personalUse, setPersonalUse] = useState(false);

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const handleCalculate = async () => {
    setLoading(true);
    const from = format(startDate, 'yyyy-MM-dd');
    const to = format(endDate, 'yyyy-MM-dd');
    
    // Get total
    const total = await getRangeTotalDb(from, to);
    setRangeTotal(total);

    // If personal use is ON, fetch expenses and calculate subtotals
    if (personalUse) {
      const expenses = await getExpensesDb(from, to);
      const calculated = calculateSubtotals(expenses);
      setSubtotals(calculated);
      
      // Filter expenses that fall into 'Others'
      const others = expenses.filter(e => getCategory(e.title) === 'Others');
      setOtherExpenses(others);
    } else {
      setSubtotals(null);
      setOtherExpenses([]);
    }
    
    setLoading(false);
  };

  const onStartChange = (_: any, date?: Date) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (date) { setStartDate(date); setRangeTotal(null); setSubtotals(null); }
  };

  const onEndChange = (_: any, date?: Date) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (date) { setEndDate(date); setRangeTotal(null); setSubtotals(null); }
  };

  return (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.headerRow}>
          <Text variant="titleMedium" style={styles.heading}>Total by Date Range</Text>
          <View style={styles.toggleRow}>
            <Text variant="labelSmall" style={styles.toggleLabel}>Personal Use</Text>
            <Switch 
              value={personalUse} 
              onValueChange={setPersonalUse} 
              color="#7534FF"
            />
          </View>
        </View>
        
        <Divider style={styles.divider} />

        {/* Date Row omitted for brevity... */}
        <View style={styles.dateRow}>
          <View style={styles.dateBlock}>
            <Text variant="labelSmall" style={styles.label}>FROM</Text>
            <Button
              mode="outlined"
              compact
              onPress={() => setShowStartPicker(true)}
              style={styles.dateBtn}
              labelStyle={styles.dateBtnLabel}
            >
              {format(startDate, 'dd MMM yyyy')}
            </Button>
          </View>

          <Text style={styles.arrow}>→</Text>

          <View style={styles.dateBlock}>
            <Text variant="labelSmall" style={styles.label}>TO</Text>
            <Button
              mode="outlined"
              compact
              onPress={() => setShowEndPicker(true)}
              style={styles.dateBtn}
              labelStyle={styles.dateBtnLabel}
            >
              {format(endDate, 'dd MMM yyyy')}
            </Button>
          </View>
        </View>

        {showStartPicker && (
          <DateTimePicker value={startDate} mode="date" display="default" onChange={onStartChange} maximumDate={endDate} />
        )}
        {showEndPicker && (
          <DateTimePicker value={endDate} mode="date" display="default" onChange={onEndChange} minimumDate={startDate} />
        )}

        <Button
          mode="contained"
          onPress={handleCalculate}
          loading={loading}
          style={styles.calcBtn}
          labelStyle={styles.calcLabel}
          icon="calculator"
        >
          Calculate Total
        </Button>

        {/* Result */}
        {!loading && rangeTotal !== null && (
          <View style={styles.resultContainer}>
            <View style={styles.resultBox}>
              <Text variant="labelMedium" style={styles.resultLabel}>Total Expenses</Text>
              <Text variant="headlineMedium" style={styles.resultAmount}>
                ₹{rangeTotal.toFixed(2)}
              </Text>
              <Text variant="bodySmall" style={styles.resultSub}>
                {format(startDate, 'MMM dd')} – {format(endDate, 'MMM dd, yyyy')}
              </Text>
            </View>

            {personalUse && subtotals && (
              <View style={styles.subtotalsList}>
                <Text variant="titleSmall" style={styles.subtotalHeader}>Expenditure Breakdown</Text>
                <Divider style={{ marginVertical: 8 }} />
                {Object.entries(subtotals).map(([cat, amt]) => (
                  <View key={cat}>
                    <View style={styles.subtotalRow}>
                      <Text style={styles.subtotalCat}>{cat}</Text>
                      <Text style={styles.subtotalAmt}>₹{amt.toFixed(2)}</Text>
                    </View>
                    {cat === 'Others' && otherExpenses.length > 0 && (
                      <View style={styles.othersDetailList}>
                        {otherExpenses.map((e, idx) => (
                          <View key={idx} style={styles.otherItemRow}>
                            <Text style={styles.otherItemTitle} numberOfLines={1}>• {e.title}</Text>
                            <Text style={styles.otherItemAmt}>₹{e.amount.toFixed(2)}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#7534FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  heading: {
    fontWeight: 'bold',
    color: '#1E202C',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  toggleLabel: {
    color: '#8A8D9F',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  divider: {
    marginBottom: 14,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateBlock: {
    flex: 1,
    alignItems: 'center',
  },
  label: {
    color: '#8A8D9F',
    marginBottom: 6,
    letterSpacing: 1,
  },
  dateBtn: {
    borderColor: '#7534FF',
    borderRadius: 10,
    width: '100%',
  },
  dateBtnLabel: {
    color: '#7534FF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  arrow: {
    color: '#8A8D9F',
    fontSize: 20,
    marginHorizontal: 8,
    marginTop: 16,
  },
  calcBtn: {
    backgroundColor: '#7534FF',
    borderRadius: 12,
    marginTop: 4,
  },
  calcLabel: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  resultContainer: {
    marginTop: 20,
  },
  resultBox: {
    alignItems: 'center',
    backgroundColor: '#F3EDFF',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  resultLabel: {
    color: '#7534FF',
    letterSpacing: 1,
    marginBottom: 4,
  },
  resultAmount: {
    fontWeight: 'bold',
    color: '#7534FF',
    fontSize: 32,
  },
  resultSub: {
    color: '#8A8D9F',
    marginTop: 4,
  },
  subtotalsList: {
    marginTop: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    borderRadius: 14,
    padding: 12,
  },
  subtotalHeader: {
    color: '#1E202C',
    fontWeight: 'bold',
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  subtotalCat: {
    color: '#8A8D9F',
    fontSize: 14,
  },
  subtotalAmt: {
    color: '#1E202C',
    fontWeight: 'bold',
    fontSize: 14,
  },
  othersDetailList: {
    paddingLeft: 12,
    paddingBottom: 8,
    borderLeftWidth: 2,
    borderLeftColor: '#F3F4F6',
    marginLeft: 4,
    marginTop: -2,
  },
  otherItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  otherItemTitle: {
    color: '#8A8D9F',
    fontSize: 12,
    flex: 1,
  },
  otherItemAmt: {
    color: '#8A8D9F',
    fontSize: 12,
    fontWeight: '500',
  },
});

