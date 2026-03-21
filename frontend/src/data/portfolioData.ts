export interface PortfolioCompany {
  name: string;
  desc: string;
  sector: string;
  stage: string;
  flag: string;
  country: string;
  region: string;
  color: string;
  arr?: string;
  teamSize?: number;
  raised?: string;
  ecosystem?: string;
  featured?: boolean;
}

export const companies: PortfolioCompany[] = [
  { name: "NeuralCart", desc: "AI-powered retail automation", sector: "AI", stage: "Seed", flag: "🇸🇦", country: "Saudi Arabia", region: "MENA", color: "#E8922A", featured: true, arr: "$1.2M", teamSize: 18, raised: "$2.5M", ecosystem: "USAM" },
  { name: "FinFlow", desc: "B2B payments infrastructure", sector: "FinTech", stage: "Series A", flag: "🇦🇪", country: "UAE", region: "MENA", color: "#D9512B", featured: true, arr: "$3.8M", teamSize: 42, raised: "$8M", ecosystem: "RAISE" },
  { name: "GreenStack", desc: "Climate tech solutions", sector: "Climate", stage: "Pre-Seed", flag: "🇪🇬", country: "Egypt", region: "MENA", color: "#E8922A" },
  { name: "HealthBridge", desc: "Telemedicine platform", sector: "HealthTech", stage: "Seed", flag: "🇳🇬", country: "Nigeria", region: "Africa", color: "#D9512B" },
  { name: "EduVerse", desc: "Learning management system", sector: "EdTech", stage: "Seed", flag: "🇵🇰", country: "Pakistan", region: "Asia", color: "#E8922A" },
  { name: "DataHive", desc: "Enterprise data platform", sector: "SaaS", stage: "Series A", flag: "🇮🇳", country: "India", region: "Asia", color: "#D9512B", featured: true, arr: "$2.1M", teamSize: 35, raised: "$6M", ecosystem: "Flowly AI" },
  { name: "CargoLink", desc: "Logistics optimization", sector: "Logistics", stage: "Seed", flag: "🇸🇦", country: "KSA", region: "MENA", color: "#E8922A" },
  { name: "MedSynth", desc: "Drug discovery AI", sector: "AI", stage: "Pre-Series A", flag: "🇺🇸", country: "USA", region: "Americas", color: "#D9512B" },
  { name: "PayRoute", desc: "Cross-border payments", sector: "FinTech", stage: "Seed", flag: "🇬🇭", country: "Ghana", region: "Africa", color: "#E8922A" },
  { name: "BuildOS", desc: "Construction SaaS", sector: "SaaS", stage: "Seed", flag: "🇧🇷", country: "Brazil", region: "Americas", color: "#E8922A" },
  { name: "AgriPulse", desc: "AgriTech insights", sector: "AgriTech", stage: "Pre-Seed", flag: "🇰🇪", country: "Kenya", region: "Africa", color: "#D9512B" },
  { name: "VaultAI", desc: "AI security layer", sector: "AI", stage: "Seed", flag: "🇩🇪", country: "Germany", region: "Europe", color: "#D9512B" },
  { name: "TechBridge", desc: "Developer tools", sector: "SaaS", stage: "Seed", flag: "🇸🇬", country: "Singapore", region: "Asia", color: "#E8922A" },
  { name: "SkyRoute", desc: "Drone logistics", sector: "Logistics", stage: "Pre-Seed", flag: "🇦🇪", country: "UAE", region: "MENA", color: "#D9512B" },
  { name: "BioGen", desc: "Biotech research tools", sector: "HealthTech", stage: "Series A", flag: "🇺🇸", country: "USA", region: "Americas", color: "#E8922A" },
  { name: "RetailPulse", desc: "Retail analytics", sector: "SaaS", stage: "Seed", flag: "🇯🇵", country: "Japan", region: "Asia", color: "#E8922A" },
  { name: "LegalAI", desc: "Legal automation", sector: "AI", stage: "Seed", flag: "🇬🇧", country: "UK", region: "Europe", color: "#D9512B" },
  { name: "CleanCore", desc: "Waste management tech", sector: "Climate", stage: "Pre-Seed", flag: "🇿🇦", country: "South Africa", region: "Africa", color: "#D9512B" },
  { name: "HRFlow", desc: "HR automation SaaS", sector: "SaaS", stage: "Seed", flag: "🇮🇳", country: "India", region: "Asia", color: "#E8922A" },
  { name: "CryptoRamp", desc: "Crypto onboarding", sector: "FinTech", stage: "Seed", flag: "🇳🇬", country: "Nigeria", region: "Africa", color: "#D9512B" },
  { name: "FoodTech Africa", desc: "Food supply chain", sector: "AgriTech", stage: "Pre-Seed", flag: "🇰🇪", country: "Kenya", region: "Africa", color: "#E8922A" },
  { name: "SpaceData", desc: "Satellite data analytics", sector: "DeepTech", stage: "Series A", flag: "🇫🇷", country: "France", region: "Europe", color: "#E8922A" },
  { name: "CareerOS", desc: "Career development AI", sector: "EdTech", stage: "Seed", flag: "🇧🇷", country: "Brazil", region: "Americas", color: "#D9512B" },
  { name: "SecureNet", desc: "Cybersecurity SaaS", sector: "Security", stage: "Pre-Series A", flag: "🇸🇦", country: "KSA", region: "MENA", color: "#D9512B" },
];

export const sectors = ["All", "AI", "FinTech", "SaaS", "HealthTech", "EdTech", "Climate", "Logistics", "AgriTech", "DeepTech", "Security"];
export const stages = ["All", "Pre-Seed", "Seed", "Pre-Series A", "Series A"];
export const regions = ["All", "MENA", "Africa", "Asia", "Americas", "Europe"];
