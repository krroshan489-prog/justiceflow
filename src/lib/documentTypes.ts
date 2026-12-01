/**
 * Document-Aware Legal Analysis Schema
 * Strict Evidence-Based Types - Zero Hallucinated Values
 */

export type ValidationStatus = 
  | 'Verified' 
  | 'Needs Review' 
  | 'Not Found' 
  | 'Conflicting Information';

export type CustodyType =
  | 'Police Custody'
  | 'Judicial Custody'
  | 'Active Judicial Custody'
  | 'In Active Custody'
  | 'Released on Bail'
  | 'Personal Recognizance Bond'
  | 'Anticipatory Bail'
  | 'Released Without Bail'
  | 'Custody Unknown';

export type LegalDocumentSchema =
  | 'Multi-Defendant Cause List / Arraignment Docket'
  | 'Criminal Petition / Chargesheet / FIR'
  | 'Civil & Constitutional Writ Petition'
  | 'Commercial & Property / Family Dispute';

export interface BailAbuseRisk {
  detected: boolean;
  cancellationPetition: boolean;      // Section 439(2) CrPC, cancellation of bail
  witnessIntimidation: boolean;       // Threatening witnesses, tampering
  financialInducement: boolean;       // Cash inducements, bribery
  bailConditionBreach: boolean;       // Jumped bail, absconding, non-compliance
  severityLevel: 'Critical' | 'High' | 'Moderate' | 'None';
  matchedKeywords: string[];
  sourceEvidence: string | null;
  statuteSection?: string;
}

export interface DocumentClassification {
  schema: LegalDocumentSchema;
  confidence: number;
  matchedKeywords: string[];
  explanation: string;
}

export interface ExtractedField<T = string> {
  value: T | null;
  sourceText: string | null;       // Exact quote/sentence from document
  pageNumber: number | null;       // Page where evidence was detected
  confidence: number;              // 0 to 100%
  validationStatus: ValidationStatus;
  note?: string;
}

export interface DocumentJurisdiction {
  country: ExtractedField<string>;
  stateOrRegion: ExtractedField<string>;
  courtName: ExtractedField<string>;
  courtType: ExtractedField<string>;
  legalSystem: ExtractedField<string>;
  isVerified: boolean;
}

export interface PageContent {
  pageNumber: number;
  text: string;
  charCount: number;
  isLikelyScanned: boolean;
}

export interface ExtractedDocumentEvidence {
  docId: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  totalPages: number;
  pages: PageContent[];
  fullText: string;
  isScannedDocument: boolean;
  ocrConfidence: number;           // 0-100%
}

export interface StructuredDocketData {
  // 1. Identifiers & Forum
  docId: string;
  classification: DocumentClassification;
  caseTitle: ExtractedField<string>;
  caseNumber: ExtractedField<string>;
  firNumber: ExtractedField<string>;
  jurisdiction: DocumentJurisdiction;

  // 2. Judicial Officers & Parties
  judgeName: ExtractedField<string>;
  plaintiffProsecution: ExtractedField<string>;
  defendantAccused: ExtractedField<string>;
  coDefendants: ExtractedField<string[]>;
  victimDetails: ExtractedField<string>;

  // 3. Offences & Statutes
  offenceDescription: ExtractedField<string>;
  offenceClassification: ExtractedField<string>; // e.g. "Felony", "Non-Bailable Offence", "Misdemeanor"
  applicableStatutes: ExtractedField<string[]>;  // Substantive charged offences
  proceduralStatutes: ExtractedField<string[]>;  // Procedural rules cited (e.g. CrPC 439, Fed R Crim P 11)

  // 4. Custody, Bail & Liberty
  custodyStatus: ExtractedField<CustodyType>;
  inCustody: boolean;
  bondStatus: ExtractedField<string>;
  bailStatus: ExtractedField<string>;
  arrestDate: ExtractedField<string>;
  remandDate: ExtractedField<string>;
  custodyDurationDays: ExtractedField<number>;
  bailAbuseRisk: BailAbuseRisk;

  // 5. Timeline & Proceedings
  filingDate: ExtractedField<string>;
  hearingDates: ExtractedField<string[]>;
  latestDocketEntryDate: ExtractedField<string>;
  latestDocketText: ExtractedField<string>;
  currentCaseStatus: ExtractedField<string>;
  pendingApplications: ExtractedField<string[]>;
  nextHearingDate: ExtractedField<string>;
  judgmentStatus: ExtractedField<string>;
  systemicPendencyYears: ExtractedField<number>;

  // 6. Data Integrity & Audit
  isProvisional: boolean;
  missingCrucialFields: string[];
  conflictingFields: string[];
}

export interface DynamicPriorityEvaluation {
  score: number;
  tier: 'Urgent' | 'High' | 'Medium' | 'Normal';
  isProvisional: boolean;
  factors: {
    category: string;
    points: number;
    explanation: string;
    evidenceSource: string | null;
  }[];
  breakdown: {
    // 4 Core Weighted Factor Categories (0-100 PTS)
    libertyAndCustody: number;       // Max 45 PTS
    vulnerabilityAndHeinous: number; // Max 25 PTS
    systemicBacklog: number;         // Max 20 PTS
    interimReliefAndUrgency: number; // Max 10 PTS

    // Legacy fields for backward compatibility
    custodyUrgency: number;
    offenceSeverity: number;
    vulnerableProtection: number;
    pendencyDelay: number;
    proceduralDirectives: number;
  };
}

export interface DocumentAnalysisResult {
  docId: string;
  evidence: ExtractedDocumentEvidence;
  structured: StructuredDocketData;
  priority: DynamicPriorityEvaluation;
  ocrSnippet: string;
}

