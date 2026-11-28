import React, { useState, useEffect } from 'react';
import { 
  Wallet, TrendingUp, Calendar, Layers, ShieldCheck, 
  Eye, EyeOff, Plus, CheckCircle, Clock, Trash2,
  LogOut, ArrowRight, ArrowLeft, Lock, Mail, User, Repeat, Users
} from 'lucide-react';
import api from './services/api';
import { appConfig } from './config/app.config';
import SplitwiseTab from './components/SplitwiseTab';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem(appConfig.authStorageKey) || '');
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(appConfig.userStorageKey)) || null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState('personal'); // 'personal' | 'splitwise'
  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentMonth, setCurrentMonth] = useState('2026-11');
  const [records, setRecords] = useState([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState('Subscriptions');
  const [newDate, setNewDate] = useState('2026-11-26');
  const [newStatus, setNewStatus] = useState('paid');
  
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState('monthly');
  const [intervalDays, setIntervalDays] = useState(30);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsSubmitting(true);

    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const payload = authMode === 'login' 
        ? { email: authEmail, password: authPassword } 
        : { name: authName, email: authEmail, phone: authPhone, password: authPassword };

      const res = await api.post(endpoint, payload);
      
      localStorage.setItem(appConfig.authStorageKey, res.data.token);
      localStorage.setItem(appConfig.userStorageKey, JSON.stringify(res.data));
      setToken(res.data.token);
      setUser(res.data);
    } catch (err) {
      setAuthError(err.response?.data?.message || err.message || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(appConfig.authStorageKey);
    localStorage.removeItem(appConfig.userStorageKey);
    setToken('');
    setUser(null);
    setRecords([]);
  };

  useEffect(() => {
    if (!token) return;
    const fetchExpenses = async () => {
      setIsLoadingRecords(true);
      try {
        const res = await api.get(`/expenses?month=${currentMonth}`);
        setRecords(res.data);
      } catch (err) {
        console.error('Failed to load expenses', err);
      } finally {
        setIsLoadingRecords(false);
      }
    };
    fetchExpenses();
  }, [token, currentMonth]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!newTitle || !newAmount) return;

    try {
      const dateObj = new Date(newDate);
      const res = await api.post('/expenses', {
        title: newTitle,
        amount: parseFloat(newAmount),
        category: newCategory,
        date: newDate,
        status: newStatus,
        isRecurring,
        frequency: isRecurring ? frequency : undefined,
        intervalDays: isRecurring && frequency === 'custom_days' ? parseInt(intervalDays, 10) : undefined,
        dueDayOfMonth: dateObj.getDate(),
        dueMonthOfYear: dateObj.getMonth() + 1
      });

      if (res.data.month === currentMonth) {
        setRecords(prev => [...prev, res.data].sort((a, b) => new Date(a.date) - new Date(b.date)));
      }

      setNewTitle('');
      setNewAmount('');
      setIsRecurring(false);
      setFrequency('monthly');
      setIntervalDays(30);
    } catch (err) {
      alert('Failed to save transaction: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await api.patch(`/expenses/${id}/toggle-status`);
      setRecords(records.map(r => r._id === id ? res.data : r));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      setRecords(records.filter(r => r._id !== id));
    } catch (err) {
      alert('Failed to delete transaction');
    }
  };

  const navigateMonth = (step) => {
    const [year, month] = currentMonth.split('-').map(Number);
    const date = new Date(year, month - 1 + step, 1);
    setCurrentMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const paidTotal = records.filter(r => r.type === 'expense' && r.status === 'paid').reduce((a, b) => a + b.amount, 0);
  const upcomingTotal = records.filter(r => r.type === 'expense' && r.status === 'upcoming').reduce((a, b) => a + b.amount, 0);
  const remainingSalary = (user?.salary || 120000) - (paidTotal + upcomingTotal);

  const mask = (val) => privacyMode ? '₹ ••••••' : `₹${Number(val).toLocaleString('en-IN')}`;

  if (!token || !user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-slate-100 font-sans">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-2xl bg-indigo-600/20 text-indigo-400 mb-3 border border-indigo-500/30">
              <Wallet className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">FinFlow Secure Login</h1>
            <p className="text-xs text-slate-400 mt-1">Multi-Tenant Financial Management Suite</p>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'register' && (
              <>
                <div>
                  <label className="text-xs font-semibold text-slate-300">Full Name</label>
                  <div className="relative mt-1">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Saket Kumar"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-sm focus:border-indigo-500 outline-none text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300">Mobile Phone</label>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      required
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-sm focus:border-indigo-500 outline-none text-slate-100"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-300">Email Address</label>
              <div className="relative mt-1">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-sm focus:border-indigo-500 outline-none text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300">Password</label>
              <div className="relative mt-1">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-sm focus:border-indigo-500 outline-none text-slate-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 font-semibold rounded-xl text-sm transition-colors mt-2"
            >
              {isSubmitting ? 'Authenticating...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-400">
            {authMode === 'login' ? (
              <p>
                Don't have an account?{' '}
                <button onClick={() => { setAuthMode('register'); setAuthError(''); }} className="text-indigo-400 hover:underline font-semibold">
                  Sign up
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button onClick={() => { setAuthMode('login'); setAuthError(''); }} className="text-indigo-400 hover:underline font-semibold">
                  Sign in
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 font-sans">
      <header className="max-w-6xl mx-auto flex flex-wrap items-center justify-between pb-6 border-b border-slate-800 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">FinFlow</h1>
            <p className="text-xs text-slate-400">Account: <span className="text-indigo-300 font-medium">{user.email}</span></p>
          </div>
        </div>

        {/* Global Tab Switcher */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 gap-1">
          <button
            onClick={() => setActiveTab('personal')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === 'personal' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Personal Ledger
          </button>
          <button
            onClick={() => setActiveTab('splitwise')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${activeTab === 'splitwise' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Users className="w-3.5 h-3.5" /> Split Groups
          </button>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'personal' && (
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg px-2 py-1">
              <button onClick={() => navigateMonth(-1)} className="p-1 hover:text-indigo-400"><ArrowLeft className="w-4 h-4" /></button>
              <span className="px-3 font-semibold text-sm">{currentMonth}</span>
              <button onClick={() => navigateMonth(1)} className="p-1 hover:text-indigo-400"><ArrowRight className="w-4 h-4" /></button>
            </div>
          )}

          <button 
            onClick={() => setPrivacyMode(!privacyMode)} 
            className="p-2 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800"
            title="Privacy Masking"
          >
            {privacyMode ? <EyeOff className="w-4 h-4 text-amber-400" /> : <Eye className="w-4 h-4 text-slate-300" />}
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600/20 text-rose-300 border border-rose-500/30 rounded-lg text-xs font-semibold hover:bg-rose-600 hover:text-white transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto mt-6">
        {activeTab === 'splitwise' ? (
          <SplitwiseTab user={user} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Monthly Take-Home</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold mt-2 text-emerald-400">{mask(user.salary || 120000)}</div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Outflow (Paid + Upcoming)</span>
                <Calendar className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-bold mt-2 text-indigo-300">{mask(paidTotal + upcomingTotal)}</div>
              <div className="text-xs text-slate-400 mt-1">Paid: {mask(paidTotal)} • Scheduled: {mask(upcomingTotal)}</div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Remaining Runway</span>
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
              </div>
              <div className={`text-2xl font-bold mt-2 ${remainingSalary >= 0 ? 'text-cyan-400' : 'text-rose-500'}`}>
                {mask(remainingSalary)}
              </div>
            </div>

            <div className="md:col-span-2 space-y-4">
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
                <h2 className="text-base font-semibold mb-4 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    Ledger for {currentMonth}
                  </span>
                  <span className="text-xs text-slate-400">{records.length} Transactions</span>
                </h2>

                {isLoadingRecords ? (
                  <div className="py-8 text-center text-xs text-slate-500">Loading your private records...</div>
                ) : records.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">No records found for this month. Add one or switch months.</div>
                ) : (
                  <div className="space-y-2">
                    {records.map(r => (
                      <div key={r._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                        <div className="flex items-center gap-3">
                          <button onClick={() => handleToggleStatus(r._id)} className="p-1">
                            {r.status === 'paid' ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <Clock className="w-5 h-5 text-amber-400" />}
                          </button>
                          <div>
                            <div className="text-sm font-medium flex items-center gap-2">
                              {r.title}
                              {r.isRecurring && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] text-cyan-400 bg-cyan-950/60 border border-cyan-800/50 px-1.5 py-0.2 rounded">
                                  <Repeat className="w-2.5 h-2.5" /> Auto
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400">{r.date} • {r.category}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="text-sm font-bold">{mask(r.amount)}</div>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider ${r.status === 'paid' ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950 text-amber-300'}`}>
                              {r.status}
                            </span>
                          </div>
                          <button onClick={() => handleDelete(r._id)} className="text-slate-600 hover:text-rose-400">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 h-fit">
              <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                Add Expense / Due
              </h2>
              <form onSubmit={handleAddExpense} className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400">Item Name</label>
                  <input 
                    type="text" 
                    value={newTitle} 
                    onChange={(e) => setNewTitle(e.target.value)} 
                    placeholder="e.g. Netflix, Gym, JioFiber, SIP" 
                    className="w-full mt-1 p-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400">Amount (₹)</label>
                  <input 
                    type="number" 
                    value={newAmount} 
                    onChange={(e) => setNewAmount(e.target.value)} 
                    placeholder="499" 
                    className="w-full mt-1 p-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400">Category</label>
                  <select 
                    value={newCategory} 
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full mt-1 p-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100"
                  >
                    <option value="Subscriptions">Subscriptions</option>
                    <option value="Grocery & Essentials">Grocery & Essentials</option>
                    <option value="Bills & Recharge">Bills & Recharge</option>
                    <option value="Investment / SIP">Investment / SIP</option>
                    <option value="Discretionary">Discretionary</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400">Start / Payment Date</label>
                  <input 
                    type="date" 
                    value={newDate} 
                    onChange={(e) => setNewDate(e.target.value)} 
                    className="w-full mt-1 p-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100"
                  />
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={isRecurring} 
                      onChange={(e) => setIsRecurring(e.target.checked)} 
                      className="w-4 h-4 rounded text-indigo-600 bg-slate-950 border-slate-700"
                    />
                    <span className="text-xs font-semibold text-indigo-300 flex items-center gap-1">
                      <Repeat className="w-3.5 h-3.5" /> Make Recurring (Auto-forecast next cycles)
                    </span>
                  </label>

                  {isRecurring && (
                    <div className="mt-3 p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">Frequency Cadence</label>
                        <select
                          value={frequency}
                          onChange={(e) => setFrequency(e.target.value)}
                          className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200"
                        >
                          <option value="monthly">Monthly (Every month on this day)</option>
                          <option value="yearly">Yearly (Once a year on this month/day)</option>
                          <option value="custom_days">Every X Days (e.g., 28-day recharge, 30 days)</option>
                        </select>
                      </div>

                      {frequency === 'custom_days' && (
                        <div>
                          <label className="text-[11px] text-slate-400 block mb-1">Repeat Every (Days)</label>
                          <input 
                            type="number"
                            min="1"
                            value={intervalDays}
                            onChange={(e) => setIntervalDays(e.target.value)}
                            placeholder="28"
                            className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button 
                  type="submit" 
                  className="w-full py-2.5 mt-3 bg-indigo-600 hover:bg-indigo-500 font-semibold rounded-lg text-sm text-white transition-colors"
                >
                  Add Commitment
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
