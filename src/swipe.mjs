export function lockAxis(dx,dy){
 if(Math.max(Math.abs(dx),Math.abs(dy))<9)return null;
 if(Math.abs(dx)>Math.abs(dy)*1.22)return 'x';
 if(Math.abs(dy)>Math.abs(dx)*1.12)return 'y';
 return null;
}
export function slideDirection(dx,dy,elapsed){
 if(Math.abs(dx)<=Math.abs(dy)*1.2)return 0;
 const fast=elapsed<340&&Math.abs(dx)>=30;
 return Math.abs(dx)>=55||fast?(dx<0?1:-1):0;
}
export function dragProgress(dx,width){
 if(width<=0)return 0;
 return Math.max(-1,Math.min(1,dx/width));
}
export function wrapIndex(i,count){return ((i%count)+count)%count;}
export function windowFor(i,count,override=null){
 let left=wrapIndex(i-1,count),right=wrapIndex(i+1,count);
 if(override?.side===-1){
   left=override.index;if(left===right)right=wrapIndex(i+2,count);
 }else if(override?.side===1){
   right=override.index;if(right===left)left=wrapIndex(i-2,count);
 }
 return [left,i,right];
}
export function glideStep(from,to,elapsed,duration){
 const t=Math.max(0,Math.min(1,elapsed/duration));
 return t===1?to:from+(to-from)*(1-(1-t)**3);
}
export function glideDuration(from,to){return Math.round((to===0?145:325)+(to===0?110:260)*Math.abs(to-from));}


// Keep the first quarter of the finger movement clear; a long drag only previews the wave.
export function glazePreview(drag){
 return .24*Math.max(0,Math.min(1,(Math.abs(drag)-.25)/.75));
}
export function glazeTiming(preview){
 return {delay:preview>0?0:120,duration:Math.round(740*(1-preview))};
}
export function glazeTravel(preview,elapsed){
 const {delay,duration}=glazeTiming(preview);
 const t=Math.max(0,Math.min(1,(elapsed-delay)/duration));
 return t===1?1:preview+(1-preview)*t;
}

export const glazeBox=Object.freeze({width:390,height:900});
export function glazeEdge(progress,x,extra=0){
 const t=Math.max(0,Math.min(1,progress)), phase=t*Math.PI*1.35;
 const a=glazeBox.width*.16;
 const base=-a*1.6+t**1.25*(glazeBox.height+a*3.2);
 const fine=Math.sin(x/glazeBox.width*Math.PI*11+phase*2.6);
 return base+extra+a*(.52*Math.sin(x/glazeBox.width*Math.PI*3+phase)+.25*Math.sin(x/glazeBox.width*Math.PI*6.4-phase*1.7)+.1*fine);
}
export function glazePath(progress,extra=0){
 const w=glazeBox.width;
 const edge=x=>glazeEdge(progress,x,extra).toFixed(1);
 let d="M0,0 L"+w+",0 L"+w+","+edge(w);
 for(let x=w-5;x>=0;x-=5)d+=" L"+x+","+edge(x);
 return d+" Z";
}

// Garnishes move independently of the pot, then settle at the neutral pose.
export function ingredientPose(offset, depth){
 const t=Math.max(-1,Math.min(1,offset));
 const lift=Math.sin(Math.PI*Math.min(1,Math.abs(t)));
 return {x:t*depth, y:-lift*Math.abs(depth)*.58, tilt:t*depth*.44};
}
