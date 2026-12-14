import {useEffect,useRef,useState} from "react";
import {demoConfig,coversPostcode,formatKeys} from "../shop/config.mjs";
export type Item={size:string;flavors:string[];extras:string[];qty:number};
type Product={label:string,cents?:number,ingredients:string|null,allergens:string[]|null,details:string|null};
export type Catalog={staticPreview?:boolean,demo:boolean,enabled:boolean,seller:{name:string,pickupAddress:string,email:string,legal:string,privacy:string,terms:string},delivery:null|{postcodes:string[],cents:number,minimumCents:number,radiusKm:number},sizes:Record<string,{cents:number,label:string,quantity:string,netMl:number,maxFlavors:number}>,flavors:Record<string,Product>,extras:Record<string,Product>,slots:{id:string,method:string,date:string,from:string,to:string,orderBy?:string,remainingMl?:number|null}[]};
export {formatKeys};
export const extraKeys=['chantilly','coulis','eclats'];
export const euros=(n:number)=>new Intl.NumberFormat('fr-BE',{style:'currency',currency:'EUR'}).format(n/100);
export const unit=(c:Catalog,i:Item)=> (c.sizes[i.size]?.cents??0)+i.extras.reduce((a,x)=>a+(c.extras[x]?.cents??0),0);
export const itemKey=(i:Item)=>JSON.stringify([i.size,i.flavors,i.extras]);
export const isStaticPreview=()=>location.protocol==='file:'||(location.hostname==='pynext.github.io'&&location.pathname.startsWith('/la-bulle-sucree-app/'));
export async function fetchCatalog():Promise<Catalog>{
 if(isStaticPreview())return {...demoConfig(),staticPreview:true} as Catalog;
 const r=await fetch('/api/catalog',{cache:'no-store'});if(!r.ok)throw Error('Boutique temporairement indisponible.');return r.json();
}
export function FoodInfo({product}:{product?:Product}){if(!product)return null;return <details className="shop-food"><summary>Ingrédients et allergènes · {product.label}</summary>{product.ingredients?<><p>{product.ingredients}</p><p><strong>Allergènes :</strong> {product.allergens?.join(', ')||'Aucun déclaré dans la fiche'}</p><p>{product.details}</p></>:<p>Fiche non validée. Ne te base pas sur cet aperçu pour un choix lié à une allergie.</p>}</details>;}
export function Checkout({open,onClose,items,setItems,catalog,refresh}:{open:boolean,onClose:()=>void,items:Item[],setItems:(x:Item[]|((v:Item[])=>Item[]))=>void,catalog:Catalog|null,refresh:()=>Promise<Catalog|null>}){
 const dialog=useRef<HTMLDialogElement>(null),pending=useRef(false),attempt=useRef<{signature:string,key:string}|null>(null);
 const [postcode,setPostcode]=useState('');
 const [method,setMethod]=useState('pickup'),[slot,setSlot]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[receipt,setReceipt]=useState<any>(null);
 useEffect(()=>{const d=dialog.current;if(!d)return;if(open&&!d.open){d.showModal();setReceipt(null);setError('');void refresh();}if(!open&&d.open)d.close();},[open]);
 const c=catalog;
 useEffect(()=>{if(c?.delivery&&!c.slots.some(s=>s.method==='pickup')&&method==='pickup'){setMethod('delivery');setSlot('');}},[c,method]);
 const fee=method==='delivery'?(c?.delivery?.cents??0):0,total=(c?items.reduce((a,l)=>a+unit(c,l)*l.qty,0):0)+fee;
 const available=c?.slots.filter(x=>x.method===method)??[];
 const chosen=available.find(x=>x.id===slot), isDelivery=method==='delivery';
 const missingMinimum=isDelivery?Math.max(0,(c?.delivery?.minimumCents??0)-items.reduce((n,l)=>n+l.qty*(c?.sizes[l.size]?.cents??0),0)):0;
 const inZone=!isDelivery||coversPostcode(c?.delivery,postcode);
 const notEnough=chosen?.remainingMl!=null&&items.reduce((n,l)=>n+l.qty*(c?.sizes[l.size]?.netMl??0),0)>chosen.remainingMl;
 const day=(date:string)=>new Intl.DateTimeFormat('fr-BE',{dateStyle:'full',timeZone:'UTC'}).format(new Date(date+'T12:00Z'));
 const invalid=!!c&&items.some(i=>!c.sizes[i.size]||i.flavors.length>c.sizes[i.size].maxFlavors||i.flavors.some(id=>!c.flavors[id])||i.extras.some(id=>!c.extras[id]));
 const step=(index:number,delta:number)=>setItems(list=>list.map((i,n)=>n===index?{...i,qty:Math.min(12,i.qty+delta)}:i).filter(i=>i.qty>0));
 async function submit(e:any){
   e.preventDefault();if(!c||pending.current||invalid||!chosen||!inZone||missingMinimum>0||notEnough)return;
   setError('');
   const f=new FormData(e.currentTarget);
   const payload={items,method,slot,expectedTotal:total,customer:c.demo?{name:'Client Test',email:'client@example.test',phone:method==='delivery'?'0400000000':''}:{name:f.get('name'),email:f.get('email'),phone:f.get('phone')},address:method==='delivery'?{street:c.demo?'12, rue Fictive':f.get('street'),postcode:postcode.trim(),city:c.demo?'Commune de test':f.get('city')}:null,accepted:f.get('accepted')==='on'};
   if(c.staticPreview){
      setReceipt({preview:true,reference:'DEMO-'+Math.random().toString(36).slice(2,8).toUpperCase(),slot:chosen,totalCents:total,method});
      setItems([]);return;
   }
   const signature=JSON.stringify(payload);if(attempt.current?.signature!==signature)attempt.current={signature,key:crypto.randomUUID()};
   pending.current=true;setBusy(true);
   try{
    const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,key:attempt.current.key})});
    const v=await r.json();if(!r.ok){if(r.status===409){await refresh();}throw Error(v.error??'La commande n’a pas été envoyée.');}
    setReceipt(v);setItems([]);attempt.current=null;
   }catch(e){setError(e instanceof Error?e.message:'Impossible de joindre la boutique. Réessaie sans modifier ton panier.');}
   finally{pending.current=false;setBusy(false);}
 }
 return <dialog ref={dialog} className="shop-drawer" onClose={onClose} onCancel={e=>{if(pending.current)e.preventDefault();}}>
   <header><h2>{receipt?(receipt.preview?'Simulation terminée':'Commande reçue'):'Mon panier'}</h2><button type="button" aria-label="Fermer le panier" disabled={busy} onClick={onClose}>×</button></header>
   {c?.demo&&<p className="shop-notice">{c.staticPreview?'Démo GitHub. Rien n’est envoyé ni encaissé.':'Mode essai. Aucun vrai achat ni paiement.'}</p>}
   {receipt?<section role="status"><p><b>Référence : {receipt.reference}</b></p><p>{day(receipt.slot.date)} de {receipt.slot.from} à {receipt.slot.to} · {euros(receipt.totalCents)}</p><p>{receipt.method==='pickup'?c?.seller.pickupAddress:(receipt.preview?'Tournée du samedi · adresse fictive':'Tournée du samedi · adresse indiquée')}</p><p>{receipt.preview?'Aucune commande réelle n’a été créée. Cette référence est fictive.':'Paiement à la remise. Garde cette référence. Ta demande est reçue, pas encore acceptée par la boutique.'}</p>{c?.seller.email&&<p>Contact : {c.seller.email}</p>}</section>:<>
   {!c&&<p>Impossible de joindre la boutique. <button type="button" onClick={()=>void refresh()}>Réessayer</button></p>}
   {!items.length?<p>Ton panier est vide.</p>:<ul className="shop-lines">
     {items.map((l,i)=><li key={itemKey(l)}><div><b>{l.flavors.map(id=>c?.flavors[id]?.label??id).join(' + ')}</b><small>{l.size==='6l'?'6 L (2 × 3 L)':c?.sizes[l.size]?.label??l.size} {c?.sizes[l.size]?.quantity&&c.sizes[l.size].quantity!==c.sizes[l.size].label?'· '+c.sizes[l.size].quantity:''}{l.extras.length?' · '+l.extras.map(id=>c?.extras[id]?.label??id).join(', '):''}</small></div><div className="shop-line-price"><span>{c?euros(unit(c,l)*l.qty):''}</span><div><button type="button" disabled={busy} aria-label={'Diminuer la quantité du pot '+(i+1)} onClick={()=>step(i,-1)}>−</button><span>{l.qty}</span><button type="button" disabled={busy||l.qty>=12} aria-label={'Augmenter la quantité du pot '+(i+1)} onClick={()=>step(i,1)}>+</button></div></div></li>)}
   </ul>}
   {invalid&&<p role="alert">Un article n’est plus disponible. Retire-le du panier pour continuer.</p>}
   {items.length>0&&c&&<form onSubmit={submit}>
     <fieldset disabled={busy||invalid}>
       <legend>Comment recevoir ta commande ?</legend>
       <div className="shop-choice">{c.slots.some(s=>s.method==='pickup')&&<label><input type="radio" name="method" checked={method==='pickup'} onChange={()=>{setMethod('pickup');setSlot('');}}/> Retrait</label>}{c.delivery&&<label><input type="radio" name="method" checked={method==='delivery'} onChange={()=>{setMethod('delivery');setSlot('');}}/> Livraison le samedi</label>}</div>
       {method==='pickup'&&<small>{c.seller.pickupAddress}</small>}
       {isDelivery&&<><p>Une seule tournée le samedi, dans une zone d’environ {c.delivery?.radiusKm} km. {c.demo?'Zone et horaires de test.':'Adresse exacte à confirmer par la boutique.'}</p>
         {c.demo?<label>Adresse de test<select required name="postcode" value={postcode} onChange={e=>setPostcode(e.target.value)}><option value="">Choisir un exemple</option><option value="0001">Adresse fictive dans la zone</option><option value="0002">Adresse fictive hors zone</option></select></label>:<label>Code postal<input name="postcode" inputMode="numeric" pattern="[0-9]{4}" autoComplete="postal-code" required value={postcode} onChange={e=>setPostcode(e.target.value)}/></label>}
         {!!c.delivery?.minimumCents&&<p>Minimum de glaces : {euros(c.delivery.minimumCents)} (hors suppléments et livraison).{missingMinimum>0&&<strong> Il manque {euros(missingMinimum)}.</strong>}</p>}
         {postcode.length===4&&!inZone&&<p role="status">Cette adresse est hors de la zone de livraison.</p>}
       </>}
       <label>{isDelivery?'Tournée':'Créneau'}<select required value={slot} onChange={e=>setSlot(e.target.value)}><option value="">Choisir un créneau</option>{available.map(s=><option key={s.id} value={s.id}>{day(s.date)} · {s.from}–{s.to}</option>)}</select></label>
       {!available.length&&<p>{isDelivery?'Aucune tournée disponible pour le moment.':'Aucun créneau disponible.'}</p>}
       {chosen?.orderBy&&isDelivery&&<p>Commande possible jusqu’au {day(chosen.orderBy.slice(0,10))} à {chosen.orderBy.slice(11)}.</p>}
       {notEnough&&<p role="status">Il reste {((chosen?.remainingMl??0)/1000).toLocaleString('fr-BE')} L sur cette tournée. Ajuste ton panier.</p>}
       {!c.demo&&<><label>Nom<input name="name" autoComplete="name" maxLength={100} minLength={2} required/></label><label>E-mail<input name="email" type="email" autoComplete="email" maxLength={180} required/></label><label>Téléphone {method==='pickup'?'(facultatif)':''}<input name="phone" type="tel" autoComplete="tel" maxLength={30} required={method==='delivery'}/></label></>}
       {isDelivery&&!c.demo&&<><label>Rue et numéro<input name="street" autoComplete="street-address" required maxLength={150}/></label><label>Commune<input name="city" autoComplete="address-level2" required maxLength={100}/></label></>}
       <details><summary>Ingrédients et allergènes du panier</summary>{[...new Set(items.flatMap(x=>x.flavors.map(id=>'f:'+id).concat(x.extras.map(id=>'e:'+id))))].map(key=><FoodInfo key={key} product={key.startsWith('f:')?c.flavors[key.slice(2)]:c.extras[key.slice(2)]}/>)}</details>
       {!c.demo&&<><details><summary>Conditions et vendeur</summary><p>{c.seller.name} · {c.seller.legal} · {c.seller.email}</p><p>{c.seller.terms}</p></details><details><summary>Confidentialité</summary><p>{c.seller.privacy}</p></details><label className="shop-accept"><input required type="checkbox" name="accepted"/> J’accepte les conditions de vente.</label></>}
       {isDelivery&&<p>Livraison{c.demo?' (tarif de test)':''} : {fee?euros(fee):'offerte'}</p>}<p className="shop-total"><strong>Total TTC</strong><strong>{euros(total)}</strong></p><p>Paiement à la remise. Aucun paiement en ligne.</p>
       {error&&<p className="shop-error" role="alert">{error}</p>}
       <button className="shop-submit" disabled={busy||invalid||!chosen||!inZone||missingMinimum>0||notEnough||!c.enabled}>{busy?'Envoi…':c.demo?(c.staticPreview?'Simuler la commande':'Faire une commande de test'):'Commander avec obligation de paiement'}</button>
     </fieldset>
   </form>}
   </>}
 </dialog>;
}
