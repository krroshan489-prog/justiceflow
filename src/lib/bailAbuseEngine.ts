import { BailAbuseRisk, PageContent } from './documentTypes';

/**
 * Bail Abuse & Fair Trial Subversion Detection Engine
 * Scans docket text for evidence of witness intimidation, cash inducements,
 * corruption, bail jump, or cancellation of bail petitions under Section 439(2) CrPC.
 *
 * Provides a factual basis to OVERRIDE non-custodial discounts for corrupt or wealthy
 * defendants who compromise fair trial integrity while released on bail.
 */

// 1. Cancellation of Bail Statutory & Motion Markers
const CANCELLATION_PATTERNS = [
  /\bsec(?:tion)?\.?\s*439\s*\(\s*2\s*\)\s*(?:of\s+the\s+)?(?:cr\.?p\.?c\.?|code\s+of\s+criminal\s+procedure)\b/i,
  /\b439\s*\(\s*2\s*\)\s*crpc\b/i,
  /\bsec(?:tion)?\.?\s*437\s*\(\s*5\s*\)\s*(?:of\s+the\s+)?(?:cr\.?p\.?c\.?|code\s+of\s+criminal\s+procedure)\b/i,
  /\b(?:cancellation\s+of\s+bail|cancel\s+(?:the\s+)?bail|revocation\s+of\s+bail|revoke\s+bail|recall\s+of\s+bail\s+order)\b/i,
  /\bapplication\s+for\s+cancellation\s+of\s+bail\b/i,
  /\bpetition\s+seeking\s+cancellation\s+of\s+bail\b/i
];

// 2. Witness Intimidation & Evidence Tampering Patterns
const WITNESS_INTIMIDATION_PATTERNS = [
  /\bwitness\s+intimidation\b/i,
  /\bintimidat(?:ing|ed|ion\s+of)\s+(?:the\s+)?(?:prosecution\s+)?witness(?:es)?\b/i,
  /\btamper(?:ing|ed)?\s+with\s+(?:the\s+)?(?:prosecution\s+)?(?:witness(?:es)?|evidence|material\s+witness)\b/i,
  /\bthreat(?:en|ening|ened|s)?\s+(?:to|against)?\s*(?:the\s+)?(?:witness(?:es)?|victim|complainant|prosecutrix|informant|family)\b/i,
  /\bcoerc(?:ing|ion\s+of)\s+(?:the\s+)?witness(?:es)?\b/i,
  /\bsuborn(?:ing|ation\s+of)?\s+(?:perjury|witness(?:es)?)\b/i,
  /\bhostile\s+witness\s+induced\b/i,
  /\binfluencing\s+(?:the\s+)?(?:prosecution\s+)?witness(?:es)?\b/i,
  /\bphysical\s+assault\s+on\s+complainant\s+post\s+bail\b/i
];

// 3. Financial Inducements, Bribery & Corrupt Subversion Patterns
const FINANCIAL_INDUCEMENT_PATTERNS = [
  /\bcash\s+inducement(?:s)?\b/i,
  /\bfinancial\s+inducement(?:s)?\b/i,
  /\bbrib(?:ing|ery|e\s+offered|e\s+paid)\s+(?:to\s+)?(?:witness(?:es)?|police|investigating\s+officer|victim)\b/i,
  /\bmoney\s+offered\s+to\s+(?:compromise|withdraw\s+complaint|turn\s+hostile)\b/i,
  /\bcorrupt\s+(?:inducement|settlement|practice)\b/i,
  /\bextortion\s+of\s+(?:victim|complainant)\b/i
];

// 4. Bail Jump, Absconding & Condition Breach Patterns
const BREACH_PATTERNS = [
  /\b(?:bail\s+misuse|misuse\s+of\s+liberty|abusing\s+(?:the\s+)?(?:concession|liberty)\s+of\s+bail)\b/i,
  /\b(?:jumped\s+bail|bail\s+jump|flight\s+risk|absconding\s+risk|absconded\s+after\s+bail)\b/i,
  /\b(?:breach|violation)\s+of\s+(?:bail\s+conditions?|surety\s+bond|terms\s+of\s+bail)\b/i,
  /\bnon[- ]bailable\s+warrant\s+issued\s+due\s+to\s+absence\b/i,
  /\bfailure\s+to\s+appear\s+before\s+(?:court|police\s+station)\b/i
];

/**
 * Scans document text for positive bail abuse / fair trial subversion vectors.
 */
export function detectBailAbuseRisk(
  fullText: string,
  pages?: PageContent[]
): BailAbuseRisk {
  const matchedKeywords: string[] = [];
  let sourceEvidence: string | null = null;
  let statuteSection: string | undefined = undefined;

  let cancellationPetition = false;
  let witnessIntimidation = false;
  let financialInducement = false;
  let bailConditionBreach = false;

  // 1. Check Cancellation Petitions (e.g. Sec 439(2) CrPC)
  for (const regex of CANCELLATION_PATTERNS) {
    const match = fullText.match(regex);
    if (match) {
      cancellationPetition = true;
      matchedKeywords.push(match[0].trim());
      if (/439\s*\(\s*2\s*\)/i.test(match[0])) {
        statuteSection = 'Section 439(2) CrPC';
      } else if (/437\s*\(\s*5\s*\)/i.test(match[0])) {
        statuteSection = 'Section 437(5) CrPC';
      }
      if (!sourceEvidence) {
        const idx = match.index || 0;
        sourceEvidence = `"...${fullText.substring(Math.max(0, idx - 20), Math.min(fullText.length, idx + match[0].length + 40)).replace(/\s+/g, ' ').trim()}..."`;
      }
    }
  }

  // 2. Check Witness Intimidation & Evidence Tampering
  for (const regex of WITNESS_INTIMIDATION_PATTERNS) {
    const match = fullText.match(regex);
    if (match) {
      witnessIntimidation = true;
      matchedKeywords.push(match[0].trim());
      if (!sourceEvidence) {
        const idx = match.index || 0;
        sourceEvidence = `"...${fullText.substring(Math.max(0, idx - 20), Math.min(fullText.length, idx + match[0].length + 40)).replace(/\s+/g, ' ').trim()}..."`;
      }
    }
  }

  // 3. Check Financial Inducements & Bribery
  for (const regex of FINANCIAL_INDUCEMENT_PATTERNS) {
    const match = fullText.match(regex);
    if (match) {
      financialInducement = true;
      matchedKeywords.push(match[0].trim());
      if (!sourceEvidence) {
        const idx = match.index || 0;
        sourceEvidence = `"...${fullText.substring(Math.max(0, idx - 20), Math.min(fullText.length, idx + match[0].length + 40)).replace(/\s+/g, ' ').trim()}..."`;
      }
    }
  }

  // 4. Check Bail Jump & Condition Breach
  for (const regex of BREACH_PATTERNS) {
    const match = fullText.match(regex);
    if (match) {
      bailConditionBreach = true;
      matchedKeywords.push(match[0].trim());
      if (!sourceEvidence) {
        const idx = match.index || 0;
        sourceEvidence = `"...${fullText.substring(Math.max(0, idx - 20), Math.min(fullText.length, idx + match[0].length + 40)).replace(/\s+/g, ' ').trim()}..."`;
      }
    }
  }

  const detected = cancellationPetition || witnessIntimidation || financialInducement || bailConditionBreach;

  // Severity Level
  let severityLevel: BailAbuseRisk['severityLevel'] = 'None';
  if (cancellationPetition || (witnessIntimidation && (financialInducement || bailConditionBreach))) {
    severityLevel = 'Critical';
  } else if (witnessIntimidation || financialInducement) {
    severityLevel = 'High';
  } else if (bailConditionBreach) {
    severityLevel = 'Moderate';
  }

  return {
    detected,
    cancellationPetition,
    witnessIntimidation,
    financialInducement,
    bailConditionBreach,
    severityLevel,
    matchedKeywords: Array.from(new Set(matchedKeywords)),
    sourceEvidence,
    statuteSection
  };
}

