/** Stable serialization for retry payloads even when JSONB returns a different property order. */
export function canonicalJson(value:unknown):string {
  return JSON.stringify(value,(_key,item)=>item && typeof item==="object" && !Array.isArray(item)
    ? Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]])) : item);
}
