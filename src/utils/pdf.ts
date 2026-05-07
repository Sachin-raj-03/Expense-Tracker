import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { Expense, ReportMetadata } from '../types';
import { format } from 'date-fns';
import { Category, getCategory } from './categorization';
import { addReportDb } from '../database';
import { Platform } from 'react-native';

const REPORTS_FOLDER = `${FileSystem.documentDirectory}reports/`;

const ensureDirectory = async () => {
  if (Platform.OS === 'web') return;
  const dirInfo = await FileSystem.getInfoAsync(REPORTS_FOLDER);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(REPORTS_FOLDER, { intermediates: true });
  }
};

export const generatePdf = async (
  expenses: Expense[], 
  totalAmount: number, 
  reportTitle: string = "Expense Report",
  subtotals?: Record<Category, number>
) => {
  const tableRows = expenses.map(e => `
    <tr>
      <td style="border: 1px solid #ddd; padding: 8px;">${format(new Date(e.date), 'MMM dd, yyyy')}</td>
      <td style="border: 1px solid #ddd; padding: 8px;">${e.title}</td>
      <td style="border: 1px solid #ddd; padding: 8px;">₹${e.amount.toFixed(2)}</td>
    </tr>
  `).join('');

  let subtotalHtml = '';
  if (subtotals) {
    const rows = Object.entries(subtotals).map(([cat, amt]) => {
      let detailHtml = '';
      if (cat === 'Others') {
        const others = expenses.filter(e => getCategory(e.title) === 'Others');
        if (others.length > 0) {
          const items = others.map(e => `
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: #666; padding-left: 15px;">
              <span>• ${e.title}</span>
              <span>₹${e.amount.toFixed(2)}</span>
            </div>
          `).join('');
          detailHtml = `<div style="margin-top: 2px; margin-bottom: 5px;">${items}</div>`;
        }
      }

      return `
        <div style="padding: 4px 0; border-bottom: 1px solid #eee;">
          <div style="display: flex; justify-content: space-between;">
            <span style="font-weight: ${cat === 'Others' ? 'bold' : 'normal'}">${cat}</span>
            <span style="font-weight: bold;">₹${amt.toFixed(2)}</span>
          </div>
          ${detailHtml}
        </div>
      `;
    }).join('');
    
    subtotalHtml = `
      <div style="margin-top: 30px; background-color: #f9f9f9; padding: 15px; border-radius: 8px;">
        <h3 style="margin-top: 0; color: #7534FF; border-bottom: 2px solid #7534FF; padding-bottom: 8px;">Personal Expenditure Breakdown</h3>
        ${rows}
      </div>
    `;
  }

  const html = `
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; color: #333; }
          h1 { text-align: center; color: #7534FF; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { border: 1px solid #ddd; padding: 12px 8px; background-color: #f2f2f2; text-align: left; }
          .footer { margin-top: 30px; text-align: right; font-size: 20px; font-weight: bold; color: #1E202C; }
        </style>
      </head>
      <body>
        <h1>${reportTitle}</h1>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Title</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows || '<tr><td colspan="3" style="text-align:center; padding: 10px;">No expenses for this period</td></tr>'}
          </tbody>
        </table>
        
        ${subtotalHtml}

        <div class="footer">
          Final Total: ₹${totalAmount.toFixed(2)}
        </div>
      </body>
    </html>
  `;

  try {
    const { uri } = await Print.printToFileAsync({ html });
    
    // Immediate preview
    if (Platform.OS !== 'web') {
      await Print.printAsync({ html });
    }

    if (Platform.OS !== 'web') {
      await ensureDirectory();
      const reportId = Date.now().toString();
      const filename = `Report_${reportId}.pdf`;
      const permanentUri = `${REPORTS_FOLDER}${filename}`;
      
      await FileSystem.copyAsync({ from: uri, to: permanentUri });
      
      const metadata: ReportMetadata = {
        id: reportId,
        uri: permanentUri,
        title: reportTitle,
        date: new Date().toISOString()
      };
      
      await addReportDb(metadata);
    }

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri);
    }
    return true;
  } catch (error) {
    console.error('Failed to generate or share PDF', error);
    return false;
  }
};
