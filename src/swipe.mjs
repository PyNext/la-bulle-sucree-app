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
export function glideDuration(from,to){return Math.round(160+145*Math.abs(to-from));}
