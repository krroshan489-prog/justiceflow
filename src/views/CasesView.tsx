import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  RotateCcw, 
  Eye, 
  ChevronDown, 
  ChevronUp, 
  FileText, 
  CheckCircle2, 
  Trash2, 
  Download, 
  Clock, 
  Gavel, 
  ShieldAlert,
  ArrowUpDown,
  Sparkles,
  Plus,
  Scale
} from 'lucide-react';
import { useCaseContext } from '../context/CaseContext';
import { PriorityBadge } from '../components/PriorityBadge';
import { CaseData } from '../lib/priorityEngine';

export const CasesView: React.FC = () => {
  const { cases, getEvaluatedCase, updateCase, deleteCase, resetToInitialData, clearAllCases, openExplainer } = useCaseContext();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>(searchParams.get('priority') || 'All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortField, setSortField] = useState<'score' | 'yearsPending' | 'caseNo' | 'filingDate'>('score');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  // Evaluate all cases with priority engine
  const evaluatedCases = useMemo(() => {
    return cases.map((c) => ({
      caseItem: c,
      evaluation: getEvaluatedCase(c)
    }));
  }, [cases, getEvaluatedCase]);

  // Filtering
  const filteredCases = useMemo(() => {
    return evaluatedCases.filter(({ caseItem, evaluation }) => {
      // Search query (caseNo, title, petitioner, statutes)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesNo = caseItem?.caseNo?.toLowerCase().includes(q);
        const matchesTitle = caseItem?.title?.toLowerCase().includes(q);
        const matchesPetitioner = caseItem?.petitioner?.toLowerCase().includes(q);
        const matchesStatutes = caseItem?.statutesDetected?.some((s) => s.toLowerCase().includes(q));
        if (!matchesNo && !matchesTitle && !matchesPetitioner && !matchesStatutes) {
          return false;
        }
      }

      // Priority tier
      if (priorityFilter !== 'All' && evaluation.tier !== priorityFilter) {
        return false;
      }

      // Case Type
      if (typeFilter !== 'All' && caseItem.caseType !== typeFilter) {
        return false;
      }

      // Status
      if (statusFilter !== 'All' && caseItem.status !== statusFilter) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortField === 'score') {
        return sortAsc ? a.evaluation.score - b.evaluation.score : b.evaluation.score - a.evaluation.score;
      }
      if (sortField === 'yearsPending') {
        return sortAsc ? (a.caseItem.yearsPending || 0) - (b.caseItem.yearsPending || 0) : (b.caseItem.yearsPending || 0) - (a.caseItem.yearsPending || 0);
      }
      if (sortField === 'caseNo') {
        return sortAsc ? a.caseItem.caseNo.localeCompare(b.caseItem.caseNo) : b.caseItem.caseNo.localeCompare(a.caseItem.caseNo);
      }
      return 0;
    });
  }, [evaluatedCases, searchQuery, priorityFilter, typeFilter, statusFilter, sortField, sortAsc]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setPriorityFilter('All');
    setTypeFilter('All');
    setStatusFilter('All');
    setSearchParams({});
  };

  const handleStatusChange = (e: React.SyntheticEvent, id: string, newStatus: CaseData['status']) => {
    e.stopPropagation();
    updateCase(id, { status: newStatus });
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to remove this case from the active registry?")) {
      deleteCase(id);
    }
  };

  return (
    <div className="space-y-5">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-court-500">
              Judicial Repository
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-court-900 tracking-tight mt-1">
            All Registry Cases & Priority Triage Matrix
          </h1>
          <p className="text-xs text-court-500 mt-0.5">
            Institutional case docket with inline explainability tags and sticky headers.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => openExplainer('pillars')}
            className="flex items-center gap-1.5 px-3 py-2 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-xl text-xs font-bold transition-all shadow-xs"
            title="Learn how priority scores and tiers are calculated"
          >
            <Scale className="w-4 h-4 text-amber-600" />
            <span>How Priority Is Decided</span>
          </button>

          {cases.length === 0 ? (
            <button
              onClick={() => resetToInitialData()}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-all shadow"
            >
              <Sparkles className="w-4 h-4" />
              <span>Load 12 Benchmark Cases</span>
            </button>
          ) : (
            <button
              onClick={() => {
                if (window.confirm("Clear all cases from the registry? You can restore benchmark cases anytime.")) {
                  clearAllCases();
                }
              }}
              className="flex items-center gap-1.5 px-3 py-2 border border-court-200 hover:bg-court-100 text-court-600 rounded-xl text-xs font-semibold transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Registry</span>
            </button>
          )}
          <button
            onClick={() => navigate('/upload')}
            className="flex items-center gap-2 px-4 py-2 bg-court-900 hover:bg-court-800 text-white rounded-xl text-xs font-bold transition-all shadow"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Ingest Case Docket</span>
          </button>
        </div>
      </div>

      {/* Filter Suite */}
      <div className="bg-white p-4 md:p-5 rounded-2xl border border-court-200/80 shadow-subtle space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search bar */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-court-400" />
            <input
              type="text"
              placeholder="Search by Case No (1042/2021), Title, Petitioner, or Section (Sec 302 IPC)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-court-50/70 border border-court-200 rounded-xl text-court-900 placeholder-court-400 focus:outline-none focus:ring-2 focus:ring-court-800/10 focus:border-court-800 transition-all font-mono"
            />
          </div>

          {/* Priority dropdown */}
          <div className="md:col-span-2">
            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                if (e.target.value !== 'All') {
                  setSearchParams({ priority: e.target.value });
                } else {
                  setSearchParams({});
                }
              }}
              className="w-full px-3 py-2 text-xs font-semibold bg-court-50/70 border border-court-200 rounded-xl text-court-800 focus:outline-none focus:ring-2 focus:ring-court-800/10"
            >
              <option value="All">All Priorities</option>
              <option value="Urgent">🚨 Urgent Priority (≥ 90)</option>
              <option value="High">🔴 High Priority (70-89)</option>
              <option value="Medium">🟡 Medium Priority (40-69)</option>
              <option value="Normal">🟢 Normal Priority (&lt; 40)</option>
            </select>
          </div>

          {/* Case Type filter */}
          <div className="md:col-span-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold bg-court-50/70 border border-court-200 rounded-xl text-court-800 focus:outline-none focus:ring-2 focus:ring-court-800/10"
            >
              <option value="All">All Case Types</option>
              <option value="Criminal">Criminal</option>
              <option value="Family">Family</option>
              <option value="Civil">Civil</option>
              <option value="Land Acquisition">Land Acquisition</option>
            </select>
          </div>

          {/* Status dropdown */}
          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold bg-court-50/70 border border-court-200 rounded-xl text-court-800 focus:outline-none focus:ring-2 focus:ring-court-800/10"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Processed">Processed</option>
              <option value="Under Review">Under Review</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          {/* Reset Filters */}
          <div className="md:col-span-1">
            <button
              onClick={handleResetFilters}
              className="w-full py-2 px-2 rounded-xl border border-court-200 text-court-600 hover:text-court-900 hover:bg-court-100 text-xs font-bold transition-colors flex items-center justify-center gap-1"
              title="Reset Filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="md:hidden">Reset</span>
            </button>
          </div>
        </div>

        {/* Filter count & active indicators */}
        <div className="flex items-center justify-between text-xs text-court-500 pt-2 border-t border-court-100">
          <div className="flex items-center gap-2">
            <span>Showing <strong className="text-court-900 font-mono">{filteredCases.length}</strong> of <strong className="text-court-900 font-mono">{cases.length}</strong> cases</span>
            {(priorityFilter !== 'All' || typeFilter !== 'All' || statusFilter !== 'All' || searchQuery) && (
              <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                Filtered Active
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setSortField('score');
                setSortAsc(!sortAsc);
              }}
              className="text-xs font-semibold text-court-700 hover:text-court-900 flex items-center gap-1"
            >
              <span>Sort by Priority Score</span>
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* High-Density Data Table */}
      <div className="bg-white rounded-2xl border border-court-200/80 shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            {/* Sticky Table Header */}
            <thead>
              <tr className="bg-court-100/70 border-b border-court-200/90 text-[11px] font-bold uppercase tracking-wider text-court-600 sticky top-0 z-10 backdrop-blur-md">
                <th className="py-3 px-4 font-mono">Case No</th>
                <th className="py-3 px-4">Case Title & Legal Statutes</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 font-mono">Pendency</th>
                <th className="py-3 px-4">Priority Tier & Score</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-court-200/70 text-xs">
              {filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <FileText className="w-12 h-12 text-court-300 mx-auto mb-3" />
                    {cases.length === 0 ? (
                      <>
                        <h3 className="text-base font-bold text-court-900">Your Judicial Registry is Currently Empty</h3>
                        <p className="text-xs text-court-500 mt-1 max-w-md mx-auto">
                          Upload any court docket via OCR Docket Ingest, or load standard high-court benchmark cases to populate the platform.
                        </p>
                        <div className="mt-4 flex items-center justify-center gap-3">
                          <button
                            onClick={() => navigate('/upload')}
                            className="px-4 py-2 rounded-xl bg-court-900 hover:bg-court-800 text-white text-xs font-bold transition-all shadow flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4 text-amber-400" />
                            <span>Upload Court Docket</span>
                          </button>
                          <button
                            onClick={() => resetToInitialData()}
                            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow flex items-center gap-1.5"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>Load Benchmark Cases (12 Cases)</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="text-sm font-bold text-court-800">No cases match your filters</h3>
                        <p className="text-xs text-court-500 mt-1 max-w-sm mx-auto">
                          Try resetting your filter parameters or search query to view all judicial records.
                        </p>
                        <button
                          onClick={handleResetFilters}
                          className="mt-3 px-4 py-1.5 rounded-lg bg-court-900 text-white text-xs font-semibold"
                        >
                          Reset All Filters
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ) : (
                filteredCases.map(({ caseItem: c, evaluation: e }) => {
                  const isExpanded = expandedRowId === c.id;

                  return (
                    <React.Fragment key={c.id}>
                      <tr
                        onClick={() => navigate(`/cases/${c.id}`)}
                        className={`hover:bg-court-50/80 cursor-pointer transition-colors group ${
                          isExpanded ? 'bg-court-50/50' : ''
                        }`}
                      >
                        {/* Case No */}
                        <td className="py-3.5 px-4 font-mono font-bold text-court-900 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="text-amber-600 group-hover:text-amber-800">#</span>
                            <span>{c.caseNo}</span>
                          </div>
                        </td>

                        {/* Title & Statutes */}
                        <td className="py-3.5 px-4 max-w-md">
                          <p className="font-bold text-court-900 group-hover:text-court-800 transition-colors line-clamp-1">
                            {c.title}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {c.statutesDetected?.map((s, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-court-100 text-court-700 font-medium"
                              >
                                {s}
                              </span>
                            ))}
                            {c.inCustody && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-800 font-mono">
                                Custody
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Case Type */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-court-100 text-court-800">
                            {c.caseType}
                          </span>
                        </td>

                        {/* Pendency Since */}
                        <td className="py-3.5 px-4 whitespace-nowrap font-mono text-court-600">
                          <span className={c.yearsPending >= 5 ? 'text-red-700 font-bold' : ''}>
                            {c.yearsPending} {c.yearsPending === 1 ? 'yr' : 'yrs'}
                          </span>
                          <span className="text-[10px] text-court-400 block font-sans">
                            Since {c.filingDate?.substring(0, 4) || '2022'}
                          </span>
                        </td>

                        {/* Priority Tier & Score */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <PriorityBadge tier={e.tier} score={e.score} size="md" />
                            <button
                              type="button"
                              onClick={(ev) => {
                                ev.stopPropagation();
                                setExpandedRowId(isExpanded ? null : c.id);
                              }}
                              className="p-1 rounded text-court-400 hover:text-court-800 hover:bg-court-200/80 transition-colors"
                              title="Toggle AI explainability factors"
                            >
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <select
                            value={c.status}
                            onClick={(ev) => ev.stopPropagation()}
                            onChange={(ev) => handleStatusChange(ev, c.id, ev.target.value as any)}
                            className={`text-xs font-semibold px-2 py-1 rounded-md border focus:outline-none ${
                              c.status === 'Resolved'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : c.status === 'Under Review'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : c.status === 'Processed'
                                ? 'bg-blue-50 text-blue-800 border-blue-200'
                                : 'bg-court-100 text-court-800 border-court-200'
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Processed">Processed</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5" onClick={(ev) => ev.stopPropagation()}>
                            <button
                              onClick={() => navigate(`/cases/${c.id}`)}
                              className="p-1.5 rounded-lg text-court-500 hover:text-court-900 hover:bg-court-200/60 transition-colors"
                              title="Inspect Full Dossier"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(ev) => handleDelete(ev, c.id)}
                              className="p-1.5 rounded-lg text-court-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Delete Record"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Transparent AI Explainability Drawer */}
                      {isExpanded && (
                        <tr className="bg-court-50/70 border-b border-court-200">
                          <td colSpan={7} className="p-4 pl-12">
                            <div className="bg-white p-4 rounded-xl border border-court-200/80 shadow-xs">
                              <div className="flex items-center justify-between pb-2 mb-2 border-b border-court-100">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-court-900 flex items-center gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                                  <span>Transparent AI Explainability Audit for {c.caseNo}:</span>
                                </span>
                                <span className="font-mono text-xs font-bold text-court-700">
                                  Triage Points: {e.score} / 100
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <span className="text-[10px] uppercase font-bold text-court-500 block mb-1">
                                    Triggered Factor Evidence:
                                  </span>
                                  <ul className="space-y-1">
                                    {e.factors.map((f, i) => (
                                      <li key={i} className="text-xs text-court-700 flex items-start gap-1.5">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                                        <span>{f}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <div className="space-y-2 border-t md:border-t-0 md:border-l border-court-100 md:pl-4">
                                  <span className="text-[10px] uppercase font-bold text-court-500 block mb-1">
                                    Point Vector Breakdown:
                                  </span>
                                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                                    <div className="p-1.5 rounded bg-court-50 border border-court-200">
                                      <span className="text-court-500 text-[10px] block">Custody / Liberty</span>
                                      <strong className="text-court-900">{e.breakdown.custody} / 35 pts</strong>
                                    </div>
                                    <div className="p-1.5 rounded bg-court-50 border border-court-200">
                                      <span className="text-court-500 text-[10px] block">Offense Severity</span>
                                      <strong className="text-court-900">{e.breakdown.severity} / 25 pts</strong>
                                    </div>
                                    <div className="p-1.5 rounded bg-court-50 border border-court-200">
                                      <span className="text-court-500 text-[10px] block">Demographics</span>
                                      <strong className="text-court-900">{e.breakdown.vulnerability} / 20 pts</strong>
                                    </div>
                                    <div className="p-1.5 rounded bg-court-50 border border-court-200">
                                      <span className="text-court-500 text-[10px] block">Pendency Age</span>
                                      <strong className="text-court-900">{e.breakdown.pendency} / 20 pts</strong>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
