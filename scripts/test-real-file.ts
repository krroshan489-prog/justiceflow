import fs from 'fs';
import { parseDocketFile } from '../src/lib/docketParser';

async function main() {
  console.log('=== TEST 1: REAL PACER DOCKET (FLYNN ZIP) ===');
  const zipPath1 = 'C:\\Users\\krros\\Downloads\\Criminal-Docket-for-Case-Template.zip';
  const buf1 = fs.readFileSync(zipPath1);
  const file1 = new File([buf1], 'Criminal-Docket-for-Case-Template.zip', { type: 'application/zip' });
  const res1 = await parseDocketFile(file1);

  console.log('Doc ID:', res1.analysis.docId);
  console.log('Docket Number:', res1.caseData.caseNo);
  console.log('Country:', res1.caseData.jurisdiction?.country);
  console.log('Court Name:', res1.caseData.jurisdiction?.courtName);
  console.log('Statutes:', res1.caseData.statutesDetected);
  console.log('Custody Status:', res1.caseData.custodyDetail);
  console.log('In Custody (Remand):', res1.caseData.inCustody);
  console.log('Priority Score:', res1.analysis.priority.score);

  console.log('\n=== TEST 2: REAL COUNTY CAUSE LIST (SAMPLE ZIP) ===');
  const zipPath2 = 'C:\\Users\\krros\\Downloads\\Criminal-Docket-Sample.zip';
  const buf2 = fs.readFileSync(zipPath2);
  const file2 = new File([buf2], 'Criminal-Docket-Sample.zip', { type: 'application/zip' });
  const res2 = await parseDocketFile(file2);

  console.log('Doc ID:', res2.analysis.docId);
  console.log('Case Title:', res2.caseData.title);
  console.log('Defendant:', res2.caseData.defendantName);
  console.log('Docket Number:', res2.caseData.caseNo);
  console.log('Country:', res2.caseData.jurisdiction?.country);
  console.log('Court Name:', res2.caseData.jurisdiction?.courtName);
  console.log('Statutes:', res2.caseData.statutesDetected);
  console.log('Custody Status:', res2.caseData.custodyDetail);
  console.log('In Custody (Remand):', res2.caseData.inCustody);
  console.log('Priority Score:', res2.analysis.priority.score);

  console.log('\n=== TEST 3: REAL INDIAN BAIL PETITION (POCSO + 42 MONTHS REMAND) ===');
  const indianPetitionText = `BEFORE THE HIGH COURT OF JUDICATURE AT BOMBAY
CRIMINAL BAIL APPLICATION NO. 1105 OF 2024
IN THE MATTER OF:
Sunil Kumar Sharma ... Applicant / Accused
VERSUS
State of Maharashtra ... Respondent
APPLICATION UNDER SECTION 439 OF THE CODE OF CRIMINAL PROCEDURE, 1973
1. The applicant was arrested on 10/01/2021 in Crime No. 44/2024 of Bandra Police Station under Section 376 IPC and POCSO Act Sec 6.
2. The applicant has been lodged in Arthur Road Central Prison in judicial custody for 42 months.
3. The chargesheet was filed under Section 173 CrPC. The trial has not commenced.
4. PRAYER: Admit applicant to regular bail.`;

  const file3 = new File([indianPetitionText], 'Urgent_Bail_Petition_POCSO.txt', { type: 'text/plain' });
  const res3 = await parseDocketFile(file3);

  console.log('Doc ID:', res3.analysis.docId);
  console.log('Case Title:', res3.caseData.title);
  console.log('Defendant:', res3.caseData.defendantName);
  console.log('Docket Number:', res3.caseData.caseNo);
  console.log('Country:', res3.caseData.jurisdiction?.country);
  console.log('Statutes:', res3.caseData.statutesDetected);
  console.log('In Custody:', res3.caseData.inCustody);
  console.log('Custody Duration (Days):', res3.analysis.structured.custodyDurationDays.value);
  console.log('Priority Score:', res3.analysis.priority.score, `(${res3.analysis.priority.tier} Priority)`);
  console.log('Score Factors:', res3.analysis.priority.factors.map(f => `${f.category} (+${f.points})`));

  console.log('\n=== TEST 4: SECTION 439 BAIL PETITION (IPC 302 MURDER) ===');
  const murderPetitionText = `IN THE SESSIONS COURT AT THANE
CRIMINAL BAIL PETITION NO. 235/2024
State of Maharashtra vs. Sandeep Varma
APPLICATION FOR REGULAR BAIL UNDER SECTION 439 OF CrPC
1. The accused Sandeep Varma is booked under Section 302 IPC in Crime No. 89/2024.
2. The accused has been committed to judicial custody and is currently under jail remand.
3. Bail petition pending disposal.`;

  const file4 = new File([murderPetitionText], 'Bail_Petition_IPC_302.txt', { type: 'text/plain' });
  const res4 = await parseDocketFile(file4);

  console.log('Doc ID:', res4.analysis.docId);
  console.log('Case Title:', res4.caseData.title);
  console.log('Defendant:', res4.caseData.defendantName);
  console.log('Docket Number:', res4.caseData.caseNo);
  console.log('Country:', res4.caseData.jurisdiction?.country);
  console.log('Statutes:', res4.caseData.statutesDetected);
  console.log('Custody Status:', res4.caseData.custodyDetail);
  console.log('In Custody:', res4.caseData.inCustody);
  console.log('Priority Score:', res4.analysis.priority.score, `(${res4.analysis.priority.tier} Priority)`);
  console.log('Score Factors:', res4.analysis.priority.factors.map(f => `${f.category} (+${f.points})`));
}

main().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
