/** True when a Supabase/PostgREST error is a Postgres unique violation (23505). */
export function isUniqueViolation(error: { code?: string } | null): boolean {
  return error?.code === "23505";
}

/** True when a write named a column the database doesn't have yet (PostgREST PGRST204, Postgres 42703). */
export function isMissingColumn(error: { code?: string } | null): boolean {
  return error?.code === "PGRST204" || error?.code === "42703";
}
