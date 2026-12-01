import React, { useState } from 'react';
import { 
  Printer, 
  Download, 
  Scale, 
  Building2, 
  CheckCircle2, 
  ShieldCheck, 
  Calendar, 
  UserCheck, 
  FileText,
  FileCheck2,
  ChevronDown
} from 'lucide-react';
import { useCaseContext } from '../context/CaseContext';
import { PriorityBadge } from '../components/PriorityBadge';
import { resolveTieBreaker } from '../lib/priorityEngine';

export const ReportView: React.FC = () => {
  const { cases, getEvaluatedCase, user, openExplainer } = useCaseContext();
  const [reportType, setReportType] = useState<'dailyQueue' | 'singleCase'>('dailyQueue');
  const [selectedCaseId, setSelectedCaseId] = useState<string>(cases[0]?.id || '');

  const rankedCases = cases
    .map((c) => ({
      caseItem: c,
      eval: getEvaluatedCase(c)
    }))
    .sort((a, b) => resolveTieBreaker(a.caseItem, b.caseItem, a.eval, b.eval).comparison);

  const selectedCase = cases.find((c) => c.id === selectedCaseId) || cases[0];
  const selectedCaseEval = selectedCase ? getEvaluatedCase(selectedCase) : null;

  const handlePrint = () => {
    window.print();
  };

  const highCount = rankedCases.filter((c) => c.eval.tier === 'High').length;
  const mediumCount = rankedCases.filter((c) => c.eval.tier === 'Medium').length;
  const normalCount = rankedCases.filter((c) => c.eval.tier === 'Normal').length;

  return (
    <div className="space-y-6">
      {/* Non-Printable Configuration & Trigger Bar */}
      <div className="no-print bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-court-500">
              Judicial Assessment Document Generator
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-court-900 tracking-tight mt-1">
            Formal Case Prioritization Assessment Report
          </h1>
          <p className="text-xs text-court-500 mt-0.5">
            Compliant with High Court Judicial Registry Rules. Ready for PDF export via browser print engine.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Report Type Selector */}
          <div className="flex items-center bg-court-100 p-1 rounded-xl border border-court-200">
            <button
              onClick={() => setReportType('dailyQueue')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                reportType === 'dailyQueue' ? 'bg-white text-court-900 shadow-xs' : 'text-court-600 hover:text-court-900'
              }`}
            >
              Cause List Assessment
            </button>
            <button
              onClick={() => setReportType('singleCase')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                reportType === 'singleCase' ? 'bg-white text-court-900 shadow-xs' : 'text-court-600 hover:text-court-900'
              }`}
            >
              Individual Case Dossier
            </button>
          </div>

          {reportType === 'singleCase' && (
            <select
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              className="text-xs font-semibold bg-white border border-court-200 rounded-xl px-3 py-2 font-mono"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.caseNo} — {c.title.substring(0, 25)}...
                </option>
              ))}
            </select>
          )}

          <button
            onClick={() => openExplainer('pillars')}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold transition-all hover:bg-amber-100 shadow-xs"
          >
            <Scale className="w-4 h-4 text-amber-600" />
            <span>How Priority Is Decided</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-court-900 hover:bg-court-800 text-white text-xs font-bold shadow-md transition-all hover:scale-105"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Download Report (PDF)</span>
          </button>
        </div>
      </div>

      {/* Printable Area (Styled to replicate an authentic judicial order / assessment) */}
      <div className="printable-area bg-white p-8 md:p-12 rounded-2xl border border-court-200/80 shadow-institutional text-court-900 max-w-4xl mx-auto">
        {/* Court Seal Header */}
        <div className="text-center border-b-2 border-court-900 pb-6 mb-8">
          <div className="w-16 h-16 rounded-full bg-court-900 text-amber-400 flex items-center justify-center mx-auto mb-3 shadow-md font-serif text-2xl font-black">
            ⚖️
          </div>
          <h2 className="text-xl md:text-2xl font-serif font-black tracking-wide uppercase text-court-950">
            HIGH COURT OF JUDICATURE
          </h2>
          <p className="text-xs font-mono font-bold tracking-widest text-court-700 uppercase mt-1">
            PRINCIPAL REGISTRY DIVISION • NATIONAL CAPITAL REGION
          </p>
          <div className="mt-3 inline-block px-4 py-1 rounded bg-court-100 border border-court-300 font-mono text-xs font-bold text-court-800 uppercase tracking-widest">
            OFFICIAL CASE PRIORITIZATION ASSESSMENT REPORT
          </div>

          <div className="flex flex-wrap items-center justify-between text-xs font-mono text-court-600 mt-5 pt-3 border-t border-court-200">
            <span>REF NO: <strong className="text-court-900">HC/JF-PRIORITY/2026-Q4-8841</strong></span>
            <span>GENERATED: <strong className="text-court-900">12 NOV 2026, 10:15:30 IST</strong></span>
            <span>BENCH: <strong className="text-court-900">COURT 01 / CAUSE LIST DIV</strong></span>
          </div>
        </div>

        {/* Report Type 1: Daily Cause List Prioritization */}
        {reportType === 'dailyQueue' ? (
          <div className="space-y-6">
            {/* Triage Summary Matrix Bar */}
            <div className="grid grid-cols-4 gap-3 p-4 rounded-xl bg-court-50 border border-court-200 text-center font-mono">
              <div>
                <span className="text-[10px] text-court-500 uppercase block">Total Listed</span>
                <span className="text-base font-extrabold text-court-900">{rankedCases.length} Cases</span>
              </div>
              <div>
                <span className="text-[10px] text-red-600 uppercase block font-bold">High Priority</span>
                <span className="text-base font-extrabold text-red-600">{highCount}</span>
              </div>
              <div>
                <span className="text-[10px] text-amber-600 uppercase block font-bold">Medium Priority</span>
                <span className="text-base font-extrabold text-amber-600">{mediumCount}</span>
              </div>
              <div>
                <span className="text-[10px] text-emerald-600 uppercase block font-bold">Normal Priority</span>
                <span className="text-base font-extrabold text-emerald-600">{normalCount}</span>
              </div>
            </div>

            {/* Assessment Statement */}
            <p className="text-xs leading-relaxed text-court-700">
              Pursuant to high-level registry circular regarding institutional pendency reduction, this report certifies the algorithmic ranking of listed proceedings. Cases are triaged strictly under the deterministic <strong className="text-court-900">JusticeFlow Priority Engine</strong> without subjective financial weight, honoring undertrial liberty and vulnerable litigant protection.
            </p>

            {/* Cause List Table */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-court-900 mb-2 font-mono">
                Itemized Priority Order of Proceedings:
              </h4>

              <table className="w-full text-left border-collapse text-xs border border-court-300">
                <thead>
                  <tr className="bg-court-100 border-b border-court-300 font-mono text-[11px] font-bold text-court-800">
                    <th className="py-2 px-3 border-r border-court-300 text-center w-12">Item</th>
                    <th className="py-2 px-3 border-r border-court-300 font-mono">Case No</th>
                    <th className="py-2 px-3 border-r border-court-300">Title & Statutes</th>
                    <th className="py-2 px-3 border-r border-court-300 text-center">Score</th>
                    <th className="py-2 px-3 border-r border-court-300">Tier</th>
                    <th className="py-2 px-3">Primary Factor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-court-200">
                  {rankedCases.map(({ caseItem: c, eval: e }, index) => (
                    <tr key={c.id} className={e.tier === 'High' ? 'bg-red-50/20' : ''}>
                      <td className="py-2.5 px-3 border-r border-court-300 text-center font-mono font-bold">
                        {index + 1}
                      </td>
                      <td className="py-2.5 px-3 border-r border-court-300 font-mono font-bold whitespace-nowrap">
                        {c.caseNo}
                      </td>
                      <td className="py-2.5 px-3 border-r border-court-300">
                        <p className="font-semibold text-court-900">{c.title}</p>
                        <p className="text-[10px] font-mono text-court-500 mt-0.5">{c.statutesDetected?.join(', ')}</p>
                      </td>
                      <td className="py-2.5 px-3 border-r border-court-300 text-center font-mono font-bold">
                        {e.score}
                      </td>
                      <td className="py-2.5 px-3 border-r border-court-300 whitespace-nowrap">
                        <PriorityBadge tier={e.tier} size="sm" showPulse={false} />
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-court-600">
                        {e.factors[0] || 'Standard judicial queue'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Report Type 2: Individual Case Assessment */
          selectedCase && selectedCaseEval && (
            <div className="space-y-6">
              <div className="p-5 rounded-xl bg-court-50 border border-court-200">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono uppercase font-bold text-court-500">
                      Subject Proceeding
                    </span>
                    <h3 className="text-lg font-bold text-court-900 font-serif mt-0.5">
                      {selectedCase.title}
                    </h3>
                    <p className="text-xs font-mono text-court-700 mt-1">
                      Case Number: <strong>{selectedCase.caseNo}</strong> • Category: <strong>{selectedCase.caseType}</strong>
                    </p>
                  </div>
                  <PriorityBadge tier={selectedCaseEval.tier} score={selectedCaseEval.score} size="lg" showPulse={false} />
                </div>
              </div>

              {/* Factors Awarded Table */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-court-900 mb-2 font-mono">
                  Judicial Factors & Evidence Audit:
                </h4>
                <div className="space-y-2">
                  {selectedCaseEval.factors.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg bg-court-50 border border-court-200 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span className="text-court-800 font-medium">{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Breakdown Matrix */}
              <div className="grid grid-cols-5 gap-2 text-center font-mono text-xs pt-2">
                <div className="p-3 rounded-lg border border-court-200">
                  <span className="text-[10px] text-court-500 block">Custody</span>
                  <strong className="text-court-900">{selectedCaseEval.breakdown.custody}/35</strong>
                </div>
                <div className="p-3 rounded-lg border border-court-200">
                  <span className="text-[10px] text-court-500 block">Severity</span>
                  <strong className="text-court-900">{selectedCaseEval.breakdown.severity}/25</strong>
                </div>
                <div className="p-3 rounded-lg border border-court-200">
                  <span className="text-[10px] text-court-500 block">Vulnerability</span>
                  <strong className="text-court-900">{selectedCaseEval.breakdown.vulnerability}/20</strong>
                </div>
                <div className="p-3 rounded-lg border border-court-200">
                  <span className="text-[10px] text-court-500 block">Pendency</span>
                  <strong className="text-court-900">{selectedCaseEval.breakdown.pendency}/20</strong>
                </div>
                <div className="p-3 rounded-lg border border-court-200">
                  <span className="text-[10px] text-court-500 block">Stay Directives</span>
                  <strong className="text-court-900">{selectedCaseEval.breakdown.statutory}/10</strong>
                </div>
              </div>
            </div>
          )
        )}

        {/* Official Judicial Disclaimer & Signature Block */}
        <div className="mt-12 pt-6 border-t border-court-300">
          <div className="p-3 rounded bg-court-50 border border-court-200 text-[10px] text-court-600 leading-relaxed mb-8">
            <strong>STATUTORY JUDICIAL DISCLAIMER:</strong> This prioritization assessment is generated as an objective triage tool pursuant to High Court Administration Directives. It does not determine the final substantive merits or outcome of any legal dispute. Financial claim amounts are strictly omitted from scoring calculations.
          </div>

          <div className="grid grid-cols-2 gap-8 pt-4">
            <div>
              <p className="text-[10px] font-mono text-court-500 uppercase">PREPARED & VERIFIED BY:</p>
              <p className="text-xs font-bold text-court-900 mt-1">{user?.name || 'Dr. Arvind Nariman'}</p>
              <p className="text-[11px] text-court-600">{user?.role || 'Principal Judicial Registrar'}</p>
              <p className="text-[10px] font-mono text-court-400 mt-1">Badge: {user?.badgeNumber || 'HC-REG-2024-884'}</p>
            </div>

            <div className="text-right">
              <p className="text-[10px] font-mono text-court-500 uppercase">OFFICIAL SEAL & SIGNATURE:</p>
              <div className="mt-2 inline-block border-b border-court-900 w-48 text-center pb-1">
                <span className="text-xs font-serif italic text-court-700">Digital Seal Verified</span>
              </div>
              <p className="text-[10px] font-mono text-court-500 mt-1">Registrar General / Judicial Bench</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

