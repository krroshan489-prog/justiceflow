import React, { useState } from 'react';
import { 
  Scale, 
  ShieldAlert, 
  Clock, 
  Gavel, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  X, 
  Sparkles, 
  Sliders, 
  Users, 
  FileText, 
  ChevronRight, 
  HelpCircle, 
  Calendar,
  Layers,
  BookOpen,
  Info
} from 'lucide-react';
import { PriorityBadge } from './PriorityBadge';
import { ScoreGauge } from './ScoreGauge';

interface PriorityExplainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'pillars' | 'tiebreaker' | 'simulator' | 'schedule';
}

export const PriorityExplainerModal: React.FC<PriorityExplainerModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'pillars'
}) => {
  const [activeTab, setActiveTab] = useState<'pillars' | 'tiebreaker' | 'simulator' | 'schedule'>(initialTab);

  // Live Simulator State
  const [simCaseType, setSimCaseType] = useState<'Criminal' | 'Family' | 'Civil'>('Criminal');
  const [simIsHeinous, setSimIsHeinous] = useState(true);
  const [simInCustody, setSimInCustody] = useState(true);
  const [simHasBailPending, setSimHasBailPending] = useState(true);
  const [simHasBailMisuse, setSimHasBailMisuse] = useState(false);
  const [simIsVulnerable, setSimIsVulnerable] = useState(false);
  const [simYearsPending, setSimYearsPending] = useState(4);
  const [simHasStay, setSimHasStay] = useState(false);

  if (!isOpen) return null;

  // Simulator dynamic calculation
  let simCustody = 0;
  if (simHasBailMisuse) {
    simCustody += 35;
  } else if (simInCustody) {
    simCustody += 25;
  }
  if (simHasBailPending && !simHasBailMisuse) {
    simCustody += 10;
  }

  let simSeverity = 0;
  if (simCaseType === 'Criminal') {
    simSeverity += simIsHeinous ? 25 : 18;
  } else if (simCaseType === 'Family') {
    simSeverity += 18;
  } else {
    simSeverity += 10;
  }

  let simVulnerability = simIsVulnerable ? 15 : 0;

  let simPendency = 0;
  if (simYearsPending >= 5) simPendency = 20;
  else if (simYearsPending >= 3) simPendency = 15;
  else if (simYearsPending >= 1) simPendency = 10;
  else simPendency = 5;

  let simStatutory = simHasStay ? 10 : 0;

  const simTotalScore = Math.min(100, simCustody + simSeverity + simVulnerability + simPendency + simStatutory);
  let simTier: 'Urgent' | 'High' | 'Medium' | 'Normal' = 'Normal';
  if (simTotalScore >= 90) simTier = 'Urgent';
  else if (simTotalScore >= 75) simTier = 'High';
  else if (simTotalScore >= 45) simTier = 'Medium';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl border border-court-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-court-900 text-white p-6 border-b border-court-800 flex items-start justify-between flex-shrink-0">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 flex items-center justify-center text-slate-950 shadow flex-shrink-0">
              <Scale className="w-7 h-7 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  Judicial Intelligence Protocol
                </span>
                <span className="text-[10px] font-mono text-court-400">
                  100% Explainable • Zero Black Box
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-white tracking-tight mt-1">
                How Case Priority Order is Decided
              </h2>
              <p className="text-xs text-court-300 mt-1 max-w-2xl">
                JusticeFlow ranks court dockets deterministically using a 100-point constitutional scoring algorithm and a 5-stage tie-breaker rule rooted in Article 21 and the Code of Criminal Procedure.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-court-400 hover:text-white hover:bg-court-800 transition-colors"
            title="Close explainer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b border-court-200 bg-court-50/70 px-6 gap-2 flex-shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('pillars')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all whitespace-nowrap ${
              activeTab === 'pillars'
                ? 'border-amber-500 text-court-900 bg-white rounded-t-lg shadow-xs'
                : 'border-transparent text-court-500 hover:text-court-800'
            }`}
          >
            <Layers className="w-4 h-4 text-amber-600" />
            <span>1. The 4 Scoring Pillars (0-100 PTS)</span>
          </button>

          <button
            onClick={() => setActiveTab('tiebreaker')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all whitespace-nowrap ${
              activeTab === 'tiebreaker'
                ? 'border-amber-500 text-court-900 bg-white rounded-t-lg shadow-xs'
                : 'border-transparent text-court-500 hover:text-court-800'
            }`}
          >
            <Scale className="w-4 h-4 text-amber-600" />
            <span>2. 5-Stage Tie-Breaker Protocol</span>
          </button>

          <button
            onClick={() => setActiveTab('simulator')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all whitespace-nowrap ${
              activeTab === 'simulator'
                ? 'border-amber-500 text-court-900 bg-white rounded-t-lg shadow-xs'
                : 'border-transparent text-court-500 hover:text-court-800'
            }`}
          >
            <Sliders className="w-4 h-4 text-amber-600" />
            <span>3. Interactive Live Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab('schedule')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all whitespace-nowrap ${
              activeTab === 'schedule'
                ? 'border-amber-500 text-court-900 bg-white rounded-t-lg shadow-xs'
                : 'border-transparent text-court-500 hover:text-court-800'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-600" />
            <span>4. Daily Hearing Time Slots</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: 4 SCORING PILLARS */}
          {activeTab === 'pillars' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-950 flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong>The 100-Point Principle:</strong> Every case receives an objective mathematical score from <strong>0 to 100 points</strong>. Cases with higher scores are scheduled at earlier hours of the court session (e.g., 10:30 AM). Points are awarded across four statutory pillars:
                </div>
              </div>

              {/* 4 Pillars Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Pillar 1 */}
                <div className="p-5 rounded-2xl border border-rose-200 bg-gradient-to-b from-rose-50/40 to-white shadow-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-rose-100">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-rose-100 text-rose-700 font-bold flex items-center justify-center text-xs">
                        1
                      </span>
                      <h4 className="font-bold text-court-900 text-sm">Liberty & Custody Deprivation</h4>
                    </div>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                      Up to 45 PTS
                    </span>
                  </div>
                  <p className="text-xs text-court-600 mt-2">
                    Under Article 21, the state cannot deprive personal liberty without urgent judicial scrutiny.
                  </p>
                  <ul className="mt-3 space-y-2 text-xs">
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-rose-100">
                      <span className="text-court-700">Accused in active undertrial incarceration</span>
                      <span className="font-mono font-bold text-rose-700">+25 pts</span>
                    </li>
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-rose-100">
                      <span className="text-court-700">Bail petition actively pending</span>
                      <span className="font-mono font-bold text-rose-700">+10 pts</span>
                    </li>
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-rose-100">
                      <span className="text-court-700">Witness intimidation / Sec 439(2) cancellation</span>
                      <span className="font-mono font-bold text-rose-700">+35 pts</span>
                    </li>
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-court-100 text-court-400">
                      <span>Accused released on bail / non-custodial</span>
                      <span className="font-mono font-semibold">0 pts (Liberty intact)</span>
                    </li>
                  </ul>
                </div>

                {/* Pillar 2 */}
                <div className="p-5 rounded-2xl border border-red-200 bg-gradient-to-b from-red-50/30 to-white shadow-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-red-100">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-red-100 text-red-700 font-bold flex items-center justify-center text-xs">
                        2
                      </span>
                      <h4 className="font-bold text-court-900 text-sm">Offense Severity & Vulnerability</h4>
                    </div>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                      Up to 40 PTS
                    </span>
                  </div>
                  <p className="text-xs text-court-600 mt-2">
                    Heinous crimes and matters concerning vulnerable demographics receive statutory acceleration.
                  </p>
                  <ul className="mt-3 space-y-2 text-xs">
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-red-100">
                      <span className="text-court-700">Heinous Crime (POCSO, Sec 302 IPC, Rape, NDPS)</span>
                      <span className="font-mono font-bold text-red-700">+25 pts</span>
                    </li>
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-red-100">
                      <span className="text-court-700">Vulnerable individual (Minor, Senior 70+, PwD)</span>
                      <span className="font-mono font-bold text-red-700">+15 pts</span>
                    </li>
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-red-100">
                      <span className="text-court-700">Sensitive family / child custody crisis</span>
                      <span className="font-mono font-bold text-red-700">+18 pts</span>
                    </li>
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-court-100">
                      <span className="text-court-700">Standard civil or land acquisition dispute</span>
                      <span className="font-mono font-bold text-court-600">+10 pts</span>
                    </li>
                  </ul>
                </div>

                {/* Pillar 3 */}
                <div className="p-5 rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50/30 to-white shadow-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-amber-100">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 font-bold flex items-center justify-center text-xs">
                        3
                      </span>
                      <h4 className="font-bold text-court-900 text-sm">Systemic Backlog & Pendency</h4>
                    </div>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      Up to 20 PTS
                    </span>
                  </div>
                  <p className="text-xs text-court-600 mt-2">
                    Enforces the constitutional axiom <em>"Justice delayed is justice denied"</em>.
                  </p>
                  <ul className="mt-3 space-y-2 text-xs">
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-amber-100">
                      <span className="text-court-700">Severe institutional delay: ≥ 5 years pending</span>
                      <span className="font-mono font-bold text-amber-700">+20 pts</span>
                    </li>
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-amber-100">
                      <span className="text-court-700">High delay: 3 to 4.9 years pending</span>
                      <span className="font-mono font-bold text-amber-700">+15 pts</span>
                    </li>
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-amber-100">
                      <span className="text-court-700">Moderate delay: 1 to 2.9 years pending</span>
                      <span className="font-mono font-bold text-amber-700">+10 pts</span>
                    </li>
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-court-100">
                      <span className="text-court-700">Fresh registry filing: &lt; 1 year</span>
                      <span className="font-mono font-bold text-court-600">+5 pts</span>
                    </li>
                  </ul>
                </div>

                {/* Pillar 4 */}
                <div className="p-5 rounded-2xl border border-blue-200 bg-gradient-to-b from-blue-50/30 to-white shadow-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-blue-100">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                        4
                      </span>
                      <h4 className="font-bold text-court-900 text-sm">Interim Directives & Stay Orders</h4>
                    </div>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      Up to 10 PTS
                    </span>
                  </div>
                  <p className="text-xs text-court-600 mt-2">
                    Honors binding mandates from Superior Courts (Supreme Court / High Courts).
                  </p>
                  <ul className="mt-3 space-y-2 text-xs">
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-blue-100">
                      <span className="text-court-700">Higher Court fast-track stay order active</span>
                      <span className="font-mono font-bold text-blue-700">+10 pts</span>
                    </li>
                    <li className="flex items-start justify-between bg-white p-2 rounded-lg border border-court-100 text-court-400">
                      <span>No appellate directives</span>
                      <span className="font-mono font-semibold">0 pts</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Priority Tier Classification Bar */}
              <div className="bg-court-50 p-4 rounded-2xl border border-court-200">
                <h4 className="text-xs font-bold uppercase tracking-wider text-court-700 mb-3">
                  Score Thresholds & Daily Cause List Classification
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white border border-rose-200 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-rose-700">URGENT</span>
                      <span className="font-mono font-bold text-rose-800">≥ 90 PTS</span>
                    </div>
                    <p className="text-[11px] text-court-600 mt-1">
                      Immediate Day 1 listing. Scheduled at 10:30 AM (Item #1 to #3).
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-red-200 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-red-700">HIGH</span>
                      <span className="font-mono font-bold text-red-800">75 - 89 PTS</span>
                    </div>
                    <p className="text-[11px] text-court-600 mt-1">
                      Fast-track listing. Scheduled before mid-day recess (Item #4 to #10).
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-amber-200 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-700">MEDIUM</span>
                      <span className="font-mono font-bold text-amber-800">45 - 74 PTS</span>
                    </div>
                    <p className="text-[11px] text-court-600 mt-1">
                      Regular cause list listing. Afternoon judicial session.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-emerald-200 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-700">NORMAL</span>
                      <span className="font-mono font-bold text-emerald-800">&lt; 45 PTS</span>
                    </div>
                    <p className="text-[11px] text-court-600 mt-1">
                      Routine docket queue. Scheduled sequentially as bench capacity permits.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 5-STAGE TIE-BREAKER PROTOCOL */}
          {activeTab === 'tiebreaker' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-950 flex items-start gap-3">
                <Scale className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong>The Tie Problem:</strong> When two cases have the <em>exact same score</em> (e.g., both score 90 PTS or both score 75 PTS), which case is placed at <strong>Rank #1</strong>? JusticeFlow resolves this deterministically using a 5-Stage Constitutional Tie-Breaker cascade.
                </div>
              </div>

              {/* 5-Stage Cascade Stepper */}
              <div className="space-y-3">
                {/* Stage 1 */}
                <div className="p-4 rounded-2xl bg-white border-2 border-rose-300 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-rose-600 text-white font-mono font-bold flex items-center justify-center text-sm flex-shrink-0">
                      1
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-rose-700 uppercase bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          Constitutional Liberty (Article 21)
                        </span>
                        <span className="text-xs font-bold text-court-900">Physical Jail Detention</span>
                      </div>
                      <p className="text-xs text-court-600 mt-1">
                        If one defendant is currently incarcerated in central prison while the other is out on personal recognizance / bail, <strong>the incarcerated defendant is heard first</strong>.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-rose-800 whitespace-nowrap bg-rose-100/80 px-3 py-1.5 rounded-lg border border-rose-200">
                    Remand Accused Ranks #1
                  </span>
                </div>

                {/* Stage 2 */}
                <div className="p-4 rounded-2xl bg-white border-2 border-amber-300 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-600 text-white font-mono font-bold flex items-center justify-center text-sm flex-shrink-0">
                      2
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-amber-700 uppercase bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          Systemic Delay Principle
                        </span>
                        <span className="text-xs font-bold text-court-900">Total Years of Pendency</span>
                      </div>
                      <p className="text-xs text-court-600 mt-1">
                        If both are in jail (or both on bail), <strong>the older stalled case is heard first</strong>. A case pending 5.2 years takes precedence over a case pending 3.1 years.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-800 whitespace-nowrap bg-amber-100/80 px-3 py-1.5 rounded-lg border border-amber-200">
                    Older Backlog Ranks #1
                  </span>
                </div>

                {/* Stage 3 */}
                <div className="p-4 rounded-2xl bg-white border-2 border-indigo-300 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-mono font-bold flex items-center justify-center text-sm flex-shrink-0">
                      3
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-indigo-700 uppercase bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                          Vulnerable Protection
                        </span>
                        <span className="text-xs font-bold text-court-900">Child Victims & Senior Citizens</span>
                      </div>
                      <p className="text-xs text-court-600 mt-1">
                        If pendency is tied, matters concerning <strong>minor children (POCSO), senior citizens (70+), or disabled persons</strong> are granted precedence.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-indigo-800 whitespace-nowrap bg-indigo-100/80 px-3 py-1.5 rounded-lg border border-indigo-200">
                    Vulnerable Party Ranks #1
                  </span>
                </div>

                {/* Stage 4 */}
                <div className="p-4 rounded-2xl bg-white border-2 border-blue-300 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-mono font-bold flex items-center justify-center text-sm flex-shrink-0">
                      4
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-blue-700 uppercase bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          Judicial Mandate
                        </span>
                        <span className="text-xs font-bold text-court-900">Higher Court Stay Order</span>
                      </div>
                      <p className="text-xs text-court-600 mt-1">
                        Cases carrying an active High Court or Supreme Court directive for expedited time-bound disposal take precedence.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-blue-800 whitespace-nowrap bg-blue-100/80 px-3 py-1.5 rounded-lg border border-blue-200">
                    Appellate Stay Ranks #1
                  </span>
                </div>

                {/* Stage 5 */}
                <div className="p-4 rounded-2xl bg-white border-2 border-slate-300 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-slate-700 text-white font-mono font-bold flex items-center justify-center text-sm flex-shrink-0">
                      5
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-slate-700 uppercase bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          Prior Tempore, Potior Jure
                        </span>
                        <span className="text-xs font-bold text-court-900">Chronological Registry Date</span>
                      </div>
                      <p className="text-xs text-court-600 mt-1">
                        First in time, first in right. If every other legal factor is identical, the docket registered earlier by date and docket sequence is called first.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-800 whitespace-nowrap bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 font-mono">
                    Earlier Filing Date Ranks #1
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LIVE INTERACTIVE SIMULATOR */}
          {activeTab === 'simulator' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-court-50 border border-court-200 text-xs text-court-800">
                <strong>Interactive Judicial Calculator:</strong> Adjust the parameters below to see in real-time how any docket's priority score, urgency tier, and cause list ranking are calculated by JusticeFlow's engine.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Controls (Left 7 Cols) */}
                <div className="md:col-span-7 space-y-4">
                  {/* Case Type */}
                  <div className="bg-white p-4 rounded-2xl border border-court-200 shadow-xs">
                    <label className="text-xs font-bold text-court-700 uppercase tracking-wider block mb-2">
                      1. Matter Classification
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Criminal', 'Family', 'Civil'] as const).map((type) => (
                        <button
                          key={type}
                          onClick={() => setSimCaseType(type)}
                          className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                            simCaseType === type
                              ? 'bg-court-900 text-white border-court-900 shadow-xs'
                              : 'bg-court-50 text-court-700 border-court-200 hover:bg-court-100'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>

                    {simCaseType === 'Criminal' && (
                      <label className="flex items-center gap-2 mt-3 cursor-pointer text-xs font-medium text-court-800 bg-red-50 p-2 rounded-lg border border-red-200">
                        <input
                          type="checkbox"
                          checked={simIsHeinous}
                          onChange={(e) => setSimIsHeinous(e.target.checked)}
                          className="rounded text-red-600 focus:ring-red-500 w-4 h-4"
                        />
                        <span>Heinous Charge (POCSO / Sec 302 IPC / Rape / Commercial NDPS) [+25 pts]</span>
                      </label>
                    )}
                  </div>

                  {/* Custody Posture */}
                  <div className="bg-white p-4 rounded-2xl border border-court-200 shadow-xs space-y-2">
                    <label className="text-xs font-bold text-court-700 uppercase tracking-wider block">
                      2. Liberty & Custody Posture
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-court-800 p-2 rounded-lg hover:bg-court-50 border border-court-100">
                      <input
                        type="checkbox"
                        checked={simInCustody}
                        onChange={(e) => setSimInCustody(e.target.checked)}
                        className="rounded text-rose-600 focus:ring-rose-500 w-4 h-4"
                      />
                      <span>Accused in Active Judicial Remand / Prison [+25 pts]</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-court-800 p-2 rounded-lg hover:bg-court-50 border border-court-100">
                      <input
                        type="checkbox"
                        checked={simHasBailPending}
                        onChange={(e) => setSimHasBailPending(e.target.checked)}
                        className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4"
                      />
                      <span>Urgent Bail Petition Actively Pending [+10 pts]</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-court-800 p-2 rounded-lg hover:bg-court-50 border border-court-100">
                      <input
                        type="checkbox"
                        checked={simHasBailMisuse}
                        onChange={(e) => setSimHasBailMisuse(e.target.checked)}
                        className="rounded text-red-600 focus:ring-red-500 w-4 h-4"
                      />
                      <span>Section 439(2) Bail Abuse / Witness Tampering Alert [+35 pts]</span>
                    </label>
                  </div>

                  {/* Vulnerability & Pendency */}
                  <div className="bg-white p-4 rounded-2xl border border-court-200 shadow-xs space-y-3">
                    <label className="text-xs font-bold text-court-700 uppercase tracking-wider block">
                      3. Vulnerability & Pendency Age
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-court-800 p-2 rounded-lg hover:bg-court-50 border border-court-100">
                      <input
                        type="checkbox"
                        checked={simIsVulnerable}
                        onChange={(e) => setSimIsVulnerable(e.target.checked)}
                        className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                      />
                      <span>Vulnerable Demographic (Minor Child, Octogenarian Senior, PwD) [+15 pts]</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-court-800 p-2 rounded-lg hover:bg-court-50 border border-court-100">
                      <input
                        type="checkbox"
                        checked={simHasStay}
                        onChange={(e) => setSimHasStay(e.target.checked)}
                        className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                      <span>Higher Court Fast-Track Stay Directive Active [+10 pts]</span>
                    </label>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-court-700">Years Pending in Registry:</span>
                        <span className="font-mono font-bold text-amber-700">{simYearsPending} Year(s) (+{simPendency} pts)</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="8"
                        step="0.5"
                        value={simYearsPending}
                        onChange={(e) => setSimYearsPending(parseFloat(e.target.value))}
                        className="w-full h-2 bg-court-200 rounded-lg appearance-none cursor-pointer accent-court-900"
                      />
                    </div>
                  </div>
                </div>

                {/* Live Output Card (Right 5 Cols) */}
                <div className="md:col-span-5 bg-court-900 text-white p-6 rounded-3xl flex flex-col justify-between shadow-xl">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-court-800">
                      <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                        Live Score Calculation
                      </span>
                      <PriorityBadge tier={simTier} score={simTotalScore} size="md" />
                    </div>

                    <div className="mt-6 flex flex-col items-center">
                      <ScoreGauge score={simTotalScore} tier={simTier} size={150} strokeWidth={12} />
                      <p className="mt-3 text-xs font-medium text-court-300 text-center">
                        Calculated Algorithmic Priority Score
                      </p>
                    </div>

                    {/* Breakdown List */}
                    <div className="mt-6 space-y-2 text-xs font-mono">
                      <div className="flex items-center justify-between py-1 border-b border-court-800">
                        <span className="text-court-400">Liberty & Custody:</span>
                        <span className="text-rose-400 font-bold">+{simCustody} pts</span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-court-800">
                        <span className="text-court-400">Offense Severity:</span>
                        <span className="text-amber-400 font-bold">+{simSeverity} pts</span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-court-800">
                        <span className="text-court-400">Vulnerable Group:</span>
                        <span className="text-indigo-400 font-bold">+{simVulnerability} pts</span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-court-800">
                        <span className="text-court-400">Pendency Delay:</span>
                        <span className="text-amber-400 font-bold">+{simPendency} pts</span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-court-800">
                        <span className="text-court-400">Higher Court Stay:</span>
                        <span className="text-blue-400 font-bold">+{simStatutory} pts</span>
                      </div>
                      <div className="flex items-center justify-between pt-2 text-sm font-bold">
                        <span className="text-white">Total Priority Score:</span>
                        <span className="text-amber-400 font-extrabold">{simTotalScore} / 100 PTS</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 p-3 rounded-2xl bg-court-800/80 border border-court-700/80 text-[11px] text-court-300">
                    <strong>Cause List Prediction:</strong> This case would be placed in the <strong>{simTier.toUpperCase()}</strong> tier and scheduled for hearing at <strong>{simTier === 'Urgent' ? '10:30 AM (Item #1-#3)' : simTier === 'High' ? '11:10 AM (Morning Session)' : '2:15 PM (Post-Lunch)'}</strong>.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HEARING SCHEDULE & TIME SLOTS */}
          {activeTab === 'schedule' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-court-50 border border-court-200 text-xs text-court-800 flex items-start gap-3">
                <Calendar className="w-5 h-5 text-court-600 flex-shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong>Daily Cause List Time Slotting Protocol:</strong> Each court day commences at <strong>10:30 AM</strong>. JusticeFlow allocates judicial hearing intervals of <strong>20 minutes per docket item</strong> strictly in descending order of priority score.
                </div>
              </div>

              {/* Visual Schedule Timeline */}
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-red-50/50 border border-red-200 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="font-mono font-extrabold text-sm text-red-700 bg-red-100 px-3 py-1.5 rounded-xl border border-red-200">
                      10:30 AM
                    </div>
                    <div>
                      <h4 className="font-bold text-court-900 text-xs">Item #1: Supreme Urgent Matter</h4>
                      <p className="text-[11px] text-court-600">Active Undertrial Incarceration / Heinous POCSO (Score 90-100)</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-red-700 font-mono">Rank #1 Slot</span>
                </div>

                <div className="p-4 rounded-2xl bg-red-50/30 border border-red-200 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="font-mono font-extrabold text-sm text-red-700 bg-red-100 px-3 py-1.5 rounded-xl border border-red-200">
                      10:50 AM
                    </div>
                    <div>
                      <h4 className="font-bold text-court-900 text-xs">Item #2: Urgent Custodial / Bail Application</h4>
                      <p className="text-[11px] text-court-600">Sec 439 Regular Bail / Witness Tampering (Score ≥ 90)</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-red-700 font-mono">Rank #2 Slot</span>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="font-mono font-extrabold text-sm text-amber-700 bg-amber-100 px-3 py-1.5 rounded-xl border border-amber-200">
                      11:10 AM
                    </div>
                    <div>
                      <h4 className="font-bold text-court-900 text-xs">Item #3: High Priority Backlog & Child Custody</h4>
                      <p className="text-[11px] text-court-600">5+ Year Institutional Delay or Sensitive Family Matter (Score 75-89)</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-700 font-mono">Rank #3 Slot</span>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/30 border border-amber-200 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="font-mono font-extrabold text-sm text-amber-700 bg-amber-100 px-3 py-1.5 rounded-xl border border-amber-200">
                      11:30 AM
                    </div>
                    <div>
                      <h4 className="font-bold text-court-900 text-xs">Item #4: High Priority Fast-Track Directive</h4>
                      <p className="text-[11px] text-court-600">Superior Court Stay Order / Demolition Stay (Score 75-89)</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-700 font-mono">Rank #4 Slot</span>
                </div>

                <div className="p-4 rounded-2xl bg-court-100/60 border border-court-200 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="font-mono font-extrabold text-sm text-court-700 bg-court-200 px-3 py-1.5 rounded-xl border border-court-300">
                      1:00 PM – 2:00 PM
                    </div>
                    <div>
                      <h4 className="font-bold text-court-900 text-xs">Judicial Lunch Recess & Chambers Conference</h4>
                      <p className="text-[11px] text-court-600">All top urgent constitutional liberty items disposed prior to recess</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-court-500 font-mono">Recess</span>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-court-200 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="font-mono font-extrabold text-sm text-court-800 bg-court-100 px-3 py-1.5 rounded-xl border border-court-200">
                      2:00 PM onwards
                    </div>
                    <div>
                      <h4 className="font-bold text-court-900 text-xs">Items #5+: Regular Civil & Routine Docket Items</h4>
                      <p className="text-[11px] text-court-600">Medium & Normal Priority matters (Score &lt; 75)</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 font-mono">Regular Registry</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-court-50 p-4 border-t border-court-200 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2 text-xs text-court-500">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Compliant with National Judicial Data Grid (NJDG) Standards</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-court-900 text-white font-bold text-xs hover:bg-court-800 transition-colors shadow"
          >
            Got It, Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
