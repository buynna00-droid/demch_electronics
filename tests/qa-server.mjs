// Isolated production-build QA harness. Never opens .data/commerce or a company database.
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { spawn, spawnSync } from 'node:child_process';
import { initializeDatabase } from '../src/server/schema.ts';
const db=await PGlite.create();
await initializeDatabase(db);
for(const [id,price,stock] of [['puriday',1000,20],['stevoor',2000,10],['ro',3000,0],['macro',5000,10]]) {
  await db.query(`UPDATE products SET price_mnt=$2,price_approved=true,stock=$3,stock_approved=true,inventory_authority='local',source_reference='PHASE 6 QA FIXTURE ONLY',approved_at=now(),installation_eligible=true WHERE id=$1`,[id,price,stock]);
}
await db.query(`UPDATE products SET sale_mnt=800,sale_approved=true,sale_start=now()-interval '1 day',sale_end=now()+interval '1 day' WHERE id='puriday'`);
const sqlServer=new PGLiteSocketServer({db,host:'127.0.0.1',port:5547,maxConnections:20});
await sqlServer.start();
const axe=await readFile(new URL('../node_modules/axe-core/axe.min.js',import.meta.url));
const assets=createServer((req,res)=>{if(req.url!=='/axe.js'){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'});res.end(axe);});
await new Promise(resolve=>assets.listen(3111,'127.0.0.1',resolve));
const app=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port','3105'],{windowsHide:true,stdio:['ignore','inherit','inherit'],env:{...process.env,NODE_ENV:'production',DATABASE_URL:'postgresql://postgres@127.0.0.1:5547/postgres?sslmode=disable',APP_ORIGIN:'http://localhost:3105',ENABLE_COD:'true',ENABLE_BANK_TRANSFER:'false'}});
console.log('QA ONLY: production build on localhost:3105, in-memory fixture DB, axe on localhost:3111. No real prices or orders.');
let stopping=false;
async function stop(){if(stopping)return;stopping=true;if(process.platform==='win32')spawnSync('taskkill',['/PID',String(app.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});else app.kill('SIGTERM');await sqlServer.stop();await db.close();await new Promise(resolve=>assets.close(resolve));process.exit(0);}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
app.on('exit',()=>{if(!stopping)void stop();});
process.stdin.setEncoding('utf8');process.stdin.on('data',async data=>{
  if(data.trim()==='status') console.log(JSON.stringify({orders:(await db.query('SELECT count(*)::int AS count FROM orders')).rows[0].count,installations:(await db.query('SELECT count(*)::int AS count FROM installation_requests')).rows[0].count,payments:(await db.query('SELECT status,count(*)::int FROM payments GROUP BY status')).rows}));
  if(data.trim()==='stop')await stop();
});
