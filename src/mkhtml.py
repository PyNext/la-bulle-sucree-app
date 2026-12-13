import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W=ROOT
SRC=os.path.join(ROOT,'src')
js=open(SRC+'/bundle.js').read().replace('<\/script','<'+'\\'+'/script')
html='''<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#16171a">
<title>La Bulle sucrée — prototype mobile</title>
<style>html,body{margin:0;background:#16171a;overscroll-behavior:none;}body{min-height:100vh;}#root{min-height:100vh;}</style>
</head><body><div id="root"></div><script>'''+js+'''</'''+'''script></body></html>'''
open(W+'/index.html','w').write(html); print(len(html))
