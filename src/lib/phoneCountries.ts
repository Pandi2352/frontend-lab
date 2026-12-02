/** Country calling codes and phone number rules. Data only (used by CountryCodeSelect and PhoneInput). */

export type PhoneCountry = {
  /** ISO 3166 code, e.g. "IN". */
  iso: string
  /** Country name in English (from the browser). */
  name: string
  /** Calling code without "+", e.g. "91". */
  dial: string
  /** Digits in a national number (without the calling code): [min, max]. */
  length: [number, number]
  /** How to show the number: "#" = a digit. */
  pattern: string
}

// "ISO:dial" pairs.
const dialCodes =
  'AF:93 AL:355 DZ:213 AS:1684 AD:376 AO:244 AI:1264 AG:1268 AR:54 AM:374 AW:297 AU:61 AT:43 AZ:994 BS:1242 BH:973 BD:880 ' +
  'BB:1246 BY:375 BE:32 BZ:501 BJ:229 BM:1441 BT:975 BO:591 BA:387 BW:267 BR:55 IO:246 VG:1284 BN:673 BG:359 BF:226 BI:257 ' +
  'KH:855 CM:237 CA:1 CV:238 KY:1345 CF:236 TD:235 CL:56 CN:86 CO:57 KM:269 CK:682 CR:506 HR:385 CU:53 CW:599 CY:357 CZ:420 ' +
  'CD:243 DK:45 DJ:253 DM:1767 DO:1809 TL:670 EC:593 EG:20 SV:503 GQ:240 ER:291 EE:372 ET:251 FK:500 FO:298 FJ:679 FI:358 ' +
  'FR:33 PF:689 GA:241 GM:220 GE:995 DE:49 GH:233 GI:350 GR:30 GL:299 GD:1473 GU:1671 GT:502 GG:44 GN:224 GW:245 GY:592 ' +
  'HT:509 HN:504 HK:852 HU:36 IS:354 IN:91 ID:62 IR:98 IQ:964 IE:353 IM:44 IL:972 IT:39 CI:225 JM:1876 JP:81 JE:44 JO:962 ' +
  'KZ:7 KE:254 KI:686 XK:383 KW:965 KG:996 LA:856 LV:371 LB:961 LS:266 LR:231 LY:218 LI:423 LT:370 LU:352 MO:853 MK:389 ' +
  'MG:261 MW:265 MY:60 MV:960 ML:223 MT:356 MH:692 MR:222 MU:230 MX:52 FM:691 MD:373 MC:377 MN:976 ME:382 MS:1664 MA:212 ' +
  'MZ:258 MM:95 NA:264 NR:674 NP:977 NL:31 NC:687 NZ:64 NI:505 NE:227 NG:234 NU:683 KP:850 MP:1670 NO:47 OM:968 PK:92 PW:680 ' +
  'PS:970 PA:507 PG:675 PY:595 PE:51 PH:63 PL:48 PT:351 PR:1787 QA:974 CG:242 RE:262 RO:40 RU:7 RW:250 KN:1869 LC:1758 ' +
  'VC:1784 WS:685 SM:378 ST:239 SA:966 SN:221 RS:381 SC:248 SL:232 SG:65 SX:1721 SK:421 SI:386 SB:677 SO:252 ZA:27 KR:82 ' +
  'SS:211 ES:34 LK:94 SD:249 SR:597 SZ:268 SE:46 CH:41 SY:963 TW:886 TJ:992 TZ:255 TH:66 TG:228 TO:676 TT:1868 TN:216 TR:90 ' +
  'TM:993 TC:1649 TV:688 VI:1340 UG:256 UA:380 AE:971 GB:44 US:1 UY:598 UZ:998 VU:678 VA:379 VE:58 VN:84 YE:967 ZM:260 ZW:263'

// Known lengths and display patterns. Others use 6–14 digits in groups of three.
const rules: Record<string, { length: [number, number]; pattern: string }> = {
  IN: { length: [10, 10], pattern: '##### #####' },
  US: { length: [10, 10], pattern: '(###) ###-####' },
  CA: { length: [10, 10], pattern: '(###) ###-####' },
  GB: { length: [10, 10], pattern: '#### ######' },
  AE: { length: [9, 9], pattern: '## ### ####' },
  SA: { length: [9, 9], pattern: '## ### ####' },
  AU: { length: [9, 9], pattern: '### ### ###' },
  SG: { length: [8, 8], pattern: '#### ####' },
  FR: { length: [9, 9], pattern: '# ## ## ## ##' },
  DE: { length: [10, 11], pattern: '### ########' },
  CN: { length: [11, 11], pattern: '### #### ####' },
  JP: { length: [10, 10], pattern: '## #### ####' },
  PK: { length: [10, 10], pattern: '### #######' },
  BD: { length: [10, 10], pattern: '#### ######' },
  LK: { length: [9, 9], pattern: '## ### ####' },
  NP: { length: [10, 10], pattern: '### #######' },
  MY: { length: [9, 10], pattern: '## #### ####' },
  QA: { length: [8, 8], pattern: '#### ####' },
  KW: { length: [8, 8], pattern: '#### ####' },
  OM: { length: [8, 8], pattern: '#### ####' },
  BH: { length: [8, 8], pattern: '#### ####' },
  NZ: { length: [8, 10], pattern: '## ### ####' },
  IE: { length: [9, 9], pattern: '## ### ####' },
  ZA: { length: [9, 9], pattern: '## ### ####' },
  NG: { length: [10, 10], pattern: '### ### ####' },
  KE: { length: [9, 9], pattern: '### ######' },
  BR: { length: [10, 11], pattern: '## #####-####' },
  MX: { length: [10, 10], pattern: '## #### ####' },
}

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

export const phoneCountries: PhoneCountry[] = dialCodes
  .split(' ')
  .map((pair) => {
    const [iso, dial] = pair.split(':')
    const rule = rules[iso] ?? { length: [6, 14] as [number, number], pattern: '### ### ### ### ##' }
    return { iso, dial, name: regionNames.of(iso) ?? iso, ...rule }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

export const findPhoneCountry = (iso: string | null | undefined) => phoneCountries.find((country) => country.iso === iso)

/** Country from a browser language like "en-IN" -> "IN". */
export function countryFromBrowser() {
  const region = navigator.language.split('-')[1]?.toUpperCase()
  return region && findPhoneCountry(region) ? region : null
}
