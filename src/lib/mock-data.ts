import type {
  AppointmentRecord,
  AuditLogEntry,
  AuthRole,
  DiagnosisRecord,
  DiaryCategory,
  DiaryEntry,
  LabReport,
  PassiveVitalDay,
  PatientProfile,
  PreviousMedication,
  RedFlagAlert,
} from "./types";

export interface DemoAccount {
  role: AuthRole;
  roleLabel: string;
  name: string;
  identifier: string;
  password: string;
  departmentOrRelation: string;
  description: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "patient",
    roleLabel: "ผู้ป่วย (Patient)",
    name: "นภาวรรณ สุขสันต์",
    identifier: "patient@medline.th",
    password: "password123",
    departmentOrRelation: "HN ML-2026-0841",
    description: "บันทึกอาการประจำวัน สแกนใบผลตรวจ ตั้งค่า PDPA และเปิด Medical Mode",
  },
  {
    role: "doctor",
    roleLabel: "แพทย์ (Doctor)",
    name: "พญ. ศิริพร วัฒนกุล",
    identifier: "doctor@medline.th",
    password: "password123",
    departmentOrRelation: "อายุรกรรม · รพ.รามาธิบดี",
    description: "อ่านเอกสารสรุป 1 หน้า A4 ไทม์ไลน์ AI และประวัติยาข้ามโรงพยาบาล",
  },
  {
    role: "caregiver",
    roleLabel: "ผู้ดูแล (Caregiver)",
    name: "ธนพล สุขสันต์",
    identifier: "caregiver@medline.th",
    password: "password123",
    departmentOrRelation: "ผู้ดูแลคุณสมชาย สุขสันต์ (68 ปี)",
    description: "ติดตามค่าความดัน การทานยา และช่วยบันทึกอาการแทนผู้สูงอายุ",
  },
  {
    role: "admin",
    roleLabel: "ผู้ดูแลระบบ (Admin)",
    name: "วรพจน์ ธรรมรักษ์",
    identifier: "admin@medline.th",
    password: "password123",
    departmentOrRelation: "System Audit & PDPA Officer",
    description: "ตรวจสอบ Audit Logs การเข้าถึงข้อมูล สถานะ Red Flags และความปลอดภัยระบบ",
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "aud-004",
    actorRole: "patient",
    actorName: "นภาวรรณ สุขสันต์",
    action: "PDPA_VISIBILITY_UPDATE",
    target: "ent-102 (บันทึกประจำเดือน)",
    detail: "ตั้งค่าซ่อนรายการส่วนตัวไม่ให้แสดงในหน้าแพทย์ตามสิทธิ์ PDPA",
    createdAt: "2026-12-26T08:32:00.000Z",
  },
  {
    id: "aud-003",
    actorRole: "doctor",
    actorName: "พญ. ศิริพร วัฒนกุล",
    action: "A4_SUMMARY_VIEW",
    target: "HN ML-2026-0841",
    detail: "เข้าดูเอกสารสรุป 1 หน้า A4 หลังผู้ป่วยยืนยันรหัส NFC PIN",
    createdAt: "2026-12-26T08:15:00.000Z",
  },
  {
    id: "aud-002",
    actorRole: "caregiver",
    actorName: "ธนพล สุขสันต์",
    action: "CAREGIVER_LOG_CREATE",
    target: "HN ML-2026-0219 (สมชาย สุขสันต์)",
    detail: "บันทึกการทานยาลดความดันและค่าความดันเช้า 136/84 mmHg แทนผู้ป่วย",
    createdAt: "2026-12-26T07:46:00.000Z",
  },
  {
    id: "aud-001",
    actorRole: "admin",
    actorName: "วรพจน์ ธรรมรักษ์",
    action: "SYSTEM_PDPA_CHECK",
    target: "Supabase PHR Cluster (sin1)",
    detail: "ตรวจสอบสถานะความยินยอม PDPA และบันทึกการสำรองข้อมูลประจำวัน",
    createdAt: "2026-12-26T07:00:00.000Z",
  },
];

export const CATEGORY_LABELS: Record<DiaryCategory, string> = {
  symptom: "อาการทั่วไป",
  injury: "อุบัติเหตุ / บาดเจ็บ",
  menstrual: "รอบเดือน",
  lifestyle: "พฤติกรรม / การนอน",
  medication: "การใช้ยา",
};

export const INITIAL_PATIENT: PatientProfile = {
  id: "PAT-0841",
  hn: "ML-2026-0841",
  fullName: "นภาวรรณ สุขสันต์",
  age: 34,
  gender: "หญิง",
  bloodType: "O Rh+",
  weightKg: 54,
  heightCm: 162,
  allergies: ["Penicillin (ผื่นลมพิษทั่วตัว)", "อาหารทะเลเปลือกแข็ง (ระดับเล็กน้อย)"],
  chronicConditions: ["ไมเกรน (Migraine without aura)", "ภูมิแพ้อากาศ (Allergic Rhinitis)"],
  emergencyContact: {
    name: "ธนพล สุขสันต์",
    relation: "น้องชาย",
    phone: "089-412-7731",
  },
  pdpaConsentAccepted: true,
  pdpaConsentDate: "2026-12-01",
};

export const INITIAL_DIARY_ENTRIES: DiaryEntry[] = [
  {
    id: "ent-105",
    date: "2026-12-26",
    time: "08:30",
    category: "symptom",
    title: "ปวดศีรษะตุบๆ คลื่นไส้เล็กน้อย",
    rawNote:
      "ตื่นมาปวดหัวด้านขวาตุบๆ ตั้งแต่เช้า หลังเมื่อวานลื่นตกบันไดหน้าบ้าน มีเวียนหัวเวลาลุกเร็ว",
    clinicalSummary:
      "Throbbing right-sided headache with mild nausea and positional dizziness (24h post-fall). Recommend neurological screening.",
    severity: 4,
    tags: ["ปวดหัวรุนแรง", "หลังล้ม", "เวียนหัว"],
    visibleToDoctor: true,
    recordedBy: "patient",
    isRedFlag: true,
  },
  {
    id: "ent-104",
    date: "2026-12-25",
    time: "19:15",
    category: "injury",
    title: "ลื่นตกบันได 2 ขั้น ศีรษะกระแทกผนังเบาๆ",
    rawNote:
      "เดินลงบันไดตอนฝนตก ลื่นล้มก้นกระแทกและหัวไปชนขอบผนัง ไม่สลบ แต่รู้สึกมึนๆ ประมาณ 10 นาที",
    clinicalSummary:
      "Minor fall down 2 steps with mild head impact against wall. No loss of consciousness (LOC). Transient dizziness for 10 mins.",
    severity: 3,
    tags: ["ตกบันได", "กระแทกศีรษะ"],
    visibleToDoctor: true,
    recordedBy: "patient",
  },
  {
    id: "ent-103",
    date: "2026-12-23",
    time: "21:40",
    category: "symptom",
    title: "น้ำมูกใส คัดจมูกช่วงค่ำ",
    rawNote:
      "อากาศเย็นลง เริ่มมีน้ำมูกใสและจามติดกันหลายครั้ง กินยาแก้แพ้ Cetirizine 10mg 1 เม็ดก่อนนอน",
    clinicalSummary:
      "Clear rhinorrhea and paroxysmal sneezing triggered by cold air; consistent with allergic rhinitis. Self-medicated with Cetirizine 10 mg.",
    severity: 2,
    tags: ["น้ำมูกไหล", "ภูมิแพ้"],
    visibleToDoctor: true,
    recordedBy: "patient",
  },
  {
    id: "ent-102",
    date: "2026-12-20",
    time: "09:10",
    category: "menstrual",
    title: "ประจำเดือนมาวันแรก ปวดท้องน้อยระดับปานกลาง",
    rawNote:
      "ประจำเดือนมาตรงรอบ (29 วัน) ปวดหน่วงท้องน้อยช่วงเช้า ประคบร้อนแล้วดีขึ้น",
    clinicalSummary:
      "LMP Day 1 (regular 29-day cycle) with moderate dysmenorrhea, relieved by warm compress.",
    severity: 2,
    tags: ["ประจำเดือน"],
    visibleToDoctor: false,
    recordedBy: "patient",
  },
  {
    id: "ent-101",
    date: "2026-12-18",
    time: "07:20",
    category: "lifestyle",
    title: "นอนหลับไม่สนิท 4.5 ชั่วโมง",
    rawNote: "ทำงานดึกและดื่มกาแฟตอนบ่าย 3 ทำให้หลับยาก ตื่นมากลางดึก 2 รอบ",
    clinicalSummary:
      "Sleep deprivation (4.5 hrs) with sleep maintenance insomnia following late afternoon caffeine intake.",
    severity: 2,
    tags: ["นอนน้อย", "คาเฟอีน"],
    visibleToDoctor: true,
    recordedBy: "patient",
  },
];

export const INITIAL_LAB_REPORTS: LabReport[] = [
  {
    id: "lab-01",
    title: "ตรวจความสมบูรณ์ของเม็ดเลือดและน้ำตาล (CBC & FBS)",
    hospital: "โรงพยาบาลรามาธิบดี",
    date: "2026-11-14",
    aiSummary:
      "ค่าเม็ดเลือดแดงและเม็ดเลือดขาวอยู่ในเกณฑ์ปกติ ระดับน้ำตาลหลังอดอาหารปกติ มีไขมัน LDL สูงกว่าเกณฑ์เล็กน้อย แนะนำคุมอาหารมันและตรวจติดตามใน 6 เดือน",
    visibleToDoctor: true,
    metrics: [
      {
        name: "Hemoglobin (Hb)",
        value: "12.8",
        unit: "g/dL",
        referenceRange: "12.0 - 15.5",
        status: "normal",
      },
      {
        name: "White Blood Cell (WBC)",
        value: "6.4",
        unit: "10^3/uL",
        referenceRange: "4.5 - 11.0",
        status: "normal",
      },
      {
        name: "Fasting Blood Sugar",
        value: "92",
        unit: "mg/dL",
        referenceRange: "70 - 99",
        status: "normal",
      },
      {
        name: "LDL Cholesterol",
        value: "138",
        unit: "mg/dL",
        referenceRange: "< 130",
        status: "high",
      },
    ],
  },
];

export const SAMPLE_SCANNABLE_LABS: Omit<LabReport, "id" | "visibleToDoctor">[] = [
  {
    title: "ตรวจการทำงานของตับและไต (LFT & Renal Panel)",
    hospital: "โรงพยาบาลศิริราช",
    date: "2026-12-22",
    aiSummary:
      "ค่าการทำงานของไต (eGFR 104) และเอนไซม์ตับ (AST/ALT) อยู่ในเกณฑ์ปกติทั้งหมด ไม่พบภาวะตับอักเสบหรือไตเสื่อม",
    metrics: [
      {
        name: "Creatinine",
        value: "0.74",
        unit: "mg/dL",
        referenceRange: "0.55 - 1.02",
        status: "normal",
      },
      {
        name: "eGFR",
        value: "104",
        unit: "mL/min",
        referenceRange: "> 90",
        status: "normal",
      },
      {
        name: "AST (SGOT)",
        value: "21",
        unit: "U/L",
        referenceRange: "10 - 35",
        status: "normal",
      },
      {
        name: "ALT (SGPT)",
        value: "19",
        unit: "U/L",
        referenceRange: "10 - 35",
        status: "normal",
      },
    ],
  },
  {
    title: "ตรวจระดับน้ำตาลสะสมและไทรอยด์ (HbA1c & TSH)",
    hospital: "คลินิกเวชกรรมพญาไท",
    date: "2026-12-24",
    aiSummary:
      "ค่าน้ำตาลสะสม HbA1c ปกติ (5.3%) ค่าฮอร์โมนไทรอยด์ TSH อยู่ในเกณฑ์มาตรฐาน พบระดับวิตามินดีต่ำกว่าเกณฑ์เล็กน้อย",
    metrics: [
      {
        name: "HbA1c",
        value: "5.3",
        unit: "%",
        referenceRange: "4.0 - 5.6",
        status: "normal",
      },
      {
        name: "TSH",
        value: "1.85",
        unit: "mIU/L",
        referenceRange: "0.40 - 4.00",
        status: "normal",
      },
      {
        name: "25-OH Vitamin D",
        value: "24.2",
        unit: "ng/mL",
        referenceRange: "30.0 - 100.0",
        status: "low",
      },
    ],
  },
];

export const PASSIVE_VITALS_7D: PassiveVitalDay[] = [
  { dateLabel: "20 ธ.ค.", sleepHours: 6.8, heartRateBpm: 72, steps: 6420, bodyTempC: 36.5 },
  { dateLabel: "21 ธ.ค.", sleepHours: 7.4, heartRateBpm: 70, steps: 8150, bodyTempC: 36.6 },
  { dateLabel: "22 ธ.ค.", sleepHours: 6.2, heartRateBpm: 74, steps: 5890, bodyTempC: 36.6 },
  { dateLabel: "23 ธ.ค.", sleepHours: 6.5, heartRateBpm: 76, steps: 4920, bodyTempC: 36.8 },
  { dateLabel: "24 ธ.ค.", sleepHours: 7.1, heartRateBpm: 73, steps: 7340, bodyTempC: 36.6 },
  { dateLabel: "25 ธ.ค.", sleepHours: 5.4, heartRateBpm: 84, steps: 3210, bodyTempC: 36.9 },
  { dateLabel: "26 ธ.ค.", sleepHours: 5.1, heartRateBpm: 88, steps: 1840, bodyTempC: 37.1 },
];

export const DIAGNOSIS_HISTORY_V15: DiagnosisRecord[] = [
  {
    id: "dx-01",
    date: "2026-11-14",
    time: "10:25",
    hospital: "โรงพยาบาลรามาธิบดี",
    doctorName: "พญ. ศิริพร วัฒนกุล (อายุรกรรม)",
    icd10: "G43.0",
    diagnosis: "Migraine without aura (ไมเกรนชนิดไม่มีอาการเตือน)",
    plan: "หลีกเลี่ยงการอดนอนและคาเฟอีนช่วงบ่าย ทาน Sumatriptan เฉพาะเมื่อปวดรุนแรง",
  },
  {
    id: "dx-02",
    date: "2026-08-03",
    time: "14:10",
    hospital: "โรงพยาบาลศิริราช",
    doctorName: "นพ. กิตติพงษ์ แสงทอง (โสต ศอ นาสิก)",
    icd10: "J30.4",
    diagnosis: "Allergic Rhinitis (เยื่อบุจมูกอักเสบจากภูมิแพ้)",
    plan: "ล้างจมูกด้วยน้ำเกลือและใช้ Cetirizine 10 mg เมื่อมีอาการ",
  },
];

export const APPOINTMENTS_V2: AppointmentRecord[] = [
  {
    id: "apt-01",
    date: "2027-01-12",
    time: "09:00",
    hospital: "โรงพยาบาลรามาธิบดี",
    department: "คลินิกประสาทวิทยา",
    doctorName: "พญ. ศิริพร วัฒนกุล",
    note: "ติดตามอาการไมเกรนและประเมินผลหลังปรับพฤติกรรมการนอน",
  },
  {
    id: "apt-02",
    date: "2027-05-15",
    time: "08:30",
    hospital: "โรงพยาบาลรามาธิบดี",
    department: "ตรวจสุขภาพประจำปี",
    doctorName: "ทีมอายุรกรรมทั่วไป",
    note: "งดน้ำและอาหาร 8-10 ชั่วโมงเพื่อตรวจติดตามระดับไขมัน LDL",
  },
];

export const PREVIOUS_MEDICATIONS_V2: PreviousMedication[] = [
  {
    id: "med-01",
    name: "Sumatriptan 50 mg",
    dosage: "1 เม็ด เมื่อมีอาการปวดไมเกรนรุนแรง (ไม่เกิน 2 เม็ด/วัน)",
    prescribedBy: "พญ. ศิริพร วัฒนกุล",
    hospital: "โรงพยาบาลรามาธิบดี",
    date: "2026-11-14",
    status: "active",
  },
  {
    id: "med-02",
    name: "Cetirizine 10 mg",
    dosage: "1 เม็ด วันละ 1 ครั้ง ก่อนนอนเมื่อมีอาการคัดจมูก/น้ำมูกใส",
    prescribedBy: "นพ. กิตติพงษ์ แสงทอง",
    hospital: "โรงพยาบาลศิริราช",
    date: "2026-08-03",
    status: "active",
  },
  {
    id: "med-03",
    name: "Paracetamol 500 mg",
    dosage: "1 เม็ด ทุก 6 ชั่วโมงเมื่อมีอาการปวดหรือมีไข้",
    prescribedBy: "นพ. ปริญญา ใจตรง",
    hospital: "คลินิกเวชกรรมพญาไท",
    date: "2026-06-19",
    status: "completed",
  },
];

export const CAREGIVER_DEPENDENT = {
  fullName: "สมชาย สุขสันต์",
  relation: "บิดา",
  age: 68,
  hn: "ML-2026-0219",
  bloodType: "O Rh+",
  conditions: ["ความดันโลหิตสูง (HTN)", "เบาหวานชนิดที่ 2 (T2DM)"],
  allergies: ["Sulfa drugs"],
  hospitals: ["โรงพยาบาลศิริราช", "โรงพยาบาลรามาธิบดี"],
  todayBp: "136/84 mmHg",
  todaySugar: "118 mg/dL",
  medsTakenToday: "2 / 3 มื้อ",
  nextAppointment: "2027-01-08 08:30 — รพ.ศิริราช (คลินิกเบาหวาน)",
};

export const INITIAL_DEPENDENT_ENTRIES: DiaryEntry[] = [
  {
    id: "dep-01",
    date: "2026-12-26",
    time: "07:45",
    category: "medication",
    title: "ทานยาลดความดันและยาเบาหวานมื้อเช้าแล้ว",
    rawNote: "วัดความดันตอนเช้าได้ 136/84 mmHg ไม่มีอาการเวียนหัว เดินออกกำลังกายรอบบ้าน 15 นาที",
    clinicalSummary:
      "Morning antihypertensive and oral hypoglycemic agents taken. Home BP 136/84 mmHg. Tolerated 15-min walk without dizziness.",
    severity: 1,
    tags: ["ความดันปกติ", "ทานยาครบ"],
    visibleToDoctor: true,
    recordedBy: "caregiver",
  },
  {
    id: "dep-02",
    date: "2026-12-24",
    time: "16:20",
    category: "symptom",
    title: "บ่นชาปลายเท้าเล็กน้อยช่วงเย็น",
    rawNote: "หลังนั่งนานๆ รู้สึกชาปลายนิ้วเท้าทั้งสองข้าง ประมาณ 20 นาทีแล้วดีขึ้น",
    clinicalSummary:
      "Transient bilateral distal foot paresthesia lasting 20 mins after prolonged sitting. Monitor for diabetic peripheral neuropathy.",
    severity: 2,
    tags: ["ชาปลายเท้า", "เบาหวาน"],
    visibleToDoctor: true,
    recordedBy: "caregiver",
  },
];

/**
 * Rule-based AI simulation for Red Flag Detection (per PDF 2).
 */
export function detectRedFlags(entries: DiaryEntry[]): RedFlagAlert[] {
  const alerts: RedFlagAlert[] = [];
  const combinedText = entries
    .slice(0, 5)
    .map((e) => `${e.title} ${e.rawNote} ${e.tags.join(" ")}`)
    .join(" ")
    .toLowerCase();

  const hasFall =
    combinedText.includes("ล้ม") ||
    combinedText.includes("ตกบันได") ||
    combinedText.includes("กระแทกศีรษะ");
  const hasSevereHeadache =
    combinedText.includes("ปวดหัว") ||
    combinedText.includes("ปวดศีรษะ") ||
    combinedText.includes("เวียนหัว");

  if (hasFall && hasSevereHeadache) {
    const matched = entries
      .filter((e) =>
        `${e.title} ${e.rawNote}`.match(/ล้ม|ตกบันได|ปวดหัว|ปวดศีรษะ|กระแทก/i)
      )
      .map((e) => e.id);
    alerts.push({
      id: "rf-head-trauma",
      severity: "high",
      title: "ตรวจพบอาการเสี่ยง: ปวดศีรษะหลังอุบัติเหตุล้มกระแทก",
      reason:
        "พบประวัติลื่นตกบันไดร่วมกับอาการปวดศีรษะตุบๆ และเวียนศีรษะภายใน 48 ชั่วโมง ซึ่งอาจต้องประเมินภาวะกระทบกระเทือนทางสมอง (Concussion)",
      recommendation: "ควรพบแพทย์เพื่อตรวจประเมินทางระบบประสาทโดยเร็ว",
      triggeredByEntryIds: matched,
    });
  }

  const hasFever = combinedText.includes("ไข้") || combinedText.includes("ตัวร้อน");
  const hasHighHrOrDyspnea =
    combinedText.includes("หอบ") ||
    combinedText.includes("หายใจลำบาก") ||
    combinedText.includes("หัวใจเต้นเร็ว") ||
    combinedText.includes("ใจสั่น");

  if (hasFever && hasHighHrOrDyspnea) {
    const matched = entries
      .filter((e) => `${e.title} ${e.rawNote}`.match(/ไข้|หอบ|หายใจ|ใจสั่น|หัวใจ/i))
      .map((e) => e.id);
    alerts.push({
      id: "rf-cardiopulm",
      severity: "high",
      title: "ตรวจพบอาการเสี่ยง: ไข้ร่วมกับอาการหอบหรือหัวใจเต้นเร็ว",
      reason:
        "กลุ่มอาการไข้ร่วมกับอัตราการเต้นหัวใจสูงหรือหายใจลำบาก อาจบ่งชี้การติดเชื้อรุนแรงหรือภาวะระบบทางเดินหายใจ",
      recommendation: "ควรพบแพทย์หรือเข้ารับการประเมินที่ห้องฉุกเฉินทันที",
      triggeredByEntryIds: matched,
    });
  }

  return alerts;
}

/**
 * Generates standardized clinical phrasing from a patient's free-text note.
 */
export function generateClinicalSummary(
  category: DiaryCategory,
  title: string,
  rawNote: string,
  severity: number
): string {
  const sevLabel =
    severity >= 4 ? "Severe" : severity === 3 ? "Moderate" : "Mild";
  const text = `${title} ${rawNote}`;

  if (text.match(/ไข้/) && text.match(/หอบ|ใจสั่น|หัวใจ/)) {
    return `${sevLabel} febrile episode accompanied by dyspnea/tachycardia. Red flag criteria met — immediate clinical evaluation advised.`;
  }
  if (text.match(/ล้ม|ตกบันได/) && text.match(/ปวดหัว|ปวดศีรษะ/)) {
    return `${sevLabel} post-traumatic headache following fall. Recommend neurological assessment to rule out intracranial injury.`;
  }
  if (category === "menstrual") {
    return `Menstrual cycle log (${sevLabel.toLowerCase()} symptoms): ${title}.`;
  }
  if (category === "medication") {
    return `Medication adherence note: ${title}.`;
  }
  return `${sevLabel} ${CATEGORY_LABELS[category]} reported: ${title}. Patient notes: "${rawNote.slice(0, 100)}"`;
}
