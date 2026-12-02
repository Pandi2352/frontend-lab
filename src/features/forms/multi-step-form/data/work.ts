/*
  Work experience options and a mock company search API (module-level, waits like a server).
*/

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export type Company = { name: string; industry: string; headquarters: string }

const companies: Company[] = [
  { name: 'Tata Consultancy Services', industry: 'IT services', headquarters: 'Mumbai' },
  { name: 'Infosys', industry: 'IT services', headquarters: 'Bengaluru' },
  { name: 'Wipro', industry: 'IT services', headquarters: 'Bengaluru' },
  { name: 'HCLTech', industry: 'IT services', headquarters: 'Noida' },
  { name: 'Tech Mahindra', industry: 'IT services', headquarters: 'Pune' },
  { name: 'Cognizant', industry: 'IT services', headquarters: 'Chennai' },
  { name: 'Accenture', industry: 'Consulting', headquarters: 'Bengaluru' },
  { name: 'Zoho Corporation', industry: 'Software products', headquarters: 'Chennai' },
  { name: 'Freshworks', industry: 'Software products', headquarters: 'Chennai' },
  { name: 'Chargebee', industry: 'Software products', headquarters: 'Chennai' },
  { name: 'Flipkart', industry: 'E-commerce', headquarters: 'Bengaluru' },
  { name: 'Swiggy', industry: 'Food delivery', headquarters: 'Bengaluru' },
  { name: 'Zomato', industry: 'Food delivery', headquarters: 'Gurugram' },
  { name: 'Razorpay', industry: 'Fintech', headquarters: 'Bengaluru' },
  { name: 'PhonePe', industry: 'Fintech', headquarters: 'Bengaluru' },
  { name: 'Paytm', industry: 'Fintech', headquarters: 'Noida' },
  { name: 'Google India', industry: 'Technology', headquarters: 'Bengaluru' },
  { name: 'Microsoft India', industry: 'Technology', headquarters: 'Hyderabad' },
  { name: 'Amazon India', industry: 'E-commerce', headquarters: 'Bengaluru' },
  { name: 'HDFC Bank', industry: 'Banking', headquarters: 'Mumbai' },
  { name: 'ICICI Bank', industry: 'Banking', headquarters: 'Mumbai' },
  { name: 'Larsen & Toubro', industry: 'Engineering', headquarters: 'Mumbai' },
  { name: 'Ashok Leyland', industry: 'Automotive', headquarters: 'Chennai' },
  { name: 'TVS Motor Company', industry: 'Automotive', headquarters: 'Chennai' },
]

/** Companies whose name or industry matches. */
export async function searchCompanies(query: string): Promise<Company[]> {
  await wait(300)
  const q = query.trim().toLowerCase()
  return companies
    .filter((company) => company.name.toLowerCase().includes(q) || company.industry.toLowerCase().includes(q))
    .sort((a, b) => Number(!a.name.toLowerCase().startsWith(q)) - Number(!b.name.toLowerCase().startsWith(q)))
    .slice(0, 8)
}

export const employmentStatuses = ['employed', 'self-employed', 'not-working', 'fresher', 'student'] as const
export type EmploymentStatus = (typeof employmentStatuses)[number]

/** Has a current or last job to describe. */
export const hasJob = (status: string) => status === 'employed' || status === 'self-employed' || status === 'not-working'
/** Working right now (notice period and "currently working" apply). */
export const isWorking = (status: string) => status === 'employed' || status === 'self-employed'

export const workCities = [
  'Bengaluru', 'Chennai', 'Hyderabad', 'Pune', 'Mumbai', 'Delhi', 'Gurugram', 'Noida', 'Kolkata', 'Ahmedabad', 'Coimbatore', 'Kochi',
  'Thiruvananthapuram', 'Mysuru', 'Madurai', 'Jaipur', 'Chandigarh', 'Indore', 'Bhubaneswar', 'Visakhapatnam', 'Singapore', 'Dubai',
  'London', 'New York', 'San Francisco', 'Toronto', 'Sydney',
]
