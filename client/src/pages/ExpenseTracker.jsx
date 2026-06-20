import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  Plus, 
  ArrowUpDown,
  X,
  CreditCard,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

export default function ExpenseTracker() {
  const { authenticatedFetch } = useAuth();
  const { formatValue } = useCurrency();

  // Ledger state
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modal actions
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form states
  const [formType, setFormType] = useState('expense');
  const [formAmount, setFormAmount] = useState('');
  const [formCategory, setFormCategory] = useState('Food');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formNotes, setFormNotes] = useState('');
  const [formRecurring, setFormRecurring] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadTransactions = async () => {
    setLoading(true);
    try {
      let url = `/api/transactions?sortBy=${sortBy}`;
      if (typeFilter) url += `&type=${typeFilter}`;
      if (categoryFilter) url += `&category=${categoryFilter}`;
      if (startDate) url += `&startDate=${startDate}`;
      if (endDate) url += `&endDate=${endDate}`;
      if (search) url += `&search=${search}`;

      const res = await authenticatedFetch(url);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [typeFilter, categoryFilter, sortBy, startDate, endDate]); // Trigger fetch on filter change

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadTransactions();
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormType('expense');
    setFormAmount('');
    setFormCategory('Food');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormNotes('');
    setFormRecurring(false);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tx) => {
    setEditingId(tx._id);
    setFormType(tx.type);
    setFormAmount(tx.amount);
    setFormCategory(tx.category);
    setFormDate(new Date(tx.date).toISOString().split('T')[0]);
    setFormNotes(tx.notes || '');
    setFormRecurring(tx.recurring || false);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    try {
      const res = await authenticatedFetch(`/api/transactions/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        loadTransactions();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formAmount || isNaN(formAmount) || parseFloat(formAmount) <= 0) {
      return setErrorMsg('Please enter a valid positive amount.');
    }

    try {
      const url = editingId ? `/api/transactions/${editingId}` : '/api/transactions';
      const method = editingId ? 'PUT' : 'POST';

      const res = await authenticatedFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: formType,
          amount: formAmount,
          category: formCategory,
          date: formDate,
          notes: formNotes,
          recurring: formRecurring
        })
      });

      if (res.ok) {
        setIsModalOpen(false);
        loadTransactions();
      } else {
        const err = await res.json();
        setErrorMsg(err.msg || 'Operation failed');
      }
    } catch (err) {
      setErrorMsg('Network error saving transaction');
    }
  };

  const activeCategories = formType === 'income'
    ? ['Salary', 'Freelance', 'Scholarship', 'Gifts', 'Investments', 'Business']
    : ['Food', 'Shopping', 'Bills', 'Entertainment', 'Education', 'Healthcare', 'Transport', 'Travel', 'Investment', 'Others'];

  const allFilterCategories = [
    'Food', 'Shopping', 'Bills', 'Entertainment', 'Education', 'Healthcare', 
    'Transport', 'Travel', 'Investment', 'Salary', 'Freelance', 'Scholarship', 
    'Gifts', 'Business', 'Others'
  ];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Transactions Ledger</h1>
          <p className="text-slate-400 text-sm mt-0.5">Manage, filter, and audit your logged cash flows</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center gap-2 text-sm"
        >
          <Plus size={16} />
          Log Transaction
        </button>
      </div>

      {/* Search & Filters Section */}
      <div className="glass-card rounded-2xl p-5 border-white/5 space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by notes, amount, or category..."
              className="w-full pl-11 pr-4 py-2.5 bg-white/5 border border-white/5 rounded-xl text-xs text-slate-300 outline-none focus:border-finova-emerald focus:ring-1 focus:ring-finova-emerald transition-all"
            />
          </div>
          <button 
            type="submit"
            className="px-5 py-2.5 bg-white/5 border border-white/5 text-xs font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-white/10"
          >
            Search
          </button>
        </form>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs text-slate-400">
          
          {/* Type Filter */}
          <div className="flex flex-col gap-1.5">
            <span>Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-white/5 border border-white/5 rounded-lg px-3 py-2 text-slate-200 outline-none cursor-pointer focus:border-finova-emerald"
            >
              <option value="" className="bg-slate-900">All Types</option>
              <option value="expense" className="bg-slate-900">Expense</option>
              <option value="income" className="bg-slate-900">Income</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="flex flex-col gap-1.5">
            <span>Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-white/5 border border-white/5 rounded-lg px-3 py-2 text-slate-200 outline-none cursor-pointer focus:border-finova-emerald"
            >
              <option value="" className="bg-slate-900">All Categories</option>
              {allFilterCategories.map(cat => (
                <option key={cat} value={cat} className="bg-slate-900">{cat}</option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="flex flex-col gap-1.5">
            <span>Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white/5 border border-white/5 rounded-lg px-3 py-2 text-slate-200 outline-none cursor-pointer focus:border-finova-emerald"
            >
              <option value="latest" className="bg-slate-900">Latest First</option>
              <option value="oldest" className="bg-slate-900">Oldest First</option>
              <option value="highest" className="bg-slate-900">Highest Amount</option>
              <option value="lowest" className="bg-slate-900">Lowest Amount</option>
            </select>
          </div>

          {/* Start Date */}
          <div className="flex flex-col gap-1.5">
            <span>Start Date:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-white/5 border border-white/5 rounded-lg px-3 py-1.5 text-slate-200 outline-none focus:border-finova-emerald"
            />
          </div>

          {/* End Date */}
          <div className="flex flex-col gap-1.5">
            <span>End Date:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-white/5 border border-white/5 rounded-lg px-3 py-1.5 text-slate-200 outline-none focus:border-finova-emerald"
            />
          </div>

        </div>
      </div>

      {/* Ledger Table */}
      <div className="glass-card rounded-2xl p-6 border-white/5 overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center items-center">
            <div className="w-8 h-8 rounded-full border-t-2 border-finova-emerald animate-spin"></div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-20 text-center text-slate-500 text-xs">No transactions match your current search and filter settings.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-white/5">
                  <th className="py-3">Date</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Notes</th>
                  <th>Tracking</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5">{new Date(tx.date).toISOString().split('T')[0]}</td>
                    <td>
                      <span className="px-2.5 py-0.5 rounded bg-white/5 border border-white/5 text-slate-200">{tx.category}</span>
                    </td>
                    <td>
                      <span className={`font-bold uppercase text-[10px] ${tx.type === 'income' ? 'text-finova-emerald' : 'text-red-400'}`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className="font-bold text-sm">{formatValue(tx.amount)}</td>
                    <td className="max-w-xs truncate text-slate-400">{tx.notes || '-'}</td>
                    <td>
                      <span className="text-[10px] text-slate-500">
                        {tx.isVoiceEntered ? '🎤 Voice' : tx.receiptUrl ? '📷 OCR' : '⌨ Manual'}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => handleOpenEdit(tx)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                          title="Edit"
                        >
                          <Edit3 size={12} />
                        </button>
                        <button
                          onClick={() => handleDelete(tx._id)}
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD/EDIT DIALOG MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-2xl w-full max-w-lg border-white/10 p-6 relative">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h3 className="font-bold text-white text-lg">
                {editingId ? 'Edit Transaction' : 'Log Transaction'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">{errorMsg}</div>}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Type Toggle */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => { setFormType('expense'); setFormCategory('Food'); }}
                  className={`flex-1 py-2.5 rounded-lg border font-semibold text-xs transition-colors ${
                    formType === 'expense' 
                      ? 'bg-red-500/10 text-red-400 border-red-500/30' 
                      : 'border-white/5 text-slate-400 hover:bg-white/5'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => { setFormType('income'); setFormCategory('Salary'); }}
                  className={`flex-1 py-2.5 rounded-lg border font-semibold text-xs transition-colors ${
                    formType === 'income' 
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
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    placeholder="0.00"
                    className="glass-input text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="glass-input text-sm cursor-pointer"
                  >
                    {activeCategories.map(cat => (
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
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="glass-input text-sm"
                    required
                  />
                </div>

                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="formRecurring"
                    checked={formRecurring}
                    onChange={(e) => setFormRecurring(e.target.checked)}
                    className="w-4 h-4 accent-finova-emerald cursor-pointer"
                  />
                  <label htmlFor="formRecurring" className="text-xs text-slate-400 cursor-pointer">Recurring transaction?</label>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Notes / Details</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="E.g. Starbucks coffee, weekly grocery shopping"
                  className="glass-input text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center text-sm"
              >
                {editingId ? 'Update Transaction' : 'Log Transaction'}
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
