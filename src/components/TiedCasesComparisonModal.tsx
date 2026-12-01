import React from 'react';
import { 
  Scale, 
  X, 
  Trophy, 
  CheckCircle2, 
  Minus, 
  Clock, 
  AlertTriangle, 
  ShieldAlert, 
  Calendar, 
  FileText, 
  ArrowRight,
  Gavel,
  ChevronRight
} from 'lucide-react';
import { CaseData, PriorityEvaluation } from '../lib/priorityEngine';
import { PriorityBadge } from './PriorityBadge';

interface TiedCasesComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseA: { caseItem: CaseData; evaluation: PriorityEvaluation; rank: number; timeSlot: string } | null;
  caseB: { caseItem: CaseData; evaluation: PriorityEvaluation; rank: number; timeSlot: string } | null;
  tieReason: string;
}

export const TiedCasesComparisonModal: React.FC<TiedCasesComparisonModalProps> = ({
  isOpen,
  onClose,
  caseA,
  caseB,
  tieReason
}) => {
  if (!isOpen || !caseA || !caseB) return null;

  const score = caseA.evaluation.score;

  // Evaluate the 5 stages head to head
  // Stage 1: Liberty
  const aLiberty = caseA.caseItem.inCustody || caseA.caseItem.hasBailMisuseRisk;
  const bLiberty = caseB.caseItem.inCustody || caseB.caseItem.hasBailMisuseRisk;
  const stage1Decided = aLiberty !== bLiberty;
  const stage1Winner = stage1Decided ? (aLiberty ? 'A' : 'B') : null;

  // Stage 2: Systemic Delay
  const aYrs = caseA.caseItem.yearsPending || 0;
  const bYrs = caseB.caseItem.yearsPending || 0;
  const stage2Decided = !stage1Decided && Math.abs(aYrs - bYrs) >= 0.1;
  const stage2Winner = stage2Decided ? (aYrs > bYrs ? 'A' : 'B') : null;

  // Stage 3: Vulnerability
  const aVuln = !!caseA.caseItem.isVulnerableGroup;
  const bVuln = !!caseB.caseItem.isVulnerableGroup;
  const stage3Decided = !stage1Decided && !stage2Decided && aVuln !== bVuln;
  const stage3Winner = stage3Decided ? (aVuln ? 'A' : 'B') : null;

  // Stage 4: Stay
  const aStay = !!caseA.caseItem.hasHigherCourtStay;
  const bStay = !!caseB.caseItem.hasHigherCourtStay;
  const stage4Decided = !stage1Decided && !stage2Decided && !stage3Decided && aStay !== bStay;
  const stage4Winner = stage4Decided ? (aStay ? 'A' : 'B') : null;

  // Stage 5: Filing Date
  const dateA = new Date(caseA.caseItem.filingDate || '2099-01-01').getTime();
  const dateB = new Date(caseB.caseItem.filingDate || '2099-01-01').getTime();
  const stage5Decided = !stage1Decided && !stage2Decided && !stage3Decided && !stage4Decided && dateA !== dateB;
  const stage5Winner = stage5Decided ? (dateA < dateB ? 'A' : 'B') : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl border border-court-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-court-900 text-white p-6 border-b border-court-800 flex items-start justify-between flex-shrink-0">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 flex items-center justify-center text-slate-950 shadow flex-shrink-0">
              <Scale className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  Judicial Tie-Breaker Resolution
                </span>
                <span className="text-xs font-mono font-bold text-white bg-amber-600 px-2 py-0.5 rounded-full">
                  Scores Tied at {score} PTS
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-white tracking-tight mt-1">
                Deterministic Head-to-Head Case Comparison
              </h2>
              <p className="text-xs text-court-300 mt-1">
                Both cases received the exact same score ({score} PTS). Here is the constitutional audit showing why <strong>Item #{caseA.rank}</strong> takes listing priority over <strong>Item #{caseB.rank}</strong>.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-court-400 hover:text-white hover:bg-court-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Deciding Factor Callout Banner */}
          <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-400 flex items-start gap-3">
            <Trophy className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-[10px] font-mono font-bold text-amber-900 uppercase tracking-wider block">
                Tie-Breaker Ruling Factor
              </span>
              <p className="text-sm font-extrabold text-court-950 mt-0.5">
                {tieReason || 'Resolved via deterministic constitutional cascade'}
              </p>
              <p className="text-xs text-court-600 mt-1">
                Item #{caseA.rank} ({caseA.caseItem.caseNo}) is scheduled at <strong>{caseA.timeSlot}</strong>; Item #{caseB.rank} ({caseB.caseItem.caseNo}) is scheduled at <strong>{caseB.timeSlot}</strong>.
              </p>
            </div>
          </div>

          {/* Side-by-side Dossier Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Case A (Winner) */}
            <div className="p-5 rounded-2xl bg-amber-50/40 border-2 border-amber-300 relative shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-amber-200">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-amber-400 text-slate-950 font-mono font-black text-xs flex items-center justify-center ring-2 ring-amber-300">
                    #{caseA.rank}
                  </span>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-amber-800 block">
                      TIE-BREAKER WINNER
                    </span>
                    <strong className="text-court-900 font-mono text-xs">{caseA.caseItem.caseNo}</strong>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-extrabold text-court-900 block">{caseA.timeSlot}</span>
                  <PriorityBadge tier={caseA.evaluation.tier} score={caseA.evaluation.score} size="sm" />
                </div>
              </div>

              <h4 className="text-xs font-bold text-court-900 mt-3 line-clamp-1">{caseA.caseItem.title}</h4>
              <p className="text-[11px] text-court-500 font-mono mt-0.5">{caseA.caseItem.caseType} • {caseA.caseItem.courtroom || 'Principal Bench'}</p>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded-lg bg-white border border-amber-200">
                  <span className="text-[10px] text-court-500 block">Custody State:</span>
                  <strong className={caseA.caseItem.inCustody ? "text-rose-700" : "text-court-700"}>
                    {caseA.caseItem.inCustody ? "In Jail (Remand)" : "On Bail"}
                  </strong>
                </div>
                <div className="p-2 rounded-lg bg-white border border-amber-200">
                  <span className="text-[10px] text-court-500 block">Pendency Delay:</span>
                  <strong className="text-amber-800">{caseA.caseItem.yearsPending} Years</strong>
                </div>
                <div className="p-2 rounded-lg bg-white border border-amber-200">
                  <span className="text-[10px] text-court-500 block">Vulnerable Group:</span>
                  <strong>{caseA.caseItem.isVulnerableGroup ? "Yes (Protected)" : "Standard"}</strong>
                </div>
                <div className="p-2 rounded-lg bg-white border border-amber-200">
                  <span className="text-[10px] text-court-500 block">Filing Date:</span>
                  <strong>{caseA.caseItem.filingDate || "—"}</strong>
                </div>
              </div>
            </div>

            {/* Case B (Conceded) */}
            <div className="p-5 rounded-2xl bg-court-50/70 border border-court-200 relative shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-court-200">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-court-200 text-court-800 font-mono font-bold text-xs flex items-center justify-center">
                    #{caseB.rank}
                  </span>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-court-500 block">
                      TIED RUNNER-UP
                    </span>
                    <strong className="text-court-900 font-mono text-xs">{caseB.caseItem.caseNo}</strong>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-court-700 block">{caseB.timeSlot}</span>
                  <PriorityBadge tier={caseB.evaluation.tier} score={caseB.evaluation.score} size="sm" />
                </div>
              </div>

              <h4 className="text-xs font-bold text-court-900 mt-3 line-clamp-1">{caseB.caseItem.title}</h4>
              <p className="text-[11px] text-court-500 font-mono mt-0.5">{caseB.caseItem.caseType} • {caseB.caseItem.courtroom || 'Principal Bench'}</p>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded-lg bg-white border border-court-200">
                  <span className="text-[10px] text-court-500 block">Custody State:</span>
                  <strong className={caseB.caseItem.inCustody ? "text-rose-700" : "text-court-700"}>
                    {caseB.caseItem.inCustody ? "In Jail (Remand)" : "On Bail"}
                  </strong>
                </div>
                <div className="p-2 rounded-lg bg-white border border-court-200">
                  <span className="text-[10px] text-court-500 block">Pendency Delay:</span>
                  <strong className="text-court-700">{caseB.caseItem.yearsPending} Years</strong>
                </div>
                <div className="p-2 rounded-lg bg-white border border-court-200">
                  <span className="text-[10px] text-court-500 block">Vulnerable Group:</span>
                  <strong>{caseB.caseItem.isVulnerableGroup ? "Yes (Protected)" : "Standard"}</strong>
                </div>
                <div className="p-2 rounded-lg bg-white border border-court-200">
                  <span className="text-[10px] text-court-500 block">Filing Date:</span>
                  <strong>{caseB.caseItem.filingDate || "—"}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* 5-Stage Step-by-Step Resolution Cascade */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-court-700 mb-3 font-mono">
              Constitutional 5-Stage Cascade Evaluation
            </h4>

            <div className="space-y-2 text-xs">
              {/* Stage 1 */}
              <div className={`p-3 rounded-xl border flex items-center justify-between ${
                stage1Decided ? 'bg-amber-50 border-amber-300 font-semibold' : 'bg-white border-court-200 text-court-600'
              }`}>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-court-100 font-mono text-[10px] font-bold flex items-center justify-center">1</span>
                  <div>
                    <strong className="text-court-900 block">Stage 1: Article 21 Liberty (Incarceration vs Bail)</strong>
                    <span className="text-[11px] text-court-500">
                      Case #{caseA.caseItem.caseNo}: {caseA.caseItem.inCustody ? "In Jail" : "On Bail"} vs Case #{caseB.caseItem.caseNo}: {caseB.caseItem.inCustody ? "In Jail" : "On Bail"}
                    </span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                  stage1Decided ? 'bg-amber-200 text-amber-950' : 'bg-court-100 text-court-600'
                }`}>
                  {stage1Decided ? `DECIDED: Winner Case ${stage1Winner}` : 'TIED (Both In Jail)'}
                </span>
              </div>

              {/* Stage 2 */}
              <div className={`p-3 rounded-xl border flex items-center justify-between ${
                stage2Decided ? 'bg-amber-50 border-amber-300 font-semibold' : 'bg-white border-court-200 text-court-600'
              }`}>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-court-100 font-mono text-[10px] font-bold flex items-center justify-center">2</span>
                  <div>
                    <strong className="text-court-900 block">Stage 2: Systemic Delay / Pendency Backlog</strong>
                    <span className="text-[11px] text-court-500">
                      Case #{caseA.caseItem.caseNo}: {caseA.caseItem.yearsPending} yrs vs Case #{caseB.caseItem.caseNo}: {caseB.caseItem.yearsPending} yrs
                    </span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                  stage2Decided ? 'bg-amber-300 text-amber-950 ring-1 ring-amber-400' : 'bg-court-100 text-court-600'
                }`}>
                  {stage2Decided ? `🏆 DECIDED HERE: Case A delayed longer (+${Math.abs(aYrs - bYrs).toFixed(1)} yrs)` : 'TIED'}
                </span>
              </div>

              {/* Stage 3 */}
              <div className={`p-3 rounded-xl border flex items-center justify-between ${
                stage3Decided ? 'bg-amber-50 border-amber-300 font-semibold' : 'bg-white border-court-200 text-court-600'
              }`}>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-court-100 font-mono text-[10px] font-bold flex items-center justify-center">3</span>
                  <div>
                    <strong className="text-court-900 block">Stage 3: Vulnerable Demographic Protection</strong>
                    <span className="text-[11px] text-court-500">
                      Child victims, senior citizens (70+), or destitute claimants
                    </span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                  stage3Decided ? 'bg-amber-300 text-amber-950' : 'bg-court-100 text-court-500'
                }`}>
                  {stage3Decided ? `DECIDED: Winner Case ${stage3Winner}` : stage2Decided ? 'Bypassed (Decided at Stage 2)' : 'TIED'}
                </span>
              </div>

              {/* Stage 4 */}
              <div className={`p-3 rounded-xl border flex items-center justify-between ${
                stage4Decided ? 'bg-amber-50 border-amber-300 font-semibold' : 'bg-white border-court-200 text-court-600'
              }`}>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-court-100 font-mono text-[10px] font-bold flex items-center justify-center">4</span>
                  <div>
                    <strong className="text-court-900 block">Stage 4: Higher Court Stay & Directives</strong>
                    <span className="text-[11px] text-court-500">
                      Supreme Court / High Court fast-track disposal mandates
                    </span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                  stage4Decided ? 'bg-amber-300 text-amber-950' : 'bg-court-100 text-court-500'
                }`}>
                  {stage4Decided ? `DECIDED: Winner Case ${stage4Winner}` : stage2Decided || stage3Decided ? 'Bypassed' : 'TIED'}
                </span>
              </div>

              {/* Stage 5 */}
              <div className={`p-3 rounded-xl border flex items-center justify-between ${
                stage5Decided ? 'bg-amber-50 border-amber-300 font-semibold' : 'bg-white border-court-200 text-court-600'
              }`}>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-court-100 font-mono text-[10px] font-bold flex items-center justify-center">5</span>
                  <div>
                    <strong className="text-court-900 block">Stage 5: Prior Tempore, Potior Jure (Chronological Filing)</strong>
                    <span className="text-[11px] text-court-500">
                      Filing Date: {caseA.caseItem.filingDate || '—'} vs {caseB.caseItem.filingDate || '—'}
                    </span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                  stage5Decided ? 'bg-amber-300 text-amber-950' : 'bg-court-100 text-court-500'
                }`}>
                  {stage5Decided ? `DECIDED: Winner Case ${stage5Winner}` : 'Bypassed'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-court-50 p-4 border-t border-court-200 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2 text-xs text-court-600">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Deterministic Judicial Resolution — 0% Chance of Subjective Manipulation</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-court-900 text-white font-bold text-xs hover:bg-court-800 transition-colors shadow"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
