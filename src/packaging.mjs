const ids=['oreo','vanille','chocolat','snickers','caramel','cookie','speculoos','popcorn','noisette'];
export const packWords={
 oreo:['Oreo','Crémeux'],vanille:['Vanille','Pure'],chocolat:['Chocolat','Intense'],
 snickers:['Snickers','Croquant'],caramel:['Caramel','Beurre salé'],cookie:['Pâte à','Cookie'],
 speculoos:['Spéculoos','Épicé'],popcorn:['Popcorn','Caramel'],noisette:['Noisette','Torréfiée']
};
const one={
 vanille:[1,25,19,226,250,138,193],chocolat:[1,300,18,226,253,413,192],
 snickers:[1,25,294,226,250,138,467],caramel:[1,300,294,226,250,413,467],
 cookie:[2,26,9,221,263,136,184],speculoos:[2,288,9,221,263,397,184],
 popcorn:[2,26,280,221,263,136,456],noisette:[2,288,280,221,263,397,456]
};
// Coordinates are relative to the original photo sheets, not to the compressed files.
const small=[
 [49,45,338,350],[453,45,345,353],[861,45,347,353],
 [49,444,338,361],[454,444,344,364],[862,443,344,365],
 [49,854,338,364],[454,852,344,367],[862,853,344,366]
];
const large=[
 [34,44,385,372],[436,43,386,374],[838,43,387,374],
 [34,440,385,374],[436,440,386,374],[838,440,387,374],
 [34,839,385,375],[436,839,386,375],[838,838,387,376]
];
const smallOutline='M 2 345 C 1 232 83 126 222 64 C 322 17 410 0 500 1 C 602 0 698 21 788 64 C 915 124 999 231 997 345 C 996 405 978 445 931 500 L 862 864 C 844 936 704 991 500 993 C 299 993 158 944 138 862 L 71 500 C 25 450 3 405 2 345 Z';
const largeOutline='M 2 344 C 1 233 83 129 222 69 C 321 23 410 3 500 3 C 611 3 720 28 800 72 C 914 131 999 235 995 347 C 992 413 970 441 924 494 L 872 846 C 847 933 708 983 503 991 C 295 988 155 937 132 846 L 75 498 C 29 448 4 397 2 344 Z';
const oldOutlines={
  1:'M1 74 C-2 43 23 14 57 7 C98 -3 144 -3 179 8 C207 17 229 43 225 75 C224 88 215 96 209 104 L198 208 C196 235 167 250 114 250 C62 250 29 236 26 213 L14 105 C6 98 0 86 1 74Z',
  2:'M6 80 C0 47 20 21 55 9 C90 -2 137 -2 172 9 C203 22 220 49 216 81 C216 92 208 103 203 107 L195 218 C192 247 164 261 111 262 C59 262 28 248 25 218 L16 109 C8 101 5 88 6 80Z'
};
export const packText={ '500ml':'500 ml', '1l':'1 L', '3l':'3 L' };
export const packContents=(total,first,second)=>total==='6l'?[{id:first,format:'3l'},{id:second||first,format:'3l'}]:[{id:first,format:total}];
export function packPhoto(id, format){
 if(format==='1l'&&id==='oreo') return {image:'cup-oreo-1l.webp',view:[37,40,586,751],dimension:[656,820]};
 if(format==='1l'){
   const [sheet,x,y,w,h,lx,ly]=one[id];
   return {image:sheet===1?'pack-1la.webp':'pack-1lb.webp', view:[x,y,w,h], dimension:[550,550],outline:oldOutlines[sheet],outlineTransform:'translate('+x+' '+y+')',letter:[lx,ly,w*.0038,h*.0039]};
 }
 const isSmall=format==='500ml', ix=ids.indexOf(id);
 const [x,y,w,h]=(isSmall?small:large)[ix];
 const centersX=isSmall?[218,627,1038]:[226,628,1031];
 const centersY=isSmall?[295,704,1120]:[308,704,1105];
 return {image:isSmall?'pack-500ml.webp':'pack-3l.webp',view:[x,y,w,h],dimension:[1254,1254],outline:isSmall?smallOutline:largeOutline,outlineTransform:'translate('+x+' '+y+') scale('+w/1000+' '+h/1000+')',letter:[centersX[ix%3],centersY[Math.floor(ix/3)],w*.0043,h*.00365]};
}
