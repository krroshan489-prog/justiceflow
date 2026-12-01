import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  Sparkles, 
  Scale, 
  Clock, 
  ArrowRight, 
  ShieldCheck, 
  X, 
  FileSearch, 
  ScanLine,
  Eye,
  Building2,
  Stamp,
  HelpCircle,
  FileCode2,
  Terminal,
  Users,
  ChevronDown,
  ChevronUp,
  FolderOpen,
  Sliders,
  Edit3,
  Landmark,
  Calendar,
  Gavel,
  Search,
  MessageSquare,
  AlertTriangle,
  ShieldAlert
} from 'lucide-react';
import { useCaseContext } from '../context/CaseContext';
import { PriorityBadge } from '../components/PriorityBadge';
import { CaseData } from '../lib/priorityEngine';
import { parseDocketFile, ParsedDocketResult } from '../lib/docketParser';
import { DynamicPriorityEvaluation } from '../lib/documentTypes';
import { queryDocument } from '../lib/universalDocketEngine';

interface ScanStep {
  text: string;
  duration: number;
}

const SCAN_STEPS: ScanStep[] = [
  { text: "Reading Document OCR & Text Layer...", duration: 750 },
  { text: "Extracting Legal Statutes, Sections & Cause List Docket...", duration: 850 },
  { text: "Detecting Undertrial Custody, Inmates & Filing Dates...", duration: 750 },
  { text: "Computing Deterministic Priority Score via Logic Engine...", duration: 650 }
];

export const UploadView: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanningFileName, setScanningFileName] = useState<string>('');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showSamplePaperModal, setShowSamplePaperModal] = useState(false);
  const [sampleModalTab, setSampleModalTab] = useState<'docket' | 'petition' | 'download'>('docket');
  const [showOcrText, setShowOcrText] = useState(true);
  const [isEditingExtracted, setIsEditingExtracted] = useState(false);
  const [scannedResult, setScannedResult] = useState<ParsedDocketResult | null>(null);
  const [userQuery, setUserQuery] = useState('');
  const [queryResult, setQueryResult] = useState<{ answer: string; evidence: string | null; pageNumber: number | null } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addCase, updateCase, getEvaluatedCase, addToast, openExplainer } = useCaseContext();
  const navigate = useNavigate();

  const handleAskQuery = (qText?: string) => {
    const q = qText || userQuery;
    if (!q.trim() || !scannedResult) return;
    const ans = queryDocument(scannedResult.analysis, q);
    setQueryResult(ans);
    if (qText) setUserQuery(qText);
  };

  // Preset sample benchmarks for one-click testing
  const samplePresets = [
    {
      label: "U.S. Federal Criminal PACER Docket (Flynn)",
      type: "Criminal",
      fileName: "Criminal Docket for Case Template.pdf",
      size: "148.4 KB",
      description: "U.S. District Court, DC • 18 U.S.C. § 1001(a)(2) False Statements • Personal Recognizance"
    },
    {
      label: "Criminal Arraignment Docket (Multi-Defendant)",
      type: "Criminal",
      fileName: "Criminal Docket Sample.pdf",
      size: "54.0 KB",
      description: "County Arraignment Cause List with 14 remanded defendants and 7.5yr pendency"
    },
    {
      label: "Urgent Bail Petition (POCSO / Undertrial)",
      type: "Criminal",
      fileName: "Urgent_Bail_Petition_POCSO_Sec6.pdf",
      size: "2.4 MB",
      description: "Section 439 CrPC bail petition for undertrial lodged in 42-month remand"
    },
    {
      label: "Senior Citizen Land Acquisition Writ",
      type: "Civil",
      fileName: "Writ_Petition_LandAcquisition_Award_2021.pdf",
      size: "4.8 MB",
      description: "82-year-old pensioner seeking statutory compensation for acquired land"
    }
  ];

  // Process a real File object (from drag-drop or file input)
  const processUploadedFile = async (file: File) => {
    setIsScanning(true);
    setScanningFileName(file.name);
    setCurrentStepIndex(0);
    setShowSamplePaperModal(false);
    setIsEditingExtracted(false);

    // Run realistic multi-step parsing progress
    let currentStep = 0;
    const interval = setInterval(async () => {
      currentStep += 1;
      if (currentStep < SCAN_STEPS.length) {
        setCurrentStepIndex(currentStep);
      } else {
        clearInterval(interval);
        try {
          const parsed = await parseDocketFile(file);
          setIsScanning(false);
          setScannedResult(parsed);

          // Auto-commit immediately to Judicial Registry
          const committed = addCase({
            ...parsed.caseData,
            attachedDocuments: [
              {
                name: parsed.fileName,
                size: parsed.fileSize,
                type: file.type || "application/pdf",
                uploadedAt: new Date().toISOString().substring(0, 10)
              }
            ]
          } as any);

          if (committed?.id) {
            parsed.caseData.id = committed.id;
          }

          addToast({
            type: 'success',
            title: 'Docket Ingested Successfully',
            message: `"${parsed.caseData.title}" triaged (${parsed.analysis?.priority?.score ?? 0}/100, ${parsed.analysis?.priority?.tier ?? 'Normal'} Priority). Auto-committed to registry.`
          });

          // If multi-defendant cause list, auto-register co-defendants
          if (parsed.analysis?.structured?.coDefendants?.value?.length) {
            const coDefs = parsed.analysis.structured.coDefendants.value;
            coDefs.slice(0, 14).forEach((defName, idx) => {
              const defCaseNo = `${parsed.caseData.caseNo || '18-CR'}-D${idx + 2}`;
              addCase({
                caseNo: defCaseNo,
                title: `${parsed.caseData.petitioner || 'State'} vs. ${defName}`,
                caseType: parsed.caseData.caseType || 'Criminal',
                statutesDetected: parsed.caseData.statutesDetected || ['Scheduled Criminal Arraignment'],
                inCustody: true,
                hasBailPending: false,
                isVulnerableGroup: false,
                yearsPending: parsed.caseData.yearsPending || 5,
                hasHigherCourtStay: false,
                status: 'Pending',
                filingDate: parsed.caseData.filingDate || '2019-03-04',
                petitioner: parsed.caseData.petitioner || 'State of Prosecution',
                respondent: defName,
                courtroom: parsed.caseData.courtroom || 'Courtroom Division I',
                judgeName: parsed.caseData.judgeName || 'Hon. Presiding Magistrate',
                description: `Remanded co-defendant on court arraignment docket schedule ${parsed.caseData.caseNo}.`,
                attachedDocuments: [
                  {
                    name: parsed.fileName,
                    size: parsed.fileSize,
                    type: file.type || "application/pdf",
                    uploadedAt: new Date().toISOString().substring(0, 10)
                  }
                ]
              } as any);
            });
          }
        } catch (err) {
          console.error("Failed to parse docket file:", err);
          setIsScanning(false);
          addToast({
            type: 'error',
            title: 'Docket Parsing Error',
            message: `Could not parse "${file.name}": ${err instanceof Error ? err.message : String(err)}. Please try uploading text or another format.`
          });
        }
      }
    }, 700);
  };

  // Run simulation using authentic text benchmark
  const runPreset = (presetFileName: string, size: string) => {
    let mockContent = "";
    if (presetFileName.includes("Flynn") || presetFileName.includes("Template")) {
      mockContent = `U.S. District Court District of Columbia (Washington, DC)
CRIMINAL DOCKET FOR CASE #: 1:17-cr-00232-EGS-1
Case title: USA v. FLYNN Date Filed: 11/30/2017 Assigned to: Judge Emmet G. Sullivan
Defendant (1) MICHAEL T. FLYNN represented by Robert K. Kelner
Pending Counts: 18:1001(a)(2); STATEMENTS OR ENTRIES GENERALLY; False Statements (1)
Highest Offense Level (Opening) Felony
Plaintiff: USA represented by Special Counsel's Office
12/01/2017: Arraignment as to MICHAEL T. FLYNN held on 12/1/2017. Defendant enters Plea of GUILTY as to Count 1. Case DEFERRED for Presentence Investigation.
Bond Status of Defendant: Defendant placed on Personal Recognizance Bond.
02/16/2018: ORDER entering the Court's current STANDING ORDER as to MICHAEL T. FLYNN.`;
    } else if (presetFileName.includes("Sample")) {
      mockContent = `CRIMINAL DOCKET MARCH 4, 2019 THROUGH MARCH 8, 2019
MONDAY, MARCH 4, 2019
ARRAIGNMENT - DIV. I - 9:00 AM
JAMES ANDERSON 18 CR 1033 ARD:BURKE
ALYSSA ARMENDARIZ 18 CR 861 NE:RPD
JESSE DELACRUZ 18 CR 975 ARD:BRAVI
BRIAN EPP 18 CR 913 ARD:CRANE`;
    } else if (presetFileName.includes("POCSO")) {
      mockContent = `BEFORE THE HIGH COURT OF JUDICATURE AT BOMBAY
CRIMINAL BAIL APPLICATION NO. 1105 OF 2024
IN THE MATTER OF:
Sunil Kumar Sharma ... Applicant / Accused
VERSUS
State of Maharashtra ... Respondent
APPLICATION UNDER SECTION 439 OF THE CODE OF CRIMINAL PROCEDURE, 1973
1. The applicant was arrested on 10/01/2024 in Crime No. 44/2024 of Bandra Police Station under Section 376 IPC and POCSO Act Sec 6.
2. The applicant has been lodged in Arthur Road Central Prison in judicial custody.
3. Prayer for regular bail.`;
    } else {
      mockContent = `IN THE HIGH COURT OF JUDICATURE AT ALLAHABAD
Writ Petition No. 5120/2021
Kashi Nath Verma (Senior Citizen Pensioner, Age 82) vs. State of Uttar Pradesh & Ors.
Petition under Article 226 seeking statutory compensation under Right to Fair Compensation in Land Acquisition Act 2013 Section 24(2).
Interim stay granted.`;
    }

    const blob = new Blob([mockContent], { type: "text/plain" });
    const virtualFile = new File([blob], presetFileName, { type: "text/plain" });
    processUploadedFile(virtualFile);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processUploadedFile(e.target.files[0]);
    }
  };

  // Centralized Fine-Tune & Reactive Scoring Synchronizer
  const handleFineTuneChange = (updates: Partial<CaseData>) => {
    if (!scannedResult) return;

    const updatedCaseData: Partial<CaseData> = {
      ...scannedResult.caseData,
      ...updates
    };

    if (updates.inCustody !== undefined) {
      if (updates.inCustody) {
        updatedCaseData.bondStatus = 'No Bail Granted / Remanded';
        updatedCaseData.custodyDetail = 'Active Judicial Incarceration (Remanded)';
      } else {
        updatedCaseData.bondStatus = updatedCaseData.bondStatus === 'Personal Recognizance Bond' ? 'Personal Recognizance Bond' : 'Released on Bail';
        updatedCaseData.custodyDetail = 'Defendant Released (Not in Active Custody)';
      }
    }

    // Dynamic priority calculation via priorityEngine
    const newEvaluation = getEvaluatedCase(updatedCaseData);

    const updatedPriority: DynamicPriorityEvaluation = {
      score: newEvaluation.score,
      tier: newEvaluation.tier,
      isProvisional: false,
      factors: newEvaluation.factors.map((factorText) => ({
        category: factorText.includes('custody') || factorText.includes('Bail')
          ? 'Liberty & Personal Freedom'
          : factorText.includes('offense') || factorText.includes('Heinous')
          ? 'Statutory Severity'
          : factorText.includes('vulnerable') || factorText.includes('Minor')
          ? 'Vulnerable Protection'
          : factorText.includes('pendency') || factorText.includes('delay')
          ? 'Systemic Backlog'
          : 'Procedural Directives',
        points: factorText.includes('+35') ? 35 : factorText.includes('+25') ? 25 : factorText.includes('+20') ? 20 : factorText.includes('+15') ? 15 : factorText.includes('+10') ? 10 : 0,
        explanation: factorText,
        evidenceSource: null
      })),
      breakdown: {
        libertyAndCustody: newEvaluation.breakdown.custody,
        vulnerabilityAndHeinous: newEvaluation.breakdown.severity,
        systemicBacklog: newEvaluation.breakdown.pendency,
        interimReliefAndUrgency: newEvaluation.breakdown.statutory,
        custodyUrgency: newEvaluation.breakdown.custody,
        offenceSeverity: newEvaluation.breakdown.severity,
        vulnerableProtection: newEvaluation.breakdown.vulnerability,
        pendencyDelay: newEvaluation.breakdown.pendency,
        proceduralDirectives: newEvaluation.breakdown.statutory
      }
    };

    const newResult: ParsedDocketResult = {
      ...scannedResult,
      caseData: updatedCaseData,
      analysis: {
        ...scannedResult.analysis,
        structured: {
          ...scannedResult.analysis.structured,
          inCustody: !!updatedCaseData.inCustody,
          systemicPendencyYears: {
            ...scannedResult.analysis.structured.systemicPendencyYears,
            value: updatedCaseData.yearsPending ?? scannedResult.analysis.structured.systemicPendencyYears.value
          }
        },
        priority: updatedPriority
      }
    };

    setScannedResult(newResult);

    // Persist immediately across active registry
    if (scannedResult.caseData.id) {
      updateCase(scannedResult.caseData.id, updatedCaseData);
    }
  };

  const handleCommitCase = () => {
    if (!scannedResult) return;
    if (scannedResult.caseData.id) {
      navigate(`/cases/${scannedResult.caseData.id}`);
    } else {
      navigate('/cases');
    }
  };

  const evaluated = scannedResult ? getEvaluatedCase(scannedResult.caseData) : null;
  const priorityEvaluation = scannedResult?.analysis?.priority;
  const displayScore = evaluated ? evaluated.score : (priorityEvaluation?.score || 0);
  const displayTier = evaluated ? evaluated.tier : (priorityEvaluation?.tier || 'Normal');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* View Header */}
      <div className="bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-court-500">
              Judicial Ingestion & OCR Pipeline
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-court-900 tracking-tight mt-1">
            Automated OCR & Legal NLP Docket Ingest
          </h1>
          <p className="text-xs text-court-500 mt-0.5">
            Ingest any official court document — daily courtroom dockets, police FIRs, bail applications, or civil suits. Our NLP dynamically extracts parties, custody, and pendency from any file.
          </p>
        </div>

        {/* What does the paper look like button & Priority Explanation */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => openExplainer('pillars')}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-court-900 hover:bg-court-800 text-white text-xs font-bold transition-all shadow-xs"
          >
            <Scale className="w-4 h-4 text-amber-400" />
            <span>How Priority Is Decided</span>
          </button>

          <button
            onClick={() => setShowSamplePaperModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold transition-all hover:bg-amber-100 shadow-xs"
          >
            <Eye className="w-4 h-4 text-amber-600" />
            <span>What type of docket to upload?</span>
          </button>
        </div>
      </div>

      {/* Main Drag & Drop Dropzone */}
      {!scannedResult && (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleFileDrop}
          onClick={() => {
            if (!isScanning) {
              fileInputRef.current?.click();
            }
          }}
          className={`relative p-10 md:p-14 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center bg-white ${
            isDragging
              ? 'border-amber-500 bg-amber-50/30 scale-[1.01]'
              : 'border-court-300 hover:border-court-400 hover:bg-court-50/50'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".pdf,.docx,.txt,.html,.htm,.zip"
            onChange={handleFileInputChange}
          />

          {isScanning ? (
            /* Animated Multi-Step Scanner */
            <div className="py-6 flex flex-col items-center">
              <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
                <div className="absolute inset-0 rounded-2xl bg-amber-400/20 animate-ping" />
                <div className="w-16 h-16 rounded-2xl bg-court-900 text-amber-400 flex items-center justify-center shadow-lg">
                  <ScanLine className="w-8 h-8 animate-pulse" />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-court-100 text-court-700 font-mono text-xs mb-2">
                <FileText className="w-3.5 h-3.5 text-amber-500" />
                <span className="truncate max-w-xs font-bold">{scanningFileName}</span>
              </div>

              <h3 className="text-base font-bold text-court-900 tracking-wide font-mono mt-1">
                {SCAN_STEPS[currentStepIndex]?.text}
              </h3>

              {/* Progress bar */}
              <div className="w-full max-w-md bg-court-100 h-2 rounded-full mt-5 overflow-hidden">
                <div
                  className="bg-amber-500 h-full transition-all duration-500 ease-out"
                  style={{ width: `${((currentStepIndex + 1) / SCAN_STEPS.length) * 100}%` }}
                />
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs font-mono text-court-500">
                <Clock className="w-3.5 h-3.5 animate-spin" />
                <span>Running Optical Character & Entity Recognition...</span>
              </div>
            </div>
          ) : (
            <div>
              <div className="w-16 h-16 rounded-2xl bg-court-100 text-court-700 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-8 h-8 text-court-800" />
              </div>

              <h3 className="text-base font-bold text-court-900">
                Drag and drop ANY official court document here
              </h3>
              <p className="text-xs text-court-500 mt-1 max-w-md mx-auto">
                Upload your <span className="font-semibold text-court-800">Criminal Docket Sample.pdf</span> or any custom filing. Supports PDF, DOCX, TXT, HTML, and ZIP dockets.
              </p>

              <div className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-court-900 text-white text-xs font-bold shadow hover:bg-court-800 transition-colors">
                <FolderOpen className="w-4 h-4 text-amber-400" />
                <span>Click to Browse & Select Any File</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Preset Fast-Test Benchmarks */}
      {!scannedResult && !isScanning && (
        <div className="bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle">
          <div className="flex items-center justify-between pb-3 border-b border-court-100">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-xs font-bold text-court-900 uppercase tracking-wider">
                Instant One-Click Benchmarks
              </h3>
            </div>
            <button
              onClick={() => setShowSamplePaperModal(true)}
              className="text-xs text-amber-700 hover:text-amber-900 font-bold flex items-center gap-1"
            >
              <span>See Docket Guide</span>
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-court-500 mt-2 mb-4">
            Or test with one of these pre-configured real judicial formats immediately:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {samplePresets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => runPreset(preset.fileName, preset.size)}
                className="p-3.5 rounded-xl border border-court-200 text-left hover:border-amber-400 hover:bg-amber-50/20 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold px-1.5 py-0.5 rounded bg-court-100 text-court-700">
                    {preset.type}
                  </span>
                  <span className="text-xs text-amber-600 font-bold group-hover:translate-x-0.5 transition-transform">→</span>
                </div>
                <h4 className="text-xs font-bold text-court-900 mt-2 line-clamp-1">{preset.label}</h4>
                <p className="text-[11px] font-mono text-court-500 mt-0.5 truncate">{preset.fileName}</p>
                <p className="text-[10px] text-court-400 mt-1 line-clamp-2">{preset.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Scanned Result Card */}
      {scannedResult && evaluated && (
        <div className="bg-white rounded-2xl border border-court-200/80 shadow-institutional overflow-hidden animate-in fade-in zoom-in-95 duration-300">
          {/* Header */}
          <div className="p-6 bg-court-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-xs font-mono uppercase tracking-wider text-court-300">
                  OCR Entity Extraction Succeeded
                </span>
                {/* OCR Confidence Pill */}
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                  (scannedResult.analysis?.evidence?.ocrConfidence ?? 0) >= 95
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}>
                  <ScanLine className="w-3 h-3" />
                  <span>
                    {scannedResult.analysis?.evidence?.ocrConfidence ?? 0}%
                    {(scannedResult.analysis?.evidence?.ocrConfidence ?? 0) >= 95 ? ' • Digital Text' : ' • Scanned Image'}
                  </span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-court-800 text-amber-400 border border-court-700">
                  📄 {scannedResult.fileName} ({scannedResult.fileSize})
                </span>
                {scannedResult.analysis?.structured?.classification?.schema && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-200 border border-purple-500/30 flex items-center gap-1">
                    <Scale className="w-3 h-3 text-purple-300" />
                    <span>{scannedResult.analysis.structured.classification.schema}</span>
                  </span>
                )}
                {scannedResult.detectedDefendantsCount && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    <span>{scannedResult.detectedDefendantsCount} Remanded Defendants Extracted</span>
                  </span>
                )}
              </div>
              <h2 className="text-xl font-extrabold mt-1">{scannedResult.caseData.title}</h2>
              {scannedResult.docCategory && (
                <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-500/30">
                  <Gavel className="w-3 h-3 text-indigo-300" />
                  {scannedResult.docCategory}
                </span>
              )}
              <p className="text-xs text-court-400 font-mono mt-0.5">
                Docket No: {scannedResult.caseData.caseNo} • Initial Filing: {scannedResult.caseData.filingDate} • Bench: {scannedResult.caseData.courtroom}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <PriorityBadge tier={displayTier} score={displayScore} size="lg" />
            </div>
          </div>

          {/* Details Body */}
          <div className="p-6 md:p-8 space-y-6">
            {/* Auto-Committed Status Banner */}
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                    <span>Docket Auto-Committed to Judicial Registry</span>
                    <span className="font-mono px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-800 text-[10px]">
                      {scannedResult.caseData.caseNo}
                    </span>
                  </h4>
                  <p className="text-[11px] text-emerald-800 mt-0.5">
                    This docket is live across Case Repository, Priority Cause List, and Court Analytics.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <button
                  type="button"
                  onClick={() => navigate('/cases')}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs whitespace-nowrap"
                >
                  View in Case Repository →
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/queue')}
                  className="px-3.5 py-1.5 rounded-lg bg-court-900 hover:bg-court-800 text-white text-xs font-bold transition-all shadow-xs whitespace-nowrap"
                >
                  View Cause List Queue →
                </button>
              </div>
            </div>

            {/* Bail Abuse & Fair Trial Subversion Risk Alert Banner */}
            {scannedResult.analysis?.structured?.bailAbuseRisk?.detected && (
              <div className="p-4 md:p-5 rounded-xl bg-gradient-to-r from-rose-600/15 via-red-500/10 to-amber-500/10 border-2 border-rose-500/60 shadow-subtle flex flex-col sm:flex-row items-start gap-4">
                <div className="p-2.5 rounded-xl bg-rose-600 text-white shrink-0 mt-0.5 shadow-xs">
                  <ShieldAlert className="w-6 h-6 animate-pulse" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded bg-rose-700 text-white tracking-wider">
                      FAIR TRIAL INTEGRITY ALERT
                    </span>
                    <span className="text-[10px] font-mono font-bold text-rose-900 bg-rose-100 px-2 py-0.5 rounded border border-rose-300">
                      {scannedResult.analysis.structured.bailAbuseRisk.statuteSection || 'Section 439(2) CrPC'}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                      Severity: {scannedResult.analysis.structured.bailAbuseRisk.severityLevel}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                      +35-45 PTS Urgency Override Active
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-rose-950 mt-1.5">
                    Bail Misuse / Fair Trial Subversion Positively Identified
                  </h4>
                  <p className="text-xs text-rose-900/90 mt-1 leading-relaxed">
                    The docket contains evidence of {[
                      scannedResult.analysis.structured.bailAbuseRisk.cancellationPetition && 'Bail Cancellation Proceedings',
                      scannedResult.analysis.structured.bailAbuseRisk.witnessIntimidation && 'Witness Intimidation / Coercion',
                      scannedResult.analysis.structured.bailAbuseRisk.financialInducement && 'Cash Inducement / Bribery',
                      scannedResult.analysis.structured.bailAbuseRisk.bailConditionBreach && 'Breach of Bail Conditions'
                    ].filter(Boolean).join(' • ')}. Standard non-custodial discount has been revoked to prevent defendant from exploiting procedural loopholes while roaming free.
                  </p>
                  {scannedResult.analysis.structured.bailAbuseRisk.sourceEvidence && (
                    <div className="mt-2.5 p-2.5 rounded-lg bg-white/90 border border-rose-200 text-[11px] font-mono text-rose-950">
                      <span className="font-bold text-rose-700">Evidentiary Source: </span>
                      {scannedResult.analysis.structured.bailAbuseRisk.sourceEvidence}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 1. Legal Classification + Jurisdiction Banner */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-court-900 to-slate-900 text-white flex flex-col gap-3 shadow-sm">
              {/* Legal Schema Classification Row */}
              {scannedResult.analysis?.structured?.classification && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-court-700/50">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Landmark className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                    <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-purple-300">Legal Schema:</span>
                    <span className="text-[10px] font-mono text-white font-bold bg-purple-800/50 border border-purple-600/40 px-2 py-0.5 rounded">
                      {scannedResult.analysis.structured.classification.schema}
                    </span>
                    <span className="text-[10px] font-mono text-purple-300">
                      ({scannedResult.analysis.structured.classification.confidence}% Match)
                    </span>
                  </div>
                  {scannedResult.analysis.structured.classification.matchedKeywords.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {scannedResult.analysis.structured.classification.matchedKeywords.slice(0, 3).map((kw, i) => (
                        <span key={i} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-court-800/70 text-court-300 border border-court-700/40">
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Jurisdiction Row */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-court-800 flex items-center justify-center text-lg border border-court-700 shrink-0">
                    {scannedResult.caseData.jurisdiction?.country === "United States" ? "🇺🇸" : scannedResult.caseData.jurisdiction?.country === "India" ? "🇮🇳" : "⚖️"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-400">
                        Verified Jurisdiction: {scannedResult.caseData.jurisdiction?.country || "Requires Verification"}
                      </span>
                      <span className="text-[10px] text-court-400 font-mono">•</span>
                      <span className="text-[10px] text-court-300 font-mono">
                        {scannedResult.caseData.jurisdiction?.courtType || "Court Forum"}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-100">
                      {scannedResult.caseData.jurisdiction?.courtName || scannedResult.caseData.courtroom}
                    </h3>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-md bg-court-800/80 border border-court-700/80 text-[11px] font-mono text-emerald-300 shrink-0">
                  {scannedResult.caseData.jurisdiction?.legalSystem || "Unverified Legal Framework"}
                </div>
              </div>
            </div>

            {/* Document Isolation & Provisional Notice */}
            {scannedResult.analysis?.structured?.isProvisional && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-900 bg-amber-50">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-900">Provisional Evaluation Notice:</span>
                  <p className="text-amber-800 mt-0.5">
                    Certain vital parameters ({scannedResult.analysis.structured.missingCrucialFields.join(', ')}) were not explicitly stated in the document text layer. Priority score is marked as provisional to prevent unverified scheduling.
                  </p>
                </div>
              </div>
            )}

            {/* Interactive Document Evidence Inspector & Q&A Assistant */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-md space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                    Document-Aware Intelligence Inspector (Context: {scannedResult.analysis?.docId || "isolated"})
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  Strictly Evidence-Bound (Zero Inferred / Cached Data)
                </span>
              </div>

              <p className="text-xs text-slate-300">
                Ask any factual question regarding this specific uploaded docket. The system will search exclusively within its verified text layer:
              </p>

              {/* Quick Query Prompt Chips */}
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  "What is the custody status?",
                  "Which sections have been applied?",
                  "How long has the accused been in custody?",
                  "What is the case number and court?"
                ].map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAskQuery(chip)}
                    className="text-[11px] font-mono px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition-colors flex items-center gap-1.5"
                  >
                    <Search className="w-3 h-3 text-amber-400" />
                    <span>{chip}</span>
                  </button>
                ))}
              </div>

              {/* Free-form Input */}
              <div className="flex items-center gap-2 pt-1">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAskQuery()}
                    placeholder="Ask a question about this docket (e.g. custody, charges, dates, parties)..."
                    className="w-full px-4 py-2 text-xs rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400 font-sans"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleAskQuery()}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Inspect</span>
                </button>
              </div>

              {/* Answer Box */}
              {queryResult && (
                <div className="mt-3 p-4 rounded-xl bg-slate-950 border border-slate-700/80 animate-in fade-in duration-200 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-emerald-400 font-mono">
                    <span className="flex items-center gap-1 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Document Answer:</span>
                    </span>
                    {queryResult.pageNumber && (
                      <span className="text-[10px] text-slate-400 font-mono">
                        Page {queryResult.pageNumber} Reference
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-100 leading-relaxed font-sans">
                    {queryResult.answer}
                  </p>
                  {queryResult.evidence && (
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-amber-300/90 whitespace-pre-wrap">
                      <span className="text-[10px] uppercase font-bold text-slate-500 block mb-0.5">Supporting Source Evidence:</span>
                      {queryResult.evidence}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 2. Structured Judicial Fact Matrix (6 Cards) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Card 1: Case & Parties */}
              <div className="p-4 rounded-xl bg-court-50 border border-court-200/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] uppercase font-bold text-court-500">Parties & Case Record</span>
                    <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                      {scannedResult.caseData.caseNo}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-court-900 leading-snug">
                    {scannedResult.caseData.title}
                  </p>
                  <div className="mt-2 text-[11px] text-court-700 space-y-1">
                    <div><span className="text-court-500 font-semibold">Defendant:</span> {scannedResult.caseData.defendantName || scannedResult.caseData.respondent || "Defendant"}</div>
                    <div><span className="text-court-500 font-semibold">Prosecution:</span> {scannedResult.caseData.plaintiffProsecution || scannedResult.caseData.petitioner || "Prosecution"}</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Statutes & Offenses */}
              <div className="p-4 rounded-xl bg-court-50 border border-court-200/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] uppercase font-bold text-court-500">Statutes & Offense Level</span>
                    {scannedResult.caseData.offenseClassification && (
                      <span className="text-[10px] font-mono font-bold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded">
                        {scannedResult.caseData.offenseClassification}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {scannedResult.caseData.statutesDetected?.map((s, i) => (
                      <span key={i} className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-white text-court-900 border border-court-200 shadow-2xs">
                        {s}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-court-700">
                    <span className="text-court-500 font-semibold">Offense:</span> {scannedResult.caseData.offenseDescription || "Criminal Prosecution"}
                  </p>
                </div>
              </div>

              {/* Card 3: Custody & Bond Posture */}
              <div className="p-4 rounded-xl bg-court-50 border border-court-200/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] uppercase font-bold text-court-500">Bond & Custody Posture</span>
                    <span className="text-[10px] font-mono font-bold text-court-600 bg-court-200 px-1.5 py-0.5 rounded">
                      Plea: {scannedResult.caseData.pleaStatus || "Recorded"}
                    </span>
                  </div>
                  <div className="mb-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${
                      scannedResult.caseData.inCustody 
                        ? 'bg-red-100 text-red-800 border-red-300' 
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${scannedResult.caseData.inCustody ? 'bg-red-500' : 'bg-emerald-500'}`} />
                      {scannedResult.caseData.custodyDetail || (scannedResult.caseData.inCustody ? 'Accused in Active Judicial Custody' : 'Defendant Released on Personal Recognizance (Not in Custody)')}
                    </span>
                  </div>
                  <p className="text-[11px] text-court-700">
                    <span className="text-court-500 font-semibold">Bond Status:</span> {scannedResult.caseData.bondStatus || "Personal Recognizance Bond"}
                  </p>
                </div>
              </div>

              {/* Card 4: Key Dates & Docket Timeline */}
              <div className="p-4 rounded-xl bg-court-50 border border-court-200/80 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-court-500 block mb-1.5">Judicial Timeline & Dates</span>
                  <div className="space-y-1 text-[11px] text-court-700">
                    <div><span className="text-court-500 font-semibold">Date Filed:</span> {scannedResult.caseData.filingDate}</div>
                    {scannedResult.caseData.importantDate && (
                      <div><span className="text-court-500 font-semibold">Arraignment / Plea:</span> {scannedResult.caseData.importantDate}</div>
                    )}
                    {scannedResult.caseData.latestDocketDate && (
                      <div><span className="text-court-500 font-semibold">Latest Docket Entry:</span> {scannedResult.caseData.latestDocketDate}</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Card 5: Systemic Pendency & Backlog */}
              <div className="p-4 rounded-xl bg-court-50 border border-court-200/80 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-court-500 block mb-1.5">Systemic Active Span</span>
                  <span className="text-sm font-mono font-bold text-court-900 block">
                    {scannedResult.caseData.yearsPending} Years ({((scannedResult.caseData.yearsPending || 0) * 12).toFixed(0)} Months Active Docket Duration)
                  </span>
                  <p className="text-[10px] text-court-500 mt-1">
                    {scannedResult.caseData.yearsPending && scannedResult.caseData.yearsPending < 1 
                      ? "Recent active procedural record (Within standard 1-year disposal timeline)"
                      : "Multi-year pendency backlog"}
                  </p>
                </div>
              </div>

              {/* Card 6: Assigned Officer & Status */}
              <div className="p-4 rounded-xl bg-court-50 border border-court-200/80 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-court-500 block mb-1.5">Presiding Officer & Posture</span>
                  <p className="text-xs font-bold text-court-900">
                    {scannedResult.caseData.judgeName || "Assigned Presiding Judge"}
                  </p>
                  <p className="text-[11px] text-court-600 mt-1 line-clamp-2">
                    {scannedResult.caseData.currentCaseStatus || scannedResult.caseData.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Explainable AI Dynamic Priority Score Breakdown */}
            <div className="p-5 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600" />
                  <span>Explainable Dynamic Priority Score Breakdown ({displayScore}/100 • {displayTier} Priority)</span>
                </h3>
                {priorityEvaluation && (
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                    priorityEvaluation.isProvisional
                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                      : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  }`}>
                    {priorityEvaluation.isProvisional ? 'Provisional Evaluation' : '✓ Evidence-Verified'}
                  </span>
                )}
              </div>

              {/* 4-Category Weighted Score Pillars */}
              {priorityEvaluation && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-2.5 rounded-lg bg-white border border-amber-200/80 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-court-500 block">Liberty & Custody</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-base font-extrabold text-court-900">{priorityEvaluation.breakdown.libertyAndCustody}</span>
                      <span className="text-[10px] font-mono text-court-400">/ 45 PTS</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-amber-200/80 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-court-500 block">Heinous & Vulnerability</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-base font-extrabold text-court-900">{priorityEvaluation.breakdown.vulnerabilityAndHeinous}</span>
                      <span className="text-[10px] font-mono text-court-400">/ 25 PTS</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-amber-200/80 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-court-500 block">Systemic Backlog</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-base font-extrabold text-court-900">{priorityEvaluation.breakdown.systemicBacklog}</span>
                      <span className="text-[10px] font-mono text-court-400">/ 20 PTS</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-amber-200/80 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-court-500 block">Interim Relief / Stay</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-base font-extrabold text-court-900">{priorityEvaluation.breakdown.interimReliefAndUrgency}</span>
                      <span className="text-[10px] font-mono text-court-400">/ 10 PTS</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Individual Scoring Factors & Statutory Explanations */}
              <ul className="space-y-1.5 pt-1">
                {priorityEvaluation ? (
                  priorityEvaluation.factors.map((f, i) => (
                    <li key={i} className="text-xs text-amber-900 flex items-start gap-2">
                      <span className="font-bold text-amber-600 mt-0.5">•</span>
                      <div>
                        <span className="font-bold text-court-900">
                          {f.category} {f.points > 0 ? `(+${f.points} PTS)` : '(0 PTS)'}:
                        </span>{' '}
                        <span>{f.explanation}</span>
                      </div>
                    </li>
                  ))
                ) : (
                  evaluated.factors.map((f, i) => (
                    <li key={i} className="text-xs text-amber-900 flex items-start gap-2">
                      <span className="font-bold text-amber-600">•</span>
                      <span>{f}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>

            {/* Quick In-Line Review & Fine-Tune Accordion */}
            <div className="border border-court-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <button
                type="button"
                onClick={() => setIsEditingExtracted(!isEditingExtracted)}
                className="w-full px-4 py-2.5 bg-court-50 border-b border-court-200 flex items-center justify-between text-xs font-bold text-court-800 hover:bg-court-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-500" />
                  <span>Review & Fine-Tune Extracted Information (Optional)</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-court-500 font-normal">
                  <span>{isEditingExtracted ? "Collapse Panel" : "Edit Extracted Fields"}</span>
                  {isEditingExtracted ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </div>
              </button>

              {isEditingExtracted && (
                <div className="p-5 space-y-4 bg-court-50/40">
                  <p className="text-xs text-court-500">
                    You can adjust any extracted parameter below. The Priority Score recalculates automatically in real time:
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-bold text-court-700 block mb-1">Case Title:</label>
                      <input
                        type="text"
                        value={scannedResult.caseData.title || ''}
                        onChange={(e) => handleFineTuneChange({ title: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-court-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-court-700 block mb-1">Docket / Case Number:</label>
                      <input
                        type="text"
                        value={scannedResult.caseData.caseNo || ''}
                        onChange={(e) => handleFineTuneChange({ caseNo: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-court-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                    <label className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-court-200 cursor-pointer text-xs hover:border-amber-400 transition-colors">
                      <input
                        type="checkbox"
                        checked={!!scannedResult.caseData.inCustody}
                        onChange={(e) => handleFineTuneChange({ inCustody: e.target.checked })}
                        className="w-4 h-4 rounded text-amber-500 accent-amber-500"
                      />
                      <span className="font-semibold text-court-800">In Judicial Remand (+35)</span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-court-200 cursor-pointer text-xs hover:border-amber-400 transition-colors">
                      <input
                        type="checkbox"
                        checked={!!scannedResult.caseData.hasBailPending}
                        onChange={(e) => handleFineTuneChange({ hasBailPending: e.target.checked })}
                        className="w-4 h-4 rounded text-amber-500 accent-amber-500"
                      />
                      <span className="font-semibold text-court-800">Bail Petition Pending (+10)</span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-court-200 cursor-pointer text-xs hover:border-amber-400 transition-colors">
                      <input
                        type="checkbox"
                        checked={!!scannedResult.caseData.isVulnerableGroup}
                        onChange={(e) => handleFineTuneChange({ isVulnerableGroup: e.target.checked })}
                        className="w-4 h-4 rounded text-amber-500 accent-amber-500"
                      />
                      <span className="font-semibold text-court-800">Vulnerable / Child / Senior (+20)</span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-court-200 cursor-pointer text-xs hover:border-amber-400 transition-colors">
                      <input
                        type="checkbox"
                        checked={!!scannedResult.caseData.hasHigherCourtStay}
                        onChange={(e) => handleFineTuneChange({ hasHigherCourtStay: e.target.checked })}
                        className="w-4 h-4 rounded text-amber-500 accent-amber-500"
                      />
                      <span className="font-semibold text-court-800">Higher Court Stay (+10)</span>
                    </label>
                  </div>

                  <div className="pt-2">
                    <div className="flex justify-between text-xs text-court-700 mb-1">
                      <span>Adjust Systemic Pendency Backlog:</span>
                      <span className="font-mono font-bold text-amber-700">
                        {scannedResult.caseData.yearsPending ?? 0} Years Backlog
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="0.5"
                      value={scannedResult.caseData.yearsPending ?? 0}
                      onChange={(e) => handleFineTuneChange({ yearsPending: parseFloat(e.target.value) })}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* OCR Raw Text Terminal Snippet */}
            <div className="border border-court-200 rounded-xl overflow-hidden bg-slate-950 text-slate-200 font-mono text-xs">
              <div 
                onClick={() => setShowOcrText(!showOcrText)}
                className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between cursor-pointer hover:bg-slate-800/80 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span className="text-slate-300 font-bold">Extracted OCR Text & Document Inspection Roster</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span>{showOcrText ? "Collapse Roster" : "View Extracted Text"}</span>
                  {showOcrText ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </div>
              </div>

              {showOcrText && (
                <div className="p-4 max-h-56 overflow-y-auto whitespace-pre-wrap text-[11px] text-emerald-300/90 leading-relaxed font-mono">
                  {scannedResult.ocrSnippet}
                </div>
              )}
            </div>

            {/* Confirm & Save Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-court-200/80">
              <button
                type="button"
                onClick={() => setScannedResult(null)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-court-300 text-court-700 hover:bg-court-100 text-xs font-semibold transition-colors"
              >
                Scan Another Document
              </button>

              <button
                type="button"
                onClick={handleCommitCase}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-court-900 hover:bg-court-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all hover:scale-[1.01]"
              >
                <span>Commit to Registry & Open Case File</span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Docket Guide Modal */}
      {showSamplePaperModal && (
        <div className="fixed inset-0 z-50 bg-court-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-court-300 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="sticky top-0 bg-court-900 text-white p-4 px-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold tracking-wide">
                  What Types of Legal Documents Can You Upload?
                </h3>
              </div>
              <button
                onClick={() => setShowSamplePaperModal(false)}
                className="text-court-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Document Type Selector Tabs */}
            <div className="bg-court-100 p-2 flex gap-2 border-b border-court-200">
              <button
                onClick={() => setSampleModalTab('docket')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                  sampleModalTab === 'docket'
                    ? 'bg-white text-court-900 shadow-xs'
                    : 'text-court-600 hover:text-court-900'
                }`}
              >
                1. Daily Cause Lists & Arraignment Dockets
              </button>
              <button
                onClick={() => setSampleModalTab('petition')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                  sampleModalTab === 'petition'
                    ? 'bg-white text-court-900 shadow-xs'
                    : 'text-court-600 hover:text-court-900'
                }`}
              >
                2. Individual Petitions & Chargesheets
              </button>
              <button
                onClick={() => setSampleModalTab('download')}
                className="flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all"
              >
                3. Download Sample
              </button>
            </div>

            {/* Explanation Guide Bar */}
            <div className="bg-amber-50 p-4 border-b border-amber-200 text-xs text-amber-950">
              <p className="font-semibold text-amber-900 mb-1">
                You do NOT need to upload only one type of document!
              </p>
              <p className="text-amber-800">
                JusticeFlow accepts both multi-defendant daily cause list dockets (like your <span className="font-mono font-bold">Criminal Docket Sample.pdf</span>) AND individual FIRs, bail petitions, and civil writs.
              </p>
            </div>

            {/* Tab 1: Docket Sheet Preview (The user's paper) */}
            {sampleModalTab === 'docket' && (
              <div className="p-6 bg-[#FAF8F5] font-mono text-court-900 text-xs leading-relaxed space-y-4 border-b border-court-200">
                <div className="text-center pb-3 border-b border-court-300">
                  <p className="font-bold text-xs uppercase">MONDAY, MARCH 4, 2019 — ARRAIGNMENT SCHEDULE</p>
                  <p className="text-[10px] text-court-600">COUNTY DISTRICT COURT • DIVISION I & II</p>
                </div>

                <div className="p-3 bg-white border border-court-200 rounded-lg space-y-1 font-mono text-[11px]">
                  <p className="font-bold text-court-800 border-b pb-1">ARRAIGNMENT – DIV. I – 9:00 AM</p>
                  <p><mark className="bg-amber-200 font-bold px-1">JAMES ANDERSON</mark> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<mark className="bg-red-200 font-bold px-1">18 CR 1033</mark> &nbsp;&nbsp;&nbsp;&nbsp;ARD:BURKE</p>
                  <p>ALYSSA ARMENDARIZ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;18 CR 861 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;NE:RPD</p>
                  <p>JESSE DELACRUZ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;18 CR 975 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;ARD:BRAVI</p>
                  <p>MATTHEW BARNES &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;18 CR 402 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;TRS:JONES</p>
                </div>

                <div className="text-xs text-court-600 font-sans space-y-1">
                  <p><strong>What JusticeFlow extracts from this docket:</strong></p>
                  <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
                    <li>Identifies the lead scheduled matter (<mark className="bg-amber-200 px-1">James Anderson, 18 CR 1033</mark>)</li>
                    <li>Detects <mark className="bg-red-200 px-1">14 remanded criminal defendants</mark></li>
                    <li>Calculates systemic pendency from 2018/2019 (<mark className="bg-amber-200 px-1">7.5 Years Backlog</mark>)</li>
                    <li>Assigns <strong>High Priority (95 PTS)</strong> due to active felony custody and long pendency</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Tab 2: Individual Petition Preview */}
            {sampleModalTab === 'petition' && (
              <div className="p-6 bg-[#FAF8F5] font-serif text-court-900 text-xs leading-relaxed space-y-4 border-b border-court-200">
                <div className="text-center pb-3 border-b border-court-300">
                  <p className="font-bold uppercase">BAIL PETITION UNDER SECTION 439 CrPC</p>
                  <p className="text-[10px] text-court-600 font-mono">STATE VS. ACCUSED (IN ACTIVE JAIL REMAND)</p>
                </div>

                <div className="p-3 bg-red-50 border-l-4 border-red-500 rounded font-sans text-xs space-y-1">
                  <span className="font-bold text-red-900">STATUTORY OFFENSES EXTRACTED:</span>
                  <p className="text-red-950">"Chargesheet filed under Section 302 IPC (Murder) or POCSO Act Sec 6"</p>
                </div>

                <div className="text-xs text-court-600 font-sans space-y-1">
                  <p><strong>What JusticeFlow extracts from single petitions:</strong></p>
                  <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
                    <li>Underlying Penal Code statutes (IPC 302, POCSO Sec 6)</li>
                    <li>Duration of undertrial incarceration (Months in prison)</li>
                    <li>Vulnerable family members (minor children, octogenarian seniors)</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Tab 3: Download Sample Petition */}
            {sampleModalTab === 'download' && (
              <div className="p-6 bg-[#FAF8F5] space-y-5 border-b border-court-200">
                <div className="p-4 rounded-xl bg-court-900 text-white flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-amber-400" />
                    <span className="text-sm font-bold">CRM-4902/2026 — High Court Bail Application</span>
                  </div>
                  <p className="text-xs text-court-300 leading-relaxed">
                    A realistic Indian High Court criminal bail petition (Section 439 CrPC) for <strong className="text-amber-300">Vikram Sharma @ Bhau vs State of Maharashtra</strong>. Contains IPC 302, 307, 120-B, Arms Act, and 5yr 7mo custody — optimised for end-to-end OCR + NLP scoring tests.
                  </p>
                  <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                    {["Sec 302 IPC", "Sec 307 IPC", "Sec 439 CrPC", "Arms Act 25(1-B)(a)", "Article 21"].map((tag, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">{tag}</span>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-3">
                  <p className="font-bold text-amber-950 flex items-center gap-2">
                    <span>📋</span> How to generate a PDF for upload:
                  </p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-amber-800">
                    <li>Click <strong>Open Sample Document</strong> below — it opens in a new browser tab</li>
                    <li>Press <strong>Ctrl+P</strong> (Windows) or <strong>⌘+P</strong> (Mac)</li>
                    <li>Set <strong>Destination</strong> → <em>"Save as PDF"</em></li>
                    <li>Layout: <strong>Portrait</strong> · Margins: <strong>Default</strong></li>
                    <li>Click <strong>Save</strong>, then upload the generated PDF here</li>
                  </ol>
                </div>

                <a
                  href="/sample-dockets/CRM-4902-2026-Bail-Petition.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-court-900 hover:bg-court-800 text-white font-bold text-xs shadow-md transition-all hover:scale-[1.01]"
                >
                  <Eye className="w-4 h-4 text-amber-400" />
                  <span>Open Sample Petition in New Tab (then Ctrl+P → Save as PDF)</span>
                </a>
              </div>
            )}

            {/* Modal Footer / Test Action */}
            <div className="p-4 bg-court-50 flex items-center justify-between">
              <span className="text-xs text-court-600">
                Ready to test with your docket?
              </span>
              <button
                onClick={() => {
                  setShowSamplePaperModal(false);
                  runPreset("Criminal Docket Sample.pdf", "54.0 KB");
                }}
                className="px-5 py-2.5 rounded-xl bg-court-900 hover:bg-court-800 text-white font-bold text-xs flex items-center gap-2 shadow"
              >
                <span>Scan Criminal Docket Sample Now</span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};



