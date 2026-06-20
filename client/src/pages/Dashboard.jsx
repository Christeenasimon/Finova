import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { parseVoiceCommand } from '../utils/nlpParser';
import { scanReceipt } from '../services/ocrService';
import { 
  Sparkles, 
  Plus, 
  Mic, 
  Upload, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  BadgeAlert, 
  ArrowRight,
  RefreshCw,
  X,
  CreditCard,
  Volume2
} from 'lucide-react';

export default function Dashboard() {
  const { authenticatedFetch, user } = useAuth();
  const { formatValue } = useCurrency();

  // Dashboard Data States
  const [stats, setStats] = useState({
    balance: 0,
    income: 0,
    expenses: 0,
    savings: 0
  });
  const [recentTx, setRecentTx] = useState([]);
  const [aiInsights, setAiInsights] = useState({
    healthScore: 75,
    scoreBreakdown: [],
    predictedExpenses: 0,
    anomalies: [],
    tips: [],
    aiSummary: ''
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Quick-Add Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [txType, setTxType] = useState('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('Food');
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);
  const [txNotes, setTxNotes] = useState('');
  const [txRecurring, setTxRecurring] = useState(false);
  const [txVoiceEntered, setTxVoiceEntered] = useState(false);

  // Voice/OCR processing states
  const [isListening, setIsListening] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(null); // null or percentage (0-100)

  // Speech Recognition API setup
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  if (recognition) {
    recognition.continuous = false;
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
  }

  // Load Dashboard Data
  const loadDashboardData = async () => {
    setIsRefreshing(true);
    try {
      // 1. Get Transactions
      const txRes = await authenticatedFetch('/api/transactions?sortBy=latest');
      if (txRes.ok) {
        const transactions = await txRes.json();
        setRecentTx(transactions.slice(0, 5));

        // Compute metrics
        let totalIncome = 0;
        let totalExpenses = 0;
        transactions.forEach(t => {
          if (t.type === 'income') totalIncome += t.amount;
          else totalExpenses += t.amount;
        });

        setStats({
          balance: totalIncome - totalExpenses,
          income: totalIncome,
          expenses: totalExpenses,
          savings: Math.max(0, totalIncome - totalExpenses)
        });
      }

      // 2. Get AI Insights
      const aiRes = await authenticatedFetch('/api/ai/insights');
      if (aiRes.ok) {
        const insights = await aiRes.json();
        setAiInsights(insights);
      }
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Voice Entry Dictation Handler
  const startListening = () => {
    if (!recognition) {
      alert('Speech recognition is not supported in this browser. Please try Google Chrome or MS Edge.');
      return;
    }
    setErrorMsg('');
    setIsListening(true);
    recognition.start();

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const parsed = parseVoiceCommand(transcript);
      
      setTxType(parsed.type);
      setTxAmount(parsed.amount || '');
      setTxCategory(parsed.category);
      setTxNotes(parsed.notes);
      setTxVoiceEntered(true);
      
      setIsListening(false);
      triggerSpeechSynthesis(`Parsed voice entry: ${parsed.type} of ${parsed.amount || 'unknown amount'} under category ${parsed.category}`);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  // Speaks back simple status text for premium feedback
  const triggerSpeechSynthesis = (phrase) => {
    if (window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.rate = 1.0;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  };

  // OCR Receipt Processing
  const handleReceiptScan = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setOcrProgress(0);
    try {
      const parsed = await scanReceipt(file, (progress) => {
        setOcrProgress(progress);
      });

      setTxAmount(parsed.amount || '');
      setTxCategory(parsed.category);
      setTxNotes(parsed.notes);
      setOcrProgress(null);
      triggerSpeechSynthesis(`Receipt scanned. Extracted total of ${parsed.amount} under category ${parsed.category}.`);
    } catch (err) {
      console.error(err);
      alert('Error parsing receipt. Please enter amount manually.');
      setOcrProgress(null);
    }
  };

  // Form Submit Action
  const [errorMsg, setErrorMsg] = useState('');
  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!txAmount || isNaN(txAmount) || parseFloat(txAmount) <= 0) {
      return setErrorMsg('Please enter a valid positive amount.');
    }

    try {
      const response = await authenticatedFetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: txType,
          amount: txAmount,
          category: txCategory,
          date: txDate,
          notes: txNotes,
          recurring: txRecurring,
          isVoiceEntered: txVoiceEntered
        })
      });

      if (response.ok) {
        setIsAddModalOpen(false);
        // Reset states
        setTxAmount('');
        setTxNotes('');
        setTxVoiceEntered(false);
        setTxRecurring(false);
        // Reload dashboard
        loadDashboardData();
      } else {
        const err = await response.json();
        setErrorMsg(err.msg || 'Error adding transaction');
      }
    } catch (err) {
      setErrorMsg('Network error adding transaction');
    }
  };

  // Color mappings for dashboard widgets
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-finova-emerald';
    if (score >= 60) return 'text-finova-blue';
    if (score >= 40) return 'text-amber-500';
    return 'text-red-500';
  };

  const getScoreStroke = (score) => {
    if (score >= 80) return '#10B981'; // Emerald
    if (score >= 60) return '#3B82F6'; // Blue
    if (score >= 40) return '#F59E0B'; // Amber
    return '#EF4444'; // Red
  };

  // Arc calculation for health meter SVG
  const scorePercent = aiInsights.healthScore / 100;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scorePercent * circumference);

  const categories = txType === 'income' 
    ? ['Salary', 'Freelance', 'Scholarship', 'Gifts', 'Investments', 'Business']
    : ['Food', 'Shopping', 'Bills', 'Entertainment', 'Education', 'Healthcare', 'Transport', 'Travel', 'Investment', 'Others'];

  return (
    <div className="space-y-6">
      
      {/* Top Banner Row */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            Welcome back, {user ? user.name.split(' ')[0] : 'Member'}!
          </h1>
          <p className="text-slate-400 text-sm mt-1">Here is a real-time summary of your financial portfolio.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={loadDashboardData}
            disabled={isRefreshing}
            className="p-3 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white transition-colors"
            title="Refresh Data"
          >
            <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
          
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center gap-2 text-sm transition-transform active:scale-95"
          >
            <Plus size={16} />
            Quick Add
          </button>
        </div>
      </div>

      {/* KPI Cards Row with counter animation properties */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Balance */}
        <div className="glass-card rounded-2xl p-5 border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Net Balance</span>
            <span className="p-2 rounded-lg bg-white/5 text-slate-400"><Wallet size={16} /></span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold tracking-tight text-white">
              {formatValue(stats.balance)}
            </h3>
            <span className="text-[10px] text-slate-500 mt-1 block">Live balance across accounts</span>
          </div>
        </div>

        {/* Card 2: Income */}
        <div className="glass-card rounded-2xl p-5 border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Monthly Income</span>
            <span className="p-2 rounded-lg bg-finova-emerald/10 text-finova-emerald"><TrendingUp size={16} /></span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold tracking-tight text-white">
              {formatValue(stats.income)}
            </h3>
            <span className="text-[10px] text-finova-emerald mt-1 block">+8.2% earned this month</span>
          </div>
        </div>

        {/* Card 3: Expenses */}
        <div className="glass-card rounded-2xl p-5 border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Monthly Expenses</span>
            <span className="p-2 rounded-lg bg-red-500/10 text-red-400"><TrendingDown size={16} /></span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold tracking-tight text-white">
              {formatValue(stats.expenses)}
            </h3>
            <span className="text-[10px] text-slate-500 mt-1 block">Spent from budget limit</span>
          </div>
        </div>

        {/* Card 4: Savings */}
        <div className="glass-card rounded-2xl p-5 border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Net Savings Flow</span>
            <span className="p-2 rounded-lg bg-finova-blue/10 text-finova-blue"><CreditCard size={16} /></span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold tracking-tight text-white">
              {formatValue(stats.savings)}
            </h3>
            <span className="text-[10px] text-finova-blue mt-1 block">Saved in deposit buffers</span>
          </div>
        </div>

      </div>

      {/* Main Panel Row: AI Meter & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Col 1: Financial Health Score Meter */}
        <div className="glass-card rounded-2xl p-6 border-white/5 flex flex-col items-center text-center justify-between h-[360px]">
          <div>
            <h3 className="font-bold text-white text-base">Financial Health Score</h3>
            <p className="text-slate-400 text-xs mt-0.5">Calculated in real-time from portfolio metrics</p>
          </div>

          {/* Radial Arc dial */}
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                stroke="rgba(255,255,255,0.03)"
                strokeWidth="10"
                fill="transparent"
              />
              <motion.circle
                cx="72"
                cy="72"
                r={radius}
                stroke={getScoreStroke(aiInsights.healthScore)}
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: strokeDashoffset }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className={`text-4xl font-bold tracking-tight ${getScoreColor(aiInsights.healthScore)}`}>
                {aiInsights.healthScore}
              </span>
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-1">out of 100</span>
            </div>
          </div>

          <div className="w-full">
            <div className="text-xs text-slate-400 font-semibold">
              Status: <span className={getScoreColor(aiInsights.healthScore)}>
                {aiInsights.healthScore >= 80 ? 'EXCELLENT' : aiInsights.healthScore >= 60 ? 'STABLE' : 'ACTION REQUIRED'}
              </span>
            </div>
          </div>
        </div>

        {/* Col 2 & 3: AI Real-Time Insights Panel */}
        <div className="glass-card rounded-2xl p-6 border-white/5 lg:col-span-2 flex flex-col justify-between h-[360px]">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-1.5">
              <Sparkles size={16} className="text-finova-purple" />
              Finova AI Engine
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">Custom predictions and anomalies detected</p>
          </div>

          <div className="my-4 overflow-y-auto space-y-3 pr-2 flex-1">
            <p className="text-xs text-slate-300 italic border-l-2 border-l-finova-purple pl-3 py-1 bg-white/5 rounded-r">
              {aiInsights.aiSummary}
            </p>

            {/* Diagnostics Alerts */}
            {aiInsights.anomalies.map((anom, idx) => (
              <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-red-500/10 border border-red-500/10 text-[11px] text-red-400">
                <BadgeAlert size={14} className="flex-shrink-0 mt-0.5" />
                <span>{anom.message}</span>
              </div>
            ))}

            {/* Smart Tips List */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Wealth Recommendations:</span>
              <ul className="space-y-1">
                {aiInsights.tips.map((tip, idx) => (
                  <li key={idx} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                    <span className="text-finova-emerald font-bold mt-0.5">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Budget Forecast */}
          <div className="border-t border-white/5 pt-3 flex items-center justify-between text-xs text-slate-400">
            <span>Predicted next month expenses:</span>
            <span className="font-bold text-white">{formatValue(aiInsights.predictedExpenses)}</span>
          </div>
        </div>

      </div>

      {/* Bottom Row: Recent Transaction Log */}
      <div className="glass-card rounded-2xl p-6 border-white/5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-white">Recent Transactions</h3>
            <p className="text-xs text-slate-500">Your latest logged financial movements</p>
          </div>
          <a href="/transactions" className="text-xs text-finova-emerald hover:underline flex items-center gap-1">
            View All Ledger
            <ArrowRight size={12} />
          </a>
        </div>

        {recentTx.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">No transactions recorded yet. Click 'Quick Add' to log one.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-white/5">
                  <th className="py-2.5">Date</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Notes</th>
                  <th>Methods</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {recentTx.map((tx) => (
                  <tr key={tx._id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3">{new Date(tx.date).toISOString().split('T')[0]}</td>
                    <td>
                      <span className="px-2 py-0.5 rounded bg-white/5 text-slate-200 border border-white/5">{tx.category}</span>
                    </td>
                    <td>
                      <span className={`font-semibold uppercase text-[10px] ${tx.type === 'income' ? 'text-finova-emerald' : 'text-red-400'}`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className="font-bold">{formatValue(tx.amount)}</td>
                    <td className="max-w-xs truncate text-slate-400">{tx.notes || '-'}</td>
                    <td>
                      <span className="text-[10px] text-slate-500 font-medium">
                        {tx.isVoiceEntered ? '🎤 Voice' : tx.receiptUrl ? '📷 OCR' : '⌨ Manual'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QUICK ADD TRANSACTION DIALOG MODAL */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="glass-card rounded-2xl w-full max-w-lg border-white/10 p-6 relative overflow-hidden"
            >
              
              {/* Floating Mesh background */}
              <div className="absolute top-[-20%] left-[-20%] w-[50%] h-[50%] bg-finova-emerald/5 blur-[50px] rounded-full pointer-events-none"></div>

              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                <h3 className="font-bold text-white text-lg flex items-center gap-1.5">
                  <CreditCard size={18} className="text-finova-emerald" />
                  Log Transaction
                </h3>
                <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">{errorMsg}</div>}

              {/* Automation options */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                {/* Voice dictation button */}
                <button
                  type="button"
                  onClick={startListening}
                  className={`py-3.5 px-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-xs ${
                    isListening 
                      ? 'border-finova-emerald bg-finova-emerald/10 text-finova-emerald animate-pulse-glow' 
                      : 'border-white/5 bg-white/5 text-slate-300 hover:border-white/10 hover:bg-white/10'
                  }`}
                >
                  <Mic size={18} className={isListening ? 'animate-bounce' : ''} />
                  <span>{isListening ? 'Listening...' : 'Voice Entry'}</span>
                </button>

                {/* OCR scanning label button */}
                <label className="py-3.5 px-4 rounded-xl border border-white/5 bg-white/5 text-slate-300 hover:border-white/10 hover:bg-white/10 cursor-pointer flex flex-col items-center justify-center gap-1.5 transition-all text-xs text-center">
                  <Upload size={18} />
                  <span>Scan Receipt</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptScan}
                    className="hidden"
                  />
                </label>
              </div>

              {/* OCR progress feedback */}
              {ocrProgress !== null && (
                <div className="mb-5 p-3 rounded-xl bg-finova-emerald/10 border border-finova-emerald/20">
                  <div className="flex justify-between items-center text-xs text-finova-emerald font-semibold mb-1.5">
                    <span>Extracting Receipt Text...</span>
                    <span>{ocrProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-finova-emerald" style={{ width: `${ocrProgress}%` }}></div>
                  </div>
                </div>
              )}

              {/* Voice Listening helper */}
              {isListening && (
                <div className="mb-5 p-3 rounded-xl bg-finova-emerald/10 border border-finova-emerald/20 text-center">
                  <Volume2 size={24} className="mx-auto text-finova-emerald animate-bounce mb-1" />
                  <span className="text-[11px] text-slate-300">Speak naturally. Say for example: <br /><strong>"Add expense Food five hundred"</strong> or <strong>"Salary Freelance ten thousand"</strong></span>
                </div>
              )}

              <form onSubmit={handleAddTransaction} className="space-y-4">
                
                {/* Type Selection */}
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => { setTxType('expense'); setTxCategory('Food'); }}
                    className={`flex-1 py-2.5 rounded-lg border font-semibold text-xs transition-colors ${
                      txType === 'expense' 
                        ? 'bg-red-500/10 text-red-400 border-red-500/30' 
                        : 'border-white/5 text-slate-400 hover:bg-white/5'
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => { setTxType('income'); setTxCategory('Salary'); }}
                    className={`flex-1 py-2.5 rounded-lg border font-semibold text-xs transition-colors ${
                      txType === 'income' 
                        ? 'bg-finova-emerald/10 text-finova-emerald border-finova-emerald/30' 
                        : 'border-white/5 text-slate-400 hover:bg-white/5'
                    }`}
                  >
                    Income
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Amount</label>
                    <input
                      type="number"
                      value={txAmount}
                      onChange={(e) => setTxAmount(e.target.value)}
                      placeholder="0.00"
                      className="glass-input text-sm"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Category</label>
                    <select
                      value={txCategory}
                      onChange={(e) => setTxCategory(e.target.value)}
                      className="glass-input text-sm cursor-pointer"
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat} className="bg-slate-900 text-slate-100">{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Date</label>
                    <input
                      type="date"
                      value={txDate}
                      onChange={(e) => setTxDate(e.target.value)}
                      className="glass-input text-sm"
                      required
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      id="recurring"
                      checked={txRecurring}
                      onChange={(e) => setTxRecurring(e.target.checked)}
                      className="w-4 h-4 accent-finova-emerald cursor-pointer"
                    />
                    <label htmlFor="recurring" className="text-xs text-slate-400 select-none cursor-pointer">Recurring Expense?</label>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Notes / Details</label>
                  <input
                    type="text"
                    value={txNotes}
                    onChange={(e) => setTxNotes(e.target.value)}
                    placeholder="E.g. Dinner with friends, taxi to airport"
                    className="glass-input text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center text-sm"
                >
                  Save Transaction
                </button>

              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
