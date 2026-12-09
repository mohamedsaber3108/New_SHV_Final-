import portfolio from "./portfolio.json";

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
  /** Shown publicly only when true. Set in content/data/portfolio.json after the owner confirms the company. */
  verified?: boolean;
}

/** Every company in the data file, confirmed or not. For admin tooling and review only. */
export const allCompanies: PortfolioCompany[] = portfolio.companies as PortfolioCompany[];

/** Companies the site may show: verified === true. Empty until the owner confirms some. */
export const companies: PortfolioCompany[] = allCompanies.filter((c) => c.verified === true);

export const sectors = ["All", "AI", "FinTech", "SaaS", "HealthTech", "EdTech", "Climate", "Logistics", "AgriTech", "DeepTech", "Security"];
export const stages = ["All", "Pre-Seed", "Seed", "Pre-Series A", "Series A"];
export const regions = ["All", "MENA", "Africa", "Asia", "Americas", "Europe"];
