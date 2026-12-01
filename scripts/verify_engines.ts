import { computeSystemicPendencyYears, extractInitialFilingInfo } from '../src/lib/dateUtils';
import { detectBailAbuseRisk } from '../src/lib/bailAbuseEngine';
import { extractStructuredEntities, cleanPartyString, isGenericRole } from '../src/lib/entityExtractor';
import { calculateDocumentPriority, analyzeDocketDocument } from '../src/lib/universalDocketEngine';
import { calculatePriorityScore } from '../src/lib/priorityEngine';
import { evaluateCustodyAndBail } from '../src/lib/custodyEngine';
import { ExtractedDocumentEvidence } from '../src/lib/documentTypes';

console.log('================================================================');
console.log('  JUSTICEFLOW LEGAL ENGINE VERIFICATION TEST SUITE');
console.log('================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`  [PASS] ${testName}`);
    passCount++;
  } else {
    console.error(`  [FAIL] ${testName} - Detail: ${detail}`);
    failCount++;
  }
}

// --------------------------------------------------------------------------
// TEST 1: SYSTEMIC BACKLOG DATE CALCULATION
// --------------------------------------------------------------------------
console.log('[TEST GROUP 1: Systemic Backlog Calculation]');

const filing2021 = '10 MARCH 2021';
const filingInfo2021 = extractInitialFilingInfo(`HIGH COURT OF JUDICATURE\nInitial Filing Date: ${filing2021}\nCRM-4902/2026`);
assert(filingInfo2021.filingDateStr === '10 MARCH 2021', 'Extracts explicit 10 MARCH 2021 filing date');

const pendency2021 = computeSystemicPendencyYears(filingInfo2021.filingDateObj, '12 November 2026');
assert(pendency2021.years >= 5.6 && pendency2021.years <= 5.8, `Computes delta against 12 Nov 2026 accurately (~5.7 yrs), got: ${pendency2021.years}`);

const filing2018 = '11/30/2017';
const pendency2017 = computeSystemicPendencyYears(filing2018, '12 November 2026');
assert(pendency2017.years >= 8.8 && pendency2017.years <= 9.1, `Computes 2017 filing delta to ~8.9 yrs (not 0.5 yrs!), got: ${pendency2017.years}`);

// --------------------------------------------------------------------------
// TEST 2: BAIL ABUSE & SUBVERSION RISK OVERRIDE
// --------------------------------------------------------------------------
console.log('\n[TEST GROUP 2: Bail Abuse & Subversion Detection Engine]');

const bailAbuseDocketText = `
IN THE HIGH COURT OF JUDICATURE AT BOMBAY
CRIMINAL MISC APPLICATION NO. 8812/2026
State of Maharashtra vs. Suresh Singhal @ Sethji
APPLICATION UNDER SECTION 439(2) CrPC FOR CANCELLATION OF BAIL
1. The respondent/accused was previously released on bail on 15/01/2025.
2. The respondent has engaged in aggressive witness intimidation and offered cash inducements of Rs. 20 Lakhs to the complainant to turn hostile.
3. Threats to victim's family were recorded and reported to the police station.
4. Prayer to cancel the bail granted to the accused.
`;

const abuseRisk = detectBailAbuseRisk(bailAbuseDocketText);
assert(abuseRisk.detected === true, 'Detects positive bail abuse risk');
assert(abuseRisk.cancellationPetition === true, 'Detects Section 439(2) cancellation petition');
assert(abuseRisk.witnessIntimidation === true, 'Detects witness intimidation / threats');
assert(abuseRisk.financialInducement === true, 'Detects cash inducements');
assert(abuseRisk.severityLevel === 'Critical', `Severity escalated to Critical, got: ${abuseRisk.severityLevel}`);

// Priority scoring override check
const testCaseData = {
  caseNo: 'CRM-8812/2026',
  title: 'State vs. Suresh Singhal',
  caseType: 'Criminal' as const,
  statutesDetected: ['Sec 302 IPC', 'Section 439(2) CrPC'],
  inCustody: false, // Accused is on bail!
  bondStatus: 'Released on Bail',
  hasBailMisuseRisk: abuseRisk.detected,
  yearsPending: 3.5
};

const evalWithOverride = calculatePriorityScore(testCaseData);
assert(evalWithOverride.breakdown.custody === 35, `Custody urgency overridden to 35 pts despite being released on bail! Got: ${evalWithOverride.breakdown.custody}`);
assert(evalWithOverride.score >= 75, `Total priority score escalated to High/Urgent tier (${evalWithOverride.score}/100, ${evalWithOverride.tier})`);

// --------------------------------------------------------------------------
// TEST 3: PARTY & DOCKET METADATA NER
// --------------------------------------------------------------------------
console.log('\n[TEST GROUP 3: Party NER & Metadata Extraction]');

assert(cleanPartyString('Petitioner: Vikram Sharma @ Bhau') === 'Vikram Sharma @ Bhau', 'cleanPartyString strips Petitioner prefix');
assert(cleanPartyString('Respondents: State of Maharashtra & Ors.') === 'State of Maharashtra & Ors.', 'cleanPartyString strips Respondents prefix');
assert(cleanPartyString('Sunil Kumar Sharma ... Applicant / Accused') === 'Sunil Kumar Sharma', 'cleanPartyString strips trailing procedural suffix');
assert(isGenericRole('Respondents') === true, 'isGenericRole rejects "Respondents"');
assert(isGenericRole('Accused') === true, 'isGenericRole rejects "Accused"');
assert(isGenericRole('Vikram Sharma') === false, 'isGenericRole accepts valid name "Vikram Sharma"');

const testEvidence: ExtractedDocumentEvidence = {
  docId: 'doc-test-1',
  fileName: 'Remand_Docket_Petition.pdf',
  fileSize: '45 KB',
  uploadedAt: new Date().toISOString(),
  totalPages: 1,
  fullText: `HIGH COURT OF JUDICATURE AT BOMBAY
CRM-4902/2026
Initial Filing Date: 10 MARCH 2021
Petitioner / Appellant: Vikram Sharma @ Bhau
Respondent / Prosecution: State of Maharashtra
Section 302 IPC, Section 439 CrPC, POCSO Act
The accused has undergone continuous judicial custody for 3 years, 8 months, and 24 days without bail.
Current bond status: Remanded / No Bail Granted.
Article 21 Right to Life and Personal Liberty.`,
  pages: [{
    pageNumber: 1,
    text: `HIGH COURT OF JUDICATURE AT BOMBAY
CRM-4902/2026
Initial Filing Date: 10 MARCH 2021
Petitioner / Appellant: Vikram Sharma @ Bhau
Respondent / Prosecution: State of Maharashtra
Section 302 IPC, Section 439 CrPC, POCSO Act
The accused has undergone continuous judicial custody for 3 years, 8 months, and 24 days without bail.
Current bond status: Remanded / No Bail Granted.
Article 21 Right to Life and Personal Liberty.`,
    charCount: 300,
    isLikelyScanned: false
  }],
  isScannedDocument: false,
  ocrConfidence: 100
};

const extractedEntities = extractStructuredEntities(testEvidence, 'India');
assert(extractedEntities.defendantAccused.value === 'Vikram Sharma @ Bhau' || extractedEntities.plaintiffProsecution.value === 'Vikram Sharma @ Bhau', `Extracted Vikram Sharma accurately without generic role prefix: got Plaintiff=${extractedEntities.plaintiffProsecution.value}, Defendant=${extractedEntities.defendantAccused.value}`);
assert(extractedEntities.caseNumber.value === 'CRM-4902/2026', `Extracted case number CRM-4902/2026 accurately: got ${extractedEntities.caseNumber.value}`);

// --------------------------------------------------------------------------
// TEST 4: UNIVERSAL DOCKET PRIORITY CALCULATION
// --------------------------------------------------------------------------
console.log('\n[TEST GROUP 4: Universal Priority Scoring Breakdown]');

const mockStructured: any = {
  docId: 'doc-test-1',
  inCustody: true,
  custodyStatus: { value: 'Active Judicial Custody', sourceText: 'continuous judicial custody' },
  custodyDurationDays: { value: 1364, sourceText: '3 years, 8 months' },
  applicableStatutes: { value: ['Section 302 IPC', 'POCSO Act'], sourceText: 'Section 302 IPC' },
  pendingApplications: { value: ['Bail under Section 439 CrPC'], sourceText: 'Section 439 CrPC' },
  systemicPendencyYears: { value: 5.7, sourceText: '10 MARCH 2021 to 12 Nov 2026' },
  bailAbuseRisk: { detected: false }
};

const priorityScore = calculateDocumentPriority(mockStructured, testEvidence);
console.log('Priority breakdown:', priorityScore.breakdown);
assert(priorityScore.breakdown.libertyAndCustody === 45, `Liberty & custody awards max 45 pts (35 custody + 10 bail petition), got: ${priorityScore.breakdown.libertyAndCustody}`);
assert(priorityScore.breakdown.vulnerabilityAndHeinous === 25, `Vulnerability & Heinous awards 25 pts (POCSO / IPC 302), got: ${priorityScore.breakdown.vulnerabilityAndHeinous}`);
assert(priorityScore.breakdown.systemicBacklog === 20, `Severe backlog (> 5 yrs) awards max 20 pts, got: ${priorityScore.breakdown.systemicBacklog}`);
assert(priorityScore.score >= 90, `Cumulative score reaches Urgent Priority (>= 90 pts), got: ${priorityScore.score} (${priorityScore.tier})`);

// --------------------------------------------------------------------------
// TEST 5: CUSTODY STATE EXTRACTION & REMAND PRECEDENCE
// --------------------------------------------------------------------------
console.log('\n[TEST GROUP 5: Custody State Extraction & Remand Precedence]');

const remandDocketEvidence: ExtractedDocumentEvidence = {
  docId: 'doc-remand-test',
  fileName: 'Judicial_Remand_Docket.pdf',
  fileSize: '32 KB',
  uploadedAt: new Date().toISOString(),
  totalPages: 1,
  fullText: `HIGH COURT OF JUDICATURE AT BOMBAY
CRM-4902/2026
Petitioner: Vikram Sharma @ Bhau vs. State of Maharashtra
CUSTODY & BOND POSTURE:
The accused has undergone continuous judicial custody for 3 years, 8 months, and 24 days without bail.
Current bond status: Remanded / No Bail Granted.
Grounds: Article 21 personal liberty and prolonged undertrial detention.`,
  pages: [{
    pageNumber: 1,
    text: `HIGH COURT OF JUDICATURE AT BOMBAY
CRM-4902/2026
Petitioner: Vikram Sharma @ Bhau vs. State of Maharashtra
CUSTODY & BOND POSTURE:
The accused has undergone continuous judicial custody for 3 years, 8 months, and 24 days without bail.
Current bond status: Remanded / No Bail Granted.
Grounds: Article 21 personal liberty and prolonged undertrial detention.`,
    charCount: 280,
    isLikelyScanned: false
  }],
  isScannedDocument: false,
  ocrConfidence: 100
};

const custodyEvaluation = evaluateCustodyAndBail(remandDocketEvidence);
assert(custodyEvaluation.inCustody === true, 'Evaluates inCustody as TRUE for explicit remand docket');
assert(custodyEvaluation.custodyStatus.value === 'In Active Custody', `Status is In Active Custody, got: ${custodyEvaluation.custodyStatus.value}`);
assert(custodyEvaluation.bondStatus.value === 'No Bail Granted / Remanded', `Bond status is Remanded, got: ${custodyEvaluation.bondStatus.value}`);
assert((custodyEvaluation.custodyDurationDays.value || 0) >= 1350, `Compound duration correctly parsed to >= 1350 days, got: ${custodyEvaluation.custodyDurationDays.value}`);

// Test prayer for bail without release
const prayerEvidence: ExtractedDocumentEvidence = {
  docId: 'doc-prayer-test',
  fileName: 'Bail_Application.pdf',
  fileSize: '28 KB',
  uploadedAt: new Date().toISOString(),
  totalPages: 1,
  fullText: `BEFORE THE HIGH COURT OF JUDICATURE
APPLICATION UNDER SECTION 439 CrPC
Sunil Kumar Sharma ... Applicant
VERSUS
State of Maharashtra ... Respondent
1. The applicant is an undertrial prisoner lodged in Arthur Road Central Prison in judicial custody.
2. Prayer that the applicant be admitted to regular bail.`,
  pages: [{
    pageNumber: 1,
    text: `BEFORE THE HIGH COURT OF JUDICATURE
APPLICATION UNDER SECTION 439 CrPC
Sunil Kumar Sharma ... Applicant
VERSUS
State of Maharashtra ... Respondent
1. The applicant is an undertrial prisoner lodged in Arthur Road Central Prison in judicial custody.
2. Prayer that the applicant be admitted to regular bail.`,
    charCount: 250,
    isLikelyScanned: false
  }],
  isScannedDocument: false,
  ocrConfidence: 100
};

const prayerCustody = evaluateCustodyAndBail(prayerEvidence);
assert(prayerCustody.inCustody === true, 'Prayer for regular bail preserves inCustody = true (does NOT falsely grant bail)');
assert(prayerCustody.custodyStatus.value === 'In Active Custody', `Custody status preserved as In Active Custody, got: ${prayerCustody.custodyStatus.value}`);

console.log('\n================================================================');
console.log(`  SUMMARY: ${passCount} PASSED, ${failCount} FAILED`);
console.log('================================================================\n');

if (failCount > 0) {
  process.exit(1);
}

