import { Router } from "express";
import { z } from "zod";
import { db, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireSuperAdmin, type AuthRequest } from "../lib/auth.js";
import { COMPANY_PROFILE_KEY, companyProfileSchema, parseStoredCompanyProfile, publicCompanyProfile } from "../lib/company-profile.js";

export const companyProfileRouter = Router();

async function readProfile() {
  const [row] = await db.select({ value: settingsTable.value }).from(settingsTable).where(eq(settingsTable.key, COMPANY_PROFILE_KEY)).limit(1);
  return parseStoredCompanyProfile(row?.value);
}

// Login page and browser tab: only the names and logo, never address or bank details.
companyProfileRouter.get("/company-profile/public", async (_req, res) => {
  try { res.setHeader("Cache-Control", "no-store"); return res.json(publicCompanyProfile(await readProfile())); }
  catch (err) { console.error("[company profile]", err); return res.status(500).json({ error: "Server error" }); }
});

companyProfileRouter.get("/company-profile", requireAuth, async (_req, res) => {
  try { res.setHeader("Cache-Control", "no-store"); return res.json(await readProfile()); }
  catch (err) { console.error("[company profile]", err); return res.status(500).json({ error: "Server error" }); }
});

companyProfileRouter.put("/company-profile", requireSuperAdmin, async (req: AuthRequest, res) => {
  try {
    const profile = companyProfileSchema.parse(req.body);
    const value = JSON.stringify(profile), now = new Date();
    await db.insert(settingsTable).values({ key: COMPANY_PROFILE_KEY, value, updatedAt: now })
      .onConflictDoUpdate({ target: settingsTable.key, set: { value, updatedAt: now } });
    return res.json(profile);
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.issues[0]?.message ?? "Invalid company profile", field: err.issues[0]?.path.join(".") });
    console.error("[company profile]", err); return res.status(500).json({ error: "Server error" });
  }
});
