# Huertas Films — app

App web instalable (PWA) para gestionar trabajos de videoclips, cobros, gastos, clientes
y captación de una productora. El usuario habla español: responde siempre en español.

- `src/app.html`: fuente de la app (una sola página: HTML, CSS y JS juntos).
- `build.py`: genera `public/index.html` desde `src/app.html` (cambia el guardado a Firebase,
  quita los datos de ejemplo, añade la cabecera PWA). Ejecuta `python3 build.py` tras cada cambio
  en `src/app.html` y sube ambos archivos.
- `public/`: lo que se publica. `fb.js` (login y Firebase), `fb.css`, `config.js` (config de Firebase,
  no secreta), `sw.js` (offline), `manifest.webmanifest`, `icons/`.
- Al publicar cambios sube `VERSION` en `public/sw.js` (`hf-1` → `hf-2`...).
- Despliegue: Netlify (`huertas-films.netlify.app`) conectado a este repositorio, rama `main`:
  cada push a `main` se publica solo (ver `netlify.toml`).
- Datos: Firestore del proyecto `huertas-films-app`, en `data/users/{uid}/hf` (meta: sets, extra)
  y `data/users/{uid}/hf/jobs/{id}`. No cambies esa estructura sin migración.
- Diseño: debe comportarse como una app nativa de iOS (gestos, hojas inferiores, safe areas,
  inputs de 16px). Comprueba en 390x844.

## Commits
- No añadas la línea `Co-Authored-By` ni otros coautores: Netlify (plan gratis, repo privado)
  bloquea los commits de autores que no son miembros de la cuenta. Autor: `niteedo`.

## Publicación
- El repositorio es público para que Netlify (plan gratis) publique cada push a `main`.
  NUNCA subas datos reales del usuario (clientes, importes, copias de seguridad, correos):
  los datos viven solo en Firebase.
