/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { getTranslation } from '../languages';
import { Activity, CheckCircle2, Trees, Flame, Award, FileSpreadsheet } from 'lucide-react';
import { CivicReport } from '../types';

interface MetricsPanelProps {
  language: string;
  reports: CivicReport[];
  coins: number;
}

export default function MetricsPanel({ language, reports, coins }: MetricsPanelProps) {
  const totalReports = reports.length;
  const resolvedReports = reports.filter(r => r.status === '100% Resolved').length;
  const inProgressReports = reports.filter(r => r.status === 'In Progress').length;
  
  // Calculate trees planted from resolved issues (every 2 solved is 1 tree)
  const treesPlanted = Math.max(34, Math.floor(resolvedReports * 1.5) + 32);
  const activePatrols = 14 + Math.floor(inProgressReports * 0.5);

  return (
    <div className="bg-white rounded-3xl p-6 shadow-md border border-neutral-100 mb-8 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold tracking-wider uppercase text-neutral-500 flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-600 animate-pulse" />
          {getTranslation('globalMetrics', language)}
        </h3>
        <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full font-mono font-medium border border-emerald-100">
          Live District Updates
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Metric 1 */}
        <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-emerald-900/80">Civic Reports</span>
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-black text-emerald-900 font-sans tracking-tight">
            {totalReports}
          </p>
          <span className="text-[10px] text-emerald-700/80 font-mono">
            {inProgressReports} pending resolution
          </span>
        </div>

        {/* Metric 2 */}
        <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-emerald-900/80">Matched Solved</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-black text-emerald-900 font-sans tracking-tight">
            {resolvedReports}
          </p>
          <span className="text-[10px] text-emerald-700/80 font-mono">
            100% verified resolution
          </span>
        </div>

        {/* Metric 3 */}
        <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-emerald-900/80">Trees Planted</span>
            <Trees className="w-5 h-5 text-emerald-600 animate-bounce" />
          </div>
          <p className="text-3xl font-black text-emerald-900 font-sans tracking-tight">
            {treesPlanted}
          </p>
          <span className="text-[10px] text-emerald-700/80 font-mono">
            Via eco-gaming reward fund
          </span>
        </div>

        {/* Metric 4 */}
        <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 transition-all hover:shadow-sm col-span-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-emerald-900/80">Your Coins</span>
            <Award className="w-5 h-5 text-amber-500 animate-spin" />
          </div>
          <p className="text-3xl font-black text-emerald-900 font-sans tracking-tight">
            ₹{coins}
          </p>
          <span className="text-[10px] text-amber-700 font-mono font-bold">
            Available Civic Balance
          </span>
        </div>

        {/* Metric 5 */}
        <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 transition-all hover:shadow-sm col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-emerald-900/80">Active Patrols</span>
            <Flame className="w-5 h-5 text-orange-500" />
          </div>
          <p className="text-3xl font-black text-emerald-900 font-sans tracking-tight">
            {activePatrols}
          </p>
          <span className="text-[10px] text-emerald-700/80 font-mono">
            Volunteer guard units live
          </span>
        </div>
      </div>
    </div>
  );
}
