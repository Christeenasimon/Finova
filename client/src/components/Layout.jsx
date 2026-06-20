import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';

export default function Layout({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090D16] flex items-center justify-center">
        <div className="relative flex flex-col items-center">
          <div className="w-16 h-16 rounded-full border-t-2 border-r-2 border-finova-emerald animate-spin"></div>
          <div className="w-12 h-12 rounded-full border-b-2 border-l-2 border-finova-blue animate-spin absolute top-2"></div>
          <span className="mt-6 text-sm tracking-widest text-slate-400 animate-pulse font-medium">FINOVA AUTHENTICATING...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 aurora-bg relative">
      {/* Background Animated Gradient Mesh Node */}
      <div className="absolute top-0 left-0 right-0 bottom-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[20%] w-[60%] h-[60%] rounded-full bg-finova-emerald/5 blur-[120px] animate-mesh-glow"></div>
        <div className="absolute -bottom-[20%] -right-[20%] w-[60%] h-[60%] rounded-full bg-finova-purple/5 blur-[120px] animate-mesh-glow"></div>
      </div>

      <Sidebar />

      {/* Main Content Workspace */}
      <main className="relative z-10 min-h-screen md:pl-72 p-4 md:p-8 pt-20 pb-24 md:pt-8 md:pb-8 max-w-7xl mx-auto">
        {children}
      </main>
    </div>
  );
}
