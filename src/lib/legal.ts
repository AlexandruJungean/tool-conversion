export const LEGAL_EFFECTIVE_DATE = "20 August 2026";
export const LEGAL_LAST_UPDATED = "20 August 2026";
export const LEGAL_VERSION = "1.0";

export const OPERATOR = {
  name: "Alexandru Jungean",
  legalName: "Alexandru Jungean",
  url: "https://alexjungean.com",
  portfolio: "https://alexjungean.com",
  toolsIndex: "https://alexjungean.com/tools",
  email: "alex.jungean@gmail.com",
  phone: "+40 757 673 677",
  locality: "Cluj-Napoca",
  country: "Romania",
  countryCode: "RO",
} as const;

export const HOSTING = {
  name: "Netlify, Inc.",
  url: "https://www.netlify.com",
  privacy: "https://www.netlify.com/privacy/",
} as const;

export const SUPERVISORY_AUTHORITY = {
  name: "Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP)",
  url: "https://www.dataprotection.ro",
  email: "anpdcp@dataprotection.ro",
  address: "B-dul G-ral. Gheorghe Magheru 28-30, Sector 1, 010336 București, Romania",
} as const;

export const CONSUMER_AUTHORITY = {
  name: "Autoritatea Națională pentru Protecția Consumatorilor (ANPC)",
  url: "https://anpc.ro",
} as const;

export const LEGAL_NAV = [
  { slug: "privacy", label: "Privacy" },
  { slug: "terms", label: "Terms" },
  { slug: "cookies", label: "Cookies" },
  { slug: "legal", label: "Legal notice" },
  { slug: "acceptable-use", label: "Acceptable use" },
  { slug: "copyright", label: "Copyright" },
  { slug: "disclaimer", label: "Disclaimer" },
  { slug: "accessibility", label: "Accessibility" },
  { slug: "licenses", label: "Licenses" },
  { slug: "security", label: "Security" },
] as const;

export const FOOTER_LEGAL_NAV = [
  { slug: "privacy", label: "Privacy" },
  { slug: "terms", label: "Terms" },
  { slug: "cookies", label: "Cookies" },
  { slug: "legal", label: "Legal notice" },
] as const;

export type LegalSlug = (typeof LEGAL_NAV)[number]["slug"];
