import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { 
  Plus, 
  Trash2, 
  CalendarDays, 
  BellRing, 
  CreditCard, 
  X,
  CheckCircle,
  HelpCircle,
  TrendingDown
} from 'lucide-react';

export default function SubscriptionsAndEMIs() {
  const { authenticatedFetch } = useAuth();
  const { formatValue } = useCurrency();

  const [subs, setSubs] = useState([]);
  const [emis, setEmis] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [isEmiModalOpen, setIsEmiModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form states (Subscription)
  const [subName, setSubName] = useState('');
  const [subAmount, setSubAmount] = useState('');
  const [subCycle, setSubCycle] = useState('monthly');
  const [subDate, setSubDate] = useState(new Date().toISOString().split('T')[0]);
  const [subCategory, setSubCategory] = useState('Entertainment');

  // Form states (EMI)
  const [emiType, setEmiType] = useState('personal');
  const [emiName, setEmiName] = useState('');
  const [emiTotal, setEmiTotal] = useState('');
  const [emiRemaining, setEmiRemaining] = useState('');
  const [emiInterest, setEmiInterest] = useState('');
  const [emiMonthly, setEmiMonthly] = useState('');
  const [emiDate, setEmiDate] = useState(new Date().toISOString().split('T')[0]);

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Load Subs
      const subRes = await authenticatedFetch('/api/subscriptions');
      if (subRes.ok) {
        const subData = await subRes.json();
        setSubs(subData);
      }

      // 2. Load EMIs
      const emiRes = await authenticatedFetch('/api/emis');
      if (emiRes.ok) {
        const emiData = await emiRes.json();
        setEmis(emiData);
      }

      // 3. Load Reminders
      const remRes = await authenticatedFetch('/api/reminders');
      if (remRes.ok) {
        const remData = await remRes.json();
        setReminders(remData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAddSub = () => {
    setSubName('');
    setSubAmount('');
    setSubCycle('monthly');
    setSubDate(new Date().toISOString().split('T')[0]);
    setSubCategory('Entertainment');
    setErrorMsg('');
    setIsSubModalOpen(true);
  };

  const handleOpenAddEmi = () => {
    setEmiType('personal');
    setEmiName('');
    setEmiTotal('');
    setEmiRemaining('');
    setEmiInterest('');
    setEmiMonthly('');
    setEmiDate(new Date().toISOString().split('T')[0]);
    setErrorMsg('');
    setIsEmiModalOpen(true);
  };

  const handleDeleteSub = async (id) => {
    if (!window.confirm('Remove this subscription?')) return;
    try {
      const res = await authenticatedFetch(`/api/subscriptions/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteEmi = async (id) => {
    if (!window.confirm('Remove this EMI tracker?')) return;
    try {
      const res = await authenticatedFetch(`/api/emis/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePayEmiInstallment = async (id) => {
    try {
      const res = await authenticatedFetch(`/api/emis/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payInstallment: true
        })
      });
      if (res.ok) {
        loadData();
        alert('Installment paid successfully! Debt reduced and next payment date advanced.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubSubmit = async (e) => {
    e.preventDefault();
    if (!subAmount || isNaN(subAmount) || parseFloat(subAmount) <= 0) {
      return setErrorMsg('Please enter a valid positive amount.');
    }

    try {
      const res = await authenticatedFetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: subName,
          amount: subAmount,
          billingCycle: subCycle,
          nextPaymentDate: subDate,
          category: subCategory
        })
      });

      if (res.ok) {
        setIsSubModalOpen(false);
        loadData();
      } else {
        const err = await res.json();
        setErrorMsg(err.msg || 'Failed to save subscription');
      }
    } catch (err) {
      setErrorMsg('Network error saving subscription');
    }
  };

  const handleEmiSubmit = async (e) => {
    e.preventDefault();
    if (!emiTotal || isNaN(emiTotal) || parseFloat(emiTotal) <= 0) {
      return setErrorMsg('Please enter a valid loan principal amount.');
    }
    if (!emiMonthly || isNaN(emiMonthly) || parseFloat(emiMonthly) <= 0) {
      return setErrorMsg('Please enter a valid monthly installment.');
    }

    try {
      const res = await authenticatedFetch('/api/emis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loanType: emiType,
          loanName: emiName,
          totalAmount: emiTotal,
          remainingAmount: emiRemaining || emiTotal,
          interestRate: emiInterest || 0,
          monthlyEmi: emiMonthly,
          nextEmiDate: emiDate
        })
      });

      if (res.ok) {
        setIsEmiModalOpen(false);
        loadData();
      } else {
        const err = await res.json();
        setErrorMsg(err.msg || 'Failed to save EMI tracker');
      }
    } catch (err) {
      setErrorMsg('Network error saving EMI');
    }
  };

  const getLoanTypeLabel = (type) => {
    const labels = {
      home: 'Home Mortgage',
      education: 'Education Loan',
      vehicle: 'Vehicle/Car Loan',
      personal: 'Personal Loan'
    };
    return labels[type] || type;
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Subscriptions & Loans</h1>
          <p className="text-slate-400 text-sm mt-0.5">Manage recurring bills, digital services, and active EMIs</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleOpenAddSub}
            className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 flex items-center gap-2"
          >
            <Plus size={14} />
            Subscription
          </button>
          <button
            onClick={handleOpenAddEmi}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center gap-2 text-xs"
          >
            <Plus size={14} />
            EMI Tracker
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 rounded-full border-t-2 border-finova-emerald animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* 1. Upcoming payment reminders */}
          <div className="glass-card rounded-2xl p-6 border-white/5">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2 text-sm">
              <BellRing size={16} className="text-finova-purple" />
              Due Within 7 Days
            </h3>
            
            {reminders.length === 0 ? (
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center text-xs text-slate-500">No billing events due in the next 7 days.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reminders.map((rem) => (
                  <div key={rem.id} className="p-3.5 rounded-xl bg-finova-purple/10 border border-finova-purple/20 flex items-start justify-between text-xs">
                    <div className="space-y-1">
                      <span className="font-bold text-slate-200">{rem.title}</span>
                      <p className="text-slate-400 leading-snug">{rem.message}</p>
                      <span className="text-[10px] text-slate-500 block">Due Date: {new Date(rem.dueDate).toISOString().split('T')[0]}</span>
                    </div>

                    <div className="text-right flex flex-col items-end gap-2 flex-shrink-0">
                      <span className="font-bold text-slate-200 text-sm">{formatValue(rem.amount)}</span>
                      {rem.type === 'emi' && (
                        <button
                          onClick={() => handlePayEmiInstallment(rem.id.split('-')[1])}
                          className="px-2.5 py-1 rounded bg-finova-emerald text-slate-950 font-bold hover:brightness-110 text-[9px]"
                        >
                          Pay Now
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Subscriptions Ledger */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Digital Subscriptions */}
            <div className="glass-card rounded-2xl p-6 border-white/5 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-white mb-4">Recurring Subscriptions</h3>
                
                {subs.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 text-xs">No active subscriptions. Click '+ Subscription' to track one.</div>
                ) : (
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {subs.map((sub) => (
                      <div key={sub._id} className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <span className="text-[10px] text-slate-500">{sub.category}</span>
                          <h4 className="font-bold text-white">{sub.name}</h4>
                          <span className="text-slate-400 text-[10px]">Due: {new Date(sub.nextPaymentDate).toISOString().split('T')[0]} ({sub.billingCycle})</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-bold text-white">{formatValue(sub.amount)}</span>
                          <button
                            onClick={() => handleDeleteSub(sub._id)}
                            className="p-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Active EMIs / Loans */}
            <div className="glass-card rounded-2xl p-6 border-white/5 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-white mb-4">Active Loans / EMIs</h3>
                
                {emis.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 text-xs">No active EMIs tracked. Click '+ EMI Tracker' to track one.</div>
                ) : (
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {emis.map((emi) => {
                      const completedPercent = Math.round(((emi.totalAmount - emi.remainingAmount) / emi.totalAmount) * 100);
                      return (
                        <div key={emi._id} className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-2.5 text-xs">
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="text-[9px] text-slate-500 uppercase tracking-wider">{getLoanTypeLabel(emi.loanType)}</span>
                              <h4 className="font-bold text-white">{emi.loanName}</h4>
                              <span className="text-[10px] text-slate-400">Due: {new Date(emi.nextEmiDate).toISOString().split('T')[0]} ({emi.interestRate}% interest)</span>
                            </div>
                            <button
                              onClick={() => handleDeleteEmi(emi._id)}
                              className="text-slate-500 hover:text-red-400 transition-colors"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          <div className="flex justify-between text-[10px] text-slate-400">
                            <span>Installment: <strong>{formatValue(emi.monthlyEmi)}/mo</strong></span>
                            <span>Remaining: <strong>{formatValue(emi.remainingAmount)}</strong> / {formatValue(emi.totalAmount)}</span>
                          </div>

                          {/* Progress */}
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-finova-blue rounded-full" style={{ width: `${completedPercent}%` }}></div>
                          </div>

                          <div className="flex justify-between items-center pt-1">
                            <span className="text-[9px] text-slate-500">{completedPercent}% Principal Cleared</span>
                            {emi.remainingAmount > 0 && (
                              <button
                                onClick={() => handlePayEmiInstallment(emi._id)}
                                className="px-2 py-1 rounded bg-white/5 border border-white/5 hover:bg-white/10 text-[9px] font-bold text-slate-200"
                              >
                                Log Payment
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ADD SUBSCRIPTION MODAL */}
      {isSubModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-2xl w-full max-w-lg border-white/10 p-6 relative">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h3 className="font-bold text-white text-lg">Add Subscription</h3>
              <button onClick={() => setIsSubModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">{errorMsg}</div>}

            <form onSubmit={handleSubSubmit} className="space-y-4">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Service Name</label>
                <input
                  type="text"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="E.g. Netflix, Spotify Premium, Gold's Gym"
                  className="glass-input text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Billing Value</label>
                  <input
                    type="number"
                    value={subAmount}
                    onChange={(e) => setSubAmount(e.target.value)}
                    placeholder="0.00"
                    className="glass-input text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Billing Cycle</label>
                  <select
                    value={subCycle}
                    onChange={(e) => setSubCycle(e.target.value)}
                    className="glass-input text-sm cursor-pointer"
                  >
                    <option value="monthly" className="bg-slate-900">Monthly</option>
                    <option value="yearly" className="bg-slate-900">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Next Due Date</label>
                  <input
                    type="date"
                    value={subDate}
                    onChange={(e) => setSubDate(e.target.value)}
                    className="glass-input text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Category</label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="glass-input text-sm cursor-pointer"
                  >
                    <option value="Entertainment" className="bg-slate-900">Entertainment</option>
                    <option value="Utility" className="bg-slate-900">Utilities / Internet</option>
                    <option value="Health" className="bg-slate-900">Health / Gym</option>
                    <option value="Others" className="bg-slate-900">Others</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center text-sm"
              >
                Save Subscription
              </button>

            </form>

          </div>
        </div>
      )}

      {/* ADD EMI MODAL */}
      {isEmiModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-2xl w-full max-w-lg border-white/10 p-6 relative max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h3 className="font-bold text-white text-lg">Add EMI Loan Tracker</h3>
              <button onClick={() => setIsEmiModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">{errorMsg}</div>}

            <form onSubmit={handleEmiSubmit} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Loan Type</label>
                  <select
                    value={emiType}
                    onChange={(e) => setEmiType(e.target.value)}
                    className="glass-input text-sm cursor-pointer"
                  >
                    <option value="home" className="bg-slate-900">Home Mortgage</option>
                    <option value="education" className="bg-slate-900">Education Loan</option>
                    <option value="vehicle" className="bg-slate-900">Vehicle / Car Loan</option>
                    <option value="personal" className="bg-slate-900">Personal Loan</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Lender / Loan Title</label>
                  <input
                    type="text"
                    value={emiName}
                    onChange={(e) => setEmiName(e.target.value)}
                    placeholder="E.g. SBI Education, HDFC Car"
                    className="glass-input text-sm"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Principal Total</label>
                  <input
                    type="number"
                    value={emiTotal}
                    onChange={(e) => setEmiTotal(e.target.value)}
                    placeholder="0.00"
                    className="glass-input text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Remaining Bal</label>
                  <input
                    type="number"
                    value={emiRemaining}
                    onChange={(e) => setEmiRemaining(e.target.value)}
                    placeholder="Default: Principal"
                    className="glass-input text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Interest Rate (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={emiInterest}
                    onChange={(e) => setEmiInterest(e.target.value)}
                    placeholder="E.g. 8.5"
                    className="glass-input text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Monthly EMI Due</label>
                  <input
                    type="number"
                    value={emiMonthly}
                    onChange={(e) => setEmiMonthly(e.target.value)}
                    placeholder="0.00"
                    className="glass-input text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Next EMI Due Date</label>
                  <input
                    type="date"
                    value={emiDate}
                    onChange={(e) => setEmiDate(e.target.value)}
                    className="glass-input text-sm"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center text-sm"
              >
                Create EMI Tracker
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
