import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {demoConfig,validateLive} from '../shop/config.mjs';
import {createOrders} from '../shop/orders.mjs';
import {app} from '../shop/server.mjs';
const date=new Date('2027-01-03T11:00:00Z'),clock=()=>date;
const config=()=>demoConfig(date);
const payload=c=>({key:randomUUID(),items:[{size:'1l',flavors:['oreo','vanille'],extras:['coulis'],qty:2}],method:'pickup',slot:c.slots[0].id,expectedTotal:3350,customer:{name:'Client Test',email:'client@example.test'}});
const run=(fn,c=config())=>{const s=createOrders(':memory:',c,clock);try{return fn(s,c);}finally{s.close();}};
test('total calculé côté serveur et commande persistée',()=>run((s,c)=>{
 const p=payload(c),saved=s.save(p);
 assert.match(saved.reference,/^BS-[0-9A-F]{12}$/);assert.equal(saved.totalCents,3350);
 assert.equal(s.list()[0].data.lines[0].unitCents,1675);assert.equal(s.list()[0].data.lines[0].flavors[1],'Vanille Pure');
 assert.equal(saved.demo,true);assert.equal(saved.customer,undefined);assert.equal(saved.payment,'on_handover');
}));
test('total modifié refusé et aucun enregistrement',()=>run((s,c)=>{
 assert.throws(()=>s.save({...payload(c),expectedTotal:1}),{status:409});assert.equal(s.list().length,0);
}));
test('un même envoi rejoué ne crée pas de doublon',()=>run((s,c)=>{
 const p=payload(c);assert.equal(s.save(p).reference,s.save(p).reference);assert.equal(s.list().length,1);
 assert.throws(()=>s.save({...p,expectedTotal:1}),{status:409});
}));
test('créneau complet puis rouvert après annulation',()=>{const c=config();c.slots[0].capacity=1;return run(s=>{
 const one=s.save(payload(c));assert(!s.catalog().slots.some(v=>v.id===c.slots[0].id));assert.throws(()=>s.save(payload(c)),{status:409});
 s.update(one.reference,'cancelled');assert(s.catalog().slots.some(v=>v.id===c.slots[0].id));assert(s.save(payload(c)).reference);
},c);});
test('les statuts suivent la progression responsable',()=>run((s,c)=>{
 const r=s.save(payload(c));assert.throws(()=>s.update(r.reference,'completed'),{status:409});
 for(const step of ['accepted','ready','completed'])assert.equal(s.update(r.reference,step).status,step);
 assert.throws(()=>s.update(r.reference,'cancelled'),{status:409});
}));
test('restrictions format, parfum inactif et doublon',()=>run((s,c)=>{
 const p=payload(c),i=p.items[0];
 assert.throws(()=>s.save({...p,items:[{...i,size:'500ml'}]}),{status:400});
 assert.throws(()=>s.save({...p,items:[{...i,flavors:['oreo','oreo']}]}),{status:400});
 assert.throws(()=>s.save({...p,items:[{...i,flavors:['__proto__']}]}),{status:409});
 c.flavors.oreo.active=false;assert.throws(()=>s.save(p),{status:409});
}));
const deliveryPayload=c=>({...payload(c),method:'delivery',slot:c.slots.find(s=>s.method==='delivery').id,expectedTotal:4040,address:{street:'Rue fictive 12',postcode:'0001',city:'Ville test'}});
test('tournée du samedi : zone, prix et données fictives',()=>run((s,c)=>{
 const p=deliveryPayload(c);
 assert.throws(()=>s.save({...p,address:{...p.address,postcode:'0002'}}),{status:400});
 assert.throws(()=>s.save({...p,expectedTotal:3350}),{status:409});
 const saved=s.save({...p,customer:{name:'À ne pas conserver',email:'private@example.test'},address:{...p.address,street:'À ne pas conserver'}});
 assert.equal(saved.totalCents,4040);assert.equal(saved.method,'delivery');
 assert.equal(s.list()[0].data.customer.email,'client@example.test');
 assert.equal(s.list()[0].data.address.street,'12, rue Fictive');
 c.delivery=null;assert.throws(()=>s.save({...p,key:randomUUID()}),{status:400});
}));
test('seule une tournée par samedi et clôture à l’heure de Bruxelles',()=>{
 const c=config(),routes=c.slots.filter(s=>s.method==='delivery');
 assert.equal(routes.length,2);
 assert.equal(new Set(routes.map(s=>s.date)).size,2);
 assert(routes.every(s=>new Date(s.date+'T12:00Z').getUTCDay()===6));
 let now=new Date('2027-01-08T16:59:00Z');
 const s=createOrders(':memory:',c,()=>now);
 try{
   assert(s.catalog().slots.some(v=>v.id===routes[0].id));
   now=new Date('2027-01-08T17:00:00Z');
   assert(!s.catalog().slots.some(v=>v.id===routes[0].id));
   assert.throws(()=>s.save(deliveryPayload(c)),{status:409});
 }finally{s.close();}
 const p=structuredClone(c);p.delivery.postcodes=['6210'];p.delivery.zoneReviewed=true;p.delivery.coldChainReviewed=true;
 p.slots.push({...routes[0],id:'duplicate'});
 assert.throws(()=>validateLive(p,{}),/une seule tournée par samedi/);
 p.slots.pop();p.slots.find(s=>s.method==='delivery').date='2027-01-10';
 assert.throws(()=>validateLive(p,{}),/une seule tournée par samedi/);
});
test('volume de la tournée partagé et libéré en cas d’annulation',()=>{
 const c=config(),slot=c.slots.find(s=>s.method==='delivery');
 slot.volumeCapacityMl=3000;
 return run(s=>{
   const one=s.save(deliveryPayload(c));
   assert.equal(s.catalog().slots.find(s=>s.id===slot.id).remainingMl,1000);
   assert.throws(()=>s.save(deliveryPayload(c)),{status:409,message:/reste 1 L/});
   s.update(one.reference,'cancelled');
   assert.equal(s.catalog().slots.find(s=>s.id===slot.id).remainingMl,3000);
   assert(s.save(deliveryPayload(c)).reference);
 },c);
});
test('fermeture et absence de fiches bloquent la mise en vente réelle',()=>run((s,c)=>{
 c.enabled=false;assert.throws(()=>s.save(payload(c)),{status:503});
 assert.throws(()=>validateLive({...c,demo:false},{}),/fiches alimentaires/);
}));
test('les commandes survivent au redémarrage',()=>{
 const dir=mkdtempSync(join(tmpdir(),'bulle-test-')),path=join(dir,'orders.sqlite'),c=config();
 let s=createOrders(path,c,clock);
 try{const a=s.save(payload(c));s.close();s=createOrders(path,c,clock);assert.equal(s.list()[0].reference,a.reference);}
 finally{s.close();rmSync(dir,{recursive:true,force:true});}
});
test('HTTP : achat, accès responsable protégé, origine étrangère rejetée',async()=>{
 const token='x'.repeat(38), server=app({env:{SHOP_DB:':memory:',SHOP_ADMIN_TOKEN:token},clock});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port,c=config();
 const body=JSON.stringify(payload(c));
 const call=(path,options)=>fetch(origin+path,options);
 try{
   assert.equal((await call('/')).status,200);assert.equal((await call('/icon-192.png')).headers.get('content-type'),'image/png');
   assert.equal((await call('/api/admin/orders')).status,401);
   assert.equal((await call('/api/orders',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://example.test'},body})).status,403);
   assert.equal((await call('/api/orders',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body})).status,201);
   const r=await call('/api/admin/orders',{headers:{authorization:'Bearer '+token}});assert.equal((await r.json()).orders.length,1);
 }finally{await new Promise(resolve=>server.close(resolve));}
});

test('prix des trois formats et quota de 6 L décompté en volume',()=>run((s,c)=>{
 c.delivery.minimumCents=0; // Teste uniquement les trois prix et le quota de volume.
 const p=deliveryPayload(c);
 for(const [size,expectedTotal] of [['500ml',1490],['1l',2290],['6l',10290]]){
   const order={...p,key:randomUUID(),expectedTotal,items:[{size,flavors:['caramel'],extras:[],qty:1}]};
   assert.equal(s.save(order).totalCents,expectedTotal);
 }
 assert.equal(s.catalog().slots.find(x=>x.id===p.slot).remainingMl,4500);
 assert.throws(()=>s.save({...p,expectedTotal:10290,items:[{size:'6l',flavors:['caramel'],extras:[],qty:1}]}),{status:409,message:/reste 4,5 L/});
 assert.throws(()=>s.save({...p,items:[{size:'petit',flavors:['caramel'],extras:[],qty:1}]}),{status:400});
}));

test('forfait 6,90 € et minimum 24 € de glaces hors suppléments, sans minimum au retrait',()=>run((s,c)=>{
 const p=deliveryPayload(c),row={size:'500ml',flavors:['caramel'],extras:['coulis'],qty:2};
 assert.throws(()=>s.save({...p,items:[row],expectedTotal:2440}),{status:400,message:/Minimum de glaces/});
 const edge={size:'500ml',flavors:['caramel'],extras:[],qty:3};
 assert.equal(s.save({...p,items:[edge],expectedTotal:3090}).totalCents,3090);
 assert.equal(s.save({...payload(c),items:[{...edge,qty:1}],expectedTotal:800}).totalCents,800);
}));
