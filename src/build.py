import base64, glob, os, json, subprocess, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # racine du repo
SRC=os.path.join(ROOT,'src')
W=ROOT
def b64(p): return base64.b64encode(open(p,'rb').read()).decode()
img={}
for f in sorted(glob.glob(W+'/assets/*.webp')):
    if os.path.basename(f).startswith('pack-'): continue  # Lazy-loaded size photography.
    img[os.path.basename(f)[:-5]]='./assets/'+os.path.basename(f)
fd=SRC+'/fonts/'
def ff(fam,w,f): return "@font-face{font-family:'%s';font-weight:%s;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');}"%(fam,w,b64(fd+f))
font_css=ff('Caprasimo',400,'caprasimo.woff2')+ff('Poppins',400,'poppins400.woff2')+ff('Poppins',600,'poppins600.woff2')+ff('Poppins',700,'poppins600.woff2')+ff('Playfair Display',400,'playfair.woff2')
head='import { useState, useEffect, useRef, useCallback } from "grok/canvas";\nimport type { CSSProperties, MouseEvent } from "grok/canvas";\n\n'
head+='const FONT_CSS: string = '+json.dumps(font_css)+';\n'
head+='const CSS_TEXT: string = '+json.dumps(open(SRC+'/app.css.txt').read())+';\n'
head+='const IMG: Record<string, string> = '+json.dumps(img,indent=0)+';\n'
body=open(SRC+'/app.body.tsx').read()
src=head+body
open(SRC+'/bulle.canvas.tsx','w').write(src)
print('canvas src bytes',len(src))
