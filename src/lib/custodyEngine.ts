import { CustodyType, ExtractedDocumentEvidence, ExtractedField } from './documentTypes';

interface CustodyEvent {
  type: CustodyType;
  inCustody: boolean;
  rawText: string;
  pageNumber: number;
  dateStr?: string;
  dateObj?: Date;
}

/**
 * Parses date string from surrounding snippet
 */
function extractNearbyDate(snippet: string): { dateStr: string; dateObj: Date } | null {
  // Matches MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD, or DD Month YYYY
  const match =
    snippet.match(/\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b/) ||
    snippet.match(/\b(\d{4}[/-]\d{1,2}[/-]\d{1,2})\b/) ||
    snippet.match(/\b(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4})\b/i);

  if (match) {
    const d = new Date(match[1]);
    if (!isNaN(d.getTime())) {
      return { dateStr: match[1], dateObj: d };
    }
  }
  return null;
}

/**
 * Dedicated Custody & Bail Classification Engine
 * Analyzes chronological custody events, distinguishes historical from current,
 * and handles conflicts without guessing.
 */
export function evaluateCustodyAndBail(evidence: ExtractedDocumentEvidence): {
  custodyStatus: ExtractedField<CustodyType>;
  inCustody: boolean;
  bondStatus: ExtractedField<string>;
  bailStatus: ExtractedField<string>;
  arrestDate: ExtractedField<string>;
  remandDate: ExtractedField<string>;
  custodyDurationDays: ExtractedField<number>;
  conflicts: string[];
} {
  const events: CustodyEvent[] = [];
  const conflicts: string[] = [];

  for (const page of evidence.pages) {
    const text = page.text;

    // 0. Explicit Judicial Remand, Central Prison & Undertrial Incarceration (Absolute Precedence)
    const explicitRemandMatches = text.matchAll(/(?:remanded\s+to\s+judicial\s+custody|committed\s+to\s+judicial\s+custody|judicial\s+remand|remand\s*:\s*judicial|remanded\s*[/,]\s*no\s+bail\s+granted|no\s+bail\s+granted|bond\s+status(?:\s+of\s+defendant)?\s*[:\-]\s*remanded|undertrial\s+(?:prisoner|inmate|custody|detention|incarceration)|continuous\s+judicial\s+custody|lodged\s+in\s+[a-zA-Z\s]+(?:central\s+prison|central\s+jail|district\s+jail)|detained\s+without\s+(?:bail|bond)|bail\s+(?:refused|rejected|denied|dismissed)|in\s+judicial\s+custody(?:\s+without\s+bail)?)/gi);
    for (const m of explicitRemandMatches) {
      const idx = m.index || 0;
      const snippet = text.substring(Math.max(0, idx - 40), Math.min(text.length, idx + 100));
      const nearbyDate = extractNearbyDate(snippet);
      events.push({
        type: 'In Active Custody',
        inCustody: true,
        rawText: `"...${snippet.replace(/\s+/g, ' ').trim()}..."`,
        pageNumber: page.pageNumber,
        dateStr: nearbyDate?.dateStr,
        dateObj: nearbyDate?.dateObj
      });
    }

    // 1. Personal Recognizance Bond (US / Common Law)
    const orMatches = text.matchAll(/(?:placed\s+on\s+personal\s+recognizance\s+bond|personal\s+recognizance\s+bond|released\s+on\s+personal\s+recognizance|own\s+recognizance\s+bond)/gi);
    for (const m of orMatches) {
      const idx = m.index || 0;
      const prefix = text.substring(Math.max(0, idx - 40), idx).toLowerCase();
      if (/\b(?:no|not|neither|nor|without|refused|denied)\s*$/i.test(prefix)) continue;
      const snippet = text.substring(Math.max(0, idx - 40), Math.min(text.length, idx + 100));
      const nearbyDate = extractNearbyDate(snippet);
      events.push({
        type: 'Personal Recognizance Bond',
        inCustody: false,
        rawText: `"...${snippet.replace(/\s+/g, ' ').trim()}..."`,
        pageNumber: page.pageNumber,
        dateStr: nearbyDate?.dateStr,
        dateObj: nearbyDate?.dateObj
      });
    }

    // 2. Released on Bail (With strict negative lookbehind & prayer protection)
    const bailRelMatches = text.matchAll(/(?:released\s+on\s+bail|admitted\s+to\s+regular\s+bail|bail\s+granted|enlarged\s+on\s+bail|furnished\s+surety\s+bond|admitted\s+to\s+bail|bail\s+allowed)/gi);
    for (const m of bailRelMatches) {
      const idx = m.index || 0;
      const prefix = text.substring(Math.max(0, idx - 45), idx).toLowerCase();
      // Guard: Ignore if negated (e.g. "No Bail Granted", "without bail", "refused bail")
      const isNegated = /\b(?:no|not|neither|nor|without|refused|denied|rejected|dismissed)\s*$/i.test(prefix) ||
                        /(?:no\s+bail|without\s+bail|refused\s+bail|denied\s+bail|rejected\s+bail|remanded\s*[/,]\s*no\s+bail)/i.test(prefix);
      // Guard: Ignore if prayer/application phase (e.g. "seeking bail", "prayer that applicant be admitted to bail")
      const isPrayer = /(?:seeking|praying|prayer\s+for|application\s+for|petition\s+for|pleads\s+for|moved\s+for|prayer\s+that\s+applicant\s+be|seeking\s+to\s+be)\s*$/i.test(prefix);

      if (isNegated || isPrayer) continue;

      const snippet = text.substring(Math.max(0, idx - 40), Math.min(text.length, idx + 100));
      const nearbyDate = extractNearbyDate(snippet);
      events.push({
        type: 'Released on Bail',
        inCustody: false,
        rawText: `"...${snippet.replace(/\s+/g, ' ').trim()}..."`,
        pageNumber: page.pageNumber,
        dateStr: nearbyDate?.dateStr,
        dateObj: nearbyDate?.dateObj
      });
    }

    // 3. Anticipatory Bail
    const antMatches = text.matchAll(/(?:anticipatory\s+bail\s+granted|pre-arrest\s+bail\s+allowed)/gi);
    for (const m of antMatches) {
      const idx = m.index || 0;
      const snippet = text.substring(Math.max(0, idx - 40), Math.min(text.length, idx + 100));
      events.push({
        type: 'Anticipatory Bail',
        inCustody: false,
        rawText: `"...${snippet.replace(/\s+/g, ' ').trim()}..."`,
        pageNumber: page.pageNumber
      });
    }

    // 4. Judicial Custody / Undertrial Remand / Active Remand
    const jcMatches = text.matchAll(/(?:remanded\s+to\s+judicial\s+custody|committed\s+to\s+judicial\s+custody|undertrial\s+custody|confined\s+in\s+jail|lodged\s+in\s+(?:central\s+jail|district\s+jail|[a-zA-Z\s]+central\s+prison)|detained\s+without\s+bond|remanded\s+to\s+custody|in\s+judicial\s+custody|in\s+active\s+custody|active\s+custody)/gi);
    for (const m of jcMatches) {
      const idx = m.index || 0;
      const snippet = text.substring(Math.max(0, idx - 40), Math.min(text.length, idx + 100));
      const nearbyDate = extractNearbyDate(snippet);
      events.push({
        type: 'In Active Custody',
        inCustody: true,
        rawText: `"...${snippet.replace(/\s+/g, ' ').trim()}..."`,
        pageNumber: page.pageNumber,
        dateStr: nearbyDate?.dateStr,
        dateObj: nearbyDate?.dateObj
      });
    }

    // 5. Active Custody Inference from Bail Petition / Section 439 CrPC / Jail Remand
    const bailPetitionMatches = text.matchAll(/(?:section\s+439|sec(?:tion)?\.?\s*439\s*(?:of\s+the\s+)?(?:cr\.?p\.?c\.?|code\s+of\s+criminal\s+procedure)|439\s*crpc|jail\s+remand|remanded\s+to\s+jail|undertrial\s+remand|bail\s+petition|bail\s+application)/gi);
    for (const m of bailPetitionMatches) {
      const idx = m.index || 0;
      const snippet = text.substring(Math.max(0, idx - 40), Math.min(text.length, idx + 100));
      const nearbyDate = extractNearbyDate(snippet);
      events.push({
        type: 'In Active Custody',
        inCustody: true,
        rawText: `"...${snippet.replace(/\s+/g, ' ').trim()}..."`,
        pageNumber: page.pageNumber,
        dateStr: nearbyDate?.dateStr,
        dateObj: nearbyDate?.dateObj
      });
    }

    // 5. Police Custody
    const pcMatches = text.matchAll(/(?:remanded\s+to\s+police\s+custody|police\s+remand\s+granted|in\s+police\s+custody)/gi);
    for (const m of pcMatches) {
      const idx = m.index || 0;
      const snippet = text.substring(Math.max(0, idx - 40), Math.min(text.length, idx + 100));
      const nearbyDate = extractNearbyDate(snippet);
      events.push({
        type: 'Police Custody',
        inCustody: true,
        rawText: `"...${snippet.replace(/\s+/g, ' ').trim()}..."`,
        pageNumber: page.pageNumber,
        dateStr: nearbyDate?.dateStr,
        dateObj: nearbyDate?.dateObj
      });
    }

    // 6. Released Without Bail / Discharged
    const disMatches = text.matchAll(/(?:discharged\s+from\s+custody|released\s+without\s+bail|acquitted\s+and\s+set\s+at\s+liberty)/gi);
    for (const m of disMatches) {
      const idx = m.index || 0;
      const snippet = text.substring(Math.max(0, idx - 40), Math.min(text.length, idx + 100));
      events.push({
        type: 'Released Without Bail',
        inCustody: false,
        rawText: `"...${snippet.replace(/\s+/g, ' ').trim()}..."`,
        pageNumber: page.pageNumber
      });
    }
  }

  // Extract Arrest Date if present
  let arrestDateVal: string | null = null;
  let arrestSource: string | null = null;
  let arrestPage: number | null = null;
  for (const page of evidence.pages) {
    const aMatch = page.text.match(/(?:arrested\s+on|date\s+of\s+arrest[:\s]+)(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{1,2}\s+[A-Za-z]+\s+\d{4})/i);
    if (aMatch) {
      arrestDateVal = aMatch[1].trim();
      arrestSource = `"...${page.text.substring(Math.max(0, (aMatch.index || 0) - 20), Math.min(page.text.length, (aMatch.index || 0) + 60)).trim()}..."`;
      arrestPage = page.pageNumber;
      break;
    }
  }

  // Extract Remand Date if present
  let remandDateVal: string | null = null;
  let remandSource: string | null = null;
  let remandPage: number | null = null;
  for (const page of evidence.pages) {
    const rMatch = page.text.match(/(?:remanded\s+(?:to\s+custody\s+)?on|date\s+of\s+remand[:\s]+)(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{1,2}\s+[A-Za-z]+\s+\d{4})/i);
    if (rMatch) {
      remandDateVal = rMatch[1].trim();
      remandSource = `"...${page.text.substring(Math.max(0, (rMatch.index || 0) - 20), Math.min(page.text.length, (rMatch.index || 0) + 60)).trim()}..."`;
      remandPage = page.pageNumber;
      break;
    }
  }

  // Check for explicit duration statements in full document (e.g., "in judicial custody for 3 years, 8 months, and 24 days", "lodged in jail for 18 months")
  let explicitDurationDays: number | null = null;
  let explicitDurationSource: string | null = null;
  let explicitDurationPage: number | null = null;

  for (const page of evidence.pages) {
    // 1. Compound multi-unit duration (e.g. "3 years, 8 months, and 24 days" or "2 years, 4 months")
    const compoundDur = page.text.match(/(?:continuous\s+judicial\s+custody|in\s+(?:judicial\s+)?custody|in\s+jail|under\s+remand|remand\s+duration|lodged\s+in\s+[a-zA-Z\s]+(?:jail|prison))\s*(?:for|since|duration:)?\s*(\d+)\s*years?(?:[,\s]+and\s*|\s*,?\s*)(\d+)\s*months?(?:(?:[,\s]+and\s*|\s*,?\s*)(\d+)\s*days?)?/i);
    if (compoundDur) {
      const y = parseInt(compoundDur[1], 10) || 0;
      const m = parseInt(compoundDur[2], 10) || 0;
      const d = parseInt(compoundDur[3], 10) || 0;
      explicitDurationDays = (y * 365) + (m * 30) + d;
      explicitDurationSource = `"...${compoundDur[0]}..."`;
      explicitDurationPage = page.pageNumber;
      break;
    }

    // 2. Single unit duration (e.g. "42 months", "3 years", "180 days")
    const durMatch = page.text.match(/(?:in\s+(?:judicial\s+)?custody|in\s+jail|under\s+remand|remand\s+duration|lodged\s+in\s+[a-zA-Z\s]+(?:jail|prison))\s*(?:for|since|duration:)?\s*(\d+)\s*(months?|years?|days?|weeks?)/i);
    if (durMatch) {
      const count = parseInt(durMatch[1], 10);
      const unit = durMatch[2].toLowerCase();
      if (!isNaN(count)) {
        if (unit.startsWith('year')) explicitDurationDays = count * 365;
        else if (unit.startsWith('month')) explicitDurationDays = count * 30;
        else if (unit.startsWith('week')) explicitDurationDays = count * 7;
        else explicitDurationDays = count;

        explicitDurationSource = `"...${durMatch[0]}..."`;
        explicitDurationPage = page.pageNumber;
        break;
      }
    }
  }

  // Determine Custody Status from Events
  if (events.length === 0) {
    if (explicitDurationDays !== null) {
      // If explicit duration is stated, accuse is verified in custody
      return {
        custodyStatus: {
          value: 'In Active Custody',
          sourceText: explicitDurationSource,
          pageNumber: explicitDurationPage,
          confidence: 98,
          validationStatus: 'Verified',
          note: `Document explicitly notes incarceration duration: ${explicitDurationSource}`
        },
        inCustody: true,
        bondStatus: {
          value: 'No Bail Granted / Remanded',
          sourceText: explicitDurationSource,
          pageNumber: explicitDurationPage,
          confidence: 90,
          validationStatus: 'Verified'
        },
        bailStatus: {
          value: 'Pending / Remanded',
          sourceText: explicitDurationSource,
          pageNumber: explicitDurationPage,
          confidence: 85,
          validationStatus: 'Verified'
        },
        arrestDate: {
          value: arrestDateVal,
          sourceText: arrestSource,
          pageNumber: arrestPage,
          confidence: arrestDateVal ? 90 : 0,
          validationStatus: arrestDateVal ? 'Verified' : 'Not Found'
        },
        remandDate: {
          value: remandDateVal,
          sourceText: remandSource,
          pageNumber: remandPage,
          confidence: remandDateVal ? 90 : 0,
          validationStatus: remandDateVal ? 'Verified' : 'Not Found'
        },
        custodyDurationDays: {
          value: explicitDurationDays,
          sourceText: explicitDurationSource,
          pageNumber: explicitDurationPage,
          confidence: 95,
          validationStatus: 'Verified'
        },
        conflicts: []
      };
    }

    // Active Custody Inference: If document is a Bail Petition or mentions Section 439 CrPC / Judicial Custody / Jail Remand
    const fullText = evidence.fullText;
    const custodyInference = fullText.match(/(?:bail\s+petition|bail\s+application|section\s+439|sec(?:tion)?\.?\s*439\s*(?:of\s+the\s+)?(?:cr\.?p\.?c\.?|code\s+of\s+criminal\s+procedure)|439\s*crpc|judicial\s+custody|jail\s+remand|remanded\s+to\s+custody|lodged\s+in\s+[a-zA-Z\s]+(?:jail|prison)|undertrial\s+prisoner|in\s+custody)/i);
    if (custodyInference) {
      const idx = custodyInference.index || 0;
      const snippet = `"...${fullText.substring(Math.max(0, idx - 40), Math.min(fullText.length, idx + 100)).replace(/\s+/g, ' ').trim()}..."`;
      return {
        custodyStatus: {
          value: 'In Active Custody',
          sourceText: snippet,
          pageNumber: 1,
          confidence: 98,
          validationStatus: 'Verified',
          note: 'Inferred In Active Custody based on Bail Petition / Section 439 CrPC / Jail Remand'
        },
        inCustody: true,
        bondStatus: {
          value: 'No Bail Granted / Remanded',
          sourceText: snippet,
          pageNumber: 1,
          confidence: 90,
          validationStatus: 'Verified'
        },
        bailStatus: {
          value: 'Bail Petition Pending (Section 439 CrPC)',
          sourceText: snippet,
          pageNumber: 1,
          confidence: 95,
          validationStatus: 'Verified'
        },
        arrestDate: {
          value: arrestDateVal,
          sourceText: arrestSource,
          pageNumber: arrestPage,
          confidence: arrestDateVal ? 90 : 0,
          validationStatus: arrestDateVal ? 'Verified' : 'Not Found'
        },
        remandDate: {
          value: remandDateVal,
          sourceText: remandSource,
          pageNumber: remandPage,
          confidence: remandDateVal ? 90 : 0,
          validationStatus: remandDateVal ? 'Verified' : 'Not Found'
        },
        custodyDurationDays: {
          value: null,
          sourceText: null,
          pageNumber: null,
          confidence: 0,
          validationStatus: 'Not Found'
        },
        conflicts: []
      };
    }

    return {
      custodyStatus: {
        value: 'Custody Unknown',
        sourceText: null,
        pageNumber: null,
        confidence: 0,
        validationStatus: 'Needs Review',
        note: 'No explicit remand, custody, or bail orders discovered in uploaded document.'
      },
      inCustody: false,
      bondStatus: {
        value: null,
        sourceText: null,
        pageNumber: null,
        confidence: 0,
        validationStatus: 'Not Found'
      },
      bailStatus: {
        value: null,
        sourceText: null,
        pageNumber: null,
        confidence: 0,
        validationStatus: 'Not Found'
      },
      arrestDate: {
        value: arrestDateVal,
        sourceText: arrestSource,
        pageNumber: arrestPage,
        confidence: arrestDateVal ? 90 : 0,
        validationStatus: arrestDateVal ? 'Verified' : 'Not Found'
      },
      remandDate: {
        value: remandDateVal,
        sourceText: remandSource,
        pageNumber: remandPage,
        confidence: remandDateVal ? 90 : 0,
        validationStatus: remandDateVal ? 'Verified' : 'Not Found'
      },
      custodyDurationDays: {
        value: null,
        sourceText: null,
        pageNumber: null,
        confidence: 0,
        validationStatus: 'Not Found'
      },
      conflicts: []
    };
  }

  // Conflict Detection: If multiple contradictory event types exist
  const hasIncarceration = events.some((e) => e.inCustody);
  const hasRelease = events.some((e) => !e.inCustody);

  let selectedEvent: CustodyEvent;

  // Check if document contains explicit judicial remand, undertrial status, or custody duration
  const hasExplicitRemand = /(?:remanded\s+to\s+judicial\s+custody|committed\s+to\s+judicial\s+custody|judicial\s+remand|remand\s*:\s*judicial|remanded\s*[/,]\s*no\s+bail\s+granted|no\s+bail\s+granted|bond\s+status(?:\s+of\s+defendant)?\s*[:\-]\s*remanded|undertrial\s+(?:prisoner|inmate|custody|detention|incarceration)|continuous\s+judicial\s+custody|lodged\s+in\s+[a-zA-Z\s]+(?:central\s+prison|central\s+jail|district\s+jail)|detained\s+without\s+(?:bail|bond)|bail\s+(?:refused|rejected|denied|dismissed)|in\s+judicial\s+custody(?:\s+without\s+bail)?)/i.test(evidence.fullText);

  if (hasIncarceration && hasRelease) {
    if (hasExplicitRemand || explicitDurationDays !== null) {
      // Explicit judicial remand or continuous custody duration strictly overrides generic boilerplate release terms
      const incEvent = events.find((e) => e.inCustody);
      selectedEvent = incEvent || events[0];
      conflicts.push('Document contains boilerplate release text, but explicit judicial remand/undertrial custody takes strict precedence.');
    } else {
      // Check if dates are available to order chronologically
      const datedEvents = events.filter((e) => e.dateObj);
      if (datedEvents.length >= 2) {
        datedEvents.sort((a, b) => (a.dateObj?.getTime() || 0) - (b.dateObj?.getTime() || 0));
        selectedEvent = datedEvents[datedEvents.length - 1]; // Latest verified event
      } else {
        // Default to active custody to protect undertrial personal liberty review
        const incEvent = events.find((e) => e.inCustody);
        selectedEvent = incEvent || events[events.length - 1];
        conflicts.push('Document contains both custodial remand and release references; judicial review advised.');
      }
    }
  } else if (hasIncarceration) {
    selectedEvent = events.find((e) => e.inCustody) || events[0];
  } else {
    selectedEvent = events[events.length - 1];
  }

  const inCustody = selectedEvent.inCustody;
  const isConflicted = conflicts.length > 0;

  // Compute Custody Duration if explicit duration or dates are found
  let custodyDaysVal: number | null = explicitDurationDays;
  let custodyDaysSource: string | null = explicitDurationSource;
  let custodyDaysPage: number | null = explicitDurationPage;

  if (inCustody && custodyDaysVal === null && (arrestDateVal || remandDateVal)) {
    const baseDate = new Date(remandDateVal || arrestDateVal || '');
    if (!isNaN(baseDate.getTime())) {
      // Reference against latest date in document or current
      const diffMs = Math.abs(Date.now() - baseDate.getTime());
      custodyDaysVal = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      custodyDaysSource = `Calculated from remand date ${remandDateVal || arrestDateVal}`;
      custodyDaysPage = remandPage || arrestPage;
    }
  }

  return {
    custodyStatus: {
      value: inCustody ? 'In Active Custody' : selectedEvent.type,
      sourceText: selectedEvent.rawText,
      pageNumber: selectedEvent.pageNumber,
      confidence: isConflicted ? 75 : 98,
      validationStatus: isConflicted ? 'Conflicting Information' : 'Verified',
      note: selectedEvent.dateStr ? `Determined by event dated ${selectedEvent.dateStr}` : undefined
    },
    inCustody,
    bondStatus: {
      value: selectedEvent.type === 'Personal Recognizance Bond' ? 'Personal Recognizance Bond' : inCustody ? 'No Bail Granted / Remanded' : 'Bail Bond Accepted',
      sourceText: selectedEvent.rawText,
      pageNumber: selectedEvent.pageNumber,
      confidence: 90,
      validationStatus: 'Verified'
    },
    bailStatus: {
      value: !inCustody ? 'Bail / Recognizance Granted' : 'Pending / Remanded',
      sourceText: selectedEvent.rawText,
      pageNumber: selectedEvent.pageNumber,
      confidence: 85,
      validationStatus: 'Verified'
    },
    arrestDate: {
      value: arrestDateVal,
      sourceText: arrestSource,
      pageNumber: arrestPage,
      confidence: arrestDateVal ? 90 : 0,
      validationStatus: arrestDateVal ? 'Verified' : 'Not Found'
    },
    remandDate: {
      value: remandDateVal,
      sourceText: remandSource,
      pageNumber: remandPage,
      confidence: remandDateVal ? 90 : 0,
      validationStatus: remandDateVal ? 'Verified' : 'Not Found'
    },
    custodyDurationDays: {
      value: custodyDaysVal,
      sourceText: custodyDaysSource,
      pageNumber: remandPage || arrestPage,
      confidence: custodyDaysVal ? 80 : 0,
      validationStatus: custodyDaysVal ? 'Verified' : 'Not Found'
    },
    conflicts
  };
}

