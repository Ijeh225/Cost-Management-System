import { describe, expect, it } from "vitest";
import { invoiceVatTotals, effectiveVatRate, invoiceLineAmount } from "../lib/invoice-vat.js";

describe("retest batch 1: VAT only on lines that carry VAT", () => {
  it("charges no VAT on reimbursable duty lines (retest step 126)", () => {
    const lines = [
      { amount: 450000, vatExempt: false },
      { amount: 450000, vatExempt: false },
      { amount: 1200000, vatExempt: true },
      { amount: 1200000, vatExempt: true },
    ];
    const t = invoiceVatTotals(lines, 7.5);
    expect(t.subtotal).toBe(3300000);
    expect(t.taxableSubtotal).toBe(900000);
    expect(t.exemptSubtotal).toBe(2400000);
    expect(t.vatAmount).toBe(67500);
    expect(t.total).toBe(3367500);
  });

  it("shows the true 7.5% rate on the taxable base, not 2.0% (retest step 128)", () => {
    const lines = [{ amount: 900000 }, { amount: 2400000, vatExempt: true }];
    expect(effectiveVatRate(67500, lines)).toBe(7.5);
    expect(effectiveVatRate(0, lines)).toBe(0);
  });

  it("treats old lines without the mark as taxable", () => {
    expect(invoiceVatTotals([{ amount: "1000.00" }, { amount: "500.50" }], 7.5).vatAmount).toBe(112.54);
  });

  it("uses the container price first and the agreed rate only when there is no price (retest step 138)", () => {
    expect(invoiceLineAmount("260000", 250000)).toBe(260000);
    expect(invoiceLineAmount("0", 250000)).toBe(250000);
    expect(invoiceLineAmount(null, 250000)).toBe(250000);
    expect(invoiceLineAmount(null, null)).toBe(0);
  });

  it("ignores a missing or negative VAT rate", () => {
    expect(invoiceVatTotals([{ amount: 100 }], NaN).vatAmount).toBe(0);
    expect(invoiceVatTotals([{ amount: 100 }], -5).vatAmount).toBe(0);
  });
});
