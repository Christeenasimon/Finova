import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { LineChart, PieChart, BarChart } from '../components/VisualCharts';
import { 
  FileText, 
  FileSpreadsheet, 
  Download, 
  Calendar,
  Sparkles,
  RefreshCw
} from 'lucide-react';

export default function Reports() {
  const { authenticatedFetch, token } = useAuth();
  const { formatValue } = useCurrency();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('monthly'); // 'weekly' | 'monthly' | 'yearly'
  
  // Aggregate stats
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [categoryBreakdown, setCategoryBreakdown] = useState({});

  const loadReportData = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/transactions?sortBy=oldest');
      if (res.ok) {
        const data = await res.json();
        
        // Filter transactions based on timeframe
        const now = new Date();
        let filtered = [];

        if (timeframe === 'weekly') {
          const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          filtered = data.filter(t => new Date(t.date) >= oneWeekAgo);
        } else if (timeframe === 'monthly') {
          const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          filtered = data.filter(t => new Date(t.date) >= oneMonthAgo);
        } else if (timeframe === 'yearly') {
          const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
          filtered = data.filter(t => new Date(t.date) >= oneYearAgo);
        } else {
          filtered = data;
        }

        setTransactions(filtered);

        // Aggregate income, expense, and categories
        let inc = 0;
        let exp = 0;
        const cats = {};

        filtered.forEach(t => {
          if (t.type === 'income') {
            inc += t.amount;
          } else {
            exp += t.amount;
            cats[t.category] = (cats[t.category] || 0) + t.amount;
          }
        });

        setTotalIncome(inc);
        setTotalExpense(exp);
        setCategoryBreakdown(cats);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportData();
  }, [timeframe]);

  // Export handlers
  const handleDownload = (format) => {
    // We can open the download URL in a new tab or trigger a file download using standard fetch with auth headers.
    // Fetching and converting to blob is better because we must inject the Bearer token!
    fetch(`/api/reports/${format}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => {
      if (!response.ok) throw new Error('Download failed');
      return response.blob();
    })
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `finova_statement.${format === 'excel' ? 'xlsx' : format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    })
    .catch(err => {
      console.error(err);
      alert('Error downloading report statement.');
    });
  };

  // Compile Bar chart (Income vs Expense)
  const getBarChartData = () => {
    return {
      labels: ['Inflows', 'Outflows'],
      datasets: [
        {
          label: 'Total Amount',
          data: [totalIncome, totalExpense],
          backgroundColor: ['#10B981', '#EF4444'], // Emerald, Red
          borderRadius: 8,
          barThickness: 32
        }
      ]
    };
  };

  // Compile Pie chart (Categories)
  const getPieChartData = () => {
    const labels = Object.keys(categoryBreakdown);
    const values = Object.values(categoryBreakdown);

    return {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#64748B'],
          borderColor: 'rgba(255,255,255,0.05)',
          borderWidth: 1
        }
      ]
    };
  };

  // Compile Line chart (Daily balance accumulation)
  const getLineChartData = () => {
    const dailyBal = {};
    let cum = 0;

    transactions.forEach(t => {
      const dateStr = new Date(t.date).toISOString().split('T')[0];
      const amt = t.type === 'income' ? t.amount : -t.amount;
      cum += amt;
      dailyBal[dateStr] = cum;
    });

    const labels = Object.keys(dailyBal);
    const values = Object.values(dailyBal);

    return {
      labels,
      datasets: [
        {
          label: 'Accumulated Cash Balance',
          data: values,
          fill: true,
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.08)',
          tension: 0.3,
          pointBackgroundColor: '#10B981'
        }
      ]
    };
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Financial Statements</h1>
          <p className="text-slate-400 text-sm mt-0.5">Generate analytical reports and download statements</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-slate-200 outline-none cursor-pointer focus:border-finova-emerald"
          >
            <option value="weekly" className="bg-slate-900 text-slate-100">Past 7 Days</option>
            <option value="monthly" className="bg-slate-900 text-slate-100">Past 30 Days</option>
            <option value="yearly" className="bg-slate-900 text-slate-100">Past 12 Months</option>
            <option value="all" className="bg-slate-900 text-slate-100">All Ledger Records</option>
          </select>
        </div>
      </div>

      {/* Downloader Section */}
      <div className="glass-card rounded-2xl p-6 border-white/5">
        <h3 className="font-bold text-white mb-4 text-sm flex items-center gap-2">
          <Sparkles size={16} className="text-finova-emerald animate-pulse" />
          Export Ledger Statements
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          {/* PDF */}
          <button
            onClick={() => handleDownload('pdf')}
            className="p-5 rounded-xl bg-white/5 border border-white/5 hover:border-red-500/20 hover:bg-red-500/5 text-left transition-all flex items-start gap-4"
          >
            <div className="p-3 rounded-lg bg-red-500/10 text-red-400">
              <FileText size={20} />
            </div>
            <div className="space-y-1">
              <span className="font-bold text-xs text-white block">Download PDF Report</span>
              <span className="text-[10px] text-slate-500 block">Printable ledger and summary sheet</span>
            </div>
          </button>

          {/* Excel */}
          <button
            onClick={() => handleDownload('excel')}
            className="p-5 rounded-xl bg-white/5 border border-white/5 hover:border-finova-emerald/20 hover:bg-finova-emerald/5 text-left transition-all flex items-start gap-4"
          >
            <div className="p-3 rounded-lg bg-finova-emerald/10 text-finova-emerald">
              <FileSpreadsheet size={20} />
            </div>
            <div className="space-y-1">
              <span className="font-bold text-xs text-white block">Download Excel Sheet</span>
              <span className="text-[10px] text-slate-500 block">Rich spreadsheet with styled cells</span>
            </div>
          </button>

          {/* CSV */}
          <button
            onClick={() => handleDownload('csv')}
            className="p-5 rounded-xl bg-white/5 border border-white/5 hover:border-finova-blue/20 hover:bg-finova-blue/5 text-left transition-all flex items-start gap-4"
          >
            <div className="p-3 rounded-lg bg-finova-blue/10 text-finova-blue">
              <Download size={20} />
            </div>
            <div className="space-y-1">
              <span className="font-bold text-xs text-white block">Download CSV List</span>
              <span className="text-[10px] text-slate-500 block">Plain text list suitable for scripting</span>
            </div>
          </button>

        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 rounded-full border-t-2 border-finova-emerald animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Summary stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-slate-500 font-semibold uppercase">Total Inflows</span>
              <h4 className="text-lg font-bold text-finova-emerald mt-1">{formatValue(totalIncome)}</h4>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-slate-500 font-semibold uppercase">Total Outflows</span>
              <h4 className="text-lg font-bold text-red-400 mt-1">{formatValue(totalExpense)}</h4>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-slate-500 font-semibold uppercase">Net Savings</span>
              <h4 className="text-lg font-bold text-white mt-1">{formatValue(totalIncome - totalExpense)}</h4>
            </div>
          </div>

          {/* Charts panel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Category Breakdown Pie */}
            <div className="glass-card rounded-2xl p-6 border-white/5 h-[340px] flex flex-col justify-between">
              <h3 className="font-bold text-white mb-2 text-sm">Category Outflows</h3>
              <div className="relative w-full h-[240px]">
                {totalExpense > 0 ? (
                  <PieChart data={getPieChartData()} />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-xs">No outflows in this timeframe.</div>
                )}
              </div>
            </div>

            {/* Income vs Expense Bar */}
            <div className="glass-card rounded-2xl p-6 border-white/5 h-[340px] flex flex-col justify-between">
              <h3 className="font-bold text-white mb-2 text-sm">Cash Flow Comparison</h3>
              <div className="relative w-full h-[240px]">
                <BarChart data={getBarChartData()} />
              </div>
            </div>

            {/* Line Trend chart */}
            <div className="glass-card rounded-2xl p-6 border-white/5 h-[340px] flex flex-col justify-between">
              <h3 className="font-bold text-white mb-2 text-sm">Cash Accumulation Trend</h3>
              <div className="relative w-full h-[240px]">
                <LineChart data={getLineChartData()} />
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
