import { createHash } from "node:crypto";
import type { Database } from "../db.ts";
import { catalogBatchSchema,type InternalSystemAdapter,IntegrationUnavailable } from "./contracts.ts";
import { canonicalJson } from "./canonical-json.ts";

/** Stage validated proposals only. Source ownership and operator approval are not yet agreed. */
export async function stageCatalogBatch(db:Database,system:string,raw:unknown) {
  if (!system.trim() || system.length>100 || system==="unconfigured") throw new IntegrationUnavailable();
  const parsed=catalogBatchSchema.parse(raw);
  const payload=canonicalJson(parsed);
  if (Buffer.byteLength(payload)>2_000_000) throw new Error("Catalog proposal exceeds 2 MB.");
  const digest=createHash("sha256").update(payload).digest("hex");
  return db.transaction(async sql=>{
    await sql.query(`INSERT INTO integration_inbox(system,batch_id,digest,payload) VALUES($1,$2,$3,$4::jsonb) ON CONFLICT(system,batch_id) DO NOTHING`,[system,parsed.batchId,digest,payload]);
    const row=(await sql.query(`SELECT digest,status FROM integration_inbox WHERE system=$1 AND batch_id=$2`,[system,parsed.batchId])).rows[0];
    if(row.digest!==digest) throw new Error("Batch identifier was reused with different content.");
    return {status:row.status,cursor:parsed.cursor};
  });
}
export async function pullCatalogProposal(db:Database,adapter:InternalSystemAdapter,cursor:string|null) {
  if(!adapter.capabilities.catalogRead) throw new IntegrationUnavailable();
  return stageCatalogBatch(db,adapter.system,await adapter.readCatalog(cursor));
}
