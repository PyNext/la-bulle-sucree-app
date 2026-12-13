const $=q=>document.querySelector(q),form=$('#login'),state=$('#state'),root=$('#rows');
const labels={received:'Reçue',accepted:'Acceptée',ready:'Prête',completed:'Remise',cancelled:'Annulée'};
const next={received:['accepted','cancelled'],accepted:['ready','cancelled'],ready:['completed','cancelled'],completed:[],cancelled:[]};
const euros=c=>new Intl.NumberFormat('fr-BE',{style:'currency',currency:'EUR'}).format(c/100);
function el(tag,text){const n=document.createElement(tag);n.textContent=text;return n;}
async function request(path='',options={}){
 const r=await fetch('/api/admin/orders'+path,{...options,headers:{Authorization:'Bearer '+form.token.value,'Content-Type':'application/json'}});
 const d=await r.json();if(!r.ok)throw Error(d.error??'Accès impossible');return d;
}
async function load(){
 root.replaceChildren();
 try{const d=await request();state.textContent=d.demo?'Mode essai · données fictives.':'Commandes enregistrées';if(!d.orders.length)root.append(el('p','Aucune commande.'));
 for(const o of d.orders){const v=o.data, card=el('article','');
   card.append(el('h2',o.reference+' · '+labels[o.status]+' · '+euros(v.totalCents)),
   el('p',v.customer.name+' · '+v.customer.email+(v.customer.phone?' · '+v.customer.phone:'')),
   el('p',v.slot.date+' · '+v.slot.from+'–'+v.slot.to+' · '+(v.method==='pickup'?'Retrait':'Livraison')));
   if(v.address)card.append(el('p',v.address.street+', '+v.address.postcode+' '+v.address.city));
   const list=el('ul','');for(const l of v.lines)list.append(el('li',l.qty+' × '+l.format+' · '+l.flavors.join(' + ')+(l.extras.length?' · '+l.extras.join(', '):'')));card.append(list);
   for(const to of next[o.status]){const btn=el('button',{accepted:'Accepter',ready:'Marquer prête',completed:'Marquer remise',cancelled:'Annuler'}[to]);btn.type='button';btn.addEventListener('click',async()=>{if(to==='cancelled'&&!confirm('Annuler cette commande et libérer le créneau ?'))return;btn.disabled=true;try{await request('/'+o.reference,{method:'PATCH',body:JSON.stringify({status:to})});await load();}catch(e){state.textContent=e.message;btn.disabled=false;}});card.append(btn);}
   root.append(card);
 }
 }catch(e){state.textContent=e.message;}
}
form.addEventListener('submit',e=>{e.preventDefault();load();});
