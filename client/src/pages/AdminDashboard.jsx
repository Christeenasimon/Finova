import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { 
  ShieldAlert, 
  Activity, 
  Users, 
  MessageSquareCode, 
  Star, 
  Terminal,
  Send,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';

export default function AdminDashboard() {
  const { authenticatedFetch, user } = useAuth();
  const { formatValue } = useCurrency();

  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    totalTransactions: 0,
    totalLogs: 0,
    averageFeedbackRating: 5.0,
    feedbackCount: 0
  });
  const [logs, setLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Feedback form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      // 1. Metrics
      const metRes = await authenticatedFetch('/api/admin/metrics');
      if (metRes.ok) {
        const data = await metRes.json();
        setMetrics(data.metrics);
      }

      // 2. Logs
      const logRes = await authenticatedFetch('/api/admin/logs');
      if (logRes.ok) {
        const data = await logRes.json();
        setLogs(data);
      }

      // 3. Users
      const usrRes = await authenticatedFetch('/api/admin/users');
      if (usrRes.ok) {
        const data = await usrRes.json();
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadAdminData();
    setIsRefreshing(false);
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!comment) return;

    setSubmittingFeedback(true);
    try {
      const res = await authenticatedFetch('/api/admin/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment })
      });

      if (res.ok) {
        setFeedbackSuccess(true);
        setComment('');
        setRating(5);
        setTimeout(() => setFeedbackSuccess(false), 4000);
        // Reload data to reflect new feedback log immediately!
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="text-finova-emerald" />
            Admin Console
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">Audit activity records, inspect registered users, and submit testing feedback</p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="p-3 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-semibold"
        >
          <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 rounded-full border-t-2 border-finova-emerald animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Admin KPI row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-finova-emerald/10 text-finova-emerald"><Users size={20} /></div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold uppercase">Registered Users</span>
                <h4 className="text-xl font-bold text-white mt-1">{metrics.totalUsers}</h4>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-finova-blue/10 text-finova-blue"><Activity size={20} /></div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold uppercase">Total Ledgers</span>
                <h4 className="text-xl font-bold text-white mt-1">{metrics.totalTransactions}</h4>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-finova-purple/10 text-finova-purple"><Terminal size={20} /></div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold uppercase">Audit Log entries</span>
                <h4 className="text-xl font-bold text-white mt-1">{metrics.totalLogs}</h4>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-amber-500/10 text-amber-400"><Star size={20} /></div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold uppercase">Feedback Average</span>
                <h4 className="text-xl font-bold text-white mt-1">{metrics.averageFeedbackRating} / 5.0</h4>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Action Logs (Col 1 & 2) */}
            <div className="glass-card rounded-2xl p-6 border-white/5 lg:col-span-2 flex flex-col justify-between h-[420px]">
              <div>
                <h3 className="font-bold text-white text-sm flex items-center gap-2 mb-4">
                  <Terminal size={16} className="text-slate-400" />
                  Security & Activity Audit Trail
                </h3>
                
                {logs.length === 0 ? (
                  <div className="py-20 text-center text-slate-500 text-xs">No audit logs recorded.</div>
                ) : (
                  <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                    {logs.map((log) => (
                      <div key={log._id} className="p-2.5 rounded bg-slate-900/50 border border-white/5 flex items-center justify-between text-[11px] font-mono">
                        <div className="space-y-0.5">
                          <span className="text-finova-emerald font-bold">[{log.actionType}]</span>
                          <span className="text-slate-300 ml-2">{log.details}</span>
                        </div>
                        <span className="text-slate-500 text-[10px] flex-shrink-0 ml-4">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Live Testing Feedback Form (Col 3) */}
            <div className="glass-card rounded-2xl p-6 border-white/5 h-[420px] flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-white text-sm flex items-center gap-2 mb-4">
                  <MessageSquareCode size={16} className="text-finova-blue" />
                  Submit Sandbox Feedback
                </h3>
                
                {feedbackSuccess ? (
                  <div className="py-20 text-center text-finova-emerald flex flex-col items-center gap-3">
                    <CheckCircle2 size={36} className="animate-bounce" />
                    <span className="font-bold text-xs">Feedback Logged Successfully!</span>
                  </div>
                ) : (
                  <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-slate-400">Score Rating</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="text-amber-400 hover:scale-110 transition-transform"
                          >
                            <Star size={20} fill={rating >= star ? '#F59E0B' : 'transparent'} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-slate-400">Written comment / bug report</label>
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Write your platform observations or suggestions..."
                        rows="4"
                        className="glass-input text-xs w-full resize-none"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingFeedback}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center gap-1.5 text-xs disabled:opacity-50"
                    >
                      <Send size={12} />
                      {submittingFeedback ? 'Logging Feedback...' : 'Send Feedback Log'}
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>

          {/* User management list */}
          <div className="glass-card rounded-2xl p-6 border-white/5">
            <h3 className="font-bold text-white mb-4 text-sm">Platform Registered Users</h3>
            
            {users.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">No registered accounts found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 border-b border-white/5">
                      <th className="py-2">User ID</th>
                      <th>Full Name</th>
                      <th>Email Address</th>
                      <th>Theme</th>
                      <th>Currency</th>
                      <th>Verified Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-300">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 font-mono text-[10px] text-slate-500">{u.id}</td>
                        <td className="font-bold text-white">{u.name}</td>
                        <td>{u.email}</td>
                        <td className="capitalize">{u.theme}</td>
                        <td>{u.currency}</td>
                        <td>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            u.isVerified 
                              ? 'bg-finova-emerald/10 border-finova-emerald/15 text-finova-emerald' 
                              : 'bg-amber-500/10 border-amber-500/15 text-amber-400'
                          }`}>
                            {u.isVerified ? 'VERIFIED' : 'PENDING'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
