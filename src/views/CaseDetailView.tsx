import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  CheckCircle2, 
  ShieldAlert, 
  Clock, 
  Gavel, 
  FileText, 
  Calendar, 
  Building2, 
  Download, 
  FileCheck, 
  User, 
  Scale, 
  Sparkles,
  Layers,
  History,
  FileCode,
  Sliders,
  X,
  ChevronRight,
  Share2,
  Printer
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { useCaseContext } from '../context/CaseContext';
import { ScoreGauge } from '../components/ScoreGauge';
import { PriorityBadge } from '../components/PriorityBadge';
import { CaseData } from '../lib/priorityEngine';

export const CaseDetailView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCaseById, getEvaluatedCase, updateCase, openExplainer } = useCaseContext();

  const [activeTab, setActiveTab] = useState<'overview' | 'statutes' | 'breakdown' | 'documents' | 'audit'>('overview');
  const [showRecalcModal, setShowRecalcModal] = useState(false);
  const [overrideInCustody, setOverrideInCustody] = useState<boolean>(false);
  const [overrideBailPending, setOverrideBailPending] = useState<boolean>(false);
  const [overrideVulnerable, setOverrideVulnerable] = useState<boolean>(false);
  const [overrideHigherStay, setOverrideHigherStay] = useState<boolean>(false);
  const [overrideBailAbuse, setOverrideBailAbuse] = useState<boolean>(false);
  const [overrideYearsPending, setOverrideYearsPending] = useState<number>(0);

  const openRecalcModal = () => {
    if (currentCase) {
      setOverrideInCustody(!!currentCase.inCustody);
      setOverrideBailPending(!!currentCase.hasBailPending);
      setOverrideVulnerable(!!currentCase.isVulnerableGroup);
      setOverrideHigherStay(!!currentCase.hasHigherCourtStay);
      setOverrideBailAbuse(!!currentCase.hasBailMisuseRisk);
      setOverrideYearsPending(currentCase.yearsPending || 0);
    }
    setShowRecalcModal(true);
  };

  const currentCase = id ? getCaseById(id) : undefined;

  // Zero runtime error guardrail
  if (!currentCase) {
    return (
      <div className="bg-white p-12 rounded-2xl border border-court-200/80 shadow-subtle text-center max-w-lg mx-auto mt-12">
        <Scale className="w-12 h-12 text-court-300 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-court-900">Case Record Not Found</h2>
        <p className="text-xs text-court-500 mt-2 mb-6">
          The requested case ID does not exist in the active registry or may have been purged.
        </p>
        <button
          onClick={() => navigate('/cases')}
          className="px-5 py-2.5 rounded-xl bg-court-900 text-white font-bold text-xs shadow"
        >
          Return to Case Repository
        </button>
      </div>
    );
  }

  const evaluation = getEvaluatedCase(currentCase);

  const handleStatusChange = (newStatus: CaseData['status']) => {
    updateCase(currentCase.id, { status: newStatus });
  };

  const radarData = [
    { subject: 'Custody / Remand', score: evaluation.breakdown.custody, max: 35 },
    { subject: 'Severity / POCSO', score: evaluation.breakdown.severity, max: 25 },
    { subject: 'Demographics', score: evaluation.breakdown.vulnerability, max: 20 },
    { subject: 'Pendency Delay', score: evaluation.breakdown.pendency, max: 20 },
    { subject: 'Higher Court Stay', score: evaluation.breakdown.statutory, max: 10 },
  ];

  const breakdownBarData = [
    { category: 'Custody (35)', awarded: evaluation.breakdown.custody, max: 35 },
    { category: 'Severity (25)', awarded: evaluation.breakdown.severity, max: 25 },
    { category: 'Demographics (20)', awarded: evaluation.breakdown.vulnerability, max: 20 },
    { category: 'Pendency (20)', awarded: evaluation.breakdown.pendency, max: 20 },
    { category: 'Higher Stay (10)', awarded: evaluation.breakdown.statutory, max: 10 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Navigation & Status Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate('/cases')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-court-600 hover:text-court-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Case Repository</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-court-200 bg-white text-court-700 hover:bg-court-50 text-xs font-medium shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Dossier</span>
          </button>

          <button
            onClick={() => openExplainer('pillars')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold shadow-xs transition-colors"
          >
            <Scale className="w-3.5 h-3.5 text-amber-600" />
            <span>How Priority is Decided</span>
          </button>

          <button
            onClick={openRecalcModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold shadow-xs transition-colors"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-600" />
            <span>Fine-Tune Parameters</span>
          </button>

          <Link
            to="/report"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-court-200 bg-white text-court-700 hover:bg-court-50 text-xs font-medium shadow-xs"
          >
            <FileText className="w-3.5 h-3.5 text-amber-500" />
            <span>Official Report</span>
          </Link>
        </div>
      </div>

      {/* Case Header Dossier Card */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-court-200/80 shadow-subtle grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-black px-2.5 py-1 rounded-md bg-court-100 text-court-800">
              CASE #{currentCase.caseNo}
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-court-50 text-court-600 border border-court-200">
              {currentCase.caseType}
            </span>
            <PriorityBadge tier={evaluation.tier} score={evaluation.score} size="md" />
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold text-court-900 tracking-tight">
            {currentCase.title}
          </h1>

          <p className="text-xs text-court-600 leading-relaxed max-w-2xl">
            {currentCase.description || 'Institutional case summary registered in the High Court Judicial Division.'}
          </p>

          {/* Key Facts Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-court-100 text-xs font-mono">
            <div>
              <span className="text-[10px] text-court-400 block font-sans">Courtroom</span>
              <strong className="text-court-800">{currentCase.courtroom || 'Courtroom 04'}</strong>
            </div>
            <div>
              <span className="text-[10px] text-court-400 block font-sans">Presiding Judge</span>
              <strong className="text-court-800">{currentCase.judgeName || 'Hon. Division Bench'}</strong>
            </div>
            <div>
              <span className="text-[10px] text-court-400 block font-sans">Next Hearing</span>
              <strong className="text-court-800">{currentCase.nextHearingDate || '12 Nov 2026'}</strong>
            </div>
            <div>
              <span className="text-[10px] text-court-400 block font-sans">Status Toggle</span>
              <select
                value={currentCase.status}
                onChange={(e) => handleStatusChange(e.target.value as any)}
                className="text-xs font-bold text-court-900 bg-court-50 border border-court-200 rounded px-1.5 py-0.5 mt-0.5"
              >
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Processed">Processed</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>
        </div>

        {/* Circular Score Gauge Gauge in Top Right */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-2xl bg-court-50/70 border border-court-200/70">
          <ScoreGauge score={evaluation.score} tier={evaluation.tier} size={150} />
          
          <div className="mt-3 text-center">
            <span className="text-[10px] font-mono text-court-500 uppercase tracking-wider block">
              Algorithmic Determinism: 100%
            </span>
          </div>
        </div>
      </div>

      {/* Transparent AI Explainability Box (Prompt Requirement) */}
      <div className={`p-6 rounded-2xl border shadow-subtle ${
        evaluation.tier === 'Urgent'
          ? 'bg-gradient-to-r from-rose-950/20 via-white to-rose-950/10 border-rose-700'
          : evaluation.tier === 'High' 
          ? 'bg-gradient-to-r from-red-50/80 via-white to-red-50/30 border-red-200' 
          : evaluation.tier === 'Medium'
          ? 'bg-gradient-to-r from-amber-50/80 via-white to-amber-50/30 border-amber-200'
          : 'bg-gradient-to-r from-emerald-50/80 via-white to-emerald-50/30 border-emerald-200'
      }`}>
        <div className="flex items-center justify-between pb-3 border-b border-court-200/60">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className={`w-5 h-5 ${
              evaluation.tier === 'Urgent' ? 'text-rose-600' : evaluation.tier === 'High' ? 'text-red-600' : evaluation.tier === 'Medium' ? 'text-amber-600' : 'text-emerald-600'
            }`} />
            <div>
              <h2 className="text-sm font-bold text-court-900 uppercase tracking-wider">
                Why this case received {evaluation.tier} Priority ({evaluation.score}/100)
              </h2>
              <p className="text-xs text-court-600">
                Transparent factors detected by the JusticeFlow priority engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openExplainer('pillars')}
              className="text-[11px] font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1 bg-amber-100/80 hover:bg-amber-200 px-2.5 py-1 rounded-full border border-amber-300 transition-colors"
            >
              <Scale className="w-3.5 h-3.5 text-amber-600" />
              <span>Explain Ranking Formula</span>
            </button>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-white border border-court-200 text-court-800 shadow-xs">
              {evaluation.factors.length} Rules Triggered
            </span>
          </div>
        </div>

        {/* Factors Checklist with checkmarks */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {evaluation.factors.map((factor, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 p-3 rounded-xl bg-white/90 border border-court-200/80 shadow-xs"
            >
              <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
              </div>
              <span className="text-xs font-medium text-court-900 leading-snug">
                {factor}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabbed Inspector Navigation */}
      <div className="border-b border-court-200 flex items-center gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`py-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'border-court-900 text-court-900'
              : 'border-transparent text-court-500 hover:text-court-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Case Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('statutes')}
          className={`py-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'statutes'
              ? 'border-court-900 text-court-900'
              : 'border-transparent text-court-500 hover:text-court-800'
          }`}
        >
          <FileCode className="w-4 h-4" />
          <span>Extracted Legal Metadata</span>
        </button>

        <button
          onClick={() => setActiveTab('breakdown')}
          className={`py-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'breakdown'
              ? 'border-court-900 text-court-900'
              : 'border-transparent text-court-500 hover:text-court-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Scoring Breakdown Vector</span>
        </button>

        <button
          onClick={() => setActiveTab('documents')}
          className={`py-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'documents'
              ? 'border-court-900 text-court-900'
              : 'border-transparent text-court-500 hover:text-court-800'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Attached Documents ({currentCase.attachedDocuments?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`py-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'audit'
              ? 'border-court-900 text-court-900'
              : 'border-transparent text-court-500 hover:text-court-800'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Audit History Log</span>
        </button>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle space-y-5">
            <h3 className="text-xs font-bold text-court-900 uppercase tracking-wider pb-3 border-b border-court-100">
              Parties to the Proceeding & Registry Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-court-50 border border-court-200">
                <span className="text-[10px] font-bold uppercase text-court-400 block mb-1">Petitioner</span>
                <p className="text-xs font-bold text-court-900">{currentCase.petitioner || 'Petitioner in Person'}</p>
                <p className="text-[11px] text-court-500 mt-1">Represented by Senior Legal Counsel</p>
              </div>

              <div className="p-4 rounded-xl bg-court-50 border border-court-200">
                <span className="text-[10px] font-bold uppercase text-court-400 block mb-1">Respondent</span>
                <p className="text-xs font-bold text-court-900">{currentCase.respondent || 'State Respondent'}</p>
                <p className="text-[11px] text-court-500 mt-1">Standing Government Counsel</p>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold uppercase text-court-500 block mb-2">Procedural Notes</span>
              <p className="text-xs text-court-700 leading-relaxed bg-court-50/50 p-4 rounded-xl border border-court-100">
                {currentCase.description || 'No special directives entered.'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle space-y-4">
            <h3 className="text-xs font-bold text-court-900 uppercase tracking-wider pb-3 border-b border-court-100">
              Judicial Timeline
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-court-100">
                <span className="text-court-500">Initial Filing Date:</span>
                <span className="font-mono font-bold text-court-900">{currentCase.filingDate}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-court-100">
                <span className="text-court-500">Total Backlog Age:</span>
                <span className="font-mono font-bold text-court-900">{currentCase.yearsPending} Years</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-court-100">
                <span className="text-court-500">Undertrial Custody:</span>
                <span className={`font-bold ${currentCase.inCustody ? 'text-red-600' : 'text-court-700'}`}>
                  {currentCase.inCustody ? 'Active Remand' : 'Not Remanded'}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-court-100">
                <span className="text-court-500">Liberty Application:</span>
                <span className="font-bold text-court-900">
                  {currentCase.hasBailPending ? 'Urgent Bail Active' : 'No Bail Pending'}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-court-500">High Court Stay:</span>
                <span className="font-bold text-court-900">
                  {currentCase.hasHigherCourtStay ? 'Fast-track Order Active' : 'None'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Extracted Legal Metadata */}
      {activeTab === 'statutes' && (
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-court-200/80 shadow-subtle space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-court-100">
            <div>
              <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider">
                Extracted Legal Sections & Statutory Citations
              </h3>
              <p className="text-xs text-court-500">Parsed via Natural Language Processing from chargesheet dockets</p>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-court-100 text-court-800">
              {currentCase.statutesDetected?.length || 0} Statutes Identified
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {currentCase.statutesDetected?.map((statute, i) => (
              <div key={i} className="p-4 rounded-xl bg-court-50 border border-court-200 flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-court-900 block">{statute}</span>
                  <span className="text-[10px] text-court-500">Indian Penal / Special Statute</span>
                </div>
                <Scale className="w-4 h-4 text-amber-600" />
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 text-xs text-amber-900">
            <h4 className="font-bold text-amber-950 mb-1">Judicial Review Guidelines:</h4>
            <p className="leading-relaxed">
              Statutory sections are evaluated against the Heinous Offense schedule (Sec 302 IPC, POCSO, Rape, Sec 307) which triggers maximum offense severity weighting (25 points).
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: Scoring Breakdown Radar & Bar */}
      {activeTab === 'breakdown' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle">
            <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider pb-3 border-b border-court-100">
              Scoring Vector Radar (Max Points vs Awarded)
            </h3>
            <div className="h-72 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart outerRadius={90} data={radarData}>
                  <PolarGrid stroke="#CBD5E1" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 10 }} />
                  <PolarRadiusAxis stroke="#94A3B8" />
                  <Radar name="Points Awarded" dataKey="score" stroke="#EF4444" fill="#EF4444" fillOpacity={0.4} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '8px', fontSize: '12px' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle">
            <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider pb-3 border-b border-court-100">
              Component Points Breakdown
            </h3>
            <div className="h-72 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={breakdownBarData} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis type="number" domain={[0, 35]} stroke="#94A3B8" fontSize={11} />
                  <YAxis type="category" dataKey="category" stroke="#475569" fontSize={10} width={90} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="awarded" fill="#F59E0B" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Attached Documents */}
      {activeTab === 'documents' && (
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-court-200/80 shadow-subtle space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-court-100">
            <div>
              <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider">
                Attached Digital Records & Filings
              </h3>
              <p className="text-xs text-court-500">Cryptographically signed filings from e-Filing Registry</p>
            </div>
            <Link
              to="/upload"
              className="text-xs font-bold text-court-800 hover:text-court-950 flex items-center gap-1"
            >
              <span>Ingest Additional Document</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {currentCase.attachedDocuments && currentCase.attachedDocuments.length > 0 ? (
              currentCase.attachedDocuments.map((doc, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 rounded-xl bg-court-50 border border-court-200 hover:bg-white hover:border-court-300 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-court-200 text-court-700 flex items-center justify-center font-mono font-bold text-xs">
                      PDF
                    </div>
                    <div>
                      <p className="text-xs font-bold text-court-900 font-mono">{doc.name}</p>
                      <p className="text-[11px] text-court-500 mt-0.5">
                        {doc.size} • Uploaded on {doc.uploadedAt}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => alert(`Simulating secure download for document: ${doc.name}`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-court-200 bg-white text-court-700 hover:bg-court-100 text-xs font-semibold shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-court-500">
                No external documents attached to this case record.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Audit History Log */}
      {activeTab === 'audit' && (
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-court-200/80 shadow-subtle space-y-4">
          <div className="pb-3 border-b border-court-100">
            <h3 className="text-sm font-bold text-court-900 uppercase tracking-wider">
              Immutable Procedural Audit History
            </h3>
            <p className="text-xs text-court-500">Verifiable chain of custody for all bench actions and priority recalculations</p>
          </div>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-court-200">
            {currentCase.auditHistory?.map((audit) => (
              <div key={audit.id} className="relative">
                <span className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-court-900 ring-4 ring-white" />
                <div className="flex items-baseline justify-between">
                  <h4 className="text-xs font-bold text-court-900">{audit.action}</h4>
                  <span className="text-[11px] font-mono text-court-400">{audit.timestamp}</span>
                </div>
                <p className="text-xs text-court-600 mt-0.5">Authorized by: <strong className="text-court-800">{audit.user}</strong></p>
                {audit.notes && (
                  <p className="text-[11px] text-court-500 mt-1 font-mono bg-court-50 p-2 rounded border border-court-100">
                    {audit.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Fine-Tune & Recalculate Modal */}
      {showRecalcModal && currentCase && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-court-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-court-100">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-extrabold text-court-900">
                  Fine-Tune Priority Triage Parameters
                </h3>
              </div>
              <button
                onClick={() => setShowRecalcModal(false)}
                className="p-1.5 rounded-lg text-court-400 hover:text-court-700 hover:bg-court-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-court-500">
              Adjust any extracted judicial parameter for <strong>{currentCase.caseNo}</strong>. The priority score updates immediately and recalculates live:
            </p>

            {/* Checkbox matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-court-200 bg-court-50/50 hover:bg-white hover:border-amber-400 cursor-pointer text-xs transition-all">
                <input
                  type="checkbox"
                  checked={overrideInCustody}
                  onChange={(e) => setOverrideInCustody(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 accent-amber-500"
                />
                <div>
                  <span className="font-bold text-court-900 block">In Judicial Remand</span>
                  <span className="text-[10px] text-court-500">+25 to +35 PTS (Undertrial)</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-court-200 bg-court-50/50 hover:bg-white hover:border-amber-400 cursor-pointer text-xs transition-all">
                <input
                  type="checkbox"
                  checked={overrideBailPending}
                  onChange={(e) => setOverrideBailPending(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 accent-amber-500"
                />
                <div>
                  <span className="font-bold text-court-900 block">Bail Petition Pending</span>
                  <span className="text-[10px] text-court-500">+10 PTS (Section 439 CrPC)</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-court-200 bg-court-50/50 hover:bg-white hover:border-amber-400 cursor-pointer text-xs transition-all">
                <input
                  type="checkbox"
                  checked={overrideVulnerable}
                  onChange={(e) => setOverrideVulnerable(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 accent-amber-500"
                />
                <div>
                  <span className="font-bold text-court-900 block">Vulnerable Individual</span>
                  <span className="text-[10px] text-court-500">+15 PTS (Child / Senior)</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-court-200 bg-court-50/50 hover:bg-white hover:border-amber-400 cursor-pointer text-xs transition-all">
                <input
                  type="checkbox"
                  checked={overrideHigherStay}
                  onChange={(e) => setOverrideHigherStay(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 accent-amber-500"
                />
                <div>
                  <span className="font-bold text-court-900 block">Higher Court Stay</span>
                  <span className="text-[10px] text-court-500">+10 PTS (Fast-Track)</span>
                </div>
              </label>

              <label className="sm:col-span-2 flex items-center gap-2.5 p-3 rounded-xl border border-rose-200 bg-rose-50/40 hover:bg-white hover:border-rose-400 cursor-pointer text-xs transition-all">
                <input
                  type="checkbox"
                  checked={overrideBailAbuse}
                  onChange={(e) => setOverrideBailAbuse(e.target.checked)}
                  className="w-4 h-4 rounded text-rose-600 accent-rose-600"
                />
                <div>
                  <span className="font-bold text-rose-950 block">Bail Abuse & Subversion Override</span>
                  <span className="text-[10px] text-rose-800">Witness intimidation / Sec 439(2) cancellation (+35 PTS Override)</span>
                </div>
              </label>
            </div>

            {/* Slider */}
            <div className="p-3.5 rounded-xl border border-court-200 bg-court-50/50 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-court-700">Systemic Backlog Pendency:</span>
                <span className="font-mono font-bold text-amber-700">{overrideYearsPending} Years</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={overrideYearsPending}
                onChange={(e) => setOverrideYearsPending(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Live Preview Score Banner */}
            {(() => {
              const previewCase = {
                ...currentCase,
                inCustody: overrideInCustody,
                hasBailPending: overrideBailPending,
                isVulnerableGroup: overrideVulnerable,
                hasHigherCourtStay: overrideHigherStay,
                hasBailMisuseRisk: overrideBailAbuse,
                yearsPending: overrideYearsPending
              };
              const prevEval = getEvaluatedCase(previewCase);
              return (
                <div className="p-3 rounded-xl bg-court-900 text-white flex items-center justify-between">
                  <span className="text-xs font-mono text-court-300">Live Recalculated Score:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-amber-400 font-mono">{prevEval.score}/100</span>
                    <PriorityBadge tier={prevEval.tier} score={prevEval.score} size="sm" />
                  </div>
                </div>
              );
            })()}

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-court-100">
              <button
                type="button"
                onClick={() => setShowRecalcModal(false)}
                className="px-4 py-2 rounded-xl border border-court-200 text-court-600 hover:bg-court-100 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateCase(currentCase.id, {
                    inCustody: overrideInCustody,
                    hasBailPending: overrideBailPending,
                    isVulnerableGroup: overrideVulnerable,
                    hasHigherCourtStay: overrideHigherStay,
                    hasBailMisuseRisk: overrideBailAbuse,
                    yearsPending: overrideYearsPending,
                    bondStatus: overrideInCustody ? 'No Bail Granted / Remanded' : 'Released on Bail',
                    custodyDetail: overrideInCustody ? 'Active Judicial Remand' : 'Defendant Released'
                  });
                  setShowRecalcModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-court-900 hover:bg-court-800 text-white text-xs font-bold shadow"
              >
                Apply &amp; Commit to Registry
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

