import { sql } from "drizzle-orm";

// Hold button (RT-22, owner approved 2026-12-28): Customs can stop a container at
// Examination. A hold records why, who, when and the lifting note. While a hold is
// open the job cannot move on to Final Release, Delivery or Closed.
export const HOLD_REASONS = {
  customs_query: "Customs query (value / HS code)",
  physical_exam: "Physical examination ordered",
  demand_notice: "Demand notice / extra duty to pay",
  other_agency: "Other agency (SON, NAFDAC, Quarantine…)",
  documents: "Documents missing or wrong",
  customer: "Waiting for the customer",
  other: "Other",
} as const;
export type HoldReason = keyof typeof HOLD_REASONS;
export const HOLD_REASON_CODES = Object.keys(HOLD_REASONS) as HoldReason[];
/** A hold longer than this many days shows in "Needs your attention" on Home. */
export const HOLD_WARN_DAYS = 3;
/** Holds are put on only at this stage (owner answer 1). */
export const HOLD_STAGE = "examination";
/** Stages a held container cannot move to (owner answer 2). */
export const STAGES_BLOCKED_BY_HOLD = ["final_release", "delivery", "closed"];

type SqlExecutor = { query(query: string): Promise<unknown> };

export async function ensureContainerHoldSchema(pool: SqlExecutor) {
  await pool.query(`CREATE TABLE IF NOT EXISTS container_holds (
    id SERIAL PRIMARY KEY,
    container_id INTEGER NOT NULL REFERENCES containers(id) ON DELETE CASCADE,
    branch_id INTEGER NOT NULL REFERENCES branches(id),
    stage TEXT NOT NULL DEFAULT 'examination',
    reason TEXT NOT NULL CHECK (reason IN (${HOLD_REASON_CODES.map(c => `'${c}'`).join(",")})),
    note TEXT NOT NULL CHECK (length(trim(note)) > 0),
    expected_release DATE,
    placed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    placed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    lifted_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    lifted_at TIMESTAMPTZ,
    lift_note TEXT,
    CHECK ((lifted_at IS NULL) = (lift_note IS NULL))
  )`);
  await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS container_holds_one_open ON container_holds(container_id) WHERE lifted_at IS NULL`);
  await pool.query(`CREATE INDEX IF NOT EXISTS container_holds_branch_open ON container_holds(branch_id) WHERE lifted_at IS NULL`);
}

export function holdDays(placedAt: Date | string, now = new Date()) {
  return Math.max(0, Math.floor((now.getTime() - new Date(placedAt).getTime()) / 86_400_000));
}

type Executor = { execute: (query: ReturnType<typeof sql>) => Promise<{ rows: unknown[] }> };
export type OpenHold = { id: number; reason: HoldReason; note: string; placedAt: string; expectedRelease: string | null };

export async function openHoldFor(executor: Executor, containerId: number): Promise<OpenHold | null> {
  const result = await executor.execute(sql`SELECT id, reason, note, placed_at AS "placedAt", expected_release::text AS "expectedRelease"
    FROM container_holds WHERE container_id = ${containerId} AND lifted_at IS NULL LIMIT 1`);
  return (result.rows[0] as OpenHold | undefined) ?? null;
}

/** The refusal to send when a held container is asked to move on, or null when it may move. */
export async function holdMoveError(executor: Executor, containerId: number, nextStatus: string) {
  if (!STAGES_BLOCKED_BY_HOLD.includes(nextStatus)) return null;
  const hold = await openHoldFor(executor, containerId);
  if (!hold) return null;
  return { error: `This container is on hold: ${HOLD_REASONS[hold.reason] ?? hold.reason}. Lift the hold first.`, code: "CONTAINER_ON_HOLD" };
}
