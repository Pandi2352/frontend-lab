import type { Duration } from '@/components/form/duration-input'
import type { CertificationValue } from '@/components/form/certification-form'
import type { NoticePeriodValue } from '@/components/form/notice-period-input'
import type { UploadItem } from '@/lib/files'

export type SkillDetail = { name: string; category: string | null; level: string | null; years: number | null }
export const emptySkillDetail: SkillDetail = { name: '', category: null, level: null, years: null }

export type LanguageSkill = { language: string; speaking: string | null; reading: string | null; writing: string | null }

export const emptyCertification: CertificationValue = {
  name: '', issuer: '', credentialId: '', credentialUrl: '', issueDate: null, expiryDate: null, noExpiry: false, document: null,
}

export type SoftSkills = Record<'communication' | 'leadership' | 'teamwork' | 'problemSolving' | 'timeManagement' | 'criticalThinking', number | null>

export type PreviousJob = { company: string; designation: string; start: Date | null; end: Date | null }

export const emptyPreviousJob: PreviousJob = { company: '', designation: '', start: null, end: null }

export type EmergencyContact = {
  name: string
  relationship: string
  phoneCountry: string
  phone: string
}

export const emptyEmergencyContact: EmergencyContact = { name: '', relationship: '', phoneCountry: 'IN', phone: '' }

/** All form values. Add a field here first, then in defaultValues, a step, and a step component. */
export type MultiStepFormValues = {
  profilePhoto: File | null
  firstName: string
  lastName: string
  dateOfBirth: Date | null
  gender: string
  nationality: string | null
  aboutMe: string
  bloodGroup: string | null
  email: string
  phoneCountry: string
  phone: string
  emailVerified: boolean
  phoneVerified: boolean
  contactMethod: string
  emergencyContacts: EmergencyContact[]
  addressType: string
  country: string
  state: string
  district: string
  city: string
  postalCode: string
  locality: string
  addressLine1: string
  addressLine2: string
  landmark: string
  educationLevel: string
  qualification: string
  degree: string | null
  specialization: string
  institution: string
  university: string
  studyMode: string
  courseType: string | null
  educationCountry: string
  educationStart: Date | null
  educationEnd: Date | null
  gradingSystem: string
  score: number | null
  grade: string
  backlogs: number | null
  employmentStatus: string
  totalExperience: Duration | null
  companyName: string
  designation: string
  department: string | null
  employmentType: string | null
  workLocation: string
  workMode: string
  joiningDate: Date | null
  currentlyWorking: boolean
  lastWorkingDate: Date | null
  previousJobs: PreviousJob[]
  responsibilities: string
  noticePeriod: string | null
  salaryCurrency: string
  salaryPeriod: 'hour' | 'month' | 'year'
  currentSalary: number | null
  expectedSalary: number | null
  experienceCertificate: File | null
  offerLetter: File | null
  relievingLetter: File | null
  // Skills & professional
  technicalSkills: string[]
  programmingLanguages: string[]
  frameworks: string[]
  databases: string[]
  tools: string[]
  cloudPlatforms: string[]
  devops: string[]
  skillDetails: SkillDetail[]
  softSkills: SoftSkills
  languageSkills: LanguageSkill[]
  certifications: CertificationValue[]
  portfolioUrl: string
  githubUrl: string
  linkedinUrl: string
  websiteUrl: string
  otherProfileUrl: string
  // Job preferences
  preferredRoles: string[]
  preferredTitle: string
  preferredDepartment: string | null
  preferredIndustries: string[]
  preferredEmploymentTypes: string[]
  preferredWorkModes: string[]
  preferredJobLevel: string | null
  preferredCompanyType: string | null
  willingToRelocate: boolean
  relocationScope: '' | 'state' | 'country' | 'anywhere'
  relocationAssistance: boolean
  preferredCompanies: string[]
  prefCountry: string
  prefState: string
  prefCity: string
  preferredLocations: string[]
  preferredWorkLocation: string
  travelPreference: string | null
  maxTravelPercent: number
  openToInternational: boolean
  salaryRange: { min: number | null; max: number | null }
  negotiable: boolean
  salaryType: string | null
  customNotice: NoticePeriodValue
  servingNotice: boolean
  noticeStartDate: Date | null
  expectedLastWorkingDate: Date | null
  availableFrom: Date | null
  immediateJoiner: boolean
  earliestJoiningDate: Date | null
  careerObjective: string
  careerPath: string | null
  willingShifts: boolean
  preferredShift: string | null
  weekends: boolean
  overtime: boolean
  contractWork: boolean
  freelanceWork: boolean
  remoteAvailable: boolean
  password: string
  // Documents (uploaded right away = UploadItem, sent with the form = File)
  resume: UploadItem | null
  class10Certificate: UploadItem | null
  class12Certificate: UploadItem | null
  diplomaCertificate: UploadItem | null
  degreeCertificate: UploadItem | null
  pgCertificate: UploadItem | null
  addressProof: UploadItem | null
  salarySlips: UploadItem[]
  markSheets: UploadItem[]
  technicalCertificates: UploadItem[]
  professionalCertificates: UploadItem[]
  trainingCertificates: UploadItem[]
  internshipCertificates: UploadItem[]
  achievementCertificates: UploadItem[]
  otherDocuments: UploadItem[]
  coverLetter: File[]
  portfolioDocuments: File[]
  careerSummary: File[]
  transcripts: File[]
  governmentIdDocument: File[]
  governmentIdType: string
}

export const defaultValues: MultiStepFormValues = {
  profilePhoto: null,
  firstName: '',
  lastName: '',
  dateOfBirth: null,
  gender: '',
  nationality: null,
  aboutMe: '',
  bloodGroup: null,
  email: '',
  phoneCountry: 'IN',
  phone: '',
  emailVerified: false,
  phoneVerified: false,
  contactMethod: '',
  emergencyContacts: [{ ...emptyEmergencyContact }],
  addressType: '',
  country: 'IN',
  state: '',
  district: '',
  city: '',
  postalCode: '',
  locality: '',
  addressLine1: '',
  addressLine2: '',
  landmark: '',
  educationLevel: '',
  qualification: '',
  degree: null,
  specialization: '',
  institution: '',
  university: '',
  studyMode: '',
  courseType: null,
  educationCountry: 'IN',
  educationStart: null,
  educationEnd: null,
  gradingSystem: '',
  score: null,
  grade: '',
  backlogs: null,
  employmentStatus: '',
  totalExperience: null,
  companyName: '',
  designation: '',
  department: null,
  employmentType: null,
  workLocation: '',
  workMode: '',
  joiningDate: null,
  currentlyWorking: true,
  lastWorkingDate: null,
  previousJobs: [],
  responsibilities: '',
  noticePeriod: null,
  salaryCurrency: 'INR',
  salaryPeriod: 'year',
  currentSalary: null,
  expectedSalary: null,
  experienceCertificate: null,
  offerLetter: null,
  relievingLetter: null,
  technicalSkills: [],
  programmingLanguages: [],
  frameworks: [],
  databases: [],
  tools: [],
  cloudPlatforms: [],
  devops: [],
  skillDetails: [],
  softSkills: { communication: null, leadership: null, teamwork: null, problemSolving: null, timeManagement: null, criticalThinking: null },
  languageSkills: [{ language: 'en', speaking: null, reading: null, writing: null }],
  certifications: [],
  portfolioUrl: '',
  githubUrl: '',
  linkedinUrl: '',
  websiteUrl: '',
  otherProfileUrl: '',
  preferredRoles: [],
  preferredTitle: '',
  preferredDepartment: null,
  preferredIndustries: [],
  preferredEmploymentTypes: ['full-time'],
  preferredWorkModes: [],
  preferredJobLevel: null,
  preferredCompanyType: null,
  willingToRelocate: false,
  relocationScope: '',
  relocationAssistance: false,
  preferredCompanies: [],
  prefCountry: 'IN',
  prefState: '',
  prefCity: '',
  preferredLocations: [],
  preferredWorkLocation: '',
  travelPreference: null,
  maxTravelPercent: 25,
  openToInternational: false,
  salaryRange: { min: null, max: null },
  negotiable: true,
  salaryType: 'ctc',
  customNotice: { amount: null, unit: 'days' },
  servingNotice: false,
  noticeStartDate: null,
  expectedLastWorkingDate: null,
  availableFrom: null,
  immediateJoiner: false,
  earliestJoiningDate: null,
  careerObjective: '',
  careerPath: null,
  willingShifts: false,
  preferredShift: null,
  weekends: false,
  overtime: false,
  contractWork: false,
  freelanceWork: false,
  remoteAvailable: false,
  password: '',
  resume: null,
  class10Certificate: null,
  class12Certificate: null,
  diplomaCertificate: null,
  degreeCertificate: null,
  pgCertificate: null,
  addressProof: null,
  salarySlips: [],
  markSheets: [],
  technicalCertificates: [],
  professionalCertificates: [],
  trainingCertificates: [],
  internshipCertificates: [],
  achievementCertificates: [],
  otherDocuments: [],
  coverLetter: [],
  portfolioDocuments: [],
  careerSummary: [],
  transcripts: [],
  governmentIdDocument: [],
  governmentIdType: '',
}

export type FieldName = keyof MultiStepFormValues
