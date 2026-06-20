import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { 
  Target, 
  Plus, 
  Trash2, 
  X, 
  ArrowRight,
  TrendingUp,
  Award,
  Calendar
} from 'lucide-react';

export default function SavingsGoals() {
  const { authenticatedFetch } = useAuth();
  const { formatValue } = useCurrency();

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal actions
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Contribution modal
  const [isContribOpen, setIsContribOpen] = useState(false);
  const [contribGoalId, setContribGoalId] = useState(null);
  const [contribAmount, setContribAmount] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [category, setCategory] = useState('Emergency');
  
  const [errorMsg, setErrorMsg] = useState('');

  const loadGoals = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/savings');
      if (res.ok) {
        const data = await res.json();
        setGoals(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setName('');
    setTargetAmount('');
    setCurrentAmount('');
    setTargetDate('');
    setCategory('Emergency');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (goal) => {
    setEditingId(goal._id);
    setName(goal.name);
    setTargetAmount(goal.targetAmount);
    setCurrentAmount(goal.currentAmount);
    setTargetDate(new Date(goal.targetDate).toISOString().split('T')[0]);
    setCategory(goal.category || 'Emergency');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenContrib = (goalId) => {
    setContribGoalId(goalId);
    setContribAmount('');
    setErrorMsg('');
    setIsContribOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this savings goal?')) return;
    try {
      const res = await authenticatedFetch(`/api/savings/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        loadGoals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!targetAmount || isNaN(targetAmount) || parseFloat(targetAmount) <= 0) {
      return setErrorMsg('Please enter a valid target amount.');
    }

    try {
      const url = editingId ? `/api/savings/${editingId}` : '/api/savings';
      const method = editingId ? 'PUT' : 'POST';

      const res = await authenticatedFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          targetAmount,
          currentAmount: currentAmount || 0,
          targetDate,
          category
        })
      });

      if (res.ok) {
        setIsModalOpen(false);
        loadGoals();
      } else {
        const err = await res.json();
        setErrorMsg(err.msg || 'Operation failed');
      }
    } catch (err) {
      setErrorMsg('Network error saving goal');
    }
  };

  const handleContribSubmit = async (e) => {
    e.preventDefault();
    if (!contribAmount || isNaN(contribAmount) || parseFloat(contribAmount) <= 0) {
      return setErrorMsg('Please enter a positive contribution.');
    }

    try {
      const res = await authenticatedFetch(`/api/savings/${contribGoalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contribution: contribAmount
        })
      });

      if (res.ok) {
        setIsContribOpen(false);
        loadGoals();
      } else {
        const err = await res.json();
        setErrorMsg(err.msg || 'Contribution failed');
      }
    } catch (err) {
      setErrorMsg('Network error submitting contribution');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Savings Goals</h1>
          <p className="text-slate-400 text-sm mt-0.5">Define milestones and save systematically</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center gap-2 text-sm"
        >
          <Plus size={16} />
          Create Goal
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 rounded-full border-t-2 border-finova-emerald animate-spin"></div>
        </div>
      ) : goals.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-500 border-white/5 flex flex-col items-center gap-4">
          <Target size={48} className="text-slate-600" />
          <div className="max-w-xs">
            <span className="font-semibold text-white text-sm block">No Goals Defined</span>
            <span className="text-xs text-slate-500 mt-1 block">Establish an emergency reserve or vacation milestone.</span>
          </div>
          <button 
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-finova-emerald/10 border border-finova-emerald/20 rounded-xl text-xs font-semibold text-finova-emerald hover:bg-finova-emerald/20 transition-all mt-2"
          >
            Create Your First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((goal) => {
            const isFinished = goal.currentAmount >= goal.targetAmount;
            return (
              <div 
                key={goal._id} 
                className={`glass-card rounded-2xl p-6 border-white/5 flex flex-col justify-between space-y-5 relative overflow-hidden ${
                  isFinished ? 'bg-gradient-to-b from-finova-emerald/5 to-transparent border-finova-emerald/20' : ''
                }`}
              >
                {/* Ribbon for completed */}
                {isFinished && (
                  <div className="absolute top-0 right-0 bg-finova-emerald text-slate-950 font-bold text-[9px] px-3 py-0.5 rounded-bl flex items-center gap-1">
                    <Award size={10} /> COMPLETED
                  </div>
                )}

                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold px-2 py-0.5 rounded bg-white/5 border border-white/5">{goal.category || 'Goal'}</span>
                    <h3 className="font-bold text-white text-lg mt-2">{goal.name}</h3>
                  </div>
                  <button
                    onClick={() => handleDelete(goal._id)}
                    className="text-slate-500 hover:text-red-400 p-1 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Progress: <strong>{formatValue(goal.currentAmount)}</strong></span>
                    <span>Target: <strong>{formatValue(goal.targetAmount)}</strong></span>
                  </div>
                  
                  <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden relative">
                    <div 
                      className={`h-full rounded-full bg-gradient-to-r ${isFinished ? 'from-finova-emerald to-teal-500' : 'from-finova-blue to-finova-emerald'}`}
                      style={{ width: `${Math.min(100, goal.percentage || 0)}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>{goal.percentage || 0}% Saved</span>
                    <span className="flex items-center gap-1"><Calendar size={10} /> {goal.daysRemaining} days left</span>
                  </div>
                </div>

                {/* Contribution and details */}
                <div className="border-t border-white/5 pt-4 flex items-center justify-between">
                  <div className="text-xs text-slate-400">
                    {isFinished ? (
                      <span className="text-finova-emerald font-semibold flex items-center gap-1"><CheckCircle2 size={12} /> Target achieved!</span>
                    ) : (
                      <span>Save <strong className="text-white">{formatValue(goal.autoSaveSuggested)}</strong> / mo</span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenEdit(goal)}
                      className="px-3 py-1.5 rounded-lg border border-white/5 bg-white/5 text-[11px] text-slate-300 hover:text-white"
                    >
                      Edit
                    </button>
                    {!isFinished && (
                      <button
                        onClick={() => handleOpenContrib(goal._id)}
                        className="px-3 py-1.5 rounded-lg bg-finova-emerald text-slate-950 font-bold hover:brightness-110 text-[11px]"
                      >
                        Contribute
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* CREATE/EDIT GOAL DIALOG MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-2xl w-full max-w-lg border-white/10 p-6 relative">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h3 className="font-bold text-white text-lg">
                {editingId ? 'Edit Savings Goal' : 'Create Savings Goal'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">{errorMsg}</div>}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Goal Title</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="E.g. Emergency Reserve, Flight to Tokyo"
                  className="glass-input text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Target Value</label>
                  <input
                    type="number"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="0.00"
                    className="glass-input text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Initial Savings Balance</label>
                  <input
                    type="number"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    placeholder="0.00"
                    className="glass-input text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Target Date</label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="glass-input text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Goal Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="glass-input text-sm cursor-pointer"
                  >
                    <option value="Emergency" className="bg-slate-900">Emergency Reserve</option>
                    <option value="Vacation" className="bg-slate-900">Travel & Vacation</option>
                    <option value="Retirement" className="bg-slate-900">Retirement Fund</option>
                    <option value="Housing" className="bg-slate-900">Property Deposit</option>
                    <option value="Vehicle" className="bg-slate-900">Vehicle Purchase</option>
                    <option value="Others" className="bg-slate-900">Others</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center text-sm"
              >
                {editingId ? 'Update Savings Goal' : 'Save Savings Goal'}
              </button>

            </form>

          </div>
        </div>
      )}

      {/* CONTRIBUTE FUNDS DIALOG MODAL */}
      {isContribOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-2xl w-full max-w-sm border-white/10 p-6 relative">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h3 className="font-bold text-white text-base">Make a Contribution</h3>
              <button onClick={() => setIsContribOpen(false)} className="text-slate-400 hover:text-white">
                <X size={16} />
              </button>
            </div>

            {errorMsg && <div className="p-2 mb-3 rounded bg-red-500/10 border border-red-500/20 text-[11px] text-red-400">{errorMsg}</div>}

            <form onSubmit={handleContribSubmit} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400">Amount to Contribute</label>
                <input
                  type="number"
                  value={contribAmount}
                  onChange={(e) => setContribAmount(e.target.value)}
                  placeholder="0.00"
                  className="glass-input text-sm"
                  required
                  autoFocus
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-finova-emerald text-slate-950 font-bold hover:brightness-110 text-xs"
              >
                Add Savings Contribution
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
