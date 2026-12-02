/*
  Education options and a mock search API for institutions and universities / boards.
  Search functions are module-level and wait a little like a real server.
*/

type Option = { value: string; label: string; description?: string; group?: string; keywords?: string[] }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const educationLevels: Option[] = [
  { value: 'secondary', label: 'Secondary (10th)' },
  { value: 'higher-secondary', label: 'Higher secondary (12th)' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'bachelor', label: "Bachelor's degree" },
  { value: 'master', label: "Master's degree" },
  { value: 'doctorate', label: 'Doctorate (PhD)' },
]

/** School levels use "School" and "Board" instead of "Institution" and "University". */
export const isSchoolLevel = (level: string) => level === 'secondary' || level === 'higher-secondary'

const q = (value: string, label: string, keywords: string[] = []): Option => ({ value, label, keywords })

export const qualificationsByLevel: Record<string, Option[]> = {
  secondary: [q('sslc', 'SSLC (State Board 10th)'), q('cbse-10', 'CBSE Class 10'), q('icse-10', 'ICSE Class 10'), q('igcse', 'IGCSE')],
  'higher-secondary': [q('hsc', 'HSC (State Board 12th)'), q('cbse-12', 'CBSE Class 12'), q('isc', 'ISC Class 12'), q('ib', 'IB Diploma')],
  diploma: [
    q('dme', 'Diploma in Mechanical Engineering', ['polytechnic']),
    q('dce', 'Diploma in Civil Engineering', ['polytechnic']),
    q('deee', 'Diploma in Electrical Engineering', ['polytechnic', 'eee']),
    q('dcse', 'Diploma in Computer Engineering', ['polytechnic', 'cse']),
    q('dpharm', 'D.Pharm – Diploma in Pharmacy'),
  ],
  bachelor: [
    q('be', 'B.E. – Bachelor of Engineering', ['engineering']),
    q('btech', 'B.Tech – Bachelor of Technology', ['engineering']),
    q('bsc', 'B.Sc – Bachelor of Science', ['science']),
    q('bca', 'BCA – Bachelor of Computer Applications', ['computer']),
    q('bcom', 'B.Com – Bachelor of Commerce', ['commerce']),
    q('ba', 'B.A. – Bachelor of Arts', ['arts']),
    q('bba', 'BBA – Bachelor of Business Administration', ['management']),
    q('barch', 'B.Arch – Bachelor of Architecture'),
    q('mbbs', 'MBBS – Bachelor of Medicine and Surgery', ['medical', 'doctor']),
    q('llb', 'LLB – Bachelor of Laws', ['law']),
  ],
  master: [
    q('me', 'M.E. – Master of Engineering', ['engineering']),
    q('mtech', 'M.Tech – Master of Technology', ['engineering']),
    q('msc', 'M.Sc – Master of Science', ['science']),
    q('mca', 'MCA – Master of Computer Applications', ['computer']),
    q('mba', 'MBA – Master of Business Administration', ['management']),
    q('mcom', 'M.Com – Master of Commerce', ['commerce']),
    q('ma', 'M.A. – Master of Arts', ['arts']),
    q('llm', 'LLM – Master of Laws', ['law']),
    q('md', 'MD – Doctor of Medicine', ['medical']),
  ],
  doctorate: [q('phd', 'PhD – Doctor of Philosophy', ['research']), q('dsc', 'D.Sc – Doctor of Science', ['research'])],
}

const engineering = ['Computer Science', 'Information Technology', 'Electronics and Communication', 'Electrical and Electronics', 'Mechanical', 'Civil', 'Chemical', 'Artificial Intelligence and Data Science', 'Biotechnology', 'Aeronautical']
const science = ['Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'Biology', 'Biotechnology', 'Statistics', 'Electronics', 'Microbiology']
const commerce = ['General', 'Accounting and Finance', 'Banking and Insurance', 'Computer Applications', 'Corporate Secretaryship']
const arts = ['English', 'History', 'Economics', 'Political Science', 'Psychology', 'Sociology', 'Tamil', 'Journalism']
const management = ['Finance', 'Marketing', 'Human Resources', 'Operations', 'Business Analytics', 'International Business']
const higherSecondary = ['Science – PCM (Maths)', 'Science – PCB (Biology)', 'Science – PCMB', 'Commerce', 'Commerce with Maths', 'Arts / Humanities', 'Vocational']

/** Suggestions for "Specialization / Major" by qualification. Anything else can be typed. */
export const specializationsByQualification: Record<string, string[]> = {
  be: engineering, btech: engineering, me: engineering, mtech: engineering,
  bsc: science, msc: science,
  bca: ['Software Development', 'Data Science', 'Cloud Computing', 'Cyber Security'],
  mca: ['Software Development', 'Data Science', 'Cloud Computing', 'Cyber Security'],
  bcom: commerce, mcom: commerce,
  ba: arts, ma: arts,
  bba: management, mba: management,
  hsc: higherSecondary, 'cbse-12': higherSecondary, isc: higherSecondary, ib: higherSecondary,
  llb: ['Corporate Law', 'Criminal Law', 'Constitutional Law', 'Intellectual Property'],
  llm: ['Corporate Law', 'Criminal Law', 'Constitutional Law', 'Intellectual Property'],
}

export const degreeTypes: Option[] = [
  { value: 'regular', label: 'Regular' },
  { value: 'honours', label: 'Honours' },
  { value: 'integrated', label: 'Integrated (e.g. 5-year)' },
  { value: 'dual', label: 'Dual degree' },
]

export const courseTypes: Option[] = [
  { value: 'regular-entry', label: 'Regular entry' },
  { value: 'lateral-entry', label: 'Lateral entry', description: 'Joined in the 2nd year after a diploma' },
  { value: 'credit-transfer', label: 'Credit transfer' },
  { value: 'bridge', label: 'Bridge / foundation course' },
]

export const studyModes = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'distance', label: 'Distance / correspondence' },
  { value: 'online', label: 'Online' },
]

export type GradingSystem = 'percentage' | 'cgpa-10' | 'gpa-4' | 'letter'

export const gradingSystems: Option[] = [
  { value: 'percentage', label: 'Percentage', description: 'Out of 100' },
  { value: 'cgpa-10', label: 'CGPA (out of 10)', description: 'Most Indian universities' },
  { value: 'gpa-4', label: 'GPA (out of 4)', description: 'US style' },
  { value: 'letter', label: 'Letter grade', description: 'O, A+, A, B+ …' },
]

/** Limits and look of the score field for each grading system. */
export const scoreRules: Record<Exclude<GradingSystem, 'letter'>, { label: string; max: number; suffix: string; pass: number }> = {
  percentage: { label: 'Percentage', max: 100, suffix: '%', pass: 35 },
  'cgpa-10': { label: 'CGPA', max: 10, suffix: '/ 10', pass: 4 },
  'gpa-4': { label: 'GPA', max: 4, suffix: '/ 4', pass: 1 },
}

export const letterGrades: Option[] = [
  { value: 'O', label: 'O', description: 'Outstanding' },
  { value: 'A+', label: 'A+', description: 'Excellent' },
  { value: 'A', label: 'A', description: 'Very good' },
  { value: 'B+', label: 'B+', description: 'Good' },
  { value: 'B', label: 'B', description: 'Above average' },
  { value: 'C', label: 'C', description: 'Average' },
  { value: 'P', label: 'P', description: 'Pass' },
]

type Institution = { name: string; city: string; university: string; school?: boolean }

const institutions: Institution[] = [
  { name: 'Indian Institute of Technology Madras', city: 'Chennai', university: 'IIT Madras (Institute of National Importance)' },
  { name: 'College of Engineering, Guindy', city: 'Chennai', university: 'Anna University' },
  { name: 'PSG College of Technology', city: 'Coimbatore', university: 'Anna University' },
  { name: 'Coimbatore Institute of Technology', city: 'Coimbatore', university: 'Anna University' },
  { name: 'National Institute of Technology, Tiruchirappalli', city: 'Tiruchirappalli', university: 'NIT Trichy (Institute of National Importance)' },
  { name: 'Vellore Institute of Technology', city: 'Vellore', university: 'VIT (Deemed University)' },
  { name: 'SRM Institute of Science and Technology', city: 'Chennai', university: 'SRM (Deemed University)' },
  { name: 'Loyola College', city: 'Chennai', university: 'University of Madras' },
  { name: 'Madras Christian College', city: 'Chennai', university: 'University of Madras' },
  { name: 'PSG College of Arts and Science', city: 'Coimbatore', university: 'Bharathiar University' },
  { name: 'Thiagarajar College of Engineering', city: 'Madurai', university: 'Anna University' },
  { name: 'Indian Institute of Science', city: 'Bengaluru', university: 'IISc (Deemed University)' },
  { name: 'RV College of Engineering', city: 'Bengaluru', university: 'Visvesvaraya Technological University' },
  { name: 'BMS College of Engineering', city: 'Bengaluru', university: 'Visvesvaraya Technological University' },
  { name: 'Christ University', city: 'Bengaluru', university: 'Christ (Deemed University)' },
  { name: 'Indian Institute of Management Bangalore', city: 'Bengaluru', university: 'IIM Bangalore' },
  { name: 'College of Engineering Trivandrum', city: 'Thiruvananthapuram', university: 'APJ Abdul Kalam Technological University' },
  { name: 'Cochin University of Science and Technology', city: 'Kochi', university: 'CUSAT' },
  { name: 'Birla Institute of Technology and Science', city: 'Pilani', university: 'BITS Pilani (Deemed University)' },
  { name: 'St. Stephen’s College', city: 'Delhi', university: 'University of Delhi' },
  { name: 'Kendriya Vidyalaya', city: 'Many cities', university: 'CBSE', school: true },
  { name: 'Delhi Public School', city: 'Many cities', university: 'CBSE', school: true },
  { name: 'Padma Seshadri Bala Bhavan', city: 'Chennai', university: 'CBSE', school: true },
  { name: 'Don Bosco Matriculation Higher Secondary School', city: 'Chennai', university: 'Tamil Nadu State Board', school: true },
  { name: 'Bishop Cotton Boys’ School', city: 'Bengaluru', university: 'CISCE (ICSE / ISC)', school: true },
]

const universities = [
  'Anna University', 'University of Madras', 'Bharathiar University', 'Madurai Kamaraj University', 'Visvesvaraya Technological University',
  'Bangalore University', 'University of Kerala', 'APJ Abdul Kalam Technological University', 'CUSAT', 'University of Mumbai',
  'University of Delhi', 'Osmania University', 'Jawaharlal Nehru Technological University', 'VIT (Deemed University)',
  'SRM (Deemed University)', 'Christ (Deemed University)', 'IGNOU (Indira Gandhi National Open University)',
  'IIT Madras (Institute of National Importance)', 'NIT Trichy (Institute of National Importance)', 'BITS Pilani (Deemed University)',
  'IISc (Deemed University)', 'IIM Bangalore',
]
const boards = ['CBSE', 'CISCE (ICSE / ISC)', 'Tamil Nadu State Board', 'Karnataka State Board', 'Kerala State Board', 'Maharashtra State Board', 'NIOS', 'International Baccalaureate (IB)', 'Cambridge (IGCSE)']

export type EducationSuggestion = { label: string; description?: string; university?: string }

const matches = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase())

/** Colleges (or schools for school levels) matching the text. */
export async function searchInstitutions(query: string, school: boolean): Promise<EducationSuggestion[]> {
  await wait(300)
  return institutions
    .filter((item) => Boolean(item.school) === school && (matches(item.name, query) || matches(item.city, query)))
    .slice(0, 8)
    .map((item) => ({ label: item.name, description: `${item.city} · ${item.university}`, university: item.university }))
}

/** Universities (or school boards) matching the text. */
export async function searchUniversities(query: string, school: boolean): Promise<EducationSuggestion[]> {
  await wait(250)
  return (school ? boards : universities)
    .filter((name) => matches(name, query))
    .slice(0, 8)
    .map((name) => ({ label: name }))
}
