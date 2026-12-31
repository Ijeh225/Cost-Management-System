import { describe, expect, it } from "vitest";
import { groupByClient } from "../lib/plan-vs-paid.js";

const m = (b: number, d: number) => ({ budgeted: b, disbursed: d, variance: d - b });
const row = (id: number, name: string, clientId: number | null, ship: [number, number], term: [number, number]) => {
  const sections = { shipping: m(...ship), terminal: m(...term) };
  return { containerId: id, customerName: name, clientId, sections, totals: m(ship[0] + term[0], ship[1] + term[1]) };
};

describe("groupByClient", () => {
  const rows = [
    row(1, "Steady Importers", 5, [100, 120], [50, 50]),
    row(2, "Steady Importers Ltd (typo)", 5, [200, 180], [0, 0]),
    row(3, "  walk-in   CUSTOMER ", null, [10, 10], [0, 30]),
    row(4, "Walk-in customer", null, [0, 0], [5, 0]),
  ];
  const g = groupByClient(rows);
  it("groups by linked client, else by name ignoring capitals and spaces", () => {
    expect(g).toHaveLength(2);
    expect(g.find(x => x.clientId === 5)!.containers).toBe(2);
    expect(g.find(x => x.clientId === null)!.containers).toBe(2);
  });
  it("adds up planned, paid and difference per section and in total", () => {
    const s = g.find(x => x.clientId === 5)!;
    expect(s.sections.shipping).toEqual({ budgeted: 300, disbursed: 300, variance: 0 });
    expect(s.totals).toEqual({ budgeted: 350, disbursed: 350, variance: 0 });
    expect(s.overPlanContainers).toBe(1);
  });
  it("group totals equal the container totals", () => {
    const sum = (k: "budgeted" | "disbursed") => g.reduce((t, x) => t + x.totals[k], 0);
    expect(sum("budgeted")).toBe(rows.reduce((t, r) => t + r.totals.budgeted, 0));
    expect(sum("disbursed")).toBe(rows.reduce((t, r) => t + r.totals.disbursed, 0));
  });
  it("most over plan first", () => expect(g[0].clientId).toBeNull()); // walk-in: +15 vs steady 0
});
