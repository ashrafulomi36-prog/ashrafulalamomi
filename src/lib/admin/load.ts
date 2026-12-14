import "server-only";
import { createUserClient } from "@/lib/supabase/server";

type Row = Record<string, unknown> & { id: string };

/** Load all rows of a table as the signed-in owner (RLS applies; also sees hidden/unpublished rows). */
export async function loadRows(table: string, order = "display_order", select = "*"): Promise<Row[]> {
  const db = await createUserClient();
  const { data, error } = await db.from(table).select(select).order(order, { ascending: true });
  if (error) throw new Error(`${table}: ${error.message}`);
  return (data ?? []) as unknown as Row[];
}
export async function loadOne(table: string, filter: [string, unknown]) {
  const db = await createUserClient();
  const { data } = await db.from(table).select("*").eq(filter[0], filter[1] as string).maybeSingle();
  return (data ?? null) as Record<string, unknown> | null;
}
