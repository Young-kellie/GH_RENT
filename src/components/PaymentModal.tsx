import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Phone, CreditCard, Landmark, CheckCircle, Smartphone, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { Tenant, Currency } from '../types';

interface PaymentModalProps {
  tenant: Tenant;
  currency: Currency;
  onClose: () => void;
  onPaymentSuccess: (amount: number, method: string, reference: string, month: string) => void;
}

type PaymentMethod = 'M-Pesa' | 'MTN MoMo' | 'Orange Money' | 'Card (Paystack)' | 'Bank Transfer (Flutterwave)';

export default function PaymentModal({ tenant, currency, onClose, onPaymentSuccess }: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>(
    currency === 'KES' ? 'M-Pesa' : currency === 'GHS' ? 'MTN MoMo' : 'Card (Paystack)'
  );
  
  const [phoneNumber, setPhoneNumber] = useState(tenant.phone || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bankName, setBankName] = useState('Standard Chartered');
  const [amount, setAmount] = useState(tenant.balance.toString());
  const [rentMonth, setRentMonth] = useState('June 2026');

  // Interactive flow states
  const [paymentStep, setPaymentStep] = useState<'form' | 'stk-push' | 'pin-entry' | 'processing' | 'success' | 'error'>('form');
  const [momoPin, setMomoPin] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleStartPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      setErrorMessage('Please enter a valid amount.');
      return;
    }

    if (method === 'M-Pesa' || method === 'MTN MoMo' || method === 'Orange Money') {
      if (!phoneNumber) {
        setErrorMessage('Mobile money requires a valid phone number.');
        return;
      }
      setPaymentStep('stk-push');
    } else {
      setPaymentStep('processing');
      simulateBackendPayment();
    }
  };

  const handleConfirmStkPush = () => {
    setPaymentStep('pin-entry');
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (momoPin.length < 4) {
      setErrorMessage('Please enter a valid 4 or 5-digit PIN.');
      return;
    }
    setErrorMessage('');
    setPaymentStep('processing');
    simulateBackendPayment();
  };

  const simulateBackendPayment = async () => {
    try {
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 2500));

      const refCode = `${method.split(' ')[0].toUpperCase()}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: tenant.id,
          amount: parseFloat(amount),
          method,
          reference: refCode,
          rentMonth,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Payment processing failed');
      }

      const data = await response.json();
      setTransactionRef(data.payment.reference);
      setPaymentStep('success');
      
      // Delay the callback slightly for animation
      setTimeout(() => {
        onPaymentSuccess(parseFloat(amount), method, data.payment.reference, rentMonth);
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Verification timed out. Please try again.');
      setPaymentStep('error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        id="payment-modal-container"
        className="bg-zinc-950 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col relative border border-zinc-800 text-zinc-100"
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-850 bg-zinc-900">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-zinc-100 text-lg">Secure Tenant Checkout</h3>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-100 rounded-full p-1.5 hover:bg-zinc-800 transition-colors cursor-pointer"
            id="close-payment-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[80vh]">
          <AnimatePresence mode="wait">
            {paymentStep === 'form' && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {/* Rent Info Summary */}
                <div className="mb-6 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-emerald-400 uppercase font-semibold tracking-wider">Tenant</span>
                    <span className="text-xs text-emerald-400 uppercase font-semibold tracking-wider">Property Unit</span>
                  </div>
                  <div className="flex justify-between items-center mb-3">
                    <p className="font-semibold text-zinc-100">{tenant.name}</p>
                    <p className="font-medium text-zinc-300">{tenant.unitNumber}</p>
                  </div>
                  <div className="border-t border-emerald-500/10 my-2"></div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-zinc-400">Total Outstanding Balance</p>
                      <p className="text-2xl font-black text-emerald-400">{formatCurrency(tenant.balance)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-zinc-400">Lease Status</p>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400">
                        {tenant.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Form Fields */}
                <form onSubmit={handleStartPayment} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Rent Target Month</label>
                    <select
                      value={rentMonth}
                      onChange={(e) => setRentMonth(e.target.value)}
                      className="w-full rounded-xl border border-zinc-800 py-2.5 px-3 bg-zinc-900 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                    >
                      <option value="June 2026" className="bg-zinc-950 text-zinc-105">June 2026 (Current)</option>
                      <option value="July 2026" className="bg-zinc-950 text-zinc-105">July 2026 (Advance)</option>
                      <option value="May 2026" className="bg-zinc-950 text-zinc-105">May 2026 (Arrears)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Amount to Pay ({currency})</label>
                    <input
                      type="number"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Enter amount"
                      className="w-full rounded-xl border border-zinc-800 py-2.5 px-3 bg-zinc-900 text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>

                  {/* Payment Method Selector */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Select Payment Channel</label>
                    <div className="grid grid-cols-2 gap-2">
                      {/* M-Pesa (East Africa) */}
                      {(currency === 'KES' || currency === 'USD') && (
                        <button
                          type="button"
                          onClick={() => setMethod('M-Pesa')}
                          className={`flex items-center gap-2 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            method === 'M-Pesa'
                              ? 'border-emerald-600 bg-emerald-500/10 text-emerald-400 ring-2 ring-emerald-500/20'
                              : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-850'
                          }`}
                        >
                          <div className="w-8 h-8 rounded bg-emerald-500 flex items-center justify-center font-bold text-zinc-950 text-xs shrink-0">M</div>
                          <div>
                            <p className="text-xs font-bold">Safaricom M-Pesa</p>
                            <p className="text-[10px] text-zinc-400">Instant STK Push</p>
                          </div>
                        </button>
                      )}

                      {/* MTN MoMo (Ghana, Nigeria, West Africa) */}
                      {(currency === 'GHS' || currency === 'NGN' || currency === 'USD') && (
                        <button
                          type="button"
                          onClick={() => setMethod('MTN MoMo')}
                          className={`flex items-center gap-2 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            method === 'MTN MoMo'
                              ? 'border-amber-500 bg-amber-500/10 text-amber-400 ring-2 ring-amber-500/20'
                              : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-850'
                          }`}
                        >
                          <div className="w-8 h-8 rounded bg-amber-500 flex items-center justify-center font-bold text-zinc-950 text-xs shrink-0">M</div>
                          <div>
                            <p className="text-xs font-bold">MTN MoMo</p>
                            <p className="text-[10px] text-zinc-400">Mobile Money</p>
                          </div>
                        </button>
                      )}

                      {/* Paystack Card Checkout */}
                      <button
                        type="button"
                        onClick={() => setMethod('Card (Paystack)')}
                        className={`flex items-center gap-2 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          method === 'Card (Paystack)'
                            ? 'border-cyan-600 bg-cyan-500/10 text-cyan-400 ring-2 ring-cyan-500/20'
                            : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-850'
                        }`}
                      >
                        <CreditCard className="w-6 h-6 text-cyan-400 shrink-0" />
                        <div>
                          <p className="text-xs font-bold">Paystack Card</p>
                          <p className="text-[10px] text-zinc-400">Visa / Mastercard</p>
                        </div>
                      </button>

                      {/* Flutterwave Bank Transfer */}
                      <button
                        type="button"
                        onClick={() => setMethod('Bank Transfer (Flutterwave)')}
                        className={`flex items-center gap-2 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          method === 'Bank Transfer (Flutterwave)'
                            ? 'border-orange-500 bg-orange-500/10 text-orange-400 ring-2 ring-orange-500/20'
                            : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-850'
                        }`}
                      >
                        <Landmark className="w-6 h-6 text-orange-400 shrink-0" />
                        <div>
                          <p className="text-xs font-bold">Flutterwave Bank</p>
                          <p className="text-[10px] text-zinc-400">Direct Transfer</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Channel-Specific Form Blocks */}
                  {(method === 'M-Pesa' || method === 'MTN MoMo' || method === 'Orange Money') ? (
                    <div className="p-4 bg-zinc-900 rounded-xl space-y-3 border border-zinc-800">
                      <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300 mb-1">
                        <Smartphone className="w-4 h-4 text-emerald-400" />
                        <span>Mobile Money Details</span>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Phone Number for STK Push</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <input
                            type="text"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="e.g. +254 712 345 678"
                            className="w-full rounded-lg border border-zinc-800 py-2 pl-9 pr-3 bg-zinc-950 text-zinc-100 text-sm focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ) : method === 'Card (Paystack)' ? (
                    <div className="p-4 bg-zinc-900 rounded-xl space-y-3 border border-zinc-800">
                      <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300 mb-1">
                        <CreditCard className="w-4 h-4 text-cyan-400" />
                        <span>Credit / Debit Card Secure Gateway</span>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Card Number</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').substring(0, 16))}
                          placeholder="4000 1234 5678 9010"
                          className="w-full rounded-lg border border-zinc-800 py-2 px-3 bg-zinc-950 text-zinc-100 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">Expiry (MM/YY)</label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value.substring(0, 5))}
                            placeholder="12/28"
                            className="w-full rounded-lg border border-zinc-800 py-2 px-3 bg-zinc-950 text-zinc-100 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none font-mono text-center"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">CVV</label>
                          <input
                            type="password"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 3))}
                            placeholder="***"
                            className="w-full rounded-lg border border-zinc-800 py-2 px-3 bg-zinc-950 text-zinc-100 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none font-mono text-center"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-zinc-900 rounded-xl space-y-3 border border-zinc-800">
                      <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300 mb-1">
                        <Landmark className="w-4 h-4 text-orange-400" />
                        <span>Direct Bank Transfer</span>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Select Bank</label>
                        <select
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="w-full rounded-lg border border-zinc-800 py-2 px-3 bg-zinc-950 text-zinc-105 text-sm focus:ring-1 focus:ring-orange-500 focus:outline-none"
                        >
                          <option value="GTBank" className="bg-zinc-950 text-zinc-105">Guaranty Trust Bank (GTBank)</option>
                          <option value="Equity Bank" className="bg-zinc-950 text-zinc-105">Equity Bank Kenya</option>
                          <option value="Standard Bank" className="bg-zinc-950 text-zinc-105">Standard Bank South Africa</option>
                          <option value="GCB Bank" className="bg-zinc-950 text-zinc-105">GCB Bank Ghana</option>
                        </select>
                      </div>
                      <p className="text-[10px] text-zinc-400 leading-relaxed">
                        A dynamic virtual account reference will be provisioned by Flutterwave. Transfers to this virtual reference resolve within seconds.
                      </p>
                    </div>
                  )}

                  {errorMessage && (
                    <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-900/40 rounded-lg text-xs text-red-400">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl py-3 px-4 bg-emerald-600 text-zinc-950 font-black text-sm shadow-md hover:bg-emerald-500 transition-colors focus:outline-none flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Proceed with {method.split(' ')[0]}
                  </button>
                </form>
              </motion.div>
            )}

            {/* STK Push / Mobile Simulator Trigger Screen */}
            {paymentStep === 'stk-push' && (
              <motion.div
                key="stk"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center py-6 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-4 animate-bounce border border-emerald-500/20">
                  <Smartphone className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-zinc-100 text-lg">STK Push Inbound Trigger</h4>
                <p className="text-sm text-zinc-400 max-w-xs mt-2 leading-relaxed">
                  We are about to trigger a secure Mobile Money instant prompt (STK Push) to your handset at:
                  <span className="font-bold text-zinc-100 block mt-1">{phoneNumber}</span>
                </p>

                <div className="w-full border-t border-zinc-850 my-6"></div>

                <div className="space-y-3 w-full max-w-xs">
                  <button
                    onClick={handleConfirmStkPush}
                    className="w-full py-2.5 px-4 bg-emerald-600 text-zinc-950 font-black rounded-xl text-sm hover:bg-emerald-500 transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    Simulate STK Received
                  </button>
                  <button
                    onClick={() => setPaymentStep('form')}
                    className="w-full py-2 px-4 bg-zinc-800 text-zinc-300 font-semibold rounded-xl text-xs hover:bg-zinc-700 transition-colors cursor-pointer"
                  >
                    Go Back
                  </button>
                </div>
              </motion.div>
            )}

            {/* PIN Entry Lockscreen Simulator */}
            {paymentStep === 'pin-entry' && (
              <motion.div
                key="pin"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex flex-col items-center"
              >
                {/* Visual Phone Mock */}
                <div className="w-64 border-4 border-zinc-800 bg-zinc-950 rounded-3xl p-4 shadow-xl relative overflow-hidden flex flex-col items-center text-zinc-100">
                  <div className="w-16 h-3.5 bg-zinc-800 rounded-full absolute top-1"></div>
                  
                  <div className="mt-6 flex flex-col items-center text-center w-full">
                    {method === 'M-Pesa' ? (
                      <span className="text-emerald-400 font-bold tracking-widest text-xs uppercase bg-emerald-950/50 py-0.5 px-2 rounded border border-emerald-500/20">
                        M-PESA
                      </span>
                    ) : (
                      <span className="text-amber-400 font-bold tracking-widest text-xs uppercase bg-amber-950/50 py-0.5 px-2 rounded border border-amber-500/20">
                        MoMo Pay
                      </span>
                    )}

                    <div className="mt-4 p-3 bg-zinc-905 rounded-xl w-full text-xs text-zinc-300 border border-zinc-800">
                      <p className="font-semibold text-zinc-100 mb-1">Pay Rent Invoice</p>
                      <p className="text-[10px] text-zinc-400">Merchant: AFRICAN RENTALS</p>
                      <p className="text-emerald-400 font-bold text-sm mt-1">{formatCurrency(parseFloat(amount))}</p>
                    </div>

                    <form onSubmit={handlePinSubmit} className="mt-6 w-full space-y-4">
                      <label className="block text-[10px] text-zinc-400 font-semibold uppercase tracking-wider text-center">
                        Enter Secret {method.split(' ')[0]} PIN:
                      </label>
                      <input
                        type="password"
                        required
                        value={momoPin}
                        onChange={(e) => setMomoPin(e.target.value.replace(/\D/g, '').substring(0, 5))}
                        placeholder="••••"
                        className="w-full py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-center text-xl font-bold tracking-widest text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                      
                      {errorMessage && (
                        <p className="text-[10px] text-red-400 font-medium leading-relaxed">{errorMessage}</p>
                      )}

                      <button
                        type="submit"
                        className="w-full py-2 bg-emerald-600 text-zinc-950 font-black rounded-xl text-xs hover:bg-emerald-500 transition-colors cursor-pointer"
                      >
                        Authorize & Send PIN
                      </button>
                    </form>
                  </div>
                </div>

                <p className="text-xs text-zinc-500 mt-4 max-w-xs text-center">
                  This simulated mobile UI represents the direct STK PIN screen push received by the tenant in African telecom channels.
                </p>
              </motion.div>
            )}

            {/* Processing State */}
            {paymentStep === 'processing' && (
              <motion.div
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center py-12 text-center"
              >
                <Loader2 className="w-12 h-12 text-emerald-400 animate-spin mb-4" />
                <h4 className="font-bold text-zinc-100 text-lg">Verifying with Interbank Switch</h4>
                <p className="text-sm text-zinc-400 mt-2 max-w-xs leading-relaxed">
                  Securing channel authorization. Establishing handshakes with {method.split(' ')[0]} callback gateways...
                </p>
              </motion.div>
            )}

            {/* Success State */}
            {paymentStep === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center py-8 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-4 border border-emerald-500/20">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h4 className="font-bold text-zinc-100 text-xl">Payment Cleared Successfully!</h4>
                <p className="text-sm text-zinc-400 mt-2">
                  Amount: <span className="font-semibold text-zinc-100">{formatCurrency(parseFloat(amount))}</span> for {rentMonth}
                </p>
                <div className="mt-4 p-3 bg-zinc-900 border border-zinc-850 rounded-xl inline-flex flex-col gap-0.5 text-center text-xs">
                  <span className="text-zinc-500 font-medium">Channel Ref ID</span>
                  <span className="font-mono font-bold text-zinc-100 tracking-wider text-sm">{transactionRef}</span>
                </div>
                <p className="text-xs text-emerald-400 mt-4 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full font-medium">
                  Instant webhook successfully broadcast to Landlord ledger.
                </p>
              </motion.div>
            )}

            {/* Error State */}
            {paymentStep === 'error' && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center py-8 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 mb-4 border border-red-500/20">
                  <AlertCircle className="w-10 h-10" />
                </div>
                <h4 className="font-bold text-zinc-100 text-lg">Transaction Rejected</h4>
                <p className="text-sm text-zinc-400 mt-2 max-w-xs leading-relaxed">
                  {errorMessage || 'The payment gateway rejected the STK callback or the funds were insufficient.'}
                </p>
                <div className="mt-6 flex gap-2">
                  <button
                    onClick={() => {
                      setErrorMessage('');
                      setPaymentStep('form');
                    }}
                    className="py-2 px-4 bg-zinc-800 text-zinc-100 font-semibold rounded-xl text-xs hover:bg-zinc-700 transition-colors cursor-pointer"
                  >
                    Try Different Method
                  </button>
                  <button
                    onClick={onClose}
                    className="py-2 px-4 bg-zinc-900 border border-zinc-800 text-zinc-400 font-semibold rounded-xl text-xs hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
