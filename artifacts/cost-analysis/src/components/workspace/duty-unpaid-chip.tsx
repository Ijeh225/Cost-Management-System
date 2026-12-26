import { AlertTriangle } from "lucide-react";

// Retest batch 9 (RT-19): after a duty payment was reversed, the job kept moving through
// the desks with no warning. Every desk card now shows this chip while duty is unpaid.
export function DutyUnpaidChip({ c }: { c: { duty?: number | null; dutyNotPaid?: number | null } }) {
  const unpaid = Number(c.dutyNotPaid ?? 0);
  if (!(Number(c.duty ?? 0) > 0) || !(unpaid > 0)) return null;
  return (
    <span data-testid="duty-unpaid-chip" title="Customs duty for this job is not fully paid. Check with Accounts before releasing it."
      className="inline-flex items-center gap-1 text-[10px] font-semibold border rounded-full px-2 py-0.5 text-red-500 bg-red-500/10 border-red-500/30">
      <AlertTriangle className="w-2.5 h-2.5" />
      Duty not paid: ₦{unpaid.toLocaleString("en-NG", { maximumFractionDigits: 2 })}
    </span>
  );
}
