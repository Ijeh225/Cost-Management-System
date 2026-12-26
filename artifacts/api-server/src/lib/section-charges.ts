import {
  db, shippingChargesTable, customsChargesTable, terminalChargesTable,
  deliveryChargesTable, operationsChargesTable, containerExtraChargesTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";

// Moved here from routes/container-expenses.ts (retest batch 5) so the cost-payment
// over-budget warning and the "empty section" submit check use the same sums.

export const BUILT_IN_COST_SECTIONS = ["shipping", "customs", "terminal", "delivery", "operations"] as const;

// Only these fields are money budgeted for each operational section. Never sum
// infrastructure IDs, exchange-rate helpers, or derived values such as dutyPaid.
// The previous generic numeric-field summation incorrectly counted branchId as
// money, which made an otherwise empty section display a small false charge.
export const SECTION_CHARGE_FIELDS = {
  shipping: ["shippingCompany", "shippingPaymentVat", "consignee", "finalInvoiceShippingCompany", "telexCharge", "shippingRunnings", "shippingDetentionToBePaidByCustomer"],
  customs: ["duty", "valuation", "ciu", "upCountryCustom", "dciu", "mdReleasingPackage", "ocSettlement", "ocReleaseLocal", "dcEnforcementForTransire", "complianceTeam", "cacSettlement", "crffn", "soncap", "alerts", "examinationBonus"],
  terminal: ["terminalCharges", "terminalAdditions1", "ikorouduTerminalAdditions2", "terminalDemurrageToBePaidByCustomer", "terminalPaymentVat", "wharfageFeeForNpa", "sifaxGmtSigning", "tsDcAdmin", "tincanBond", "bond", "manifest"],
  delivery: ["passingOfTruck", "passingOfTruckForEmptyReturn", "parkingForPullout", "pullout", "delivery", "emptyReturn", "unchainingTruck", "emptyCallUp", "pulloutExpenses", "transferToIkorodu", "transportAllowance"],
  operations: ["fouBooking", "fou", "scanningToPhysical", "security", "additionalDeliveryExpenses", "miscellaneous", "abandoned", "agenciesBlocks", "callUp", "transireRunnings", "officePtml", "freshPayment"],
} as const;

export function sumChargeFields(row: Record<string, unknown>, fields: readonly string[]): number {
  return fields.reduce((total, field) => {
    const amount = Number.parseFloat(String(row[field] ?? "0"));
    return total + (Number.isFinite(amount) ? amount : 0);
  }, 0);
}

export async function getSectionChargedTotals(containerId: number): Promise<Record<string, number>> {
  const [shippingRow, customsRow, terminalRow, deliveryRow, operationsRow, extraRows] = await Promise.all([
    db.select().from(shippingChargesTable).where(eq(shippingChargesTable.containerId, containerId)),
    db.select().from(customsChargesTable).where(eq(customsChargesTable.containerId, containerId)),
    db.select().from(terminalChargesTable).where(eq(terminalChargesTable.containerId, containerId)),
    db.select().from(deliveryChargesTable).where(eq(deliveryChargesTable.containerId, containerId)),
    db.select().from(operationsChargesTable).where(eq(operationsChargesTable.containerId, containerId)),
    db.select({ section: containerExtraChargesTable.section, amount: containerExtraChargesTable.amount })
      .from(containerExtraChargesTable).where(eq(containerExtraChargesTable.containerId, containerId)),
  ]);

  const extraBySection: Record<string, number> = {};
  for (const r of extraRows) {
    const sec = r.section;
    if (sec) {
      extraBySection[sec] = (extraBySection[sec] ?? 0) + parseFloat(r.amount ?? "0");
    }
  }

  return {
    shipping:   (shippingRow[0]   ? sumChargeFields(shippingRow[0]   as Record<string, unknown>, SECTION_CHARGE_FIELDS.shipping)   : 0) + (extraBySection.shipping   ?? 0),
    customs:    (customsRow[0]    ? sumChargeFields(customsRow[0]    as Record<string, unknown>, SECTION_CHARGE_FIELDS.customs)    : 0) + (extraBySection.customs    ?? 0),
    terminal:   (terminalRow[0]   ? sumChargeFields(terminalRow[0]   as Record<string, unknown>, SECTION_CHARGE_FIELDS.terminal)   : 0) + (extraBySection.terminal   ?? 0),
    delivery:   (deliveryRow[0]   ? sumChargeFields(deliveryRow[0]   as Record<string, unknown>, SECTION_CHARGE_FIELDS.delivery)   : 0) + (extraBySection.delivery   ?? 0),
    operations: (operationsRow[0] ? sumChargeFields(operationsRow[0] as Record<string, unknown>, SECTION_CHARGE_FIELDS.operations) : 0) + (extraBySection.operations ?? 0),
  };
}
