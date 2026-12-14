export const names={oreo:'Oreo Crémeux',vanille:'Vanille Pure',chocolat:'Chocolat Intense',snickers:'Snickers Croquant',caramel:'Caramel beurre salé',cookie:'Pâte à cookie',speculoos:'Spéculoos Épicé',popcorn:'Popcorn Caramel',noisette:'Noisette Torréfiée'};
export const keyNames={chantilly:'Chantilly',coulis:'Coulis',eclats:'Éclats'};
const formats={
 '500ml':{label:'500 ml',cents:800,maxFlavors:1,quantity:'500 ml',netMl:500},
 '1l':{label:'1 L',cents:1600,maxFlavors:2,quantity:'1 L',netMl:1000},
 '6l':{label:'6 L',cents:9600,maxFlavors:2,quantity:'6 L',netMl:6000},
};
export const formatKeys=Object.freeze(Object.keys(formats));
const ymd=x=>x.toISOString().slice(0,10);
export function calendarDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const x=new Date(value+'T12:00:00Z');
 return Number.isFinite(x.getTime())&&ymd(x)===value?x:null;
}
export function localMinute(now){
 return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
}
export function slotOpenUntil(slot){
 return slot.orderBy??slot.date+' '+slot.from;
}
export function coversPostcode(delivery,postcode){
 return !!delivery&&typeof postcode==='string'&&delivery.postcodes.includes(postcode.trim());
}
export function demoConfig(now=new Date()){
 const loc=localMinute(now).slice(0,10);
 const d=new Date(loc+'T12:00:00Z');
 const slots=[1,2,3].map(add=>{const x=new Date(d);x.setUTCDate(x.getUTCDate()+add);const date=x.toISOString().slice(0,10);return {id:date+'-retrait',date,from:'14:00',to:'17:00',method:'pickup',capacity:8};});
 // One delivery window per Saturday, with a Friday cutoff (fictitious hours and fees).
 const nextSaturday=(6-d.getUTCDay()+7)%7||7;
 for(const add of [nextSaturday,nextSaturday+7]){
   const saturday=new Date(d),friday=new Date(d);saturday.setUTCDate(d.getUTCDate()+add);friday.setUTCDate(d.getUTCDate()+add-1);
   const date=ymd(saturday),slot={id:date+'-tournee',date,from:'14:00',to:'18:00',orderBy:ymd(friday)+' 18:00',method:'delivery',capacity:8,volumeCapacityMl:12000};
   if(slotOpenUntil(slot)>localMinute(now))slots.push(slot);
 }
 return {demo:true,enabled:true,seller:{name:'La Bulle sucrée (démo)',pickupAddress:'Lieu de retrait fictif',email:'',legal:'',privacy:'',terms:''},delivery:{postcodes:['0001'],cents:690,minimumCents:2400,radiusKm:20},
 sizes:structuredClone(formats),
 flavors:Object.fromEntries(Object.entries(names).map(([id,label])=>[id,{label,active:true,ingredients:null,allergens:null,details:null}])),
 extras:Object.fromEntries(Object.entries(keyNames).map(([id,label])=>[id,{label,cents:75,active:true,ingredients:null,allergens:null,details:null}])),slots};
}
const present=x=>typeof x==='string'&&x.trim().length>0;
const price=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000;
export function validateLive(c,env){
 const missing=[];
 if(c.demo!==false||c.enabled!==true)missing.push('activation explicite');
 if(!env.SHOP_ORIGIN?.startsWith('https://'))missing.push('SHOP_ORIGIN HTTPS');
 if(!env.SHOP_ADMIN_TOKEN||env.SHOP_ADMIN_TOKEN.length<32)missing.push('jeton responsable');
 if(!env.SHOP_DB||env.SHOP_DB===':memory:')missing.push('base persistante');
 for(const k of ['name','pickupAddress','email','legal','privacy','terms'])if(!present(c.seller?.[k]))missing.push('vendeur : '+k);
 if(c.foodInfoReviewed!==true)missing.push('fiches alimentaires vérifiées');
 if(!c.flavors||!Object.values(c.flavors).some(v=>v.active===true)) missing.push('au moins un parfum actif');
 for(const [id,p] of [...Object.entries(c.flavors??{}),...Object.entries(c.extras??{})])if(p.active===true&&(!present(p.label)||!present(p.ingredients)||!Array.isArray(p.allergens)||!p.allergens.every(present)||!present(p.details)))missing.push('fiche : '+id);
 for(const k of formatKeys){const p=c.sizes?.[k];if(!p||!price(p.cents)||!present(p.label)||!present(p.quantity)||p.netMl!==formats[k].netMl||![1,2,3].includes(p.maxFlavors))missing.push('format : '+k);}
 if(Object.values(c.extras??{}).some(p=>p.active===true&&!price(p.cents)))missing.push('tarif supplément');
 if(!c.slots?.length)missing.push('créneau de retrait ou tournée');
 const slotIds=new Set(),deliveryDays=new Set();
 for(const s of c.slots??[]){if(!/^[a-z0-9-]{1,60}$/.test(s.id)||slotIds.has(s.id)||!calendarDate(s.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.from)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.to)||s.from>=s.to||!['pickup','delivery'].includes(s.method)||!Number.isInteger(s.capacity)||s.capacity<1||s.capacity>999)missing.push('créneau invalide');slotIds.add(s.id);
   if(s.method==='delivery'){
     if(!c.delivery||calendarDate(s.date)?.getUTCDay()!==6||deliveryDays.has(s.date))missing.push('une seule tournée par samedi');
     deliveryDays.add(s.date);
     if(!Number.isInteger(s.volumeCapacityMl)||s.volumeCapacityMl<500||s.volumeCapacityMl>250000)missing.push('limite de litres par tournée');
     if(typeof s.orderBy!=='string'||!calendarDate(s.orderBy.slice(0,10))||!/^ ([01]\d|2[0-3]):[0-5]\d$/.test(s.orderBy.slice(10))||s.orderBy>=s.date+' '+s.from)missing.push('heure limite avant la tournée');
   }
 }
 if(c.delivery&&(!Array.isArray(c.delivery.postcodes)||!c.delivery.postcodes.length||c.delivery.postcodes.some(x=>!(/^[1-9]\d{3}$/.test(x)))||!price(c.delivery.cents)||!price(c.delivery.minimumCents)||!Number.isFinite(c.delivery.radiusKm)||c.delivery.radiusKm<=0||c.delivery.radiusKm>50||!deliveryDays.size||c.delivery.zoneReviewed!==true))missing.push('zone de livraison');
 if(c.delivery&&c.delivery.coldChainReviewed!==true)missing.push('chaîne du froid validée');
 if(missing.length)throw Error('Ouverture refusée : '+missing.join(', '));
 return c;
}
