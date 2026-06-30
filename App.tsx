/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import SplashAndOnboarding from './components/SplashAndOnboarding';
import MetricsPanel from './components/MetricsPanel';
import ReportFormAndMap from './components/ReportFormAndMap';
import ArcadeGames from './components/ArcadeGames';
import HelplineAndRewards from './components/HelplineAndRewards';
import AuthorityPortal from './components/AuthorityPortal';
import { UserProfile, CivicReport } from './types';
import { getTranslation, NATIONAL_LANGUAGES } from './languages';
import { 
  Compass, 
  MapPin, 
  Gamepad2, 
  Gift, 
  ShieldAlert, 
  Coins, 
  LogOut, 
  Languages, 
  UserCheck, 
  Activity,
  Heart,
  Building
} from 'lucide-react';

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [reports, setReports] = useState<CivicReport[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'arcade' | 'rewards' | 'authority'>('dashboard');
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);

  // Load initial reports from the full-stack server
  const fetchReports = () => {
    fetch('/api/reports')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load tickets');
        return res.json();
      })
      .then(data => {
        setReports(data);
      })
      .catch(err => {
        console.warn('Network fetch error, utilizing simulated local ticket registry.', err);
        setReports([
          {
            id: 'REP-101',
            title: 'Severe Waterlogging at Sector 4 Junction',
            description: 'Monsoon clogging has caused 2 feet of water to accumulate. Extremely dangerous for two-wheelers and pedestrians.',
            category: 'Public Safety Hazards',
            location: { lat: 19.076, lng: 72.8777, address: 'Sector 4 Metro Junction, Mumbai' },
            status: 'Reported',
            createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
            fileName: 'waterlog_sec4.jpeg',
            fileSize: 2400000,
            aiVerification: {
              plagiarismChecked: true,
              aiGeneratedProbability: 3,
              metadataClean: true,
              summary: 'Verified authentic camera-captured image. Plagiarism clean. Coordinates match current locality with high precision.'
            }
          },
          {
            id: 'REP-102',
            title: 'Stray Cattle Hazard on Highway',
            description: 'A herd of 8 cows is sitting directly in the middle of the active highway lanes, creating near-collision braking incidents.',
            category: 'Animal Welfare',
            location: { lat: 18.5204, lng: 73.8567, address: 'Pune Bypass Highway, near Toll Plaza' },
            status: 'In Progress',
            createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
            fileName: 'stray_cows.png',
            fileSize: 1850000,
            aiVerification: {
              plagiarismChecked: true,
              aiGeneratedProbability: 8,
              metadataClean: true,
              summary: 'Animal heat signature matching confirmed. Live reporting verified.'
            }
          },
          {
            id: 'REP-103',
            title: 'Open Live High-Voltage Cable',
            description: 'An electrical distribution panel cover is missing with high-voltage copper conductors exposed directly to the rain next to the primary school path.',
            category: 'Public Safety Hazards',
            location: { lat: 28.6139, lng: 77.209, address: 'A-Block Market Path, New Delhi' },
            status: '100% Resolved',
            createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
            fileName: 'exposed_cable.jpeg',
            fileSize: 3100000,
            aiVerification: {
              plagiarismChecked: true,
              aiGeneratedProbability: 5,
              metadataClean: true,
              summary: 'Urgent danger rating confirmed. High-priority resolution triggered.'
            },
            resolutionImage: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500&auto=format&fit=crop&q=60',
            resolvedAt: new Date(Date.now() - 3600000 * 24).toISOString()
          }
        ]);
      });
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Oncomplete callback from Onboarding wizard
  const handleOnboardingComplete = (completedProfile: UserProfile) => {
    setProfile(completedProfile);
  };

  // Add a new Civic Report
  const handleAddReport = (newReportData: Partial<CivicReport>) => {
    const payload = {
      ...newReportData,
      status: 'Reported'
    };

    fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to post report');
        return res.json();
      })
      .then(data => {
        if (data.success) {
          setReports(prev => [data.report, ...prev]);
        }
      })
      .catch(err => {
        console.warn('Network failed, committing to local simulation array.', err);
        const fallbackReport: CivicReport = {
          id: `REP-${Math.floor(104 + Math.random() * 900)}`,
          title: payload.title || 'Untitled Report',
          description: payload.description || '',
          category: payload.category || 'Community Infrastructure',
          location: payload.location || { lat: 19.076, lng: 72.8777, address: 'Fallback location' },
          status: 'Reported',
          createdAt: new Date().toISOString(),
          fileName: payload.fileName,
          fileSize: payload.fileSize,
          aiVerification: payload.aiVerification
        };
        setReports(prev => [fallbackReport, ...prev]);
      });
  };

  // Update status (for Authority Hub resolutions)
  const handleUpdateReportStatus = (
    id: string, 
    status: 'Reported' | 'In Progress' | '100% Resolved',
    resolutionImage?: string
  ) => {
    setReports(prev => 
      prev.map(r => {
        if (r.id === id) {
          return {
            ...r,
            status,
            resolutionImage: resolutionImage || r.resolutionImage,
            resolvedAt: status === '100% Resolved' ? new Date().toISOString() : r.resolvedAt
          };
        }
        return r;
      })
    );
  };

  // Adjust Civic Coins
  const handleUpdateCoins = (diff: number) => {
    if (!profile) return;
    setProfile(prev => prev ? {
      ...prev,
      civicCoins: prev.civicCoins + diff
    } : null);
  };

  // Adjust Energy Turns
  const handleUpdateEnergy = (nextEnergy: number) => {
    if (!profile) return;
    setProfile(prev => prev ? {
      ...prev,
      energyTurns: nextEnergy
    } : null);
  };

  // Log Out / Reset states safely
  const handleLogOut = () => {
    setProfile(null);
    setActiveTab('dashboard');
  };

  if (!profile) {
    return <SplashAndOnboarding onComplete={handleOnboardingComplete} />;
  }

  // Active language data
  const currentLanguageObject = NATIONAL_LANGUAGES.find(l => l.code === profile.language) || NATIONAL_LANGUAGES[0];

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* Dynamic Global Top Bar Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-100 shadow-sm px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-md shadow-emerald-100">
            <Compass className="w-5 h-5 text-white animate-spin" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-wider text-emerald-900 leading-none">
              {getTranslation('appName', profile.language)}
            </h1>
            <span className="text-[10px] font-mono tracking-widest text-emerald-600 uppercase">
              District Portal • {currentLanguageObject.name}
            </span>
          </div>
        </div>

        {/* Global profile action panel */}
        <div className="flex items-center gap-4">
          
          {/* Civic coins badge */}
          <div className="bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-amber-500 animate-bounce" />
            <span className="text-xs font-black text-emerald-950 font-sans">
              ₹{profile.civicCoins} Coins
            </span>
          </div>

          {/* User profiling block */}
          <div className="hidden sm:flex items-center gap-2 border-l border-neutral-100 pl-4">
            <div className="w-8 h-8 bg-neutral-100 rounded-full flex items-center justify-center">
              <UserCheck className="w-4 h-4 text-emerald-700" />
            </div>
            <div className="text-left leading-none">
              <span className="block text-xs font-bold text-neutral-800">{profile.name}</span>
              <span className="text-[9px] text-neutral-400 font-mono">+91 {profile.phone}</span>
            </div>
          </div>

          {/* Seamless language translation dropdown trigger */}
          <div className="relative">
            <button
              onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
              className="p-2 bg-neutral-50 hover:bg-neutral-100 rounded-xl border border-neutral-200 transition-all flex items-center gap-1 text-xs text-neutral-700"
            >
              <Languages className="w-4 h-4 text-neutral-500" />
              <span className="font-semibold uppercase font-mono">{profile.language}</span>
            </button>

            {showLanguageDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-neutral-100 rounded-2xl shadow-xl py-2 z-50 max-h-56 overflow-y-auto animate-fade-in">
                {NATIONAL_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setProfile(prev => prev ? { ...prev, language: lang.code } : null);
                      setShowLanguageDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs font-medium hover:bg-neutral-50 transition-colors flex items-center justify-between ${
                      profile.language === lang.code ? 'text-emerald-700 bg-emerald-50/40 font-bold' : 'text-neutral-700'
                    }`}
                  >
                    <span>{lang.name}</span>
                    <span className="text-[10px] opacity-75 font-mono">{lang.native}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Disconnect citizen session */}
          <button
            onClick={handleLogOut}
            className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-all border border-red-100"
            title="Log Out Profile"
          >
            <LogOut className="w-4 h-4" />
          </button>

        </div>
      </header>

      {/* Primary tab control panels */}
      <nav className="bg-white border-b border-neutral-100 px-4 lg:px-8 flex gap-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`py-3.5 px-4 text-xs font-bold tracking-wider transition-all border-b-2 flex items-center gap-1.5 flex-shrink-0 ${
            activeTab === 'dashboard'
              ? 'border-emerald-600 text-emerald-950 font-black'
              : 'border-transparent text-neutral-500 hover:text-neutral-800'
          }`}
        >
          <Compass className="w-4 h-4" />
          {getTranslation('reportIssue', profile.language)}
        </button>

        <button
          onClick={() => setActiveTab('arcade')}
          className={`py-3.5 px-4 text-xs font-bold tracking-wider transition-all border-b-2 flex items-center gap-1.5 flex-shrink-0 ${
            activeTab === 'arcade'
              ? 'border-emerald-600 text-emerald-950 font-black'
              : 'border-transparent text-neutral-500 hover:text-neutral-800'
          }`}
        >
          <Gamepad2 className="w-4 h-4" />
          {getTranslation('arcade', profile.language)}
        </button>

        <button
          onClick={() => setActiveTab('rewards')}
          className={`py-3.5 px-4 text-xs font-bold tracking-wider transition-all border-b-2 flex items-center gap-1.5 flex-shrink-0 ${
            activeTab === 'rewards'
              ? 'border-emerald-600 text-emerald-950 font-black'
              : 'border-transparent text-neutral-500 hover:text-neutral-800'
          }`}
        >
          <Gift className="w-4 h-4" />
          {getTranslation('rewards', profile.language)}
        </button>

        <button
          onClick={() => setActiveTab('authority')}
          className={`py-3.5 px-4 text-xs font-bold tracking-wider transition-all border-b-2 flex items-center gap-1.5 flex-shrink-0 ${
            activeTab === 'authority'
              ? 'border-emerald-600 text-emerald-950 font-black'
              : 'border-transparent text-neutral-500 hover:text-neutral-800'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          {getTranslation('authorityPortal', profile.language)}
        </button>
      </nav>

      {/* Main active container layout with fluid layout constraints */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 space-y-6">
        
        {/* Universal global impact stats tracker */}
        <MetricsPanel 
          language={profile.language} 
          reports={reports} 
          coins={profile.civicCoins} 
        />

        {/* Tab Router Switch */}
        {activeTab === 'dashboard' && (
          <ReportFormAndMap 
            language={profile.language} 
            reports={reports} 
            profile={profile}
            onAddReport={handleAddReport}
            onUpdateCoins={handleUpdateCoins}
          />
        )}

        {activeTab === 'arcade' && (
          <ArcadeGames 
            language={profile.language} 
            civicCoins={profile.civicCoins}
            energyTurns={profile.energyTurns}
            onUpdateCoins={handleUpdateCoins}
            onUpdateEnergy={handleUpdateEnergy}
          />
        )}

        {activeTab === 'rewards' && (
          <HelplineAndRewards 
            language={profile.language} 
            profile={profile}
            onUpdateCoins={handleUpdateCoins}
          />
        )}

        {activeTab === 'authority' && (
          <AuthorityPortal 
            reports={reports} 
            profile={profile}
            onUpdateReportStatus={handleUpdateReportStatus}
          />
        )}

      </main>

      {/* Aesthetic Footer block */}
      <footer className="bg-white border-t border-neutral-100 py-6 mt-12 text-center text-xs text-neutral-400 font-mono">
        <p>JANN CHETNA • NATIONAL CITIZEN TELEMETRY PROTOTYPE</p>
        <p className="mt-1 text-[10px]">Empowering municipal communities through eco-friendly conscious civic tracking.</p>
      </footer>

    </div>
  );
}
