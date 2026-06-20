import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';
import { 
  LayoutDashboard, 
  Receipt, 
  Wallet, 
  Target, 
  TrendingUp, 
  CalendarDays, 
  FileSpreadsheet, 
  ShieldAlert, 
  LogOut, 
  Sun, 
  Moon, 
  ChevronLeft, 
  ChevronRight,
  User
} from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: Receipt },
    { name: 'Budget Planner', path: '/budgets', icon: Wallet },
    { name: 'Savings Goals', path: '/savings', icon: Target },
    { name: 'Investments', path: '/investments', icon: TrendingUp },
    { name: 'Subscriptions & EMIs', path: '/recurring', icon: CalendarDays },
    { name: 'Reports', path: '/reports', icon: FileSpreadsheet },
    { name: 'Admin Console', path: '/admin', icon: ShieldAlert }
  ];

  const handleNavigate = (path) => {
    navigate(path);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside 
        className={`hidden md:flex flex-col fixed top-4 left-4 bottom-4 glass-card rounded-2xl transition-all duration-300 z-40 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Header / Logo */}
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          {!isCollapsed && (
            <div className="flex items-center gap-2 px-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-finova-emerald to-finova-blue flex items-center justify-center font-bold text-white shadow-neon-emerald">
                F
              </div>
              <span className="font-bold text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 dark:from-white dark:to-slate-400">
                Finova
              </span>
            </div>
          )}
          {isCollapsed && (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-finova-emerald to-finova-blue flex items-center justify-center font-bold text-white mx-auto">
              F
            </div>
          )}

          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:flex items-center justify-center w-6 h-6 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* User Card */}
        <div className="p-4 border-b border-white/5">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} p-2 rounded-xl bg-white/5`}>
            <div className="w-10 h-10 rounded-lg bg-finova-emerald/20 flex items-center justify-center text-finova-emerald font-bold border border-finova-emerald/20">
              {user.name ? user.name[0].toUpperCase() : <User size={18} />}
            </div>
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-sm truncate">{user.name}</span>
                <span className="text-xs text-slate-400 truncate">{user.email}</span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => handleNavigate(item.path)}
                className={`flex items-center w-full px-3 py-3 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-finova-emerald/10 text-finova-emerald border-l-4 border-finova-emerald font-medium shadow-[inset_4px_0_0_0_#10B981]' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                } ${isCollapsed ? 'justify-center' : 'gap-3'}`}
                title={item.name}
              >
                <Icon size={20} className={isActive ? 'text-finova-emerald' : 'text-slate-400'} />
                {!isCollapsed && <span className="text-sm truncate">{item.name}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom controls */}
        <div className="p-4 space-y-3 border-t border-white/5">
          {/* Currency Switcher */}
          {!isCollapsed ? (
            <div className="flex items-center justify-between gap-2 px-2 text-xs text-slate-400">
              <span>Currency:</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-white/5 border border-white/10 rounded px-2 py-1 text-slate-200 outline-none cursor-pointer focus:border-finova-emerald"
              >
                <option value="INR" className="bg-slate-900 text-slate-100">INR (₹)</option>
                <option value="USD" className="bg-slate-900 text-slate-100">USD ($)</option>
                <option value="EUR" className="bg-slate-900 text-slate-100">EUR (€)</option>
                <option value="GBP" className="bg-slate-900 text-slate-100">GBP (£)</option>
              </select>
            </div>
          ) : (
            <div className="flex justify-center">
              <button 
                onClick={() => setCurrency(currency === 'INR' ? 'USD' : currency === 'USD' ? 'EUR' : currency === 'EUR' ? 'GBP' : 'INR')}
                className="text-xs font-bold text-slate-400 hover:text-white"
                title={`Currency: ${currency}`}
              >
                {currency}
              </button>
            </div>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`flex items-center w-full px-3 py-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors ${
              isCollapsed ? 'justify-center' : 'gap-3'
            }`}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            {!isCollapsed && <span className="text-sm">Theme Mode</span>}
          </button>

          {/* Logout */}
          <button
            onClick={logout}
            className={`flex items-center w-full px-3 py-2 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors ${
              isCollapsed ? 'justify-center' : 'gap-3'
            }`}
          >
            <LogOut size={20} />
            {!isCollapsed && <span className="text-sm">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 glass-card flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-finova-emerald to-finova-blue flex items-center justify-center font-bold text-white">
            F
          </div>
          <span className="font-bold text-lg tracking-wider">Finova</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Currency Toggle */}
          <button 
            onClick={() => setCurrency(currency === 'INR' ? 'USD' : currency === 'USD' ? 'EUR' : currency === 'EUR' ? 'GBP' : 'INR')}
            className="text-xs font-semibold px-2 py-1 rounded bg-white/10 text-slate-200 border border-white/5"
          >
            {currency}
          </button>

          {/* Theme Toggle */}
          <button onClick={toggleTheme} className="text-slate-300 hover:text-white">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Logout */}
          <button onClick={logout} className="text-red-400 hover:text-red-300">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 glass-card border-t border-white/5 flex justify-around items-center px-2 py-1 z-50">
        {menuItems.slice(0, 5).map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              onClick={() => handleNavigate(item.path)}
              className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
                isActive ? 'text-finova-emerald' : 'text-slate-400'
              }`}
              title={item.name}
            >
              <Icon size={20} />
              <span className="text-[9px] mt-0.5 max-w-full truncate">{item.name.split(' ')[0]}</span>
            </button>
          );
        })}
        {/* Overflow button for other routes */}
        <button
          onClick={() => handleNavigate('/reports')}
          className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
            location.pathname === '/reports' || location.pathname === '/recurring' || location.pathname === '/admin' ? 'text-finova-emerald' : 'text-slate-400'
          }`}
          title="More"
        >
          <FileSpreadsheet size={20} />
          <span className="text-[9px] mt-0.5">More</span>
        </button>
      </nav>
    </>
  );
}
