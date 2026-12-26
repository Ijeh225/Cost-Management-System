import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { pool } from "@workspace/db";
import { ensureAccountingFoundationSchema } from "../lib/accounting-schema";
import { WAITING_SQL } from "../routes/accounting-tax";

// Retest batch 7 (known fix 28, RT-46): the Post to the Books list.
const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
let branch = 0, other = 0, container = 0, otherContainer = 0;
const q = (text: string, values: unknown[] = []) => pool.query(text, values);

beforeAll(async () => {
  await ensureAccountingFoundationSchema(pool);
  branch = (await q("INSERT INTO branches(name,short_code) VALUES($1,$2) RETURNING id", [`B7 ${suffix}`, `B7${suffix.slice(-5)}`])).rows[0].id;
  other = (await q("INSERT INTO branches(name,short_code) VALUES($1,$2) RETURNING id", [`B7 Other ${suffix}`, `B7O${suffix.slice(-5)}`])).rows[0].id;
  container = (await q("INSERT INTO containers(branch_id,container_number,bl_number,customer_name,status) VALUES($1,$2,$3,'B7 QA','documentation') RETURNING id",
    [branch, `BSEV${suffix.slice(-7)}`, `B7-BL-${suffix}`])).rows[0].id;
  otherContainer = (await q("INSERT INTO containers(branch_id,container_number,bl_number,customer_name,status) VALUES($1,$2,$3,'B7 QA','documentation') RETURNING id",
    [other, `BSEO${suffix.slice(-7)}`, `B7-OBL-${suffix}`])).rows[0].id;
  for (const section of ["delivery", "operations", "customs"])
    await q("INSERT INTO container_expense_payments(branch_id,container_id,amount,section,payment_method,reference,paid_at) VALUES($1,$2,1000,$3,'bank',$4,'2026-12-20 10:00')",
      [branch, container, section, `B7-${section}-${suffix}`]);
  await q("INSERT INTO container_expense_payments(branch_id,container_id,amount,section,payment_method,paid_at) VALUES($1,$2,1000,'delivery','bank','2026-12-20 10:00')", [other, otherContainer]);
  await q("INSERT INTO container_expense_payments(branch_id,container_id,amount,section,payment_method,paid_at) VALUES($1,$2,1000,'shipping','bank','2026-01-05 10:00')", [branch, container]);
  await q("INSERT INTO duty_payment_transactions(branch_id,container_id,amount,payment_method,reference,paid_at) VALUES($1,$2,5000,'bank',$3,'2026-12-21 10:00')", [branch, container, `B7-DUTY-${suffix}`]);
  for (const status of ["sent", "draft", "cancelled"])
    await q("INSERT INTO invoices(branch_id,invoice_number,status,subtotal,vat_amount,total,created_at) VALUES($1,$2,$3,100,0,100,'2026-12-22 10:00')", [branch, `B7-${status}-${suffix}`, status]);
});

afterAll(async () => {
  await q("DELETE FROM invoices WHERE branch_id=ANY($1::int[])", [[branch, other]]);
  await q("DELETE FROM duty_payment_transactions WHERE branch_id=ANY($1::int[])", [[branch, other]]);
  await q("DELETE FROM container_expense_payments WHERE branch_id=ANY($1::int[])", [[branch, other]]);
  await q("DELETE FROM containers WHERE id=ANY($1::int[])", [[container, otherContainer]]);
  await q("DELETE FROM shipments WHERE branch_id=ANY($1::int[])", [[branch, other]]);
  await q("DELETE FROM branches WHERE id=ANY($1::int[])", [[branch, other]]);
});

describe("retest batch 7: Post to the Books waiting list", () => {
  it("lists this branch's unposted invoices, duty and the four container cost sections from the book start", async () => {
    const rows = (await q(WAITING_SQL, [999999, branch, "2026-10-14"])).rows;
    expect(rows.map(r => `${r.kind}:${r.section ?? ""}`).sort()).toEqual(["container_payment:delivery", "container_payment:operations", "duty_payment:", "invoice:"]);
    expect(rows.every(r => r.journalStatus === null)).toBe(true);
    expect(rows.find(r => r.kind === "invoice").label).toBe(`B7-sent-${suffix}`);
    expect(rows.find(r => r.kind === "duty_payment").label).toContain(`duty (B7-DUTY-${suffix})`);
    expect(rows.find(r => r.kind === "duty_payment").date).toBe("2026-12-21");
  });
});
