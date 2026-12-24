import { pgTable, serial, text, boolean, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  branchId: integer("branch_id").notNull().default(1),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("staff"),
  roles: text("roles"),
  sectionPermission: text("section_permission"),
  sectionPermissions: text("section_permissions"),
  authorityLevel: text("authority_level"),
  jobFunction: text("job_function"),
  workspaceAccess: text("workspace_access"),
  accessProfileMigratedAt: timestamp("access_profile_migrated_at"),
  canUpload: boolean("can_upload").notNull().default(false),
  canSeeContainerPrices: boolean("can_see_container_prices").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  sessionToken: text("session_token"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
