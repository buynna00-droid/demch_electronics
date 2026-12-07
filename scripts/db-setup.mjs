import { getDatabase } from '../src/server/db.ts';
import { initializeDatabase } from '../src/server/schema.ts';
const db = getDatabase();
try { await initializeDatabase(db); const versions=await db.query('SELECT version FROM schema_migrations ORDER BY version'); console.log(`Applied database migrations: ${versions.rows.map(row=>row.version).join(', ')}. Existing catalog and orders preserved; no external synchronization performed.`); }
finally { await db.close(); }
