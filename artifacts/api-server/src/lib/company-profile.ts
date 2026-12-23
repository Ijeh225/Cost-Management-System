import { z } from "zod";

// Fix 1 (owner decision D1, approved 2026-12-23): one Company Profile per installation,
// stored as JSON in the existing key/value `settings` table. Every print reads it.
export const COMPANY_PROFILE_KEY = "companyProfile";
export const MAX_LOGO_BYTES = 300 * 1024;
const line = (max: number) => z.string().trim().max(max).default("");
export const companyProfileSchema = z.object({
  companyName: line(120),
  tagline: line(160),
  address: line(400),
  phone: line(80),
  email: z.union([z.literal(""), z.string().trim().email().max(160)]).default(""),
  rcNumber: line(40),
  taxNumber: line(40),
  bankName: line(120),
  bankAccountName: line(160),
  bankAccountNumber: z.union([z.literal(""), z.string().trim().regex(/^\d{6,20}$/, "Account number must be 6 to 20 digits")]).default(""),
  appName: line(60),
  logoDataUrl: z.union([z.literal(""), z.string().regex(/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/, "Logo must be a PNG or JPEG picture")]).default(""),
}).strict().superRefine((p, ctx) => {
  if (p.logoDataUrl) {
    const b64 = p.logoDataUrl.slice(p.logoDataUrl.indexOf(",") + 1);
    const bytes = Math.floor(b64.length * 3 / 4) - (b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0);
    if (bytes > MAX_LOGO_BYTES) ctx.addIssue({ code: "custom", path: ["logoDataUrl"], message: "Logo must be 300 KB or smaller" });
  }
});
export type CompanyProfile = z.infer<typeof companyProfileSchema>;
export const EMPTY_COMPANY_PROFILE: CompanyProfile = companyProfileSchema.parse({});

export function parseStoredCompanyProfile(raw: string | null | undefined): CompanyProfile {
  if (!raw) return EMPTY_COMPANY_PROFILE;
  try {
    const parsed = companyProfileSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : EMPTY_COMPANY_PROFILE;
  } catch { return EMPTY_COMPANY_PROFILE; }
}
export function publicCompanyProfile(p: CompanyProfile) {
  return { companyName: p.companyName, appName: p.appName, logoDataUrl: p.logoDataUrl };
}
