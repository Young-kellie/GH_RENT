import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Building2,
  Users,
  Wallet,
  FileBadge2,
  AlertTriangle,
  Plus,
  MapPin,
  TrendingUp,
  ExternalLink,
  Clock,
  CheckCircle2,
  XCircle,
  Wrench,
  Search,
  Sparkles,
  DollarSign,
  ChevronRight,
  UserPlus,
  ListFilter,
  Check,
  Loader2,
  FileCheck2,
  Upload,
  Shield,
  FileText,
  Camera,
  CheckSquare,
  Info
} from 'lucide-react';
import { Property, Tenant, Payment, Application, MaintenanceRequest } from '../types';
import ScreeningReportModal from './ScreeningReportModal';

interface LandlordDashboardProps {
  properties: Property[];
  tenants: Tenant[];
  payments: Payment[];
  applications: Application[];
  maintenance: MaintenanceRequest[];
  onRefreshData: () => void;
  onApproveApplication: (appId: string, tenant: Tenant) => void;
  onDeclineApplication: (appId: string) => void;
  onUpdateMaintenanceStatus: (maintId: string, status: 'Open' | 'In Progress' | 'Resolved') => void;
  onAddProperty: (newProperty: Property) => void;
  onAddOfflinePayment: (amount: number, tenantId: string, method: string, reference: string, rentMonth: string) => void;
}

type TabType = 'properties' | 'tenants' | 'screening' | 'payments' | 'maintenance' | 'locations';

export default function LandlordDashboard({
  properties,
  tenants,
  payments,
  applications,
  maintenance,
  onRefreshData,
  onApproveApplication,
  onDeclineApplication,
  onUpdateMaintenanceStatus,
  onAddProperty,
  onAddOfflinePayment,
}: LandlordDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('properties');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('all');
  const [selectedMapPropId, setSelectedMapPropId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals / Form Triggers
  const [showAddPropModal, setShowAddPropModal] = useState(false);
  const [propFormStep, setPropFormStep] = useState<'basic' | 'verification' | 'compliance' | 'media' | 'policies'>('basic');
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [selectedAppForReport, setSelectedAppForReport] = useState<Application | null>(null);
  const [screeningLoadingId, setScreeningLoadingId] = useState<string | null>(null);

  // Form states for new property
  const [newPropName, setNewPropName] = useState('');
  const [newPropCity, setNewPropCity] = useState('');
  const [newPropCountry, setNewPropCountry] = useState('Kenya');
  const [newPropBaseRent, setNewPropBaseRent] = useState('');
  const [newPropUnits, setNewPropUnits] = useState('');
  const [newPropAddress, setNewPropAddress] = useState('');
  const [newPropAmenities, setNewPropAmenities] = useState('');

  // Add-on state fields
  const [newPropVerifIdType, setNewPropVerifIdType] = useState<'Driver License' | 'Passport' | 'National ID' | 'None'>('Driver License');
  const [newPropVerifIdNumber, setNewPropVerifIdNumber] = useState('');
  const [newPropProofType, setNewPropProofType] = useState<'Property Deed' | 'Tax Bill' | 'Utility Bill' | 'None'>('Property Deed');
  const [newPropProofFile, setNewPropProofFile] = useState('');
  const [newPropBusLicense, setNewPropBusLicense] = useState('');

  const [newPropLeadPaint, setNewPropLeadPaint] = useState(false);
  const [newPropEpcRating, setNewPropEpcRating] = useState('A');
  const [newPropSafetyCerts, setNewPropSafetyCerts] = useState('');

  const [newPropPhotosCount, setNewPropPhotosCount] = useState('0');
  const [newPropVideoUrl, setNewPropVideoUrl] = useState('');
  const [newPropVirtualUrl, setNewPropVirtualUrl] = useState('');

  const [newPropMinCredit, setNewPropMinCredit] = useState('0');
  const [newPropIncomeMult, setNewPropIncomeMult] = useState('0');
  const [newPropCustomQuestions, setNewPropCustomQuestions] = useState('');

  const [newPropPetAllowed, setNewPropPetAllowed] = useState(false);
  const [newPropPetDeposit, setNewPropPetDeposit] = useState('0');
  const [newPropPetWeight, setNewPropPetWeight] = useState('0');
  const [newPropPetRent, setNewPropPetRent] = useState('0');
  const [newPropPetText, setNewPropPetText] = useState('');

  const [newPropWaterCovered, setNewPropWaterCovered] = useState(false);
  const [newPropGasCovered, setNewPropGasCovered] = useState(false);
  const [newPropTrashCovered, setNewPropTrashCovered] = useState(false);
  const [newPropElecCovered, setNewPropElecCovered] = useState(false);

  const [newPropAssignedParking, setNewPropAssignedParking] = useState(false);
  const [newPropGarageFees, setNewPropGarageFees] = useState('0');
  const [newPropStorageLocker, setNewPropStorageLocker] = useState(false);
  const [newPropPhotosList, setNewPropPhotosList] = useState<string[]>([]);

  // Form states for record payment
  const [recPayTenantId, setRecPayTenantId] = useState('');
  const [recPayAmount, setRecPayAmount] = useState('');
  const [recPayMethod, setRecPayMethod] = useState<'M-Pesa' | 'MTN MoMo' | 'Card (Paystack)' | 'Bank Transfer (Flutterwave)' | 'Cash'>('Cash');
  const [recPayRef, setRecPayRef] = useState('');
  const [recPayMonth, setRecPayMonth] = useState('June 2026');

  // Filter values based on dropdown selection
  const filteredProperties = selectedPropertyId === 'all'
    ? properties
    : properties.filter(p => p.id === selectedPropertyId);

  const filteredTenants = tenants.filter(t => {
    const matchesProperty = selectedPropertyId === 'all' || t.propertyId === selectedPropertyId;
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProperty && matchesSearch;
  });

  const filteredPayments = payments.filter(p => {
    const matchesProperty = selectedPropertyId === 'all' || p.propertyId === selectedPropertyId;
    const matchesSearch = p.tenantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.reference.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProperty && matchesSearch;
  });

  const filteredApplications = applications.filter(a => {
    const matchesProperty = selectedPropertyId === 'all' || a.propertyId === selectedPropertyId;
    const matchesSearch = a.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          a.applicantEmail.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProperty && matchesSearch;
  });

  const filteredMaintenance = maintenance.filter(m => {
    const matchesProperty = selectedPropertyId === 'all' || m.propertyId === selectedPropertyId;
    const matchesSearch = m.tenantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          m.issue.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProperty && matchesSearch;
  });

  // Analytics Computations
  const [metricCurrency, setMetricCurrency] = useState<'GHS' | 'KES' | 'NGN' | 'ZAR' | 'USD'>('GHS');

  const computedAvgBaseRent = (targetCurr: 'GHS' | 'KES' | 'NGN' | 'ZAR' | 'USD') => {
    if (properties.length === 0) return 0;
    const totalUSD = properties.reduce((acc, p) => {
      let usdVal = p.baseRent;
      if (p.currency === 'KES') usdVal = p.baseRent / 130;
      else if (p.currency === 'NGN') usdVal = p.baseRent / 1500;
      else if (p.currency === 'GHS') usdVal = p.baseRent / 14;
      else if (p.currency === 'ZAR') usdVal = p.baseRent / 18;
      return acc + usdVal;
    }, 0);
    const avgUSD = totalUSD / properties.length;
    if (targetCurr === 'USD') return avgUSD;
    if (targetCurr === 'KES') return avgUSD * 130;
    if (targetCurr === 'NGN') return avgUSD * 1500;
    if (targetCurr === 'GHS') return avgUSD * 14;
    if (targetCurr === 'ZAR') return avgUSD * 18;
    return avgUSD;
  };

  const computedWeightedAvgBaseRent = (targetCurr: 'GHS' | 'KES' | 'NGN' | 'ZAR' | 'USD') => {
    let weightedTotalUSD = 0;
    let totalUnits = 0;
    properties.forEach(p => {
      let usdVal = p.baseRent;
      if (p.currency === 'KES') usdVal = p.baseRent / 130;
      else if (p.currency === 'NGN') usdVal = p.baseRent / 1500;
      else if (p.currency === 'GHS') usdVal = p.baseRent / 14;
      else if (p.currency === 'ZAR') usdVal = p.baseRent / 18;
      weightedTotalUSD += (usdVal * p.totalUnits);
      totalUnits += p.totalUnits;
    });
    if (totalUnits === 0) return 0;
    const avgUSD = weightedTotalUSD / totalUnits;
    if (targetCurr === 'USD') return avgUSD;
    if (targetCurr === 'KES') return avgUSD * 130;
    if (targetCurr === 'NGN') return avgUSD * 1500;
    if (targetCurr === 'GHS') return avgUSD * 14;
    if (targetCurr === 'ZAR') return avgUSD * 18;
    return avgUSD;
  };

  const computedOccupancy = () => {
    const total = properties.reduce((acc, p) => acc + p.totalUnits, 0);
    const occupied = properties.reduce((acc, p) => acc + p.occupiedUnits, 0);
    return total > 0 ? Math.round((occupied / total) * 100) : 0;
  };

  const computedTotalRevenue = () => {
    // Basic aggregation. For realistic displays, convert local currency rough estimates to equivalent USD values
    // KES: 130 KES = 1 USD, NGN: 1500 NGN = 1 USD, GHS: 14 GHS = 1 USD, ZAR: 18 ZAR = 1 USD
    return payments.reduce((acc, p) => {
      let usdVal = p.amount;
      if (p.currency === 'KES') usdVal = p.amount / 130;
      else if (p.currency === 'NGN') usdVal = p.amount / 1500;
      else if (p.currency === 'GHS') usdVal = p.amount / 14;
      else if (p.currency === 'ZAR') usdVal = p.amount / 18;
      return acc + usdVal;
    }, 0);
  };

  const computedArrears = () => {
    return tenants.reduce((acc, t) => {
      const prop = properties.find(p => p.id === t.propertyId);
      let usdVal = t.balance;
      if (prop) {
        if (prop.currency === 'KES') usdVal = t.balance / 130;
        else if (prop.currency === 'NGN') usdVal = t.balance / 1500;
        else if (prop.currency === 'GHS') usdVal = t.balance / 14;
        else if (prop.currency === 'ZAR') usdVal = t.balance / 18;
      }
      return acc + usdVal;
    }, 0);
  };

  // Run automated AI Screening from Landlord view
  const triggerAiScreening = async (appId: string) => {
    setScreeningLoadingId(appId);
    try {
      const res = await fetch(`/api/applications/${appId}/screen`, {
        method: 'POST',
      });
      if (!res.ok) {
        throw new Error('Screening failed');
      }
      onRefreshData();
    } catch (err) {
      alert('AI Screening failed. Please verify your GEMINI_API_KEY in the Secrets panel.');
    } finally {
      setScreeningLoadingId(null);
    }
  };

  // Handle Application approvals
  const handleApprove = async (app: Application) => {
    try {
      const response = await fetch(`/api/applications/${app.id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'Approve' }),
      });
      if (!response.ok) throw new Error('Action failed');
      const data = await response.json();
      
      onApproveApplication(app.id, data.tenant);
      setSelectedAppForReport(null);
      onRefreshData();
    } catch (err) {
      alert('Could not approve lease.');
    }
  };

  const handleDecline = async (app: Application) => {
    try {
      const response = await fetch(`/api/applications/${app.id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'Decline' }),
      });
      if (!response.ok) throw new Error('Action failed');
      
      onDeclineApplication(app.id);
      setSelectedAppForReport(null);
      onRefreshData();
    } catch (err) {
      alert('Could not decline application.');
    }
  };

  // Submit new property
  const handleCreateProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPropName || !newPropBaseRent || !newPropUnits) return;

    const currency: any = newPropCountry === 'Kenya' ? 'KES' : newPropCountry === 'Nigeria' ? 'NGN' : newPropCountry === 'Ghana' ? 'GHS' : 'ZAR';

    const newProp: Property = {
      id: `prop-${Date.now()}`,
      name: newPropName,
      city: newPropCity,
      country: newPropCountry,
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
      totalUnits: parseInt(newPropUnits),
      occupiedUnits: 0,
      currency,
      baseRent: parseFloat(newPropBaseRent),
      address: newPropAddress,
      amenities: newPropAmenities.split(',').map(a => a.trim()),

      // Identity & Ownership Verification
      verificationIdType: newPropVerifIdType,
      verificationIdNumber: newPropVerifIdNumber,
      proofOfOwnershipType: newPropProofType,
      proofOfOwnershipFile: newPropProofFile || 'deed_pending_verification.pdf',
      businessLicense: newPropBusLicense,

      // Legal Disclosures & Compliance
      leadPaintDisclosure: newPropLeadPaint,
      epcRating: newPropEpcRating,
      safetyCertificates: newPropSafetyCerts.split(',').map(c => c.trim()).filter(Boolean),

      // Media & Virtual Assets
      photosCount: parseInt(newPropPhotosCount) || 0,
      videoTourUrl: newPropVideoUrl,
      virtualTourUrl: newPropVirtualUrl,

      // Tenant Screening Requirements
      minCreditScore: parseInt(newPropMinCredit) || 0,
      incomeMultiplier: parseFloat(newPropIncomeMult) || 0,
      customScreeningQuestions: newPropCustomQuestions.split(',').map(q => q.trim()).filter(Boolean),

      // Detailed Policy & Amenity Add-Ons
      petPolicy: {
        allowed: newPropPetAllowed,
        deposit: parseFloat(newPropPetDeposit) || 0,
        weightLimit: parseFloat(newPropPetWeight) || 0,
        monthlyPetRent: parseFloat(newPropPetRent) || 0,
        policyText: newPropPetText
      },
      utilityAllocations: {
        waterCovered: newPropWaterCovered,
        gasCovered: newPropGasCovered,
        trashCovered: newPropTrashCovered,
        electricityCovered: newPropElecCovered
      },
      parkingStorage: {
        assignedParking: newPropAssignedParking,
        garageFees: parseFloat(newPropGarageFees) || 0,
        storageLocker: newPropStorageLocker
      }
    };

    onAddProperty(newProp);
    setShowAddPropModal(false);

    // reset
    setNewPropName('');
    setNewPropCity('');
    setNewPropBaseRent('');
    setNewPropUnits('');
    setNewPropAddress('');
    setNewPropAmenities('');
    setNewPropVerifIdNumber('');
    setNewPropProofFile('');
    setNewPropBusLicense('');
    setNewPropLeadPaint(false);
    setNewPropEpcRating('A');
    setNewPropSafetyCerts('');
    setNewPropPhotosCount('0');
    setNewPropVideoUrl('');
    setNewPropVirtualUrl('');
    setNewPropMinCredit('0');
    setNewPropIncomeMult('0');
    setNewPropCustomQuestions('');
    setNewPropPetAllowed(false);
    setNewPropPetDeposit('0');
    setNewPropPetWeight('0');
    setNewPropPetRent('0');
    setNewPropPetText('');
    setNewPropWaterCovered(false);
    setNewPropGasCovered(false);
    setNewPropTrashCovered(false);
    setNewPropElecCovered(false);
    setNewPropAssignedParking(false);
    setNewPropGarageFees('0');
    setNewPropStorageLocker(false);
    setNewPropPhotosList([]);
  };

  // Submit manual offline payment
  const handleRecordPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recPayTenantId || !recPayAmount) return;

    onAddOfflinePayment(
      parseFloat(recPayAmount),
      recPayTenantId,
      recPayMethod,
      recPayRef || `MAN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      recPayMonth
    );

    setShowAddPaymentModal(false);
    setRecPayAmount('');
    setRecPayRef('');
  };

  return (
    <div className="space-y-6">
      {/* Scope Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-[#0c0c0e] p-4 rounded-2xl border border-zinc-800 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Building2 className="w-5.5 h-5.5 text-emerald-400" />
            Landlord Operations Dashboard
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Manage sub-saharan properties, inspect AI credit screening, and reconcile mobile money ledgers.</p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <ListFilter className="w-4 h-4 text-zinc-500 shrink-0" />
          <select
            value={selectedPropertyId}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className="rounded-xl border border-zinc-800 py-1.5 px-3 bg-zinc-900 text-zinc-100 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none cursor-pointer max-w-xs"
          >
            <option value="all">🌐 All Property Portfolios</option>
            {properties.map(p => (
              <option key={p.id} value={p.id}>
                {p.country === 'Kenya' ? '🇰🇪' : p.country === 'Nigeria' ? '🇳🇬' : p.country === 'Ghana' ? '🇬🇭' : '🇿🇦'} {p.name} ({p.city})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Analytics Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {/* Total Collected */}
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">Collected</span>
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-400 font-semibold tracking-wider block uppercase">Total Invoiced Rev</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-zinc-100">
                ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(computedTotalRevenue())}
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">USD Equiv</span>
            </div>
          </div>
        </div>

        {/* Outstanding Balance */}
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">Outstanding</span>
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-400 font-semibold tracking-wider block uppercase">Tenant Rent Arrears</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-amber-400">
                ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(computedArrears())}
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">USD Equiv</span>
            </div>
          </div>
        </div>

        {/* Occupancy */}
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">Occupied</span>
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-400 font-semibold tracking-wider block uppercase">Portfolio Occupancy</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-zinc-100">{computedOccupancy()}%</span>
              <span className="text-xs text-zinc-500">
                ({properties.reduce((acc, p) => acc + p.occupiedUnits, 0)}/{properties.reduce((acc, p) => acc + p.totalUnits, 0)} Units)
              </span>
            </div>
          </div>
        </div>

        {/* Avg Base Rent / Unit */}
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-start gap-1">
            <div className="p-2.5 rounded-xl bg-gold-500/10 text-gold-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="flex bg-zinc-950 p-0.5 rounded-lg border border-zinc-850 text-[8px] font-bold shrink-0">
              {(['GHS', 'KES', 'NGN', 'ZAR', 'USD'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMetricCurrency(curr);
                  }}
                  className={`px-1 py-0.5 rounded-xs transition-colors cursor-pointer ${
                    metricCurrency === curr 
                      ? 'bg-gold-500/15 text-gold-400' 
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {curr === 'GHS' ? 'GH₵' : curr === 'KES' ? 'KSh' : curr === 'NGN' ? '₦' : curr === 'ZAR' ? 'R' : '$'}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-400 font-semibold tracking-wider block uppercase">Avg Base Rent / Unit</span>
            <div className="flex flex-col mt-1">
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-gold-400">
                  {metricCurrency === 'GHS' ? 'GH₵' : metricCurrency === 'KES' ? 'KSh' : metricCurrency === 'NGN' ? '₦' : metricCurrency === 'ZAR' ? 'R' : '$'}
                  {new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(computedAvgBaseRent(metricCurrency))}
                </span>
                <span className="text-[9px] text-zinc-500 font-mono">Simple Avg</span>
              </div>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-xs font-bold text-zinc-400">
                  {metricCurrency === 'GHS' ? 'GH₵' : metricCurrency === 'KES' ? 'KSh' : metricCurrency === 'NGN' ? '₦' : metricCurrency === 'ZAR' ? 'R' : '$'}
                  {new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(computedWeightedAvgBaseRent(metricCurrency))}
                </span>
                <span className="text-[9px] text-zinc-500 font-mono">Weighted ({properties.reduce((acc, p) => acc + p.totalUnits, 0)} units)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Applications */}
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400">
              <FileBadge2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full">Screener</span>
          </div>
          <div className="mt-4">
            <span className="text-xs text-zinc-400 font-semibold tracking-wider block uppercase">Pending Applicants</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-black text-zinc-100">
                {applications.filter(a => a.screeningStatus === 'Pending' || a.screeningStatus === 'Screening').length}
              </span>
              <span className="text-xs text-rose-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> AI Ready
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-zinc-800 flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'properties', label: 'Properties & Units', icon: Building2 },
          { id: 'locations', label: 'Asset Locations Map', icon: MapPin },
          { id: 'tenants', label: 'Tenants Directory', icon: Users },
          { id: 'screening', label: 'Automated AI Screening', icon: Sparkles },
          { id: 'payments', label: 'Payment Ledger', icon: Wallet },
          { id: 'maintenance', label: 'Maintenance Desk', icon: Wrench },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as TabType);
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-zinc-850 text-gold-400 shadow-xs border border-zinc-800'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-gold-400' : 'text-zinc-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search Input for Current Tab (except Properties/Locations view) */}
      {activeTab !== 'properties' && activeTab !== 'locations' && (
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search by tenant, reference, or description...`}
            className="w-full rounded-xl border border-zinc-800 py-2 pl-9 pr-4 bg-zinc-900 text-zinc-100 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      )}

      {/* Tab Panels */}
      <div>
        <AnimatePresence mode="wait">
          {/* Properties Portfolio Panel */}
          {activeTab === 'properties' && (
            <motion.div
              key="properties"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-zinc-100 text-sm">Portfolio Management ({filteredProperties.length})</h3>
                <button
                  onClick={() => setShowAddPropModal(true)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-zinc-950 text-xs font-bold py-2 px-3.5 rounded-xl shadow-xs flex items-center gap-1 cursor-pointer"
                  id="add-property-btn"
                >
                  <Plus className="w-4 h-4 text-zinc-950" /> Add Property
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProperties.map(prop => (
                  <div key={prop.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="relative h-44 bg-zinc-950">
                        <img src={prop.image} alt={prop.name} className="w-full h-full object-cover" />
                        <div className="absolute top-3 right-3 bg-zinc-950/80 backdrop-blur-xs text-zinc-100 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-zinc-800">
                          {prop.country}
                        </div>
                      </div>
                      <div className="p-5">
                        <h4 className="font-bold text-zinc-100 text-sm">{prop.name}</h4>
                        <p className="text-xs text-zinc-400 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-emerald-400" /> {prop.address}, {prop.city}
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-3 bg-zinc-950 p-3 rounded-xl border border-zinc-850">
                          <div>
                            <span className="text-[9px] uppercase font-semibold text-zinc-500">Monthly Rent</span>
                            <p className="text-xs font-bold text-zinc-200">
                              {new Intl.NumberFormat('en-US', { style: 'currency', currency: prop.currency, maximumFractionDigits: 0 }).format(prop.baseRent)}
                            </p>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase font-semibold text-zinc-500">Occupancy</span>
                            <p className="text-xs font-bold text-zinc-200">
                              {prop.occupiedUnits} / {prop.totalUnits} Units
                            </p>
                          </div>
                        </div>

                        {/* Amenities */}
                        <div className="mt-4">
                          <span className="text-[10px] uppercase font-bold text-zinc-400">Regional Utilities Backups</span>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {prop.amenities.map((am, i) => (
                              <span key={i} className="bg-zinc-800 text-[10px] text-zinc-300 px-2 py-0.5 rounded-md font-medium border border-zinc-700/50">
                                {am}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Compliance & Verification Badge Row */}
                        <div className="mt-4 pt-3 border-t border-zinc-850 space-y-2">
                          <span className="text-[10px] uppercase font-bold text-zinc-400">Compliance & Assets</span>
                          <div className="grid grid-cols-2 gap-2">
                            {/* Verification badge */}
                            <div className="flex items-center gap-1.5 bg-zinc-950 p-1.5 rounded-lg border border-zinc-850/60">
                              <Shield className={`w-3.5 h-3.5 ${prop.verificationIdType && prop.verificationIdType !== 'None' ? 'text-emerald-400' : 'text-zinc-500'}`} />
                              <div className="text-[10px]">
                                <span className="text-zinc-500 block leading-none font-bold uppercase">OWNERSHIP</span>
                                <span className="text-zinc-300 font-bold leading-none">{prop.verificationIdType && prop.verificationIdType !== 'None' ? 'Verified' : 'Pending'}</span>
                              </div>
                            </div>

                            {/* EPC & Disclosure */}
                            <div className="flex items-center gap-1.5 bg-zinc-950 p-1.5 rounded-lg border border-zinc-850/60">
                              <FileText className="w-3.5 h-3.5 text-gold-400" />
                              <div className="text-[10px]">
                                <span className="text-zinc-500 block leading-none font-bold uppercase">EPC RATING</span>
                                <span className="text-zinc-300 font-bold leading-none">Class {prop.epcRating || 'N/A'}</span>
                              </div>
                            </div>
                          </div>

                          {/* Media count & Tours */}
                          <div className="flex items-center justify-between text-[10px] text-zinc-400 bg-zinc-950/40 p-1.5 rounded-lg border border-zinc-850/40">
                            <span className="flex items-center gap-1">
                              <Camera className="w-3 h-3 text-emerald-400" />
                              Photos: <strong className="text-zinc-200">{prop.photosCount || 0}</strong>
                            </span>
                            <span className="flex items-center gap-1">
                              {prop.videoTourUrl ? '📹 Video' : '📹 No Video'}
                            </span>
                            <span className="flex items-center gap-1">
                              {prop.virtualTourUrl ? '🕶️ 3D Tour' : '🕶️ No Tour'}
                            </span>
                          </div>

                          {/* Screening Requirements info line */}
                          <div className="text-[10px] text-zinc-400 bg-emerald-500/5 p-1.5 rounded-lg border border-emerald-500/10 flex items-center justify-between">
                            <span>Income Min: <strong>{prop.incomeMultiplier || 0}x</strong></span>
                            <span>Min Credit: <strong>{prop.minCreditScore || 0}</strong></span>
                            <span>Pets: <strong>{prop.petPolicy?.allowed ? 'Yes' : 'No'}</strong></span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 border-t border-zinc-850 pt-3 flex justify-between items-center bg-zinc-950/40">
                      <span className="text-xs text-zinc-500 font-mono">ID: {prop.id}</span>
                      <button
                        onClick={() => setSelectedPropertyId(prop.id)}
                        className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 focus:outline-none cursor-pointer"
                      >
                        Scope View <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Tenants Panel */}
          {activeTab === 'tenants' && (
            <motion.div
              key="tenants"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-zinc-100 text-sm">Active Leases ({filteredTenants.length})</h3>
                <button
                  onClick={() => setShowAddPaymentModal(true)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-zinc-950 text-xs font-bold py-2 px-3.5 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Wallet className="w-4 h-4 text-zinc-950" /> Record Tenant Payment
                </button>
              </div>

              {filteredTenants.length === 0 ? (
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-8 text-center text-zinc-500 text-xs">
                  No active tenants match the current filters.
                </div>
              ) : (
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 shadow-xs overflow-hidden">
                  <table className="w-full text-left text-xs text-zinc-300">
                    <thead className="bg-zinc-950 border-b border-zinc-850 text-zinc-400 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-3.5">Tenant Name</th>
                        <th className="px-6 py-3.5">Property & Unit</th>
                        <th className="px-6 py-3.5">Contact Line</th>
                        <th className="px-6 py-3.5">Monthly Rent</th>
                        <th className="px-6 py-3.5">Outstanding Balance</th>
                        <th className="px-6 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {filteredTenants.map(tenant => {
                        const prop = properties.find(p => p.id === tenant.propertyId);
                        const displayRent = prop
                           ? new Intl.NumberFormat('en-US', { style: 'currency', currency: prop.currency, maximumFractionDigits: 0 }).format(tenant.rentAmount)
                          : tenant.rentAmount;
                        const displayBal = prop
                          ? new Intl.NumberFormat('en-US', { style: 'currency', currency: prop.currency, maximumFractionDigits: 0 }).format(tenant.balance)
                          : tenant.balance;

                        return (
                          <tr key={tenant.id} className="hover:bg-zinc-850/40 transition-colors">
                            <td className="px-6 py-4 font-semibold text-zinc-100">
                              <div>{tenant.name}</div>
                              <div className="text-[10px] text-zinc-500 font-normal">{tenant.email}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="font-medium text-zinc-200">{prop?.name}</div>
                              <div className="text-[10px] text-zinc-400">Unit: {tenant.unitNumber}</div>
                            </td>
                            <td className="px-6 py-4 font-mono text-[11px] text-zinc-400">
                              {tenant.phone}
                            </td>
                            <td className="px-6 py-4 font-semibold text-zinc-200">
                              {displayRent}
                            </td>
                            <td className={`px-6 py-4 font-bold ${tenant.balance > 0 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
                              {displayBal}
                            </td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-900">
                                {tenant.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {/* AI Tenant Screening Applications Panel */}
          {activeTab === 'screening' && (
            <motion.div
              key="screening"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-zinc-100 text-sm">Tenant Inbound Registry ({filteredApplications.length})</h3>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5 border border-emerald-500/20 shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Gemini AI Engine Active
                </span>
              </div>

              {filteredApplications.length === 0 ? (
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-8 text-center text-zinc-500 text-xs">
                  No applicant screenings matching the scoped filters are currently registered.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {filteredApplications.map(app => (
                    <div key={app.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 shadow-xs flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-zinc-100 text-sm">{app.applicantName}</h4>
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                            app.screeningStatus === 'Approved'
                              ? 'bg-emerald-950 border-emerald-900 text-emerald-400'
                              : app.screeningStatus === 'Declined'
                              ? 'bg-red-950 border-red-900 text-red-400'
                              : app.screeningStatus === 'Screened'
                              ? 'bg-indigo-950 border-indigo-900 text-indigo-400'
                              : app.screeningStatus === 'Screening'
                              ? 'bg-amber-950 border-amber-900 text-amber-400 animate-pulse'
                              : 'bg-zinc-950 border-zinc-850 text-zinc-400'
                          }`}>
                            {app.screeningStatus}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400">
                          Applied for: <span className="font-semibold text-zinc-200">{app.propertyName}</span> | Submitted on {app.dateSubmitted}
                        </p>
                        <div className="text-[11px] text-zinc-400 space-y-0.5">
                          <p>📧 Email: {app.applicantEmail} | 📱 Phone: {app.applicantPhone}</p>
                          <p>💼 Employment Claim: {app.employmentStatus}</p>
                          <p>💵 Self-Reported Income: {new Intl.NumberFormat('en-US').format(app.monthlyIncome)} | Document: {app.proofOfIncomeType}</p>
                        </div>
                      </div>

                      <div className="shrink-0 flex gap-2">
                        {app.screeningStatus === 'Pending' && (
                          <button
                            onClick={() => triggerAiScreening(app.id)}
                            disabled={screeningLoadingId !== null}
                            className="bg-emerald-600 hover:bg-emerald-500 text-zinc-950 text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-zinc-950" /> Run Gemini Screening
                          </button>
                        )}

                        {screeningLoadingId === app.id && (
                          <div className="flex items-center gap-2 bg-emerald-950 border border-emerald-900 text-emerald-400 text-xs font-semibold py-2 px-3.5 rounded-xl">
                            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                            <span>Gemini Analyzing...</span>
                          </div>
                        )}

                        {(app.screeningStatus === 'Screened' || app.screeningStatus === 'Approved' || app.screeningStatus === 'Declined') && app.screeningReport && (
                          <div className="flex gap-2 items-center">
                            <div className="text-right hidden sm:block mr-2">
                              <span className="text-[10px] text-zinc-500 block uppercase font-bold tracking-wider">AI Score</span>
                              <span className={`text-base font-black ${
                                app.screeningReport.score >= 80 ? 'text-emerald-400' : app.screeningReport.score >= 60 ? 'text-amber-400' : 'text-red-400'
                              }`}>
                                {app.screeningReport.score}/100
                              </span>
                            </div>
                            <button
                              onClick={() => setSelectedAppForReport(app)}
                              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold py-2.5 px-4 rounded-xl border border-zinc-700 shadow-xs flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <FileCheck2 className="w-4 h-4 text-emerald-400" /> Inspect Report
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Payment Ledger Panel */}
          {activeTab === 'payments' && (
            <motion.div
              key="payments"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-zinc-100 text-sm">Rent Transactions Log ({filteredPayments.length})</h3>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 rounded-full font-bold py-0.5 border border-emerald-500/20">
                  Secure Callback Logs
                </span>
              </div>

              {filteredPayments.length === 0 ? (
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-8 text-center text-zinc-500 text-xs">
                  No payment entries found matching these criteria.
                </div>
              ) : (
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 shadow-xs overflow-hidden">
                  <table className="w-full text-left text-xs text-zinc-300">
                    <thead className="bg-zinc-950 border-b border-zinc-850 text-zinc-400 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-3.5">Reference ID</th>
                        <th className="px-6 py-3.5">Tenant</th>
                        <th className="px-6 py-3.5">Rent Target Month</th>
                        <th className="px-6 py-3.5">Payment Method</th>
                        <th className="px-6 py-3.5">Amount</th>
                        <th className="px-6 py-3.5">Settlement Status</th>
                        <th className="px-6 py-3.5">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {filteredPayments.map(pay => (
                        <tr key={pay.id} className="hover:bg-zinc-850/40 transition-colors font-medium">
                          <td className="px-6 py-4 font-mono font-bold text-zinc-100 tracking-wider">
                            {pay.reference}
                          </td>
                           <td className="px-6 py-4">
                             <div className="text-zinc-200">{pay.tenantName}</div>
                             <div className="text-[10px] text-zinc-500 font-normal">{pay.propertyName}</div>
                           </td>
                           <td className="px-6 py-4 text-zinc-400">
                             {pay.rentMonth}
                           </td>
                           <td className="px-6 py-4 text-zinc-300">
                             <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                               pay.method === 'M-Pesa'
                                 ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-900'
                                 : pay.method === 'MTN MoMo'
                                 ? 'bg-amber-950/60 text-amber-400 border border-amber-900'
                                 : 'bg-indigo-950/60 text-indigo-400 border border-indigo-900'
                             }`}>
                               {pay.method}
                             </span>
                           </td>
                           <td className="px-6 py-4 font-bold text-zinc-100">
                             {new Intl.NumberFormat('en-US', { style: 'currency', currency: pay.currency, maximumFractionDigits: 0 }).format(pay.amount)}
                           </td>
                           <td className="px-6 py-4">
                             <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-900">
                               <Check className="w-3 h-3 text-emerald-400" /> Settled
                             </span>
                           </td>
                           <td className="px-6 py-4 text-zinc-500 font-mono text-[10px]">
                             {pay.date}
                           </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {/* Maintenance Desk Panel */}
          {activeTab === 'maintenance' && (
            <motion.div
              key="maintenance"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-zinc-100 text-sm">Tenant Maintenance Logs ({filteredMaintenance.length})</h3>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 rounded-full font-bold py-0.5 border border-emerald-500/20">
                  Regional Utility Desk
                </span>
              </div>

              {filteredMaintenance.length === 0 ? (
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-8 text-center text-zinc-500 text-xs">
                  No active maintenance issues match filters.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredMaintenance.map(maint => (
                    <div key={maint.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 shadow-xs space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                              maint.priority === 'High'
                                ? 'bg-red-950/60 border border-red-900 text-red-400'
                                : maint.priority === 'Medium'
                                ? 'bg-amber-950/60 border border-amber-900 text-amber-400'
                                : 'bg-zinc-950 border border-zinc-800 text-zinc-400'
                            }`}>
                              {maint.priority} Priority
                            </span>
                            <h4 className="font-bold text-zinc-100 text-sm mt-1">{maint.issue}</h4>
                          </div>
                          <select
                            value={maint.status}
                            onChange={(e) => onUpdateMaintenanceStatus(maint.id, e.target.value as any)}
                            className="rounded-lg border border-zinc-850 py-1 px-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer bg-zinc-905 text-zinc-100"
                          >
                            <option value="Open">🔴 Open</option>
                            <option value="In Progress">🟡 In Progress</option>
                            <option value="Resolved">🟢 Resolved</option>
                          </select>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">{maint.description}</p>
                      </div>

                      <div className="border-t border-zinc-850 pt-3 flex justify-between items-center text-[10px] text-zinc-500">
                        <div>
                          Tenant: <span className="font-semibold text-zinc-300">{maint.tenantName}</span> ({maint.propertyName}, {maint.unitNumber})
                        </div>
                        <div className="font-mono">{maint.date}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Geographic Locations & Maps Panel */}
          {activeTab === 'locations' && (
            <motion.div
              key="locations"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left Column - Property Select & Interactive Details */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 shadow-xs">
                  <h3 className="font-bold text-zinc-100 text-xs uppercase tracking-widest text-gold-400 mb-4">
                    Select Active Node
                  </h3>
                  <div className="space-y-2.5">
                    <button
                      onClick={() => setSelectedMapPropId('all')}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                        selectedMapPropId === 'all'
                          ? 'bg-gold-500/10 border-gold-500 text-zinc-100'
                          : 'bg-zinc-950 border-zinc-850 text-zinc-400 hover:border-zinc-800'
                      }`}
                    >
                      <div className="w-5 h-5 bg-gold-500 rounded-md shrink-0 flex items-center justify-center text-zinc-950 text-[10px] font-black">
                        🌐
                      </div>
                      <div className="text-xs">
                        <h4 className="font-bold">All Portfolio Nodes</h4>
                        <p className="text-[10px] text-zinc-500 mt-0.5">Nairobi, Lagos, Accra, Johannesburg</p>
                      </div>
                    </button>

                    {properties.map(p => {
                      const isActive = selectedMapPropId === p.id;
                      const flag = p.country === 'Kenya' ? '🇰🇪' : p.country === 'Nigeria' ? '🇳🇬' : p.country === 'Ghana' ? '🇬🇭' : '🇿🇦';
                      return (
                        <button
                          key={p.id}
                          onClick={() => setSelectedMapPropId(p.id)}
                          className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                            isActive
                              ? 'bg-gold-500/10 border-gold-500 text-zinc-100'
                              : 'bg-zinc-950 border-zinc-850 text-zinc-400 hover:border-zinc-800'
                          }`}
                        >
                          <div className="w-5 h-5 bg-zinc-800 border border-zinc-700 rounded-md shrink-0 flex items-center justify-center text-xs">
                            {flag}
                          </div>
                          <div className="text-xs">
                            <h4 className="font-bold truncate max-w-[180px]">{p.name}</h4>
                            <p className="text-[10px] text-zinc-500 mt-0.5">{p.city}, {p.country}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Local Stats Detail */}
                {selectedMapPropId !== 'all' ? (
                  (() => {
                    const matched = properties.find(p => p.id === selectedMapPropId);
                    if (!matched) return null;

                    // Coordinates mapping for visual truth
                    const coords = matched.city === 'Nairobi' ? { lat: '-1.2988° S', lng: '36.7906° E', elevation: '1,795m', hub: 'Westlands (4.2 km)' }
                                 : matched.city === 'Lagos' ? { lat: '6.5178° N', lng: '3.3789° E', elevation: '3m', hub: 'Ikeja Capital (8.1 km)' }
                                 : matched.city === 'Accra' ? { lat: '5.5786° N', lng: '-0.1714° E', elevation: '61m', hub: 'Kotoka Airport (3.0 km)' }
                                 : { lat: '-26.1015° S', lng: '28.0565° E', elevation: '1,680m', hub: 'Sandton Gautrain (1.2 km)' };

                    return (
                      <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 space-y-4">
                        <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wider border-b border-zinc-800 pb-2">
                          Geographic Coordinates
                        </h4>
                        <div className="grid grid-cols-2 gap-3 font-mono">
                          <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-850">
                            <span className="text-[9px] uppercase font-bold text-zinc-500 block">Latitude</span>
                            <span className="text-xs font-bold text-zinc-300">{coords.lat}</span>
                          </div>
                          <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-850">
                            <span className="text-[9px] uppercase font-bold text-zinc-500 block">Longitude</span>
                            <span className="text-xs font-bold text-zinc-300">{coords.lng}</span>
                          </div>
                          <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-850">
                            <span className="text-[9px] uppercase font-bold text-zinc-500 block">Altitude</span>
                            <span className="text-xs font-bold text-zinc-300">{coords.elevation}</span>
                          </div>
                          <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-850">
                            <span className="text-[9px] uppercase font-bold text-zinc-500 block">Main Transit Hub</span>
                            <span className="text-[10px] font-bold text-gold-400 truncate block">{coords.hub}</span>
                          </div>
                        </div>

                        {/* Local backups radar */}
                        <div className="pt-2">
                          <h4 className="text-xs font-bold text-zinc-300 mb-2.5">Regional Utility Backups</h4>
                          <div className="space-y-1.5 text-[11px]">
                            {matched.amenities.map((am, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-zinc-400 bg-zinc-950/60 p-2 rounded-lg border border-zinc-850/40">
                                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-ping shrink-0" />
                                <span>{am}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 text-center text-zinc-500 text-xs">
                    Select a specific property to view detailed GPS coordinates, elevations, and local infrastructure backbones.
                  </div>
                )}
              </div>

              {/* Right Column - Map Visualizer */}
              <div className="lg:col-span-8 space-y-4">
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-4 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[500px]">
                  
                  {/* Decorative map backgrid */}
                  <div className="absolute inset-0 bg-[radial-gradient(#1a1815_1px,transparent_1px)] [background-size:16px_16px] opacity-60"></div>

                  <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-zinc-800 pb-3 mb-4">
                    <div>
                      <h3 className="font-bold text-zinc-100 text-sm">Interactive Geographic Radar</h3>
                      <p className="text-[11px] text-zinc-500">Live plotting of sub-Saharan real estate nodes</p>
                    </div>
                    {selectedMapPropId !== 'all' && (
                      <span className="bg-gold-500/10 border border-gold-500/30 text-gold-400 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono mt-2 sm:mt-0">
                        📍 Node Isolated
                      </span>
                    )}
                  </div>

                  {/* Styled Interactive SVG Map */}
                  <div className="relative z-10 w-full flex-1 min-h-[300px] border border-zinc-800 bg-zinc-950/60 rounded-xl flex items-center justify-center p-4 overflow-hidden">
                    <svg viewBox="0 0 800 500" className="w-full h-full max-h-[400px]">
                      {/* Stylized African Continent Boundaries representation using glowing grid vectors */}
                      <path
                        d="M 280,100 C 350,90 420,110 460,150 C 500,190 540,240 540,280 C 540,310 520,330 500,350 C 470,380 430,420 400,450 C 380,470 360,470 350,450 C 330,410 320,380 300,340 C 280,310 240,290 220,270 C 200,250 180,210 180,180 C 180,140 210,110 280,100 Z"
                        fill="none"
                        stroke="#2c251b"
                        strokeWidth="3"
                        className="animate-pulse"
                      />
                      <path
                        d="M 280,100 C 350,90 420,110 460,150 C 500,190 540,240 540,280 C 540,310 520,330 500,350 C 470,380 430,420 400,450 C 380,470 360,470 350,450 C 330,410 320,380 300,340 C 280,310 240,290 220,270 C 200,250 180,210 180,180 C 180,140 210,110 280,100 Z"
                        fill="url(#african-glow)"
                        opacity="0.15"
                      />

                      {/* Map Grids */}
                      <line x1="100" y1="0" x2="100" y2="500" stroke="#161513" strokeWidth="1" strokeDasharray="5,5" />
                      <line x1="200" y1="0" x2="200" y2="500" stroke="#161513" strokeWidth="1" strokeDasharray="5,5" />
                      <line x1="300" y1="0" x2="300" y2="500" stroke="#161513" strokeWidth="1" strokeDasharray="5,5" />
                      <line x1="400" y1="0" x2="400" y2="500" stroke="#161513" strokeWidth="1" strokeDasharray="5,5" />
                      <line x1="500" y1="0" x2="500" y2="500" stroke="#161513" strokeWidth="1" strokeDasharray="5,5" />
                      <line x1="600" y1="0" x2="600" y2="500" stroke="#161513" strokeWidth="1" strokeDasharray="5,5" />
                      <line x1="700" y1="0" x2="700" y2="500" stroke="#161513" strokeWidth="1" strokeDasharray="5,5" />

                      <line x1="0" y1="100" x2="800" y2="100" stroke="#161513" strokeWidth="1" strokeDasharray="5,5" />
                      <line x1="0" y1="200" x2="800" y2="200" stroke="#161513" strokeWidth="1" strokeDasharray="5,5" />
                      <line x1="0" y1="300" x2="800" y2="300" stroke="#161513" strokeWidth="1" strokeDasharray="5,5" />
                      <line x1="0" y1="400" x2="800" y2="400" stroke="#161513" strokeWidth="1" strokeDasharray="5,5" />

                      {/* Equator Indicator */}
                      <line x1="0" y1="210" x2="800" y2="210" stroke="#3f392f" strokeWidth="1.5" strokeOpacity="0.6" />
                      <text x="30" y="202" fill="#5c5446" className="font-mono text-[8px] uppercase tracking-widest">Equator (0.0000°)</text>

                      {/* Prime Meridian */}
                      <line x1="255" y1="0" x2="255" y2="500" stroke="#3f392f" strokeWidth="1.5" strokeOpacity="0.6" />
                      <text x="262" y="480" fill="#5c5446" className="font-mono text-[8px] uppercase tracking-widest [writing-mode:vertical-lr]">Prime Meridian</text>

                      {/* Definitions for Gradient Glows */}
                      <defs>
                        <radialGradient id="african-glow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#d97706" />
                          <stop offset="100%" stopColor="#1e1b18" />
                        </radialGradient>
                      </defs>

                      {/* Plotting Property Location Nodes */}
                      {[
                        { id: 'prop-1', city: 'Nairobi', label: 'Kilimani Palms Heights', x: 530, y: 220, country: 'Kenya', color: '#f59e0b' },
                        { id: 'prop-2', city: 'Lagos', label: 'Yaba Tech Hub Apts', x: 285, y: 160, country: 'Nigeria', color: '#f59e0b' },
                        { id: 'prop-3', city: 'Accra', label: 'Cantonments Suites', x: 254, y: 168, country: 'Ghana', color: '#f59e0b' },
                        { id: 'prop-4', city: 'Johannesburg', x: 490, y: 400, label: 'Sandton View Ridges', country: 'South Africa', color: '#f59e0b' }
                      ].map(node => {
                        const isSelected = selectedMapPropId === 'all' || selectedMapPropId === node.id;
                        const isFocused = selectedMapPropId === node.id;

                        return (
                          <g
                            key={node.id}
                            onClick={() => setSelectedMapPropId(node.id)}
                            className="cursor-pointer group select-none"
                          >
                            {/* Outer pulsing ring for active nodes */}
                            {isSelected && (
                              <circle
                                cx={node.x}
                                cy={node.y}
                                r={isFocused ? 24 : 14}
                                fill="none"
                                stroke={node.color}
                                strokeWidth="2"
                                className="animate-ping"
                                opacity={isFocused ? 0.6 : 0.2}
                              />
                            )}

                            {/* Inner glow circle */}
                            <circle
                              cx={node.x}
                              cy={node.y}
                              r={isFocused ? 10 : 6}
                              fill={node.color}
                              className="transition-all duration-300"
                              opacity={isSelected ? 1 : 0.2}
                            />

                            {/* Center core point */}
                            <circle
                              cx={node.x}
                              cy={node.y}
                              r={isFocused ? 4 : 2.5}
                              fill="#09090b"
                            />

                            {/* Tooltip text label */}
                            {isSelected && (
                              <g className="opacity-80 group-hover:opacity-100 transition-all">
                                <rect
                                  x={node.x + 12}
                                  y={node.y - 18}
                                  width={130}
                                  height={36}
                                  rx={6}
                                  fill="#0c0c0e"
                                  stroke={isFocused ? '#f59e0b' : '#3f3f46'}
                                  strokeWidth="1.5"
                                />
                                <text
                                  x={node.x + 20}
                                  y={node.y - 6}
                                  fill="#f4f4f5"
                                  className="font-bold text-[9px] tracking-tight"
                                >
                                  {node.city}
                                </text>
                                <text
                                  x={node.x + 20}
                                  y={node.y + 6}
                                  fill="#a1a1aa"
                                  className="text-[8px] font-mono"
                                >
                                  {node.country}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </svg>

                    {/* Mini live overlay compass */}
                    <div className="absolute bottom-3 right-3 bg-zinc-950/90 border border-zinc-850 px-3 py-1.5 rounded-lg text-[9px] font-mono text-zinc-400 flex items-center gap-1.5 backdrop-blur-xs select-none">
                      <span className="w-2 h-2 rounded-full bg-gold-500 inline-block animate-pulse"></span>
                      <span>NODE RESOLUTION DETECTED</span>
                    </div>
                  </div>

                  {/* Node Insights Footer */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-zinc-850 pt-4 bg-zinc-950/20 p-3 rounded-xl">
                    <div className="text-xs">
                      <span className="text-[10px] uppercase font-bold text-zinc-500 block">Active Telemetry</span>
                      <p className="text-zinc-300 font-mono mt-0.5">
                        {selectedMapPropId === 'all' ? 'All Channels Engaged' : `Listening: ${properties.find(p => p.id === selectedMapPropId)?.city}`}
                      </p>
                    </div>
                    <div className="text-xs">
                      <span className="text-[10px] uppercase font-bold text-zinc-500 block">Regional Grid Standard</span>
                      <p className="text-zinc-300 font-mono mt-0.5">WGS84 GPS (±10m)</p>
                    </div>
                    <div className="text-xs">
                      <span className="text-[10px] uppercase font-bold text-zinc-500 block">Asset Grounding</span>
                      <p className="text-zinc-300 font-mono mt-0.5">
                        {selectedMapPropId === 'all' ? `${properties.length} Real Estate Nodes` : '1 Isolator Node'}
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* RENDER MODALS */}
      {/* 1. Add Property Modal */}
      {showAddPropModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-zinc-950 rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden relative border border-zinc-800 flex flex-col my-8"
          >
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-850 bg-zinc-900/50 backdrop-blur-md">
              <div>
                <h3 className="font-bold text-zinc-100 text-lg flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-gold-400" />
                  Register Verified Property Asset
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">Fulfill legal screening, ownership proof, and tenant guidelines</p>
              </div>
              <button 
                onClick={() => {
                  setShowAddPropModal(false);
                  setPropFormStep('basic');
                }} 
                className="text-zinc-400 hover:text-zinc-100 cursor-pointer p-1 rounded-full hover:bg-zinc-800 transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            {/* Stepper Tabs */}
            <div className="px-6 py-3 bg-zinc-900/20 border-b border-zinc-850 grid grid-cols-5 gap-1 text-center select-none overflow-x-auto min-w-max md:min-w-0">
              {[
                { step: 'basic', label: '1. Basic Info', icon: Building2 },
                { step: 'verification', label: '2. Ownership', icon: Shield },
                { step: 'compliance', label: '3. Compliance', icon: FileText },
                { step: 'media', label: '4. Media Assets', icon: Camera },
                { step: 'policies', label: '5. Policies & Screening', icon: CheckSquare },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = propFormStep === item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setPropFormStep(item.step as any)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-bold tracking-tight transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-gold-500/10 text-gold-400 border border-gold-500/30 shadow-sm' 
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-gold-400 animate-pulse' : 'text-zinc-500'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Form */}
            <form onSubmit={handleCreateProperty} className="flex-1 flex flex-col overflow-y-auto">
              <div className="p-6 space-y-5 flex-1 max-h-[60vh] overflow-y-auto">
                
                {/* STEP 1: BASIC INFO */}
                {propFormStep === 'basic' && (
                  <div className="space-y-4">
                    <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 flex gap-2.5 items-start">
                      <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-zinc-300">
                        Start by entering standard location and rental fields. You will be prompted for mandatory identity, 3D daylight photography, and screening constraints on subsequent tabs.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Property Name</label>
                      <input
                        type="text"
                        required
                        value={newPropName}
                        onChange={(e) => setNewPropName(e.target.value)}
                        placeholder="e.g. Kilimani Palms Heights"
                        className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-sm bg-zinc-900 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Country Location</label>
                        <select
                          value={newPropCountry}
                          onChange={(e) => setNewPropCountry(e.target.value)}
                          className="w-full rounded-xl border border-zinc-800 py-2.5 px-3 text-sm bg-zinc-900 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="Kenya">Kenya (KES)</option>
                          <option value="Nigeria">Nigeria (NGN)</option>
                          <option value="Ghana">Ghana (GHS)</option>
                          <option value="South Africa">South Africa (ZAR)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">City</label>
                        <input
                          type="text"
                          required
                          value={newPropCity}
                          onChange={(e) => setNewPropCity(e.target.value)}
                          placeholder="e.g. Nairobi"
                          className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-sm bg-zinc-900 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Base Monthly Rent</label>
                        <input
                          type="number"
                          required
                          value={newPropBaseRent}
                          onChange={(e) => setNewPropBaseRent(e.target.value)}
                          placeholder="e.g. 55000"
                          className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-sm bg-zinc-900 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Total Rentable Units</label>
                        <input
                          type="number"
                          required
                          value={newPropUnits}
                          onChange={(e) => setNewPropUnits(e.target.value)}
                          placeholder="e.g. 15"
                          className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-sm bg-zinc-900 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Street Address</label>
                      <input
                        type="text"
                        required
                        value={newPropAddress}
                        onChange={(e) => setNewPropAddress(e.target.value)}
                        placeholder="e.g. Chania Road, Kilimani"
                        className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-sm bg-zinc-900 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Regional Backup Backbones</label>
                      <input
                        type="text"
                        value={newPropAmenities}
                        onChange={(e) => setNewPropAmenities(e.target.value)}
                        placeholder="comma-separated list e.g. Borehole Water, Shared Diesel Generator"
                        className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-sm bg-zinc-900 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                )}

                {/* STEP 2: IDENTITY & OWNERSHIP VERIFICATION */}
                {propFormStep === 'verification' && (
                  <div className="space-y-4">
                    <div className="border border-zinc-800 bg-zinc-900/40 p-4 rounded-xl space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">Compliance Node</span>
                        <h4 className="text-xs font-bold text-zinc-200">1. Fraud Prevention Screening</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        To maintain direct bank and legal standing, landlords must furnish 2-factor authentication documents and official ownership deeds.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Government-Issued ID</label>
                          <select
                            value={newPropVerifIdType}
                            onChange={(e: any) => setNewPropVerifIdType(e.target.value)}
                            className="w-full rounded-xl border border-zinc-800 py-2 px-2.5 text-xs bg-zinc-950 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          >
                            <option value="Driver License">Driver's License (KYC Approved)</option>
                            <option value="Passport">International Passport (High Trust)</option>
                            <option value="National ID">National Registration Card</option>
                            <option value="None">Skip (Triggers high fraud risk warning)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">ID Serial / Document Number</label>
                          <input
                            type="text"
                            required={newPropVerifIdType !== 'None'}
                            value={newPropVerifIdNumber}
                            onChange={(e) => setNewPropVerifIdNumber(e.target.value)}
                            placeholder="e.g. DL-293028318-K"
                            className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-xs bg-zinc-950 text-zinc-100 placeholder-zinc-700 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="border border-zinc-800 bg-zinc-900/40 p-4 rounded-xl space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="bg-gold-500/10 text-gold-400 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">Property Proof</span>
                        <h4 className="text-xs font-bold text-zinc-200">2. Legal Deeds & Business Registries</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        Upload digital proof of ownership files or state corporation numbers if leasing via a registered limited liability entity.
                      </p>

                      <div className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Proof of Ownership Category</label>
                            <select
                              value={newPropProofType}
                              onChange={(e: any) => setNewPropProofType(e.target.value)}
                              className="w-full rounded-xl border border-zinc-800 py-2 px-2.5 text-xs bg-zinc-950 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            >
                              <option value="Property Deed">Certified Property Deed (Title)</option>
                              <option value="Tax Bill">Recent Property Tax Assessment Receipt</option>
                              <option value="Utility Bill">Municipal Water/Electricity Statement</option>
                              <option value="None">None</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Simulated File Upload</label>
                            <input
                              type="text"
                              value={newPropProofFile}
                              onChange={(e) => setNewPropProofFile(e.target.value)}
                              placeholder="e.g. title_deed_signed_certified.pdf"
                              className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-xs bg-zinc-950 text-zinc-100 placeholder-zinc-700 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Corporate Business License / LLC Registry</label>
                          <input
                            type="text"
                            value={newPropBusLicense}
                            onChange={(e) => setNewPropBusLicense(e.target.value)}
                            placeholder="e.g. RC-LAGOS-88301-B (Required if operating commercial corporate lease)"
                            className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-xs bg-zinc-950 text-zinc-100 placeholder-zinc-750 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: LEGAL DISCLOSURES & COMPLIANCE */}
                {propFormStep === 'compliance' && (
                  <div className="space-y-4">
                    <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-xl space-y-4">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-emerald-400" />
                        <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wider">Environmental & Disclosures Checklist</h4>
                      </div>

                      <div className="flex items-start gap-3 p-3 bg-zinc-950/50 rounded-lg border border-zinc-850">
                        <input
                          type="checkbox"
                          id="leadPaintCheck"
                          checked={newPropLeadPaint}
                          onChange={(e) => setNewPropLeadPaint(e.target.checked)}
                          className="w-4 h-4 mt-0.5 accent-emerald-500 rounded text-zinc-950 focus:ring-0 cursor-pointer"
                        />
                        <label htmlFor="leadPaintCheck" className="text-xs text-zinc-300 cursor-pointer">
                          <strong className="block text-zinc-100 font-bold mb-0.5">Lead-Based Paint Disclosure (Pre-1978 Units)</strong>
                          Confirm built after 1978, or that a signed physical Lead-Based Paint pamphlet and disclosure have been issued to the registrar.
                        </label>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Energy Performance Certificate (EPC) Rating</label>
                          <select
                            value={newPropEpcRating}
                            onChange={(e) => setNewPropEpcRating(e.target.value)}
                            className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-xs bg-zinc-950 text-zinc-100 focus:outline-none"
                          >
                            <option value="A">Class A (highly insulated, carbon neutral)</option>
                            <option value="B">Class B (standard eco modern)</option>
                            <option value="C">Class C (standard residential)</option>
                            <option value="D">Class D (aging insulation structure)</option>
                            <option value="E">Class E (retrofitting required)</option>
                            <option value="F">Class F (high carbon penalties apply)</option>
                            <option value="G">Class G (uninsulated, failure threshold)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Safety Certifications Checklist</label>
                          <input
                            type="text"
                            value={newPropSafetyCerts}
                            onChange={(e) => setNewPropSafetyCerts(e.target.value)}
                            placeholder="comma-separated safety compliance lists"
                            className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-xs bg-zinc-950 text-zinc-100 placeholder-zinc-700 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4: MEDIA & VIRTUAL ASSETS */}
                {propFormStep === 'media' && (
                  <div className="space-y-4">
                    <div className="border border-zinc-800 bg-zinc-900/40 p-4 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <Camera className="w-4 h-4 text-gold-400" />
                          <h4 className="text-xs font-bold text-zinc-200">Natural Daylight Photo Assets</h4>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-extrabold bg-zinc-800 text-zinc-400 border border-zinc-700">
                          {newPropPhotosList.length} Photos Added
                        </span>
                      </div>

                      <p className="text-[11px] text-zinc-400">
                        Listing algorithms prioritize high-resolution daylight media. <strong>At least 10 interior & exterior images</strong> taken under natural daylight are required for verified identity visibility.
                      </p>

                      {/* Mock Drag/Drop Zone */}
                      <div className="border-2 border-dashed border-zinc-800 hover:border-gold-500/50 rounded-xl p-5 text-center bg-zinc-950/60 transition-colors cursor-pointer"
                        onClick={() => {
                          const randNames = [
                            'living_room_balcony_afternoon.jpg', 'guest_bath_granite_details.jpg', 
                            'external_facade_high_sun.jpg', 'fitted_kitchen_electric_hob.jpg',
                            'bedroom_two_built_in_wardrobe.jpg', 'carport_access_gate_daylight.jpg',
                            'borehole_pumping_assembly.jpg', 'rooftop_terrace_view.jpg',
                            'utility_laundry_alcove.jpg', 'backup_diesel_gen_pad.jpg',
                            'swimming_pool_morning.jpg', 'gym_equipment_setup.jpg'
                          ];
                          const unusedName = randNames.find(name => !newPropPhotosList.includes(name)) || `custom_daylight_photo_${newPropPhotosList.length + 1}.jpg`;
                          setNewPropPhotosList(prev => [...prev, unusedName]);
                        }}
                      >
                        <Upload className="w-6 h-6 text-zinc-500 mx-auto mb-1.5" />
                        <span className="text-xs font-bold text-zinc-300 block">Drag daylight photos here or click to simulate upload</span>
                        <span className="text-[10px] text-zinc-500 block mt-0.5">Maximum size: 10MB per image. High-Res JPEG or PNG supported.</span>
                      </div>

                      {/* List of current files */}
                      <div className="space-y-1.5 max-h-36 overflow-y-auto bg-zinc-950 p-2.5 rounded-lg border border-zinc-850">
                        <span className="text-[9px] uppercase font-bold text-zinc-500">Asset Queue ({newPropPhotosList.length} files)</span>
                        <div className="grid grid-cols-2 gap-1.5 pt-1">
                          {newPropPhotosList.map((filename, i) => (
                            <div key={i} className="flex items-center justify-between bg-zinc-900/70 p-1.5 rounded text-[10px] font-mono border border-zinc-850 text-zinc-300">
                              <span className="truncate pr-1">📸 {filename}</span>
                              <button 
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setNewPropPhotosList(prev => prev.filter((_, idx) => idx !== i));
                                }}
                                className="text-red-400 hover:text-red-300 text-xs px-1 hover:bg-zinc-800 rounded"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="border border-zinc-800 bg-zinc-900/40 p-4 rounded-xl space-y-3">
                      <div className="flex items-center gap-2">
                        <Camera className="w-4 h-4 text-emerald-400" />
                        <h4 className="text-xs font-bold text-zinc-200">Video Walkthroughs & 3D Tours</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        Increase listing engagements by attaching full walkthrough video showcase links and interactive 3D floor layout files.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Pre-Recorded Walkthrough (YouTube Link)</label>
                          <input
                            type="text"
                            value={newPropVideoUrl}
                            onChange={(e) => setNewPropVideoUrl(e.target.value)}
                            placeholder="e.g. https://youtube.com/watch?v=demo-video"
                            className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-xs bg-zinc-950 text-zinc-100 placeholder-zinc-700 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">3D Matterport / Virtual Tour URL</label>
                          <input
                            type="text"
                            value={newPropVirtualUrl}
                            onChange={(e) => setNewPropVirtualUrl(e.target.value)}
                            placeholder="e.g. https://my.matterport.com/show/?m=demo"
                            className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-xs bg-zinc-950 text-zinc-100 placeholder-zinc-700 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 5: SCREENING & POLICIES */}
                {propFormStep === 'policies' && (
                  <div className="space-y-4">
                    {/* Minimum tenant criteria */}
                    <div className="border border-zinc-800 bg-zinc-900/40 p-4 rounded-xl space-y-3">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-emerald-400" />
                        <h4 className="text-xs font-bold text-zinc-200">1. Tenant Screening Underwriting Rules</h4>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Minimum Credit Score Limit</label>
                          <input
                            type="number"
                            value={newPropMinCredit}
                            onChange={(e) => setNewPropMinCredit(e.target.value)}
                            placeholder="e.g. 650"
                            className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-xs bg-zinc-950 text-zinc-100 placeholder-zinc-700 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Monthly Income Multiplier</label>
                          <input
                            type="number"
                            step="0.5"
                            value={newPropIncomeMult}
                            onChange={(e) => setNewPropIncomeMult(e.target.value)}
                            placeholder="e.g. 3 (times the rent)"
                            className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-xs bg-zinc-950 text-zinc-100 placeholder-zinc-700 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Custom Application Questions (comma separated)</label>
                        <input
                          type="text"
                          value={newPropCustomQuestions}
                          onChange={(e) => setNewPropCustomQuestions(e.target.value)}
                          placeholder="Employer details, Guarantor details, references..."
                          className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-xs bg-zinc-950 text-zinc-100 placeholder-zinc-700 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Detailed policies */}
                    <div className="border border-zinc-800 bg-zinc-900/40 p-4 rounded-xl space-y-3">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-gold-400" />
                        <h4 className="text-xs font-bold text-zinc-200">2. Detailed Policy Add-Ons</h4>
                      </div>

                      {/* Pet Policy */}
                      <div className="space-y-2 border-b border-zinc-850 pb-3">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-zinc-300">Allow Pet Occupancy?</label>
                          <input
                            type="checkbox"
                            checked={newPropPetAllowed}
                            onChange={(e) => setNewPropPetAllowed(e.target.checked)}
                            className="w-4 h-4 accent-emerald-500 text-zinc-950"
                          />
                        </div>

                        {newPropPetAllowed && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            className="grid grid-cols-3 gap-2.5 pt-1"
                          >
                            <div>
                              <label className="block text-[9px] uppercase text-zinc-500 font-bold mb-0.5">Pet Deposit</label>
                              <input
                                type="number"
                                value={newPropPetDeposit}
                                onChange={(e) => setNewPropPetDeposit(e.target.value)}
                                className="w-full rounded-lg border border-zinc-800 p-1.5 text-xs bg-zinc-950 text-zinc-100"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] uppercase text-zinc-500 font-bold mb-0.5">Max Weight (kg)</label>
                              <input
                                type="number"
                                value={newPropPetWeight}
                                onChange={(e) => setNewPropPetWeight(e.target.value)}
                                className="w-full rounded-lg border border-zinc-800 p-1.5 text-xs bg-zinc-950 text-zinc-100"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] uppercase text-zinc-500 font-bold mb-0.5">Pet Rent / Mo</label>
                              <input
                                type="number"
                                value={newPropPetRent}
                                onChange={(e) => setNewPropPetRent(e.target.value)}
                                className="w-full rounded-lg border border-zinc-800 p-1.5 text-xs bg-zinc-950 text-zinc-100"
                              />
                            </div>
                          </motion.div>
                        )}
                        <input
                          type="text"
                          value={newPropPetText}
                          onChange={(e) => setNewPropPetText(e.target.value)}
                          placeholder="Custom pet rules text"
                          className="w-full rounded-xl border border-zinc-800 py-1.5 px-3 text-xs bg-zinc-950 text-zinc-100 mt-1 placeholder-zinc-700"
                        />
                      </div>

                      {/* Utility Allocations */}
                      <div className="space-y-1.5 border-b border-zinc-850 pb-3 pt-1">
                        <label className="block text-[10px] uppercase font-bold text-zinc-400">Rent-Covered Utilities Allocation</label>
                        <div className="grid grid-cols-4 gap-2">
                          {[
                            { state: newPropWaterCovered, setter: setNewPropWaterCovered, label: 'Water' },
                            { state: newPropGasCovered, setter: setNewPropGasCovered, label: 'Gas' },
                            { state: newPropTrashCovered, setter: setNewPropTrashCovered, label: 'Trash' },
                            { state: newPropElecCovered, setter: setNewPropElecCovered, label: 'Electricity' },
                          ].map((util, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => util.setter(!util.state)}
                              className={`py-1.5 px-2 rounded-lg text-[10px] font-extrabold border transition-all ${
                                util.state 
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                                  : 'bg-zinc-950 text-zinc-500 border-zinc-850 hover:bg-zinc-900'
                              }`}
                            >
                              {util.state ? '✓' : '✗'} {util.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Parking & Storage */}
                      <div className="space-y-2 pt-1">
                        <label className="block text-[10px] uppercase font-bold text-zinc-400">Parking & Storage Rules</label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <button
                            type="button"
                            onClick={() => setNewPropAssignedParking(!newPropAssignedParking)}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-extrabold border transition-all text-left flex justify-between items-center ${
                              newPropAssignedParking 
                                ? 'bg-emerald-500/5 text-emerald-400 border-emerald-500/20' 
                                : 'bg-zinc-950 text-zinc-500 border-zinc-850'
                            }`}
                          >
                            <span>Assigned Parking</span>
                            <span>{newPropAssignedParking ? 'YES' : 'NO'}</span>
                          </button>

                          <div>
                            <input
                              type="number"
                              value={newPropGarageFees}
                              onChange={(e) => setNewPropGarageFees(e.target.value)}
                              placeholder="Garage Fee"
                              className="w-full rounded-lg border border-zinc-800 p-1 text-xs bg-zinc-950 text-zinc-100 placeholder-zinc-750 font-mono"
                            />
                            <span className="text-[8px] font-bold text-zinc-500 block text-center mt-0.5">GARAGE CLICKER FEE</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => setNewPropStorageLocker(!newPropStorageLocker)}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-extrabold border transition-all text-left flex justify-between items-center ${
                              newPropStorageLocker 
                                ? 'bg-emerald-500/5 text-emerald-400 border-emerald-500/20' 
                                : 'bg-zinc-950 text-zinc-500 border-zinc-850'
                            }`}
                          >
                            <span>Storage Locker</span>
                            <span>{newPropStorageLocker ? 'YES' : 'NO'}</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

              </div>

              {/* Footer Actions */}
              <div className="px-6 py-4 border-t border-zinc-850 bg-zinc-900/60 flex justify-between items-center gap-3">
                <div className="text-xs text-zinc-500 font-mono uppercase font-bold">
                  Step {propFormStep === 'basic' ? '1' : propFormStep === 'verification' ? '2' : propFormStep === 'compliance' ? '3' : propFormStep === 'media' ? '4' : '5'} of 5
                </div>

                <div className="flex gap-2">
                  {propFormStep !== 'basic' && (
                    <button
                      type="button"
                      onClick={() => {
                        const idx = ['basic', 'verification', 'compliance', 'media', 'policies'].indexOf(propFormStep);
                        setPropFormStep(['basic', 'verification', 'compliance', 'media', 'policies'][idx - 1] as any);
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer transition-colors"
                    >
                      Back
                    </button>
                  )}

                  {propFormStep !== 'policies' ? (
                    <button
                      type="button"
                      onClick={() => {
                        const idx = ['basic', 'verification', 'compliance', 'media', 'policies'].indexOf(propFormStep);
                        setPropFormStep(['basic', 'verification', 'compliance', 'media', 'policies'][idx + 1] as any);
                      }}
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-gold-500 text-zinc-950 hover:bg-gold-400 cursor-pointer transition-colors"
                    >
                      Next Step
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="px-6 py-2 rounded-xl text-xs font-bold transition-all bg-emerald-600 hover:bg-emerald-500 text-zinc-950 shadow-md cursor-pointer"
                    >
                      Finalize & Provision Asset
                    </button>
                  )}
                </div>
              </div>

            </form>
          </motion.div>
        </div>
      )}

      {/* 2. Record Cash Payment Modal */}
      {showAddPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-zinc-950 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative border border-zinc-800"
          >
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-850 bg-zinc-900">
              <h3 className="font-bold text-zinc-100 text-base">Record Offline Rent Payment</h3>
              <button onClick={() => setShowAddPaymentModal(false)} className="text-zinc-400 hover:text-zinc-100 cursor-pointer">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRecordPaymentSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Select Tenant</label>
                <select
                  required
                  value={recPayTenantId}
                  onChange={(e) => {
                    setRecPayTenantId(e.target.value);
                    const t = tenants.find(ten => ten.id === e.target.value);
                    if (t) setRecPayAmount(t.balance.toString());
                  }}
                  className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-zinc-900 text-zinc-100"
                >
                  <option value="" className="bg-zinc-900 text-zinc-400">-- Choose active lease tenant --</option>
                  {tenants.map(t => (
                    <option key={t.id} value={t.id} className="bg-zinc-900 text-zinc-100">
                      {t.name} ({properties.find(p => p.id === t.propertyId)?.name} - {t.unitNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Reconciliation Month</label>
                  <select
                    value={recPayMonth}
                    onChange={(e) => setRecPayMonth(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-sm focus:outline-none bg-zinc-900 text-zinc-100"
                  >
                    <option value="June 2026">June 2026</option>
                    <option value="July 2026">July 2026</option>
                    <option value="May 2026">May 2026</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Amount</label>
                  <input
                    type="number"
                    required
                    value={recPayAmount}
                    onChange={(e) => setRecPayAmount(e.target.value)}
                    placeholder="Rent invoice value"
                    className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-sm bg-zinc-900 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Payment Method</label>
                  <select
                    value={recPayMethod}
                    onChange={(e) => setRecPayMethod(e.target.value as any)}
                    className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-sm focus:outline-none bg-zinc-900 text-zinc-100"
                  >
                    <option value="Cash">Cash Handover</option>
                    <option value="Bank Transfer (Flutterwave)">Direct Bank (EFT)</option>
                    <option value="M-Pesa">M-Pesa Express</option>
                    <option value="MTN MoMo">MTN MoMo Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Audit Reference Code</label>
                  <input
                    type="text"
                    value={recPayRef}
                    onChange={(e) => setRecPayRef(e.target.value)}
                    placeholder="e.g. QND781HDF"
                    className="w-full rounded-xl border border-zinc-800 py-2 px-3 text-sm bg-zinc-900 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold text-sm shadow-md transition-colors cursor-pointer"
              >
                Reconcile & Clear Balance
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* 3. Screening Report Modal */}
      {selectedAppForReport && (
        <ScreeningReportModal
          application={selectedAppForReport}
          currency={properties.find(p => p.id === selectedAppForReport.propertyId)?.currency || 'KES'}
          onClose={() => setSelectedAppForReport(null)}
          onApprove={() => handleApprove(selectedAppForReport)}
          onDecline={() => handleDecline(selectedAppForReport)}
        />
      )}
    </div>
  );
}
