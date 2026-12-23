import { useQuery } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";

// Fix 1 (owner decision D1): the Company Profile set by the owner in Settings.
export type CompanyProfile = {
  companyName: string; tagline: string; address: string; phone: string; email: string;
  rcNumber: string; taxNumber: string; bankName: string; bankAccountName: string; bankAccountNumber: string;
  appName: string; logoDataUrl: string;
};
export type PublicCompanyProfile = Pick<CompanyProfile, "companyName" | "appName" | "logoDataUrl">;
export const COMPANY_PROFILE_QUERY_KEY = ["/api/company-profile"];
export const PUBLIC_COMPANY_PROFILE_QUERY_KEY = ["/api/company-profile/public"];

export function useCompanyProfile() {
  return useQuery<CompanyProfile>({ queryKey: COMPANY_PROFILE_QUERY_KEY, queryFn: () => customFetch<CompanyProfile>("/api/company-profile"), staleTime: 5 * 60_000, retry: false });
}
export function usePublicCompanyProfile() {
  return useQuery<PublicCompanyProfile>({ queryKey: PUBLIC_COMPANY_PROFILE_QUERY_KEY, queryFn: () => customFetch<PublicCompanyProfile>("/api/company-profile/public"), staleTime: 5 * 60_000, retry: false });
}
/** The name printed on papers: the company name, else the app name, else a placeholder. */
export function companyDisplayName(p?: Partial<CompanyProfile> | null) {
  return p?.companyName?.trim() || p?.appName?.trim() || "Your company name";
}
