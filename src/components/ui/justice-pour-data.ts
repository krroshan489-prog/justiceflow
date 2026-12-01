export type CourtVessel = "demitasse" | "glass-mug" | "cup" | "tall-glass";

export type JudicialLiquid = "custody" | "severity" | "vulnerability" | "pendency" | "statutory";

export interface TriageLayer {
  type: JudicialLiquid;
  amount: number; // Fraction 0 to 1
  label: string;
}

export interface JudicialCaseItem {
  id: string;
  name: string;
  caseNo: string;
  subtitle: string;
  score: number;
  tier: "Urgent" | "High" | "Medium" | "Normal";
  description: string;
  vessel: CourtVessel;
  layers: TriageLayer[];
  seal?: "scales" | "none";
  foam?: number;
  blend?: number;
}

export interface JusticePourMenuProps {
  items?: JudicialCaseItem[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (id: string) => void;
  className?: string;
}

export const DEFAULT_JUDICIAL_ITEMS: JudicialCaseItem[] = [
  {
    id: "pocso-remand",
    name: "POCSO Child Remand",
    caseNo: "5012/2022",
    subtitle: "Score: 100 PTS · 42 Mos Custody",
    score: 100,
    tier: "High",
    description: "Accused undertrial in active jail remand, POCSO Sec 6 charges, minor victim",
    vessel: "tall-glass",
    layers: [
      { type: "custody", amount: 0.35, label: "Undertrial Custody (+35 pts)" },
      { type: "severity", amount: 0.25, label: "POCSO Heinous Offense (+25 pts)" },
      { type: "vulnerability", amount: 0.15, label: "Minor Child Victim (+15 pts)" },
      { type: "pendency", amount: 0.15, label: "3.5 Yrs Delay (+15 pts)" },
      { type: "statutory", amount: 0.10, label: "High Court Fast-Track (+10 pts)" },
    ],
    foam: 0.12,
    seal: "scales",
    blend: 0.25,
  },
  {
    id: "murder-trial",
    name: "State vs. Ramesh (302)",
    caseNo: "1042/2021",
    subtitle: "Score: 90 PTS · Urgent Bail Pending",
    score: 90,
    tier: "High",
    description: "Homicide trial undertrial remanded for 44 months with pending CrPC 439 bail",
    vessel: "glass-mug",
    layers: [
      { type: "custody", amount: 0.35, label: "Active Remand (+35 pts)" },
      { type: "severity", amount: 0.25, label: "Sec 302 IPC Homicide (+25 pts)" },
      { type: "vulnerability", amount: 0.15, label: "Vulnerable Dependent (+15 pts)" },
      { type: "pendency", amount: 0.15, label: "4 Yrs Backlog (+15 pts)" },
    ],
    foam: 0.08,
    seal: "scales",
    blend: 0.3,
  },
  {
    id: "child-custody",
    name: "Child Custody Crisis",
    caseNo: "3310/2022",
    subtitle: "Score: 85 PTS · High Court Expedited",
    score: 85,
    tier: "High",
    description: "Contested custody of 6yo asthmatic child under High Court time-bound disposal",
    vessel: "cup",
    layers: [
      { type: "severity", amount: 0.25, label: "Family Protection Crisis (+25 pts)" },
      { type: "vulnerability", amount: 0.25, label: "Minor Child Welfare (+25 pts)" },
      { type: "statutory", amount: 0.15, label: "Apex Fast-Track Mandate (+15 pts)" },
      { type: "pendency", amount: 0.20, label: "2 Yrs Systemic Delay (+20 pts)" },
    ],
    foam: 0.14,
    seal: "scales",
    blend: 0.4,
  },
  {
    id: "senior-citizen",
    name: "Senior Citizen Land Dispute",
    caseNo: "8891/2023",
    subtitle: "Score: 65 PTS · 84yo Pensioner",
    score: 65,
    tier: "Medium",
    description: "Property injunction filed by 84-year-old octogenarian destitute trustee",
    vessel: "glass-mug",
    layers: [
      { type: "vulnerability", amount: 0.25, label: "Senior Citizen Octogenarian (+25 pts)" },
      { type: "pendency", amount: 0.25, label: "3+ Yrs Pendency Delay (+25 pts)" },
      { type: "severity", amount: 0.15, label: "Civil Land Proceeding (+15 pts)" },
    ],
    foam: 0.05,
    blend: 0.6,
  },
  {
    id: "traffic-challan",
    name: "Summary Traffic Challan",
    caseNo: "7781/2024",
    subtitle: "Score: 25 PTS · Fresh Filing",
    score: 25,
    tier: "Normal",
    description: "Routine drunk-driving checkpoint challan, no remand, fresh filing < 1 yr",
    vessel: "demitasse",
    layers: [
      { type: "severity", amount: 0.15, label: "Sec 185 MV Act Offense (+15 pts)" },
      { type: "pendency", amount: 0.10, label: "Fresh Filing < 1 Yr (+10 pts)" },
    ],
    foam: 0.03,
    blend: 0.9,
  },
];

