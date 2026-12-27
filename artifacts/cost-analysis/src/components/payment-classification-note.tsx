import type { PaymentClassificationSummary } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/format";

/*
 * Plain-words note (wording review 2026-12-27): on screen the short warnings show and the
 * long accounting policy is folded under "More detail". Printed reports pass `printable`
 * so the full policy is printed.
 */
export function PaymentClassificationNote({ data, printable }: { data?: PaymentClassificationSummary; printable?: boolean }) {
  if (!data) return null;
  const warnings = <>
    {data.unclassifiedCount > 0 && <p className="text-destructive font-medium">To check: {data.unclassifiedCount} payment{data.unclassifiedCount === 1 ? "" : "s"} ({formatCurrency(data.totals.unclassified)}) without a type yet, so not counted as costs. Open Payment Schedule to set the type.</p>}
    {!!data.missingOverheadSourceCount && <p className="text-destructive font-medium">To check: {data.missingOverheadSourceCount} old office-cost payment{data.missingOverheadSourceCount === 1 ? " has" : "s have"} no category.</p>}
  </>;
  if (printable) return <div className="space-y-1 text-xs"><p>{data.policy}</p>{warnings}</div>;
  return <div className="space-y-1 text-xs">
    {warnings}
    <details className="text-muted-foreground"><summary className="cursor-pointer">More detail</summary><p className="mt-1 leading-relaxed">{data.policy}</p></details>
  </div>;
}
