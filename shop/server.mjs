import http from 'node:http';
import fs from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash,timingSafeEqual} from 'node:crypto';
import {demoConfig,validateLive} from './config.mjs';
import {createOrders,problem} from './orders.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/manifest+json',svg:'image/svg+xml',png:'image/png',webp:'image/webp'};
export function app({env=process.env,clock=()=>new Date()}={}){
 const demo=env.SHOP_MODE!=='live';
 const config=demo?demoConfig(clock()):validateLive(JSON.parse(fs.readFileSync(env.SHOP_CONFIG??resolve(root,'shop-config.json'),'utf8')),env);
 const dbPath=env.SHOP_DB??resolve(root,'data',demo?'essai.sqlite':'commandes.sqlite');
 if(dbPath!==':memory:')fs.mkdirSync(dirname(dbPath),{recursive:true,mode:0o700});
 const orders=createOrders(dbPath,config,clock);
 const routes={'/':'index.html','/manifest.webmanifest':'public/manifest.json','/sw.js':'public/sw.js','/offline.html':'public/offline.html','/icon.svg':'public/icon.svg','/icon-192.png':'public/icon-192.png','/icon-512.png':'public/icon-512.png','/responsable':'public/admin.html','/admin.js':'public/admin.js'};
 for(const asset of fs.readdirSync(resolve(root,'assets')))if(/^[a-z0-9-]+[.]webp$/.test(asset))routes['/assets/'+asset]='assets/'+asset;
 const inline=fs.readFileSync(resolve(root,'index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)?.[1]??'';
 const hash=createHash('sha256').update(inline).digest('base64');
 const buckets=new Map();
 function rate(req,kind,max){
   const now=Date.now(),key=(req.socket.remoteAddress??'unknown')+':'+kind;
   if(buckets.size>5000)for(const [k,v] of buckets)if(v.until<now)buckets.delete(k);
   if(buckets.size>5500&&!buckets.has(key))throw problem(429,'Réessaie dans une minute.');
   const b=buckets.get(key);if(!b||b.until<now){buckets.set(key,{n:1,until:now+60000});return;}
   if(++b.n>max)throw problem(429,'Réessaie dans une minute.');
 }
 function verifyAdmin(req){
   const offered=(req.headers.authorization??'').match(/^Bearer (.+)$/)?.[1]??'';
   const secret=env.SHOP_ADMIN_TOKEN??'';
   if(secret.length<32||!timingSafeEqual(createHash('sha256').update(secret).digest(),createHash('sha256').update(offered).digest()))throw problem(401,'Accès responsable requis.');
 }
 function writeAllowed(req){
   if(req.headers['content-type']?.split(';')[0]!=='application/json')throw problem(415,'Format de requête invalide.');
   const target=env.SHOP_ORIGIN??('http://'+req.headers.host);
   if(!demo&&req.headers.origin!==target||demo&&req.headers.origin&&req.headers.origin!==target)throw problem(403,'Origine non autorisée.');
 }
 async function body(req){
   let chunks=[],count=0;
   for await (const chunk of req){count+=chunk.length;if(count>24000)throw problem(413,'Requête trop grande.');chunks.push(chunk);}
   try{const parsed=JSON.parse(Buffer.concat(chunks).toString());if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error();return parsed;}catch{throw problem(400,'Requête illisible.');}
 }
 const server=http.createServer(async(req,res)=>{
   const path=(req.url??'/').split('?')[0];const method=req.method;
   res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
   res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'sha256-"+hash+"'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
   res.setHeader('Cache-Control','no-store'); if(demo)res.setHeader('X-Robots-Tag','noindex, nofollow');
   res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
   const json=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));};
   try{
     if(method==='GET'&&path==='/api/catalog')return json(200,orders.catalog());
     if(method==='POST'&&path==='/api/orders'){rate(req,'customer',12);writeAllowed(req);return json(201,orders.save(await body(req)));}
     if(path==='/api/admin/orders'||path.startsWith('/api/admin/orders/')){
       rate(req,'admin',50);verifyAdmin(req);
       if(method==='GET'&&path==='/api/admin/orders')return json(200,{demo,orders:orders.list()});
       if(method==='PATCH'&&path.startsWith('/api/admin/orders/')){writeAllowed(req);const v=await body(req);return json(200,orders.update(path.split('/').pop(),v.status));}
     }
     if((method==='GET'||method==='HEAD')&&Object.hasOwn(routes,path)){
       const file=routes[path]; const ext=path==='/responsable'||path==='/'?'html':file.split('.').pop();
       res.writeHead(200,{'Content-Type':types[ext]??'application/octet-stream'});return res.end(method==='HEAD'?undefined:fs.readFileSync(resolve(root,file)));
     }
     return json(404,{error:'Page introuvable.'});
   }catch(e){if(!e.status)console.error('Erreur serveur',e.code??e.name);if(!res.headersSent)json(e.status??500,{error:e.status?e.message:'Service indisponible. Réessaie dans un instant.'});else res.end();}
 });
 server.on('close',()=>orders.close());
 return server;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const arg=(name)=>{const i=process.argv.indexOf(name);return i<0?undefined:process.argv[i+1];};
 const port=Number(arg('--port')??process.env.PORT??4173);const host=arg('--host')??process.env.HOST??'127.0.0.1';
 app().listen(port,host,()=>console.log('La Bulle sucrée : http://'+host+':'+port));
}
