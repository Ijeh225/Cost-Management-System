// Retest batch 1 (RT-36/37/38/43/44): VAT is charged only on invoice lines that are
// not marked "no VAT" (vatExempt), such as customs duty paid for the client.

export type VatLine = { amount: number | string; vatExempt?: boolean | null };

const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function invoiceVatTotals(lines: VatLine[], ratePercent: number) {
  const rate = Number.isFinite(ratePercent) && ratePercent > 0 ? ratePercent : 0;
  let subtotal = 0;
  let exemptSubtotal = 0;
  for (const line of lines) {
    const amount = Number(line.amount ?? 0);
    subtotal += amount;
    if (line.vatExempt) exemptSubtotal += amount;
  }
  subtotal = round2(subtotal);
  exemptSubtotal = round2(exemptSubtotal);
  const taxableSubtotal = round2(subtotal - exemptSubtotal);
  const vatAmount = round2(taxableSubtotal * rate / 100);
  return { subtotal, taxableSubtotal, exemptSubtotal, vatAmount, total: round2(subtotal + vatAmount) };
}

/** The VAT % actually charged, worked out on the VAT-bearing lines only. */
export function effectiveVatRate(vatAmount: number | string, lines: VatLine[]): number | null {
  const vat = Number(vatAmount ?? 0);
  const { taxableSubtotal } = invoiceVatTotals(lines, 0);
  if (!(vat > 0) || !(taxableSubtotal > 0)) return vat > 0 ? null : 0;
  return round2(vat / taxableSubtotal * 100);
}

/** Owner decision Q2: the container's own price goes on the invoice; the client's
 * agreed rate is used only when the container has no price. */
export function invoiceLineAmount(containerPrice: string | number | null | undefined, agreedRate: number | null | undefined): number {
  const price = Number(containerPrice ?? 0);
  if (Number.isFinite(price) && price > 0) return price;
  return agreedRate != null && Number.isFinite(agreedRate) ? agreedRate : 0;
}

export const DUTY_LINE_DESCRIPTION = "Customs duty paid on your behalf (reimbursable, no VAT)";
