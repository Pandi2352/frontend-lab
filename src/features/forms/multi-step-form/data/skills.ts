/*
  Skills, certifications and job-preference options for the Skills and Preferences steps.
*/

export type SkillCategory =
  | 'programming'
  | 'frontend'
  | 'backend'
  | 'mobile'
  | 'database'
  | 'cloud'
  | 'devops'
  | 'tools'
  | 'testing'
  | 'data'
  | 'design'

export const skillCategories: { value: SkillCategory; label: string }[] = [
  { value: 'programming', label: 'Programming languages' },
  { value: 'frontend', label: 'Frontend frameworks & libraries' },
  { value: 'backend', label: 'Backend frameworks' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'database', label: 'Databases' },
  { value: 'cloud', label: 'Cloud platforms' },
  { value: 'devops', label: 'DevOps' },
  { value: 'tools', label: 'Tools & technologies' },
  { value: 'testing', label: 'Testing' },
  { value: 'data', label: 'Data & AI' },
  { value: 'design', label: 'Design' },
]

const list = (category: SkillCategory, names: string) => names.split(', ').map((name) => ({ name, category }))

/** Skill catalog: every skill has one category. */
export const skillCatalog = [
  ...list('programming', 'JavaScript, TypeScript, Python, Java, C, C++, C#, Go, Rust, Kotlin, Swift, PHP, Ruby, Dart, Scala, SQL, Bash'),
  ...list('frontend', 'React, Next.js, Angular, Vue.js, Svelte, Redux, Zustand, TanStack Query, Tailwind CSS, Bootstrap, Material UI, HTML, CSS, Sass, Vite, Webpack'),
  ...list('backend', 'Node.js, Express, NestJS, Django, Flask, FastAPI, Spring Boot, ASP.NET Core, Laravel, Ruby on Rails, GraphQL, REST APIs'),
  ...list('mobile', 'React Native, Flutter, Android, iOS, Expo'),
  ...list('database', 'PostgreSQL, MySQL, MongoDB, Redis, SQLite, Oracle, SQL Server, Elasticsearch, DynamoDB, Firebase, Cassandra'),
  ...list('cloud', 'AWS, Microsoft Azure, Google Cloud, Vercel, Netlify, Cloudflare, DigitalOcean, Heroku'),
  ...list('devops', 'Docker, Kubernetes, Terraform, Ansible, Jenkins, GitHub Actions, GitLab CI, Nginx, Linux, Prometheus, Grafana'),
  ...list('tools', 'Git, GitHub, Jira, Postman, VS Code, Figma, Storybook, npm, Webpack, Confluence, Slack'),
  ...list('testing', 'Jest, Vitest, React Testing Library, Cypress, Playwright, Selenium, JUnit, PyTest'),
  ...list('data', 'Pandas, NumPy, TensorFlow, PyTorch, scikit-learn, Power BI, Tableau, Excel, Machine Learning, LLMs'),
  ...list('design', 'UI Design, UX Research, Adobe XD, Photoshop, Illustrator, Prototyping'),
]

export const categoryOf = (skill: string) => skillCatalog.find((s) => s.name.toLowerCase() === skill.toLowerCase())?.category
export const skillsIn = (category: SkillCategory) => skillCatalog.filter((s) => s.category === category).map((s) => s.name)

export const softSkills = [
  { key: 'communication', label: 'Communication' },
  { key: 'leadership', label: 'Leadership' },
  { key: 'teamwork', label: 'Teamwork' },
  { key: 'problemSolving', label: 'Problem solving' },
  { key: 'timeManagement', label: 'Time management' },
  { key: 'criticalThinking', label: 'Critical thinking' },
] as const

export type SoftSkillKey = (typeof softSkills)[number]['key']

export const certificationNames = [
  'AWS Certified Cloud Practitioner', 'AWS Certified Solutions Architect – Associate', 'AWS Certified Developer – Associate',
  'Microsoft Certified: Azure Fundamentals (AZ-900)', 'Microsoft Certified: Azure Developer Associate (AZ-204)',
  'Google Cloud Associate Cloud Engineer', 'Google Professional Cloud Architect', 'Certified Kubernetes Administrator (CKA)',
  'Certified Kubernetes Application Developer (CKAD)', 'HashiCorp Certified: Terraform Associate', 'Oracle Certified Professional, Java SE Developer',
  'Meta Front-End Developer Certificate', 'Google Data Analytics Certificate', 'PMP – Project Management Professional',
  'Certified ScrumMaster (CSM)', 'ITIL 4 Foundation', 'CompTIA Security+', 'Cisco CCNA',
]

export const certificationIssuers = [
  'Amazon Web Services (AWS)', 'Microsoft', 'Google', 'Google Cloud', 'Oracle', 'Meta', 'The Linux Foundation / CNCF', 'HashiCorp',
  'PMI', 'Scrum Alliance', 'AXELOS', 'CompTIA', 'Cisco', 'Coursera', 'Udemy', 'NPTEL', 'NASSCOM FutureSkills',
]

/** Job preference options. */
export const jobRoles = [
  'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Mobile Developer', 'DevOps Engineer', 'Cloud Engineer',
  'Data Analyst', 'Data Scientist', 'Machine Learning Engineer', 'QA / Test Engineer', 'UI/UX Designer', 'Product Manager',
  'Project Manager', 'Business Analyst', 'Engineering Manager', 'Technical Architect', 'Security Engineer', 'Support Engineer',
]

export const industries = [
  'IT services', 'Software products / SaaS', 'E-commerce', 'Fintech', 'Banking & finance', 'Healthcare', 'Edtech', 'Telecom',
  'Manufacturing', 'Automotive', 'Retail', 'Media & entertainment', 'Consulting', 'Government', 'Travel & hospitality', 'Logistics',
]

export const preferredCompanyNames = [
  'Google', 'Microsoft', 'Amazon', 'Apple', 'Meta', 'Zoho', 'Freshworks', 'Flipkart', 'Swiggy', 'Razorpay', 'PhonePe', 'Atlassian',
  'Salesforce', 'Adobe', 'Infosys', 'TCS', 'Wipro', 'Accenture', 'Deloitte', 'Thoughtworks',
]

/** Cities for multi-location preferences (India and abroad). */
export const preferenceLocations = [
  ...['Bengaluru', 'Chennai', 'Hyderabad', 'Pune', 'Mumbai', 'Delhi NCR', 'Kolkata', 'Ahmedabad', 'Coimbatore', 'Kochi', 'Thiruvananthapuram', 'Jaipur', 'Chandigarh', 'Indore'].map((city) => ({ city, region: 'India' })),
  ...['Singapore', 'Dubai', 'London', 'Berlin', 'Amsterdam', 'Toronto', 'New York', 'San Francisco', 'Sydney', 'Tokyo'].map((city) => ({ city, region: 'Abroad' })),
]
