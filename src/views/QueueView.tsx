import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ListOrdered, 
  Download, 
  Printer, 
  FileSpreadsheet, 
  FileCode, 
  Gavel, 
  Clock, 
  ChevronRight, 
  Sparkles, 
  ShieldAlert, 
  Filter, 
  Building2,
  Scale,
  GitCommit,
  HelpCircle,
  Info,
  BookOpen,
  Sliders
} from 'lucide-react';
import { useCaseContext } from '../context/CaseContext';
import { PriorityBadge } from '../components/PriorityBadge';
import { resolveTieBreaker, CaseData, PriorityEvaluation } from '../lib/priorityEngine';
import { CasePriorityInspectorModal } from '../components/CasePriorityInspectorModal';
import { TiedCasesComparisonModal } from '../components/TiedCasesComparisonModal';
import confetti from 'canvas-confetti';

export interface QueueItem {
  caseItem: CaseData;
  evaluation: PriorityEvaluation;
  tieBreakerNote: string;
  isScoreTied: boolean;
  tieOutcome: 'won' | 'conceded' | 'none';
  tiePartnerIndex: number;
  tiePartnerCaseNo: string;
  tieBreakerReason: string;
  partnerItem: QueueItem | null;
}

export const QueueView: React.FC = () => {
  const { cases, getEvaluatedCase, openExplainer } = useCaseContext();
  const navigate = useNavigate();

  const [selectedCourtroom, setSelectedCourtroom] = useState<string>('All');
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-12');
  const [showTieBreakerGuide, setShowTieBreakerGuide] = useState(false);
  const [selectedCaseForInspector, setSelectedCaseForInspector] = useState<{ item: any; rank: number; timeSlot: string } | null>(null);
  const [tiedComparisonPair, setTiedComparisonPair] = useState<{ caseA: any; caseB: any; tieReason: string } | null>(null);

  // Strict sorting by Priority Score with deterministic 5-stage Judicial Tie-Breaker
  const rankedQueue = useMemo(() => {
    const evaluated = cases
      .map((c) => ({
        caseItem: c,
        evaluation: getEvaluatedCase(c),
        tieBreakerNote: ''
      }))
      .filter(({ caseItem }) => {
        if (selectedCourtroom !== 'All' && caseItem.courtroom && !caseItem.courtroom.includes(selectedCourtroom)) {
          return false;
        }
        return true;
      });

    // 1. Sort using deterministic judicial tie-breaker
    evaluated.sort((a, b) => {
      const result = resolveTieBreaker(a.caseItem, b.caseItem, a.evaluation, b.evaluation);
      return result.comparison;
    });

    // 2. Identify and highlight tied scores
    const enriched: QueueItem[] = evaluated.map((item, idx, arr) => {
      const prev = arr[idx - 1];
      const next = arr[idx + 1];
      const isTiedWithPrev = prev && prev.evaluation.score === item.evaluation.score;
      const isTiedWithNext = next && next.evaluation.score === item.evaluation.score;
      const isScoreTied = Boolean(isTiedWithPrev || isTiedWithNext);

      let tieOutcome: 'won' | 'conceded' | 'none' = 'none';
      let tiePartnerIndex = -1;
      let tiePartnerCaseNo = '';
      let tieBreakerReason = '';

      if (isTiedWithNext) {
        tieOutcome = 'won';
        tiePartnerIndex = idx + 2;
        tiePartnerCaseNo = next.caseItem.caseNo;
        const res = resolveTieBreaker(item.caseItem, next.caseItem, item.evaluation, next.evaluation);
        tieBreakerReason = res.reason || 'Article 21 constitutional priority';
      } else if (isTiedWithPrev) {
        tieOutcome = 'conceded';
        tiePartnerIndex = idx;
        tiePartnerCaseNo = prev.caseItem.caseNo;
        const res = resolveTieBreaker(prev.caseItem, item.caseItem, prev.evaluation, item.evaluation);
        tieBreakerReason = res.reason || 'Article 21 constitutional priority';
      }

      return {
        ...item,
        isScoreTied,
        tieOutcome,
        tiePartnerIndex,
        tiePartnerCaseNo,
        tieBreakerReason,
        tieBreakerNote: tieBreakerReason || item.tieBreakerNote,
        partnerItem: null
      };
    });

    // Link partner items safely
    enriched.forEach((item, idx) => {
      if (item.tieOutcome === 'won') {
        item.partnerItem = enriched[idx + 1] || null;
      } else if (item.tieOutcome === 'conceded') {
        item.partnerItem = enriched[idx - 1] || null;
      }
    });

    return enriched;
  }, [cases, getEvaluatedCase, selectedCourtroom]);

  // Generate simulated court hearing time slots (10:30 AM, 11:00 AM, etc.)
  const getTimeSlot = (rank: number) => {
    const startHour = 10;
    const startMin = 30;
    const totalMinutes = (rank - 1) * 20;
    const currentMin = (startMin + totalMinutes) % 60;
    const currentHour = startHour + Math.floor((startMin + totalMinutes) / 60);
    const period = currentHour >= 12 ? 'PM' : 'AM';
    const displayHour = currentHour > 12 ? currentHour - 12 : currentHour;
    return `${displayHour}:${currentMin === 0 ? '00' : currentMin} ${period}`;
  };

  const handleCompareTie = (current: QueueItem) => {
    if (!current.partnerItem) return;
    const partner = current.partnerItem;
    const winner = current.tieOutcome === 'won' ? current : partner;
    const runnerUp = current.tieOutcome === 'won' ? partner : current;
    const winIdx = rankedQueue.indexOf(winner);
    const runIdx = rankedQueue.indexOf(runnerUp);
    setTiedComparisonPair({
      caseA: { caseItem: winner.caseItem, evaluation: winner.evaluation, rank: winIdx + 1, timeSlot: getTimeSlot(winIdx + 1) },
      caseB: { caseItem: runnerUp.caseItem, evaluation: runnerUp.evaluation, rank: runIdx + 1, timeSlot: getTimeSlot(runIdx + 1) },
      tieReason: winner.tieBreakerReason
    });
  };

  const exportCSV = () => {
    const headers = ["Rank", "Case No", "Title", "Case Type", "Score", "Tier", "In Custody", "Years Pending", "Courtroom", "Est Time", "Tie-Breaker Applied"];
    const rows = rankedQueue.map((item, idx) => [
      idx + 1,
      `"${item.caseItem.caseNo}"`,
      `"${item.caseItem.title.replace(/"/g, '""')}"`,
      item.caseItem.caseType,
      item.evaluation.score,
      item.evaluation.tier,
      item.caseItem.inCustody ? "YES" : "NO",
      item.caseItem.yearsPending,
      `"${item.caseItem.courtroom || 'Courtroom 01'}"`,
      getTimeSlot(idx + 1),
      `"${item.tieBreakerNote || 'N/A'}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Cause_List_${selectedDate}_JusticeFlow.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
  };

  const exportJSON = () => {
    const exportData = rankedQueue.map((item, idx) => ({
      rank: idx + 1,
      scheduledTime: getTimeSlot(idx + 1),
      caseNo: item.caseItem.caseNo,
      title: item.caseItem.title,
      type: item.caseItem.caseType,
      score: item.evaluation.score,
      tier: item.evaluation.tier,
      factors: item.evaluation.factors,
      courtroom: item.caseItem.courtroom,
      judge: item.caseItem.judgeName,
      inCustody: item.caseItem.inCustody,
      yearsPending: item.caseItem.yearsPending,
      tieBreakerReason: item.tieBreakerNote || null
    }));

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(exportData, null, 2))}`;
    const link = document.createElement("a");
    link.setAttribute("href", jsonString);
    link.setAttribute("download", `Cause_List_${selectedDate}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-court-500">
              National Judicial Grid Priority Listing
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-court-900 tracking-tight mt-1">
            Prioritized Daily Cause List & Hearing Queue
          </h1>
          <p className="text-xs text-court-500 mt-0.5">
            Real-time auto-sorted court Cause List ordered strictly by Priority Score descending (Rank #1 to #{rankedQueue.length}).
          </p>
        </div>

        {/* Export Actions Suite */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => openExplainer('pillars')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-xs"
          >
            <Scale className="w-4 h-4" />
            <span>How Priority Is Decided</span>
          </button>

          <button
            onClick={() => setShowTieBreakerGuide(!showTieBreakerGuide)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold transition-all hover:bg-amber-100"
          >
            <Scale className="w-4 h-4 text-amber-600" />
            <span>How Ties Are Broken</span>
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-court-200 text-court-800 hover:bg-court-50 text-xs font-bold shadow-xs transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={exportJSON}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-court-200 text-court-800 hover:bg-court-50 text-xs font-bold shadow-xs transition-all"
          >
            <FileCode className="w-4 h-4 text-blue-600" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={() => navigate('/report')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-court-900 hover:bg-court-800 text-white text-xs font-bold shadow transition-all hover:scale-[1.01]"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Print Cause List</span>
          </button>
        </div>
      </div>

      {/* High-Visibility Transparent Judicial Ordering Explainer Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-white to-amber-500/5 border-2 border-amber-300 p-5 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-subtle">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 shadow flex-shrink-0 mt-0.5">
            <Scale className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 border border-amber-300">
                Transparent Cause List Protocol
              </span>
              <span className="text-xs font-bold text-court-900">
                Deterministic Order: 100-Point Formula + 5-Stage Article 21 Tie-Breaker
              </span>
            </div>
            <p className="text-xs text-court-600 mt-1 max-w-2xl leading-relaxed">
              Every case is listed strictly based on <strong>Constitutional Urgency</strong> (Liberty & Remand up to 45 pts, Offense Severity up to 25 pts, Demographics 20 pts, Systemic Delay 20 pts, and Appellate Stays 10 pts). When scores tie, our 5-stage tie-breaker guarantees complete algorithmic fairness. Click any case's factor pill or <strong>"Why Rank #?"</strong> to audit the exact math.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => openExplainer('pillars')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-court-900 hover:bg-court-800 text-white text-xs font-bold shadow transition-all hover:scale-[1.01]"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Scoring Pillars</span>
          </button>
          <button
            onClick={() => openExplainer('simulator')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow transition-all"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Live Simulator</span>
          </button>
        </div>
      </div>
      {showTieBreakerGuide && (
        <div className="bg-amber-50/80 border border-amber-300 p-6 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-amber-700" />
              <h3 className="text-sm font-bold text-amber-950 uppercase tracking-wide">
                Deterministic 5-Stage Judicial Tie-Breaker Protocol
              </h3>
            </div>
            <button
              onClick={() => setShowTieBreakerGuide(false)}
              className="text-amber-800 hover:text-amber-950 text-xs font-bold"
            >
              Close ✕
            </button>
          </div>
          <p className="text-xs text-amber-900 mt-2 leading-relaxed">
            When two cases receive identical Priority Scores (e.g., both score 90/100 or 100/100), JusticeFlow applies this constitutional cascade to determine who is heard first:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-4 text-xs font-mono">
            <div className="p-3 rounded-xl bg-white border border-amber-200">
              <span className="text-[10px] text-amber-800 font-bold block mb-1">STAGE 1: LIBERTY</span>
              <strong className="text-court-900 font-sans block text-xs">Accused in Jail</strong>
              <span className="text-[11px] text-court-600 font-sans mt-1 block">
                Undertrials in remand take precedence over accused out on bail.
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white border border-amber-200">
              <span className="text-[10px] text-amber-800 font-bold block mb-1">STAGE 2: DELAY</span>
              <strong className="text-court-900 font-sans block text-xs">Years of Backlog</strong>
              <span className="text-[11px] text-court-600 font-sans mt-1 block">
                The case delayed longer (e.g. 5 yrs vs 3 yrs) is heard first.
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white border border-amber-200">
              <span className="text-[10px] text-amber-800 font-bold block mb-1">STAGE 3: DEMOGRAPHICS</span>
              <strong className="text-court-900 font-sans block text-xs">Vulnerable Group</strong>
              <span className="text-[11px] text-court-600 font-sans mt-1 block">
                Minors (POCSO), elderly seniors (80+ yrs), or disabled victims.
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white border border-amber-200">
              <span className="text-[10px] text-amber-800 font-bold block mb-1">STAGE 4: STAY ORDER</span>
              <strong className="text-court-900 font-sans block text-xs">High Court Mandate</strong>
              <span className="text-[11px] text-court-600 font-sans mt-1 block">
                Higher Court expedited disposal or contempt directives.
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white border border-amber-200">
              <span className="text-[10px] text-amber-800 font-bold block mb-1">STAGE 5: FILING DATE</span>
              <strong className="text-court-900 font-sans block text-xs">First in Time</strong>
              <span className="text-[11px] text-court-600 font-sans mt-1 block">
                <em>Prior tempore, potior jure</em>: Earlier registry filing date wins.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Metadata Bar */}
      <div className="bg-white p-4 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 text-xs font-semibold text-court-700">
            <Building2 className="w-4 h-4 text-court-400" />
            <span>Filter Bench:</span>
          </div>
          <select
            value={selectedCourtroom}
            onChange={(e) => setSelectedCourtroom(e.target.value)}
            className="text-xs font-semibold bg-court-50 border border-court-200 rounded-lg px-2.5 py-1.5 focus:outline-none"
          >
            <option value="All">All Courtrooms / Benches</option>
            <option value="Courtroom 01">Courtroom 01 (Division Bench)</option>
            <option value="Courtroom 04">Courtroom 04 (Sessions Division)</option>
            <option value="POCSO">Special POCSO Bench</option>
            <option value="Family">Family Court</option>
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-court-600">
          <Clock className="w-4 h-4 text-court-400" />
          <span>Listing Date: <strong>12 November 2026</strong> (Commencing 10:30 AM)</span>
        </div>
      </div>

      {/* Tied Score Highlight Alert Banner if identical scores exist */}
      {rankedQueue.some((i) => i.isScoreTied) && (
        <div className="bg-gradient-to-r from-amber-500/20 via-amber-100 to-amber-50 border-2 border-amber-400 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3 flex-shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-amber-950 uppercase tracking-wide">
                  ⚖️ Identical Priority Scores Detected in Cause List
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-300 text-amber-950 font-bold">
                  Score Tie
                </span>
              </div>
              <p className="text-[11px] text-amber-900 mt-0.5">
                Cases with identical points are highlighted with <strong className="px-1.5 py-0.5 rounded bg-amber-200 border border-amber-300 font-mono text-[10px]">TIED SCORE</strong>. Their hearing order is resolved via the deterministic 5-Stage Tie-Breaker Protocol.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              const firstWinner = rankedQueue.find((i) => i.isScoreTied && i.tieOutcome === 'won');
              if (firstWinner) {
                handleCompareTie(firstWinner);
              }
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow flex items-center gap-1.5 flex-shrink-0 hover:scale-[1.01]"
          >
            <Scale className="w-4 h-4" />
            <span>Compare Tied Cases Head-to-Head</span>
          </button>
        </div>
      )}

      {/* Cause List Table with Ranks & Tie-Breaker Annotations */}
      <div className="bg-white rounded-2xl border border-court-200/80 shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-court-100/70 border-b border-court-200/90 text-[11px] font-bold uppercase tracking-wider text-court-600">
                <th className="py-3.5 px-4 text-center w-16">Item #</th>
                <th className="py-3.5 px-4">Est. Time</th>
                <th className="py-3.5 px-4 font-mono">Case No</th>
                <th className="py-3.5 px-4">Case Title & Parties</th>
                <th className="py-3.5 px-4">Priority Tier & Score</th>
                <th className="py-3.5 px-4">Triage Deciding Factor / Tie-Breaker</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-court-200/70 text-xs">
              {rankedQueue.map((item, idx) => {
                const rank = idx + 1;
                const isTopUrgent = rank <= 3;

                return (
                  <tr
                    key={item.caseItem.id}
                    onClick={() => navigate(`/cases/${item.caseItem.id}`)}
                    className={`hover:bg-court-50/80 cursor-pointer transition-colors ${
                      item.isScoreTied
                        ? 'border-l-4 border-l-amber-500 bg-amber-50/30'
                        : isTopUrgent
                        ? 'bg-red-50/20'
                        : ''
                    }`}
                  >
                    {/* Rank Badge */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-mono text-xs font-extrabold ${
                          rank === 1
                            ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300'
                            : rank <= 3
                            ? 'bg-red-100 text-red-800 font-bold'
                            : 'bg-court-100 text-court-700'
                        }`}>
                          {rank}
                        </span>
                        {item.isScoreTied && (
                          <span className="text-[9px] font-mono font-bold text-amber-800 uppercase">
                            Tied
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Hearing Slot Time */}
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono text-court-700 font-semibold">
                      {getTimeSlot(rank)}
                    </td>

                    {/* Case No */}
                    <td className="py-3.5 px-4 font-mono font-bold text-court-900 whitespace-nowrap">
                      {item.caseItem.caseNo}
                    </td>

                    {/* Case Title */}
                    <td className="py-3.5 px-4 max-w-sm">
                      <p className="font-bold text-court-900 line-clamp-1">{item.caseItem.title}</p>
                      <p className="text-[11px] text-court-500 truncate mt-0.5 font-mono">
                        {item.caseItem.courtroom || 'Principal Bench'}
                      </p>
                    </td>

                    {/* Priority Tier & Score */}
                    <td 
                      className="py-3.5 px-4 whitespace-nowrap cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCaseForInspector({ item, rank, timeSlot: getTimeSlot(rank) });
                      }}
                      title="Click to view point breakdown"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 group/badge">
                          <PriorityBadge tier={item.evaluation.tier} score={item.evaluation.score} size="md" />
                          <Info className="w-3.5 h-3.5 text-court-300 group-hover/badge:text-court-600 transition-colors" />
                        </div>
                        {item.isScoreTied && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-200/90 text-amber-950 border border-amber-400 w-fit shadow-xs animate-pulse">
                            <Scale className="w-3 h-3 text-amber-800 flex-shrink-0" />
                            <span>TIED ({item.evaluation.score} PTS)</span>
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Key Factor Trigger / Tie-Breaker Annotation */}
                    <td className="py-3.5 px-4 max-w-xs text-[11px] text-court-600">
                      {item.isScoreTied ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCompareTie(item);
                          }}
                          className="text-left w-full group/tied cursor-pointer"
                          title="Score is tied! Click to compare tied cases head-to-head"
                        >
                          <div className={`flex items-start gap-1.5 p-1.5 rounded-lg border font-mono text-[10px] font-bold transition-all ${
                            item.tieOutcome === 'won'
                              ? 'bg-amber-100/90 hover:bg-amber-200 text-amber-950 border-amber-300 shadow-xs'
                              : 'bg-court-100 hover:bg-court-200 text-court-800 border-court-300'
                          }`}>
                            <Scale className="w-3.5 h-3.5 text-amber-700 flex-shrink-0 mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-extrabold uppercase">
                                  {item.tieOutcome === 'won' ? `🏆 WON TIE (Rank #${rank})` : `⚖️ TIED AT ${item.evaluation.score} PTS`}
                                </span>
                                <span className="text-[9px] uppercase underline text-amber-800 ml-1">Compare →</span>
                              </div>
                              <p className="text-[10px] font-normal text-court-800 truncate mt-0.5">
                                {item.tieBreakerReason || item.tieBreakerNote}
                              </p>
                            </div>
                          </div>
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCaseForInspector({ item, rank, timeSlot: getTimeSlot(rank) });
                          }}
                          className="text-left w-full group/reason cursor-pointer"
                          title="Click to audit why this case was assigned this ranking"
                        >
                          {item.tieBreakerNote ? (
                            <div className="flex items-center gap-1.5 text-amber-900 bg-amber-100/90 hover:bg-amber-200 px-2 py-1 rounded-md border border-amber-300 font-mono text-[10px] font-bold transition-colors">
                              <Scale className="w-3 h-3 text-amber-700 flex-shrink-0" />
                              <span className="truncate">{item.tieBreakerNote}</span>
                              <ChevronRight className="w-3 h-3 text-amber-600 ml-auto group-hover/reason:translate-x-0.5 transition-transform" />
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-court-700 hover:text-court-950 font-medium">
                              <span className="truncate block">{item.evaluation.factors[0] || 'Standard judicial queue'}</span>
                              <Info className="w-3 h-3 text-court-400 flex-shrink-0 ml-1 group-hover/reason:text-amber-600" />
                            </div>
                          )}
                        </button>
                      )}
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {item.isScoreTied && item.partnerItem && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCompareTie(item);
                            }}
                            className="px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[10px] font-bold border border-amber-500 shadow-xs flex items-center gap-1 transition-all"
                            title="Compare tied cases side by side"
                          >
                            <Scale className="w-3 h-3" />
                            <span>Compare Tie</span>
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCaseForInspector({ item, rank, timeSlot: getTimeSlot(rank) });
                          }}
                          className="px-2 py-1 rounded-lg bg-court-100 hover:bg-amber-100 text-court-700 hover:text-amber-900 text-[10px] font-bold border border-court-200 transition-colors"
                          title="Audit exact math and ranking reason"
                        >
                          Why Rank #{rank}?
                        </button>
                        <span className="text-court-400 hover:text-court-800 text-xs font-bold flex items-center gap-0.5">
                          <span>Inspect</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Case-Specific Priority Breakdown Inspector Modal */}
      <CasePriorityInspectorModal
        isOpen={!!selectedCaseForInspector}
        onClose={() => setSelectedCaseForInspector(null)}
        caseItem={selectedCaseForInspector?.item.caseItem || null}
        evaluation={selectedCaseForInspector?.item.evaluation || null}
        rank={selectedCaseForInspector?.rank || 1}
        timeSlot={selectedCaseForInspector?.timeSlot || '10:30 AM'}
        tieBreakerNote={selectedCaseForInspector?.item.tieBreakerNote}
        onOpenExplainerProtocol={() => openExplainer('pillars')}
      />

      {/* Head-to-Head Tied Cases Comparison Modal */}
      <TiedCasesComparisonModal
        isOpen={!!tiedComparisonPair}
        onClose={() => setTiedComparisonPair(null)}
        caseA={tiedComparisonPair?.caseA || null}
        caseB={tiedComparisonPair?.caseB || null}
        tieReason={tiedComparisonPair?.tieReason || ''}
      />
    </div>
  );
};
