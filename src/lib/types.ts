export type AuthRole = "patient" | "doctor" | "caregiver" | "admin";

export type UserRole = "patient" | "doctor" | "caregiver" | "nfc" | "admin";

export interface AuthSession {
  role: AuthRole;
  name: string;
  identifier: string;
  departmentOrRelation: string;
  loggedInAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorRole: AuthRole;
  actorName: string;
  action: string;
  target: string;
  detail: string;
  createdAt: string;
}

export type PatientTab = "diary" | "scanner" | "profile" | "medical-mode";

export type DiaryCategory =
  | "symptom"
  | "injury"
  | "menstrual"
  | "lifestyle"
  | "medication";

export interface DiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  category: DiaryCategory;
  title: string;
  rawNote: string;
  clinicalSummary: string;
  severity: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  visibleToDoctor: boolean;
  recordedBy: "patient" | "caregiver";
  isRedFlag?: boolean;
}

export interface LabMetric {
  name: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: "normal" | "high" | "low";
}

export interface LabReport {
  id: string;
  title: string;
  hospital: string;
  date: string;
  aiSummary: string;
  metrics: LabMetric[];
  visibleToDoctor: boolean;
}

export interface PassiveVitalDay {
  dateLabel: string;
  sleepHours: number;
  heartRateBpm: number;
  steps: number;
  bodyTempC: number;
}

export interface DiagnosisRecord {
  id: string;
  date: string;
  time: string;
  hospital: string;
  doctorName: string;
  icd10: string;
  diagnosis: string;
  plan: string;
}

export interface AppointmentRecord {
  id: string;
  date: string;
  time: string;
  hospital: string;
  department: string;
  doctorName: string;
  note: string;
}

export interface PreviousMedication {
  id: string;
  name: string;
  dosage: string;
  prescribedBy: string;
  hospital: string;
  date: string;
  status: "active" | "completed";
}

export interface PatientProfile {
  id: string;
  hn: string;
  fullName: string;
  age: number;
  gender: string;
  bloodType: string;
  weightKg: number;
  heightCm: number;
  allergies: string[];
  chronicConditions: string[];
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
  pdpaConsentAccepted: boolean;
  pdpaConsentDate: string;
  caregiverManaged?: boolean;
  caregiverRelation?: string;
  primaryHospital?: string;
  latestVitalNote?: string;
}

export interface RedFlagAlert {
  id: string;
  severity: "high" | "moderate";
  title: string;
  reason: string;
  recommendation: string;
  triggeredByEntryIds: string[];
}

export type TriageLevel = "green" | "yellow" | "red";

export interface TriageAssessment {
  level: TriageLevel;
  levelLabel: string;
  headline: string;
  reason: string;
  suggestedDepartment: string;
  watchOutFor: string;
}

export interface ClinicalFactHighlight {
  id: string;
  kind: "temporal" | "severity" | "allergy" | "vital";
  text: string;
}
