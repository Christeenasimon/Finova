import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { CurrencyProvider } from './context/CurrencyContext';

// Layout & Navigation wrapper
import Layout from './components/Layout';

// View Pages
import LandingPage from './pages/LandingPage';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import ExpenseTracker from './pages/ExpenseTracker';
import BudgetPlanner from './pages/BudgetPlanner';
import SavingsGoals from './pages/SavingsGoals';
import InvestmentTracker from './pages/InvestmentTracker';
import SubscriptionsAndEMIs from './pages/SubscriptionsAndEMIs';
import Reports from './pages/Reports';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <ThemeProvider>
      <CurrencyProvider>
        <AuthProvider>
          <Router>
            <Routes>
              
              {/* Unauthenticated Landing View */}
              <Route path="/" element={<LandingPage />} />
              
              {/* Authentication views */}
              <Route path="/auth" element={<Auth />} />

              {/* Protected Workspace Layout views */}
              <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
              <Route path="/transactions" element={<Layout><ExpenseTracker /></Layout>} />
              <Route path="/budgets" element={<Layout><BudgetPlanner /></Layout>} />
              <Route path="/savings" element={<Layout><SavingsGoals /></Layout>} />
              <Route path="/investments" element={<Layout><InvestmentTracker /></Layout>} />
              <Route path="/recurring" element={<Layout><SubscriptionsAndEMIs /></Layout>} />
              <Route path="/reports" element={<Layout><Reports /></Layout>} />
              <Route path="/admin" element={<Layout><AdminDashboard /></Layout>} />

              {/* Catch-all redirect to Landing */}
              <Route path="*" element={<Navigate to="/" replace />} />

            </Routes>
          </Router>
        </AuthProvider>
      </CurrencyProvider>
    </ThemeProvider>
  );
}
