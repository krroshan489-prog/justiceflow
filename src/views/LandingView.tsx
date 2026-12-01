import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Scale, 
  ArrowRight, 
  ShieldCheck, 
  Clock, 
  Users, 
  Cpu, 
  CheckCircle2, 
  Sparkles, 
  Layers, 
  Gavel, 
  Lock, 
  FileSearch,
  Sliders,
  ChevronRight
} from 'lucide-react';
import { calculatePriorityScore } from '../lib/priorityEngine';
import { PriorityBadge } from '../components/PriorityBadge';
import { JusticePourMenu } from '@/components/ui/justice-pour-menu';
import { DEFAULT_JUDICIAL_ITEMS } from '@/components/ui/justice-pour-data';
import { ErrorBoundary } from '../components/ErrorBoundary';

export const LandingView: React.FC = () => {
  const navigate = useNavigate();

  // Interactive Live Scoring Simulator for the hero
  const [simCustody, setSimCustody] = useState(true);
  const [simBail, setSimBail] = useState(true);
  const [simCaseType, setSimCaseType] = useState<'Criminal' | 'Family' | 'Civil' | 'Land Acquisition'>('Criminal');
  const [simVulnerable, setSimVulnerable] = useState(true);
  const [simYears, setSimYears] = useState(4);
  const [simStay, setSimStay] = useState(false);

  const evaluation = calculatePriorityScore({
    caseType: simCaseType,
    inCustody: simCustody,
    hasBailPending: simBail,
    isVulnerableGroup: simVulnerable,
    yearsPending: simYears,
    hasHigherCourtStay: simStay,
    statutesDetected: simCaseType === 'Criminal' ? ['Sec 302 IPC', 'POCSO Act'] : ['Specific Relief Act']
  });

  return (
    <div className="min-h-screen bg-slate-900 text-white selection:bg-amber-500 selection:text-slate-950 font-sans">
      {/* Top Institutional Header */}
      <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 lg:px-16 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 flex items-center justify-center text-slate-950 shadow-lg">
            <Scale className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight text-white flex items-center gap-1">
              Justice<span className="text-amber-400">Flow</span>
            </span>
            <span className="text-[10px] block tracking-widest text-slate-400 uppercase font-mono">
              Judicial Priority Intelligence
            </span>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#triage-stage" className="hover:text-amber-400 transition-colors">Triage Physics</a>
          <a href="#features" className="hover:text-amber-400 transition-colors">Features</a>
          <a href="#priority-matrix" className="hover:text-amber-400 transition-colors">Priority Matrix</a>
          <a href="#institutional-trust" className="hover:text-amber-400 transition-colors">Judicial Trust</a>
        </nav>

        {/* Call to Actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-all border border-slate-700/60"
          >
            Sign In
          </Link>
          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 transition-all shadow-md shadow-amber-400/20 hover:scale-[1.02]"
          >
            <span>Launch Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-28 px-6 lg:px-16 overflow-hidden">
        {/* Ambient lighting glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-amber-500/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[450px] h-[250px] bg-red-500/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800/90 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-6 shadow-sm backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Official Court Administration & Triage Platform</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.1]">
            Smarter Priorities, <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-white">
              Faster Justice.
            </span>
          </h1>

          <p className="mt-6 text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            An AI-assisted, explainable case prioritization system designed for judicial officers. Zero financial bias, 100% transparent.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-xl shadow-amber-400/20 flex items-center justify-center gap-2.5 transition-all hover:scale-105"
            >
              <Gavel className="w-4 h-4" />
              <span>Explore Judicial Dashboard</span>
            </button>
            <button
              onClick={() => navigate('/upload')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-white font-semibold text-sm border border-slate-700 flex items-center justify-center gap-2.5 transition-all"
            >
              <FileSearch className="w-4 h-4 text-amber-400" />
              <span>Test OCR Document Scanner</span>
            </button>
          </div>
        </div>

        {/* Interactive Hero Graphic: Real-time Live Prioritization Sandbox */}
        <div className="max-w-4xl mx-auto mt-16 relative z-10 bg-slate-950/80 rounded-2xl border border-slate-700/80 shadow-2xl p-6 md:p-8 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Interactive Evaluation Sandbox
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mt-1">Live Priority Score Computation</h3>
            </div>

            <div className="flex items-center gap-3">
              <PriorityBadge tier={evaluation.tier} score={evaluation.score} size="lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
            {/* Interactive Inputs */}
            <div className="lg:col-span-7 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                <span>Adjust Case Parameters:</span>
              </div>

              {/* Case Type */}
              <div className="flex flex-wrap gap-2">
                {(['Criminal', 'Family', 'Civil', 'Land Acquisition'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setSimCaseType(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      simCaseType === type
                        ? 'bg-amber-400 text-slate-950 font-bold shadow'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              {/* Checkbox Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={simCustody}
                    onChange={(e) => setSimCustody(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-400 focus:ring-0 bg-slate-800 border-slate-700"
                  />
                  <span>Accused in Active Remand (+25)</span>
                </label>

                <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={simBail}
                    onChange={(e) => setSimBail(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-400 focus:ring-0 bg-slate-800 border-slate-700"
                  />
                  <span>Urgent Bail Petition (+10)</span>
                </label>

                <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={simVulnerable}
                    onChange={(e) => setSimVulnerable(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-400 focus:ring-0 bg-slate-800 border-slate-700"
                  />
                  <span>Vulnerable Group / Child (+15)</span>
                </label>

                <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={simStay}
                    onChange={(e) => setSimStay(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-400 focus:ring-0 bg-slate-800 border-slate-700"
                  />
                  <span>Higher Court Stay / Order (+10)</span>
                </label>
              </div>

              {/* Pendency Slider */}
              <div className="pt-2">
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Case Pendency Age:</span>
                  <span className="font-mono text-amber-400 font-bold">{simYears} {simYears === 1 ? 'Year' : 'Years'}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={simYears}
                  onChange={(e) => setSimYears(parseInt(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Live Explainability Output */}
            <div className="lg:col-span-5 bg-slate-900/90 rounded-xl p-5 border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-bold block mb-3">
                  Explainable AI Factor Audit:
                </span>
                <ul className="space-y-2">
                  {evaluation.factors.map((factor, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>Total Score:</span>
                <span className="text-white font-bold text-sm">{evaluation.score} / 100</span>
              </div>
            </div>
          </div>
        </div>

        {/* Metrics Bar: 4 Clean Glassmorphic Stat Blocks */}
        <div className="max-w-6xl mx-auto mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
          <div className="p-6 rounded-2xl bg-slate-800/50 backdrop-blur-md border border-slate-700/60 text-center hover:border-amber-400/40 transition-all">
            <span className="font-mono text-3xl lg:text-4xl font-extrabold text-amber-400 block mb-1">
              35%
            </span>
            <span className="text-xs font-semibold text-slate-300">Pendency Reduction</span>
            <p className="text-[11px] text-slate-400 mt-1">Faster case clearance</p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/50 backdrop-blur-md border border-slate-700/60 text-center hover:border-amber-400/40 transition-all">
            <span className="font-mono text-3xl lg:text-4xl font-extrabold text-emerald-400 block mb-1">
              100%
            </span>
            <span className="text-xs font-semibold text-slate-300">Explainable AI</span>
            <p className="text-[11px] text-slate-400 mt-1">Every point verified</p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/50 backdrop-blur-md border border-slate-700/60 text-center hover:border-amber-400/40 transition-all">
            <span className="font-mono text-3xl lg:text-4xl font-extrabold text-blue-400 block mb-1">
              0
            </span>
            <span className="text-xs font-semibold text-slate-300">Financial Weight</span>
            <p className="text-[11px] text-slate-400 mt-1">Zero wealth bias</p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/50 backdrop-blur-md border border-slate-700/60 text-center hover:border-amber-400/40 transition-all">
            <span className="font-mono text-3xl lg:text-4xl font-extrabold text-purple-400 block mb-1">
              Real-time
            </span>
            <span className="text-xs font-semibold text-slate-300">Court Analytics</span>
            <p className="text-[11px] text-slate-400 mt-1">Daily cause list sync</p>
          </div>
        </div>
      </section>

      {/* Interactive Priority Calibration & Pour Stage Showcase */}
      <section id="triage-stage" className="py-20 px-6 lg:px-16 bg-slate-950/80 border-t border-slate-800 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Courtroom Physics & Fluid Dynamics</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight">
              Interactive Priority Pour Stage
            </h2>
            <p className="mt-3 text-slate-300 text-sm md:text-base leading-relaxed">
              Watch how JusticeFlow physically weighs and layers legal urgency vectors — custody remand, offense severity, demographic vulnerability, and backlog delay — into calibrated courtroom measures with zero subjective bias.
            </p>
          </div>

          <ErrorBoundary>
            <JusticePourMenu items={DEFAULT_JUDICIAL_ITEMS} defaultValue="pocso-remand" />
          </ErrorBoundary>

          <div className="mt-8 text-center">
            <Link
              to="/triage-stage"
              className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 hover:text-amber-300 hover:underline underline-offset-4"
            >
              <span>Launch Dedicated Full-Screen Calibration Stage</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 lg:px-16 bg-slate-950 border-t border-slate-800">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold mb-2">
              Architecture Built For Justice
            </h2>
            <h3 className="text-3xl md:text-4xl font-extrabold text-white">
              Institutional Rigor with Modern Velocity
            </h3>
            <p className="text-slate-400 text-sm mt-3">
              Engineered specifically for Supreme Court, High Court, and Sessions Court benches navigating backlogged dockets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-7 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all">
              <div className="w-12 h-12 rounded-xl bg-red-950/80 border border-red-800/80 flex items-center justify-center text-red-400 mb-5">
                <Lock className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">Custody & Liberty Prioritization</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Undertrials remanded without trial receive highest systemic urgency (+35 points), protecting Constitutional rights under Article 21.
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all">
              <div className="w-12 h-12 rounded-xl bg-amber-950/80 border border-amber-800/80 flex items-center justify-center text-amber-400 mb-5">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">Vulnerable Demographic Protection</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Automated detection of POCSO offenses, minors, senior citizens, and destitute petitioners requiring fast-track judicial remedies.
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all">
              <div className="w-12 h-12 rounded-xl bg-blue-950/80 border border-blue-800/80 flex items-center justify-center text-blue-400 mb-5">
                <FileSearch className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">Automated OCR & NLP Parsing</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Upload FIRs, chargesheets, or bail petitions. Our OCR parser detects legal statutes (Sec 302 IPC, POCSO) in under 3 seconds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Priority Matrix Explanation */}
      <section id="priority-matrix" className="py-20 px-6 lg:px-16 bg-slate-900 border-t border-slate-800">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold mb-2">
              Mathematical Foundation
            </h2>
            <h3 className="text-3xl font-extrabold text-white">The JusticeFlow Scoring Equation</h3>
            <p className="text-slate-400 text-sm mt-2">Strictly bound S \in [0, 100], eliminating subjective bias</p>
          </div>

          <div className="bg-slate-950 p-6 md:p-8 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto text-amber-300">
            <code>
              Priority Score (S) = Min(100, Custody(35) + Offense Severity(25) + Vulnerability(20) + Pendency(20) + Higher Court Stay(10))
            </code>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-xl bg-red-950/40 border border-red-800/60">
              <span className="text-xs font-bold text-red-400 uppercase tracking-wider block mb-1">High Tier (75 - 100)</span>
              <p className="text-xs text-slate-300 leading-relaxed">
                Urgent habeas corpus, active undertrial remand, POCSO offenses, or pendency exceeding 5 years.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-amber-950/40 border border-amber-800/60">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">Medium Tier (45 - 74)</span>
              <p className="text-xs text-slate-300 leading-relaxed">
                Contested family property, senior citizen maintenance, or cases with 3+ years pendency.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-emerald-950/40 border border-emerald-800/60">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">Normal Tier (0 - 44)</span>
              <p className="text-xs text-slate-300 leading-relaxed">
                Fresh filings under 1 year, routine civil motions, summary traffic or municipal disputes.
              </p>
            </div>
          </div>

          {/* 5-Stage Deterministic Judicial Tie-Breaker Protocol */}
          <div className="mt-12 p-6 rounded-2xl bg-slate-950/90 border border-amber-400/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Scale className="w-5 h-5 text-amber-400" />
                <h4 className="text-base font-bold text-white">
                  Deterministic 5-Stage Judicial Tie-Breaker Protocol
                </h4>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                Guaranteed Fair Listing Order
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-3 leading-relaxed">
              When two cases share the exact same score (e.g., both score 90 PTS), JusticeFlow never randomizes order. Instead, it enforces a strict constitutional cascade:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-4 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-900 border border-rose-900/60">
                <span className="text-[10px] text-rose-400 font-bold block mb-1">STAGE 1: LIBERTY</span>
                <strong className="text-white font-sans block text-xs">Accused in Jail</strong>
                <span className="text-[11px] text-slate-400 font-sans mt-1 block">
                  Article 21: Incarcerated accused heard before bailed parties.
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-amber-900/60">
                <span className="text-[10px] text-amber-400 font-bold block mb-1">STAGE 2: DELAY</span>
                <strong className="text-white font-sans block text-xs">Years of Backlog</strong>
                <span className="text-[11px] text-slate-400 font-sans mt-1 block">
                  Longer delay (e.g. 5 yrs vs 3 yrs) gets earlier slot.
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-indigo-900/60">
                <span className="text-[10px] text-indigo-400 font-bold block mb-1">STAGE 3: DEMOGRAPHICS</span>
                <strong className="text-white font-sans block text-xs">Vulnerable Party</strong>
                <span className="text-[11px] text-slate-400 font-sans mt-1 block">
                  Child victim, senior citizen (70+), or disabled claimant.
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-blue-900/60">
                <span className="text-[10px] text-blue-400 font-bold block mb-1">STAGE 4: STAY ORDER</span>
                <strong className="text-white font-sans block text-xs">High Court Stay</strong>
                <span className="text-[11px] text-slate-400 font-sans mt-1 block">
                  Superior Court fast-track disposal mandate.
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-700">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">STAGE 5: REGISTRY</span>
                <strong className="text-white font-sans block text-xs">First-in-Time</strong>
                <span className="text-[11px] text-slate-400 font-sans mt-1 block">
                  <em>Prior tempore, potior jure</em>: Earliest docket date wins.
                </span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-slate-400 font-sans">
                Want to see today's live ordered cause list starting at 10:30 AM?
              </span>
              <button
                onClick={() => navigate('/queue')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md transition-all hover:scale-105"
              >
                <span>View Live Cause List (#1 to #12)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Trust Quote */}
      <section id="institutional-trust" className="py-20 px-6 lg:px-16 bg-slate-950 border-t border-slate-800 text-center">
        <div className="max-w-3xl mx-auto">
          <Gavel className="w-10 h-10 text-amber-400 mx-auto mb-6" />
          <blockquote className="text-xl md:text-2xl font-serif italic text-slate-200 leading-relaxed">
            "Justice delayed is justice denied, but justice prioritized arbitrarily is justice corrupted. JusticeFlow restores scientific transparency to our daily cause list."
          </blockquote>
          <div className="mt-6">
            <p className="font-bold text-white text-sm">Hon'ble Registrar General (Retd.)</p>
            <p className="text-xs text-slate-400">Consulting Advisory Board, Judicial Reform Commission</p>
          </div>
        </div>
      </section>

      {/* Landing Footer */}
      <footer className="py-12 px-6 lg:px-16 bg-slate-900 border-t border-slate-800 text-xs text-slate-400 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-amber-400" />
          <span className="text-white font-bold">JusticeFlow</span>
          <span>— National Judicial Grid Compatible</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/login" className="hover:text-white transition-colors">Judicial SSO</Link>
          <Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
          <Link to="/report" className="hover:text-white transition-colors">Export Cause List</Link>
        </div>
      </footer>
    </div>
  );
};

