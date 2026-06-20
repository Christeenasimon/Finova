const { Transaction } = require('../models');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// Helper to fetch user transaction data
async function getUserTransactions(userId) {
  const list = await Transaction.find({ userId });
  list.sort((a, b) => new Date(b.date) - new Date(a.date));
  return list;
}

// @route   GET api/reports/csv
// @desc    Export transactions in CSV format
exports.exportCSV = async (req, res) => {
  try {
    const list = await getUserTransactions(req.user.id);
    
    // Create CSV content
    let csv = 'Date,Type,Category,Amount,Notes,Recurring,Voice Entered\n';
    list.forEach(t => {
      const date = new Date(t.date).toISOString().split('T')[0];
      const notes = t.notes ? t.notes.replace(/"/g, '""') : '';
      csv += `${date},${t.type},${t.category},${t.amount},"${notes}",${t.recurring},${t.isVoiceEntered}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=finova_report.csv');
    res.status(200).send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error generating CSV report');
  }
};

// @route   GET api/reports/excel
// @desc    Export transactions in Excel format
exports.exportExcel = async (req, res) => {
  try {
    const list = await getUserTransactions(req.user.id);
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Transactions');

    // Define columns
    worksheet.columns = [
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Type', key: 'type', width: 12 },
      { header: 'Category', key: 'category', width: 18 },
      { header: 'Amount', key: 'amount', width: 15 },
      { header: 'Notes', key: 'notes', width: 30 },
      { header: 'Recurring', key: 'recurring', width: 12 },
      { header: 'Voice Entered', key: 'voice', width: 15 }
    ];

    // Format headers
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '10B981' } // Emerald green
    };

    // Add rows
    list.forEach(t => {
      worksheet.addRow({
        date: new Date(t.date).toISOString().split('T')[0],
        type: t.type.toUpperCase(),
        category: t.category,
        amount: t.amount,
        notes: t.notes || '',
        recurring: t.recurring ? 'Yes' : 'No',
        voice: t.isVoiceEntered ? 'Yes' : 'No'
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=finova_report.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error generating Excel report');
  }
};

// @route   GET api/reports/pdf
// @desc    Export transactions in PDF format
exports.exportPDF = async (req, res) => {
  try {
    const list = await getUserTransactions(req.user.id);
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=finova_report.pdf');

    doc.pipe(res);

    // Header
    doc.fillColor('#111827').fontSize(24).text('FINOVA', { align: 'center', wordSpacing: 5 });
    doc.fillColor('#10B981').fontSize(12).text('Smart Finance. Simplified.', { align: 'center' });
    doc.moveDown(1.5);

    doc.fillColor('#374151').fontSize(16).text('Financial Statement', { underline: true });
    doc.fontSize(10).text(`Statement Date: ${new Date().toLocaleDateString()}`);
    doc.text(`Total Records: ${list.length}`);
    doc.moveDown(1.5);

    // Summary Box
    let totalIncome = 0;
    let totalExpense = 0;
    list.forEach(t => {
      if (t.type === 'income') totalIncome += t.amount;
      else totalExpense += t.amount;
    });

    doc.rect(50, doc.y, 500, 60).fill('#F3F4F6');
    doc.fillColor('#1F2937').fontSize(11);
    doc.text(`Total Income: ${totalIncome.toFixed(2)}`, 70, doc.y + 15);
    doc.text(`Total Expenses: ${totalExpense.toFixed(2)}`, 230, doc.y - 12);
    doc.text(`Net Balance: ${(totalIncome - totalExpense).toFixed(2)}`, 380, doc.y - 12);
    doc.moveDown(3);

    // Table Header
    const yHeader = doc.y;
    doc.fillColor('#111827').font('Helvetica-Bold');
    doc.text('Date', 50, yHeader);
    doc.text('Type', 130, yHeader);
    doc.text('Category', 200, yHeader);
    doc.text('Amount', 320, yHeader);
    doc.text('Notes', 410, yHeader);
    doc.font('Helvetica');

    doc.moveTo(50, yHeader + 15).lineTo(550, yHeader + 15).strokeColor('#E5E7EB').stroke();
    doc.moveDown(1);

    // Table Rows
    list.slice(0, 30).forEach(t => {
      if (doc.y > 700) {
        doc.addPage();
        doc.moveTo(50, 50).lineTo(550, 50).strokeColor('#E5E7EB').stroke();
        doc.moveDown(1);
      }
      
      const yRow = doc.y;
      const dateStr = new Date(t.date).toISOString().split('T')[0];
      
      doc.fillColor('#374151');
      doc.text(dateStr, 50, yRow);
      doc.text(t.type.toUpperCase(), 130, yRow);
      doc.text(t.category, 200, yRow);
      
      const amtColor = t.type === 'income' ? '#10B981' : '#EF4444';
      doc.fillColor(amtColor);
      doc.text(t.amount.toFixed(2), 320, yRow);
      
      doc.fillColor('#6B7280');
      doc.text((t.notes || '').substring(0, 20), 410, yRow);
      
      doc.moveDown(1.2);
    });

    if (list.length > 30) {
      doc.moveDown(1);
      doc.fillColor('#9CA3AF').fontSize(9).text(`... and ${list.length - 30} more transactions.`, { align: 'center' });
    }

    // Footer
    doc.fontSize(8).fillColor('#9CA3AF').text('Finova - Award-winning personal finance assistant.', 50, 750, { align: 'center' });

    doc.end();
  } catch (err) {
    console.error(err);
    // Don't break stream response if headers were already sent
    if (!res.headersSent) {
      res.status(500).send('Server error generating PDF report');
    }
  }
};
