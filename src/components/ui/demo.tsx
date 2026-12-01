import React from "react";
import { Link } from "react-router-dom";
import { Scale, ArrowLeft, Gavel, ShieldCheck, Sparkles, BookOpen, Layers } from "lucide-react";
import { JusticePourMenu } from "@/components/ui/justice-pour-menu";
import { DEFAULT_JUDICIAL_ITEMS } from "@/components/ui/justice-pour-data";
import { ErrorBoundary } from "@/components/ErrorBoundary";

export default function JusticeTriageStageDemo() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Institutional Top Banner */}
      <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 lg:px-12 h-16 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors border border-slate-700/60"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span>Return to Courtroom</span>
          </Link>
          <div className="h-5 w-[1px] bg-slate-800" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center text-slate-950 font-bold shadow-md">
              <Scale className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight text-white flex items-center gap-1">
                Justice<span className="text-amber-400">Flow</span>
              </span>
              <span className="text-[9px] block tracking-widest text-slate-400 uppercase font-mono">
                Priority Calibration Stage
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/queue"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all"
          >
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span>Cause List</span>
          </Link>
          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 transition-all shadow-md shadow-amber-400/20"
          >
            <Gavel className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </Link>
        </div>
      </header>

      {/* Main Showcase Stage */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-10 flex flex-col items-center justify-center">
        {/* Context Brief */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Real-Time Hydraulic Evidence Simulator</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight">
            Judicial Priority Pour Stage
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
            Every legal case pours its statutory urgency vectors into a calibrated courtroom measure.
            Higher custody remand, POCSO heinous crimes, and vulnerable demographics physically fill the vessel to determine hearing priority.
          </p>
        </div>

        {/* The Judicial Pour Menu Component */}
        <div className="w-full">
          <ErrorBoundary>
            <JusticePourMenu items={DEFAULT_JUDICIAL_ITEMS} defaultValue="pocso-remand" className="w-full" />
          </ErrorBoundary>
        </div>

        {/* 5 Objective Urgency Vectors Reference Cards */}
        <div className="w-full mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-red-500/30 shadow-lg">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
              <span className="text-xs font-bold text-red-400 font-mono">Custody Remand</span>
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">Max +35 Points</span>
            <p className="text-[11px] text-slate-300 mt-1">
              Article 21 liberty safeguard for undertrials incarcerated without conviction.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-amber-500/30 shadow-lg">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
              <span className="text-xs font-bold text-amber-400 font-mono">POCSO / Heinous</span>
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">Max +25 Points</span>
            <p className="text-[11px] text-slate-300 mt-1">
              Severe non-bailable criminal offenses requiring expedited trial.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-rose-500/30 shadow-lg">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(225,29,72,0.8)]" />
              <span className="text-xs font-bold text-rose-400 font-mono">Vulnerable Demog.</span>
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">Max +20 Points</span>
            <p className="text-[11px] text-slate-300 mt-1">
              Minor children, octogenarian seniors, destitute women litigants.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-indigo-500/30 shadow-lg">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-3 h-3 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.8)]" />
              <span className="text-xs font-bold text-indigo-400 font-mono">Pendency Backlog</span>
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">Max +20 Points</span>
            <p className="text-[11px] text-slate-300 mt-1">
              Long-standing delays (&gt;3 to 10 years) choking courtroom dockets.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 shadow-lg">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <span className="text-xs font-bold text-emerald-400 font-mono">Apex Directives</span>
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">Max +10 Points</span>
            <p className="text-[11px] text-slate-300 mt-1">
              High Court & Supreme Court fast-track time-bound disposal orders.
            </p>
          </div>
        </div>

        {/* Institutional Assurance */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-500 font-mono">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Zero Wealth Bias · 100% Deterministic Fluid Scoring · National Judicial Grid Ready</span>
        </div>
      </main>
    </div>
  );
}
