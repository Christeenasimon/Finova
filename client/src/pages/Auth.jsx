import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Mail, Lock, User, ArrowLeft, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';

export default function Auth() {
  const { login, register, verifyEmail, forgotPassword, resetPassword, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Screen modes: 'login' | 'signup' | 'verify' | 'forgot' | 'reset'
  const [mode, setMode] = useState('login');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status/Help notifications
  const [toast, setToast] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already logged in and verified
  useEffect(() => {
    if (user) {
      if (user.isVerified) {
        navigate('/dashboard');
      } else {
        setMode('verify');
      }
    }
  }, [user, navigate]);

  // Handle URL flags (e.g. ?signup=true)
  useEffect(() => {
    if (searchParams.get('signup') === 'true') {
      setMode('signup');
    } else {
      setMode('login');
    }
  }, [searchParams]);

  // Helper to trigger toast
  const triggerToast = (msg, duration = 8000) => {
    setToast(msg);
    setTimeout(() => setToast(null), duration);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return setErrorMsg('All fields are required');
    
    setIsLoading(true);
    setErrorMsg('');
    try {
      const loggedUser = await login(email, password);
      if (loggedUser.isVerified) {
        navigate('/dashboard');
      } else {
        setMode('verify');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) return setErrorMsg('All fields are required');
    
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await register(name, email, password);
      // Success. Registration returns verificationCode
      if (data.verificationCode) {
        triggerToast(`Verification OTP Sent: ${data.verificationCode}. Enter this code below to verify your account.`);
        setMode('verify');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!otpCode) return setErrorMsg('Please enter verification code');

    setIsLoading(true);
    setErrorMsg('');
    try {
      await verifyEmail(otpCode);
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Invalid verification code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!email) return setErrorMsg('Please enter your email');

    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await forgotPassword(email);
      triggerToast(`Password Reset Code: ${data.resetCode}. Enter this code and your new password below.`);
      setMode('reset');
    } catch (err) {
      setErrorMsg(err.message || 'Error checking email');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otpCode || !newPassword) return setErrorMsg('All fields are required');

    setIsLoading(true);
    setErrorMsg('');
    try {
      await resetPassword(email, otpCode, newPassword);
      triggerToast('Password reset successfully! You can login now.');
      setMode('login');
      setPassword('');
      setOtpCode('');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090D16] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* Background radial overlays */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg h-[500px] pointer-events-none z-0">
        <div className="absolute top-[10%] left-[10%] w-[80%] h-[80%] rounded-full bg-finova-emerald/5 blur-[120px] animate-pulse-glow"></div>
      </div>
      
      {/* Toast Alert */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-6 left-6 right-6 md:left-auto md:right-6 glass-card p-4 rounded-xl border-finova-emerald/30 shadow-lg z-50 flex items-start gap-3 max-w-md bg-slate-900"
          >
            <ShieldCheck className="text-finova-emerald flex-shrink-0 mt-0.5" />
            <div className="flex flex-col">
              <span className="font-bold text-sm text-white">System Notification</span>
              <span className="text-xs text-slate-300 mt-1 leading-relaxed">{toast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-md relative z-10">
        
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-finova-emerald to-finova-blue flex items-center justify-center font-bold text-white shadow-neon-emerald">
            F
          </div>
          <span className="font-bold text-2xl tracking-wider text-white">Finova</span>
        </div>

        {/* Card Body */}
        <div className="glass-card rounded-2xl p-8 border-white/5 shadow-2xl relative">
          
          <AnimatePresence mode="wait">
            
            {/* LOGIN SCREEN */}
            {mode === 'login' && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
                  <p className="text-slate-400 text-xs mt-1">Sign in to manage your budgets and savings portfolio.</p>
                </div>

                {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-semibold">{errorMsg}</div>}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Email Address</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@email.com" 
                        className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-slate-200 outline-none focus:border-finova-emerald focus:ring-1 focus:ring-finova-emerald transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-semibold text-slate-400">Password</label>
                      <button 
                        type="button" 
                        onClick={() => setMode('forgot')}
                        className="text-xs text-finova-emerald hover:underline font-semibold"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input 
                        type={showPassword ? 'text' : 'password'} 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••" 
                        className="w-full pl-12 pr-12 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-slate-200 outline-none focus:border-finova-emerald focus:ring-1 focus:ring-finova-emerald transition-all"
                        required
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full py-3.5 mt-6 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isLoading ? 'Signing In...' : 'Sign In'}
                    {!isLoading && <ArrowRight size={16} />}
                  </button>
                </form>

                <div className="text-center mt-6">
                  <span className="text-xs text-slate-500">Don't have an account? </span>
                  <button 
                    onClick={() => { setMode('signup'); setErrorMsg(''); }}
                    className="text-xs text-finova-blue hover:underline font-semibold"
                  >
                    Create Account
                  </button>
                </div>
              </motion.div>
            )}

            {/* SIGNUP SCREEN */}
            {mode === 'signup' && (
              <motion.div
                key="signup"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white">Create Account</h2>
                  <p className="text-slate-400 text-xs mt-1">Get started with a free tier of Finova today.</p>
                </div>

                {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-semibold">{errorMsg}</div>}

                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Full Name</label>
                    <div className="relative">
                      <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe" 
                        className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-slate-200 outline-none focus:border-finova-emerald focus:ring-1 focus:ring-finova-emerald transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Email Address</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@email.com" 
                        className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-slate-200 outline-none focus:border-finova-emerald focus:ring-1 focus:ring-finova-emerald transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Password</label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input 
                        type={showPassword ? 'text' : 'password'} 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••" 
                        className="w-full pl-12 pr-12 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-slate-200 outline-none focus:border-finova-emerald focus:ring-1 focus:ring-finova-emerald transition-all"
                        required
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full py-3.5 mt-6 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isLoading ? 'Creating Account...' : 'Sign Up'}
                    {!isLoading && <ArrowRight size={16} />}
                  </button>
                </form>

                <div className="text-center mt-6">
                  <span className="text-xs text-slate-500">Already have an account? </span>
                  <button 
                    onClick={() => { setMode('login'); setErrorMsg(''); }}
                    className="text-xs text-finova-blue hover:underline font-semibold"
                  >
                    Sign In
                  </button>
                </div>
              </motion.div>
            )}

            {/* VERIFY EMAIL SCREEN */}
            {mode === 'verify' && (
              <motion.div
                key="verify"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="text-finova-emerald" />
                    Verify Email
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">We sent a 6-digit numeric OTP code. Paste it below to unlock access.</p>
                </div>

                {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-semibold">{errorMsg}</div>}

                <form onSubmit={handleVerify} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">6-Digit Verification Code</label>
                    <input 
                      type="text" 
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456" 
                      maxLength="6"
                      className="w-full tracking-[1.5em] text-center font-bold pl-4 py-3.5 bg-white/5 border border-white/5 rounded-xl text-lg text-slate-200 outline-none focus:border-finova-emerald focus:ring-1 focus:ring-finova-emerald transition-all"
                      required
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full py-3.5 mt-6 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isLoading ? 'Verifying...' : 'Verify Code'}
                    {!isLoading && <ArrowRight size={16} />}
                  </button>
                </form>
              </motion.div>
            )}

            {/* FORGOT PASSWORD SCREEN */}
            {mode === 'forgot' && (
              <motion.div
                key="forgot"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <button 
                    onClick={() => { setMode('login'); setErrorMsg(''); }}
                    className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 mb-4 transition-colors"
                  >
                    <ArrowLeft size={12} /> Back to Sign In
                  </button>
                  <h2 className="text-2xl font-bold text-white">Reset Password</h2>
                  <p className="text-slate-400 text-xs mt-1">Enter your registered email and we'll generate a password reset code.</p>
                </div>

                {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-semibold">{errorMsg}</div>}

                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Email Address</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@email.com" 
                        className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-slate-200 outline-none focus:border-finova-emerald focus:ring-1 focus:ring-finova-emerald transition-all"
                        required
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full py-3.5 mt-6 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isLoading ? 'Checking Email...' : 'Send Reset Code'}
                    {!isLoading && <ArrowRight size={16} />}
                  </button>
                </form>
              </motion.div>
            )}

            {/* RESET PASSWORD CONFIRM SCREEN */}
            {mode === 'reset' && (
              <motion.div
                key="reset"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white">Enter New Password</h2>
                  <p className="text-slate-400 text-xs mt-1">Input the reset OTP code sent to your email and define your new login password.</p>
                </div>

                {errorMsg && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-semibold">{errorMsg}</div>}

                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">Reset OTP Code</label>
                    <input 
                      type="text" 
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456" 
                      maxLength="6"
                      className="w-full text-center tracking-[1em] font-bold py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-slate-200 outline-none focus:border-finova-emerald focus:ring-1 focus:ring-finova-emerald transition-all"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400">New Password</label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input 
                        type={showPassword ? 'text' : 'password'} 
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••" 
                        className="w-full pl-12 pr-12 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-slate-200 outline-none focus:border-finova-emerald focus:ring-1 focus:ring-finova-emerald transition-all"
                        required
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full py-3.5 mt-6 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isLoading ? 'Updating...' : 'Update Password'}
                    {!isLoading && <ArrowRight size={16} />}
                  </button>
                </form>
              </motion.div>
            )}

          </AnimatePresence>
          
        </div>
      </div>
      
    </div>
  );
}
