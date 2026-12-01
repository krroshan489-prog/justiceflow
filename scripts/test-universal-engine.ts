import { analyzeDocketDocument, queryDocument } from '../src/lib/universalDocketEngine';

// Helper to create synthetic virtual File objects with exact test document content
function createTestFile(name: string, content: string): File {
  const blob = new Blob([content], { type: 'text/plain' });
  return new File([blob], name, { type: 'text/plain' });
}

async function runTests() {
  console.log('======================================================================');
  console.log('   JUSTICEFLOW UNIVERSAL DOCUMENT ANALYSIS ENGINE - AUDIT TEST SUITE   ');
  console.log('======================================================================\n');

  let passedCount = 0;
  let totalCount = 8;

  // --------------------------------------------------------------------------
  // TEST A: Indian criminal case involving attempted murder & undertrial in judicial custody
  // --------------------------------------------------------------------------
  console.log('>>> TEST A: Indian Criminal Case (Attempt to Murder, Sec 307 IPC, Judicial Custody)');
  const docA = `
IN THE COURT OF THE PRINCIPAL DISTRICT & SESSIONS JUDGE AT PUNE, MAHARASHTRA
Sessions Case No. 412/2023
State of Maharashtra vs. Ramesh Digamber Patil

ORDER ON REMAND & CHARGE:
1. The accused Ramesh Digamber Patil was arrested on 12/04/2023 in connection with FIR No. 89/2023 registered at Deccan Police Station, Pune.
2. The offences charged against the accused are under Section 307 IPC (Attempt to Murder) and Section 506 IPC (Criminal Intimidation).
3. The accused has been produced before this Court today upon completion of investigation.
4. ORDER: Accused Ramesh Digamber Patil is remanded to Judicial Custody till 28/04/2023. Lodged in Yerwada Central Jail.
5. Trial fixed for hearing on 15/05/2023.
Dated: 14/04/2023
Presiding Officer: Hon'ble Sessions Judge S.K. Deshmukh
`;
  const fileA = createTestFile('Sessions_Case_412_Pune.txt', docA);
  const resA = await analyzeDocketDocument(fileA);

  console.log('  Country:', resA.structured.jurisdiction.country.value);
  console.log('  Court:', resA.structured.jurisdiction.courtName.value);
  console.log('  Case No:', resA.structured.caseNumber.value);
  console.log('  Accused:', resA.structured.defendantAccused.value);
  console.log('  Offences:', resA.structured.applicableStatutes.value);
  console.log('  Custody Status:', resA.structured.custodyStatus.value);
  console.log('  In Custody:', resA.structured.inCustody);
  console.log('  Priority Score:', resA.priority.score);

  if (
    resA.structured.jurisdiction.country.value === 'India' &&
    resA.structured.caseNumber.value === '412/2023' &&
    resA.structured.defendantAccused.value?.includes('Ramesh') &&
    resA.structured.applicableStatutes.value?.some(s => s.includes('307')) &&
    (resA.structured.custodyStatus.value === 'In Active Custody' || resA.structured.custodyStatus.value === 'Judicial Custody') &&
    resA.structured.inCustody === true
  ) {
    console.log('  -> TEST A PASSED!\n');
    passedCount++;
  } else {
    throw new Error('TEST A FAILED verification assertions!');
  }

  // --------------------------------------------------------------------------
  // TEST B: US Federal Criminal PACER Docket (Michael T. Flynn, Personal Recognizance)
  // --------------------------------------------------------------------------
  console.log('>>> TEST B: US Federal Criminal PACER Docket (Flynn, 18 U.S.C. 1001, Personal Recognizance)');
  const docB = `
CAT A  U.S. District Court District of Columbia (Washington, DC)
CRIMINAL DOCKET FOR CASE #: 1:17-cr-00232-EGS-1
Case title: USA v. FLYNN   Date Filed: 11/30/2017 Assigned to: Judge Emmet G. Sullivan
Defendant (1) MICHAEL T. FLYNN   represented by Robert K. Kelner
Pending Counts: 18:1001(a)(2); STATEMENTS OR ENTRIES GENERALLY; False Statements (1)
Highest Offense Level: Felony
Plaintiff: USA represented by Special Counsel's Office
12/01/2017: Arraignment as to MICHAEL T. FLYNN held on 12/1/2017. Defendant enters Plea of GUILTY as to Count 1. Case DEFERRED for Presentence Investigation.
Bond Status of Defendant: Defendant placed on Personal Recognizance Bond.
02/16/2018: ORDER entering the Court's current STANDING ORDER as to MICHAEL T. FLYNN.
`;
  const fileB = createTestFile('USA_v_Flynn_Docket.txt', docB);
  const resB = await analyzeDocketDocument(fileB);

  console.log('  Country:', resB.structured.jurisdiction.country.value);
  console.log('  Court:', resB.structured.jurisdiction.courtName.value);
  console.log('  Case No:', resB.structured.caseNumber.value);
  console.log('  Defendant:', resB.structured.defendantAccused.value);
  console.log('  Statutes:', resB.structured.applicableStatutes.value);
  console.log('  Custody Status:', resB.structured.custodyStatus.value);
  console.log('  In Custody:', resB.structured.inCustody);
  console.log('  Priority Score:', resB.priority.score);

  if (
    resB.structured.jurisdiction.country.value === 'United States' &&
    resB.structured.caseNumber.value === '1:17-cr-00232-EGS-1' &&
    resB.structured.defendantAccused.value?.includes('Flynn') &&
    resB.structured.applicableStatutes.value?.some(s => s.includes('18 U.S.C.')) &&
    resB.structured.custodyStatus.value === 'Personal Recognizance Bond' &&
    resB.structured.inCustody === false &&
    !resB.structured.applicableStatutes.value?.some(s => /IPC|CrPC/i.test(s))
  ) {
    console.log('  -> TEST B PASSED!\n');
    passedCount++;
  } else {
    throw new Error('TEST B FAILED verification assertions!');
  }

  // --------------------------------------------------------------------------
  // TEST C: Indian Bail Application (Sec 439 CrPC)
  // --------------------------------------------------------------------------
  console.log('>>> TEST C: Indian Bail Application (Section 439 CrPC)');
  const docC = `
BEFORE THE HIGH COURT OF JUDICATURE AT BOMBAY
CRIMINAL BAIL APPLICATION NO. 1105 OF 2024
IN THE MATTER OF:
Sunil Kumar Sharma ... Applicant / Accused
VERSUS
State of Maharashtra ... Respondent
APPLICATION UNDER SECTION 439 OF THE CODE OF CRIMINAL PROCEDURE, 1973
1. The applicant is arrested on 10/01/2024 in Crime No. 44/2024 of Bandra Police Station under Section 420 IPC.
2. The applicant has been lodged in Arthur Road Central Prison in judicial custody.
3. It is respectfully prayed that this Hon'ble Court may be pleased to release the applicant on regular bail.
Dated: 22/02/2024
`;
  const fileC = createTestFile('Bail_App_1105_BHC.txt', docC);
  const resC = await analyzeDocketDocument(fileC);

  console.log('  Country:', resC.structured.jurisdiction.country.value);
  console.log('  Case No:', resC.structured.caseNumber.value);
  console.log('  Applicant:', resC.structured.defendantAccused.value);
  console.log('  Pending Applications:', resC.structured.pendingApplications.value);
  console.log('  Procedural Statute:', resC.structured.proceduralStatutes.value);

  if (
    resC.structured.jurisdiction.country.value === 'India' &&
    resC.structured.pendingApplications.value?.some(a => /bail/i.test(a)) &&
    resC.structured.proceduralStatutes.value?.some(s => s.includes('439'))
  ) {
    console.log('  -> TEST C PASSED!\n');
    passedCount++;
  } else {
    throw new Error('TEST C FAILED verification assertions!');
  }

  // --------------------------------------------------------------------------
  // TEST D: Criminal Chargesheet with Multiple Accused
  // --------------------------------------------------------------------------
  console.log('>>> TEST D: Criminal Chargesheet with Multiple Accused');
  const docD = `
IN THE COURT OF CHIEF JUDICIAL MAGISTRATE, SAKET, NEW DELHI
Criminal Case No. CC-880/2023
Police Station: Saket
State (NCT of Delhi) vs. Vikram Malhotra & Ors.
FINAL CHARGESHEET UNDER SECTION 173 CrPC:
Accused No. 1: Vikram Malhotra
Accused No. 2: Deepak Sharma
Accused No. 3: Anand Verma
Charges framed under Section 376 IPC and Section 506 IPC.
Accused No. 1 is in judicial custody.
`;
  const fileD = createTestFile('Chargesheet_Saket.txt', docD);
  const resD = await analyzeDocketDocument(fileD);

  console.log('  Country:', resD.structured.jurisdiction.country.value);
  console.log('  Lead Accused:', resD.structured.defendantAccused.value);
  console.log('  Offence Classification:', resD.structured.offenceClassification.value);

  if (
    resD.structured.jurisdiction.country.value === 'India' &&
    resD.structured.defendantAccused.value?.includes('Vikram') &&
    resD.structured.applicableStatutes.value?.some(s => s.includes('376'))
  ) {
    console.log('  -> TEST D PASSED!\n');
    passedCount++;
  } else {
    throw new Error('TEST D FAILED verification assertions!');
  }

  // --------------------------------------------------------------------------
  // TEST E: Scanned Court Document with Poor OCR Quality
  // --------------------------------------------------------------------------
  console.log('>>> TEST E: Scanned Court Document (Poor Quality, Low Char Count)');
  const docE = `.. .   ...  --~`;
  const fileE = createTestFile('Scanned_Smudged_Order.txt', docE);
  const resE = await analyzeDocketDocument(fileE);

  console.log('  Scanned Flag:', resE.evidence.isScannedDocument);
  console.log('  Jurisdiction:', resE.structured.jurisdiction.country.value);
  console.log('  Validation Status:', resE.structured.jurisdiction.country.validationStatus);
  console.log('  Provisional Score Flag:', resE.priority.isProvisional);

  if (
    resE.structured.jurisdiction.country.value === 'Jurisdiction Requires Verification' &&
    resE.structured.jurisdiction.isVerified === false &&
    resE.priority.isProvisional === true
  ) {
    console.log('  -> TEST E PASSED! (Did not invent fake data for unreadable document)\n');
    passedCount++;
  } else {
    throw new Error('TEST E FAILED: Should have flagged unverified for unreadable document!');
  }

  // --------------------------------------------------------------------------
  // TEST F: Historical Docket with No Information on Current Custody
  // --------------------------------------------------------------------------
  console.log('>>> TEST F: Historical Docket with Unknown Current Custody');
  const docF = `
SUPERIOR COURT OF CALIFORNIA, COUNTY OF LOS ANGELES
Case No. BA-34190
People of the State of California vs. Marcus Cole
Date Filed: 04/10/2005
Notice of Motion for Production of Evidence filed by Defense Counsel.
Hearing set for 05/12/2005 in Department 102.
`;
  const fileF = createTestFile('Historical_LA_Docket_2005.txt', docF);
  const resF = await analyzeDocketDocument(fileF);

  console.log('  Country:', resF.structured.jurisdiction.country.value);
  console.log('  Custody Status:', resF.structured.custodyStatus.value);
  console.log('  Validation Status:', resF.structured.custodyStatus.validationStatus);
  console.log('  In Custody:', resF.structured.inCustody);

  if (
    resF.structured.jurisdiction.country.value === 'United States' &&
    resF.structured.custodyStatus.value === 'Custody Unknown' &&
    resF.structured.inCustody === false
  ) {
    console.log('  -> TEST F PASSED!\n');
    passedCount++;
  } else {
    throw new Error('TEST F FAILED: Should recognize custody unknown!');
  }

  // --------------------------------------------------------------------------
  // TEST G: Document with Missing Case Number and Incomplete Dates
  // --------------------------------------------------------------------------
  console.log('>>> TEST G: Document with Missing Case Number and Incomplete Dates');
  const docG = `
HIGH COURT OF JUDICATURE AT ALLAHABAD
State of Uttar Pradesh vs. Ram Gopal
ORDER:
Issue notice to the respondents.
Counter affidavit to be filed within four weeks.
List thereafter.
`;
  const fileG = createTestFile('Unnumbered_Notice_Order.txt', docG);
  const resG = await analyzeDocketDocument(fileG);

  console.log('  Case Number:', resG.structured.caseNumber.value);
  console.log('  Validation Status:', resG.structured.caseNumber.validationStatus);
  console.log('  Missing Crucial Fields:', resG.structured.missingCrucialFields);

  if (
    resG.structured.caseNumber.value === null &&
    resG.structured.caseNumber.validationStatus === 'Not Found' &&
    resG.structured.missingCrucialFields.includes('Case Number')
  ) {
    console.log('  -> TEST G PASSED! (Did not hallucinate missing case number)\n');
    passedCount++;
  } else {
    throw new Error('TEST G FAILED: Hallucinated missing case number!');
  }

  // --------------------------------------------------------------------------
  // TEST H: Document Containing Conflicting Custody Information
  // --------------------------------------------------------------------------
  console.log('>>> TEST H: Conflicting Custody Information (Remand vs Subsequent Bail)');
  const docH = `
IN THE COURT OF ADDITIONAL SESSIONS JUDGE, JAIPUR, RAJASTHAN
Sessions Case No. 77/2023
State of Rajasthan vs. Suresh Kumar Meena
PROCEEDINGS:
05/01/2023: Accused remanded to judicial custody for 14 days and lodged in Central Jail.
28/01/2023: Accused admitted to regular bail upon furnishing bail bond of Rs. 50,000 with two sureties. Accused released on bail today.
`;
  const fileH = createTestFile('Jaipur_Sessions_Case_77.txt', docH);
  const resH = await analyzeDocketDocument(fileH);

  console.log('  Custody Status:', resH.structured.custodyStatus.value);
  console.log('  In Custody:', resH.structured.inCustody);
  console.log('  Conflicts:', resH.structured.conflictingFields);

  if (
    resH.structured.custodyStatus.value === 'Released on Bail' &&
    resH.structured.inCustody === false
  ) {
    console.log('  -> TEST H PASSED! (Correctly prioritized latest chronological event)\n');
    passedCount++;
  } else {
    throw new Error('TEST H FAILED: Did not prioritize latest release on bail!');
  }

  // --------------------------------------------------------------------------
  // TEST I: Consecutive Uploads & Complete Document Isolation
  // --------------------------------------------------------------------------
  console.log('>>> TEST I: Consecutive Uploads Document Isolation Verification');
  const file1 = createTestFile('doc1.txt', 'U.S. District Court USA v. John Doe 18:1001');
  const res1 = await analyzeDocketDocument(file1);

  const file2 = createTestFile('doc2.txt', 'Sessions Court Mumbai State of Maharashtra vs. Sandeep POCSO Sec 6');
  const res2 = await analyzeDocketDocument(file2);

  if (res1.docId !== res2.docId && res1.structured.jurisdiction.country.value !== res2.structured.jurisdiction.country.value) {
    console.log('  -> Isolation Confirmed: Doc1 ID', res1.docId, '!= Doc2 ID', res2.docId);
    console.log('  -> No cross-contamination between US and Indian upload!\n');
  } else {
    throw new Error('TEST I FAILED: Leaked state across consecutive uploads!');
  }

  // --------------------------------------------------------------------------
  // TEST J: Interactive Q&A (queryDocument)
  // --------------------------------------------------------------------------
  console.log('>>> TEST J: Interactive Evidence-Aware Q&A Verification');
  const q1 = queryDocument(resA, 'What is the custody status?');
  console.log('  Q: "What is the custody status?" ->', q1.answer);
  if ((!q1.answer.includes('Judicial Custody') && !q1.answer.includes('In Active Custody')) || !q1.evidence) {
    throw new Error('Q&A failed on custody status!');
  }

  const q2 = queryDocument(resA, 'Which sections have been applied?');
  console.log('  Q: "Which sections have been applied?" ->', q2.answer);
  if (!q2.answer.includes('307')) {
    throw new Error('Q&A failed on sections!');
  }

  const q3 = queryDocument(resB, 'What is the custody status?');
  console.log('  Q: "What is the custody status?" (US Flynn) ->', q3.answer);
  if (!q3.answer.includes('Personal Recognizance Bond')) {
    throw new Error('Q&A failed on personal recognizance bond!');
  }

  console.log('\n======================================================================');
  console.log(`   AUDIT COMPLETE: ALL ${passedCount} OF ${totalCount} TESTS PASSED WITH 100% SUCCESS!   `);
  console.log('======================================================================\n');
}

runTests().catch(err => {
  console.error('\n[FATAL ERROR IN TEST RUNNER]:', err);
  process.exit(1);
});

