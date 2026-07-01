import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, ShieldAlert, Award, TrendingUp, AlertTriangle, Check, FileText, Landmark, User, Sparkles, Building2, Calendar, DollarSign, ChevronDown, ChevronUp } from 'lucide-react';
import { Application, Currency } from '../types';

interface ScreeningReportModalProps {
  application: Application;
  currency: Currency;
  onClose: () => void;
  onApprove: () => void;
  onDecline: () => void;
}

export default function ScreeningReportModal({ application, currency, onClose, onApprove, onDecline }: ScreeningReportModalProps) {
  const [showRawStatement, setShowRawStatement] = useState(false);
  const report = application.screeningReport;

  if (!report) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
        <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 max-w-sm text-center">
          <p className="font-semibold text-zinc-300">No screening report generated yet.</p>
          <button onClick={onClose} className="mt-4 px-4 py-2 bg-zinc-800 text-zinc-100 border border-zinc-750 hover:bg-zinc-700 rounded-lg text-sm cursor-pointer">Close</button>
        </div>
      </div>
    );
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: 0
    }).format(val);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 60) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-red-400 bg-red-500/10 border-red-500/20';
  };

  const getRiskColor = (risk: 'Low' | 'Medium' | 'High') => {
    if (risk === 'Low') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (risk === 'Medium') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    return 'bg-red-500/10 text-red-400 border-red-500/20';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        id="screening-report-modal"
        className="bg-zinc-950 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] relative border border-zinc-800 text-zinc-100"
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-850 bg-zinc-900">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="font-bold text-zinc-100 text-base">Gemini Underwriting Report</h3>
              <p className="text-xs text-zinc-400">Applicant: {application.applicantName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-100 rounded-full p-1.5 hover:bg-zinc-800 transition-colors cursor-pointer"
            id="close-screening-report-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Credit Score & Risk overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Score Ring */}
            <div className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center ${getScoreColor(report.score)}`}>
              <Award className="w-6 h-6 mb-1 text-inherit" />
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">Readiness Score</span>
              <span className="text-3xl font-black mt-1">{report.score}/100</span>
              <span className="text-xs mt-1 text-zinc-400">Underwriting Rating</span>
            </div>

            {/* Income verification */}
            <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Verified Monthly Income</span>
                <p className="text-xl font-bold text-zinc-100 mt-1">{formatCurrency(report.verifiedIncome)}</p>
              </div>
              <div className="flex justify-between items-center border-t border-zinc-850 pt-2 mt-2">
                <span className="text-xs text-zinc-400">Claim Match</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  report.incomeStatus === 'Verified' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                }`}>
                  {report.incomeStatus}
                </span>
              </div>
            </div>

            {/* Rent-to-income & Risk Tier */}
            <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Rent-to-Income Ratio</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-xl font-bold text-zinc-100">{report.rentToIncomeRatio.toFixed(1)}%</span>
                  <span className="text-xs text-zinc-500">of income</span>
                </div>
              </div>
              <div className="flex justify-between items-center border-t border-zinc-850 pt-2 mt-2">
                <span className="text-xs text-zinc-400">Risk Profile</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRiskColor(report.riskTier)}`}>
                  {report.riskTier} Risk
                </span>
              </div>
            </div>
          </div>

          {/* Underwriting Flags */}
          <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 border-b border-zinc-850 pb-2">
              Anti-Fraud & Verification Diagnostics
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-950 border border-zinc-850">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                  !report.fraudCheckFlags.documentAltered ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' : 'bg-red-950 text-red-400 border border-red-900'
                }`}>
                  {!report.fraudCheckFlags.documentAltered ? <Check className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-zinc-300">Document Alteration</p>
                  <p className="text-[10px] text-zinc-500">
                    {!report.fraudCheckFlags.documentAltered ? 'No alterations detected' : 'Altered values flagged'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-950 border border-zinc-850">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                  !report.fraudCheckFlags.suspiciousTransactions ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' : 'bg-red-950 text-red-400 border border-red-900'
                }`}>
                  {!report.fraudCheckFlags.suspiciousTransactions ? <Check className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-zinc-300">Abnormal Outflows</p>
                  <p className="text-[10px] text-zinc-500">
                    {!report.fraudCheckFlags.suspiciousTransactions ? 'Inflows are organic' : 'Suspicious swipes flagged'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-950 border border-zinc-850">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                  report.fraudCheckFlags.incomeMatchesClaim ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' : 'bg-amber-950 text-amber-400 border border-amber-900'
                }`}>
                  {report.fraudCheckFlags.incomeMatchesClaim ? <Check className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-zinc-300">Income Matching</p>
                  <p className="text-[10px] text-zinc-500">
                    {report.fraudCheckFlags.incomeMatchesClaim ? 'Statement confirms claim' : 'Claims exceed statement'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Extracted File Details */}
          <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 border-b border-zinc-850 pb-2 mb-3">
              Extracted Financial Metadata
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Primary Creditor/Employer</span>
                </div>
                <p className="text-sm font-semibold text-zinc-300">{report.extractedDetails.employer || 'Self-employed / Private Clients'}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Statement Coverage</span>
                </div>
                <p className="text-sm font-semibold text-zinc-300">{report.extractedDetails.statementPeriod || 'Past 30 Days'}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Monthly Inflow Volumetrics</span>
                </div>
                <p className="text-sm font-semibold text-zinc-300">{formatCurrency(report.extractedDetails.averageMonthlyCredits)}</p>
              </div>
            </div>
          </div>

          {/* Underwriter Comments / Recommendations */}
          <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800 space-y-3">
            <div className="flex items-center gap-1.5 border-b border-zinc-850 pb-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                AI Advisory Recommendations
              </h4>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/10">
              {report.recommendations}
            </p>
          </div>

          {/* Risk factors */}
          {report.riskFactors && report.riskFactors.length > 0 && (
            <div className="bg-zinc-900 p-5 rounded-xl border border-zinc-800 space-y-3">
              <div className="flex items-center gap-1.5 border-b border-zinc-850 pb-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Risk Assessment Checklist
                </h4>
              </div>
              <ul className="space-y-2">
                {report.riskFactors.map((risk, index) => (
                  <li key={index} className="text-xs text-zinc-300 flex items-start gap-2 leading-relaxed">
                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 shrink-0"></span>
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Collapsible raw data block */}
          <div className="border border-zinc-800 rounded-xl bg-zinc-900 overflow-hidden">
            <button
              onClick={() => setShowRawStatement(!showRawStatement)}
              className="w-full flex justify-between items-center px-4 py-3 bg-zinc-950 text-xs font-bold text-zinc-300 hover:bg-zinc-900 transition-colors focus:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-zinc-400" />
                <span>Verify Original Statement Text Logs</span>
              </div>
              {showRawStatement ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showRawStatement && (
              <div className="p-4 border-t border-zinc-850 bg-zinc-950 text-zinc-400 font-mono text-[10px] leading-relaxed max-h-48 overflow-y-auto">
                <pre className="whitespace-pre-wrap">{application.proofOfIncomeText}</pre>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-zinc-850 bg-zinc-900 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
          >
            Close Report
          </button>
          
          {application.screeningStatus === 'Screened' && (
            <>
              <button
                onClick={onDecline}
                className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-900/40 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Decline Applicant
              </button>
              <button
                onClick={onApprove}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                Approve & Provision Lease
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
