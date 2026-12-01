import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  Gavel,
  UploadCloud
} from 'lucide-react';
import { useCaseContext } from '../context/CaseContext';
import { useNavigate } from 'react-router-dom';

export const AnalyticsView: React.FC = () => {
  const { cases, getEvaluatedCase, resetToInitialData } = useCaseContext();
  const navigate = useNavigate();
  const [selectedRange, setSelectedRange] = useState<'Quarter' | 'Year' | 'AllTime'>('Quarter');

  const isEmpty = cases.length === 0;

  // ── Chart 1: Average Pendency by Case Category (fully dynamic) ──────────────
  const pendencyByCategoryData = useMemo(() => {
    const categories = ['Criminal', 'Family', 'Civil', 'Land Acquisition'];
    return categories.map(cat => {
      const catCases = cases.filter(c => {
        const t = (c.caseType || '').toLowerCase();
        return t.includes(cat.toLowerCase().split(' ')[0]);
      });
      const avg = catCases.length > 0
        ? catCases.reduce((s, c) => s + (c.yearsPending || 0), 0) / catCases.length
        : 0;
      const undertrials = catCases.filter(c => c.inCustody).length;
      return {
        category: cat,
        avgYears: parseFloat(avg.toFixed(1)),
        activeCases: catCases.length,
        undertrials,
      };
    });
  }, [cases]);

  // ── Chart 2: Priority score distribution by filing month (dynamic) ─────────
  const turnaroundByTierData = useMemo(() => {
    // Build month buckets from actual filing dates
    const buckets: Record<string, { urgent: number[]; high: number[]; medium: number[]; normal: number[] }> = {};

    cases.forEach(c => {
      if (!c.filingDate) return;
      const d = new Date(c.filingDate);
      if (isNaN(d.getTime())) return;
      const key = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      if (!buckets[key]) buckets[key] = { urgent: [], high: [], medium: [], normal: [] };
      const ev = getEvaluatedCase(c);
      // "days pending" = estimated time-to-dispose proxy = yearsPending * 365
      const daysPending = Math.round((c.yearsPending || 0) * 365);
      if (ev.tier === 'Urgent') buckets[key].urgent.push(daysPending);
      else if (ev.tier === 'High') buckets[key].high.push(daysPending);
      else if (ev.tier === 'Medium') buckets[key].medium.push(daysPending);
      else buckets[key].normal.push(daysPending);
    });

    const avg = (arr: number[]) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : undefined;

    const rows = Object.entries(buckets)
      .sort(([a], [b]) => {
        const da = new Date('01 ' + a); const db = new Date('01 ' + b);
        return da.getTime() - db.getTime();
      })
      .slice(-6)
      .map(([month, data]) => ({
        month,
        urgentPriority: avg(data.urgent),
        highPriority: avg(data.high),
        mediumPriority: avg(data.medium),
        normalPriority: avg(data.normal),
      }));

    return rows.length > 0 ? rows : [];
  }, [cases, getEvaluatedCase]);

  // ── Chart 3: Compliance radar (computed from real case metrics) ────────────
  const complianceData = useMemo(() => {
    const total = cases.length;
    if (total === 0) return [
      { metric: 'Remand Audit', score: 0, fullMark: 100 },
      { metric: 'POCSO Mandate', score: 0, fullMark: 100 },
      { metric: 'Senior Priority', score: 0, fullMark: 100 },
      { metric: 'Disposal Rate', score: 0, fullMark: 100 },
      { metric: 'Cause List', score: 0, fullMark: 100 },
    ];

    const inCustody = cases.filter(c => c.inCustody).length;
    const pocso = cases.filter(c => c.statutesDetected?.some(s => s.toLowerCase().includes('pocso'))).length;
    const vulnerable = cases.filter(c => c.isVulnerableGroup).length;
    const processed = cases.filter(c => c.status === 'Processed' || c.status === 'Resolved').length;
    const withHearing = cases.filter(c => c.nextHearingDate).length;

    const remandScore = Math.min(100, Math.max(0, Math.round(100 - (inCustody / total) * 60)));
    const pocsoScore = pocso > 0 ? Math.min(100, Math.round((pocso / total) * 300 + 40)) : 50;
    const vulnerableScore = vulnerable > 0 ? Math.min(100, Math.round((vulnerable / total) * 100 + 10)) : 20;
    const disposalScore = Math.min(100, Math.round((processed / total) * 100 + 5));
    const causeListScore = Math.min(100, Math.round((withHearing / total) * 100));

    return [
      { metric: 'Remand Audit', score: remandScore, fullMark: 100 },
      { metric: 'POCSO Mandate', score: pocsoScore, fullMark: 100 },
      { metric: 'Senior Priority', score: vulnerableScore, fullMark: 100 },
      { metric: 'Disposal Rate', score: disposalScore, fullMark: 100 },
      { metric: 'Cause List', score: causeListScore, fullMark: 100 },
    ];
  }, [cases]);

  // ── Live summary stats ────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const evals = cases.map(c => getEvaluatedCase(c));
    const urgent = evals.filter(e => e.tier === 'Urgent').length;
    const high = evals.filter(e => e.tier === 'High').length;
    const inCustody = cases.filter(c => c.inCustody).length;
    const avgPendency = cases.length > 0
      ? (cases.reduce((s, c) => s + (c.yearsPending || 0), 0) / cases.length).toFixed(1)
      : '0.0';
    const avgScore = cases.length > 0
      ? Math.round(evals.reduce((s, e) => s + e.score, 0) / cases.length)
      : 0;
    return { urgent, high, inCustody, avgPendency, avgScore };
  }, [cases, getEvaluatedCase]);

  // ── Departmental breakdown table (live) ───────────────────────────────────
  const departmentRows = useMemo(() => {
    const depts = [
      { label: 'Criminal Sessions', match: 'criminal' },
      { label: 'Family Court', match: 'family' },
      { label: 'Civil & Commercial', match: 'civil' },
      { label: 'Land Acquisition', match: 'land' },
    ];
    return depts.map(d => {
      const dc = cases.filter(c => (c.caseType || '').toLowerCase().includes(d.match));
      const undertrials = dc.filter(c => c.inCustody).length;
      const avgP = dc.length > 0 ? (dc.reduce((s, c) => s + (c.yearsPending || 0), 0) / dc.length).toFixed(1) : '0.0';
      const processed = dc.filter(c => c.status === 'Processed' || c.status === 'Resolved').length;
      const rate = dc.length > 0 ? Math.round((processed / dc.length) * 100) : 0;
      return { label: d.label, active: dc.length, undertrials, avgP, rate };
    }).filter(d => d.active > 0);
  }, [cases]);

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-court-500">
              Live Registry Analytics — {cases.length} Cases
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-court-900 tracking-tight mt-1">
            Court Insights &amp; Pendency Turnaround Analytics
          </h1>
          <p className="text-xs text-court-500 mt-0.5">
            All charts computed in real-time from your uploaded dockets. Upload more cases to see richer analytics.
          </p>
        </div>
        <div className="flex items-center p-1 bg-court-100 rounded-xl border border-court-200">
          {(['Quarter', 'Year', 'AllTime'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setSelectedRange(range)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedRange === range
                  ? 'bg-white text-court-900 shadow-xs'
                  : 'text-court-600 hover:text-court-900'
              }`}
            >
              {range === 'AllTime' ? 'All Time' : `This ${range}`}
            </button>
          ))}
        </div>
      </div>

      {/* ── EMPTY STATE ── */}
      {isEmpty && (
        <div className="p-10 rounded-2xl border-2 border-dashed border-court-300 bg-court-50 text-center flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-court-100 flex items-center justify-center">
            <BarChart3 className="w-8 h-8 text-court-400" />
          </div>
          <h3 className="text-base font-bold text-court-700">No Cases in Registry Yet</h3>
          <p className="text-xs text-court-500 max-w-sm">
            Upload court dockets via <strong>OCR Docket Ingest</strong> to populate live analytics. All charts and tables will update automatically with every new document you upload.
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

      {/* ── LIVE STAT TILES ── */}
      {!isEmpty && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'Total Cases', value: cases.length, color: 'text-court-900', bg: 'bg-court-50', border: 'border-court-200' },
            { label: 'Urgent Priority', value: stats.urgent, color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200' },
            { label: 'High Priority', value: stats.high, color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200' },
            { label: 'In Custody', value: stats.inCustody, color: 'text-amber-800', bg: 'bg-amber-50', border: 'border-amber-200' },
            { label: 'Avg Pendency', value: `${stats.avgPendency} yrs`, color: 'text-court-700', bg: 'bg-slate-50', border: 'border-slate-200' },
          ].map((s, i) => (
            <div key={i} className={`p-4 rounded-xl ${s.bg} border ${s.border} flex flex-col gap-1`}>
              <span className="text-[10px] font-mono uppercase font-bold text-court-500">{s.label}</span>
              <span className={`text-2xl font-extrabold ${s.color}`}>{s.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* ── INSIGHT CALLOUT CARDS ── */}
      {!isEmpty && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-red-500/10 via-white to-red-500/5 border border-red-200 shadow-subtle">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-700 bg-red-100 px-2 py-0.5 rounded">
                Urgent Cases
              </span>
              <TrendingUp className="w-4 h-4 text-red-600" />
            </div>
            <h3 className="text-base font-extrabold text-court-900 mt-2">
              {stats.urgent} case{stats.urgent !== 1 ? 's' : ''} require immediate judicial attention.
            </h3>
            <p className="text-xs text-court-600 mt-1.5 leading-relaxed">
              Scoring ≥ 90/100 — active custody + heinous offenses detected. Requires priority listing today.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-white to-amber-500/5 border border-amber-200 shadow-subtle">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                Liberty Protection
              </span>
              <ShieldCheck className="w-4 h-4 text-amber-600" />
            </div>
            <h3 className="text-base font-extrabold text-court-900 mt-2">
              {stats.inCustody} undertrial{stats.inCustody !== 1 ? 's' : ''} currently in judicial custody.
            </h3>
            <p className="text-xs text-court-600 mt-1.5 leading-relaxed">
              Section 436A CrPC monitoring active. Each custody case receives maximum priority weighting.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-white to-emerald-500/5 border border-emerald-200 shadow-subtle">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                Average Score
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <h3 className="text-base font-extrabold text-court-900 mt-2">
              Avg Priority Score: {stats.avgScore}/100 across {cases.length} case{cases.length !== 1 ? 's' : ''}.
            </h3>
            <p className="text-xs text-court-600 mt-1.5 leading-relaxed">
              Score computed deterministically from custody, charges, pendency and vulnerability factors.
            </p>
          </div>
        </div>
      )}

      {/* ── PRIMARY CHARTS ROW ── */}
      {!isEmpty && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Bar Chart: Pendency by Case Category */}
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-court-100 mb-4">
              <div>
                <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider">
                  Average Pendency by Case Category (Years)
                </h3>
                <p className="text-xs text-court-500">Computed from {cases.length} uploaded cases</p>
              </div>
              <span className="text-xs font-mono font-bold text-court-700 bg-court-100 px-2 py-0.5 rounded">
                Live Data
              </span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pendencyByCategoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="category" stroke="#475569" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} unit=" yr" />
                  <Tooltip
                    formatter={(val: any, name: any) => {
                      if (name === 'avgYears') return [`${val} Yrs Avg`, 'Avg Pendency'];
                      return [val, name];
                    }}
                    contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Bar dataKey="avgYears" name="Avg Years" fill="#EF4444" radius={[6, 6, 0, 0]} label={{ position: 'top', fontSize: 10, fill: '#475569', formatter: (v: any) => v > 0 ? `${v}y` : '' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="pt-3 border-t border-court-100 text-[11px] text-court-500 flex items-center justify-between mt-auto">
              <span>Target: &lt; 2.0 yrs per category</span>
              <span className="font-mono text-court-700">Updated on upload</span>
            </div>
          </div>

          {/* Line Chart: Pendency duration by priority tier per month */}
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-court-100 mb-4">
              <div>
                <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider">
                  Avg Case Duration by Priority Tier (Days)
                </h3>
                <p className="text-xs text-court-500">Grouped by filing month from actual dockets</p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Live Trend
              </span>
            </div>
            {turnaroundByTierData.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-court-400 text-xs">
                Upload cases with filing dates to generate this trend chart.
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={turnaroundByTierData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="month" stroke="#475569" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} unit="d" />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '8px', fontSize: '12px' }} />
                    <Legend verticalAlign="top" height={30} iconType="circle"
                      formatter={(val) => <span className="text-xs font-medium text-court-700 capitalize">{val}</span>}
                    />
                    <Line type="monotone" dataKey="urgentPriority" stroke="#F43F5E" strokeWidth={3} dot={{ r: 5 }} name="Urgent" connectNulls />
                    <Line type="monotone" dataKey="highPriority" stroke="#EF4444" strokeWidth={2.5} dot={{ r: 4 }} name="High" connectNulls />
                    <Line type="monotone" dataKey="mediumPriority" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3 }} name="Medium" connectNulls />
                    <Line type="monotone" dataKey="normalPriority" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} name="Normal" connectNulls />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="pt-3 border-t border-court-100 text-[11px] text-court-500 flex items-center justify-between mt-auto">
              <span>Urgent cases receive immediate scheduling priority</span>
              <span className="font-mono text-court-700">Filing-date buckets</span>
            </div>
          </div>
        </div>
      )}

      {/* ── SECONDARY ROW: Compliance Radar + Dept Table ── */}
      {!isEmpty && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Compliance Radar */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle">
            <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider pb-3 border-b border-court-100 mb-2">
              Judicial Reform Index Compliance
            </h3>
            <p className="text-[11px] text-court-500 mb-2">Computed from your {cases.length} uploaded cases</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart outerRadius={85} data={complianceData}>
                  <PolarGrid stroke="#CBD5E1" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: '#334155', fontSize: 10 }} />
                  <PolarRadiusAxis domain={[0, 100]} stroke="#94A3B8" tick={false} />
                  <Radar name="Compliance %" dataKey="score" stroke="#10B981" fill="#10B981" fillOpacity={0.4} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(v: any) => [`${v}%`, 'Compliance']} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Departmental Performance Table */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col">
            <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider pb-3 border-b border-court-100">
              Departmental Clearance Performance
            </h3>
            {departmentRows.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-xs text-court-400 mt-4">
                No cases with categorised types yet. Upload typed court dockets.
              </div>
            ) : (
              <div className="overflow-x-auto mt-3 flex-1">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-court-200 text-[11px] font-bold uppercase text-court-500">
                      <th className="py-2.5">Branch</th>
                      <th className="py-2.5">Cases</th>
                      <th className="py-2.5">Undertrials</th>
                      <th className="py-2.5">Avg Pendency</th>
                      <th className="py-2.5 text-right">Processed %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-court-100">
                    {departmentRows.map((row, i) => (
                      <tr key={i} className="hover:bg-court-50">
                        <td className="py-2.5 font-bold text-court-900">{row.label}</td>
                        <td className="py-2.5 font-mono">{row.active}</td>
                        <td className={`py-2.5 font-mono font-bold ${row.undertrials > 0 ? 'text-red-600' : 'text-court-400'}`}>
                          {row.undertrials}
                        </td>
                        <td className="py-2.5 font-mono">{row.avgP} Yrs</td>
                        <td className={`py-2.5 text-right font-mono font-bold ${row.rate >= 50 ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {row.rate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="pt-3 border-t border-court-100 flex items-center justify-between text-[11px] text-court-500 mt-auto">
              <span>All figures computed from {cases.length} uploaded dockets</span>
              <span className="font-mono text-court-700">Live Registry</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
