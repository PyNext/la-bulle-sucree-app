import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// This output deliberately contains no checkout backend or admin interface.
const root = fileURLToPath(new URL('../', import.meta.url));
const dir = join(root, 'dist-hostinger');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const gate = /\(\)=>location\.protocol==="file:"\|\|location\.hostname==="pynext\.github\.io"&&location\.pathname\.startsWith\("\/la-bulle-sucree-app\/"\)/g;
if ([...html.matchAll(gate)].length !== 1) {
  throw new Error('Static demo gate changed; aborting to avoid deploying an unverified checkout.');
}
const oldNotice = "mo GitHub. Rien";
if (!html.includes(oldNotice)) throw new Error('Demo notice changed; verify the preview build.');
const preview = html.replace(gate, '()=>true').replace(oldNotice,'mo boutique. Rien');
if (!preview.includes('noindex, nofollow') || !preview.includes('Aucune commande r')) {
  throw new Error('The preview needs an explicit demo notice and noindex.');
}
rmSync(dir,{recursive:true,force:true});
mkdirSync(join(dir,'assets'),{recursive:true});
writeFileSync(join(dir,'index.html'),preview);
for(const name of ['icon-192.png','icon-512.png','manifest.webmanifest']) cpSync(join(root,name),join(dir,name));
for(const file of readdirSync(join(root,'assets'),{withFileTypes:true})) {
  if(file.isFile() && /\.(?:webp|png|jpe?g|svg|woff2|mp4)$/i.test(file.name)) {
    cpSync(join(root,'assets',file.name),join(dir,'assets',file.name));
  }
}
writeFileSync(join(dir,'robots.txt'),'User-agent: *\nDisallow: /\n');
console.log('Hostinger static preview prepared in dist-hostinger');
