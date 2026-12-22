type SqlExecutor = {
  query(query: string): Promise<unknown>;
};

// Owner rule (2026-12-22, fix 33): a job closes only when its empty container is
// returned to the shipping line, proven by the shipping line's Equipment
// Interchange Receipt (EIR). Two optional columns, added without touching data.
export async function ensureEmptyReturnSchema(pool: SqlExecutor) {
  await pool.query(`ALTER TABLE containers ADD COLUMN IF NOT EXISTS empty_return_from TEXT`);
  await pool.query(`ALTER TABLE containers ADD COLUMN IF NOT EXISTS empty_return_eir TEXT`);
}
