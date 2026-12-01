import { ExtractedDocumentEvidence, ExtractedField } from './documentTypes';

export interface StatuteExtractionResult {
  applicableStatutes: ExtractedField<string[]>; // Substantive criminal charges
  proceduralStatutes: ExtractedField<string[]>; // Procedural rules / motions / bail
  offenceDescription: ExtractedField<string>;
  offenceClassification: ExtractedField<string>;
}

/**
 * Jurisdiction-Isolated Statute & Offence Extraction Engine
 * Separates substantive charges from procedural citations.
 * Strictly prevents cross-border statutory bleed.
 */
export function extractStatutes(
  evidence: ExtractedDocumentEvidence,
  country: string | null
): StatuteExtractionResult {
  const fullText = evidence.fullText;
  const applicableCharges: string[] = [];
  const proceduralCitations: string[] = [];
  let sourceTextSnippet: string | null = null;
  let evidencePage: number | null = null;

  let offenceDescVal: string | null = null;
  let offenceClassVal: string | null = null;

  // --------------------------------------------------------------------------
  // 1. UNITED STATES CRIMINAL JURISDICTION
  // --------------------------------------------------------------------------
  if (country === 'United States') {
    // US Federal Title 18 / Title 21
    const usMatches = fullText.matchAll(/\b(?:(\d{1,2})\s*U\.?S\.?C\.?\s*(?:§|sec\.?|section)?\s*(\d{3,4}(?:\([a-zA-Z0-9]+\))*)|(\d{1,2}):(\d{3,4}(?:\([a-zA-Z0-9]+\))*))\b/gi);
    for (const m of usMatches) {
      const title = m[1] || m[3];
      const section = m[2] || m[4];
      const citation = `${title} U.S.C. § ${section}`;
      if (!applicableCharges.includes(citation)) {
        applicableCharges.push(citation);
      }
      if (!sourceTextSnippet) {
        const idx = m.index || 0;
        sourceTextSnippet = `"...${fullText.substring(Math.max(0, idx - 20), Math.min(fullText.length, idx + 80)).replace(/\s+/g, ' ').trim()}..."`;
      }
    }

    // Federal Procedural citations (e.g. Brady, Fed R Crim P)
    if (/fed\.?\s*r\.?\s*crim\.?\s*p\.?\s*\d+/i.test(fullText)) {
      const pMatch = fullText.match(/fed\.?\s*r\.?\s*crim\.?\s*p\.?\s*\d+/i);
      if (pMatch) proceduralCitations.push(pMatch[0].toUpperCase());
    }
    if (/brady\s+v\.?\s*maryland/i.test(fullText)) {
      proceduralCitations.push('Brady v. Maryland (Exculpatory Evidence Disclosure)');
    }

    // US State Criminal Cause List Docket (e.g. 18 CR 1033)
    const stateCrMatch = fullText.match(/\b(\d{2}\s*CR\s*\d{2,5})\b/);
    if (stateCrMatch && applicableCharges.length === 0) {
      applicableCharges.push(`${stateCrMatch[1]} Criminal Docket Entry`);
      proceduralCitations.push('State Rules of Criminal Procedure (Arraignment Session)');
    }

    // Detect Offence Description
    const offDescMatch = fullText.match(/STATEMENTS\s+OR\s+ENTRIES\s+GENERALLY;\s*([A-Za-z\s]+?)(?:\s*\(\d+\)|\n|\r|$)/i) ||
                         fullText.match(/offen[sc]e(?:\s+charged)?[:\s]+([A-Za-z\s,]+?)(?:\n|\r|\.|$)/i);
    if (offDescMatch) {
      offenceDescVal = offDescMatch[1].trim();
    } else if (/false\s+statements/i.test(fullText)) {
      offenceDescVal = 'False Statements';
    } else if (/conspiracy/i.test(fullText)) {
      offenceDescVal = 'Conspiracy';
    }

    // Detect Offence Classification
    if (/felony/i.test(fullText)) {
      offenceClassVal = 'Felony';
    } else if (/misdemeanor/i.test(fullText)) {
      offenceClassVal = 'Misdemeanor';
    }

    if (applicableCharges.length > 0 && !evidencePage) {
      evidencePage = 1;
    }
  }

  // --------------------------------------------------------------------------
  // 2. INDIAN CRIMINAL JURISPRUDENCE
  // --------------------------------------------------------------------------
  else if (country === 'India') {
    // Substantive Offences: IPC / BNS / POCSO / NDPS
    const ipcMatches = fullText.matchAll(/\b(?:sec(?:tions?|s)?\.?\s*(\d+[A-Z]?)\s*(?:of\s+the\s+)?(?:ipc|indian\s+penal\s+code)|ipc\s*sec(?:tions?|s)?\.?\s*(\d+[A-Z]?))\b/gi);
    for (const m of ipcMatches) {
      const sec = m[1] || m[2];
      const name = sec === '302' ? ' (Murder)' : sec === '307' ? ' (Attempt to Murder)' : sec === '376' ? ' (Rape)' : sec === '420' ? ' (Cheating)' : sec === '506' ? ' (Criminal Intimidation)' : '';
      const citation = `Section ${sec} IPC${name}`;
      if (!applicableCharges.includes(citation)) applicableCharges.push(citation);
    }

    // Additional IPC compound sections like "376 and 506 IPC" or "376/506 IPC"
    const compoundIpc = fullText.matchAll(/\b(\d{3})\s*(?:and|\/|,)\s*(\d{3})\s*(?:of\s+the\s+)?(?:ipc|indian\s+penal\s+code)\b/gi);
    for (const cm of compoundIpc) {
      for (const s of [cm[1], cm[2]]) {
        const name = s === '302' ? ' (Murder)' : s === '307' ? ' (Attempt to Murder)' : s === '376' ? ' (Rape)' : s === '420' ? ' (Cheating)' : s === '506' ? ' (Criminal Intimidation)' : '';
        const citation = `Section ${s} IPC${name}`;
        if (!applicableCharges.includes(citation)) applicableCharges.push(citation);
      }
    }

    // General Indian section pattern e.g. "under Section 302" or "offence u/s 302"
    const generalSecMatches = fullText.matchAll(/\b(?:u\/s|under\s+sec(?:tions?|s)?\.?)\s*(302|307|376|420|506)\b/gi);
    for (const gm of generalSecMatches) {
      const sec = gm[1];
      const name = sec === '302' ? ' (Murder)' : sec === '307' ? ' (Attempt to Murder)' : sec === '376' ? ' (Rape)' : sec === '420' ? ' (Cheating)' : ' (Criminal Intimidation)';
      const citation = `Section ${sec} IPC${name}`;
      if (!applicableCharges.includes(citation)) applicableCharges.push(citation);
    }

    // BNS (Bharatiya Nyaya Sanhita)
    const bnsMatches = fullText.matchAll(/\b(?:sec(?:tion)?\.?\s*(\d+[A-Z]?)\s*(?:of\s+the\s+)?bns|bns\s*sec(?:tion)?\.?\s*(\d+[A-Z]?))\b/gi);
    for (const m of bnsMatches) {
      const sec = m[1] || m[2];
      const citation = `Section ${sec} BNS 2023`;
      if (!applicableCharges.includes(citation)) applicableCharges.push(citation);
    }

    // POCSO
    const pocsoMatches = fullText.matchAll(/\bpocso\s*(?:act)?\s*(?:sec(?:tion)?\.?\s*(\d+))?/gi);
    for (const m of pocsoMatches) {
      const sec = m[1] ? `Section ${m[1]}` : 'Special Provisions';
      const citation = `POCSO Act ${sec} (Protection of Children from Sexual Offences)`;
      if (!applicableCharges.includes(citation)) applicableCharges.push(citation);
    }

    // NDPS Act
    const ndpsMatches = fullText.matchAll(/\bndps\s*(?:act)?\s*(?:sec(?:tion)?\.?\s*(\d+[A-Z]?))?/gi);
    for (const m of ndpsMatches) {
      const sec = m[1] ? `Section ${m[1]}` : 'Special Provisions';
      const citation = `NDPS Act ${sec} (Narcotic Drugs & Psychotropic Substances)`;
      if (!applicableCharges.includes(citation)) applicableCharges.push(citation);
    }

    // Arms Act
    if (/arms\s+act/i.test(fullText)) {
      applicableCharges.push('Arms Act Section 25 (Possession of Unlicensed Firearm)');
    }

    // Constitutional & Civil Provisions (Article 226, Order 39, etc.)
    if (/\barticle\s+226\b/i.test(fullText)) {
      applicableCharges.push('Article 226, Constitution of India (High Court Writ)');
      proceduralCitations.push('Writ Jurisdiction for Fundamental & Legal Rights');
    }
    if (/\barticle\s+32\b/i.test(fullText)) {
      applicableCharges.push('Article 32, Constitution of India (Supreme Court Writ)');
      proceduralCitations.push('Remedies for Enforcement of Fundamental Rights');
    }
    if (/\border\s+39\s+rules?\s*1\s*(?:and|&)\s*2\b/i.test(fullText)) {
      proceduralCitations.push('Order 39 Rules 1 & 2 CPC (Temporary Injunction & Interim Stay)');
    }
    if (/\bland\s+acquisition.*section\s+24/i.test(fullText)) {
      applicableCharges.push('Section 24(2), Land Acquisition & Fair Compensation Act 2013');
    }
    if (/\bsection\s+34\s+arbitration/i.test(fullText) || /\barbitration\s+and\s+conciliation\s+act/i.test(fullText)) {
      applicableCharges.push('Section 34, Arbitration & Conciliation Act 1996');
    }
    if (/\bsection\s+138\b/i.test(fullText) || /\bnegotiable\s+instruments/i.test(fullText)) {
      applicableCharges.push('Section 138 Negotiable Instruments Act (Cheque Dishonour)');
    }

    // Procedural Citations: CrPC / BNSS (Bail / Remand / Investigation)
    if (/\bsec(?:tion)?\.?\s*439\s*\(\s*2\s*\)/i.test(fullText) || /\b439\s*\(\s*2\s*\)\s*crpc\b/i.test(fullText)) {
      proceduralCitations.push('Section 439(2) CrPC (Cancellation of Bail / Misuse of Liberty)');
    } else if (/\bsec(?:tion)?\.?\s*437\s*\(\s*5\s*\)/i.test(fullText)) {
      proceduralCitations.push('Section 437(5) CrPC (Magisterial Revocation of Bail)');
    } else {
      const crpcBail = fullText.match(/\bsec(?:tion)?\.?\s*(437|439)\s*(?:of\s+the\s+)?(?:cr\.?p\.?c\.?|code\s+of\s+criminal\s+procedure)\b/i);
      if (crpcBail) {
        proceduralCitations.push(`Section ${crpcBail[1]} CrPC (Application for Bail / Personal Liberty)`);
      }
    }

    const crpcRemand = fullText.match(/\bsec(?:tion)?\.?\s*167\s*(?:of\s+the\s+)?(?:cr\.?p\.?c\.?|code\s+of\s+criminal\s+procedure)\b/i);
    if (crpcRemand) {
      proceduralCitations.push('Section 167 CrPC (Remand to Judicial / Police Custody)');
    }

    const crpcChallan = fullText.match(/\bsec(?:tion)?\.?\s*173\s*(?:of\s+the\s+)?(?:cr\.?p\.?c\.?|code\s+of\s+criminal\s+procedure)\b/i);
    if (crpcChallan) {
      proceduralCitations.push('Section 173 CrPC (Police Report / Final Chargesheet)');
    }

    // Offence Classification for India
    const hasNonBailable = applicableCharges.some((c) => /302|307|376|POCSO|NDPS/i.test(c));
    offenceClassVal = hasNonBailable ? 'Cognizable & Non-Bailable Offence' : 'Cognizable Offence';

    if (applicableCharges.some((c) => /302/i.test(c))) offenceDescVal = 'Homicide / Murder';
    else if (applicableCharges.some((c) => /307/i.test(c))) offenceDescVal = 'Attempt to Murder';
    else if (applicableCharges.some((c) => /POCSO|376/i.test(c))) offenceDescVal = 'Aggravated Sexual Offence (POCSO)';
    else if (applicableCharges.some((c) => /420/i.test(c))) offenceDescVal = 'Cheating & Dishonesty';
  }

  // --------------------------------------------------------------------------
  // 3. UNITED KINGDOM JURISDICTION
  // --------------------------------------------------------------------------
  else if (country === 'United Kingdom') {
    if (/offences\s+against\s+the\s+person/i.test(fullText)) {
      applicableCharges.push('Offences Against the Person Act 1861');
      offenceDescVal = 'Assault / Grievous Bodily Harm';
    }
    if (/theft\s+act/i.test(fullText)) {
      applicableCharges.push('Theft Act 1968');
      offenceDescVal = 'Theft / Dishonest Appropriation';
    }
    offenceClassVal = 'Indictable Only / Either-Way Offence';
  }

  // --------------------------------------------------------------------------
  // 4. GENERAL / UNVERIFIED JURISDICTION
  // --------------------------------------------------------------------------
  else {
    // Only capture explicitly named sections without assuming sovereign body
    const genMatches = fullText.matchAll(/\b(?:section|sec\.)\s*(\d+[A-Za-z0-9\-_]*)\b/gi);
    for (const m of genMatches) {
      if (applicableCharges.length < 3) {
        applicableCharges.push(`Section ${m[1]}`);
      }
    }
  }

  // Find page number of first statute match
  if (applicableCharges.length > 0 && !evidencePage) {
    for (const p of evidence.pages) {
      if (applicableCharges.some((c) => p.text.includes(c.split(' ')[1] || ''))) {
        evidencePage = p.pageNumber;
        break;
      }
    }
    if (!evidencePage) evidencePage = 1;
  }

  return {
    applicableStatutes: {
      value: applicableCharges.length > 0 ? applicableCharges : null,
      sourceText: sourceTextSnippet,
      pageNumber: evidencePage,
      confidence: applicableCharges.length > 0 ? 95 : 0,
      validationStatus: applicableCharges.length > 0 ? 'Verified' : 'Not Found',
      note: applicableCharges.length === 0 ? 'No substantive statutory charges detected in uploaded text.' : undefined
    },
    proceduralStatutes: {
      value: proceduralCitations.length > 0 ? proceduralCitations : null,
      sourceText: null,
      pageNumber: evidencePage,
      confidence: proceduralCitations.length > 0 ? 90 : 0,
      validationStatus: proceduralCitations.length > 0 ? 'Verified' : 'Not Found'
    },
    offenceDescription: {
      value: offenceDescVal,
      sourceText: sourceTextSnippet,
      pageNumber: evidencePage,
      confidence: offenceDescVal ? 90 : 0,
      validationStatus: offenceDescVal ? 'Verified' : 'Not Found'
    },
    offenceClassification: {
      value: offenceClassVal,
      sourceText: null,
      pageNumber: evidencePage,
      confidence: offenceClassVal ? 90 : 0,
      validationStatus: offenceClassVal ? 'Verified' : 'Not Found'
    }
  };
}
