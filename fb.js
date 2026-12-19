/* Huertas Films: conexión con Firebase (inicio de sesión y guardado en la nube).
   La app llama a hfBackend() al arrancar; devuelve {db, uid} cuando hay sesión iniciada. */
(function () {
  "use strict";
  var SDK = "https://www.gstatic.com/firebasejs/10.14.1/";
  var CK = "hf-firebase-config";
  var ready = null;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function savedConfig() {
    if (window.HF_FIREBASE_CONFIG && window.HF_FIREBASE_CONFIG.apiKey) return window.HF_FIREBASE_CONFIG;
    try { var c = JSON.parse(localStorage.getItem(CK) || "null"); if (c && c.apiKey) return c; } catch (e) {}
    return null;
  }

  /* Acepta el bloque que copia la consola de Firebase («const firebaseConfig = {...}») o JSON. */
  function parseConfig(txt) {
    var o = {}, re = /["']?(apiKey|authDomain|projectId|storageBucket|messagingSenderId|appId|measurementId)["']?\s*:\s*["']([^"']+)["']/g, m;
    while ((m = re.exec(txt))) o[m[1]] = m[2];
    return o.apiKey && o.projectId && o.appId ? o : null;
  }

  function load(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { rej(new Error("No se pudo cargar " + src)); };
      document.head.appendChild(s);
    });
  }

  function gate(html) {
    var g = document.getElementById("hf-gate");
    if (!g) { g = document.createElement("div"); g.id = "hf-gate"; document.body.appendChild(g); }
    g.innerHTML = '<div class="hg-card"><div class="hg-brand"><i>HF</i>Huertas Films</div>' + html + "</div>";
    document.documentElement.classList.add("lock");
    return g;
  }
  function gateClose() { var g = document.getElementById("hf-gate"); if (g) g.remove(); if (!document.querySelector(".ov.open")) document.documentElement.classList.remove("lock"); }

  function askConfig() {
    return new Promise(function (res) {
      var g = gate('<h1>Conectar con tu base de datos</h1><p>Pega aquí la configuración de tu proyecto de Firebase (Configuración del proyecto → Tus apps → Configuración del SDK). Solo hace falta una vez.</p>' +
        '<form id="hg-f"><textarea id="hg-c" rows="9" placeholder="const firebaseConfig = {&#10;  apiKey: &quot;...&quot;,&#10;  authDomain: &quot;...&quot;,&#10;  projectId: &quot;...&quot;,&#10;  appId: &quot;...&quot;&#10;};" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><p class="hg-err" id="hg-e"></p><button class="hg-btn" type="submit">Guardar y continuar</button></form>');
      g.querySelector("#hg-f").addEventListener("submit", function (e) {
        e.preventDefault();
        var c = parseConfig(g.querySelector("#hg-c").value);
        if (!c) { g.querySelector("#hg-e").textContent = "No encuentro apiKey, projectId y appId en lo que has pegado. Copia el bloque entero."; return; }
        try { localStorage.setItem(CK, JSON.stringify(c)); } catch (x) {}
        res(c);
      });
    });
  }

  function authError(e) {
    var c = (e && e.code) || "";
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return "Correo o contraseña incorrectos.";
    if (/invalid-email/.test(c)) return "Ese correo no es válido.";
    if (/too-many-requests/.test(c)) return "Demasiados intentos. Espera unos minutos y vuelve a probar.";
    if (/network/.test(c)) return "Sin conexión. Conéctate a internet para entrar la primera vez.";
    return "No se pudo entrar (" + (c || "error desconocido") + ").";
  }

  function askLogin(auth) {
    return new Promise(function (res) {
      var g = gate('<h1>Entrar</h1><p>Usa el correo y la contraseña de tu usuario de Firebase.</p><form id="hg-f">' +
        '<label for="hg-m">Correo</label><input id="hg-m" type="email" autocomplete="username" autocapitalize="off" required>' +
        '<label for="hg-p">Contraseña</label><input id="hg-p" type="password" autocomplete="current-password" required>' +
        '<p class="hg-err" id="hg-e"></p><button class="hg-btn" type="submit">Entrar</button>' +
        '<button class="hg-link" type="button" id="hg-r">He olvidado mi contraseña</button></form>');
      var err = g.querySelector("#hg-e");
      g.querySelector("#hg-f").addEventListener("submit", function (e) {
        e.preventDefault(); err.textContent = "";
        var b = g.querySelector(".hg-btn"); b.disabled = true; b.textContent = "Entrando…";
        auth.signInWithEmailAndPassword(g.querySelector("#hg-m").value.trim(), g.querySelector("#hg-p").value)
          .then(function (r) { gateClose(); res(r.user); })
          .catch(function (x) { err.textContent = authError(x); b.disabled = false; b.textContent = "Entrar"; });
      });
      g.querySelector("#hg-r").addEventListener("click", function () {
        var m = g.querySelector("#hg-m").value.trim();
        if (!m) { err.textContent = "Escribe primero tu correo."; return; }
        auth.sendPasswordResetEmail(m).then(function () { err.textContent = "Te he enviado un correo para cambiar la contraseña."; }, function (x) { err.textContent = authError(x); });
      });
    });
  }

  /* Si la cuenta está vacía, ofrece importar la copia sacada de la versión de Claude. */
  function offerImport() {
    setTimeout(function () {
      try { if (typeof D === "undefined" || D.length) return; } catch (e) { return; }
      if (document.getElementById("hf-imp")) return;
      var d = document.createElement("div"); d.id = "hf-imp";
      d.innerHTML = '<b>Tu cuenta está vacía</b><span>Si tienes una copia descargada de la versión de Claude (Ajustes → Copia de seguridad → Descargar copia), impórtala aquí y tendrás todo: trabajos, gastos, clientes y ajustes.</span>' +
        '<div><label class="hg-btn">Importar copia<input type="file" id="impf" accept=".json,.txt" hidden></label><button type="button" class="hg-link" id="hf-imp-x">Ahora no</button></div>';
      document.body.appendChild(d);
      d.querySelector("#hf-imp-x").onclick = function () { d.remove(); };
      d.querySelector("#impf").addEventListener("change", function () { setTimeout(function () { d.remove(); }, 300); });
    }, 3500);
  }

  async function start() {
    var c = savedConfig() || await askConfig();
    await load(SDK + "firebase-app-compat.js");
    await load(SDK + "firebase-auth-compat.js");
    await load(SDK + "firebase-firestore-compat.js");
    firebase.initializeApp(c);
    var db = firebase.firestore();
    try { db.settings({ ignoreUndefinedProperties: true, merge: true }); } catch (e) {}
    try { await db.enablePersistence({ synchronizeTabs: true }); } catch (e) {}
    var auth = firebase.auth();
    try { await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL); } catch (e) {}
    var user = await new Promise(function (r) { var u = auth.onAuthStateChanged(function (x) { u(); r(x); }); });
    if (!user) user = await askLogin(auth);
    window.hfAccount = function () {
      return '<section class="sset"><div class="sh2"><span class="ic">' + (typeof I === "function" ? I("users", 20) : "") + '</span><div><h2>Cuenta</h2><p>Sesión iniciada como ' + esc(user.email || "") + '. Tus datos se guardan en tu proyecto de Firebase y funcionan también sin conexión.</p></div></div><div class="acts"><button class="btn" type="button" id="hf-out">Cerrar sesión</button></div></section>';
    };
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest("#hf-out")) return;
      var b = e.target.closest("#hf-out");
      if (!b.dataset.s) { b.dataset.s = 1; b.textContent = "¿Seguro? Pulsa otra vez"; return; }
      try { Object.keys(localStorage).filter(function (k) { return /^huertas-films/.test(k); }).forEach(function (k) { localStorage.removeItem(k); }); } catch (x) {}
      auth.signOut().then(function () { location.reload(); });
    });
    if (typeof render === "function" && /ajustes/.test(location.hash)) render(1);
    offerImport();
    return { db: db, uid: user.uid };
  }

  window.hfBackend = function () { if (!ready) ready = start(); return ready; };

  /* Permite cambiar de proyecto: abre la app con #reset-firebase */
  if (location.hash === "#reset-firebase") { try { localStorage.removeItem(CK); } catch (e) {} location.hash = ""; }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
})();
