// Retest batch 2 (RT-5, RT-34): the database library wraps Postgres errors, so the
// "already exists" code (23505) can sit one level down in `cause`. Checking only the
// top level turned clear "already exists" answers into "Server error".
export function isUniqueViolation(err: unknown): boolean {
  const top = err as { code?: unknown; cause?: { code?: unknown } } | null | undefined;
  return top?.code === "23505" || top?.cause?.code === "23505";
}
