import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Building2,
  Users,
  User,
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  Smartphone,
  ChevronRight,
  AlertCircle,
  HelpCircle,
  Key,
  Globe,
  Coins,
  Phone,
  UserCheck,
  Compass,
  ArrowLeft
} from 'lucide-react';
import { Tenant, Property } from '../types';

interface LoginGatewayProps {
  tenants: Tenant[];
  properties: Property[];
  onLogin: (user: { role: 'landlord' | 'tenant' | 'guest'; tenantId?: string; email: string; name: string }) => void;
  onRefreshAllData?: () => void;
}

export default function LoginGateway({ tenants, properties, onLogin, onRefreshAllData }: LoginGatewayProps) {
  const [activeTab, setActiveTab] = useState<'landlord' | 'tenant'>('landlord');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  
  // Generic Loading / Error states
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // --- LOGIN STATE ---
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // --- LANDLORD SIGNUP STATE ---
  const [landlordCompany, setLandlordCompany] = useState('');
  const [landlordName, setLandlordName] = useState('');
  const [landlordEmail, setLandlordEmail] = useState('');
  const [landlordPhone, setLandlordPhone] = useState('');
  const [landlordCity, setLandlordCity] = useState('Nairobi');
  const [landlordCurrency, setLandlordCurrency] = useState('KES');
  const [landlordPassword, setLandlordPassword] = useState('');
  const [initialPropertyName, setInitialPropertyName] = useState('');
  const [baseRent, setBaseRent] = useState('45000');

  // --- TENANT SIGNUP STATE ---
  const [tenantName, setTenantName] = useState('');
  const [tenantEmail, setTenantEmail] = useState('');
  const [tenantPhone, setTenantPhone] = useState('');
  const [tenantPropertyId, setTenantPropertyId] = useState(properties[0]?.id || 'prop-1');
  const [tenantUnit, setTenantUnit] = useState('Apartment 3A');
  const [tenantRent, setTenantRent] = useState('55000');
  const [tenantPassword, setTenantPassword] = useState('');

  // Handle Landlord / Tenant Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const endpoint = activeTab === 'landlord' ? '/api/auth/login/landlord' : '/api/auth/login/tenant';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword || 'password' // Fallback to 'password' for easy testing
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      setSuccessMsg('Access authorized! Redirecting to dashboard...');
      setTimeout(() => {
        onLogin(data);
        if (onRefreshAllData) onRefreshAllData();
      }, 800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Landlord Sign Up
  const handleLandlordSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!landlordCompany || !landlordName || !landlordEmail || !landlordPhone || !landlordPassword || !initialPropertyName || !baseRent) {
      setErrorMsg('All registration fields are required.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/auth/signup/landlord', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: landlordCompany,
          adminName: landlordName,
          email: landlordEmail,
          phone: landlordPhone,
          city: landlordCity,
          currency: landlordCurrency,
          password: landlordPassword,
          initialPropertyName,
          baseRent: parseFloat(baseRent)
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create landlord portfolio.');
      }

      setSuccessMsg('Portfolio registered and initial property seeded!');
      setTimeout(() => {
        onLogin(data.user);
        if (onRefreshAllData) onRefreshAllData();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred during portfolio registration.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Tenant Sign Up
  const handleTenantSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantName || !tenantEmail || !tenantPhone || !tenantPropertyId || !tenantUnit || !tenantRent || !tenantPassword) {
      setErrorMsg('All registration fields are required.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/auth/signup/tenant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: tenantName,
          email: tenantEmail,
          phone: tenantPhone,
          propertyId: tenantPropertyId,
          unitNumber: tenantUnit,
          rentAmount: parseFloat(tenantRent),
          password: tenantPassword
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to register tenant lease.');
      }

      setSuccessMsg('Active lease registered! First month invoice generated.');
      setTimeout(() => {
        onLogin(data.user);
        if (onRefreshAllData) onRefreshAllData();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred during tenant registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSelectTenant = (tenant: Tenant) => {
    setLoginEmail(tenant.email);
    setLoginPassword('password');
    setActiveTab('tenant');
    setMode('login');
    setErrorMsg('');
  };

  const handleQuickSelectLandlord = () => {
    setLoginEmail('landlord.com');
    setLoginPassword('password');
    setActiveTab('landlord');
    setMode('login');
    setErrorMsg('');
  };

  const handleGuestEnter = () => {
    onLogin({
      role: 'guest',
      email: 'guest@kejasmart.com',
      name: 'Guest Applicant'
    });
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-md bg-bronze-900/40 rounded-3xl border border-bronze-800/80 p-6 sm:p-8 shadow-2xl relative overflow-hidden backdrop-blur-sm">
        {mode === 'signup' && (
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className="absolute top-4 left-4 p-2 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer z-50"
            title="Back to login"
            aria-label="Back to login"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        {/* Subtle gold glow decorative circles */}
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-gold-500/5 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-gold-500/5 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex flex-col items-center justify-center mb-6 relative z-10 text-center">
          <div className="w-9 h-9 bg-gold-500 rounded-xl flex items-center justify-center text-zinc-950 font-bold shadow-lg mb-2">
            <Building2 className="w-5 h-5" />
          </div>
          <span className="text-[9px] uppercase font-bold tracking-widest text-gold-400 font-display">Property Underwriting</span>
          <h2 className="text-sm font-bold text-zinc-100 tracking-tight mt-0.5">KejaSmart</h2>
        </div>
        
        {/* Switch Tab controls */}
        <div className="flex items-center gap-1 bg-zinc-900 p-1.5 rounded-2xl border border-zinc-850 mb-8">
            <button
              onClick={() => {
                setActiveTab('landlord');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`w-1/2 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'landlord'
                  ? 'bg-zinc-850 text-gold-400 border border-zinc-750/60 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Users className="w-4 h-4 text-gold-400" />
              <span>Landlord Space</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('tenant');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`w-1/2 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'tenant'
                  ? 'bg-zinc-850 text-gold-400 border border-zinc-750/60 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <User className="w-4 h-4 text-gold-400" />
              <span>Tenant & Applicant</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            {mode === 'login' ? (
              <motion.div
                key="login-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-5"
              >
                <div>
                  <h3 className="text-lg font-extrabold text-zinc-100">
                    {activeTab === 'landlord' ? 'Landlord Administration Area' : 'Tenant & Applicant Portal'}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    {activeTab === 'landlord' 
                      ? 'Review applicant screening logs, manage occupancies, and inspect utility tasks.'
                      : 'Submit statement files to run AI underwriting diagnostics or log in directly to pay active rent invoices.'
                    }
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Email Address</label>
                    <div className="relative">
                       <Mail className="absolute left-3 top-3.5 w-4 h-4 text-zinc-500" />
                      <input
                        type="text"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder={activeTab === 'landlord' ? 'landlord@kejasmart.com' : 'tenant@kejasmart.com'}
                        className="w-full rounded-xl border border-zinc-850 py-3 pl-10 pr-4 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-gold-500 focus:border-gold-500 transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">Access Key / Password</label>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3.5 w-4 h-4 text-zinc-500" />
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-zinc-850 py-3 pl-10 pr-4 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-gold-500 focus:border-gold-500 transition-all font-mono"
                      />
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="flex items-center gap-2 p-3 bg-red-950/20 border border-red-900/40 rounded-xl text-xs text-red-400">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {successMsg && (
                    <div className="flex items-center gap-2 p-3 bg-gold-950/20 border border-gold-900/40 rounded-xl text-xs text-gold-400">
                      <ShieldCheck className="w-4 h-4 shrink-0 animate-pulse" />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl py-3 px-4 bg-gold-500 hover:bg-gold-400 text-zinc-950 font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      {loading ? (
                        <span>Verifying Access...</span>
                      ) : (
                        <>
                          <span>Secure Login</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    {activeTab === 'tenant' && (
                      <button
                        type="button"
                        onClick={handleGuestEnter}
                        className="w-full rounded-xl py-3 px-4 bg-zinc-800 border border-zinc-750 hover:bg-zinc-700 text-zinc-100 font-bold text-xs shadow-md flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                      >
                        <Sparkles className="w-4 h-4 text-gold-400" />
                        <span>Apply as Guest</span>
                      </button>
                    )}
                  </div>
                </form>

                {/* Switch to SignUp Toggle */}
                <div className="text-center pt-3 border-t border-zinc-900">
                  <span className="text-xs text-zinc-500">Don't have an active account yet? </span>
                  <button
                    onClick={() => {
                      setMode('signup');
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className="text-xs font-bold text-gold-400 hover:text-gold-300 underline cursor-pointer"
                  >
                    Sign Up & Register First
                  </button>
                </div>

                {/* Demonstration Quick Box */}
                {activeTab === 'tenant' && (
                  <div className="p-4 bg-zinc-900 border border-zinc-850 rounded-2xl space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-gold-400" />
                        Quick demo portals:
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {tenants.slice(0, 4).map(t => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleQuickSelectTenant(t)}
                          className="p-2.5 rounded-xl border border-zinc-850 bg-zinc-950 hover:border-zinc-700 text-left transition-all cursor-pointer flex flex-col"
                        >
                          <span className="text-xs font-bold text-zinc-200 truncate">{t.name}</span>
                          <span className="text-[9px] text-zinc-500 font-mono truncate mt-0.5">{t.email}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              // --- SIGNUP MODE ---
              <motion.div
                key="signup-form"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.15 }}
                className="space-y-5"
              >
                <div className="relative pl-12 min-h-[50px]">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className="absolute left-0 top-0.5 p-2 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                    title="Back to login"
                    aria-label="Back to login"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div>
                    <h3 className="text-lg font-extrabold text-zinc-100">
                      Create {activeTab === 'landlord' ? 'Landlord Portfolio' : 'Active Tenant Account'}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      Please supply every requirement below to build your live secure account.
                    </p>
                  </div>
                </div>

                {activeTab === 'landlord' ? (
                  // --- LANDLORD SIGNUP FORM ---
                  <form onSubmit={handleLandlordSignup} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Company / Portfolio Name</label>
                        <div className="relative">
                          <Building2 className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <input
                            type="text"
                            required
                            value={landlordCompany}
                            onChange={(e) => setLandlordCompany(e.target.value)}
                            placeholder="e.g. AfriRent Properties"
                            className="w-full rounded-xl border border-zinc-850 py-2.5 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-gold-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Admin Owner Full Name</label>
                        <div className="relative">
                          <UserCheck className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <input
                            type="text"
                            required
                            value={landlordName}
                            onChange={(e) => setLandlordName(e.target.value)}
                            placeholder="e.g. Perry Donkellie"
                            className="w-full rounded-xl border border-zinc-850 py-2.5 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-gold-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Official Portfolio Email</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <input
                            type="email"
                            required
                            value={landlordEmail}
                            onChange={(e) => setLandlordEmail(e.target.value)}
                            placeholder="e.g. perry@afrirent.com"
                            className="w-full rounded-xl border border-zinc-850 py-2.5 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-gold-500 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Official Contact Phone</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <input
                            type="text"
                            required
                            value={landlordPhone}
                            onChange={(e) => setLandlordPhone(e.target.value)}
                            placeholder="e.g. +254 712 345 678"
                            className="w-full rounded-xl border border-zinc-850 py-2.5 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-gold-500 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Operational City HQ</label>
                        <div className="relative">
                          <Globe className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <select
                            value={landlordCity}
                            onChange={(e) => setLandlordCity(e.target.value)}
                            className="w-full rounded-xl border border-zinc-850 py-2.5 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-xs focus:outline-none focus:ring-1 focus:ring-gold-500"
                          >
                            <option value="Nairobi" className="bg-zinc-950 text-zinc-100">Nairobi, Kenya</option>
                            <option value="Lagos" className="bg-zinc-950 text-zinc-100">Lagos, Nigeria</option>
                            <option value="Accra" className="bg-zinc-950 text-zinc-100">Accra, Ghana</option>
                            <option value="Johannesburg" className="bg-zinc-950 text-zinc-100">Johannesburg, South Africa</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Base Currency Choice</label>
                        <div className="relative">
                          <Coins className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <select
                            value={landlordCurrency}
                            onChange={(e) => setLandlordCurrency(e.target.value)}
                            className="w-full rounded-xl border border-zinc-850 py-2.5 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-xs focus:outline-none focus:ring-1 focus:ring-gold-500"
                          >
                            <option value="KES" className="bg-zinc-950 text-zinc-100">KES (Kenyan Shilling)</option>
                            <option value="NGN" className="bg-zinc-950 text-zinc-100">NGN (Nigerian Naira)</option>
                            <option value="GHS" className="bg-zinc-950 text-zinc-100">GHS (Ghanaian Cedi)</option>
                            <option value="ZAR" className="bg-zinc-950 text-zinc-100">ZAR (South African Rand)</option>
                            <option value="USD" className="bg-zinc-950 text-zinc-100">USD (United States Dollar)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-zinc-900/80 border border-zinc-850 rounded-xl space-y-2.5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-gold-400 block">Initial Real Estate Property Seed</span>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Property Name</label>
                          <input
                            type="text"
                            required
                            value={initialPropertyName}
                            onChange={(e) => setInitialPropertyName(e.target.value)}
                            placeholder="e.g. Greenwood Heights Suites"
                            className="w-full rounded-lg border border-zinc-800 py-2 px-3 bg-zinc-950 text-zinc-100 text-xs focus:outline-none focus:ring-1 focus:ring-gold-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Avg Base Rent per Unit ({landlordCurrency})</label>
                          <input
                            type="number"
                            required
                            value={baseRent}
                            onChange={(e) => setBaseRent(e.target.value)}
                            placeholder="e.g. 45000"
                            className="w-full rounded-lg border border-zinc-800 py-2 px-3 bg-zinc-950 text-zinc-100 text-xs focus:outline-none focus:ring-1 focus:ring-gold-500 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Access Password / Key</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                        <input
                          type="password"
                          required
                          value={landlordPassword}
                          onChange={(e) => setLandlordPassword(e.target.value)}
                          placeholder="Create secure admin password"
                          className="w-full rounded-xl border border-zinc-850 py-2.5 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-gold-500"
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <div className="flex items-center gap-2 p-3 bg-red-950/20 border border-red-900/40 rounded-xl text-xs text-red-400">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    {successMsg && (
                      <div className="flex items-center gap-2 p-3 bg-gold-950/20 border border-gold-900/40 rounded-xl text-xs text-gold-400">
                        <ShieldCheck className="w-4 h-4 shrink-0 animate-pulse" />
                        <span>{successMsg}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl py-2.5 bg-gold-500 hover:bg-gold-400 text-zinc-950 font-black text-xs shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? 'Creating Portfolio...' : 'Generate Secure Landlord Account'}
                    </button>
                  </form>
                ) : (
                  // --- TENANT SIGNUP FORM ---
                  <form onSubmit={handleTenantSignup} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Your Full Name (ID/Passport)</label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <input
                            type="text"
                            required
                            value={tenantName}
                            onChange={(e) => setTenantName(e.target.value)}
                            placeholder="e.g. Alice Wanjiku"
                            className="w-full rounded-xl border border-zinc-850 py-2.5 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-gold-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Registered Phone Number</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <input
                            type="text"
                            required
                            value={tenantPhone}
                            onChange={(e) => setTenantPhone(e.target.value)}
                            placeholder="e.g. +254 700 112 233"
                            className="w-full rounded-xl border border-zinc-850 py-2.5 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-gold-500 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Contact Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                        <input
                          type="email"
                          required
                          value={tenantEmail}
                          onChange={(e) => setTenantEmail(e.target.value)}
                          placeholder="e.g. alice.wanjiku@gmail.com"
                          className="w-full rounded-xl border border-zinc-850 py-2.5 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-gold-500 font-mono"
                        />
                      </div>
                    </div>

                    <div className="p-3 bg-zinc-900/80 border border-zinc-850 rounded-xl space-y-3">
                      <span className="text-[10px] font-black uppercase tracking-widest text-gold-400 block">Select Target Property Lease Details</span>
                      
                      <div>
                        <label className="block text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Select Leased Property</label>
                        <div className="relative">
                          <Compass className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-zinc-500" />
                          <select
                            value={tenantPropertyId}
                            onChange={(e) => {
                              const propId = e.target.value;
                              setTenantPropertyId(propId);
                              const matched = properties.find(p => p.id === propId);
                              if (matched) {
                                  setTenantRent(matched.baseRent.toString());
                              }
                            }}
                            className="w-full rounded-lg border border-zinc-800 py-2 pl-8 pr-3 bg-zinc-950 text-zinc-105 text-xs focus:outline-none focus:ring-1 focus:ring-gold-500"
                          >
                            {properties.map(p => (
                              <option key={p.id} value={p.id} className="bg-zinc-950 text-zinc-100">
                                {p.name} ({p.city}) - Base Rent {p.currency} {p.baseRent}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Unit / Suite Number</label>
                          <input
                            type="text"
                            required
                            value={tenantUnit}
                            onChange={(e) => setTenantUnit(e.target.value)}
                            placeholder="e.g. Apt 4B"
                            className="w-full rounded-lg border border-zinc-800 py-2 px-3 bg-zinc-950 text-zinc-100 text-xs focus:outline-none focus:ring-1 focus:ring-gold-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Agreed Monthly Rent</label>
                          <input
                            type="number"
                            required
                            value={tenantRent}
                            onChange={(e) => setTenantRent(e.target.value)}
                            placeholder="e.g. 55000"
                            className="w-full rounded-lg border border-zinc-800 py-2 px-3 bg-zinc-950 text-zinc-100 text-xs focus:outline-none focus:ring-1 focus:ring-gold-500 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Secure Account Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                        <input
                          type="password"
                          required
                          value={tenantPassword}
                          onChange={(e) => setTenantPassword(e.target.value)}
                          placeholder="Create password for tenant billing logins"
                          className="w-full rounded-xl border border-zinc-850 py-2.5 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-gold-500"
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <div className="flex items-center gap-2 p-3 bg-red-950/20 border border-red-900/40 rounded-xl text-xs text-red-400">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    {successMsg && (
                      <div className="flex items-center gap-2 p-3 bg-gold-950/20 border border-gold-900/40 rounded-xl text-xs text-gold-400">
                        <ShieldCheck className="w-4 h-4 shrink-0 animate-pulse" />
                        <span>{successMsg}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl py-2.5 bg-gold-500 hover:bg-gold-400 text-zinc-950 font-black text-xs shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? 'Creating Active Lease...' : 'Generate Tenant Lease Account'}
                    </button>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence>
      </div>
    </div>
  );
}
