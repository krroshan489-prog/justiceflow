export interface CaseData {
  id: string;
  caseNo: string;
  title: string;
  caseType: 'Criminal' | 'Family' | 'Civil' | 'Land Acquisition';
  statutesDetected: string[]; // e.g., ["Sec 302 IPC", "POCSO Act", "Sec 185 MV Act"]
  inCustody: boolean; // Accused in active undertrial remand
  hasBailPending: boolean; // Liberty/bail application pending
  isVulnerableGroup: boolean; // Senior Citizen, Minor, PwD, Single Parent
  yearsPending: number; // Case pendency age
  hasHigherCourtStay: boolean; // High Court / Supreme Court fast-track stay
  status: 'Pending' | 'Processed' | 'Under Review' | 'Resolved';
  filingDate: string;
  // Extended judicial & jurisdiction intelligence
  jurisdiction?: {
    country: string; // e.g. "United States" | "India"
    stateOrJurisdiction: string; // e.g. "District of Columbia", "Maharashtra"
    courtName: string; // e.g. "U.S. District Court, District of Columbia"
    courtType: string; // e.g. "U.S. Federal District Court" | "Principal District & Sessions Court"
    legalSystem: string; // e.g. "US Federal Criminal Code (Title 18)" | "Indian Criminal Jurisprudence"
  };
  defendantName?: string;
  plaintiffProsecution?: string;
  offenseDescription?: string;
  offenseClassification?: string; // e.g. "Felony", "Misdemeanor", "Cognizable Offense"
  pleaStatus?: string; // e.g. "Guilty", "Not Guilty"
  bondStatus?: string; // e.g. "Personal Recognizance Bond"
  custodyDetail?: string; // e.g. "Defendant Released on Personal Recognizance (Not in Active Custody)"
  hasBailMisuseRisk?: boolean; // Bail abuse, witness intimidation or Sec 439(2) cancellation active
  bailMisuseDetails?: string; // Evidence snippet of bail misuse
  importantDate?: string; // e.g. "1 December 2017 (Arraignment / Plea Agreement Hearing)"
  latestDocketDate?: string; // e.g. "16 February 2018"
  currentCaseStatus?: string; // e.g. "Plea of Guilty; Presentence Investigation Deferred; Assigned to Judge Emmet G. Sullivan"
  // Extended judicial fields for high realism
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

export interface PriorityEvaluation {
  score: number;
  tier: 'Urgent' | 'High' | 'Medium' | 'Normal';
  factors: string[];
  breakdown: {
    custody: number;
    severity: number;
    vulnerability: number;
    pendency: number;
    statutory: number;
  };
}

export function calculatePriorityScore(c: Partial<CaseData>): PriorityEvaluation {
  let custody = 0, severity = 0, vulnerability = 0, pendency = 0, statutory = 0;
  const factors: string[] = [];

  // 1. Custody & Liberty (Max 35 pts) + Bail Abuse Override
  if (c.hasBailMisuseRisk) {
    custody += 35;
    factors.push("Bail Abuse & Subversion Override (+35 pts): Fair-trial tampering / Sec 439(2) cancellation active");
  } else if (c.inCustody) { 
    custody += 25; 
    factors.push("Accused in active judicial custody (Undertrial)"); 
  } else if (c.bondStatus && /Personal\s+Recognizance|Own\s+Recognizance|Released/i.test(c.bondStatus)) {
    factors.push(`Defendant released on ${c.bondStatus} (Non-custodial liberty granted)`);
  }
  if (c.hasBailPending && !c.hasBailMisuseRisk) { 
    custody += 10; 
    factors.push("Urgent bail / liberty petition pending"); 
  }

  // 2. Offense Severity & Category (Max 25 pts)
  if (c.caseType === 'Criminal') {
    const isHeinous = c.statutesDetected?.some(s => /302|POCSO|Rape|307|Kidnapping|Capital/i.test(s));
    severity += isHeinous ? 25 : 18;
    const offenseLabel = c.offenseDescription 
      ? `Criminal prosecution (${c.offenseClassification || 'Felony'}: ${c.offenseDescription})`
      : (isHeinous ? "Heinous criminal offense / POCSO" : "Criminal prosecution matter");
    factors.push(offenseLabel);
  } else if (c.caseType === 'Family') {
    severity += 18;
    factors.push("Sensitive family or child custody crisis");
  } else {
    severity += 10;
    factors.push("Civil / Land acquisition proceeding");
  }

  // 3. Vulnerable Demographics (Max 20 pts)
  if (c.isVulnerableGroup) {
    vulnerability += 15;
    factors.push("Involves vulnerable individual (Minor / Senior Citizen / Legal Aid)");
  }

  // 4. Case Pendency / Systemic Delay (Max 20 pts)
  const yrs = c.yearsPending || 0;
  if (yrs >= 5) { 
    pendency += 20; 
    factors.push(`Severe pendency: Delay exceeds 5 years (${yrs} yrs)`); 
  } else if (yrs >= 3) { 
    pendency += 15; 
    factors.push(`High pendency: Delayed by ${yrs} years`); 
  } else if (yrs >= 1) { 
    pendency += 10; 
    factors.push(`Moderate pendency: ${yrs} year(s) active`); 
  } else { 
    pendency += 5; 
    factors.push("Fresh filing (< 1 year)"); 
  }

  // 5. Statutory Directives (Max 10 pts)
  if (c.hasHigherCourtStay) {
    statutory += 10;
    factors.push("Higher Court expedited disposal order active");
  }

  const score = Math.min(100, custody + severity + vulnerability + pendency + statutory);
  let tier: 'Urgent' | 'High' | 'Medium' | 'Normal' = 'Normal';
  if (score >= 90) tier = 'Urgent';
  else if (score >= 75) tier = 'High';
  else if (score >= 45) tier = 'Medium';

  return { 
    score, 
    tier, 
    factors, 
    breakdown: { custody, severity, vulnerability, pendency, statutory } 
  };
}

/**
 * DETERMINISTIC 5-STAGE JUDICIAL TIE-BREAKER PROTOCOL
 * When two cases have identical priority scores (e.g. both 85 or both 90),
 * this function resolves which case receives Rank #1 using constitutional principles.
 */
export function resolveTieBreaker(
  a: CaseData,
  b: CaseData,
  evalA?: PriorityEvaluation,
  evalB?: PriorityEvaluation
): { comparison: number; reason?: string } {
  const eA = evalA || calculatePriorityScore(a);
  const eB = evalB || calculatePriorityScore(b);

  // 1. Primary rule: Priority score
  if (eA.score !== eB.score) {
    return { comparison: eB.score - eA.score };
  }

  // TIE OCCURRED (Both have the exact same score)
  
  // TIE-BREAKER 1: Constitutional Liberty (Article 21) & Fair Trial Integrity
  // An accused currently in custody or abusing bail/intimidating witnesses takes precedence
  const aUrgency = a.inCustody || a.hasBailMisuseRisk;
  const bUrgency = b.inCustody || b.hasBailMisuseRisk;
  if (aUrgency !== bUrgency) {
    const winnerIsA = !!aUrgency;
    return {
      comparison: winnerIsA ? -1 : 1,
      reason: a.hasBailMisuseRisk || b.hasBailMisuseRisk
        ? "Fair Trial Integrity: Section 439(2) Bail misuse / witness intimidation alert"
        : "Constitutional Liberty: Accused in active undertrial incarceration"
    };
  }

  // TIE-BREAKER 2: Systemic Backlog / Pendency Age
  // "Justice delayed is justice denied": The older stalled case is heard first
  const yrsA = a.yearsPending || 0;
  const yrsB = b.yearsPending || 0;
  if (Math.abs(yrsA - yrsB) >= 0.1) {
    const winnerIsA = yrsA > yrsB;
    return {
      comparison: winnerIsA ? -1 : 1,
      reason: `Systemic Delay: Longer backlog (${Math.max(yrsA, yrsB)} yrs vs ${Math.min(yrsA, yrsB)} yrs)`
    };
  }

  // TIE-BREAKER 3: Vulnerable Demographics (POCSO / Child / Octogenarian Senior Citizen)
  if (a.isVulnerableGroup !== b.isVulnerableGroup) {
    const winnerIsA = a.isVulnerableGroup;
    return {
      comparison: winnerIsA ? -1 : 1,
      reason: "Vulnerable Protection: Case involves minor child or elderly senior citizen"
    };
  }

  // TIE-BREAKER 4: Higher Court Stay / Fast-Track Directives
  if (a.hasHigherCourtStay !== b.hasHigherCourtStay) {
    const winnerIsA = a.hasHigherCourtStay;
    return {
      comparison: winnerIsA ? -1 : 1,
      reason: "Superior Court Mandate: Higher Court expedited disposal directive active"
    };
  }

  // TIE-BREAKER 5: First-in-Time, First-in-Right (Prior tempore, potior jure)
  // Whoever was stamped in by the registry clerk earlier is heard first
  const dateA = new Date(a.filingDate || '2099-01-01').getTime();
  const dateB = new Date(b.filingDate || '2099-01-01').getTime();
  if (dateA !== dateB) {
    const winnerIsA = dateA < dateB;
    return {
      comparison: winnerIsA ? -1 : 1,
      reason: `Chronological Registry: Filed earlier on ${winnerIsA ? a.filingDate : b.filingDate}`
    };
  }

  // TIE-BREAKER 6: Official Case Docket Registry Number
  return {
    comparison: a.caseNo.localeCompare(b.caseNo),
    reason: `Docket Number Sequence (${a.caseNo} vs ${b.caseNo})`
  };
}
