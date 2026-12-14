import {coversPostcode,localMinute,slotOpenUntil} from './config.mjs';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash} from 'node:crypto';
export function problem(status,message){return Object.assign(new Error(message),{status});}
const tidy=(x,max=200)=>typeof x==='string'?x.trim().slice(0,max):'';
const own=(o,k)=>typeof k==='string' && Object.hasOwn(o??{},k) ? o[k] : undefined;
export function createOrders(dbFile, config, clock=()=>new Date()){
 const db=new DatabaseSync(dbFile);
 db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS orders (reference TEXT PRIMARY KEY, request_key TEXT UNIQUE NOT NULL, payload_hash TEXT NOT NULL, created TEXT NOT NULL, slot_id TEXT NOT NULL, data TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('received','accepted','ready','completed','cancelled'))); CREATE INDEX IF NOT EXISTS orders_slot ON orders(slot_id,status);");
 const taken=db.prepare("SELECT count(*) AS n FROM orders WHERE slot_id=? AND status <> 'cancelled'");
 const sold=db.prepare("SELECT coalesce(sum(json_extract(l.value,'$.qty') * coalesce(json_extract(l.value,'$.netMl'), CASE json_extract(l.value,'$.size') WHEN 'petit' THEN 100 WHEN 'moyen' THEN 180 WHEN 'grand' THEN 250 ELSE 500 END)),0) AS n FROM orders, json_each(orders.data,'$.lines') AS l WHERE slot_id=? AND status <> 'cancelled'");
 const remaining=s=>s.volumeCapacityMl==null?null:Math.max(0,s.volumeCapacityMl-sold.get(s.id).n);
 const saleSlots=()=>{const now=localMinute(clock());return config.slots.filter(s=>slotOpenUntil(s)>now&&(s.method==='pickup'||config.delivery)&&taken.get(s.id).n<s.capacity&&remaining(s)!==0);};
 const publicSlot=({capacity,volumeCapacityMl,...s})=>s;
 function catalog(){
   return {demo:config.demo,enabled:config.enabled,seller:config.seller,delivery:config.delivery?{postcodes:config.delivery.postcodes,cents:config.delivery.cents,minimumCents:config.delivery.minimumCents,radiusKm:config.delivery.radiusKm}:null,sizes:config.sizes,
     flavors:Object.fromEntries(Object.entries(config.flavors).filter(([,v])=>v.active===true)),extras:Object.fromEntries(Object.entries(config.extras).filter(([,v])=>v.active===true)),
     slots:saleSlots().map(s=>({...publicSlot(s),remainingMl:remaining(s)}))};
 }
 function itemsValue(items){
   if(!Array.isArray(items)||!items.length||items.length>20)throw problem(400,'Ajoute entre 1 et 20 lignes à ton panier.');
   let units=0,totalMl=0,subtotal=0,iceSubtotal=0;
   const lines=items.map(x=>{
     const s=own(config.sizes,x?.size);
     if(!s||!Array.isArray(x?.flavors)||!x.flavors.length||x.flavors.length>s.maxFlavors||new Set(x.flavors).size!==x.flavors.length||!Array.isArray(x.extras)||x.extras.length>3||new Set(x.extras).size!==x.extras.length||!Number.isInteger(x.qty)||x.qty<1||x.qty>12)throw problem(400,'Une ligne du panier n’est plus valide.');
     const flavors=x.flavors.map(id=>{const p=own(config.flavors,id);if(p?.active!==true)throw problem(409,'Un parfum du panier n’est plus disponible.');return p.label;});
     const extras=x.extras.map(id=>{const e=own(config.extras,id);if(e?.active!==true)throw problem(409,'Un supplément n’est plus disponible.');return e;});
     const unit=s.cents+extras.reduce((n,e)=>n+e.cents,0); units+=x.qty;totalMl+=x.qty*s.netMl;iceSubtotal+=x.qty*s.cents;subtotal+=unit*x.qty;
     return {size:x.size,format:s.label,quantity:s.quantity,netMl:s.netMl,flavors,extras:extras.map(e=>e.label),qty:x.qty,unitCents:unit};
   });
   if(units>30)throw problem(400,'Maximum 30 pots par commande.');
   return {lines,subtotal,totalMl,iceSubtotal};
 }
 function save(input){
   if(!config.enabled)throw problem(503,'Les commandes ne sont pas encore ouvertes.');
   const key=tidy(input?.key,100);
   if(!/^[a-f0-9-]{36}$/i.test(key))throw problem(400,'Référence de session invalide.');
   const hash=createHash('sha256').update(JSON.stringify({...input,key})).digest('hex');
   db.exec('BEGIN IMMEDIATE');
   try{
     const prior=db.prepare('SELECT * FROM orders WHERE request_key=?').get(key);
     if(prior){if(prior.payload_hash!==hash)throw problem(409,'Cette demande a déjà été utilisée. Ouvre un nouveau panier pour la modifier.');db.exec('COMMIT');return receipt(prior);}
     const method=input.method;
     if(!['pickup','delivery'].includes(method)||method==='delivery'&&!config.delivery)throw problem(400,'Mode de retrait ou de livraison indisponible.');
     const slot=saleSlots().find(s=>s.id===input.slot&&s.method===method);
     if(!slot)throw problem(409,'Ce créneau n’est plus disponible. Choisis-en un autre.');
     const {lines,subtotal,totalMl,iceSubtotal}=itemsValue(input.items);
     const left=remaining(slot);
     if(left!==null&&totalMl>left)throw problem(409,'Il reste '+(left/1000).toLocaleString('fr-BE')+' L sur cette tournée. Ajuste le panier ou choisis un autre samedi.');
     const name=config.demo?'Client Test':tidy(input.customer?.name,100), email=config.demo?'client@example.test':tidy(input.customer?.email,180).toLowerCase(),phone=config.demo?(method==='delivery'?'0400000000':''):tidy(input.customer?.phone,30);
     if(name.length<2||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||(!config.demo&&!input.accepted))throw problem(400,'Vérifie ton nom, ton e-mail et l’acceptation des conditions.');
     let address=null;
     if(method==='delivery'){
       const min=config.delivery.minimumCents??0;
       if(iceSubtotal<min)throw problem(400,'Minimum de glaces pour la livraison : '+new Intl.NumberFormat('fr-BE',{style:'currency',currency:'EUR'}).format(min/100)+'.');
       address={street:tidy(input.address?.street,150),postcode:tidy(input.address?.postcode,10),city:tidy(input.address?.city,100)};
       if(!coversPostcode(config.delivery,address.postcode))throw problem(400,'Ce code postal n’est pas dans la zone de livraison.');
       if(config.demo)address={street:'12, rue Fictive',postcode:address.postcode,city:'Commune de test'};
       if(address.street.length<5||address.city.length<2||phone.length<6)throw problem(400,'Vérifie l’adresse et le téléphone.');
     }
     const deliveryCents=method==='delivery'?config.delivery.cents:0,totalCents=subtotal+deliveryCents;
     if(input.expectedTotal!==totalCents)throw problem(409,'Le total a changé. Vérifie ton panier avant de recommander.');
     const reference='BS-'+randomBytes(6).toString('hex').toUpperCase();
     const created=clock().toISOString();
     const data={method,slot:publicSlot(slot),lines,subtotal,deliveryCents,totalCents,customer:{name,email,phone},address,demo:config.demo,
       payment:'on_handover',termsAcceptedAt:!config.demo?created:null};
     db.prepare('INSERT INTO orders VALUES (?,?,?,?,?,?,?)').run(reference,key,hash,created,slot.id,JSON.stringify(data),'received');
     db.exec('COMMIT');return receipt({reference,created,status:'received',data:JSON.stringify(data)});
   }catch(e){db.exec('ROLLBACK');throw e;}
 }
 function receipt(row){const d=JSON.parse(row.data);return {reference:row.reference,created:row.created,status:row.status,method:d.method,slot:d.slot,totalCents:d.totalCents,demo:d.demo,payment:d.payment};}
 function list(){return db.prepare('SELECT reference, created, status, data FROM orders ORDER BY created DESC LIMIT 200').all().map(row=>({...row,data:JSON.parse(row.data)}));}
 const next={received:['accepted','cancelled'],accepted:['ready','cancelled'],ready:['completed','cancelled'],completed:[],cancelled:[]};
 function update(reference,status){
   if(!/^BS-[0-9A-F]{12}$/.test(reference))throw problem(404,'Commande inconnue.');
   const r=db.prepare('SELECT * FROM orders WHERE reference=?').get(reference);
   if(!r)throw problem(404,'Commande inconnue.');
   if(!next[r.status].includes(status))throw problem(409,'Ce changement de statut n’est pas possible.');
   if(db.prepare('UPDATE orders SET status=? WHERE reference=? AND status=?').run(status,reference,r.status).changes!==1)throw problem(409,'La commande a déjà été modifiée.');
   return receipt({...r,status});
 }
 return {catalog,save,list,update,close:()=>db.close()};
}
