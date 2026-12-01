import React from 'react';
import { 
  Scale, 
  X, 
  Clock, 
  CheckCircle2, 
  ShieldAlert, 
  Calendar, 
  FileText, 
  Gavel, 
  ArrowUpRight,
  HelpCircle,
  AlertTriangle
} from 'lucide-react';
import { PriorityBadge } from './PriorityBadge';
import { ScoreGauge } from './ScoreGauge';
import { CaseData, PriorityEvaluation } from '../lib/priorityEngine';

interface CasePriorityInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseItem: CaseData | null;
  evaluation: PriorityEvaluation | null;
  rank: number;
  timeSlot: string;
  tieBreakerNote?: string;
  onOpenExplainerProtocol: () => void;
}

export const CasePriorityInspectorModal: React.FC<CasePriorityInspectorModalProps> = ({
  isOpen,
  onClose,
  caseItem,
  evaluation,
  rank,
  timeSlot,
  tieBreakerNote,
  onOpenExplainerProtocol
}) => {
  if (!isOpen || !caseItem || !evaluation) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl border border-court-200 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-court-900 text-white p-5 border-b border-court-800 flex items-start justify-between flex-shrink-0">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-mono font-black text-sm flex-shrink-0 shadow ${
              rank === 1
                ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300'
                : rank <= 3
                ? 'bg-red-500 text-white'
                : 'bg-court-700 text-white'
            }`}>
              #{rank}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-amber-400 font-bold">
                  {caseItem.caseNo}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-court-800 text-court-300 border border-court-700">
                  {timeSlot}
                </span>
                <PriorityBadge tier={evaluation.tier} size="sm" />
              </div>
              <h3 className="text-base font-bold text-white tracking-tight mt-1 line-clamp-1">
                {caseItem.title}
              </h3>
              <p className="text-[11px] text-court-400 mt-0.5">
                {caseItem.courtroom || 'Principal Bench'} • Judge: {caseItem.judgeName || 'Hon. Judge Presiding'}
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
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Rank & Score Summary Banner */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono font-bold text-amber-800 uppercase tracking-wider block">
                Daily Cause List Placement
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-xl font-extrabold text-court-900">Rank #{rank} of Active Queue</span>
                <span className="text-xs font-semibold text-amber-700">({timeSlot})</span>
              </div>
              <p className="text-xs text-court-600 mt-1">
                Ordered deterministically based on Article 21 constitutional urgency and institutional delay.
              </p>
            </div>

            <div className="flex-shrink-0 text-center bg-white px-4 py-2.5 rounded-xl border border-amber-200 shadow-xs">
              <span className="block text-2xl font-mono font-extrabold text-court-900">
                {evaluation.score}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-court-500">
                / 100 Points
              </span>
            </div>
          </div>

          {/* Tie Breaker Reason if Applied */}
          {tieBreakerNote && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs">
              <div className="flex items-center gap-1.5 text-rose-900 font-bold uppercase tracking-wide">
                <Scale className="w-4 h-4 text-rose-600" />
                <span>Deterministic Tie-Breaker Applied</span>
              </div>
              <p className="text-rose-800 mt-1 leading-relaxed">
                {tieBreakerNote}
              </p>
            </div>
          )}

          {/* Mathematical Point Breakdown */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-court-700 mb-2.5">
              4-Pillar Algorithmic Point Allocation
            </h4>
            <div className="space-y-2 text-xs">
              {/* Custody */}
              <div className="p-3 rounded-xl bg-white border border-court-200 flex items-center justify-between">
                <div>
                  <strong className="text-court-900 block">1. Liberty & Custody Deprivation</strong>
                  <span className="text-court-500 text-[11px]">
                    {caseItem.inCustody ? "Accused in active undertrial incarceration" : "Accused released on bail / non-custodial"}
                    {caseItem.hasBailPending ? " • Bail petition pending" : ""}
                    {caseItem.hasBailMisuseRisk ? " • Bail cancellation / witness tampering alert" : ""}
                  </span>
                </div>
                <span className="font-mono font-bold text-rose-700 px-2.5 py-1 rounded bg-rose-50 border border-rose-200">
                  +{evaluation.breakdown.custody} pts
                </span>
              </div>

              {/* Severity */}
              <div className="p-3 rounded-xl bg-white border border-court-200 flex items-center justify-between">
                <div>
                  <strong className="text-court-900 block">2. Offense Severity & Category</strong>
                  <span className="text-court-500 text-[11px]">
                    {caseItem.caseType} matter • {caseItem.statutesDetected.join(', ') || 'Standard penal section'}
                  </span>
                </div>
                <span className="font-mono font-bold text-amber-700 px-2.5 py-1 rounded bg-amber-50 border border-amber-200">
                  +{evaluation.breakdown.severity} pts
                </span>
              </div>

              {/* Vulnerability */}
              <div className="p-3 rounded-xl bg-white border border-court-200 flex items-center justify-between">
                <div>
                  <strong className="text-court-900 block">3. Vulnerable Demographics</strong>
                  <span className="text-court-500 text-[11px]">
                    {caseItem.isVulnerableGroup ? "Involves minor child, senior citizen (70+), or PwD" : "Standard adult litigant claim"}
                  </span>
                </div>
                <span className="font-mono font-bold text-indigo-700 px-2.5 py-1 rounded bg-indigo-50 border border-indigo-200">
                  +{evaluation.breakdown.vulnerability} pts
                </span>
              </div>

              {/* Pendency */}
              <div className="p-3 rounded-xl bg-white border border-court-200 flex items-center justify-between">
                <div>
                  <strong className="text-court-900 block">4. Systemic Backlog / Pendency Age</strong>
                  <span className="text-court-500 text-[11px]">
                    {caseItem.yearsPending} year(s) pending in court docket (Filed {caseItem.filingDate || '—'})
                  </span>
                </div>
                <span className="font-mono font-bold text-amber-700 px-2.5 py-1 rounded bg-amber-50 border border-amber-200">
                  +{evaluation.breakdown.pendency} pts
                </span>
              </div>

              {/* Stay / Directives */}
              <div className="p-3 rounded-xl bg-white border border-court-200 flex items-center justify-between">
                <div>
                  <strong className="text-court-900 block">5. Appellate Directives & Fast-Track Stays</strong>
                  <span className="text-court-500 text-[11px]">
                    {caseItem.hasHigherCourtStay ? "Supreme Court / High Court fast-track disposal stay active" : "No higher court directives"}
                  </span>
                </div>
                <span className="font-mono font-bold text-blue-700 px-2.5 py-1 rounded bg-blue-50 border border-blue-200">
                  +{evaluation.breakdown.statutory} pts
                </span>
              </div>
            </div>
          </div>

          {/* Detected Factors Pills */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-court-700 mb-2">
              Recognized Judicial Factors
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {evaluation.factors.map((f, i) => (
                <span 
                  key={i}
                  className="text-[11px] font-medium bg-court-100 text-court-800 px-2.5 py-1 rounded-lg border border-court-200"
                >
                  ✓ {f}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-court-50 p-4 border-t border-court-200 flex items-center justify-between flex-shrink-0">
          <button
            onClick={() => {
              onClose();
              onOpenExplainerProtocol();
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-900 transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-amber-600" />
            <span>How Priority Ordering Works (Full Protocol) →</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-court-900 text-white font-bold text-xs hover:bg-court-800 transition-colors"
          >
            Close Breakdown
          </button>
        </div>
      </div>
    </div>
  );
};
