export const names={oreo:'Oreo Crémeux',vanille:'Vanille Pure',chocolat:'Chocolat Intense',snickers:'Snickers Croquant',caramel:'Caramel beurre salé',cookie:'Pâte à cookie',speculoos:'Spéculoos Épicé',popcorn:'Popcorn Caramel',noisette:'Noisette Torréfiée'};
export const keyNames={chantilly:'Chantilly',coulis:'Coulis',eclats:'Éclats'};
export function demoConfig(now=new Date()){
 const loc=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
 const d=new Date(loc+'T12:00:00Z');
 const slots=[1,2,3].map(add=>{const x=new Date(d);x.setUTCDate(x.getUTCDate()+add);const date=x.toISOString().slice(0,10);return {id:date+'-retrait',date,from:'14:00',to:'17:00',method:'pickup',capacity:8};});
 return {demo:true,enabled:true,seller:{name:'La Bulle sucrée (démo)',pickupAddress:'Lieu de retrait fictif',email:'',legal:'',privacy:'',terms:''},delivery:null,
 sizes:{petit:{label:'Petit pot',cents:350,maxFlavors:1,quantity:'100 ml'},moyen:{label:'Moyen',cents:550,maxFlavors:2,quantity:'180 ml'},grand:{label:'Grand',cents:800,maxFlavors:3,quantity:'250 ml'}},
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
 for(const k of ['petit','moyen','grand']){const p=c.sizes?.[k];if(!p||!price(p.cents)||!present(p.label)||!present(p.quantity)||![1,2,3].includes(p.maxFlavors))missing.push('format : '+k);}
 if(Object.values(c.extras??{}).some(p=>p.active===true&&!price(p.cents)))missing.push('tarif supplément');
 if(!c.slots?.some(s=>s.method==='pickup'))missing.push('créneau de retrait');
 const slotIds=new Set();
 for(const s of c.slots??[]){if(!/^[a-z0-9-]{1,60}$/.test(s.id)||slotIds.has(s.id)||!/^\d{4}-\d{2}-\d{2}$/.test(s.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.from)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.to)||s.from>=s.to||!['pickup','delivery'].includes(s.method)||!Number.isInteger(s.capacity)||s.capacity<1||s.capacity>999)missing.push('créneau invalide');slotIds.add(s.id);}
 if(c.delivery&&(!Array.isArray(c.delivery.postcodes)||!c.delivery.postcodes.length||c.delivery.postcodes.some(x=>!/^\d{4}$/.test(x))||!price(c.delivery.cents)))missing.push('zone de livraison');
 if(missing.length)throw Error('Ouverture refusée : '+missing.join(', '));
 return c;
}
