import type {
  AppointmentRecord,
  AuditLogEntry,
  AuthRole,
  ClinicalFactHighlight,
  DiagnosisRecord,
  DiaryCategory,
  DiaryEntry,
  LabReport,
  PassiveVitalDay,
  PatientProfile,
  PreviousMedication,
  RedFlagAlert,
  TriageAssessment,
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
    roleLabel: "ผู้ป่วย",
    name: "นภาวรรณ สุขสันต์",
    identifier: "patient@medline.th",
    password: "password123",
    departmentOrRelation: "HN ML-2026-0841",
    description: "บันทึกอาการ สแกนผลตรวจ และตั้งค่า PDPA",
  },
  {
    role: "doctor",
    roleLabel: "แพทย์",
    name: "พญ. ศิริพร วัฒนกุล",
    identifier: "doctor@medline.th",
    password: "password123",
    departmentOrRelation: "อายุรกรรม · รพ.รามาธิบดี",
    description: "เลือกดูประวัติผู้ป่วยรายคน สรุป A4 และติดตามอาการ",
  },
  {
    role: "caregiver",
    roleLabel: "ผู้ดูแล",
    name: "ธนพล สุขสันต์",
    identifier: "caregiver@medline.th",
    password: "password123",
    departmentOrRelation: "ดูแลผู้ป่วย 3 คน",
    description: "ติดตามอาการและบันทึกข้อมูลแทนผู้สูงอายุหลายคน",
  },
  {
    role: "admin",
    roleLabel: "ผู้ดูแลระบบ (Admin)",
    name: "วรพจน์ ธรรมรักษ์",
    identifier: "admin@medline.th",
    password: "password123",
    departmentOrRelation: "System Audit & PDPA",
    description: "ตรวจสอบ Audit Logs สถานะ PDPA และภาพรวมระบบ",
  },
];

export const CATEGORY_LABELS: Record<DiaryCategory, string> = {
  symptom: "อาการทั่วไป",
  injury: "อุบัติเหตุ",
  menstrual: "รอบเดือน",
  lifestyle: "การนอน / พฤติกรรม",
  medication: "การใช้ยา",
};

export const INITIAL_PATIENTS: PatientProfile[] = [
  {
    id: "PAT-0841",
    hn: "ML-2026-0841",
    fullName: "นภาวรรณ สุขสันต์",
    age: 34,
    gender: "หญิง",
    bloodType: "O Rh+",
    weightKg: 54,
    heightCm: 162,
    allergies: ["Penicillin (ผื่นลมพิษ)", "อาหารทะเลเปลือกแข็ง"],
    chronicConditions: ["ไมเกรน", "ภูมิแพ้อากาศ"],
    emergencyContact: { name: "ธนพล สุขสันต์", relation: "น้องชาย", phone: "089-412-7731" },
    pdpaConsentAccepted: true,
    pdpaConsentDate: "2026-12-01",
    primaryHospital: "รพ.รามาธิบดี",
    latestVitalNote: "HR 88 bpm · นอน 5.1 ชม.",
  },
  {
    id: "PAT-0219",
    hn: "ML-2026-0219",
    fullName: "สมชาย สุขสันต์",
    age: 68,
    gender: "ชาย",
    bloodType: "O Rh+",
    weightKg: 67,
    heightCm: 169,
    allergies: ["Sulfa drugs"],
    chronicConditions: ["ความดันโลหิตสูง", "เบาหวานชนิดที่ 2"],
    emergencyContact: { name: "ธนพล สุขสันต์", relation: "บุตรชาย", phone: "089-412-7731" },
    pdpaConsentAccepted: true,
    pdpaConsentDate: "2026-11-18",
    caregiverManaged: true,
    caregiverRelation: "บิดา",
    primaryHospital: "รพ.ศิริราช",
    latestVitalNote: "BP 136/84 · น้ำตาล 118",
  },
  {
    id: "PAT-0304",
    hn: "ML-2026-0304",
    fullName: "มาลี วงศ์สุวรรณ",
    age: 72,
    gender: "หญิง",
    bloodType: "A Rh+",
    weightKg: 58,
    heightCm: 155,
    allergies: ["Aspirin (แน่นหน้าอก)"],
    chronicConditions: ["ข้อเข่าเสื่อม", "ไขมันในเลือดสูง"],
    emergencyContact: { name: "ธนพล สุขสันต์", relation: "หลานชาย", phone: "089-412-7731" },
    pdpaConsentAccepted: true,
    pdpaConsentDate: "2026-11-22",
    caregiverManaged: true,
    caregiverRelation: "คุณป้า",
    primaryHospital: "รพ.จุฬาลงกรณ์",
    latestVitalNote: "ไข้ 38.6°C · HR 112 bpm",
  },
  {
    id: "PAT-0512",
    hn: "ML-2026-0512",
    fullName: "กิตติศักดิ์ เจริญพร",
    age: 54,
    gender: "ชาย",
    bloodType: "B Rh+",
    weightKg: 76,
    heightCm: 173,
    allergies: ["ไม่มีประวัติแพ้ยา"],
    chronicConditions: ["หัวใจเต้นผิดจังหวะ (AF)", "ความดันโลหิตสูง"],
    emergencyContact: { name: "สุกัญญา เจริญพร", relation: "ภรรยา", phone: "081-735-2290" },
    pdpaConsentAccepted: true,
    pdpaConsentDate: "2026-12-05",
    primaryHospital: "รพ.รามาธิบดี",
    latestVitalNote: "BP 144/88 · HR 92 bpm",
  },
  {
    id: "PAT-0688",
    hn: "ML-2026-0688",
    fullName: "พิมพ์ชนก อารีรัตน์",
    age: 27,
    gender: "หญิง",
    bloodType: "AB Rh+",
    weightKg: 49,
    heightCm: 160,
    allergies: ["NSAIDs (Ibuprofen)"],
    chronicConditions: ["หอบหืด (Asthma)"],
    emergencyContact: { name: "อรุณี อารีรัตน์", relation: "มารดา", phone: "086-904-1182" },
    pdpaConsentAccepted: true,
    pdpaConsentDate: "2026-12-10",
    primaryHospital: "รพ.บำรุงราษฎร์",
    latestVitalNote: "SpO2 98% · พ่นยา 1 ครั้ง",
  },
  {
    id: "PAT-0745",
    hn: "ML-2026-0745",
    fullName: "ประเสริฐ พิทักษ์วงศ์",
    age: 79,
    gender: "ชาย",
    bloodType: "A Rh+",
    weightKg: 61,
    heightCm: 166,
    allergies: ["ไม่มีประวัติแพ้ยา"],
    chronicConditions: ["พาร์กินสันระยะเริ่มต้น", "ความดันโลหิตสูง"],
    emergencyContact: { name: "ธนพล สุขสันต์", relation: "ญาติผู้ดูแล", phone: "089-412-7731" },
    pdpaConsentAccepted: true,
    pdpaConsentDate: "2026-12-03",
    caregiverManaged: true,
    caregiverRelation: "คุณตา",
    primaryHospital: "รพ.ศิริราช",
    latestVitalNote: "BP 128/78 · เดินทรงตัวดี",
  },
];

export const INITIAL_PATIENT = INITIAL_PATIENTS[0];

export const INITIAL_ENTRIES_BY_PATIENT: Record<string, DiaryEntry[]> = {
  "PAT-0841": [
    {
      id: "ent-105",
      date: "2026-12-26",
      time: "08:30",
      category: "symptom",
      title: "ปวดศีรษะตุบๆ คลื่นไส้เล็กน้อย",
      rawNote: "ตื่นมาปวดหัวด้านขวาตุบๆ หลังเมื่อวานลื่นตกบันไดหน้าบ้าน เวียนหัวเวลาลุกเร็ว",
      clinicalSummary:
        "Throbbing right-sided headache with mild nausea and positional dizziness (24h post-fall). Recommend neurological screening.",
      severity: 4,
      tags: ["ปวดหัวรุนแรง", "หลังล้ม"],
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
      rawNote: "เดินลงบันไดตอนฝนตก ลื่นล้มก้นกระแทก หัวชนผนัง ไม่สลบ มึนประมาณ 10 นาที",
      clinicalSummary:
        "Fall down 2 steps with mild head impact. No loss of consciousness. Transient dizziness 10 mins.",
      severity: 3,
      tags: ["ตกบันได"],
      visibleToDoctor: true,
      recordedBy: "patient",
    },
    {
      id: "ent-103",
      date: "2026-12-23",
      time: "21:40",
      category: "symptom",
      title: "น้ำมูกใส คัดจมูกช่วงค่ำ",
      rawNote: "อากาศเย็นลง เริ่มมีน้ำมูกใส จามติดกัน กินยา Cetirizine 10mg ก่อนนอน",
      clinicalSummary:
        "Clear rhinorrhea and sneezing from cold air exposure. Self-medicated with Cetirizine 10 mg.",
      severity: 2,
      tags: ["ภูมิแพ้"],
      visibleToDoctor: true,
      recordedBy: "patient",
    },
    {
      id: "ent-102",
      date: "2026-12-20",
      time: "09:10",
      category: "menstrual",
      title: "ประจำเดือนมาวันแรก ปวดท้องน้อยปานกลาง",
      rawNote: "ประจำเดือนมาตรงรอบ 29 วัน ประคบร้อนแล้วดีขึ้น",
      clinicalSummary: "LMP Day 1 (29-day cycle) with moderate dysmenorrhea.",
      severity: 2,
      tags: ["ประจำเดือน"],
      visibleToDoctor: false,
      recordedBy: "patient",
    },
  ],
  "PAT-0219": [
    {
      id: "dep-01",
      date: "2026-12-26",
      time: "07:45",
      category: "medication",
      title: "ทานยาลดความดันและยาเบาหวานมื้อเช้าครบ",
      rawNote: "ความดันเช้า 136/84 mmHg น้ำตาลปลายนิ้ว 118 mg/dL เดินรอบบ้าน 15 นาที",
      clinicalSummary:
        "Morning antihypertensive & oral hypoglycemic taken. Home BP 136/84 mmHg, FBS 118 mg/dL.",
      severity: 1,
      tags: ["ทานยาครบ"],
      visibleToDoctor: true,
      recordedBy: "caregiver",
    },
    {
      id: "dep-02",
      date: "2026-12-24",
      time: "16:20",
      category: "symptom",
      title: "ชาปลายนิ้วเท้าทั้งสองข้างช่วงเย็น",
      rawNote: "หลังนั่งนานๆ มีอาการชาปลายเท้าประมาณ 20 นาทีแล้วดีขึ้น",
      clinicalSummary:
        "Transient bilateral distal foot paresthesia (20 mins). Monitor diabetic peripheral neuropathy.",
      severity: 2,
      tags: ["เบาหวาน"],
      visibleToDoctor: true,
      recordedBy: "caregiver",
    },
  ],
  "PAT-0304": [
    {
      id: "ent-304-1",
      date: "2026-12-26",
      time: "10:15",
      category: "symptom",
      title: "มีไข้สูง 38.6°C หัวใจเต้นเร็วและหายใจหอบ",
      rawNote: "เริ่มหนาวสั่นตั้งแต่เช้ามืด วัดไข้ 38.6°C ชีพจร 112 bpm บ่นเหนื่อยหอบเวลาลุกเดิน",
      clinicalSummary:
        "High fever (38.6°C) with tachycardia (112 bpm) and exertional dyspnea in 72yo female. Immediate evaluation advised.",
      severity: 4,
      tags: ["ไข้สูง", "หอบเหนื่อย"],
      visibleToDoctor: true,
      recordedBy: "caregiver",
      isRedFlag: true,
    },
    {
      id: "ent-304-2",
      date: "2026-12-22",
      time: "18:00",
      category: "symptom",
      title: "ปวดเข่าขวาเวลาขึ้นบันได",
      rawNote: "ปวดตึงข้อเข่าขวาหลังเดินตลาด ทายาคลายกล้ามเนื้อและพักขา",
      clinicalSummary: "Right knee osteoarthritis flare after prolonged walking.",
      severity: 2,
      tags: ["ข้อเข่าเสื่อม"],
      visibleToDoctor: true,
      recordedBy: "caregiver",
    },
  ],
  "PAT-0512": [
    {
      id: "ent-512-1",
      date: "2026-12-25",
      time: "22:10",
      category: "symptom",
      title: "ใจสั่นช่วงก่อนนอนประมาณ 5 นาที",
      rawNote: "รู้สึกหัวใจเต้นไม่สม่ำเสมอช่วงสั้นๆ วัดความดันได้ 144/88 mmHg นั่งพักแล้วหายเอง",
      clinicalSummary:
        "Brief palpitation episode (5 mins) before sleep. Home BP 144/88 mmHg. Known AF — monitor rhythm.",
      severity: 3,
      tags: ["ใจสั่น", "AF"],
      visibleToDoctor: true,
      recordedBy: "patient",
    },
    {
      id: "ent-512-2",
      date: "2026-12-21",
      time: "08:00",
      category: "medication",
      title: "ทานยาละลายลิ่มเลือดและยาลดความดันตรงเวลา",
      rawNote: "ไม่มีจุดจ้ำเลือดตามตัว ไม่มีเลือดออกตามไรฟัน",
      clinicalSummary: "Anticoagulant & antihypertensive adherent. No bleeding signs.",
      severity: 1,
      tags: ["ทานยาครบ"],
      visibleToDoctor: true,
      recordedBy: "patient",
    },
  ],
  "PAT-0688": [
    {
      id: "ent-688-1",
      date: "2026-12-25",
      time: "07:30",
      category: "symptom",
      title: "ไอแห้งและแน่นหน้าอกเล็กน้อยช่วงเช้า",
      rawNote: "ค่าฝุ่น PM2.5 สูง พ่นยาขยายหลอดลม 1 ครั้งแล้วอาการดีขึ้นภายใน 10 นาที",
      clinicalSummary:
        "Mild morning dry cough and chest tightness triggered by PM2.5. Relieved promptly with 1 puff SABA.",
      severity: 2,
      tags: ["หอบหืด"],
      visibleToDoctor: true,
      recordedBy: "patient",
    },
  ],
  "PAT-0745": [
    {
      id: "ent-745-1",
      date: "2026-12-26",
      time: "09:00",
      category: "medication",
      title: "ทานยาพาร์กินสันมื้อเช้าตรงเวลา มือสั่นลดลง",
      rawNote: "ความดัน 128/78 mmHg ทานอาหารเช้าได้ปกติ ไม่มีอาการสำลัก",
      clinicalSummary:
        "Levodopa morning dose taken on schedule. Resting tremor well controlled; no dysphagia.",
      severity: 1,
      tags: ["พาร์กินสัน"],
      visibleToDoctor: true,
      recordedBy: "caregiver",
    },
    {
      id: "ent-745-2",
      date: "2026-12-23",
      time: "15:30",
      category: "lifestyle",
      title: "เดินทรงตัวช้าลงเล็กน้อยช่วงบ่าย",
      rawNote: "ช่วงก่อนถึงมื้อยาบ่าย เดินก้าวสั้นลงเล็กน้อย หลังทานยาแล้วเดินคล่องขึ้น",
      clinicalSummary: "Mild wearing-off bradykinesia prior to afternoon dose.",
      severity: 2,
      tags: ["การทรงตัว"],
      visibleToDoctor: true,
      recordedBy: "caregiver",
    },
  ],
};

export const INITIAL_DIARY_ENTRIES = INITIAL_ENTRIES_BY_PATIENT["PAT-0841"];
export const INITIAL_DEPENDENT_ENTRIES = INITIAL_ENTRIES_BY_PATIENT["PAT-0219"];

export const INITIAL_LABS_BY_PATIENT: Record<string, LabReport[]> = {
  "PAT-0841": [
    {
      id: "lab-01",
      title: "ตรวจความสมบูรณ์ของเม็ดเลือดและน้ำตาล (CBC & FBS)",
      hospital: "โรงพยาบาลรามาธิบดี",
      date: "2026-11-14",
      aiSummary: "เม็ดเลือดและน้ำตาลปกติ ไขมัน LDL สูงกว่าเกณฑ์เล็กน้อย (138 mg/dL)",
      visibleToDoctor: true,
      metrics: [
        { name: "Hemoglobin (Hb)", value: "12.8", unit: "g/dL", referenceRange: "12.0 - 15.5", status: "normal" },
        { name: "WBC", value: "6.4", unit: "10^3/uL", referenceRange: "4.5 - 11.0", status: "normal" },
        { name: "Fasting Blood Sugar", value: "92", unit: "mg/dL", referenceRange: "70 - 99", status: "normal" },
        { name: "LDL Cholesterol", value: "138", unit: "mg/dL", referenceRange: "< 130", status: "high" },
      ],
    },
  ],
  "PAT-0219": [
    {
      id: "lab-0219-1",
      title: "ติดตามเบาหวานและการทำงานของไต (HbA1c & eGFR)",
      hospital: "โรงพยาบาลศิริราช",
      date: "2026-11-28",
      aiSummary: "HbA1c 6.8% คุมได้ดีขึ้นจากครั้งก่อน ค่าไต eGFR 78 อยู่ในเกณฑ์เฝ้าระวังตามวัย",
      visibleToDoctor: true,
      metrics: [
        { name: "HbA1c", value: "6.8", unit: "%", referenceRange: "< 7.0", status: "normal" },
        { name: "eGFR", value: "78", unit: "mL/min", referenceRange: "> 60", status: "normal" },
        { name: "Creatinine", value: "1.04", unit: "mg/dL", referenceRange: "0.7 - 1.2", status: "normal" },
      ],
    },
  ],
  "PAT-0304": [
    {
      id: "lab-0304-1",
      title: "ตรวจไขมันในเลือด (Lipid Panel)",
      hospital: "โรงพยาบาลจุฬาลงกรณ์",
      date: "2026-10-19",
      aiSummary: "LDL 146 mg/dL สูงกว่าเป้าหมาย แนะนำทานยาลดไขมันต่อเนื่อง",
      visibleToDoctor: true,
      metrics: [
        { name: "LDL Cholesterol", value: "146", unit: "mg/dL", referenceRange: "< 130", status: "high" },
        { name: "HDL Cholesterol", value: "52", unit: "mg/dL", referenceRange: "> 50", status: "normal" },
      ],
    },
  ],
  "PAT-0512": [
    {
      id: "lab-0512-1",
      title: "ตรวจค่าการแข็งตัวของเลือด (INR & Electrolytes)",
      hospital: "โรงพยาบาลรามาธิบดี",
      date: "2026-12-04",
      aiSummary: "ค่า INR 2.4 อยู่ในช่วงเป้าหมายการรักษา (2.0–3.0) เกลือแร่ปกติ",
      visibleToDoctor: true,
      metrics: [
        { name: "INR", value: "2.4", unit: "", referenceRange: "2.0 - 3.0", status: "normal" },
        { name: "Potassium (K+)", value: "4.1", unit: "mmol/L", referenceRange: "3.5 - 5.1", status: "normal" },
      ],
    },
  ],
  "PAT-0688": [],
  "PAT-0745": [],
};

export const INITIAL_LAB_REPORTS = INITIAL_LABS_BY_PATIENT["PAT-0841"];

export const SAMPLE_SCANNABLE_LABS: Omit<LabReport, "id" | "visibleToDoctor">[] = [
  {
    title: "ตรวจการทำงานของตับและไต (LFT & Renal Panel)",
    hospital: "โรงพยาบาลศิริราช",
    date: "2026-12-22",
    aiSummary: "ค่าไต (eGFR 104) และเอนไซม์ตับ (AST/ALT) ปกติทั้งหมด",
    metrics: [
      { name: "Creatinine", value: "0.74", unit: "mg/dL", referenceRange: "0.55 - 1.02", status: "normal" },
      { name: "eGFR", value: "104", unit: "mL/min", referenceRange: "> 90", status: "normal" },
      { name: "AST (SGOT)", value: "21", unit: "U/L", referenceRange: "10 - 35", status: "normal" },
      { name: "ALT (SGPT)", value: "19", unit: "U/L", referenceRange: "10 - 35", status: "normal" },
    ],
  },
  {
    title: "ตรวจน้ำตาลสะสมและไทรอยด์ (HbA1c & TSH)",
    hospital: "คลินิกเวชกรรมพญาไท",
    date: "2026-12-24",
    aiSummary: "HbA1c (5.3%) และ TSH ปกติ พบวิตามินดีต่ำกว่าเกณฑ์เล็กน้อย",
    metrics: [
      { name: "HbA1c", value: "5.3", unit: "%", referenceRange: "4.0 - 5.6", status: "normal" },
      { name: "TSH", value: "1.85", unit: "mIU/L", referenceRange: "0.40 - 4.00", status: "normal" },
      { name: "25-OH Vitamin D", value: "24.2", unit: "ng/mL", referenceRange: "30.0 - 100.0", status: "low" },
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
    doctorName: "พญ. ศิริพร วัฒนกุล",
    icd10: "G43.0",
    diagnosis: "Migraine without aura",
    plan: "ปรับเวลานอน หลีกเลี่ยงคาเฟอีนช่วงบ่าย ทาน Sumatriptan เฉพาะเมื่อปวดรุนแรง",
  },
  {
    id: "dx-02",
    date: "2026-08-03",
    time: "14:10",
    hospital: "โรงพยาบาลศิริราช",
    doctorName: "นพ. กิตติพงษ์ แสงทอง",
    icd10: "J30.4",
    diagnosis: "Allergic Rhinitis",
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
    note: "ติดตามอาการไมเกรนและประเมินผลการนอน",
  },
  {
    id: "apt-02",
    date: "2027-05-15",
    time: "08:30",
    hospital: "โรงพยาบาลรามาธิบดี",
    department: "ตรวจสุขภาพประจำปี",
    doctorName: "ทีมอายุรกรรมทั่วไป",
    note: "งดน้ำและอาหาร 8-10 ชั่วโมงเพื่อตรวจ LDL",
  },
];

export const PREVIOUS_MEDICATIONS_V2: PreviousMedication[] = [
  {
    id: "med-01",
    name: "Sumatriptan 50 mg",
    dosage: "1 เม็ด เมื่อปวดไมเกรนรุนแรง",
    prescribedBy: "พญ. ศิริพร วัฒนกุล",
    hospital: "โรงพยาบาลรามาธิบดี",
    date: "2026-11-14",
    status: "active",
  },
  {
    id: "med-02",
    name: "Cetirizine 10 mg",
    dosage: "1 เม็ด ก่อนนอนเมื่อมีอาการภูมิแพ้",
    prescribedBy: "นพ. กิตติพงษ์ แสงทอง",
    hospital: "โรงพยาบาลศิริราช",
    date: "2026-08-03",
    status: "active",
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "aud-004",
    actorRole: "patient",
    actorName: "นภาวรรณ สุขสันต์",
    action: "PDPA_VISIBILITY_UPDATE",
    target: "HN ML-2026-0841",
    detail: "ซ่อนบันทึกประจำเดือนไม่ให้แสดงในหน้าแพทย์",
    createdAt: "2026-12-26T08:32:00.000Z",
  },
  {
    id: "aud-003",
    actorRole: "doctor",
    actorName: "พญ. ศิริพร วัฒนกุล",
    action: "A4_SUMMARY_VIEW",
    target: "HN ML-2026-0841",
    detail: "เปิดดูเอกสารสรุป A4 หลังยืนยัน NFC PIN",
    createdAt: "2026-12-26T08:15:00.000Z",
  },
  {
    id: "aud-002",
    actorRole: "caregiver",
    actorName: "ธนพล สุขสันต์",
    action: "CAREGIVER_LOG_CREATE",
    target: "HN ML-2026-0304 (มาลี วงศ์สุวรรณ)",
    detail: "บันทึกอาการไข้ 38.6°C และหอบเหนื่อย (ตรวจพบ Red Flag)",
    createdAt: "2026-12-26T07:46:00.000Z",
  },
  {
    id: "aud-001",
    actorRole: "admin",
    actorName: "วรพจน์ ธรรมรักษ์",
    action: "SYSTEM_PDPA_CHECK",
    target: "Supabase PHR (6 patients)",
    detail: "ตรวจสอบสถานะ PDPA Consent ของผู้ป่วยทั้งหมด 6 ราย",
    createdAt: "2026-12-26T07:00:00.000Z",
  },
];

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
    alerts.push({
      id: "rf-head-trauma",
      severity: "high",
      title: "ปวดศีรษะหลังอุบัติเหตุล้มกระแทก",
      reason: "พบประวัติตกบันไดร่วมกับปวดศีรษะและเวียนศีรษะภายใน 48 ชั่วโมง",
      recommendation: "ควรพบแพทย์เพื่อตรวจประเมินทางระบบประสาทโดยเร็ว",
      triggeredByEntryIds: entries.map((e) => e.id),
    });
  }

  const hasFever = combinedText.includes("ไข้") || combinedText.includes("ตัวร้อน");
  const hasHighHrOrDyspnea =
    combinedText.includes("หอบ") ||
    combinedText.includes("หายใจลำบาก") ||
    combinedText.includes("หัวใจเต้นเร็ว") ||
    combinedText.includes("ใจสั่น");

  if (hasFever && hasHighHrOrDyspnea) {
    alerts.push({
      id: "rf-cardiopulm",
      severity: "high",
      title: "ไข้สูงร่วมกับอาการหอบหรือหัวใจเต้นเร็ว",
      reason: "กลุ่มอาการไข้ร่วมกับชีพจรสูงหรือหอบเหนื่อย อาจบ่งชี้การติดเชื้อรุนแรง",
      recommendation: "ควรพบแพทย์หรือเข้ารับการประเมินที่ห้องฉุกเฉินทันที",
      triggeredByEntryIds: entries.map((e) => e.id),
    });
  }

  return alerts;
}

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
    return `${sevLabel} febrile episode with dyspnea/tachycardia. Red flag criteria met — immediate evaluation advised.`;
  }
  if (text.match(/ล้ม|ตกบันได/) && text.match(/ปวดหัว|ปวดศีรษะ/)) {
    return `${sevLabel} post-traumatic headache following fall. Recommend neurological assessment.`;
  }
  return `${sevLabel} ${CATEGORY_LABELS[category]}: ${title}. (${rawNote.slice(0, 90)})`;
}

/**
 * 3-Level Non-Diagnostic AI Symptom Triage for Patients (Green / Yellow / Red).
 * Never names or diagnoses a disease — only advises urgency and next steps.
 */
export function assessSymptomTriage(entries: DiaryEntry[]): TriageAssessment {
  const redFlags = detectRedFlags(entries);
  const latest = entries[0];

  if (redFlags.length > 0 || (latest && latest.severity >= 4)) {
    const primary = redFlags[0];
    return {
      level: "red",
      levelLabel: "ระดับแดง · ควรพบแพทย์ทันที",
      headline: primary?.title ?? `อาการล่าสุดอยู่ในระดับรุนแรง (${latest?.title ?? ""})`,
      reason:
        primary?.reason ??
        "ผู้ป่วยบันทึกระดับความรุนแรงสูง (4–5/5) ซึ่งควรได้รับการประเมินโดยแพทย์โดยเร็ว",
      suggestedDepartment: "ห้องฉุกเฉิน (ER) หรือคลินิกผู้ป่วยนอกเร่งด่วน",
      watchOutFor:
        "หากมีอาการซึมลง อาเจียนพุ่ง หายใจลำบาก หรือเจ็บแน่นหน้าอก ให้โทร 1669 ทันที",
    };
  }

  const hasModerate = entries.slice(0, 3).some((e) => e.severity === 3);
  const combined = entries
    .slice(0, 3)
    .map((e) => `${e.title} ${e.rawNote}`)
    .join(" ");

  if (hasModerate || combined.match(/ใจสั่น|ชาปลายเท้า|แน่นหน้าอก|ปวดเข่า|ปวดท้อง/)) {
    const dept = combined.match(/ใจสั่น|แน่นหน้าอก/)
      ? "แผนกอายุรกรรม / โรคหัวใจ"
      : combined.match(/น้ำมูก|คัดจมูก|ไอ/)
      ? "แผนกอายุรกรรม / หู คอ จมูก"
      : "คลินิกอายุรกรรมทั่วไป";

    return {
      level: "yellow",
      levelLabel: "ระดับเหลือง · ควรนัดพบแพทย์ใน 24–48 ชม.",
      headline: latest
        ? `ควรตรวจติดตามอาการ: ${latest.title}`
        : "พบอาการระดับปานกลางที่ควรติดตาม",
      reason:
        "มีอาการระดับปานกลางหรืออาการที่เกี่ยวข้องกับโรคประจำตัว ควรให้แพทย์ประเมินเพื่อวางแผนดูแลที่เหมาะสม",
      suggestedDepartment: dept,
      watchOutFor:
        "หากอาการรุนแรงขึ้น ไข้สูง หรือมีอาการหอบเหนื่อย ให้เปลี่ยนไปพบแพทย์ทันที",
    };
  }

  return {
    level: "green",
    levelLabel: "ระดับเขียว · เฝ้าดูอาการที่บ้านได้",
    headline: "ยังไม่พบสัญญาณอันตรายจากการบันทึกล่าสุด",
    reason:
      "อาการที่บันทึกอยู่ในระดับเล็กน้อย สามารถพักผ่อนและจดบันทึกติดตามความเปลี่ยนแปลงต่อเนื่องทุกวันได้",
    suggestedDepartment: "ติดตามอาการต่อเนื่องที่บ้าน (ยังไม่ต้องพบแพทย์เร่งด่วน)",
    watchOutFor:
      "หากอาการไม่ดีขึ้นภายใน 3–5 วัน หรือความรุนแรงเพิ่มขึ้นเป็นระดับ 3 ขึ้นไป ควรนัดพบแพทย์",
  };
}

/**
 * Fact-only clinical pattern highlights for Doctor View (zero diagnostic steering).
 */
export function buildClinicalFactHighlights(
  patient: PatientProfile,
  visibleEntries: DiaryEntry[]
): ClinicalFactHighlight[] {
  const facts: ClinicalFactHighlight[] = [];

  if (patient.allergies.length > 0 && !patient.allergies[0].includes("ไม่มี")) {
    facts.push({
      id: "fact-allergy",
      kind: "allergy",
      text: `ประวัติแพ้ยา/อาหารที่ต้องระวัง: ${patient.allergies.join(" · ")}`,
    });
  }

  const combined = visibleEntries.map((e) => `${e.title} ${e.rawNote}`).join(" ");
  if (combined.match(/ล้ม|ตกบันได/) && combined.match(/ปวดหัว|ปวดศีรษะ/)) {
    facts.push({
      id: "fact-temporal-fall",
      kind: "temporal",
      text: "ลำดับเวลาจากบันทึก: อาการปวดศีรษะเกิดภายใน 24 ชม. หลังเหตุการณ์ลื่นตกบันได",
    });
  }

  if (combined.match(/ไข้/) && combined.match(/หอบ|หัวใจเต้นเร็ว/)) {
    facts.push({
      id: "fact-temporal-fever",
      kind: "temporal",
      text: "กลุ่มอาการที่เกิดร่วมกัน: ไข้สูง (>38.5°C) ร่วมกับชีพจรเร็วและหอบเหนื่อย",
    });
  }

  const highSeverityCount = visibleEntries.filter((e) => e.severity >= 3).length;
  if (highSeverityCount > 0) {
    facts.push({
      id: "fact-severity",
      kind: "severity",
      text: `พบบันทึกระดับความรุนแรงปานกลาง–สูง (3–5/5) จำนวน ${highSeverityCount} จาก ${visibleEntries.length} รายการที่เปิดสิทธิ์`,
    });
  }

  if (patient.latestVitalNote) {
    facts.push({
      id: "fact-vital",
      kind: "vital",
      text: `ค่าสัญญาณชีพล่าสุดที่บันทึกไว้: ${patient.latestVitalNote}`,
    });
  }

  return facts;
}
