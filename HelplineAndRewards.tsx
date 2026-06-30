/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getTranslation } from '../languages';
import { UserProfile } from '../types';
import { 
  Phone, 
  MessageSquare, 
  Tag, 
  MapPin, 
  Check, 
  AlertTriangle, 
  Gift, 
  Globe, 
  Clock, 
  Wifi, 
  Compass, 
  Award 
} from 'lucide-react';

interface HelplineAndRewardsProps {
  language: string;
  profile: UserProfile;
  onUpdateCoins: (coins: number) => void;
}

export default function HelplineAndRewards({ 
  language, 
  profile, 
  onUpdateCoins 
}: HelplineAndRewardsProps) {
  const [claimedCoupons, setClaimedCoupons] = useState<string[]>([]);
  const [whatsappTemplateSelected, setWhatsappTemplateSelected] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Urban/Rural classification coupon array based on profile location attributes
  const isRural = profile.location.isRural;

  const coupons = isRural 
    ? [
        {
          id: 'COUP-JIO10',
          title: '₹10 Jio 4G/5G Data Pack Top-up',
          provider: 'Reliance Jio Infocomm',
          cost: 100,
          description: 'Adds 1GB active emergency data, perfect for reporting rural infrastructure tasks.',
          code: 'JIO1GBFREE77',
          type: 'Data Top-up'
        },
        {
          id: 'COUP-JIO50',
          title: '₹50 Jio Mobile Data Balance Recharge',
          provider: 'Reliance Jio Infocomm',
          cost: 250,
          description: 'Adds 5GB high-speed data balance. Empowering remote voice reporting.',
          code: 'JIO5GBRURAL99',
          type: 'Data Top-up'
        },
        {
          id: 'COUP-VICT',
          title: '₹15 Vi Mobile Recharge Discount Voucher',
          provider: 'Vodafone Idea',
          cost: 80,
          description: 'Claim 1GB high speed booster voucher for active rural reporting.',
          code: 'VI1GBRURAL21',
          type: 'Data Top-up'
        }
      ]
    : [
        {
          id: 'COUP-DOM30',
          title: '₹100 Off Domino’s Pizza Gourmet Combo',
          provider: 'Domino’s Pizza India',
          cost: 100,
          description: 'Enjoy delicious fast-food discounts on personal takeaway. Minimum ₹300 order.',
          code: 'DOMINOSCIVIC100',
          type: 'Fast-food Discount'
        },
        {
          id: 'COUP-SWIG50',
          title: '₹50 Flat Cashback on Swiggy Gourmet',
          provider: 'Swiggy India',
          cost: 80,
          description: 'Valid across premium urban eateries. Fueling citizen volunteers in city districts.',
          code: 'SWIGGYCITIZEN50',
          type: 'Fast-food Discount'
        },
        {
          id: 'COUP-ZOMATO',
          title: 'Free Delivery on Zomato Urban Orders',
          provider: 'Zomato India',
          cost: 120,
          description: 'Redeem free delivery voucher on any order from matching district partners.',
          code: 'ZOMATODELIVERED',
          type: 'Fast-food Discount'
        }
      ];

  // Helpline Hotkeys
  const HELPLINE_CONTACTS = [
    { district: 'Mumbai Metropolitan', phone: '022-22620251', controlRoom: 'BMC Disaster Control Office', active: '24/7 Live' },
    { district: 'National Capital Region (NCR)', phone: '011-22307133', controlRoom: 'NDMC Control HQ', active: '24/7 Live' },
    { district: 'Pune District Ward Office', phone: '020-25501000', controlRoom: 'PMC Civil Emergencies', active: '24/7 Live' },
    { district: 'Rural Panchayat Assistance', phone: '1800-180-1501', controlRoom: 'National Rural Development Line', active: '8 AM - 8 PM' }
  ];

  // WhatsApp Alert Templates
  const WHATSAPP_TEMPLATES = [
    {
      id: 'T-01',
      title: 'Alert Ward Officer on Waterlogging',
      text: `Hello Ward Officer, registering an urgent waterlogging hazard reported near: ${profile.location.address}. Water level exceeds 1.5 feet, creating severe gridlock. Please route de-silting tankers. Submitted via Jann Chetna.`,
    },
    {
      id: 'T-02',
      title: 'Alert Ward Officer on Exposed Wiring',
      text: `Urgent Safety Hazard Report: Live high-voltage copper cabled exposed near: ${profile.location.address}. Creating critical threat for passing school children. Immediate repair crew dispatch needed. Submitted via Jann Chetna.`,
    },
    {
      id: 'T-03',
      title: 'Alert Ward Officer on Stray Animal Hazard',
      text: `Respected Officer, reporting stray animal herd blocking traffic flow near: ${profile.location.address}. High-risk crash warning active. Please coordinate reflecting tag fitting. Submitted via Jann Chetna.`,
    }
  ];

  // Handle Coupon Purchase
  const handleClaimCoupon = (couponId: string, cost: number) => {
    if (profile.civicCoins < cost) return;
    
    // Deduct coins
    onUpdateCoins(-cost);
    setClaimedCoupons([...claimedCoupons, couponId]);
  };

  // Copy Coupon Code Simulation
  const handleCopyCode = (code: string) => {
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode(null);
    }, 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
      
      {/* LEFT: Helpline Panel & WhatsApp Alerts */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-neutral-100 space-y-6">
        <div>
          <h3 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
            <Phone className="w-5 h-5 text-emerald-600" />
            Direct Municipal Helplines
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Connect directly with municipal Control Room lines. Standard telecom charges apply.
          </p>
        </div>

        {/* Hotkeys block */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {HELPLINE_CONTACTS.map((h, idx) => (
            <div 
              key={idx}
              className="p-4 bg-emerald-50/40 hover:bg-emerald-50 border border-emerald-100 rounded-2xl transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono">
                  {h.active}
                </span>
                <h4 className="text-xs font-bold text-neutral-900 mt-2">{h.district}</h4>
                <p className="text-[10px] text-neutral-500 mt-1 leading-normal">{h.controlRoom}</p>
              </div>

              {/* Native Dial link */}
              <a
                href={`tel:${h.phone}`}
                className="mt-3.5 w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Phone className="w-3.5 h-3.5" />
                Call {h.phone}
              </a>
            </div>
          ))}
        </div>

        {/* WhatsApp dispatch templates */}
        <div className="border-t border-neutral-100 pt-5 space-y-4">
          <div>
            <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-emerald-600 animate-pulse" />
              Alert Ward Officer via WhatsApp
            </h4>
            <p className="text-xs text-neutral-500 mt-0.5">
              Select an immediate complaint template with your current GPS coordinate string pre-loaded.
            </p>
          </div>

          <div className="space-y-2.5">
            {WHATSAPP_TEMPLATES.map((t) => (
              <div 
                key={t.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  whatsappTemplateSelected === t.id
                    ? 'bg-emerald-50/50 border-emerald-500 shadow-sm'
                    : 'bg-white border-neutral-200 hover:border-emerald-500/50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-neutral-800">{t.title}</span>
                  <button
                    onClick={() => setWhatsappTemplateSelected(t.id)}
                    className="text-[10px] text-emerald-700 hover:underline font-bold"
                  >
                    Select Template
                  </button>
                </div>
                <p className="text-[11px] text-neutral-600 bg-neutral-50/80 p-2.5 rounded-lg font-sans leading-relaxed border border-neutral-100">
                  {t.text}
                </p>

                {whatsappTemplateSelected === t.id && (
                  <div className="mt-3 flex gap-2 animate-fade-in">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(t.text)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Dispatch via WhatsApp App
                    </a>
                    <button
                      onClick={() => setWhatsappTemplateSelected(null)}
                      className="px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-semibold"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT: Dynamic Rewards Store (Depends entirely on profile location attributes) */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-neutral-100 space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
              <Gift className="w-5 h-5 text-emerald-600" />
              {getTranslation('rewards', language)}
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Redeem coupons depending entirely on your location telemetry.
            </p>
          </div>

          <div className="bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 text-xs font-mono font-bold text-emerald-800 flex items-center gap-1">
            <Globe className="w-4 h-4 animate-spin text-emerald-600" />
            {isRural ? 'Rural Jio Tier Active' : 'Urban Domino’s Tier Active'}
          </div>
        </div>

        {/* Current Balance card */}
        <div className="bg-emerald-700 text-white p-5 rounded-2xl flex items-center justify-between relative overflow-hidden shadow-lg shadow-emerald-100">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <Compass className="w-40 h-40 absolute -right-10 -bottom-10 rotate-12" />
          </div>
          <div className="z-10">
            <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-200">
              Your Current Balance
            </span>
            <p className="text-3xl font-black font-sans mt-1">₹{profile.civicCoins} Coins</p>
            <p className="text-[10px] text-emerald-100/90 mt-1">
              {profile.name}, earn additional coins by solving Arcade puzzles or reporting hazards.
            </p>
          </div>
          <div className="z-10 bg-white/10 p-3 rounded-full border border-white/10">
            <Award className="w-8 h-8 text-amber-300 animate-pulse" />
          </div>
        </div>

        {/* Coupons listing */}
        <div className="space-y-4">
          {coupons.map((c) => {
            const hasClaimed = claimedCoupons.includes(c.id);
            const canAfford = profile.civicCoins >= c.cost;

            return (
              <div 
                key={c.id}
                className={`p-4 bg-neutral-50/50 hover:bg-neutral-50 border rounded-2xl transition-all relative overflow-hidden flex flex-col justify-between ${
                  hasClaimed 
                    ? 'border-emerald-500 bg-emerald-50/20' 
                    : 'border-neutral-200 hover:border-emerald-500/30'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold uppercase tracking-wider font-mono">
                        {c.type}
                      </span>
                      <span className="text-[10px] text-neutral-400 font-mono">{c.provider}</span>
                    </div>
                    <h4 className="text-sm font-bold text-neutral-900 mt-2 leading-snug">{c.title}</h4>
                    <p className="text-[11px] text-neutral-500 mt-1 leading-normal">{c.description}</p>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className="text-xs font-mono font-bold text-emerald-800 block">COST</span>
                    <span className="text-base font-black font-sans text-emerald-950">₹{c.cost} Coins</span>
                  </div>
                </div>

                <div className="border-t border-neutral-100/80 pt-3.5 mt-4 flex items-center justify-between">
                  <span className="text-[10px] text-neutral-400 font-mono">ID: {c.id}</span>
                  
                  {hasClaimed ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopyCode(c.code)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs font-mono transition-all"
                      >
                        {copiedCode === c.code ? 'Copied!' : `CODE: ${c.code}`}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleClaimCoupon(c.id, c.cost)}
                      disabled={!canAfford}
                      className="bg-emerald-700 hover:bg-emerald-800 disabled:bg-neutral-200 text-white font-bold py-1.5 px-4 rounded-xl text-xs transition-all shadow-sm"
                    >
                      {canAfford ? 'Redeem Voucher' : 'Insufficient Coins'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}
