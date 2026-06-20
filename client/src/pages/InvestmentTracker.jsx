import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { PieChart } from '../components/VisualCharts';
import { 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  X, 
  Coins,
  Edit2,
  DollarSign
} from 'lucide-react';

export default function InvestmentTracker() {
  const { authenticatedFetch } = useAuth();
  const { formatValue } = useCurrency();

  const [investments, setInvestments] = useState([]);
  const [summary, setSummary] = useState({
    totalInvested: 0,
    totalCurrentValue: 0,
    netProfitLoss: 0,
    netProfitLossPercentage: 0
  });
  const [allocation, setAllocation] = useState({});
  const [loading, setLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form states
  const [assetType, setAssetType] = useState('stocks');
  const [assetName, setAssetName] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadInvestments = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/investments');
      if (res.ok) {
        const data = await res.json();
        setInvestments(data.investments);
        setSummary(data.summary);
        setAllocation(data.allocation);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvestments();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setAssetType('stocks');
    setAssetName('');
    setBuyPrice('');
    setQuantity('');
    setCurrentPrice('');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (asset) => {
    setEditingId(asset._id);
    setAssetType(asset.assetType);
    setAssetName(asset.assetName);
    setBuyPrice(asset.buyPrice);
    setQuantity(asset.quantity);
    setCurrentPrice(asset.currentPrice);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this asset from your portfolio?')) return;
    try {
      const res = await authenticatedFetch(`/api/investments/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        loadInvestments();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!buyPrice || isNaN(buyPrice) || parseFloat(buyPrice) <= 0) {
      return setErrorMsg('Please enter a valid purchase price.');
    }
    if (!quantity || isNaN(quantity) || parseFloat(quantity) <= 0) {
      return setErrorMsg('Please enter a valid quantity.');
    }

    try {
      const url = editingId ? `/api/investments/${editingId}` : '/api/investments';
      const method = editingId ? 'PUT' : 'POST';

      const res = await authenticatedFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetType,
          assetName,
          buyPrice,
          quantity,
          currentPrice: currentPrice || buyPrice
        })
      });

      if (res.ok) {
        setIsModalOpen(false);
        loadInvestments();
      } else {
        const err = await res.json();
        setErrorMsg(err.msg || 'Operation failed');
      }
    } catch (err) {
      setErrorMsg('Network error saving asset');
    }
  };

  // Compile Allocation Pie Chart
  const getPieChartData = () => {
    if (loading || !allocation) return null;
    
    const labels = Object.keys(allocation).map(k => k.replace('_', ' ').toUpperCase());
    const values = Object.values(allocation);

    return {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444'],
          borderColor: 'rgba(255,255,255,0.05)',
          borderWidth: 1
        }
      ]
    };
  };

  const getAssetLabel = (type) => {
    const labels = {
      stocks: 'Stocks / Equities',
      mutual_funds: 'Mutual Funds',
      crypto: 'Cryptocurrency',
      gold: 'Gold / Precious Metals',
      fd: 'Fixed Deposits'
    };
    return labels[type] || type;
  };

  const isProfit = summary.netProfitLoss >= 0;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Investment Portfolio</h1>
          <p className="text-slate-400 text-sm mt-0.5">Track equity, mutual funds, gold, crypto, and fixed assets</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center gap-2 text-sm"
        >
          <Plus size={16} />
          Add Asset
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 rounded-full border-t-2 border-finova-emerald animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Summary stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card rounded-2xl p-5 border-white/5 flex flex-col justify-between">
              <span className="text-xs font-semibold text-slate-400">Total Invested Principal</span>
              <h3 className="text-2xl font-bold text-white mt-4">{formatValue(summary.totalInvested)}</h3>
            </div>
            
            <div className="glass-card rounded-2xl p-5 border-white/5 flex flex-col justify-between">
              <span className="text-xs font-semibold text-slate-400">Current Market Valuation</span>
              <h3 className="text-2xl font-bold text-white mt-4">{formatValue(summary.totalCurrentValue)}</h3>
            </div>

            <div className="glass-card rounded-2xl p-5 border-white/5 flex flex-col justify-between">
              <span className="text-xs font-semibold text-slate-400">Net Return (ROI)</span>
              <div className="flex items-center gap-2 mt-4">
                <h3 className={`text-2xl font-bold ${isProfit ? 'text-finova-emerald' : 'text-red-400'}`}>
                  {formatValue(summary.netProfitLoss)}
                </h3>
                <span className={`px-2 py-0.5 rounded text-xs font-bold flex items-center gap-0.5 ${
                  isProfit ? 'bg-finova-emerald/10 text-finova-emerald' : 'bg-red-500/10 text-red-400'
                }`}>
                  {isProfit ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {summary.netProfitLossPercentage}%
                </span>
              </div>
            </div>
          </div>

          {/* Allocation & Chart row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Chart */}
            <div className="glass-card rounded-2xl p-6 border-white/5 flex flex-col items-center justify-center text-center h-[340px]">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Asset Allocation</span>
              <div className="relative w-44 h-44">
                {summary.totalCurrentValue > 0 ? (
                  <PieChart data={getPieChartData()} />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-xs">No active assets value.</div>
                )}
              </div>
            </div>

            {/* Asset detailed grid list */}
            <div className="glass-card rounded-2xl p-6 border-white/5 lg:col-span-2 overflow-y-auto h-[340px]">
              <h3 className="font-bold text-white mb-4">Investment Ledger</h3>
              
              {investments.length === 0 ? (
                <div className="py-20 text-center text-slate-500 text-xs">No assets recorded in portfolio yet. Click 'Add Asset' to start.</div>
              ) : (
                <div className="space-y-3">
                  {investments.map((asset) => {
                    const gain = asset.currentPrice >= asset.buyPrice;
                    return (
                      <div key={asset._id} className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">{getAssetLabel(asset.assetType)}</span>
                          <h4 className="font-bold text-white">{asset.assetName}</h4>
                          <span className="text-slate-500 text-[10px]">Qty: {asset.quantity} • Buy: {formatValue(asset.buyPrice)}</span>
                        </div>

                        <div className="text-right space-y-1">
                          <span className="text-slate-400 font-semibold block">Market: {formatValue(asset.currentValue)}</span>
                          <span className={`font-bold flex items-center gap-0.5 justify-end ${gain ? 'text-finova-emerald' : 'text-red-400'}`}>
                            {gain ? '+' : ''}{formatValue(asset.profitLoss)} ({asset.profitLossPercentage}%)
                          </span>
                        </div>

                        <div className="flex gap-2 pl-4">
                          <button
                            onClick={() => handleOpenEdit(asset)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                            title="Edit Holdings"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => handleDelete(asset._id)}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ADD/EDIT ASSET DIALOG MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-2xl w-full max-w-lg border-white/10 p-6 relative">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h3 className="font-bold text-white text-lg">
                {editingId ? 'Edit Asset Holdings' : 'Add Investment Asset'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">{errorMsg}</div>}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Asset Type</label>
                  <select
                    value={assetType}
                    onChange={(e) => setAssetType(e.target.value)}
                    className="glass-input text-sm cursor-pointer"
                  >
                    <option value="stocks" className="bg-slate-900">Stocks / Equities</option>
                    <option value="mutual_funds" className="bg-slate-900">Mutual Funds</option>
                    <option value="crypto" className="bg-slate-900">Cryptocurrency</option>
                    <option value="gold" className="bg-slate-900">Gold / Precious Metals</option>
                    <option value="fd" className="bg-slate-900">Fixed Deposits</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Asset Name / Ticker</label>
                  <input
                    type="text"
                    value={assetName}
                    onChange={(e) => setAssetName(e.target.value)}
                    placeholder="E.g. Reliance, HDFC Mutual Fund, BTC"
                    className="glass-input text-sm"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Buy Price</label>
                  <input
                    type="number"
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(e.target.value)}
                    placeholder="0.00"
                    className="glass-input text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Quantity</label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="E.g. 10"
                    className="glass-input text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Current Price</label>
                  <input
                    type="number"
                    value={currentPrice}
                    onChange={(e) => setCurrentPrice(e.target.value)}
                    placeholder="Default: buy price"
                    className="glass-input text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center text-sm"
              >
                {editingId ? 'Update Asset' : 'Add to Portfolio'}
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
