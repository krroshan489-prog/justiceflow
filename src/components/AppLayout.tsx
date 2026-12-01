import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { ToastContainer } from './ToastContainer';
import { 
  Search, 
  UploadCloud, 
  Bell, 
  Calendar, 
  Sparkles,
  Command,
  FileCheck2,
  AlertCircle,
  Scale
} from 'lucide-react';
import { useCaseContext } from '../context/CaseContext';
import { PriorityExplainerModal } from './PriorityExplainerModal';

export const AppLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const { cases, isExplainerOpen, closeExplainer, openExplainer, explainerTab } = useCaseContext();
  const navigate = useNavigate();
  const location = useLocation();

  // Filter cases for the global quick search bar
  const filteredCases = searchQuery.trim()
    ? cases.filter((c) =>
        c?.caseNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c?.statutesDetected?.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 5)
    : [];

  const handleSelectCase = (id: string) => {
    setShowSearchResults(false);
    setSearchQuery('');
    navigate(`/cases/${id}`);
  };

  const getBreadcrumbTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Courtroom Dashboard & Key Statistics';
    if (path === '/cases') return 'High-Density Case Repository';
    if (path.startsWith('/cases/')) return 'Case Dossier & Explainable AI Audit';
    if (path === '/queue') return 'Prioritized Daily Cause List';
    if (path === '/upload') return 'Automated OCR & Legal NLP Ingestion';
    if (path === '/analytics') return 'Bench Performance & Turnaround Metrics';
    if (path === '/report') return 'Official Judicial Prioritization Assessment';
    if (path === '/settings') return 'Registry Preferences & Urgency Engine Calibration';
    return 'Judicial Operations';
  };

  return (
    <div className="min-h-screen bg-court-50 flex flex-col font-sans">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${
          collapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {/* Top Header Bar */}
        <header className="no-print sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-court-200/80 px-6 flex items-center justify-between shadow-subtle">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            {/* Global Search Bar */}
            <div className="relative w-full">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-court-400" />
                <input
                  type="text"
                  placeholder="Quick lookup by Case No (e.g. 1042/2021), Title, or Statute..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchResults(true);
                  }}
                  onFocus={() => setShowSearchResults(true)}
                  className="w-full pl-9 pr-12 py-1.5 text-xs bg-court-50/70 border border-court-200 rounded-lg text-court-900 placeholder-court-400 focus:outline-none focus:ring-2 focus:ring-court-800/10 focus:border-court-800 transition-all font-mono"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-0.5 text-[10px] text-court-400 bg-white px-1.5 py-0.5 rounded border border-court-200 font-mono">
                  <Command className="w-2.5 h-2.5" />
                  <span>K</span>
                </div>
              </div>

              {/* Quick Search Dropdown */}
              {showSearchResults && searchQuery.trim() && (
                <div 
                  className="absolute left-0 top-full mt-1.5 w-full bg-white rounded-xl shadow-institutional border border-court-200 py-2 z-50 overflow-hidden"
                  onMouseLeave={() => setShowSearchResults(false)}
                >
                  <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-court-400 tracking-wider border-b border-court-100 flex items-center justify-between">
                    <span>Search Results ({filteredCases.length})</span>
                    <span className="text-[9px] lowercase font-normal">click to inspect</span>
                  </div>

                  {filteredCases.length === 0 ? (
                    <div className="p-4 text-center text-xs text-court-500">
                      No matching cases found for "{searchQuery}".
                    </div>
                  ) : (
                    filteredCases.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => handleSelectCase(c.id)}
                        className="px-3 py-2 hover:bg-court-50 cursor-pointer flex items-center justify-between border-b border-court-50 last:border-0"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-court-900">{c.caseNo}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-court-100 text-court-700 font-semibold">{c.caseType}</span>
                          </div>
                          <p className="text-xs text-court-600 truncate mt-0.5">{c.title}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            c.inCustody ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-court-100 text-court-700'
                          }`}>
                            {c.inCustody ? 'In Custody' : `${c.yearsPending} yrs`}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Header Utilities */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => openExplainer('pillars')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs shadow-xs transition-all hover:scale-[1.01]"
              title="Learn how case priority order and daily cause list rankings are decided"
            >
              <Scale className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden sm:inline">How Priority is Decided</span>
              <span className="sm:hidden">Priority Rules</span>
            </button>

            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-court-50 border border-court-200/80 text-[11px] font-mono text-court-600">
              <Calendar className="w-3.5 h-3.5 text-court-500" />
              <span>Court Date: 12 Nov 2026</span>
            </div>

            <Link
              to="/upload"
              className="flex items-center gap-2 px-3 py-1.5 bg-court-900 hover:bg-court-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all hover:shadow hover:scale-[1.01]"
            >
              <UploadCloud className="w-3.5 h-3.5 text-amber-400" />
              <span>Upload Docket</span>
            </Link>

            <button
              onClick={() => navigate('/queue')}
              className="relative p-2 rounded-lg text-court-500 hover:text-court-900 hover:bg-court-100 transition-colors"
              title="Daily Cause List"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white animate-pulse" />
            </button>
          </div>
        </header>

        {/* Sub-header Breadcrumb & Operational Alert */}
        <div className="no-print bg-white border-b border-court-200/60 px-6 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-court-400 font-medium">Judicial System</span>
            <span className="text-court-300">/</span>
            <span className="text-court-800 font-semibold">{getBreadcrumbTitle()}</span>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-court-500">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Deterministic Triage: Liberty & Vulnerability weighted without financial factors</span>
          </div>
        </div>

        {/* Main Routed Page Content */}
        <main className="flex-1 p-6 md:p-8">
          <Outlet />
        </main>

        {/* System Footer */}
        <footer className="no-print border-t border-court-200/80 bg-white py-4 px-6 text-center text-xs text-court-500 flex flex-col md:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-court-400" />
            <span>JusticeFlow v2.4 (Enterprise Court Edition) — High Court of Judicature</span>
          </div>
          <div className="flex items-center gap-4 text-court-400 text-[11px]">
            <span>Security Classification: Secret / Official Judicial Use Only</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <AlertCircle className="w-3 h-3 text-emerald-500" />
              Zero Bias Guarantee
            </span>
          </div>
        </footer>
      </div>

      <ToastContainer />
      <PriorityExplainerModal
        isOpen={isExplainerOpen}
        onClose={closeExplainer}
        initialTab={explainerTab}
      />
    </div>
  );
};

