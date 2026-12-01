# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
## Project Name: Justice Flow — AI-Powered Judicial Intelligence, OCR Ingestion & Deterministic Priority Triage System
**Document Version:** 2.5 (Enterprise Judicial Edition)  
**Status:** Approved for Implementation & Bench Deployment  
**Classification:** Official Judicial Standard Document  
**Date:** 29 November 2026  

---

## 1. INTRODUCTION

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the complete functional, algorithmic, behavioral, and non-functional requirements for **Justice Flow**, a judicial-grade enterprise platform designed for High Courts, District & Sessions Courts, and Appellate Registries. 

Justice Flow automates the ingestion of unstructured court filings (daily dockets, police FIRs, charge sheets, bail applications, civil plaints, and constitutional writ petitions), converts them through multi-layer OCR/NLP parsing pipelines into verified legal entities, and ranks them on a transparent, 100-point deterministic prioritization matrix. This eliminates manual registry backlog, prevents undertrial detention exceeding statutory limits under Section 436A CrPC, identifies bail abuse vectors, and generates legally compliant Daily Cause Lists.

### 1.2 Document Conventions
- **Mandatory Requirements:** Expressed using `SHALL` or `MUST`.
- **Recommended Guidelines:** Expressed using `SHOULD`.
- **Statutory Terms:** Cited under the Code of Criminal Procedure 1973 (CrPC) / Bharatiya Nagarik Suraksha Sanhita 2023 (BNSS), Indian Penal Code 1860 (IPC) / Bharatiya Nyaya Sanhita 2023 (BNS), Protection of Children from Sexual Offences Act 2012 (POCSO), and U.S. Federal Code (Title 18).
- **Mathematical Scoring Values:** Integer or fixed-precision floats evaluated on a strictly bounded scale $[0, 100]$.

### 1.3 Intended Audience
1. **Chief Justices & Division Bench Magistrates:** To review deterministic ranking factors, tie-breaker rationales, and constitutional liberty flags.
2. **Principal Judicial Registrars & Listing Clerks:** To operate automated docket ingestion, cause list sequencing, and manual fine-tuning overrides.
3. **Court Administrators & Legal Technologists:** For system maintenance, security auditing, and e-Courts interoperability.
4. **Litigants & Public Advocates:** For transparent explainability of case listing positions.

### 1.4 Product Scope & Judicial Mission
The justice delivery system globally faces systemic gridlock:
- Millions of pending cases across trial and appellate courts.
- Over 70% of prison inmates are undertrial prisoners detained for periods approaching or exceeding statutory limits.
- Vulnerable litigants (senior citizens, minors, POCSO victims) face procedural delays alongside routine commercial disputes.
- Wealthy or influential defendants exploit procedural loopholes by intimidating witnesses or offering financial inducements while on bail.

Justice Flow solves this through **Deterministic Algorithmic Triage**:
- **Zero Black Box AI:** Every score is calculated via transparent, explainable additive logic.
- **Constitutional Liberty Focus (Article 21):** Undertrial remand and bail cancellation petitions automatically escalate priority.
- **Universal Multi-Jurisdictional Compatibility:** Handles both Indian Jurisprudence and Common Law / US PACER docket schemas.

---

## 2. OVERALL SYSTEM DESCRIPTION

### 2.1 Product Perspective & Context
Justice Flow operates as a secure, standalone judicial registry layer with synchronization capabilities to external platforms:
- **e-Courts Case Information System (CIS 3.2+)**
- **Inter-operable Criminal Justice System (ICJS)**
- **U.S. PACER (Public Access to Court Electronic Records)**
- **Direct PDF/DOCX/HTML/ZIP Scanned Docket Uploads**

```mermaid
flowchart TD
    A["Raw Court Documents (PDF / DOCX / HTML / ZIP / Scanned)"] --> B["Document Ingestion & Text Layer Extraction"]
    B --> C["Server/Client PDF Parsing & HTML Purifier"]
    C --> D["Multi-Format Legal Classification Engine"]
    D --> E["Legal NER & Entity Extraction Engine"]
    D --> F["Custody & Bond Posture Engine"]
    D --> G["Bail Abuse & Fair Trial Tampering Engine"]
    D --> H["Systemic Backlog Date Calculator"]
    
    E --> I["Structured Docket Dossier"]
    F --> I
    G --> I
    H --> I
    
    I --> J["Deterministic 100-Point Scoring Engine"]
    J --> K["5-Stage Judicial Tie-Breaker Engine"]
    K --> L["Priority Cause List Queue & Est. Timings"]
    K --> M["High-Density Case Repository"]
    K --> N["Pendency & Turnaround Analytics"]
    K --> O["Official Bench Prioritization Report"]
    
    P["Bench Officer Fine-Tune Panel"] -.->|Real-Time Override| J
```

### 2.2 User Classes & Roles

| Role | Access Scope | Primary Actions |
| :--- | :--- | :--- |
| **Principal Judicial Registrar** | Administrative & Listing | Ingest dockets, fine-tune parameters, lock daily cause list, print official reports |
| **Presiding Bench Judge** | Bench Courtroom | View live ranked queue, review tie-breaker reasons, inspect OCR dossier, toggle case status |
| **Registry OCR Clerk** | Docket Ingest | Drag-drop daily courtroom dockets, upload scanned PDFs, verify OCR confidence |
| **Advocate / Pro Bono Litigant** | Read-Only Public | Verify listing position, review transparent scoring factors, inspect statutory basis |

### 2.3 Operating Environment & Technologies
- **Client Frontend:** React 18, TypeScript, TailwindCSS, Lucide-react, Recharts.
- **Build Engine & Dev Server:** Vite 8.3+, ES Modules.
- **Client Document Processing:** `pdfjs-dist` (PDF.js legacy worker), `jszip`.
- **Server Middleware Ingestion:** Node native `pdf-parse` & buffer streaming endpoint (`/api/parse-pdf`).
- **State Management:** Reactive React Context (`CaseContext`) with deterministic reducer and persistent LocalStorage syncing (`justiceflow_cases_v3`).

---

## 3. SPECIFIC FUNCTIONAL REQUIREMENTS

### 3.1 Module 1: Universal Document Ingestion & Text Processing
- **FR-OCR-001:** The system SHALL accept input files in `.pdf`, `.docx`, `.txt`, `.html`, `.htm`, and `.zip` formats with zero size restrictions up to 50MB.
- **FR-OCR-002:** When a `.zip` archive is uploaded (such as PACER docket packages), the system SHALL unpack the archive in memory, identify the primary court docket (`.pdf` or `.txt`), and isolate it for analysis.
- **FR-OCR-003:** The system SHALL attempt server-side stream extraction (`/api/parse-pdf`) first, gracefully falling back to browser-side PDF.js worker execution without crashing or displaying empty screens.
- **FR-OCR-004:** When processing HTML court petitions, the system SHALL strip markup tags, purify embedded scripts/styles, decode HTML entities (`&nbsp;`, `&amp;`), and preserve legal formatting.
- **FR-OCR-005:** The system SHALL compute an Optical Scan Confidence percentage ($0\% - 100\%$) and flag scanned image documents ($< 35$ characters/page average).

### 3.2 Module 2: Legal Entity Recognition (NER) & Metadata Extraction
- **FR-NER-001:** The system SHALL extract formal Case/Docket Numbers conforming to standard naming patterns (e.g., `CRM-4902/2026`, `1:17-cr-00232-EGS`, `Writ Petition No. 5120/2021`).
- **FR-NER-002:** The system SHALL execute `cleanPartyString()` to strip procedural prefixes (`Petitioner:`, `Respondents:`, `In the matter of:`) and trailing kinship suffixes (`... Applicant / Accused`).
- **FR-NER-003:** The system SHALL execute `isGenericRole()` to prevent generic procedural labels (`"Respondents"`, `"Accused"`, `"Plaintiff"`, `"/ Appellant"`) from contaminating party registry fields.
- **FR-NER-004:** In structured caption blocks, the system SHALL parse explicit `Petitioner / Appellant: [Name]` and `Respondent / Prosecution: [Name]` pairs and properly preserve adversarial roles without inverting State vs. Accused alignment.
- **FR-NER-005:** The system SHALL extract Presiding Judges, Assigned Courtrooms, and Police FIR registration numbers.

### 3.3 Module 3: Custody & Bond Posture Evaluation Engine
- **FR-CUST-001:** **Tier 0 Remand Precedence:** Explicit legal custody terms SHALL take absolute precedence over generic bail templates:
  - `"remanded to judicial custody"`, `"committed to judicial custody"`, `"judicial remand"`
  - `"remanded / no bail granted"`, `"no bail granted"`, `"bond status: remanded"`
  - `"undertrial prisoner"`, `"undertrial custody"`, `"continuous judicial custody"`
  - `"lodged in central prison / central jail / district jail"`
  - `"bail refused / rejected / denied / dismissed"`
- **FR-CUST-002:** **Negative Prefix Protection:** The parser SHALL inspect the 45-character prefix of any potential bail match. If preceded by negation (`no`, `without`, `refused`, `denied`, `rejected`) or prayer terms (`prayer for regular bail`, `seeking regular bail`, `application under section 439`), it SHALL NOT tag the defendant as released on bail.
- **FR-CUST-003:** **Compound Duration Extraction:** The system SHALL parse multi-unit custody durations (e.g., *"continuous judicial custody for 3 years, 8 months, and 24 days without bail"*) and calculate continuous elapsed days ($3 \times 365 + 8 \times 30 + 24 = 1,359 \text{ days}$).
- **FR-CUST-004:** **Conflict Resolution:** If both custody and release events are detected without explicit chronological timestamps, active judicial custody SHALL take precedence to ensure constitutional Article 21 review.

### 3.4 Module 4: Bail Abuse & Fair Trial Subversion Risk Engine
- **FR-ABUSE-001:** The system SHALL scan docket text for statutory markers of bail misuse and cancellation motions:
  - Section 439(2) CrPC / Section 437(5) CrPC cancellation petitions.
  - Revocation or recall of bail concession.
- **FR-ABUSE-002:** The system SHALL scan for factual indicators of fair trial tampering:
  - Witness intimidation, threats to victim/complainant, coercion, subornation of perjury.
  - Cash inducements, bribes offered/paid to turn witnesses hostile.
  - Absconding risk, bail jumps, non-bailable warrants issued post-release.
- **FR-ABUSE-003:** **Urgency Override Rule:** When a positive bail abuse or witness intimidation vector is detected in a serious or heinous matter, the system SHALL revoke the standard non-custodial discount ($0-10 \text{ PTS}$) and award **$+35 \text{ to } +45 \text{ PTS}$** under Liberty & Custody, escalating the case to High or Urgent Priority.
- **FR-ABUSE-004:** The system SHALL surface an explicit, high-visibility Fair Trial Integrity Warning Banner detailing the statute, risk category, and exact evidentiary quote.

### 3.5 Module 5: Deterministic 100-Point Dynamic Prioritization Engine
The cumulative score $S \in [10, 100]$ is computed as:

$$S = \min\left(100, \max\left(10, W_{\text{liberty}} + W_{\text{heinous}} + W_{\text{backlog}} + W_{\text{interim}}\right)\right)$$

#### 1. Liberty & Custody Pillar ($W_{\text{liberty}} \le 45 \text{ PTS}$)
- Accused in continuous judicial custody $> 180$ days: **$+35 \text{ PTS}$**
- Accused in short remand ($< 180$ days): **$+25 \text{ PTS}$**
- Bail Abuse / Fair Trial Subversion Override Active: **$+35 \text{ to } +45 \text{ PTS}$**
- Urgent Section 439 CrPC regular bail petition pending: **$+10 \text{ PTS}$**
- Released on Bail / Personal Recognizance (without abuse): **$0 \text{ PTS}$**

#### 2. Heinous Offence & Vulnerable Demographic Pillar ($W_{\text{heinous}} \le 25 \text{ PTS}$)
- Heinous crime (POCSO, Sec 302/376 IPC, Murder, NDPS commercial quantity): **$+25 \text{ PTS}$**
- Vulnerable demographic (Minor child, senior citizen pensioner, PwD): **$+20 \text{ PTS}$**
- Irreversible constitutional harm / Demolition stay petition: **$+20 \text{ PTS}$**
- Substantive contested felony/cognizable claim: **$+15 \text{ PTS}$**
- Routine civil / commercial claim: **$+5 \text{ PTS}$**

#### 3. Systemic Backlog & Pendency Delay Pillar ($W_{\text{backlog}} \le 20 \text{ PTS}$)
Evaluated strictly against the active court date baseline (`12 November 2026`):
- Critical backlog ($\ge 5.0 \text{ years}$ delay): **$+20 \text{ PTS}$**
- Major backlog ($3.0 - 4.9 \text{ years}$ delay): **$+15 \text{ PTS}$**
- Moderate backlog ($1.0 - 2.9 \text{ years}$ delay): **$+10 \text{ PTS}$**
- Fresh filing ($< 1.0 \text{ year}$ delay): **$+5 \text{ PTS}$**

#### 4. Interim Relief & Statutory Directives Pillar ($W_{\text{interim}} \le 10 \text{ PTS}$)
- Higher Court (Supreme Court / High Court) fast-track expedited disposal directive: **$+10 \text{ PTS}$**
- Explicit application for status quo, interim injunction, or protective stay: **$+10 \text{ PTS}$**

#### Priority Tiers:
- **🚨 Urgent Priority:** Score $\ge 90 \text{ PTS}$ (Immediate day-one listing)
- **🔴 High Priority:** Score $75 - 89 \text{ PTS}$ (Fast-track cause list)
- **🟡 Medium Priority:** Score $45 - 74 \text{ PTS}$ (Standard rolling listing)
- **🟢 Normal Priority:** Score $< 45 \text{ PTS}$ (Routine listing)

### 3.6 Module 6: Deterministic 5-Stage Judicial Tie-Breaker Protocol
When two cases share identical priority scores (e.g., both 90 PTS), the system SHALL break ties deterministically:
1. **Article 21 Liberty & Fair Trial Integrity:** Accused inside prison or matter with active bail misuse/intimidation ranks above non-custodial matters.
2. **Systemic Delay:** Longer chronological backlog ($Y_A > Y_B$) heard first (*"Justice delayed is justice denied"*).
3. **Vulnerable Litigant Protection:** Matters involving minor children or elderly pensioners take precedence.
4. **Statutory Expedited Directives:** Matters with appellate stay orders take precedence.
5. **Registry Chronology:** Earliest registration date and lower docket sequence number breaks final ties.

### 3.7 Module 7: Interactive Fine-Tuning & Reactive Recalculation
- **FR-TUNE-001:** Both the Docket Ingest view and Case Detail view SHALL provide interactive fine-tuning controls:
  - ☑️ `In Judicial Remand (+35 PTS)`
  - ☑️ `Bail Petition Pending (+10 PTS)`
  - ☑️ `Vulnerable Individual / Child / Senior (+20 PTS)`
  - ☑️ `Higher Court Stay (+10 PTS)`
  - ☑️ `Bail Abuse & Subversion Override (+35 PTS)`
  - 🎚️ `Systemic Backlog Slider (0 - 10 Years)`
- **FR-TUNE-002:** The system SHALL bind these inputs to the core scoring reducer, recalculating cumulative score, priority tier, and explainability breakdown **instantly without requiring a page reload**.
- **FR-TUNE-003:** All fine-tuned modifications SHALL persist directly to `CaseContext` and `localStorage`, ensuring consistency across the Case Repository, Queue View, Analytics, and Official Reports.

### 3.8 Module 8: Priority Cause List & Daily Listing Queue
- **FR-QUEUE-001:** The system SHALL sequence daily cause lists strictly by priority tier, score, and tie-breaker order.
- **FR-QUEUE-002:** The system SHALL compute estimated hearing start times starting from court commencement (10:30 AM IST) in 20-minute judicial intervals.
- **FR-QUEUE-003:** The list SHALL support multi-benchroom filtering (`All Courtrooms`, `Courtroom 01`, `Fast Track Criminal Court`, `Special POCSO Bench`, `Commercial Division`).

### 3.9 Module 9: Court Analytics & Pendency Insights
- **FR-ANL-001:** The system SHALL dynamically compute Average Pendency by Case Category (Criminal, Family, Civil, Land Acquisition).
- **FR-ANL-002:** The system SHALL compute 6-month turnaround trendlines and Section 436A CrPC undertrial monitoring audits.
- **FR-ANL-003:** The system SHALL render a Judicial Reform Compliance Radar evaluating Remand Audits, POCSO Mandates, Senior Priority, and Disposal Velocity.

### 3.10 Module 10: Official Bench Prioritization Report
- **FR-REP-001:** The system SHALL generate an official, cryptographically referenced bench assessment report (`HC/JF-PRIORITY/2026-Q4-8841`).
- **FR-REP-002:** The report SHALL include an itemized cause list table with case numbers, titles, statutes, scores, tiers, primary factors, and official registrar certification signatures.

---

## 4. NON-FUNCTIONAL REQUIREMENTS (NFRs)

### 4.1 Performance & Latency
- **NFR-PERF-001:** OCR text layer extraction and entity recognition for a 10-page court filing SHALL complete in $\le 1.8 \text{ seconds}$.
- **NFR-PERF-002:** Dynamic priority scoring and tie-breaker recalculation across a repository of 1,000 active cases SHALL execute in $\le 25 \text{ milliseconds}$.
- **NFR-PERF-003:** Fine-tuning checkbox toggling SHALL reflect visually in the UI within 1 frame ($\le 16 \text{ milliseconds}$).

### 4.2 Security, Isolation & Air-Gap Compliance
- **NFR-SEC-001:** **Strict Document Isolation:** The analysis pipeline SHALL process every docket in an isolated sandbox with zero cross-contamination of party names or factual evidence between uploads.
- **NFR-SEC-002:** **Air-Gap Compatibility:** The entire parsing, OCR, and priority triage logic SHALL operate 100% locally on the host machine without requiring external third-party API calls or telemetry.
- **NFR-SEC-003:** All registry mutations SHALL be cryptographically logged to the case's immutable `auditHistory` with timestamp and user badge number.

### 4.3 Legal Explainability & Transparency
- **NFR-EXP-001:** The platform SHALL NEVER assign an arbitrary or unexplained score. Every point awarded MUST link to a verified statutory section, custody duration, or evidentiary source quote.

---

## 5. DATA DICTIONARY & CORE SCHEMAS

### 5.1 CaseData Interface
```typescript
interface CaseData {
  id: string;
  caseNo: string;
  title: string;
  caseType: 'Criminal' | 'Family' | 'Civil' | 'Land Acquisition';
  statutesDetected: string[];
  inCustody: boolean;
  hasBailPending: boolean;
  isVulnerableGroup: boolean;
  yearsPending: number;
  hasHigherCourtStay: boolean;
  hasBailMisuseRisk?: boolean;
  bailMisuseDetails?: string;
  status: 'Pending' | 'Processed' | 'Under Review' | 'Resolved';
  filingDate: string;
  petitioner?: string;
  respondent?: string;
  courtroom?: string;
  judgeName?: string;
  nextHearingDate?: string;
  description?: string;
  attachedDocuments?: {
    name: string;
    size: string;
    type: string;
    uploadedAt: string;
  }[];
  auditHistory?: {
    id: string;
    timestamp: string;
    action: string;
    user: string;
    notes?: string;
  }[];
}
```

### 5.2 BailAbuseRisk Interface
```typescript
interface BailAbuseRisk {
  detected: boolean;
  cancellationPetition: boolean;
  witnessIntimidation: boolean;
  financialInducement: boolean;
  bailConditionBreach: boolean;
  severityLevel: 'Critical' | 'High' | 'Moderate' | 'None';
  matchedKeywords: string[];
  sourceEvidence: string | null;
  statuteSection?: string;
}
```

---

## 6. VERIFICATION & VALIDATION TEST SUITE

The system requirements are validated against an automated test suite (`scripts/verify_engines.ts`):
- **Test Group 1 (Backlog):** Initial filing date parsing and elapsed delta against `12 Nov 2026` court date $\rightarrow$ **PASS (3/3)**.
- **Test Group 2 (Bail Abuse):** Section 439(2) cancellation, witness intimidation, and $+35 \text{ PTS}$ override on non-custodial posture $\rightarrow$ **PASS (7/7)**.
- **Test Group 3 (Party NER):** Party cleaning, generic role elimination, adversarial alignment $\rightarrow$ **PASS (8/8)**.
- **Test Group 4 (Scoring):** Universal 100-point breakdown across all 4 pillars $\rightarrow$ **PASS (4/4)**.
- **Test Group 5 (Custody Extraction):** Tier 0 Remand Precedence, compound duration parsing ($1,359 \text{ days}$), and prayer protection $\rightarrow$ **PASS (6/6)**.
- **Overall Suite Status:** **28 / 28 Automated Tests Passing (100% Reliability)**.
