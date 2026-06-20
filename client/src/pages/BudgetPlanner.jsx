import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { DoughnutChart } from '../components/VisualCharts';
import { 
  AlertTriangle, 
  Settings, 
  CheckCircle2, 
  Plus, 
  X, 
  Wallet,
  TrendingDown,
  Info
} from 'lucide-react';

export default function BudgetPlanner() {
  const { authenticatedFetch } = useAuth();
  const { formatValue } = useCurrency();

  // Budget data states
  const [budgetSummary, setBudgetSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // Month selector YYYY-MM
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  // Modal forms
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [totalLimit, setTotalLimit] = useState('50000');
  
  // Category limits edit
  const [foodLimit, setFoodLimit] = useState('10000');
  const [shoppingLimit, setShoppingLimit] = useState('8000');
  const [billsLimit, setBillsLimit] = useState('15000');
  const [entertainmentLimit, setEntertainmentLimit] = useState('5000');
  const [travelLimit, setTravelLimit] = useState('5000');
  const [transportLimit, setTransportLimit] = useState('3000');
  const [othersLimit, setOthersLimit] = useState('4000');

  const [errorMsg, setErrorMsg] = useState('');

  const loadBudgetData = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch(`/api/budgets/current?month=${selectedMonth}`);
      if (res.ok) {
        const data = await res.json();
        setBudgetSummary(data);

        // Prepopulate form limits
        if (data.budget) {
          setTotalLimit(data.budget.totalLimit || '50000');
          const cats = data.budget.categoryBudgets || {};
          setFoodLimit(cats.Food || '0');
          setShoppingLimit(cats.Shopping || '0');
          setBillsLimit(cats.Bills || '0');
          setEntertainmentLimit(cats.Entertainment || '0');
          setTravelLimit(cats.Travel || '0');
          setTransportLimit(cats.Transport || '0');
          setOthersLimit(cats.Others || '0');
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBudgetData();
  }, [selectedMonth]);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (!totalLimit || isNaN(totalLimit) || parseFloat(totalLimit) <= 0) {
      return setErrorMsg('Please enter a valid positive total budget.');
    }

    try {
      const res = await authenticatedFetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          month: selectedMonth,
          totalLimit: parseFloat(totalLimit),
          categoryBudgets: {
            Food: parseFloat(foodLimit) || 0,
            Shopping: parseFloat(shoppingLimit) || 0,
            Bills: parseFloat(billsLimit) || 0,
            Entertainment: parseFloat(entertainmentLimit) || 0,
            Travel: parseFloat(travelLimit) || 0,
            Transport: parseFloat(transportLimit) || 0,
            Others: parseFloat(othersLimit) || 0
          }
        })
      });

      if (res.ok) {
        setIsFormOpen(false);
        loadBudgetData();
      } else {
        const err = await res.json();
        setErrorMsg(err.msg || 'Failed to save budget settings');
      }
    } catch (err) {
      setErrorMsg('Network error saving budget details');
    }
  };

  // Compile Chart data for budget utilization
  const getChartData = () => {
    if (!budgetSummary) return null;
    const spent = budgetSummary.totalSpent;
    const remaining = budgetSummary.totalRemaining;

    return {
      labels: ['Spent', 'Remaining'],
      datasets: [
        {
          data: [spent, remaining],
          backgroundColor: ['#EF4444', '#10B981'], // Red spent, green remaining
          borderColor: ['rgba(0,0,0,0)', 'rgba(0,0,0,0)'],
          borderWidth: 0
        }
      ]
    };
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'bg-red-500';
    if (percentage >= 80) return 'bg-amber-500';
    return 'bg-finova-emerald';
  };

  const getProgressBg = (percentage) => {
    if (percentage >= 100) return 'bg-red-500/10 border-red-500/10 text-red-400';
    if (percentage >= 80) return 'bg-amber-500/10 border-amber-500/10 text-amber-400';
    return 'bg-finova-emerald/10 border-finova-emerald/10 text-finova-emerald';
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Budget Planner</h1>
          <p className="text-slate-400 text-sm mt-0.5">Control monthly limits and audit category expenditure</p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-slate-200 outline-none focus:border-finova-emerald cursor-pointer"
          />
          <button
            onClick={() => { setErrorMsg(''); setIsFormOpen(true); }}
            className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 flex items-center gap-2"
          >
            <Settings size={14} />
            Configure Limits
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 rounded-full border-t-2 border-finova-emerald animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Top Alerts */}
          {budgetSummary?.alerts.length > 0 && (
            <div className="space-y-2">
              {budgetSummary.alerts.map((al, idx) => (
                <div 
                  key={idx} 
                  className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs font-medium ${
                    al.type === 'danger' 
                      ? 'bg-red-500/15 border-red-500/20 text-red-400' 
                      : 'bg-amber-500/15 border-amber-500/20 text-amber-400'
                  }`}
                >
                  <AlertTriangle size={15} className="flex-shrink-0 mt-0.5" />
                  <span>{al.message}</span>
                </div>
              ))}
            </div>
          )}

          {/* Overview Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Doughnut Chart summary */}
            <div className="glass-card rounded-2xl p-6 border-white/5 flex flex-col items-center justify-center text-center h-[340px]">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Overall Budget Limit</span>
              
              <div className="relative w-44 h-44 mb-4">
                {budgetSummary && <DoughnutChart data={getChartData()} />}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Budget Spent</span>
                  <span className="text-2xl font-bold text-white mt-0.5">{budgetSummary?.totalPercentage}%</span>
                </div>
              </div>

              <div className="flex gap-6 text-xs mt-2">
                <div className="flex items-center gap-1.5 text-red-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                  <span>Spent</span>
                </div>
                <div className="flex items-center gap-1.5 text-finova-emerald">
                  <span className="w-2.5 h-2.5 rounded-full bg-finova-emerald"></span>
                  <span>Remaining</span>
                </div>
              </div>
            </div>

            {/* Numeric Indicators */}
            <div className="glass-card rounded-2xl p-6 border-white/5 lg:col-span-2 flex flex-col justify-between h-[340px]">
              <div>
                <h3 className="font-bold text-white text-base">Monthly Ledger Check</h3>
                <p className="text-slate-400 text-xs mt-0.5">Summary of total budget balance for {selectedMonth}</p>
              </div>

              <div className="grid grid-cols-3 gap-4 my-6">
                <div className="flex flex-col gap-1 p-4 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase">Total Allocation</span>
                  <span className="text-xl font-bold text-white mt-1">{formatValue(budgetSummary?.budget?.totalLimit)}</span>
                </div>
                <div className="flex flex-col gap-1 p-4 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase">Actual Spent</span>
                  <span className="text-xl font-bold text-white mt-1 text-red-400">{formatValue(budgetSummary?.totalSpent)}</span>
                </div>
                <div className="flex flex-col gap-1 p-4 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase">Remaining Limit</span>
                  <span className="text-xl font-bold text-white mt-1 text-finova-emerald">{formatValue(budgetSummary?.totalRemaining)}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400 flex items-start gap-2.5">
                <Info size={16} className="text-finova-emerald flex-shrink-0 mt-0.5" />
                <span>
                  Setting strict allocations prevents visual spending inflation. Ensure category limits align with your general savings rate targets.
                </span>
              </div>
            </div>

          </div>

          {/* Category Budgets Grid */}
          <div className="glass-card rounded-2xl p-6 border-white/5">
            <h3 className="font-bold text-white mb-6">Category Spending Limits</h3>
            
            {budgetSummary?.categoryDetails.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">No category limits set yet. Click 'Configure Limits' to define them.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {budgetSummary?.categoryDetails.map((cat, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200 text-sm">{cat.category}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getProgressBg(cat.percentage)}`}>
                        {cat.percentage}%
                      </span>
                    </div>

                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Spent: <strong>{formatValue(cat.spent)}</strong></span>
                      <span>Limit: <strong>{formatValue(cat.limit)}</strong></span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${getProgressColor(cat.percentage)} rounded-full`}
                        style={{ width: `${Math.min(100, cat.percentage)}%` }}
                      ></div>
                    </div>

                    <div className="text-[10px] text-slate-500 text-right">
                      {cat.remaining > 0 ? `${formatValue(cat.remaining)} remaining` : 'Limit Exceeded!'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* CONFIGURE LIMITS DIALOG MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-2xl w-full max-w-lg border-white/10 p-6 relative max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h3 className="font-bold text-white text-lg flex items-center gap-1.5">
                <Wallet size={18} className="text-finova-emerald" />
                Configure Budget Limits
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">{errorMsg}</div>}

            <form onSubmit={handleSaveBudget} className="space-y-4">
              
              <div className="flex flex-col gap-1.5 p-4 rounded-xl bg-white/5 border border-white/5">
                <label className="text-xs font-semibold text-finova-emerald uppercase tracking-wider">Total Monthly Limit</label>
                <input
                  type="number"
                  value={totalLimit}
                  onChange={(e) => setTotalLimit(e.target.value)}
                  placeholder="E.g. 50000"
                  className="glass-input mt-1.5 text-sm"
                  required
                />
              </div>

              <div className="space-y-3">
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Category Thresholds:</span>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400">Food</label>
                    <input
                      type="number"
                      value={foodLimit}
                      onChange={(e) => setFoodLimit(e.target.value)}
                      placeholder="0.00"
                      className="glass-input text-xs py-2 px-3"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400">Shopping</label>
                    <input
                      type="number"
                      value={shoppingLimit}
                      onChange={(e) => setShoppingLimit(e.target.value)}
                      placeholder="0.00"
                      className="glass-input text-xs py-2 px-3"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400">Bills</label>
                    <input
                      type="number"
                      value={billsLimit}
                      onChange={(e) => setBillsLimit(e.target.value)}
                      placeholder="0.00"
                      className="glass-input text-xs py-2 px-3"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400">Entertainment</label>
                    <input
                      type="number"
                      value={entertainmentLimit}
                      onChange={(e) => setEntertainmentLimit(e.target.value)}
                      placeholder="0.00"
                      className="glass-input text-xs py-2 px-3"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400">Travel</label>
                    <input
                      type="number"
                      value={travelLimit}
                      onChange={(e) => setTravelLimit(e.target.value)}
                      placeholder="0.00"
                      className="glass-input text-xs py-2 px-3"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400">Transport</label>
                    <input
                      type="number"
                      value={transportLimit}
                      onChange={(e) => setTransportLimit(e.target.value)}
                      placeholder="0.00"
                      className="glass-input text-xs py-2 px-3"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400">Others</label>
                    <input
                      type="number"
                      value={othersLimit}
                      onChange={(e) => setOthersLimit(e.target.value)}
                      placeholder="0.00"
                      className="glass-input text-xs py-2 px-3"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center text-sm"
              >
                Save Budget Configuration
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
