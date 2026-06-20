import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  Sparkles, 
  Cpu, 
  Mic, 
  TrendingUp, 
  Wallet, 
  FileText, 
  Lock, 
  Plus, 
  Minus,
  CheckCircle,
  Menu,
  X
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState('monthly'); // 'monthly' | 'yearly'
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const features = [
    {
      icon: Cpu,
      title: 'AI Smart Insights',
      desc: 'Get customized suggestions, predict next month\'s expenses, and automatically detect anomalous spending spikes.',
      color: 'from-emerald-500 to-teal-500'
    },
    {
      icon: Mic,
      title: 'Voice-Activated Entry',
      desc: 'Simply dictate your expenses (e.g. "Spent 500 on Food") using premium local browser voice recognition.',
      color: 'from-blue-500 to-indigo-500'
    },
    {
      icon: Sparkles,
      title: 'OCR Receipt Scanner',
      desc: 'Scan receipts locally using Tesseract.js. Extract names, categories, and totals automatically.',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Wallet,
      title: 'Budget Planner',
      desc: 'Set category spending caps, track limits, and receive smart alarms when you hit 80% and 100% of allocations.',
      color: 'from-cyan-500 to-sky-500'
    },
    {
      icon: TrendingUp,
      title: 'Investment Portfolio',
      desc: 'Monitor stocks, mutual funds, gold, crypto, and fixed deposits. Track growth and net asset allocations.',
      color: 'from-amber-500 to-orange-500'
    },
    {
      icon: FileText,
      title: 'Statement Reports',
      desc: 'Generate professional reports and export data securely to PDF statement ledgers, Excel worksheets, or CSV lists.',
      color: 'from-rose-500 to-red-500'
    }
  ];

  const testimonials = [
    {
      quote: "Finova completely revolutionized how I manage my income. The category budgets and AI insights make it so easy to save 20%+ more money every single month.",
      author: "Sneha Patel",
      role: "Freelance Designer",
      rating: 5
    },
    {
      quote: "The voice entry is magical. I can add cash purchases on the go in 2 seconds. The glassmorphic UI looks stunning on my desk monitor too.",
      author: "Aditya Roy",
      role: "Lead Software Architect",
      rating: 5
    },
    {
      quote: "I love the investment dashboard. Seeing asset allocations side-by-side with digital subscriptions and EMIs gave me full clarity over my cash flow.",
      author: "Sarah Jenkins",
      role: "Venture Analyst",
      rating: 5
    }
  ];

  const faqs = [
    {
      q: "Does Finova connect to my bank account?",
      a: "No, Finova respects your privacy. We do not require linking bank accounts. You can input transactions manually, through receipt scans (OCR), or using voice dictation."
    },
    {
      q: "How does the AI Insights engine work?",
      a: "Our core calculation models evaluate your saving rates, debt-to-income limits, and budget allocations locally on the backend. This gives you private, instant suggestions. You can also configure an optional Gemini API key to unlock a personalized LLM financial advisor."
    },
    {
      q: "Is my financial data secure?",
      a: "Absolutely. All network communications are encrypted. We implement JWT auth tokens and input rate limits. If our cloud database is disconnected, our local JSON failover securely sandbox-saves your data."
    },
    {
      q: "Can I try the app for free?",
      a: "Yes! The core platform is completely free, including basic transaction logging, budgeting, and dashboard analytics. Upgrading to Pro unlocks OCR, exports, and priority AI advice."
    }
  ];

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 font-sans relative overflow-x-hidden selection:bg-finova-emerald/30">
      
      {/* Background Lights */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[60%] rounded-full bg-finova-emerald/10 blur-[150px] animate-mesh-glow"></div>
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[60%] rounded-full bg-finova-blue/8 blur-[150px] animate-mesh-glow"></div>
        <div className="absolute top-[40%] left-[20%] w-[60%] h-[40%] rounded-full bg-finova-purple/5 blur-[150px] animate-mesh-glow"></div>
      </div>

      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none z-0"></div>

      {/* Header */}
      <header className="relative z-50 max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-finova-emerald to-finova-blue flex items-center justify-center font-bold text-white shadow-neon-emerald">
            F
          </div>
          <span className="font-bold text-2xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-400">
            Finova
          </span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm text-slate-400">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#preview" className="hover:text-white transition-colors">Preview</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          <a href="#faq" className="hover:text-white transition-colors">FAQs</a>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <button 
            onClick={() => navigate('/auth')} 
            className="text-sm font-semibold hover:text-white transition-colors text-slate-300"
          >
            Sign In
          </button>
          <button 
            onClick={() => navigate('/auth?signup=true')} 
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald transition-all transform hover:-translate-y-0.5 text-sm"
          >
            Get Started
          </button>
        </div>

        {/* Mobile menu button */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-slate-400 hover:text-white"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden fixed top-20 left-0 right-0 glass-card mx-6 my-2 rounded-2xl p-6 flex flex-col gap-4 z-50"
          >
            <a 
              href="#features" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-300 hover:text-white text-lg py-2"
            >
              Features
            </a>
            <a 
              href="#preview" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-300 hover:text-white text-lg py-2"
            >
              Preview
            </a>
            <a 
              href="#pricing" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-300 hover:text-white text-lg py-2"
            >
              Pricing
            </a>
            <a 
              href="#faq" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-slate-300 hover:text-white text-lg py-2"
            >
              FAQs
            </a>
            <hr className="border-white/5 my-2" />
            <button 
              onClick={() => { setMobileMenuOpen(false); navigate('/auth'); }}
              className="text-slate-300 hover:text-white font-semibold py-2 text-left"
            >
              Sign In
            </button>
            <button 
              onClick={() => { setMobileMenuOpen(false); navigate('/auth?signup=true'); }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold shadow-neon-emerald"
            >
              Get Started
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-16 md:pt-28 pb-16 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-finova-emerald font-semibold mb-6 shadow-[0_0_15px_rgba(16,185,129,0.15)] animate-float"
        >
          <Sparkles size={12} />
          <span>Intelligent Finance Platform</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-4xl md:text-7xl font-bold tracking-tight text-white max-w-4xl leading-[1.1] mb-6"
        >
          Take Control of Your <br />
          <span className="gradient-text font-extrabold">Financial Future.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-slate-400 md:text-xl max-w-2xl leading-relaxed mb-10"
        >
          Track expenses, plan budgets, analyze spending habits, and achieve your financial goals—all in one intelligent platform.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4 z-20"
        >
          <button 
            onClick={() => navigate('/auth?signup=true')}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-[0_0_30px_rgba(16,185,129,0.3)] transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2"
          >
            Get Started Free
            <ArrowRight size={18} />
          </button>
          <button 
            onClick={() => navigate('/auth')}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2"
          >
            Live Demo
          </button>
        </motion.div>
      </section>

      {/* Interactive Mockup Preview */}
      <section id="preview" className="relative z-10 max-w-5xl mx-auto px-6 py-12 md:py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="glass-card rounded-2xl p-4 md:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-white/10 relative"
        >
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
            </div>
            <span className="text-xs text-slate-500">finova.com/dashboard</span>
            <div className="w-4"></div>
          </div>

          {/* Simple UI Mockup */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card rounded-xl p-4 flex flex-col gap-1 border-white/5">
              <span className="text-xs text-slate-400 font-semibold">Total Balance</span>
              <span className="text-2xl font-bold text-white">₹1,42,850.00</span>
              <span className="text-xs text-finova-emerald">+12.5% vs last month</span>
            </div>
            <div className="glass-card rounded-xl p-4 flex flex-col gap-1 border-white/5">
              <span className="text-xs text-slate-400 font-semibold">Monthly Limit Spent</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">42%</span>
                <span className="text-xs text-slate-400">used</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-finova-emerald to-finova-blue rounded-full" style={{ width: '42%' }}></div>
              </div>
            </div>
            <div className="glass-card rounded-xl p-4 flex flex-col gap-1 border-white/5 border-l-2 border-l-finova-purple">
              <span className="text-xs text-finova-purple font-semibold flex items-center gap-1">
                <Sparkles size={10} /> AI Recommendation
              </span>
              <span className="text-xs text-slate-300 leading-snug">"Canceling inactive subscriptions can increase your savings rate by 4.2%."</span>
            </div>
          </div>

          <div className="mt-4 h-48 md:h-64 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center p-6 text-slate-500 text-xs">
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-end gap-1.5 h-24">
                <div className="w-4 h-12 bg-white/5 rounded-t"></div>
                <div className="w-4 h-16 bg-white/5 rounded-t"></div>
                <div className="w-4 h-8 bg-white/5 rounded-t"></div>
                <div className="w-4 h-20 bg-gradient-to-t from-finova-emerald to-finova-blue rounded-t"></div>
              </div>
              <span>Mock-up Spending Analytics Preview</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-white/5 bg-slate-950/20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Loaded with Future-Proof Tools</h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base">Everything you need to automate bookkeeping, track investments, and optimize monthly targets.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="glass-card rounded-2xl p-6 border-white/5 glass-card-hover"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${feat.color} flex items-center justify-center text-white font-bold mb-6 shadow-md`}>
                  <Icon size={22} />
                </div>
                <h3 className="font-bold text-xl mb-3 text-white">{feat.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feat.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t border-white/5">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">Trusted by Thousands</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div key={idx} className="glass-card rounded-2xl p-6 border-white/5 flex flex-col justify-between">
              <p className="text-slate-300 text-sm leading-relaxed italic mb-6">"{t.quote}"</p>
              <div>
                <h4 className="font-bold text-white">{t.author}</h4>
                <span className="text-xs text-slate-500">{t.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="relative z-10 max-w-5xl mx-auto px-6 py-20 border-t border-white/5">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Simple, Transparent Pricing</h2>
          <p className="text-slate-400 mb-8">Start free, upgrade anytime to unlock OCR scanning and exports.</p>
          
          {/* Toggle */}
          <div className="inline-flex items-center gap-3 p-1 rounded-full bg-white/5 border border-white/10 text-sm font-semibold">
            <button 
              onClick={() => setBillingPeriod('monthly')}
              className={`px-4 py-1.5 rounded-full transition-all ${billingPeriod === 'monthly' ? 'bg-finova-emerald text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
            >
              Monthly
            </button>
            <button 
              onClick={() => setBillingPeriod('yearly')}
              className={`px-4 py-1.5 rounded-full transition-all ${billingPeriod === 'yearly' ? 'bg-finova-emerald text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
            >
              Yearly (Save 20%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Free Tier */}
          <div className="glass-card rounded-2xl p-8 border-white/5 flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 tracking-widest uppercase">Basic Plan</span>
              <h3 className="text-3xl font-bold text-white mt-2">Finova Free</h3>
              <p className="text-slate-400 text-sm mt-3">Essential bookkeeping and manual expense tracking.</p>
              
              <div className="my-8">
                <span className="text-5xl font-bold text-white">₹0</span>
                <span className="text-slate-500 text-sm"> / month</span>
              </div>

              <ul className="space-y-4 text-sm text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-finova-emerald" /> Manual Expense & Income logging</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-finova-emerald" /> Core Dashboard analytics</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-finova-emerald" /> General Monthly budget limits</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-finova-emerald" /> Basic savings goals creation</li>
              </ul>
            </div>

            <button 
              onClick={() => navigate('/auth?signup=true')}
              className="w-full py-3.5 rounded-xl border border-white/10 hover:bg-white/5 transition-all text-white font-semibold mt-10"
            >
              Get Started
            </button>
          </div>

          {/* Pro Tier */}
          <div className="glass-card rounded-2xl p-8 border-finova-emerald/30 bg-gradient-to-b from-finova-emerald/5 to-transparent relative overflow-hidden flex flex-col justify-between shadow-[0_0_40px_rgba(16,185,129,0.08)]">
            <div className="absolute top-0 right-0 bg-finova-emerald text-slate-950 font-bold text-[10px] px-3 py-1 rounded-bl">POPULAR</div>
            <div>
              <span className="text-xs font-semibold text-finova-emerald tracking-widest uppercase">Premium Plan</span>
              <h3 className="text-3xl font-bold text-white mt-2">Finova Pro</h3>
              <p className="text-slate-400 text-sm mt-3">Full automation, invoice scanning, and unlimited summaries.</p>
              
              <div className="my-8">
                <span className="text-5xl font-bold text-white">
                  {billingPeriod === 'monthly' ? '₹499' : '₹3,999'}
                </span>
                <span className="text-slate-500 text-sm"> / {billingPeriod === 'monthly' ? 'month' : 'year'}</span>
              </div>

              <ul className="space-y-4 text-sm text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-finova-emerald" /> OCR Receipt Scanning (Tesseract.js)</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-finova-emerald" /> Local Voice-Activated Entry</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-finova-emerald" /> Unlimited category budgets & forecasts</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-finova-emerald" /> Export statements (PDF, Excel, CSV)</li>
                <li className="flex items-center gap-2"><CheckCircle size={16} className="text-finova-emerald" /> Investment portfolios & Loan trackers</li>
              </ul>
            </div>

            <button 
              onClick={() => navigate('/auth?signup=true')}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-finova-emerald to-finova-blue text-slate-950 font-bold hover:brightness-110 shadow-neon-emerald mt-10"
            >
              Unlock Pro Now
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="relative z-10 max-w-3xl mx-auto px-6 py-20 border-t border-white/5">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="glass-card rounded-xl border-white/5 overflow-hidden transition-all duration-300">
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 flex items-center justify-between text-left font-bold text-white hover:bg-white/5 transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <Minus size={16} className="text-finova-emerald" /> : <Plus size={16} className="text-slate-400" />}
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="p-5 pt-0 text-slate-400 text-sm leading-relaxed border-t border-white/5 bg-slate-950/20">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-12 bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-finova-emerald to-finova-blue flex items-center justify-center font-bold text-white">
              F
            </div>
            <span className="font-bold text-lg tracking-wider">Finova</span>
          </div>

          <div className="text-center md:text-left text-xs text-slate-500">
            © 2026 Finova Inc. All rights reserved. Made by advanced engineering teams.
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <span className="text-slate-700">•</span>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
