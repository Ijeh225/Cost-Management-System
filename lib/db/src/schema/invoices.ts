import { pgTable, serial, integer, text, numeric, timestamp, date, boolean, uniqueIndex, type AnyPgColumn } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { containersTable } from "./containers";
import { clientsTable } from "./clients";
import { banksTable } from "./banks";
import { clientDepositsTable } from "./client-deposits";

export const invoicesTable = pgTable("invoices", {
  id: serial("id").primaryKey(),
  branchId: integer("branch_id").notNull().default(1),
  containerId: integer("container_id").references(() => containersTable.id, { onDelete: "set null" }),
  clientId: integer("client_id").references(() => clientsTable.id, { onDelete: "set null" }),
  invoiceNumber: text("invoice_number").notNull().unique(),
  status: text("status").notNull().default("draft"),
  subtotal: numeric("subtotal", { precision: 15, scale: 2 }).notNull().default("0"),
  vatAmount: numeric("vat_amount", { precision: 15, scale: 2 }).notNull().default("0"),
  total: numeric("total", { precision: 15, scale: 2 }).notNull().default("0"),
  // Retest batch 1: the VAT % chosen when the invoice was made. VAT applies only
  // to lines that are not marked vatExempt. Null on invoices made before this.
  vatRate: numeric("vat_rate", { precision: 6, scale: 3 }),
  dueDate: date("due_date"),
  notes: text("notes").notNull().default(""),
  writtenOffAmount: numeric("written_off_amount", { precision: 15, scale: 2 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const invoiceItemsTable = pgTable("invoice_items", {
  id: serial("id").primaryKey(),
  branchId: integer("branch_id").notNull().default(1),
  invoiceId: integer("invoice_id").notNull().references(() => invoicesTable.id, { onDelete: "cascade" }),
  containerId: integer("container_id").references(() => containersTable.id, { onDelete: "set null" }),
  description: text("description").notNull().default("Clearing Charges"),
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull().default("0"),
  // Retest batch 1: true for reimbursable lines (e.g. customs duty paid for the
  // client) that carry no VAT.
  vatExempt: boolean("vat_exempt").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const invoicePaymentsTable = pgTable("invoice_payments", {
  id: serial("id").primaryKey(),
  branchId: integer("branch_id").notNull().default(1),
  invoiceId: integer("invoice_id").notNull().references(() => invoicesTable.id, { onDelete: "cascade" }),
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  paidAt: timestamp("paid_at").notNull().defaultNow(),
  paymentMethod: text("payment_method").notNull().default("transfer"),
  reference: text("reference").notNull().default(""),
  notes: text("notes").notNull().default(""),
  bankId: integer("bank_id").references(() => banksTable.id, { onDelete: "set null" }),
  sourceDepositId: integer("source_deposit_id").references((): AnyPgColumn => clientDepositsTable.id, { onDelete: "restrict" }),
  settlementRequestKey: text("settlement_request_key"),
  settlementRequestAmount: numeric("settlement_request_amount", { precision: 15, scale: 2 }),
  entryType: text("entry_type").notNull().default("payment"),
  reversalOfPaymentId: integer("reversal_of_payment_id").references((): AnyPgColumn => invoicePaymentsTable.id, { onDelete: "restrict" }),
  reversalReason: text("reversal_reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("invoice_payments_settlement_request_idx").on(table.settlementRequestKey)
    .where(sql`${table.settlementRequestKey} IS NOT NULL`),
]);

export type Invoice = typeof invoicesTable.$inferSelect;
export type InvoiceItem = typeof invoiceItemsTable.$inferSelect;
export type InvoicePayment = typeof invoicePaymentsTable.$inferSelect;
