#!/usr/bin/env python3
"""Genera public/index.html a partir de src/app.html (la versión de Claude)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parent
s = (R / "src/app.html").read_text(encoding="utf-8")

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, f"esperaba {count} y encontré {n}: {old[:60]!r}"
    s = s.replace(old, new)

# 1. Guardado: Firebase en vez del almacén de Claude
rep('''  if(!(window.claude&&window.claude.use))return;
  const db=await claude.use("db"),user=await claude.use("user");
  if(!db||!user)return;
  const uid=await user.id();if(!uid)return;''',
    '''  const be=window.hfBackend?await window.hfBackend():null;if(!be)return;
  const db=be.db,uid=be.uid;''')
# 2. Sin datos de ejemplo ni migraciones de la demo
rep('return seed()})();', 'return[]})();')
rep('function migrate(){', 'function migrate(){return false;')
# 3. Copias automáticas locales también en la app instalada
rep('setTimeout(()=>{if(!(window.claude&&claude.use))bkAuto()},4000);', 'setTimeout(bkAuto,4000);')
# 4. Cabecera de app instalable
s = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', s, count=1)
rep('<title>Huertas Films - Estudio</title>', '''<title>Huertas Films</title>
<link rel="manifest" href="manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Huertas Films">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" href="icons/icon-192.png">
<meta name="theme-color" content="#f2f2f7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<link rel="stylesheet" href="fb.css">
<script src="config.js"></script>
<script src="fb.js"></script>''')
# 5. Sección «Cuenta» en Ajustes
rep('${sec("palette","Apariencia"', '${window.hfAccount?window.hfAccount():""}\n ${sec("palette","Apariencia"')

(R / "public/index.html").write_text(s, encoding="utf-8")
print("public/index.html generado", len(s), "bytes")
