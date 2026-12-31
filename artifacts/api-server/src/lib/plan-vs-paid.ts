// Feature Batch 4 (owner approved 2026-12-31): planned vs paid, grouped by client.
type Money = { budgeted: number; disbursed: number; variance: number };
export type ReconRow = {
  containerId: number; customerName: string; clientId?: number | null;
  sections: Record<string, Money>; totals: Money;
};
export type ClientGroup = {
  key: string; clientId: number | null; customerName: string; containers: number;
  sections: Record<string, Money>; totals: Money; overPlanContainers: number;
};

const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
const add = (a: Money, b: Money): Money => ({ budgeted: a.budgeted + b.budgeted, disbursed: a.disbursed + b.disbursed, variance: a.variance + b.variance });
const zero = (): Money => ({ budgeted: 0, disbursed: 0, variance: 0 });

/** Linked client first; otherwise the typed customer name (capitals and spaces ignored). */
export function groupByClient(rows: ReconRow[]): ClientGroup[] {
  const map = new Map<string, ClientGroup>();
  for (const r of rows) {
    const key = r.clientId ? `client:${r.clientId}` : `name:${norm(r.customerName || "(no customer)")}`;
    let g = map.get(key);
    if (!g) {
      g = { key, clientId: r.clientId ?? null, customerName: r.customerName || "(no customer)", containers: 0, sections: {}, totals: zero(), overPlanContainers: 0 };
      map.set(key, g);
    }
    g.containers++;
    g.totals = add(g.totals, r.totals);
    if (r.totals.variance > 0.005) g.overPlanContainers++;
    for (const [sec, m] of Object.entries(r.sections)) g.sections[sec] = add(g.sections[sec] ?? zero(), m);
  }
  return [...map.values()].sort((a, b) => b.totals.variance - a.totals.variance);
}
