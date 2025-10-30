import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICourse extends Document {
  course_id?: string; // legacy compatibility
  uniqueId: string;
  courseName: string;
  courseCode?: string;
  universityCode?: string;
  universityName?: string;
  departmentSchool?: string;
  disciplineMajor?: string;
  specialization?: string;
  courseLevel?: string;
  overviewDescription?: string;
  summary?: string;
  prerequisites?: string[];
  learningOutcomes?: string[];
  teachingMethodology?: string;
  assessmentMethods?: string[];
  credits?: number;
  durationMonths?: number;
  languageOfInstruction?: string;
  syllabusUrl?: string;
  keywords?: string[];
  professorName?: string;
  professorEmail?: string;
  officeLocation?: string;
  openForIntake?: string;
  admissionOpenYears?: string;
  attendanceType?: string;
  firstYearTuitionFee?: number;
  totalTuitionFee?: number;
  tuitionFeeCurrency?: string;
  applicationFeeAmount?: number;
  applicationFeeCurrency?: string;
  applicationFeeWaived?: boolean;
  requiredApplicationMaterials?: string;
  twelfthGradeRequirement?: string;
  undergraduateDegreeRequirement?: string;
  minimumIELTSScore?: number;
  minimumTOEFLScore?: number;
  minimumPTEScore?: number;
  minimumDuolingoScore?: number;
  minimumCambridgeEnglishScore?: string;
  otherEnglishTestsAccepted?: string;
  greRequired?: boolean;
  greScore?: string;
  gmatRequired?: boolean;
  gmatScore?: string;
  satRequired?: boolean;
  satScore?: string;
  actRequired?: boolean;
  actScore?: string;
  waiverOptions?: string;
  partnerCourse?: boolean;
  ftRanking2024?: number;
  acceptanceRate?: number;
  domesticApplicationDeadline?: string;
  internationalApplicationDeadline?: string;
  courseUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema = new Schema<ICourse>(
  {
    course_id: { type: String, index: true },
    uniqueId: { type: String, required: true, unique: true, index: true },
    courseName: { type: String, required: true, index: true },
    courseCode: { type: String },
    universityCode: { type: String, index: true },
    universityName: { type: String, index: true },
    departmentSchool: { type: String },
    disciplineMajor: { type: String, index: true },
    specialization: { type: String },
    courseLevel: { type: String, index: true },
    overviewDescription: { type: String },
    summary: { type: String },
    prerequisites: [{ type: String }],
    learningOutcomes: [{ type: String }],
    teachingMethodology: { type: String },
    assessmentMethods: [{ type: String }],
    credits: { type: Number },
    durationMonths: { type: Number },
    languageOfInstruction: { type: String },
    syllabusUrl: { type: String },
    keywords: [{ type: String }],
    professorName: { type: String },
    professorEmail: { type: String },
    officeLocation: { type: String },
    openForIntake: { type: String },
    admissionOpenYears: { type: String },
    attendanceType: { type: String },
    firstYearTuitionFee: { type: Number },
    totalTuitionFee: { type: Number },
    tuitionFeeCurrency: { type: String },
    applicationFeeAmount: { type: Number },
    applicationFeeCurrency: { type: String },
    applicationFeeWaived: { type: Boolean },
    requiredApplicationMaterials: { type: String },
    twelfthGradeRequirement: { type: String },
    undergraduateDegreeRequirement: { type: String },
    minimumIELTSScore: { type: Number },
    minimumTOEFLScore: { type: Number },
    minimumPTEScore: { type: Number },
    minimumDuolingoScore: { type: Number },
    minimumCambridgeEnglishScore: { type: String },
    otherEnglishTestsAccepted: { type: String },
    greRequired: { type: Boolean },
    greScore: { type: String },
    gmatRequired: { type: Boolean },
    gmatScore: { type: String },
    satRequired: { type: Boolean },
    satScore: { type: String },
    actRequired: { type: Boolean },
    actScore: { type: String },
    waiverOptions: { type: String },
    partnerCourse: { type: Boolean },
    ftRanking2024: { type: Number },
    acceptanceRate: { type: Number },
    domesticApplicationDeadline: { type: String },
    internationalApplicationDeadline: { type: String },
    courseUrl: { type: String },
  },
  { timestamps: true }
);

// Text index for search (weighted)
CourseSchema.index({
  courseName: 'text',
  overviewDescription: 'text',
  summary: 'text',
  disciplineMajor: 'text',
  specialization: 'text',
  keywords: 'text',
  departmentSchool: 'text',
  courseCode: 'text',
  professorName: 'text',
  universityName: 'text',
}, {
  weights: {
    courseName: 10,
    summary: 6,
    overviewDescription: 6,
    keywords: 5,
    specialization: 5,
    disciplineMajor: 4,
    departmentSchool: 3,
    universityName: 2,
    courseCode: 2,
    professorName: 1,
  }
});

export const Course: Model<ICourse> =
  mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);
