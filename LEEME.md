# Huertas Films — app instalable

Esta carpeta es tu app fuera de Claude: se instala en el iPhone como una app más
(icono, pantalla completa, funciona sin conexión) y guarda los datos en **tu**
base de datos de Firebase (gratis para este uso).

- `public/` → lo que se publica en internet (la app en sí).
- `src/app.html` → la versión de Claude de la que sale.
- `build.py` → vuelve a generar `public/index.html` desde `src/app.html`
  (`python3 build.py`) cuando cambies la versión de Claude.

## 1. Crear la base de datos (Firebase, 10 minutos)

1. Entra en https://console.firebase.google.com con tu cuenta de Google y pulsa
   **Crear un proyecto** (por ejemplo `huertas-films`). Google Analytics no hace falta.
2. **Authentication** → Comenzar → **Correo electrónico/contraseña** → Habilitar.
   Después, en la pestaña **Usuarios**, pulsa **Añadir usuario** y crea el tuyo
   (correo + contraseña). Solo podrá entrar quien tú añadas aquí.
3. **Firestore Database** → Crear base de datos → ubicación `eur3 (Europa)` →
   modo producción. En la pestaña **Reglas** pega esto y pulsa **Publicar**:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /data/users/{uid}/{document=**} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
     }
   }
   ```

4. Rueda dentada → **Configuración del proyecto** → abajo, en *Tus apps*, pulsa
   el icono **</>** (web), ponle un nombre y registra la app. Te mostrará un bloque
   `const firebaseConfig = { ... }`: cópialo. Puedes pegarlo en `public/config.js`
   (quitando los `/*` `*/`) o, más fácil, pegarlo en la propia app la primera vez que la abras.

## 2. Publicarla (gratis)

**Netlify (lo más sencillo):** entra en https://app.netlify.com/drop y arrastra la
carpeta `public`. Te da una dirección tipo `https://algo.netlify.app`
(puedes cambiarle el nombre en *Site configuration*).

Después, en Firebase → Authentication → **Configuración → Dominios autorizados**,
añade ese dominio (`algo.netlify.app`).

Una vez conectado Netlify a este repositorio de GitHub, cada cambio que se sube a la rama
`main` se publica solo en un minuto. Recuerda subir el número de `VERSION` en
`public/sw.js` (`hf-1` → `hf-2`) en cada cambio.

## 3. Pasar tus datos y instalarla en el iPhone

1. En la versión de Claude: **Ajustes → Copia de seguridad → Descargar copia**
   (ahora la copia incluye todo: trabajos, gastos, clientes, facturas, captación y ajustes).
2. En el iPhone abre la dirección de Netlify en **Safari** → pega la configuración
   de Firebase → entra con tu usuario.
3. Saldrá «Tu cuenta está vacía» → **Importar copia** → elige el archivo descargado.
4. Botón Compartir → **Añadir a pantalla de inicio**. Ábrela desde el icono.

En el ordenador o el iPad, entra en la misma dirección con el mismo usuario:
todo se sincroniza.

## Notas

- Sin conexión la app sigue funcionando; los cambios se suben al volver la red.
- Para conectar con otro proyecto de Firebase: abre la app con `#reset-firebase` al final de la dirección.
- Cerrar sesión: **Ajustes → Cuenta → Cerrar sesión**.
