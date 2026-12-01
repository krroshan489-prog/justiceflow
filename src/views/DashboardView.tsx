import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  ArrowUpRight, 
  UploadCloud, 
  TrendingUp, 
  ShieldAlert, 
  Gavel, 
  Calendar,
  Layers,
  ChevronRight,
  Sparkles,
  Printer,
  Scale
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from 'recharts';
import { useCaseContext } from '../context/CaseContext';
import { PriorityBadge } from '../components/PriorityBadge';

export const DashboardView: React.FC = () => {
  const { cases, getEvaluatedCase, resetToInitialData, openExplainer } = useCaseContext();
  const navigate = useNavigate();

  // Compute live breakdown from global case pool
  const evaluations = cases.map((c) => ({
    caseItem: c,
    eval: getEvaluatedCase(c)
  }));

  const urgentCases = evaluations.filter((e) => e.eval.tier === 'Urgent');
  const highCases = evaluations.filter((e) => e.eval.tier === 'High');
  const mediumCases = evaluations.filter((e) => e.eval.tier === 'Medium');
  const normalCases = evaluations.filter((e) => e.eval.tier === 'Normal');

  // Real live counts from uploaded cases
  const totalDisplay = cases.length;
  const urgentDisplay = urgentCases.length;
  const highDisplay = highCases.length;
  const mediumDisplay = mediumCases.length;
  const normalDisplay = normalCases.length;

  const donutData = [
    { name: 'Urgent Priority (Rose)', value: urgentDisplay, color: '#F43F5E' },
    { name: 'High Priority (Crimson)', value: highDisplay, color: '#EF4444' },
    { name: 'Medium Priority (Amber)', value: mediumDisplay, color: '#F59E0B' },
    { name: 'Normal Priority (Emerald)', value: normalDisplay, color: '#10B981' }
  ];

  // Monthly Filing Distribution — computed from real case filing dates
  const velocityData = (() => {
    const buckets: Record<string, { filed: number; disposed: number; highUrgencyCleared: number }> = {};
    cases.forEach(c => {
      if (!c.filingDate) return;
      const d = new Date(c.filingDate);
      if (isNaN(d.getTime())) return;
      const key = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      if (!buckets[key]) buckets[key] = { filed: 0, disposed: 0, highUrgencyCleared: 0 };
      buckets[key].filed += 1;
      if (c.status === 'Processed' || c.status === 'Resolved') buckets[key].disposed += 1;
      const ev = getEvaluatedCase(c);
      if ((ev.tier === 'Urgent' || ev.tier === 'High') && (c.status === 'Processed' || c.status === 'Resolved')) {
        buckets[key].highUrgencyCleared += 1;
      }
    });
    return Object.entries(buckets)
      .sort(([a], [b]) => new Date('01 ' + a).getTime() - new Date('01 ' + b).getTime())
      .slice(-6)
      .map(([month, v]) => ({ month, ...v }));
  })();

  // Recent uploads — from actual first-4 cases (prepended on add)
  const recentProcessingQueue = cases.slice(0, 4).map(c => {
    const ev = getEvaluatedCase(c);
    const doc = c.attachedDocuments?.[0];
    return {
      name: doc?.name || `${c.caseNo || 'case'}.pdf`,
      size: doc?.size || '—',
      progress: 100,
      status: 'Completed',
      tier: ev.tier,
      time: c.auditHistory?.[0]?.timestamp || doc?.uploadedAt || '—'
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-court-500">
              Live Judicial Session — Bench 01 Active
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-court-900 tracking-tight mt-1">
            Court Administration & Case Triage Hub
          </h1>
          <p className="text-xs text-court-500 mt-0.5">
            Real-time algorithmic triage based on liberty deprivation, demographic vulnerability, and systemic pendency delay.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('/upload')}
            className="flex items-center gap-2 px-4 py-2.5 bg-court-900 hover:bg-court-800 text-white rounded-xl text-xs font-bold transition-all shadow hover:shadow-md hover:scale-[1.01]"
          >
            <UploadCloud className="w-4 h-4 text-amber-400" />
            <span>OCR Document Ingest</span>
          </button>
          <button
            onClick={() => navigate('/queue')}
            className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-all shadow"
          >
            <Gavel className="w-4 h-4" />
            <span>View Today's Cause List</span>
          </button>
        </div>
      </div>

      {/* Top Stats Bar — Live counts from uploaded cases */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Cases */}
        <div 
          onClick={() => navigate('/cases')}
          className="bg-white p-5 rounded-2xl border border-court-200/80 shadow-subtle hover:border-court-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-court-500">Total Docket Cases</span>
            <div className="w-8 h-8 rounded-lg bg-court-100 flex items-center justify-center text-court-700 group-hover:scale-105 transition-transform">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-extrabold text-court-900">{totalDisplay.toLocaleString()}</span>
            <span className="text-xs font-semibold text-emerald-600 flex items-center">
              <TrendingUp className="w-3 h-3 ml-0.5" />
            </span>
          </div>
          <p className="text-[11px] text-court-500 mt-1 font-mono">All cases indexed in JusticeFlow</p>
        </div>

        {/* High Priority (Crimson) */}
        <div 
          onClick={() => navigate('/cases?priority=High')}
          className="bg-white p-5 rounded-2xl border border-red-200/80 shadow-subtle hover:border-red-400 transition-all cursor-pointer group bg-gradient-to-b from-red-50/20 to-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-red-700">High Priority</span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600 group-hover:scale-105 transition-transform">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-extrabold text-red-600">{highDisplay.toLocaleString()}</span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-mono">
              Score ≥ 75
            </span>
          </div>
          <p className="text-[11px] text-red-600/80 mt-1">Undertrials, POCSO, 5+ yr delays</p>
        </div>

        {/* Medium Priority (Amber) */}
        <div 
          onClick={() => navigate('/cases?priority=Medium')}
          className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-subtle hover:border-amber-400 transition-all cursor-pointer group bg-gradient-to-b from-amber-50/20 to-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Medium Priority</span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 group-hover:scale-105 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-extrabold text-amber-600">{mediumDisplay.toLocaleString()}</span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-mono">
              Score 45-74
            </span>
          </div>
          <p className="text-[11px] text-amber-700/80 mt-1">Family disputes, 3-5 yr pendency</p>
        </div>

        {/* Normal Priority (Emerald) */}
        <div 
          onClick={() => navigate('/cases?priority=Normal')}
          className="bg-white p-5 rounded-2xl border border-emerald-200/80 shadow-subtle hover:border-emerald-400 transition-all cursor-pointer group bg-gradient-to-b from-emerald-50/20 to-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Normal Priority</span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-extrabold text-emerald-600">{normalDisplay.toLocaleString()}</span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-mono">
              Score &lt; 45
            </span>
          </div>
          <p className="text-[11px] text-emerald-700/80 mt-1">Fresh filings, regular docket</p>
        </div>
      </div>

      {/* Dedicated Showcase: How Priority Order is Decided */}
      <div className="bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-court-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 shadow flex-shrink-0">
              <Scale className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                  Judicial Triage Intelligence
                </span>
                <span className="text-xs font-bold text-court-500">100% Explainable Architecture</span>
              </div>
              <h2 className="text-lg font-extrabold text-court-900 tracking-tight mt-0.5">
                How Case Priority Order is Decided
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openExplainer('pillars')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-court-900 hover:bg-court-800 text-white text-xs font-bold shadow transition-all hover:scale-[1.01]"
            >
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              <span>Full Priority Protocol</span>
            </button>
            <button
              onClick={() => openExplainer('simulator')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Try Live Simulator</span>
            </button>
          </div>
        </div>

        {/* 4 Pillars Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-xs">
          <div 
            onClick={() => openExplainer('pillars')}
            className="p-3.5 rounded-xl bg-rose-50/50 hover:bg-rose-50 border border-rose-200 cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between font-bold">
              <span className="text-rose-800">1. Liberty & Remand</span>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-rose-200/80 text-rose-950">Up to 45 pts</span>
            </div>
            <p className="text-[11px] text-court-600 mt-1.5">
              Undertrials in active incarceration (+25 pts), bail petitions (+10 pts), or witness intimidation (+35 pts).
            </p>
          </div>

          <div 
            onClick={() => openExplainer('pillars')}
            className="p-3.5 rounded-xl bg-red-50/50 hover:bg-red-50 border border-red-200 cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between font-bold">
              <span className="text-red-800">2. Offense & Demographics</span>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-red-200/80 text-red-950">Up to 40 pts</span>
            </div>
            <p className="text-[11px] text-court-600 mt-1.5">
              POCSO, murder (+25 pts), family child custody crisis (+18 pts), and vulnerable minors/seniors (+15 pts).
            </p>
          </div>

          <div 
            onClick={() => openExplainer('pillars')}
            className="p-3.5 rounded-xl bg-amber-50/50 hover:bg-amber-50 border border-amber-200 cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between font-bold">
              <span className="text-amber-800">3. Systemic Pendency</span>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-950">Up to 20 pts</span>
            </div>
            <p className="text-[11px] text-court-600 mt-1.5">
              5+ years delay (+20 pts), 3-5 years (+15 pts), 1-3 years (+10 pts), or fresh filings (+5 pts).
            </p>
          </div>

          <div 
            onClick={() => openExplainer('tiebreaker')}
            className="p-3.5 rounded-xl bg-blue-50/50 hover:bg-blue-50 border border-blue-200 cursor-pointer transition-all group"
          >
            <div className="flex items-center justify-between font-bold">
              <span className="text-blue-800">4. 5-Stage Tie-Breaker</span>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-blue-200/80 text-blue-950">Deterministic</span>
            </div>
            <p className="text-[11px] text-court-600 mt-1.5">
              Tied scores broken by: Jail custody &gt; Older backlog &gt; Vulnerable party &gt; High Court stay &gt; Registry date.
            </p>
          </div>
        </div>
      </div>

      {/* Empty State when no cases uploaded */}
      {cases.length === 0 && (
        <div className="p-10 rounded-2xl border-2 border-dashed border-court-300 bg-court-50 text-center flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-court-100 flex items-center justify-center">
            <UploadCloud className="w-8 h-8 text-court-400" />
          </div>
          <h3 className="text-base font-bold text-court-700">Start by Uploading a Court Docket</h3>
          <p className="text-xs text-court-500 max-w-sm">
            All dashboard metrics, charts, and cause lists update automatically when you upload a docket via <strong>OCR Docket Ingest</strong>. Zero hardcoded data — 100% based on what you upload.
          </p>
          <div className="flex items-center gap-3 mt-2">
            <button
              onClick={() => navigate('/upload')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-court-900 text-white text-xs font-bold shadow hover:bg-court-800 transition-colors"
            >
              <UploadCloud className="w-4 h-4 text-amber-400" />
              <span>Go to OCR Docket Ingest</span>
            </button>
            <button
              onClick={() => resetToInitialData()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Load 12 Benchmark Cases</span>
            </button>
          </div>
        </div>
      )}

      {/* Interactive Visualizations Row: Recharts Donut & Area Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Donut Chart: Case Breakdown by Priority Tier */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-court-100">
              <div>
                <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider">
                  Case Breakdown by Priority Tier
                </h3>
                <p className="text-xs text-court-500">Distribution of active registry cases</p>
              </div>
              <span className="text-[10px] font-mono px-2 py-1 rounded bg-court-100 text-court-700">
                Live Dynamic
              </span>
            </div>

            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {donutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => [`${Number(value).toLocaleString()} cases`, 'Volume']}
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', color: '#FFF', fontSize: '12px' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    formatter={(val) => <span className="text-xs font-medium text-court-700">{val}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-court-100 text-[11px] text-court-500 flex items-center justify-between">
            <span>
              {cases.length > 0
                ? `${urgentCases.length + highCases.length} high/urgent cases of ${totalDisplay} total (${Math.round(((urgentCases.length + highCases.length) / Math.max(1, totalDisplay)) * 100)}%)`
                : 'Upload dockets to see priority distribution'}
            </span>
            <button
              onClick={() => navigate('/analytics')}
              className="text-amber-600 hover:text-amber-800 font-semibold flex items-center gap-1"
            >
              <span>Full Analytics</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Area Chart: Monthly Disposal & Filing Velocity */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-court-100">
              <div>
                <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider">
                  Monthly Disposal & Filing Velocity
                </h3>
                <p className="text-xs text-court-500">Disposal throughput vs fresh case registrations</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <TrendingUp className="w-3 h-3" />
                  Cases by Filing Month
                </span>
              </div>
            </div>

            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={velocityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorDisposed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorFiled" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#64748B" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#64748B" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', color: '#FFF', fontSize: '12px' }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={30} 
                    iconType="rect"
                    formatter={(val) => <span className="text-xs font-medium text-court-700 capitalize">{val}</span>}
                  />
                  <Area type="monotone" dataKey="disposed" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorDisposed)" />
                  <Area type="monotone" dataKey="filed" stroke="#64748B" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorFiled)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-court-100 text-[11px] text-court-500 flex items-center justify-between">
            <span>High Priority cases prioritized first for cause list placement</span>
            <span className="font-mono text-court-700">Target Clearance: &gt; 100%</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Uploads Panel & Urgent Action Needed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Uploads Panel with Status Progress */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle">
          <div className="flex items-center justify-between pb-3 border-b border-court-100">
            <div className="flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-court-500" />
              <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider">
                Recent OCR Docket Queue
              </h3>
            </div>
            <button
              onClick={() => navigate('/upload')}
              className="text-xs text-court-700 hover:text-court-900 font-semibold"
            >
              Upload New Docket →
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {recentProcessingQueue.length === 0 && (
              <div className="py-8 flex flex-col items-center gap-2 text-court-400">
                <UploadCloud className="w-8 h-8" />
                <p className="text-xs font-semibold text-court-500">No dockets uploaded yet</p>
                <button onClick={() => navigate('/upload')} className="text-xs text-amber-700 font-bold hover:underline">
                  Upload your first docket →
                </button>
              </div>
            )}
            {recentProcessingQueue.map((item, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-xl bg-court-50/70 border border-court-200/70 hover:bg-white hover:border-court-300 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-court-200 flex items-center justify-center text-court-700 flex-shrink-0 font-mono text-xs font-bold">
                    PDF
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-court-900 truncate font-mono">{item.name}</p>
                    <div className="flex items-center gap-2 text-[11px] text-court-500 mt-0.5">
                      <span>{item.size}</span>
                      <span>•</span>
                      <span>{item.time}</span>
                      <span>•</span>
                      <span className="text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        OCR Parsed
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <PriorityBadge tier={item.tier} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top 3 Critical Undertrials Needing Immediate Listing */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-court-100">
              <div className="flex items-center gap-2">
                <Gavel className="w-4 h-4 text-red-500" />
                <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider">
                  Urgent Listing Queue
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                Top Priority
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {[...urgentCases, ...highCases].slice(0, 3).map(({ caseItem, eval: e }) => (
                <div
                  key={caseItem.id}
                  onClick={() => navigate(`/cases/${caseItem.id}`)}
                  className="p-3 rounded-xl border border-court-200/80 hover:border-red-300 hover:bg-red-50/10 cursor-pointer transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-court-900 group-hover:text-red-700 transition-colors">
                      {caseItem.caseNo}
                    </span>
                    <PriorityBadge tier={e.tier} score={e.score} size="sm" />
                  </div>
                  <h4 className="text-xs font-semibold text-court-800 truncate mt-1">{caseItem.title}</h4>
                  <p className="text-[11px] text-court-500 mt-0.5 truncate">
                    {e.factors[0] || 'High priority matter'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => navigate('/queue')}
            className="w-full mt-4 py-2.5 px-4 rounded-xl bg-court-100 hover:bg-court-200 text-court-800 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <span>Open Cause List Scheduler</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

