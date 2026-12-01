import { CaseData } from './priorityEngine';

export const INITIAL_CASES: CaseData[] = [
  {
    id: "case-1042-2021",
    caseNo: "1042/2021",
    title: "State vs. Ramesh Kumar",
    caseType: "Criminal",
    statutesDetected: ["Sec 302 IPC", "Sec 201 IPC", "Arms Act Sec 25"],
    inCustody: true,
    hasBailPending: true,
    isVulnerableGroup: true,
    yearsPending: 4,
    hasHigherCourtStay: false,
    status: "Pending",
    filingDate: "2021-03-14",
    petitioner: "State of Maharashtra through PS Crime Branch",
    respondent: "Ramesh Kumar s/o Late Devraj",
    courtroom: "Courtroom 04 (Sessions Division)",
    judgeName: "Hon'ble Justice Rajeshwar Dayal",
    nextHearingDate: "2026-11-12",
    description: "Trial for alleged homicide under Section 302. Undertrial detainee lodged in Central Jail for over 44 months without framing of final charges. Victim's kin has applied for expedited witness protection.",
    attachedDocuments: [
      { name: "FIR_74_CrimeBranch.pdf", size: "3.4 MB", type: "application/pdf", uploadedAt: "2021-03-15" },
      { name: "Forensic_Ballistic_Report.pdf", size: "8.1 MB", type: "application/pdf", uploadedAt: "2022-01-10" },
      { name: "Urgent_Bail_Petition_CrPC439.pdf", size: "1.2 MB", type: "application/pdf", uploadedAt: "2026-10-20" }
    ],
    auditHistory: [
      { id: "aud-1", timestamp: "2021-03-14 10:30", action: "Case Registered", user: "Clerk M. Sharma", notes: "Initial chargesheet admitted" },
      { id: "aud-2", timestamp: "2023-08-19 14:15", action: "Bail Petition Deferred", user: "Bench Clerk S. Patil", notes: "Pending state forensic response" },
      { id: "aud-3", timestamp: "2026-11-01 09:40", action: "Priority Triage Auto-Evaluated", user: "JusticeFlow Engine", notes: "Scored 90/100 (Tier: High)" }
    ]
  },
  {
    id: "case-3310-2022",
    caseNo: "3310/2022",
    title: "Child Custody - Neha vs. Amit",
    caseType: "Family",
    statutesDetected: ["Guardians & Wards Act Sec 7", "HMA Sec 26", "POCSO Protection Rule 14"],
    inCustody: false,
    hasBailPending: true,
    isVulnerableGroup: true,
    yearsPending: 2,
    hasHigherCourtStay: true,
    status: "Pending",
    filingDate: "2022-08-11",
    petitioner: "Neha Sharma (Mother)",
    respondent: "Amit Sharma (Father)",
    courtroom: "Family Court 02 (Chambers)",
    judgeName: "Hon'ble Judge Priya Sengupta",
    nextHearingDate: "2026-11-09",
    description: "Contested custody of 6-year-old female child suffering from congenital juvenile asthma. Mother alleges domestic abuse and immediate jeopardy to child's educational welfare.",
    attachedDocuments: [
      { name: "Child_Medical_Welfare_Report.pdf", size: "2.8 MB", type: "application/pdf", uploadedAt: "2022-08-12" },
      { name: "School_Enrollment_Record.pdf", size: "1.1 MB", type: "application/pdf", uploadedAt: "2023-04-05" },
      { name: "High_Court_Expedited_Order.pdf", size: "940 KB", type: "application/pdf", uploadedAt: "2026-09-18" }
    ],
    auditHistory: [
      { id: "aud-4", timestamp: "2022-08-11 11:20", action: "Petition Filed", user: "Advocate P. Saxena", notes: "Ex-parte interim custody requested" },
      { id: "aud-5", timestamp: "2026-09-20 16:00", action: "High Court Fast-Track Order Tagged", user: "Registrar Bench", notes: "Directs 60-day disposal" }
    ]
  },
  {
    id: "case-8891-2023",
    caseNo: "8891/2023",
    title: "Property Dispute - Mehta Trust",
    caseType: "Civil",
    statutesDetected: ["Sec 54 Transfer of Property Act", "Specific Relief Act Sec 38"],
    inCustody: false,
    hasBailPending: false,
    isVulnerableGroup: true,
    yearsPending: 1,
    hasHigherCourtStay: false,
    status: "Pending",
    filingDate: "2023-06-21",
    petitioner: "Mehta Charitable Public Trust (Rep. by Senior Trustee)",
    respondent: "K.L. Infrastructure Ltd. & Ors.",
    courtroom: "Courtroom 09 (Commercial Division)",
    judgeName: "Hon'ble Justice H.K. Chhabra",
    nextHearingDate: "2026-11-28",
    description: "Injunction suit seeking restraining orders on alienation of 4.5 acres of trust land bequeathed for hospital construction. Senior citizen trustee is 82 years old.",
    attachedDocuments: [
      { name: "Trust_Deed_Registered_1984.pdf", size: "4.5 MB", type: "application/pdf", uploadedAt: "2023-06-22" },
      { name: "Surveyor_Demarcation_Map.pdf", size: "12.0 MB", type: "application/pdf", uploadedAt: "2024-02-14" }
    ],
    auditHistory: [
      { id: "aud-6", timestamp: "2023-06-21 15:30", action: "Plaint Registered", user: "Clerk Ananya R.", notes: "Court fee verified" }
    ]
  },
  {
    id: "case-2210-2021",
    caseNo: "2210/2021",
    title: "Land Acquisition Case - Farmers Collective",
    caseType: "Land Acquisition",
    statutesDetected: ["Right to Fair Compensation & Transparency Act 2013", "Article 300A"],
    inCustody: false,
    hasBailPending: false,
    isVulnerableGroup: true,
    yearsPending: 5,
    hasHigherCourtStay: true,
    status: "Pending",
    filingDate: "2021-01-09",
    petitioner: "Kisan Sangharsh Samiti (142 small-holding farmers)",
    respondent: "State Highway Authority & District Collector",
    courtroom: "Courtroom 01 (Division Bench)",
    judgeName: "Hon'ble Chief Justice V.K. Menon & Justice Anjali Ghosh",
    nextHearingDate: "2026-11-15",
    description: "Challenge against compulsory acquisition compensation disbursement for expressway expansion. Agricultural subsistence livelihoods of 140+ marginalized families stalled for 5+ years.",
    attachedDocuments: [
      { name: "Collector_Award_Notification_2020.pdf", size: "6.2 MB", type: "application/pdf", uploadedAt: "2021-01-10" },
      { name: "Valuation_Dispute_Comparative_Table.xlsx", size: "1.4 MB", type: "application/vnd.ms-excel", uploadedAt: "2023-05-18" }
    ],
    auditHistory: [
      { id: "aud-7", timestamp: "2021-01-09 10:00", action: "Writ Petition Admitted", user: "Clerk R. Kapse", notes: "Interim status quo granted" },
      { id: "aud-8", timestamp: "2026-04-12 11:30", action: "Apex Court Direction Filed", user: "Registrar Judicial", notes: "Time-bound disposal mandate" }
    ]
  },
  {
    id: "case-7781-2024",
    caseNo: "7781/2024",
    title: "State vs. Unknown (Drink & Drive)",
    caseType: "Criminal",
    statutesDetected: ["Sec 185 MV Act", "Sec 279 IPC"],
    inCustody: false,
    hasBailPending: false,
    isVulnerableGroup: false,
    yearsPending: 0.7,
    hasHigherCourtStay: false,
    status: "Pending",
    filingDate: "2024-03-02",
    petitioner: "Traffic Police Division (South Circle)",
    respondent: "Vipin Narula s/o S.K. Narula",
    courtroom: "Courtroom 14 (Metropolitan Magistrate)",
    judgeName: "Metropolitan Magistrate T. Swaminathan",
    nextHearingDate: "2026-12-04",
    description: "Summary traffic challan proceeding for blood alcohol concentration of 48mg/100ml during routine weekend vehicle checkpoint. Breathalyzer strip attached.",
    attachedDocuments: [
      { name: "Traffic_EChallan_Slip.pdf", size: "450 KB", type: "application/pdf", uploadedAt: "2024-03-02" }
    ],
    auditHistory: [
      { id: "aud-9", timestamp: "2024-03-02 12:40", action: "Challan Forwarded", user: "Traffic PS Clerk", notes: "Notice served for compounding or contest" }
    ]
  },
  {
    id: "case-5012-2022",
    caseNo: "5012/2022",
    title: "State vs. Gurpreet Singh & Ors. (POCSO)",
    caseType: "Criminal",
    statutesDetected: ["POCSO Act Sec 6", "Sec 376 IPC", "Sec 506 IPC"],
    inCustody: true,
    hasBailPending: true,
    isVulnerableGroup: true,
    yearsPending: 3.5,
    hasHigherCourtStay: true,
    status: "Under Review",
    filingDate: "2022-04-15",
    petitioner: "State & Child Welfare Committee",
    respondent: "Gurpreet Singh & 2 Ors.",
    courtroom: "Special POCSO Courtroom A",
    judgeName: "Hon'ble Special Judge Sunita Murthy",
    nextHearingDate: "2026-11-10",
    description: "High sensitivity fast-track trial. Accused lodged in judicial custody for 42 months. In-camera deposition of child witness complete; pending defense cross-examination.",
    attachedDocuments: [
      { name: "Victim_Statement_Sec164_CrPC.pdf", size: "1.9 MB", type: "application/pdf", uploadedAt: "2022-04-18" },
      { name: "Forensic_DNA_Match_Report.pdf", size: "5.5 MB", type: "application/pdf", uploadedAt: "2022-09-03" }
    ],
    auditHistory: [
      { id: "aud-10", timestamp: "2022-04-15 09:15", action: "Special Court Cognizance", user: "Court Clerk", notes: "Protective order issued" }
    ]
  },
  {
    id: "case-1190-2020",
    caseNo: "1190/2020",
    title: "Senior Citizen Maintenance - Savitri Devi",
    caseType: "Family",
    statutesDetected: ["Maintenance & Welfare of Parents Act 2007", "Sec 125 CrPC"],
    inCustody: false,
    hasBailPending: false,
    isVulnerableGroup: true,
    yearsPending: 6,
    hasHigherCourtStay: false,
    status: "Pending",
    filingDate: "2020-01-14",
    petitioner: "Savitri Devi (Age 84)",
    respondent: "Sunil Verma & 2 Ors. (Sons)",
    courtroom: "Family Court 01",
    judgeName: "Hon'ble Judge A.C. Joshi",
    nextHearingDate: "2026-11-18",
    description: "Emergency maintenance petition by octogenarian widow abandoned without subsistence shelter. Unacceptable pendency delay of over 6 years in maintenance recovery.",
    attachedDocuments: [
      { name: "Medical_Hospitalization_Bills.pdf", size: "3.2 MB", type: "application/pdf", uploadedAt: "2020-01-14" },
      { name: "Affidavit_Pauperis.pdf", size: "820 KB", type: "application/pdf", uploadedAt: "2020-02-01" }
    ],
    auditHistory: [
      { id: "aud-11", timestamp: "2020-01-14 11:00", action: "Maintenance Petition Filed", user: "Legal Aid Counsel", notes: "Pro-bono state legal services" }
    ]
  },
  {
    id: "case-9411-2023",
    caseNo: "9411/2023",
    title: "Commercial Contract Breach - Apex Solar",
    caseType: "Civil",
    statutesDetected: ["Indian Contract Act Sec 73", "Arbitration Act Sec 9"],
    inCustody: false,
    hasBailPending: false,
    isVulnerableGroup: false,
    yearsPending: 1.5,
    hasHigherCourtStay: false,
    status: "Processed",
    filingDate: "2023-05-10",
    petitioner: "Apex Solar Power Ltd.",
    respondent: "Grid Transmission Corp.",
    courtroom: "Commercial Court 03",
    judgeName: "Hon'ble Justice K.R. Sundaram",
    nextHearingDate: "2026-12-14",
    description: "Commercial recovery claim arising from termination of 50MW solar turnkey EPC contract. Parties exploring conciliation under court-appointed mediator.",
    attachedDocuments: [
      { name: "EPC_Agreement_Annexures.pdf", size: "15.4 MB", type: "application/pdf", uploadedAt: "2023-05-12" }
    ],
    auditHistory: [
      { id: "aud-12", timestamp: "2023-05-10 14:00", action: "Commercial Suit Filed", user: "Advocate T. Sen", notes: "Pre-institution mediation exhausted" }
    ]
  },
  {
    id: "case-4412-2021",
    caseNo: "4412/2021",
    title: "State vs. Farooq & Anr. (Armed Robbery)",
    caseType: "Criminal",
    statutesDetected: ["Sec 392 IPC", "Sec 397 IPC", "Arms Act Sec 27"],
    inCustody: true,
    hasBailPending: false,
    isVulnerableGroup: false,
    yearsPending: 4.8,
    hasHigherCourtStay: false,
    status: "Under Review",
    filingDate: "2021-02-28",
    petitioner: "State of Delhi",
    respondent: "Farooq Ahmed & Rizwan Khan",
    courtroom: "Courtroom 06 (Sessions Court)",
    judgeName: "Hon'ble Additional Sessions Judge M.K. Roy",
    nextHearingDate: "2026-11-19",
    description: "Trial for highway armed dacoity and firearm discharge. Accused undertrials in Tihar Central Jail since February 2021 awaiting ballistic expert witness testimony.",
    attachedDocuments: [
      { name: "Recovery_Memo_Weapons.pdf", size: "2.1 MB", type: "application/pdf", uploadedAt: "2021-03-01" }
    ],
    auditHistory: [
      { id: "aud-13", timestamp: "2021-02-28 16:20", action: "Charges Framed", user: "Bench Clerk", notes: "Both accused pleaded not guilty" }
    ]
  },
  {
    id: "case-6102-2024",
    caseNo: "6102/2024",
    title: "Municipal Encroachment - Green Park RWA",
    caseType: "Civil",
    statutesDetected: ["Municipal Corporation Act Sec 343", "Public Premises Act"],
    inCustody: false,
    hasBailPending: false,
    isVulnerableGroup: false,
    yearsPending: 0.3,
    hasHigherCourtStay: false,
    status: "Pending",
    filingDate: "2024-08-01",
    petitioner: "Green Park Residents Welfare Association",
    respondent: "Municipal Corporation & 12 Commercial Vendors",
    courtroom: "Civil Court 05",
    judgeName: "Civil Judge Senior Division Neeraj Kapoor",
    nextHearingDate: "2026-12-19",
    description: "Petition seeking removal of unauthorized commercial food stalls from public sidewalk and designated green belt buffer zone.",
    attachedDocuments: [
      { name: "Photographic_Encroachment_Evidence.pdf", size: "7.8 MB", type: "application/pdf", uploadedAt: "2024-08-02" }
    ],
    auditHistory: [
      { id: "aud-14", timestamp: "2024-08-01 10:15", action: "Plaint Registered", user: "Clerk O. Singh", notes: "Notice issued to Municipal ward officer" }
    ]
  },
  {
    id: "case-3901-2022",
    caseNo: "3901/2022",
    title: "Highway Bypass Acquisition - District Rewari",
    caseType: "Land Acquisition",
    statutesDetected: ["Land Acquisition Act 2013 Sec 26", "National Highways Act 1956"],
    inCustody: false,
    hasBailPending: false,
    isVulnerableGroup: false,
    yearsPending: 3.2,
    hasHigherCourtStay: false,
    status: "Pending",
    filingDate: "2022-09-05",
    petitioner: "Ch. Balwan Singh & 38 Landowners",
    respondent: "National Highways Authority of India (NHAI)",
    courtroom: "Courtroom 02 (Land Acquisition Reference Court)",
    judgeName: "Hon'ble Judge R.K. Bhargava",
    nextHearingDate: "2026-11-22",
    description: "Reference petition for enhancement of agricultural land compensation acquired for 6-lane bypass corridor. Dispute over market value multiplier.",
    attachedDocuments: [
      { name: "NHAI_Acquisition_Notification_3D.pdf", size: "3.9 MB", type: "application/pdf", uploadedAt: "2022-09-08" }
    ],
    auditHistory: [
      { id: "aud-15", timestamp: "2022-09-05 13:00", action: "Reference Transferred", user: "Collector Office", notes: "Sec 64 reference transmitted" }
    ]
  },
  {
    id: "case-1899-2021",
    caseNo: "1899/2021",
    title: "State vs. Tariq & 3 Ors. (Kidnapping for Ransom)",
    caseType: "Criminal",
    statutesDetected: ["Sec 364A IPC", "Sec 120B IPC", "POCSO Act Sec 5"],
    inCustody: true,
    hasBailPending: true,
    isVulnerableGroup: true,
    yearsPending: 4.1,
    hasHigherCourtStay: true,
    status: "Pending",
    filingDate: "2021-04-19",
    petitioner: "State of Delhi & Child Guardian",
    respondent: "Tariq Mahmood & 3 Ors.",
    courtroom: "Courtroom 07 (Fast-Track Criminal Court)",
    judgeName: "Hon'ble Justice Manmohan Singhal",
    nextHearingDate: "2026-11-11",
    description: "Trial for abduction and ransom demands involving a 9-year-old child victim. Accused in custody for over 4 years; defense has repeatedly changed counsels causing procedural delay.",
    attachedDocuments: [
      { name: "Call_Detail_Record_Tower_Analysis.pdf", size: "9.2 MB", type: "application/pdf", uploadedAt: "2021-05-02" },
      { name: "Child_Medical_Examination.pdf", size: "2.1 MB", type: "application/pdf", uploadedAt: "2021-04-20" }
    ],
    auditHistory: [
      { id: "aud-16", timestamp: "2021-04-19 15:45", action: "FIR Cognizance", user: "Duty Magistrate", notes: "Remand granted to judicial custody" },
      { id: "aud-17", timestamp: "2026-10-15 11:00", action: "High Court Fast Track Notice", user: "Registrar", notes: "Targeted for Q4 disposal" }
    ]
  }
];

