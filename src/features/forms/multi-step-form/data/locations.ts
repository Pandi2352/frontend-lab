/*
  Mock location API for the Address step. Each call waits a little like a real server.
  Real data for India (all states, districts of Tamil Nadu / Karnataka / Kerala, some cities and localities)
  and the US states. Everything else returns [], so the selects let the user type their own value.
  Functions are module-level (stable), which the selects need for `loadOptions`.
*/

type Option = { value: string; label: string; description?: string; keywords?: string[] }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const toOptions = (names: string[], description?: (name: string) => string | undefined): Option[] =>
  names.map((name) => ({ value: name, label: name, description: description?.(name) }))

const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]
const indianUnionTerritories = [
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
  'Ladakh', 'Lakshadweep', 'Puducherry',
]
const usStates = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii',
  'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan',
  'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
  'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
]

const districts: Record<string, string[]> = {
  'Tamil Nadu': [
    'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram',
    'Kanyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur',
    'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi',
    'Tiruchirappalli', 'Tirunelveli', 'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore', 'Viluppuram',
    'Virudhunagar',
  ],
  Karnataka: [
    'Bagalkot', 'Ballari', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban', 'Bidar', 'Chamarajanagar', 'Chikkaballapur',
    'Chikkamagaluru', 'Chitradurga', 'Dakshina Kannada', 'Davanagere', 'Dharwad', 'Gadag', 'Hassan', 'Haveri', 'Kalaburagi', 'Kodagu',
    'Kolar', 'Koppal', 'Mandya', 'Mysuru', 'Raichur', 'Ramanagara', 'Shivamogga', 'Tumakuru', 'Udupi', 'Uttara Kannada',
    'Vijayanagara', 'Vijayapura', 'Yadgir',
  ],
  Kerala: [
    'Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam', 'Kottayam', 'Kozhikode', 'Malappuram', 'Palakkad',
    'Pathanamthitta', 'Thiruvananthapuram', 'Thrissur', 'Wayanad',
  ],
}

const cities: Record<string, string[]> = {
  Chennai: ['Chennai'],
  Chengalpattu: ['Tambaram', 'Chengalpattu', 'Pallavaram'],
  Coimbatore: ['Coimbatore', 'Pollachi', 'Mettupalayam'],
  Madurai: ['Madurai', 'Melur', 'Usilampatti'],
  'Bengaluru Urban': ['Bengaluru', 'Yelahanka'],
  Mysuru: ['Mysuru', 'Nanjangud'],
  Ernakulam: ['Kochi', 'Aluva', 'Perumbavoor'],
  Thiruvananthapuram: ['Thiruvananthapuram', 'Neyyattinkara'],
}

type Locality = { name: string; pin: string; city: string; district: string; state: string }

const locality = (city: string, district: string, state: string, list: [string, string][]): Locality[] =>
  list.map(([name, pin]) => ({ name, pin, city, district, state }))

const localities: Locality[] = [
  ...locality('Chennai', 'Chennai', 'Tamil Nadu', [
    ['Adyar', '600020'], ['Anna Nagar', '600040'], ['Egmore', '600008'], ['Guindy', '600032'], ['Mylapore', '600004'],
    ['Nungambakkam', '600034'], ['Porur', '600116'], ['T. Nagar', '600017'], ['Velachery', '600042'], ['Besant Nagar', '600090'],
  ]),
  ...locality('Tambaram', 'Chengalpattu', 'Tamil Nadu', [['East Tambaram', '600059'], ['West Tambaram', '600045']]),
  ...locality('Coimbatore', 'Coimbatore', 'Tamil Nadu', [
    ['R.S. Puram', '641002'], ['Gandhipuram', '641012'], ['Peelamedu', '641004'], ['Saibaba Colony', '641011'],
  ]),
  ...locality('Madurai', 'Madurai', 'Tamil Nadu', [['Anna Nagar', '625020'], ['Tallakulam', '625002'], ['Goripalayam', '625002']]),
  ...locality('Bengaluru', 'Bengaluru Urban', 'Karnataka', [
    ['Koramangala', '560034'], ['Indiranagar', '560038'], ['Whitefield', '560066'], ['Jayanagar', '560041'], ['HSR Layout', '560102'],
    ['Electronic City', '560100'], ['Marathahalli', '560037'], ['Malleshwaram', '560003'],
  ]),
  ...locality('Kochi', 'Ernakulam', 'Kerala', [['Kakkanad', '682030'], ['Edappally', '682024'], ['Fort Kochi', '682001'], ['Vyttila', '682019']]),
]

/** First two digits of an Indian PIN -> state (only clear, single-state ranges). */
const pinPrefixes: [number, number, string][] = [
  [11, 11, 'Delhi'], [30, 34, 'Rajasthan'], [36, 39, 'Gujarat'], [40, 44, 'Maharashtra'], [45, 48, 'Madhya Pradesh'],
  [50, 50, 'Telangana'], [51, 53, 'Andhra Pradesh'], [56, 59, 'Karnataka'], [60, 64, 'Tamil Nadu'], [67, 69, 'Kerala'],
  [70, 74, 'West Bengal'], [75, 77, 'Odisha'], [78, 78, 'Assam'],
]

/** State that an Indian PIN belongs to (from its first two digits), or null when unknown. */
export function stateForPin(pin: string) {
  const prefix = Number(pin.slice(0, 2))
  return pinPrefixes.find(([from, to]) => prefix >= from && prefix <= to)?.[2] ?? null
}

export async function fetchStates(country: string): Promise<Option[]> {
  await wait(450)
  if (country === 'IN') return [...toOptions(indianStates), ...toOptions(indianUnionTerritories, () => 'Union territory')]
  if (country === 'US') return toOptions(usStates)
  return []
}

export async function fetchDistricts(state: string): Promise<Option[]> {
  await wait(400)
  return toOptions(districts[state] ?? [])
}

export async function fetchCities(district: string): Promise<Option[]> {
  await wait(350)
  return toOptions(cities[district] ?? [])
}

export type LocalitySuggestion = { label: string; description: string; postalCode: string }

/** Localities of a city that match the text (all of them for empty text). */
export async function searchLocalities(city: string, query: string): Promise<LocalitySuggestion[]> {
  await wait(250)
  const q = query.trim().toLowerCase()
  return localities
    .filter((item) => item.city === city && item.name.toLowerCase().includes(q))
    .sort((a, b) => Number(!a.name.toLowerCase().startsWith(q)) - Number(!b.name.toLowerCase().startsWith(q)))
    .map((item) => ({ label: item.name, description: `${item.city} · ${item.pin}`, postalCode: item.pin }))
}

export type PostalLookup = { locality?: string; city?: string; district?: string; state?: string }

/** Address parts for a postal code: exact for known PINs, only the state for other Indian PINs. */
export async function lookupPostalCode(code: string, country: string): Promise<PostalLookup | null> {
  await wait(500)
  if (country !== 'IN') return null
  const exact = localities.find((item) => item.pin === code)
  if (exact) return { locality: exact.name, city: exact.city, district: exact.district, state: exact.state }
  const state = stateForPin(code)
  return state ? { state } : null
}
