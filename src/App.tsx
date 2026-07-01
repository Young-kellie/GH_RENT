import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Building2,
  Users,
  Wallet,
  Sparkles,
  Wrench,
  User,
  ShieldAlert,
  HelpCircle,
  RefreshCw,
  TrendingUp,
  AlertCircle,
  Loader2,
  ArrowLeft
} from 'lucide-react';

import { Property, Tenant, Payment, Application, MaintenanceRequest } from './types';
import LandlordDashboard from './components/LandlordDashboard';
import TenantPortal from './components/TenantPortal';
import LoginGateway from './components/LoginGateway';

export default function App() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceRequest[]>([]);

  // Navigation / Auth Context
  const [currentUser, setCurrentUser] = useState<{
    role: 'landlord' | 'tenant' | 'guest';
    tenantId?: string;
    email: string;
    name: string;
  } | null>(() => {
    const saved = localStorage.getItem('kejasmart_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (user: { role: 'landlord' | 'tenant' | 'guest'; tenantId?: string; email: string; name: string }) => {
    setCurrentUser(user);
    localStorage.setItem('kejasmart_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('kejasmart_user');
  };

  // Hydrate all datasets from Express backend APIs
  const refreshAllData = async () => {
    try {
      const [pRes, tRes, payRes, appRes, maintRes] = await Promise.all([
        fetch('/api/properties'),
        fetch('/api/tenants'),
        fetch('/api/payments'),
        fetch('/api/applications'),
        fetch('/api/maintenance'),
      ]);

      if (!pRes.ok || !tRes.ok || !payRes.ok || !appRes.ok || !maintRes.ok) {
        throw new Error('API server failed to respond.');
      }

      const [pData, tData, payData, appData, maintData] = await Promise.all([
        pRes.json(),
        tRes.json(),
        payRes.json(),
        appRes.json(),
        maintRes.json(),
      ]);

      setProperties(pData);
      setTenants(tData);
      setPayments(payData);
      setApplications(appData);
      setMaintenance(maintData);
      setErrorMsg('');
    } catch (err: any) {
      setErrorMsg('Could not establish connection to full-stack server endpoints. Attempting background reconnect...');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  // API Mutator Callbacks
  const handleAddApplication = async (formData: any): Promise<Application> => {
    const res = await fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    if (!res.ok) throw new Error('Failed to submit application');
    const newApp = await res.json();
    setApplications(prev => [newApp, ...prev]);
    return newApp;
  };

  const handleTriggerScreening = async (appId: string) => {
    const res = await fetch(`/api/applications/${appId}/screen`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('AI Screening trigger failed');
    await refreshAllData();
  };

  const handleApproveApplication = (appId: string, tenant: Tenant) => {
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, screeningStatus: 'Approved' } : a));
    setTenants(prev => [...prev, tenant]);
    refreshAllData();
  };

  const handleDeclineApplication = (appId: string) => {
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, screeningStatus: 'Declined' } : a));
    refreshAllData();
  };

  const handleAddOfflinePayment = async (amount: number, tenantId: string, method: string, reference: string, rentMonth: string) => {
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId, amount, method, reference, rentMonth }),
      });
      if (!res.ok) throw new Error('Failed to record payment');
      await refreshAllData();
    } catch (err) {
      alert('Failed to record cash payment');
    }
  };

  const handleAddMaintenance = async (maintData: any) => {
    try {
      const res = await fetch('/api/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(maintData),
      });
      if (!res.ok) throw new Error('Failed to submit maintenance');
      const newMaint = await res.json();
      setMaintenance(prev => [newMaint, ...prev]);
    } catch (err) {
      alert('Failed to log maintenance issue');
    }
  };

  const handleUpdateMaintenanceStatus = async (maintId: string, status: 'Open' | 'In Progress' | 'Resolved') => {
    try {
      const res = await fetch(`/api/maintenance/${maintId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update maintenance status');
      setMaintenance(prev => prev.map(m => m.id === maintId ? { ...m, status } : m));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleAddProperty = async (newProperty: Property) => {
    try {
      const res = await fetch('/api/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProperty),
      });
      if (!res.ok) throw new Error('Failed to register property asset on backend');
      const savedProperty = await res.json();
      setProperties(prev => [...prev, savedProperty]);
    } catch (err) {
      console.error(err);
      alert('Failed to register property asset on full-stack server.');
    }
  };

  return (
    <div className="min-h-screen bg-bronze-950 text-zinc-100 font-sans selection:bg-gold-500 selection:text-zinc-950 pb-16">
      {/* Top Header Workspace Rail */}
      <header className="sticky top-0 z-40 bg-bronze-900/80 backdrop-blur-md border-b border-bronze-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {currentUser && (
              <button
                onClick={handleLogout}
                className="p-2 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer mr-1"
                title="Back to Login / Sign Out"
                aria-label="Back to Login / Sign Out"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="w-9 h-9 bg-gold-500 rounded-xl flex items-center justify-center text-zinc-950 font-bold shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[9px] uppercase font-black tracking-widest text-gold-400 font-display">Sub-Saharan Africa</span>
              <h1 className="font-extrabold text-sm text-zinc-100 tracking-tight leading-none">KejaSmart Underwriting</h1>
            </div>
          </div>

          {/* Profile Badge & Secure Sign Out */}
          {currentUser && (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end text-right">
                <span className="text-[9px] font-black uppercase text-gold-400 leading-none">
                  {currentUser.role === 'landlord' ? 'Landlord (Admin)' : currentUser.role === 'tenant' ? 'Active Tenant' : 'Guest Applicant'}
                </span>
                <span className="text-xs text-zinc-300 font-bold max-w-[150px] truncate mt-0.5">
                  {currentUser.name}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-750 flex items-center justify-center text-zinc-100 font-black text-xs uppercase shadow-inner">
                {currentUser.name.charAt(0)}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={refreshAllData}
              className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
              title="Refresh ledger records"
              id="refresh-all-data-btn"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {errorMsg && (
          <div className="mb-6 p-4 bg-amber-950/20 border border-amber-900/40 text-amber-300 rounded-2xl text-xs flex items-center gap-2 shadow-xs">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 animate-bounce" />
            <span>{errorMsg}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Loader2 className="w-10 h-10 text-gold-500 animate-spin mb-4" />
            <p className="text-sm font-semibold text-zinc-300">Hydrating KejaSmart Rent Engine & APIs...</p>
            <p className="text-xs text-zinc-500 mt-1">Establishing socket tunnels with telecom callbacks.</p>
          </div>
        ) : !currentUser ? (
          <motion.div
            key="login-gateway"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            <LoginGateway tenants={tenants} properties={properties} onLogin={handleLogin} onRefreshAllData={refreshAllData} />
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            {currentUser.role === 'landlord' ? (
              <motion.div
                key="landlord-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <LandlordDashboard
                  properties={properties}
                  tenants={tenants}
                  payments={payments}
                  applications={applications}
                  maintenance={maintenance}
                  onRefreshData={refreshAllData}
                  onApproveApplication={handleApproveApplication}
                  onDeclineApplication={handleDeclineApplication}
                  onUpdateMaintenanceStatus={handleUpdateMaintenanceStatus}
                  onAddProperty={handleAddProperty}
                  onAddOfflinePayment={handleAddOfflinePayment}
                />
              </motion.div>
            ) : (
              <motion.div
                key="tenant-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <TenantPortal
                  tenants={tenants}
                  properties={properties}
                  payments={payments}
                  applications={applications}
                  maintenance={maintenance}
                  onAddApplication={handleAddApplication}
                  onTriggerScreening={handleTriggerScreening}
                  onAddMaintenance={handleAddMaintenance}
                  onRefreshData={refreshAllData}
                  loggedInTenantId={currentUser.tenantId}
                  tenantRole={currentUser.role === 'tenant' ? 'tenant' : 'guest'}
                  onLogout={handleLogout}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>
    </div>
  );
}
