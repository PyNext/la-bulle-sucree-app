export const slideTiming=Object.freeze({leave:210,enter:435,wave:680,settle:708});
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
export function dragOffset(dx,width){
 const limit=Math.max(0,Math.min(width*.31,132));
 return Math.max(-limit,Math.min(limit,dx*.72));
}
export function offscreenOffset(direction,width){
 return -direction*Math.max(155,width*.48);
}
