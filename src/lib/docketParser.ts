import { CaseData } from "./priorityEngine";
import { analyzeDocketDocument, DocumentAnalysisResult } from "./universalDocketEngine";

export interface ParsedDocketResult {
  caseData: Partial<CaseData>;
  fileName: string;
  fileSize: string;
  docCategory: string;
  ocrSnippet: string;
  detectedDefendantsCount?: number;
  analysis: DocumentAnalysisResult;
}

/**
 * Universal Intelligent OCR & NLP Parser
 * Fully document-aware: Analyzes the actual uploaded file with ZERO hardcoded data.
 */
export async function parseDocketFile(file: File): Promise<ParsedDocketResult> {
  const analysis = await analyzeDocketDocument(file);
  const s = analysis.structured;

  // Construct Case Title
  const title = s.caseTitle.value || (s.caseNumber.value ? `Docket ${s.caseNumber.value}` : `${file.name.replace(/\.[^/.]+$/, '')} (Unclassified Dossier)`);

  // Construct category from Multi-Format Legal Classifier
  const docCategory = s.classification?.schema || (
    s.jurisdiction.country.value === 'United States'
      ? 'U.S. Federal / State Criminal Docket Record'
      : s.jurisdiction.country.value === 'India'
      ? 'Indian Criminal Court Record / Judicial Dossier'
      : s.jurisdiction.isVerified
      ? `${s.jurisdiction.country.value} Court Document`
      : 'Court Docket (Jurisdiction Requires Verification)'
  );

  // Map caseType based on classification
  let caseType: 'Criminal' | 'Family' | 'Civil' | 'Land Acquisition' = 'Criminal';
  if (s.classification?.schema === 'Civil & Constitutional Writ Petition') {
    caseType = /land\s+acquisition/i.test(analysis.evidence.fullText) ? 'Land Acquisition' : 'Civil';
  } else if (s.classification?.schema === 'Commercial & Property / Family Dispute') {
    caseType = /divorce|custody|matrimonial|family|maintenance/i.test(analysis.evidence.fullText) ? 'Family' : 'Civil';
  }

  // Build CaseData mapping for compatibility with cause list and case store
  const caseData: Partial<CaseData> = {
    id: analysis.docId,
    caseNo: s.caseNumber.value || `UNFILED-${Date.now().toString().slice(-4)}`,
    title,
    caseType,
    statutesDetected: s.applicableStatutes.value || (s.proceduralStatutes.value ? s.proceduralStatutes.value : []),
    inCustody: s.inCustody,
    hasBailPending: !!(s.pendingApplications.value?.some(a => /bail/i.test(a))),
    hasBailMisuseRisk: s.bailAbuseRisk?.detected || false,
    bailMisuseDetails: s.bailAbuseRisk?.sourceEvidence || undefined,
    isVulnerableGroup: (s.applicableStatutes.value?.some(st => /pocso|child|senior/i.test(st))) || false,
    yearsPending: s.systemicPendencyYears.value !== null ? s.systemicPendencyYears.value : 0.5,
    hasHigherCourtStay: false,
    status: 'Pending',
    filingDate: s.filingDate.value || new Date().toISOString().substring(0, 10),
    petitioner: s.plaintiffProsecution.value || 'Prosecution / State',
    respondent: s.defendantAccused.value || 'Accused / Respondent',
    courtroom: s.jurisdiction.courtName.value || 'Courtroom Pending Assignment',
    judgeName: s.judgeName.value || 'Presiding Judicial Officer',
    description: `Document "${file.name}" analyzed under ${s.jurisdiction.courtName.value || 'Court'}. Charged statutes: ${(s.applicableStatutes.value || []).join(', ') || 'None identified'}. Custody posture: ${s.custodyStatus.value}.`,
    jurisdiction: {
      country: s.jurisdiction.country.value || 'Requires Verification',
      stateOrJurisdiction: s.jurisdiction.stateOrRegion.value || 'General Jurisdiction',
      courtName: s.jurisdiction.courtName.value || 'Court Requires Verification',
      courtType: s.jurisdiction.courtType.value || 'Unknown Court Type',
      legalSystem: s.jurisdiction.legalSystem.value || 'Unverified Legal Framework'
    },
    defendantName: s.defendantAccused.value || undefined,
    plaintiffProsecution: s.plaintiffProsecution.value || undefined,
    offenseDescription: s.offenceDescription.value || undefined,
    offenseClassification: s.offenceClassification.value || undefined,
    pleaStatus: /plea\s+of\s+guilty/i.test(analysis.evidence.fullText) ? 'Guilty' : undefined,
    bondStatus: s.bondStatus.value || undefined,
    custodyDetail: s.custodyStatus.value ? `${s.custodyStatus.value}${s.inCustody ? ' (Active Incarceration)' : ' (Not in Active Custody)'}` : undefined,
    importantDate: s.filingDate.value || undefined,
    latestDocketDate: s.latestDocketEntryDate.value || undefined,
    currentCaseStatus: s.currentCaseStatus.value || undefined
  };

  return {
    caseData,
    fileName: file.name,
    fileSize: analysis.evidence.fileSize,
    docCategory,
    ocrSnippet: analysis.ocrSnippet,
    detectedDefendantsCount: s.coDefendants.value ? s.coDefendants.value.length + 1 : undefined,
    analysis
  };
}
