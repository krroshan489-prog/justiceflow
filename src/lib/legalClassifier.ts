import { DocumentClassification, ExtractedDocumentEvidence, LegalDocumentSchema } from './documentTypes';

/**
 * Universal Multi-Format Legal Classifier
 * Classifies any court document into one of 4 strict legal schemas before entity parsing:
 * 1. Multi-Defendant Cause List / Arraignment Docket
 * 2. Criminal Petition / Chargesheet / FIR
 * 3. Civil & Constitutional Writ Petition
 * 4. Commercial & Property / Family Dispute
 */
export function classifyLegalDocument(evidence: ExtractedDocumentEvidence): DocumentClassification {
  const fullText = evidence.fullText;
  const lower = fullText.toLowerCase();

  // Pattern Groups & Score Accumulators
  const schemaScores = {
    'Multi-Defendant Cause List / Arraignment Docket': 0,
    'Criminal Petition / Chargesheet / FIR': 0,
    'Civil & Constitutional Writ Petition': 0,
    'Commercial & Property / Family Dispute': 0
  };

  const matchedKeywords: Record<LegalDocumentSchema, string[]> = {
    'Multi-Defendant Cause List / Arraignment Docket': [],
    'Criminal Petition / Chargesheet / FIR': [],
    'Civil & Constitutional Writ Petition': [],
    'Commercial & Property / Family Dispute': []
  };

  // 1. Check Multi-Defendant Cause List / Arraignment Docket Markers
  const causeListRegexes: [RegExp, string, number][] = [
    [/\barraignment\b/i, 'Arraignment Session', 35],
    [/\bcause\s+list\b/i, 'Court Cause List', 40],
    [/\bdaily\s+(?:board|calendar|roster)\b/i, 'Daily Court Board', 35],
    [/\bdivision\s+[i|v|x]+\b|\bdiv\.?\s*[i|v|x]+\b/i, 'Courtroom Division Schedule', 25],
    [/\bthrough\s+march|\bmarch\s+\d{1,2},\s*\d{4}\s+through\b/i, 'Date-Range Docket Session', 20],
    [/\b(?:pvh|ard:|trs:|status\s+\d{1,2}:\d{2}|trial\s+\d{1,2}:\d{2})\b/i, 'Arraignment Status Codes', 30]
  ];

  // Count repetitive docket case patterns (e.g. "18 CR 1033", "18 CR 861")
  const crCaseMatches = fullText.match(/\b\d{2}\s*CR\s*\d{2,5}\b/gi);
  if (crCaseMatches && crCaseMatches.length >= 3) {
    schemaScores['Multi-Defendant Cause List / Arraignment Docket'] += 45;
    matchedKeywords['Multi-Defendant Cause List / Arraignment Docket'].push(
      `Multiple Tabular Docket Entries (${crCaseMatches.length} cases detected)`
    );
  }

  for (const [re, label, weight] of causeListRegexes) {
    if (re.test(fullText)) {
      schemaScores['Multi-Defendant Cause List / Arraignment Docket'] += weight;
      matchedKeywords['Multi-Defendant Cause List / Arraignment Docket'].push(label);
    }
  }

  // 2. Check Criminal Petition / Chargesheet / FIR Markers
  const criminalRegexes: [RegExp, string, number][] = [
    [/\b(?:section\s+439|sec\s*439|regular\s+bail|bail\s+petition|bail\s+application)\b/i, 'Section 439 CrPC Bail Petition', 45],
    [/\b(?:section\s+167|remand\s+application|remanded\s+to\s+judicial\s+custody|jail\s+remand)\b/i, 'Remand Application / Order', 40],
    [/\b(?:chargesheet|final\s+report\s+under\s+section\s+173|police\s+report)\b/i, 'Police Chargesheet (Sec 173)', 40],
    [/\b(?:fir\s*(?:no\.?|number)|crime\s*no\.?|police\s+station)\b/i, 'Police FIR Registration', 30],
    [/\b(?:ipc|indian\s+penal\s+code|bns\b|bharatiya\s+nyaya\s+sanhita|pocso|ndps|arms\s+act)\b/i, 'Penal Code Statutes (IPC/BNS/POCSO)', 35],
    [/\b(?:criminal\s+docket\s+for\s+case\s*#?:|grand\s+jury\s+indictment|18\s*u\.?s\.?c\.)\b/i, 'Federal PACER Criminal Docket', 40]
  ];

  for (const [re, label, weight] of criminalRegexes) {
    if (re.test(fullText)) {
      schemaScores['Criminal Petition / Chargesheet / FIR'] += weight;
      matchedKeywords['Criminal Petition / Chargesheet / FIR'].push(label);
    }
  }

  // 3. Check Civil & Constitutional Writ Petition Markers
  const writRegexes: [RegExp, string, number][] = [
    [/\b(?:article\s+226|art\.?\s*226|writ\s+petition|w\.?p\.?\s*\(c\)|w\.?p\.?\s*\(crl\))\b/i, 'Article 226 High Court Writ', 50],
    [/\b(?:article\s+32|art\.?\s*32|supreme\s+court\s+writ)\b/i, 'Article 32 Supreme Court Writ', 50],
    [/\b(?:demolition\s+stay|stay\s+of\s+demolition|unauthorized\s+construction)\b/i, 'Demolition Stay / Urgent Relief', 45],
    [/\b(?:interim\s+stay|stay\s+order|status\s+quo|temporary\s+injunction|order\s+39\s+rules?\s*1\s*(?:and|&)\s*2)\b/i, 'Stay / Injunction Order (Order 39)', 40],
    [/\b(?:mandamus|certiorari|prohibition|quo\s+warranto|habeas\s+corpus)\b/i, 'Prerogative Constitutional Writ', 40],
    [/\b(?:public\s+interest\s+litigation|p\.?i\.?l\.?)\b/i, 'Public Interest Litigation (PIL)', 35]
  ];

  for (const [re, label, weight] of writRegexes) {
    if (re.test(fullText)) {
      schemaScores['Civil & Constitutional Writ Petition'] += weight;
      matchedKeywords['Civil & Constitutional Writ Petition'].push(label);
    }
  }

  // 4. Check Commercial & Property / Family Dispute Markers
  const commercialRegexes: [RegExp, string, number][] = [
    [/\b(?:land\s+acquisition|compensation\s+under\s+section\s+24|right\s+to\s+fair\s+compensation)\b/i, 'Land Acquisition & Fair Compensation', 50],
    [/\b(?:arbitration\s+and\s+conciliation\s+act|section\s+34\s+arbitration|arbitral\s+award)\b/i, 'Arbitration Appeal / Award', 45],
    [/\b(?:rent\s+control|eviction\s+petition|landlord\s+and\s+tenant|mesne\s+profits)\b/i, 'Rent Control & Tenancy Dispute', 40],
    [/\b(?:probate\s+of\s+will|letters\s+of\s+administration|succession\s+certificate)\b/i, 'Probate & Estate Administration', 40],
    [/\b(?:divorce\s+petition|hindu\s+marriage\s+act|custody\s+of\s+minor|matrimonial\s+dispute|alimony|maintenance)\b/i, 'Family & Matrimonial Dispute', 45],
    [/\b(?:summary\s+suit|order\s+37\s+cpc|sarfaesi\s+act|insolvency|nclt|ibc\s+2016)\b/i, 'Commercial & Debt Recovery Suit', 40]
  ];

  for (const [re, label, weight] of commercialRegexes) {
    if (re.test(fullText)) {
      schemaScores['Commercial & Property / Family Dispute'] += weight;
      matchedKeywords['Commercial & Property / Family Dispute'].push(label);
    }
  }

  // Determine Dominant Schema by Weight
  let dominantSchema: LegalDocumentSchema = 'Criminal Petition / Chargesheet / FIR';
  let maxScore = -1;

  for (const [schema, score] of Object.entries(schemaScores) as [LegalDocumentSchema, number][]) {
    if (score > maxScore) {
      maxScore = score;
      dominantSchema = schema;
    }
  }

  // If score is negligible, default according to document shape
  if (maxScore < 20) {
    if (crCaseMatches && crCaseMatches.length >= 2) {
      dominantSchema = 'Multi-Defendant Cause List / Arraignment Docket';
      maxScore = 30;
      matchedKeywords[dominantSchema].push('Multi-case docket number sequence');
    } else if (/writ|petition\s+under\s+article/i.test(lower)) {
      dominantSchema = 'Civil & Constitutional Writ Petition';
      maxScore = 30;
      matchedKeywords[dominantSchema].push('General Writ Petition syntax');
    } else {
      dominantSchema = 'Criminal Petition / Chargesheet / FIR';
      maxScore = 25;
      matchedKeywords[dominantSchema].push('Criminal court document default');
    }
  }

  const confidence = Math.min(100, Math.max(50, Math.round(maxScore * 1.1)));
  const keywords = matchedKeywords[dominantSchema];
  const explanation = `Classified as "${dominantSchema}" (${confidence}% confidence) based on detected structural indicators: ${keywords.join(', ') || 'Document legal markers'}.`;

  return {
    schema: dominantSchema,
    confidence,
    matchedKeywords: keywords,
    explanation
  };
}

