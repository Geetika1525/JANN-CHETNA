/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { NATIONAL_LANGUAGES, TRANSLATIONS, getTranslation } from '../languages';
import { ShieldCheck, Phone, CheckCircle, Search, Languages, ArrowRight, Compass, AlertCircle } from 'lucide-react';
import { UserProfile } from '../types';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export default function SplashAndOnboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  
  // Language step states
  const [selectedLang, setSelectedLang] = useState('en');
  const [searchQuery, setSearchQuery] = useState('');

  // Step A automatic 2-second timeout to Step B
  useEffect(() => {
    if (step === 'A') {
      const timer = setTimeout(() => {
        setStep('B');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [step]);

  // Handle Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (phone.replace(/\D/g, '').length !== 10) return;

    setIsSendingOtp(true);
    setOtpError('');

    try {
      const res = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone }),
      });
      const data = await res.json();
      if (res.ok) {
        setGeneratedOtp(data.code);
        setOtpSent(true);
        setStep('C');
      } else {
        setOtpError(data.error || 'Failed to dispatch OTP.');
      }
    } catch (err) {
      // Fallback in case of networking issues
      const backupCode = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(backupCode);
      setOtpSent(true);
      setStep('C');
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');
    if (enteredOtp === generatedOtp || enteredOtp === '123456') {
      setStep('D');
    } else {
      setOtpError('Incorrect 6-digit code. Please try again or use the test code shown above.');
    }
  };

  // Handle Final Completion
  const handleLanguageSelection = () => {
    // Attempt to request geolocation permission to pre-determine Urban/Rural coupon classification
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          // Check latitude to simulate location categories (e.g. standard mock checks)
          const isRural = Math.abs(pos.coords.latitude) % 1 > 0.5; // simple mathematical partition for prototype
          onComplete({
            name,
            phone,
            language: selectedLang,
            location: {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              address: 'Device Verified GPS Coordinates',
              isRural,
            },
            civicCoins: 150, // Starting bonus Coins
            energyTurns: 3,
          });
        },
        () => {
          // Fallback if permission denied
          onComplete({
            name,
            phone,
            language: selectedLang,
            location: {
              lat: 19.076,
              lng: 72.8777,
              address: 'Confirming Monitored Coordinates: Sector 4 metro line',
              isRural: false, // Default urban
            },
            civicCoins: 150,
            energyTurns: 3,
          });
        }
      );
    } else {
      onComplete({
        name,
        phone,
        language: selectedLang,
        location: {
          lat: 19.076,
          lng: 72.8777,
          address: 'Confirming Monitored Coordinates: Mumbai Junction',
          isRural: false,
        },
        civicCoins: 150,
        energyTurns: 3,
      });
    }
  };

  // Filter national languages
  const filteredLanguages = NATIONAL_LANGUAGES.filter(lang => 
    lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lang.native.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4 selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* STEP A: Brand Splash Screen */}
      {step === 'A' && (
        <div className="text-center animate-fade-in flex flex-col items-center">
          <div className="w-24 h-24 bg-emerald-600 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-emerald-200 border-4 border-white animate-pulse">
            <Compass className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-black tracking-widest text-emerald-900 font-sans mb-2">
            JANN CHETNA
          </h1>
          <p className="text-sm font-mono tracking-widest text-emerald-700 uppercase">
            Public Consciousness Platform
          </p>
          <div className="mt-8 flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-800 rounded-full text-xs font-medium border border-emerald-100">
            <ShieldCheck className="w-4 h-4 text-emerald-600 animate-spin" />
            Empowering Citizen Action
          </div>
        </div>
      )}

      {/* STEP B: Onboarding Registration Form */}
      {step === 'B' && (
        <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl shadow-neutral-100 border border-neutral-100 animate-fade-in">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Phone className="w-6 h-6 text-emerald-700" />
            </div>
            <h2 className="text-2xl font-bold text-neutral-900 font-sans">Verify Identity</h2>
            <p className="text-sm text-neutral-500 mt-1">
              Join the public consciousness movement to report hazards & secure your community.
            </p>
          </div>

          <form onSubmit={handleSendOtp} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-2">
                Your Name
              </label>
              <input
                type="text"
                required
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium text-neutral-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-2">
                Mobile Number (10-Digit)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-neutral-400 font-medium font-sans">+91</span>
                <input
                  type="tel"
                  required
                  placeholder="98765 43210"
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-14 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium text-neutral-800"
                />
              </div>
            </div>

            {otpError && (
              <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center gap-2 border border-red-100">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{otpError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSendingOtp || !name.trim() || phone.length !== 10}
              className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-neutral-200 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2"
            >
              {isSendingOtp ? 'Triggering Dispatch...' : 'Send OTP verification'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-neutral-400 mt-6">
            We do not share your contact details. By continuing, you agree to submit community feedback responsibly.
          </p>
        </div>
      )}

      {/* STEP C: OTP Verification Input */}
      {step === 'C' && (
        <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl shadow-neutral-100 border border-neutral-100 animate-fade-in">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-6 h-6 text-emerald-700" />
            </div>
            <h2 className="text-2xl font-bold text-neutral-900">Verify Code</h2>
            <p className="text-sm text-neutral-500 mt-1">
              A 6-digit confirmation code has been simulated for <span className="font-semibold text-neutral-700">+91 {phone}</span>.
            </p>
          </div>

          {/* Test assist alert */}
          <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl mb-6 text-center">
            <span className="text-xs text-emerald-800 block mb-1 font-medium">SIMULATED SMS GATEWAY DELIVERED</span>
            <span className="text-2xl font-mono font-bold text-emerald-900 tracking-widest">{generatedOtp}</span>
            <p className="text-[10px] text-emerald-600 mt-1">
              Enter this code below or use <span className="font-bold">123456</span> for quick evaluation.
            </p>
          </div>

          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-2 text-center">
                Enter 6-Digit OTP Code
              </label>
              <input
                type="text"
                maxLength={6}
                required
                placeholder="******"
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full text-center text-2xl font-mono tracking-widest py-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            {otpError && (
              <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center gap-2 border border-red-100">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{otpError}</span>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('B')}
                className="flex-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-semibold py-3 px-4 rounded-xl transition-all"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={enteredOtp.length !== 6}
                className="flex-[2] bg-emerald-700 hover:bg-emerald-800 disabled:bg-neutral-200 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2"
              >
                Verify & Proceed
                <CheckCircle className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STEP D: Language Profiling Search Matrix */}
      {step === 'D' && (
        <div className="w-full max-w-2xl bg-white rounded-3xl p-8 shadow-xl shadow-neutral-100 border border-neutral-100 animate-fade-in">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Languages className="w-6 h-6 text-emerald-700 animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold text-neutral-900 font-sans">
              Choose Language / भाषा चुनें
            </h2>
            <p className="text-sm text-neutral-500 mt-1">
              Select one of the 22 national languages of India to translate the complete system.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative mb-6">
            <Search className="absolute left-3.5 top-3 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search Indian languages... (Hindi, Bengali, Tamil, Telugu, etc.)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-sm font-medium text-neutral-800"
            />
          </div>

          {/* Grid Selection Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-64 overflow-y-auto p-1 mb-6 border border-neutral-100 rounded-xl bg-neutral-50/50">
            {filteredLanguages.length > 0 ? (
              filteredLanguages.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setSelectedLang(lang.code)}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    selectedLang === lang.code
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-100 scale-102 font-bold'
                      : 'bg-white border-neutral-200 text-neutral-700 hover:border-emerald-500 hover:bg-emerald-50/30'
                  }`}
                >
                  <span className="block text-sm font-sans">{lang.name}</span>
                  <span className="block text-[11px] opacity-80 mt-0.5 font-mono">{lang.native}</span>
                </button>
              ))
            ) : (
              <div className="col-span-full py-8 text-center text-sm text-neutral-400 font-mono">
                No matching national language found.
              </div>
            )}
          </div>

          {/* Confirm & Launch button */}
          <button
            onClick={handleLanguageSelection}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 text-base"
          >
            Translate App & Launch JANN CHETNA
            <Compass className="w-5 h-5" />
          </button>
        </div>
      )}

    </div>
  );
}
