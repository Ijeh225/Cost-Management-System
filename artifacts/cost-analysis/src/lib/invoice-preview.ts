// Match invoice creation (retest batch 1, owner decision Q2): the container's own
// price goes on the invoice; the client's agreed rate is used only when the
// container has no price.
export function invoiceItemAmount(clearingCharges: string | number | null | undefined, agreedRate: number | null | undefined): number {
  const price = Number(clearingCharges ?? 0);
  if (Number.isFinite(price) && price > 0) return price;
  return agreedRate != null ? agreedRate : 0;
}

export function invoicePriceSource(clearingCharges: string | number | null | undefined, agreedRate: number | null | undefined): string {
  const price = Number(clearingCharges ?? 0);
  if (Number.isFinite(price) && price > 0) return "container price";
  return agreedRate != null ? "client agreed rate (no container price)" : "no price set";
}

export function invoicePreview(amounts: number[], vatRate: number) {
  const subtotal = amounts.reduce((sum, amount) => sum + amount, 0);
  const vatAmount = subtotal * vatRate / 100;
  return { subtotal, vatAmount, total: subtotal + vatAmount };
}
