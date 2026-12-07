import { getDatabase } from "./db.ts";
import { initializeDatabase } from "./schema.ts";
const state = globalThis as typeof globalThis & { demchReadyV6?: Promise<void> };
export async function database() {
  const db = getDatabase();
  // Development bootstraps empty local storage; production migrations are an explicit deployment step.
  if (process.env.NODE_ENV !== "production") {
    state.demchReadyV6 ??= initializeDatabase(db).catch(error => { state.demchReadyV6 = undefined; throw error; });
    await state.demchReadyV6;
  }
  return db;
}
