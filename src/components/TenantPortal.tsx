import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Smartphone,
  CreditCard,
  User,
  Wrench,
  Sparkles,
  Building2,
  FileCheck2,
  AlertTriangle,
  Send,
  Loader2,
  PlusCircle,
  Clock,
  CheckCircle,
  FileText,
  BadgeAlert,
  HelpCircle,
  LogOut,
  Wallet,
  ArrowLeft
} from 'lucide-react';
import { Tenant, Property, Payment, Application, MaintenanceRequest, Currency } from '../types';
import PaymentModal from './PaymentModal';

interface TenantPortalProps {
  tenants: Tenant[];
  properties: Property[];
  payments: Payment[];
  applications: Application[];
  maintenance: MaintenanceRequest[];
  onAddApplication: (newApp: any) => Promise<Application>;
  onTriggerScreening: (appId: string) => Promise<void>;
  onAddMaintenance: (newMaint: any) => void;
  onRefreshData: () => void;
  loggedInTenantId?: string;
  tenantRole?: 'tenant' | 'guest';
  onLogout?: () => void;
}

// Realistic statement presets to test Gemini screening capabilities
const PRESET_STATEMENTS = [
  {
    id: 'stmt-good-equity',
    name: '🇰🇪 Equity Bank Statement (Regular Salary - Low Risk)',
    type: 'Bank Statement',
    income: 180000,
    employer: 'Nairobi Hospital',
    text: `
      EQUITY BANK KENYA LTD - CHOGORIA RD BRANCH
      STATEMENT OF ACCOUNT FOR: DR. AMINA OSEI
      PERIOD: 01-MAY-2026 TO 31-MAY-2026
      
      TRANSACTIONS:
      02-MAY CASH DEPOSIT BY CHEQUE - OUTPATIENT SERVICES KES +45,000.00
      05-MAY SALARY CREDITED BY THE NAIROBI HOSPITAL KES +180,000.00 (REF: NAIHOSP/SAL/90124)
      10-MAY ATM WITHDRAWAL KES -20,000.00
      15-MAY MPESA SUPER SWEEP OUT KES -50,000.00
      24-MAY TRANSFER TO SAVINGS KES -40,000.00
      28-MAY DEPOSIT INTEREST KES +1,240.00
      
      TOTAL CREDITS: KES 226,240.00
      TOTAL DEBITS: KES 110,000.00
      CLOSING BALANCE: KES 156,240.00
    `
  },
  {
    id: 'stmt-good-gtbank',
    name: '🇳🇬 GTBank Statement (Lead Tech Engineer - Low Risk)',
    type: 'Bank Statement',
    income: 1200000,
    employer: 'Reliance HMO Ltd',
    text: `
      GUARANTY TRUST BANK PLC - ALAGOMEJI YABA BRANCH
      ACCOUNT NAME: CHINEDU OKAFOR
      STATEMENT PERIOD: MAY 01, 2026 - MAY 31, 2026
      
      HISTORICAL TRANSACTIONS:
      MAY 02 INCOMING DIRECT DEPOSIT / REMOTE SALARY NGN +1,200,000.00 (RELIANCE HEALTH INC)
      MAY 10 DEBIT TRANSACTION - FUEL STATION NGN -25,000.00
      MAY 14 DEBIT TRANSACTION - SUPERMARKET NGN -54,000.00
      MAY 20 OUTGOING WIRE - FAMILY UPKEEP NGN -150,000.00
      MAY 25 PAYSTACK PAYMENT TO AIRTEL NGN -10,000.00
      MAY 29 INTEREST PAYMENT NGN +2,500.00
      
      SUMMARY:
      AVERAGE BALANCE: NGN 980,000.00
      NET INCOME DETECTED: NGN 1,200,000.00
    `
  },
  {
    id: 'stmt-good-momo',
    name: '🇬🇭 MTN Mobile Money Log (Contract Specialist - Low Risk)',
    type: 'Mobile Money Log',
    income: 12000,
    employer: 'Goldfields Ghana Ltd',
    text: `
      MTN MOBILE MONEY RECONCILIATION STATEMENT
      CUSTOMER: EKOW BOATENG
      DATES: 2026-05-01 TO 2026-05-31
      
      SUMMARY LOG:
      01-05 DEPOSIT VIA AGENT #40192 GHS +10,000.00
      03-05 BILL PYMT DSTV GHS -250.00
      05-05 DEPOSIT FROM GOLDFIELDS GHANA GHS +12,000.00
      12-05 SEND MONEY TO MOTHER GHS -1,500.00
      20-05 OUTGOING TO CASH OUT GHS -4,000.00
      25-05 RECEIVED FROM SISTER GHS +1,000.00
      
      TOTAL INCOMING MO-MO CREDITS: GHS 23,000.00
      TOTAL OUTGOING MO-MO TRANSACTIONS: GHS 5,750.00
      CLOSING WALLET BALANCE: GHS 18,340.00
    `
  },
  {
    id: 'stmt-fraud-forged',
    name: '⚠️ Inconsistent Statement (Suspicious/Fraud Risk Test Case)',
    type: 'Bank Statement',
    income: 300000,
    employer: 'Unknown',
    text: `
      CO-OPERATIVE BANK OF KENYA - NKURUMAH RD
      ACCOUNT: JOSHUA KIPROP
      STATEMENT PERIOD: MAY 2026
      
      *INCONSISTENT MATH DETECTED FOR FRAUD VERIFICATION TESTING*
      01-MAY OPENING BALANCE KES 5,000.00
      05-MAY SALARY INFLOW KES +300,000.00 (Font spacing mismatch / altered text)
      10-MAY ATM WITHDRAWAL KES -50,000.00
      20-MAY CASINO SWEEP DEBIT KES -240,000.00 (Suspicious gaming sweep)
      25-MAY CIRCULAR CASH SWEEP BACK KES +50,000.00 (Self-funded loan circular)
      
      TOTAL CREDITS: KES 450,000.00 (Math mismatch: 300K + 50K should be 350K, indicates manual template manipulation)
      CLOSING BALANCE: KES 65,000.00
    `
  }
];

export default function TenantPortal({
  tenants,
  properties,
  payments,
  applications,
  maintenance,
  onAddApplication,
  onTriggerScreening,
  onAddMaintenance,
  onRefreshData,
  loggedInTenantId,
  tenantRole,
  onLogout,
}: TenantPortalProps) {
  // Authentication Mock
  const [selectedTenantId, setSelectedTenantId] = useState<string>(loggedInTenantId || '');
  const [tenantMode, setTenantMode] = useState<'guest' | 'active'>(loggedInTenantId ? 'active' : 'guest');

  // Interactive Payment trigger
  const [activePaymentModalTenant, setActivePaymentModalTenant] = useState<Tenant | null>(null);

  // New Application Form states
  const [appPropId, setAppPropId] = useState(properties[0]?.id || '');
  const [appName, setAppName] = useState('');
  const [appEmail, setAppEmail] = useState('');
  const [appPhone, setAppPhone] = useState('');
  const [appIncome, setAppIncome] = useState('');
  const [appEmployment, setAppEmployment] = useState('');
  const [appProofType, setAppProofType] = useState<'Bank Statement' | 'Pay Slip' | 'Mobile Money Log'>('Bank Statement');
  const [appSelectedPreset, setAppSelectedPreset] = useState(PRESET_STATEMENTS[0].id);
  const [appProofText, setAppProofText] = useState(PRESET_STATEMENTS[0].text);

  // Application processing UI states
  const [submittingApp, setSubmittingApp] = useState(false);
  const [screeningAppId, setScreeningAppId] = useState<string | null>(null);
  const [appSubmittedSuccess, setAppSubmittedSuccess] = useState<Application | null>(null);

  // Maintenance Ticket Form states
  const [maintIssue, setMaintIssue] = useState('');
  const [maintDesc, setMaintDesc] = useState('');
  const [maintPriority, setMaintPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [maintSuccess, setMaintSuccess] = useState(false);

  const activeTenant = tenants.find(t => t.id === selectedTenantId);
  const activeProperty = activeTenant ? properties.find(p => p.id === activeTenant.propertyId) : null;

  // Sync statement text on preset selection
  const handlePresetChange = (presetId: string) => {
    setAppSelectedPreset(presetId);
    const preset = PRESET_STATEMENTS.find(p => p.id === presetId);
    if (preset) {
      setAppProofText(preset.text.trim());
      setAppIncome(preset.income.toString());
      setAppEmployment(`Self-declared income verified via ${preset.employer}`);
      if (preset.type === 'Mobile Money Log') setAppProofType('Mobile Money Log');
      else setAppProofType('Bank Statement');
    }
  };

  // Submit Rent Application
  const handleApplicationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName || !appEmail || !appPhone || !appIncome) return;

    setSubmittingApp(true);
    try {
      const newApp = await onAddApplication({
        propertyId: appPropId,
        applicantName: appName,
        applicantEmail: appEmail,
        applicantPhone: appPhone,
        monthlyIncome: parseFloat(appIncome),
        employmentStatus: appEmployment,
        proofOfIncomeType: appProofType,
        proofOfIncomeText: appProofText,
      });

      setAppSubmittedSuccess(newApp);
      
      // Auto-trigger screening inline to showcase the flow
      setScreeningAppId(newApp.id);
      await onTriggerScreening(newApp.id);
      
      // Clear forms
      setAppName('');
      setAppEmail('');
      setAppPhone('');
    } catch (err) {
      alert('Application failed. Check server endpoints.');
    } finally {
      setSubmittingApp(false);
      setScreeningAppId(null);
    }
  };

  // Submit Maintenance Ticket
  const handleMaintenanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!maintIssue || !maintDesc || !activeTenant) return;

    onAddMaintenance({
      tenantId: activeTenant.id,
      issue: maintIssue,
      description: maintDesc,
      priority: maintPriority,
    });

    setMaintSuccess(true);
    setMaintIssue('');
    setMaintDesc('');
    setTimeout(() => setMaintSuccess(false), 3000);
  };

  const handlePaymentCompleted = (amount: number, method: string, reference: string, month: string) => {
    setActivePaymentModalTenant(null);
    onRefreshData();
  };

  const formatCurrency = (val: number, curr?: Currency) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: curr || activeProperty?.currency || 'KES',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* Role Picker Banner */}
      <div className="bg-zinc-900 rounded-2xl p-6 text-zinc-100 border border-zinc-800 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative pl-16">
        {/* Back Arrow in top-left corner */}
        <button
          onClick={() => {
            if (tenantMode === 'active') {
              setTenantMode('guest');
              setSelectedTenantId('');
            } else if (onLogout) {
              onLogout();
            }
          }}
          className="absolute left-6 top-6 p-2 rounded-full border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850 transition-colors cursor-pointer"
          title="Go Back"
          aria-label="Go Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div>
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full">
            Tenant Space
          </span>
          <h2 className="text-xl font-bold mt-2 flex items-center gap-2 text-zinc-100">
            <Smartphone className="w-5 h-5 text-emerald-400" />
            African Rentals Tenant Hub
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Simulate paying rent with M-Pesa or submit financial statement logs for AI underwriting analysis.
          </p>
        </div>

        {tenantMode === 'guest' ? (
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-stretch sm:items-center">
            {!loggedInTenantId && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400 whitespace-nowrap">Active Tenant Login:</span>
                <select
                  value={selectedTenantId}
                  onChange={(e) => {
                    setSelectedTenantId(e.target.value);
                    if (e.target.value) setTenantMode('active');
                  }}
                  className="rounded-xl border border-zinc-800 py-1.5 px-3 bg-zinc-950 text-zinc-100 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none cursor-pointer"
                >
                  <option value="" className="bg-zinc-950 text-zinc-400">-- Select mock active lease --</option>
                  {tenants.map(t => (
                    <option key={t.id} value={t.id} className="bg-zinc-950 text-zinc-100">
                      🔑 {t.name} ({properties.find(p => p.id === t.propertyId)?.name})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <AnimatePresence mode="wait">
        {/* Guest Applicant Flow */}
        {tenantMode === 'guest' && (
          <motion.div
            key="guest"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left side form */}
            <div className="lg:col-span-7 bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-zinc-850 pb-3">
                <PlusCircle className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-zinc-100 text-sm">Submit Rental Application</h3>
                  <p className="text-[11px] text-zinc-400">Provide personal claims and choose bank statement templates to trigger screening.</p>
                </div>
              </div>

              <form onSubmit={handleApplicationSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Desired Property</label>
                    <select
                      value={appPropId}
                      onChange={(e) => setAppPropId(e.target.value)}
                      className="w-full rounded-xl border border-zinc-850 py-2.5 px-3 bg-zinc-950 text-zinc-100 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
                    >
                      {properties.map(p => (
                        <option key={p.id} value={p.id} className="bg-zinc-950 text-zinc-100">
                          {p.name} ({p.city} - {formatCurrency(p.baseRent, p.currency)}/mo)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={appName}
                      onChange={(e) => setAppName(e.target.value)}
                      placeholder="e.g. Amina Osei"
                      className="w-full rounded-xl border border-zinc-850 py-2.5 px-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={appEmail}
                      onChange={(e) => setAppEmail(e.target.value)}
                      placeholder="e.g. amina@gmail.com"
                      className="w-full rounded-xl border border-zinc-850 py-2.5 px-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={appPhone}
                      onChange={(e) => setAppPhone(e.target.value)}
                      placeholder="e.g. +254 712 345 678"
                      className="w-full rounded-xl border border-zinc-850 py-2.5 px-3 bg-zinc-950 text-zinc-100 text-xs placeholder-zinc-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Preset File/Statement selector */}
                <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10 space-y-3">
                  <div className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>Select Underwriting Document Template</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 leading-relaxed">
                    Underwriting rules verify bank logs against applicant claims. Choose a preset to inspect or audit.
                  </p>
                  <select
                    value={appSelectedPreset}
                    onChange={(e) => handlePresetChange(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 py-2 px-2.5 bg-zinc-900 text-zinc-100 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  >
                    {PRESET_STATEMENTS.map(ps => (
                      <option key={ps.id} value={ps.id} className="bg-zinc-900 text-zinc-100">{ps.name}</option>
                    ))}
                  </select>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-emerald-400 font-bold uppercase">Reported Monthly Income</label>
                      <input
                        type="number"
                        value={appIncome}
                        onChange={(e) => setAppIncome(e.target.value)}
                        className="w-full rounded-lg border border-zinc-800 py-1.5 px-2 bg-zinc-900 text-zinc-100 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-emerald-400 font-bold uppercase">Claimed Employment</label>
                      <input
                        type="text"
                        value={appEmployment}
                        onChange={(e) => setAppEmployment(e.target.value)}
                        className="w-full rounded-lg border border-zinc-800 py-1.5 px-2 bg-zinc-900 text-zinc-100 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Raw statement editor */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1 flex justify-between items-center">
                    <span>Inspect Raw Bank Statement Logs</span>
                    <span className="text-[10px] text-emerald-400 lowercase bg-emerald-500/10 px-2 py-0.5 rounded-full font-bold">
                      Editable Template
                    </span>
                  </label>
                  <textarea
                    rows={8}
                    value={appProofText}
                    onChange={(e) => setAppProofText(e.target.value)}
                    className="w-full rounded-xl border border-zinc-850 py-2 px-3 bg-zinc-950 text-zinc-200 font-mono text-[10px] focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submittingApp}
                  className="w-full rounded-xl py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  {submittingApp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Uploading Statement...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Tenancy Application</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right side status logs */}
            <div className="lg:col-span-5 space-y-4">
              {/* Demo Sandbox guide */}
              <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xs space-y-3">
                <h4 className="font-bold text-zinc-100 text-xs uppercase tracking-wider flex items-center gap-1">
                  <HelpCircle className="w-4 h-4 text-emerald-400" /> Landlord Auditing Sandbox
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Submit any of the preset statements on the left!
                </p>
                <div className="bg-zinc-950 p-3 rounded-xl space-y-2 border border-zinc-850 text-xs">
                  <p className="font-semibold text-zinc-200">How to test:</p>
                  <ol className="list-decimal pl-4 space-y-1.5 text-zinc-400 leading-relaxed">
                    <li>Choose the <strong className="text-emerald-400">⚠️ Inconsistent Statement</strong> template on the left.</li>
                    <li>Submit the application (it takes ~1 second).</li>
                    <li>Go to the top panel, toggle to <strong className="text-emerald-400">Landlord Mode</strong>, click on the <strong className="text-emerald-400">Automated AI Screening</strong> tab.</li>
                    <li>Find your applicant and click <strong className="text-emerald-400">Run Gemini Screening</strong> to see Gemini detect the casino gaming swindles, math mismatches, and flag the application as high risk!</li>
                  </ol>
                </div>
              </div>

              {/* Status checklist */}
              <AnimatePresence>
                {appSubmittedSuccess && (
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-emerald-950/40 border border-emerald-900/60 text-emerald-400 p-5 rounded-2xl shadow-xs space-y-3"
                  >
                    <div className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle className="w-5 h-5 shrink-0" />
                      <h4 className="font-bold text-sm">Application Sent Successfully!</h4>
                    </div>
                    <p className="text-xs text-emerald-500/80 leading-relaxed">
                      Your files have been decrypted and uploaded to the centralized property registry queue.
                    </p>
                    <div className="bg-zinc-950/80 p-3 rounded-xl border border-zinc-850 text-xs text-zinc-300 space-y-1 font-medium">
                      <p>👤 Applicant Name: {appSubmittedSuccess.applicantName}</p>
                      <p>🏢 Targeted Estate: {appSubmittedSuccess.propertyName}</p>
                      <p className="flex items-center gap-1.5 text-emerald-400">
                        {screeningAppId ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                            <span>AI Screening ongoing...</span>
                          </>
                        ) : (
                          <>
                            <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>AI Analysis complete! Toggle Landlord mode to inspect report.</span>
                          </>
                        )}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* Active Tenant Dashboard */}
        {tenantMode === 'active' && activeTenant && activeProperty && (
          <motion.div
            key="active"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Overview Widget */}
            <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1.5">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Property & Unit</span>
                <p className="text-lg font-bold text-zinc-100">{activeProperty.name}</p>
                <p className="text-xs text-zinc-400">Unit Number: {activeTenant.unitNumber} | Address: {activeProperty.address}</p>
                <div className="flex gap-1.5 mt-1">
                  <span className="inline-flex items-center gap-1 bg-gold-500/10 border border-gold-500/20 text-gold-400 px-2 py-0.5 rounded-full text-[10px] font-bold">
                    📍 {activeProperty.city}, {activeProperty.country}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 border-y md:border-y-0 md:border-x border-zinc-800 py-4 md:py-0 md:px-6">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Lease Term</span>
                <p className="text-sm font-semibold text-zinc-300">Active until {activeTenant.leaseEnd}</p>
                <p className="text-xs text-zinc-400">Started on {activeTenant.leaseStart}</p>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Unpaid rent balance</span>
                  <p className={`text-2xl font-black mt-1 ${activeTenant.balance > 0 ? 'text-rose-500 animate-pulse' : 'text-emerald-400'}`}>
                    {formatCurrency(activeTenant.balance)}
                  </p>
                </div>
                {activeTenant.balance > 0 && (
                  <button
                    onClick={() => setActivePaymentModalTenant(activeTenant)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-zinc-950 text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                    id="tenant-pay-rent-btn"
                  >
                    <Wallet className="w-4 h-4 animate-bounce" /> Pay Rent Online
                  </button>
                )}
              </div>
            </div>

            {/* Quick Actions split layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left side: Raising maintenance ticket */}
              <div className="lg:col-span-7 bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-xs space-y-4">
                <div className="flex items-center gap-2 border-b border-zinc-850 pb-3">
                  <Wrench className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="font-bold text-zinc-100 text-sm">Raise Utility Maintenance Ticket</h3>
                    <p className="text-[11px] text-zinc-400">File repair logs directly to estate maintenance technicians.</p>
                  </div>
                </div>

                <form onSubmit={handleMaintenanceSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Issue/Fault Title</label>
                    <input
                      type="text"
                      required
                      value={maintIssue}
                      onChange={(e) => setMaintIssue(e.target.value)}
                      placeholder="e.g. Borehole pump failure or Generator diesel level low"
                      className="w-full rounded-xl border border-zinc-850 py-2.5 px-3 bg-zinc-950 text-zinc-105 placeholder-zinc-700 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Target Priority</label>
                      <select
                        value={maintPriority}
                        onChange={(e) => setMaintPriority(e.target.value as any)}
                        className="w-full rounded-xl border border-zinc-850 py-2.5 px-3 text-xs focus:outline-none bg-zinc-950 text-zinc-100 cursor-pointer"
                      >
                        <option value="Low" className="bg-zinc-900 text-zinc-100">Low (General Upkeep)</option>
                        <option value="Medium" className="bg-zinc-900 text-zinc-100">Medium (Disruptive Fault)</option>
                        <option value="High" className="bg-zinc-900 text-zinc-100">High (Immediate Emergency)</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <p className="text-[10px] text-zinc-500 italic leading-snug">
                        High-priority issues alert are automatically broadcasted to estate managers.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Detailed Fault Description</label>
                    <textarea
                      required
                      rows={4}
                      value={maintDesc}
                      onChange={(e) => setMaintDesc(e.target.value)}
                      placeholder="Please specify unit details, locations, and leaking signs..."
                      className="w-full rounded-xl border border-zinc-850 py-2 px-3 bg-zinc-950 text-zinc-100 placeholder-zinc-700 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    ></textarea>
                  </div>

                  {maintSuccess && (
                    <div className="p-3 bg-emerald-950/40 border border-emerald-900 rounded-lg text-emerald-400 text-xs font-semibold flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Issue filed and routed to property handlers!
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold text-xs shadow-md transition-colors cursor-pointer"
                  >
                    Broadcast Maintenance Request
                  </button>
                </form>
              </div>

              {/* Right side: Payment Receipts ledger for tenant */}
              <div className="lg:col-span-5 bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-xs space-y-4">
                <div className="flex items-center gap-2 border-b border-zinc-850 pb-3">
                  <FileText className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="font-bold text-zinc-100 text-sm">Receipt Ledger Receipts</h3>
                    <p className="text-[11px] text-zinc-400">History of cleared rent payments with digital references.</p>
                  </div>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {payments.filter(p => p.tenantId === activeTenant.id).length === 0 ? (
                    <p className="text-xs text-zinc-500 text-center py-8">No cleared payments registered for this tenancy.</p>
                  ) : (
                    payments
                      .filter(p => p.tenantId === activeTenant.id)
                      .map(p => (
                        <div key={p.id} className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl space-y-1 text-xs">
                          <div className="flex justify-between items-center font-bold">
                            <span className="text-zinc-100">{p.rentMonth}</span>
                            <span className="text-emerald-400">{formatCurrency(p.amount, p.currency)}</span>
                          </div>
                          <div className="flex justify-between text-[10px] text-zinc-400">
                            <span>Ref: <span className="font-mono font-bold text-zinc-300">{p.reference}</span></span>
                            <span className="text-zinc-500">{p.date}</span>
                          </div>
                          <div className="text-[10px] text-zinc-500 font-medium">Paid via {p.method}</div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER PAYMENT MODAL Checkout widget */}
      {activePaymentModalTenant && (
        <PaymentModal
          tenant={activePaymentModalTenant}
          currency={activeProperty?.currency || 'KES'}
          onClose={() => setActivePaymentModalTenant(null)}
          onPaymentSuccess={handlePaymentCompleted}
        />
      )}
    </div>
  );
}
