// =====================================================
// utils.js — Núcleo compartido de remateTaller (v1.29)
// Toda página (interna y pública) importa desde acá.
// Stack: Firebase v10 modular (ESM por CDN), vanilla JS.
//
// ── EL REGISTRO NO VIVE ACÁ ──────────────────────────────────
// El registro de tandas es el LIBRO 2 de REMATETALLER-DOCUMENTACION.md (en el repo privado de documentación),
// y es la autoridad. Lo de abajo es contexto del archivo: qué cambió y
// por qué, para quien lo está leyendo.
// Entre agosto y septiembre de 2026 esto hizo de registro paralelo —el
// Libro 2 quedó parado en la tanda 12 y acá siguieron las 13 a la 19—,
// y mientras tanto el inventario derivó y las reglas quedaron dos
// versiones atrás sin que nada avisara. Si volvés a anotar un cambio
// acá, anotalo también allá, en la misma tanda.
//
// v1.29 (30-dic-2026, remate:S1):
//  · La IA de la foto y la prueba de «Mis avisos» mandan la sesión al servidor
//    (`token` en el cuerpo, por `tokenDeSesion()`): desde el 10-ene-2027
//    `claude-proxy` y `notify-whatsapp` contestan 401 a quien no trae cuenta.
//
// v1.28 (24-dic-2026): la pantalla «todavía no está habilitada» manda a «Crear mi cuenta» y a «Piden entrar».
//
// v1.27 (8-nov-2026, plan «Timón»):
//  · Las luces, los avisos por WhatsApp y avisar a Claude van al servidor del
//    ecosistema, `timon-servidor` (SERVIDOR, la misma dirección que
//    servidor-1.js de datos). El código de las luces sigue viviendo acá.
//
// v1.26 (29-oct-2026, general:C7):
//  · `explicarError`: los errores con palabras, de `errores.js` del panel. La
//    pantalla «No pudimos verificar tu cuenta» mostraba el código pelado.
//
// v1.25 (29-oct-2026, general:C7):
//  · Leer la respuesta de CallMeBot deja de ser una copia: `leerRespuestaWa`
//    (ahora async) pide `callmebot.js` del panel, que además tapa números.
//
// v1.24 (29-oct-2026, general:C7):
//  · El ojo 👁 deja de ser una copia: lo pide de `ojos.js` del panel
//    (maurogasta-crypto/datos), la única copia de los cinco sitios.
//
// v1.23 (tanda 35, 11-oct-2026):
//  · El ojo 👁 en cada contraseña, para verla mientras se tipea
//    (`ojosEnClaves`, al final; el mismo código en los cinco sitios).
//
// v1.22 (tanda 34, 9-oct-2026):
//  · «Mis avisos» lleva a la guía de la Pizarra, la app de Android que
//    muestra los avisos de Claude como notificación (tiempos:V10). El buzón
//    es `avisos/`, reglas v1.2.
//
// v1.21 (tanda 33, 8-oct-2026):
//  · LA VENTA DIRECTA (remate:V1). Exporta `writeBatch` y `Timestamp`:
//    `ventas.html` escribe comprador, artículos, venta y cobro en UN lote
//    —o entra todo o nada— y la fecha elegida como Timestamp, que es lo que
//    ordena `ventas` (un número mezclado con Timestamps se ordenaría aparte).
//
// v1.20 (tanda 32, 3-oct-2026):
//  · CONSULTA EN VIVO. Después de guardar un reporte, `avisarClaude()`
//    despierta al chat de Claude por la función `avisar-claude` del Netlify
//    de Casa Verde: manda la base y el id, con el token de la sesión, y nada
//    de lo escrito. Nunca bloquea: si falla, la ronda diaria lo trae igual.
//
// v1.19 (tanda 31, 1-oct-2026):
//  · EL PUENTE DE LUCES, EN NETLIFY. `PUENTE_LUCES` apunta a la función
//    `luces-remate` del Netlify de Casa Verde, y no a Vercel: el proyecto de
//    Vercel no se pudo crear (conectar GitHub daba vueltas). La función es
//    la misma `api/tuya.mjs`, traducida por `netlify/functions/luces-remate.mjs`.
//
// v1.18 (tanda 30, 30-sep-2026):
//  · QUÉ ES LO DE LA FOTO. `identificarFoto()` reduce la foto del
//    inventario —a 800 px, la misma medida que va a Cloudinary— y se la
//    pasa a `identificar.js`, que le pregunta a Gemini por `claude-proxy`,
//    la función de Netlify de Casa Verde que ya lee las facturas (y que
//    Tiempos usa para las boletas). No hay clave nueva ni servidor nuevo.
//    Devuelve una PROPUESTA que el formulario muestra para corregir; no
//    escribe nada y nunca trae precio. Se importa DIFERIDO: si ese
//    archivo no bajara, falla el botón y no las trece páginas.
//
// v1.17 (tanda 29, 30-sep-2026):
//  · MIS AVISOS POR WHATSAPP, en la hoja de cuenta. Cada persona guarda su
//    número y su clave de CallMeBot en `avisos_contacto/{uid}` —misma
//    colección y forma que Casa Verde— y elige si Claude, la ronda diaria del
//    agente, le puede escribir. La prueba manda por la función de Netlify de
//    Casa Verde, el puente de todo el ecosistema. Reglas v1.0. Criterios en
//    protocolos/PROTOCOLO-AVISOS.md del repo `datos`.
//
// v1.16 (tanda 28):
//  · EL SDK DE FIREBASE SE CARGA DIFERIDO. Era el hallazgo A2 de la primera
//    auditoría: `general:cdn-diferido` existía y no se cumplía en ninguno de
//    los cuatro sitios. Con los `import` estáticos, si gstatic.com no
//    contestaba las trece páginas quedaban EN BLANCO, sin un solo mensaje.
//    Ahora el SDK entra por `import()` dentro de un `try`, y `verificarAuth`
//    lo espera: las diez páginas internas no cambiaron una línea, porque
//    todas entran por ahí.
//  · `login.html` dejó de importar de gstatic directo. Se saltaba el núcleo
//    (doc §3.2) y era una segunda copia del número de versión del SDK.
//  · `repararApp()` ahora anda TAMBIÉN sin SDK: borra service workers,
//    cachés y vuelve a login. Es justo cuando más falta hace.
//
// v1.15 (tanda 27):
//  · REPORTAR UNA FALLA. `mostrarReporte()` y su hoja, colgadas de la hoja de
//    cuenta — o sea disponibles desde las ocho páginas sin tocar ninguna.
//    Escribe en `reportes/` de ESTA base, no en el panel de Mauro: el panel
//    vive en otro proyecto de Firebase y un token sirve para uno solo. Después
//    un agente los lee y los convierte en pendientes. Ver `remate/REPORTES.md` (privado).
//  · Campos SEPARADOS y no una caja libre, por dos motivos: «qué esperabas» es
//    lo que la gente se olvida de contar, y lo que se escribe acá lo va a leer
//    un agente — un texto libre no puede ser una instrucción. Campos separados
//    dicen «esto es un síntoma», no «esto es lo que hay que hacer».
//  · La página se captura sola: es el dato que más sirve y el que nadie aclara.
//
// v1.14 (tanda 26):
//  · LA NAVEGACIÓN BAJA, AL ALCANCE DEL PULGAR. Pedido de Mauro: en los
//    otros dos paneles de administración la barra ya está abajo, y acá
//    estaba arriba, en el rincón más lejos de la mano que sostiene el
//    teléfono. `renderNav()` deja arriba sólo la marca y la cuenta, y crea
//    la barra al borde inferior. Los ocho ítems se siguen viendo todos, en
//    dos filas: la decisión de la v1.1 no se toca.
//  · `medirBarra()` escribe en `--rt-piso` lo que la barra tapa de verdad,
//    midiéndola. No es un lujo: un administrador ve ocho ítems y un cobrador
//    ve tres, así que el alto NO es un número que se pueda escribir en el
//    CSS. Lo usan el hueco del body y el toast, que si no quedaba tapado.
//    Es el `--cv-piso` de Casa Verde, que ya cometió y corrigió este error.
//  · Ninguna página se toca: las ocho ya llamaban a `renderNav()`.
//
// v1.13 (tanda 25):
//  · LUCES DEL DEPÓSITO. Permiso `luces`, su ítem de navegación, y las dos
//    llamadas al puente: `lucesEstado()` y `lucesMandar()`. Viven en el
//    núcleo porque las usan dos pantallas —`luces.html` y el acceso rápido
//    del panel—, y porque el token de sesión se pide en UN solo lugar.
//  · `PUENTE_LUCES`: la dirección de la función de Vercel. Es la PRIMERA
//    pieza de servidor del proyecto, y la única. No es un secreto —la
//    función exige un token de Firebase válido— pero sí es lo único que
//    hay que editar a mano cuando se crea el proyecto en Vercel.
//
// v1.12 (tanda 24):
//  · Teléfonos: `telVisible()` y `urlWhatsapp()`. Un teléfono se GUARDA y se
//    MUESTRA con el «+» del código de país, y el formato pelado que pide
//    wa.me se arma en el momento de usarlo, en un solo lugar. Antes se
//    guardaba sin «+» porque así lo quiere wa.me: dejar que el formato de
//    un tercero decida cómo se le habla a una persona. Las dos toleran lo
//    que ya está guardado, con «+» o sin él.
//  · `avisoDeTelefono()`: las tres cosas que no pueden ser en un número
//    internacional. La que pasa de verdad es el 0 inicial uruguayo, que
//    hace que wa.me devuelva una página de error en vez del chat, sin que
//    desde el panel se note.
//
// v1.11 (tanda 19):
//  · La tolerancia de la búsqueda difusa ahora ESCALA CON EL LARGO. Era
//    2 fija: en un chasis de 17 caracteres eso es un match muy bueno, en
//    un padrón de 4 significa que la mitad del número es distinta. Con
//    eso, buscar "1423" devolvía el padrón "1.622" como coincidencia.
//
// v1.10 (tanda 17):
//  · `esSinDato()`: reconoce los "X", "S/N", "-" con que las libretas
//    viejas dicen que un número NO EXISTE. Antes se guardaban como si
//    fueran el número, y dos libretas sin chasis compartían el mismo id.
//  · La coincidencia parcial arranca en 3 caracteres, no en 4: buscar
//    "KMQ" tiene que encontrar la matrícula "KMQ 607".
//
// v1.9 (tanda 16):
//  · `seccionesDisponibles()`: la lista de secciones que esta persona
//    puede abrir, sacada del MISMO NAV_ITEMS que pinta la barra. El panel
//    la usa para sus accesos directos: una sola fuente, así no hay dos
//    listas que se desincronicen.
//
// v1.8.1 — CORRECCIÓN: renderNav armaba la fila del avatar pero no
//   inyectaba su CSS (solo lo hacía `mostrarCuenta`, o sea recién DESPUÉS
//   de tocarlo). Resultado: un botón sin estilo, cuadrado, apilado debajo
//   de la marca. Los estilos de un componente se inyectan cuando se
//   PINTA, no cuando se usa.
//
// v1.8 (tanda 15):
//  · Permiso `documentos` y su ítem de navegación.
//  · Búsqueda por aproximación de identificadores (motor, chasis,
//    matrícula): canonizar(), plegar() y buscarIdentificador(). Viven
//    en el núcleo porque los van a usar dos pantallas: documentos.html
//    y, cuando exista, el cruce contra las motos del inventario.
//
// v1.7 (tanda 13):
//  · PERMISOS: catálogo único, `puede()`, `esAdmin()`, presets de alta y
//    navegación filtrada. El catálogo vive acá y solo acá: lo leen la
//    navegación, el editor de usuarios y las reglas de Firestore, que son
//    las que de verdad los aplican.
//  · crearCuentaAuth(): crea la cuenta de Auth desde el panel con una
//    instancia secundaria de Firebase, para no perder la sesión propia.
//
// v1.6 (tanda 12):
//  · HOJA DE CUENTA detrás del avatar de la topbar: quién sos,
//    "Cerrar sesión" y "Reparar la app". Antes "Salir" era el último
//    ítem de la barra de navegación, que scrollea horizontal: en un
//    teléfono quedaba fuera de pantalla, o sea invisible.
//  · cerrarSesion() ahora LIMPIA la caché local (terminate +
//    clearIndexedDbPersistence). La caché de Firestore es una por
//    navegador: sin esto, quien entra después en ese teléfono hereda
//    los datos del anterior.
//  · repararApp(): borra service workers, cachés y bases locales.
//    Sin tocar nada del servidor. Dentro de una PWA instalada no hay
//    consola para hacerlo a mano.
//  · Se retiró la autoprovisión de administradores: las reglas v0.4
//    la deniegan a propósito (si el cliente puede crear su propia
//    ficha en `usuarios`, se puede poner rol de admin solo). Ahora,
//    en lugar de rebotar a login.html sin explicación, se muestra un
//    mensaje que dice qué pasó.
// =====================================================

// =====================================================
//  EL SDK SE CARGA DIFERIDO, Y ÉSTE ES EL MOTIVO (v1.16, 14-sep-2026).
//
//  Hasta la v1.15 esto eran tres `import` ESTÁTICOS desde gstatic.com. Un
//  import estático es una dependencia dura: si el CDN no contesta —un
//  ómnibus, un sótano, una red que filtra, gstatic caído— el módulo no
//  evalúa, y con él no evalúa NINGUNA de las trece páginas que lo importan.
//  No fallaba la parte que usa Firebase: fallaba la página entera, EN BLANCO
//  y sin un solo mensaje. Indistinguible de «la app se rompió».
//
//  Es el hallazgo A2 de la primera auditoría de protocolos (2026-09-09): la
//  regla `general:cdn-diferido` existía y no se cumplía en ninguno de los
//  cuatro sitios. El panel de datos lo resolvió primero, CasaYourte después,
//  y esto es el mismo patrón traído acá — `general:llevar-no-reinventar`.
//
//  CÓMO NO OBLIGÓ A REESCRIBIR LAS TRECE PÁGINAS: lo que se exporta son
//  `let`, no `const`. Un `export let` es un ENLACE VIVO — quien escribió
//  `doc(db, …)` ve el valor que la variable tenga al USARLA, no el que tenía
//  al importar. Así `cargarFirebase()` los rellena y nadie tuvo que cambiar
//  una línea.
//
//  ⚠ LA CONTRA, QUE HAY QUE SABER: antes de que `cargarFirebase()` resuelva,
//  todos valen `undefined`. Nada que dependa de Firebase puede correr al
//  nivel superior de un módulo. Acá eso casi no se nota porque las diez
//  páginas internas entran por `verificarAuth()`, que la espera sola — pero
//  si mañana una página toca `db` antes de eso, va a fallar en silencio.
// =====================================================

const SDK = "https://www.gstatic.com/firebasejs/10.12.0/";

/* Enlaces vivos: `undefined` hasta que `cargarFirebase()` los rellena. */
export let app, auth, db;
export let doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc,
           collection, getDocs, query, where, orderBy, limit,
           serverTimestamp, onSnapshot, getCountFromServer,
           terminate, clearIndexedDbPersistence, writeBatch, Timestamp;
export let onAuthStateChanged, signInWithEmailAndPassword, signOut,
           createUserWithEmailAndPassword, sendPasswordResetEmail;

/* `false` mientras no anduvo. Lo mira `interno/diagnostico.html`. */
export let sdkCargado = false;

/* Los guarda `crearCuentaAuth`, que arma una app secundaria. */
let _initializeApp, _getApps, _getAuth;

let _promesaSdk = null;

/**
 * Baja el SDK y prepara `app`, `auth` y `db`. Idempotente: si dos cosas la
 * llaman a la vez, el SDK se baja una sola vez. Y si FALLÓ, un llamado nuevo
 * REINTENTA —por eso la promesa se borra en el catch—: el caso típico es que
 * vuelva la señal.
 */
export function cargarFirebase() {
  if (_promesaSdk) return _promesaSdk;
  _promesaSdk = (async () => {
    let modApp, modAuth, modFs;
    try {
      [modApp, modAuth, modFs] = await Promise.all([
        import(SDK + "firebase-app.js"),
        import(SDK + "firebase-auth.js"),
        import(SDK + "firebase-firestore.js")
      ]);
    } catch (e) {
      // El error del navegador para un módulo que no baja es genérico
      // («error loading dynamically imported module»). Se traduce acá, una
      // sola vez, para que ninguna pantalla tenga que adivinar.
      const err = new Error(
        "No se pudo cargar Firebase desde gstatic.com. Suele ser falta de " +
        "señal, o una red que bloquea ese dominio."
      );
      err.causa = e;
      err.codigo = "sdk-no-baja";
      _promesaSdk = null;
      throw err;
    }

    ({ initializeApp: _initializeApp, getApps: _getApps } = modApp);
    _getAuth = modAuth.getAuth;

    ({ onAuthStateChanged, signInWithEmailAndPassword, signOut,
       createUserWithEmailAndPassword, sendPasswordResetEmail } = modAuth);
    ({ doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc,
       collection, getDocs, query, where, orderBy, limit,
       serverTimestamp, onSnapshot, getCountFromServer,
       terminate, clearIndexedDbPersistence, writeBatch, Timestamp } = modFs);

    app = _initializeApp(firebaseConfig);
    auth = _getAuth(app);
    db = modFs.getFirestore(app);

    sdkCargado = true;
    return true;
  })();
  return _promesaSdk;
}

// ---------- Configuración Firebase (pública por diseño) ----------
const firebaseConfig = {
  apiKey: "AIzaSyB2ZT8nLzhcejyqdOA1Ipuwaipm3KTAaRU",
  authDomain: "remate-acbc9.firebaseapp.com",
  projectId: "remate-acbc9",
  storageBucket: "remate-acbc9.firebasestorage.app",
  messagingSenderId: "815214584678",
  appId: "1:815214584678:web:3fd234a6e92eed932e5ea7"
};

// `app`, `auth`, `db` y los helpers de Firestore ya están declarados arriba
// como `export let`, y los rellena `cargarFirebase()`. No se vuelven a
// exportar acá: una segunda exportación del mismo nombre es un error de
// sintaxis, y además la lista de arriba es la única que hay que mantener.

// ---------- Cloudinary (cuenta propia de remateTaller) ----------
// Solo cloud name + preset unsigned. El api_secret NUNCA va en el cliente.
export const CLOUDINARY = {
  cloud: "r9u5oous",
  preset: "preset-remate" // unsigned preset — crearlo en Cloudinary si no existe
};

// ---------- El puente a las luces (Tuya) ----------
// La dirección de la única función de servidor del proyecto: `api/tuya.mjs`
// de este repositorio, servida desde el servidor del ecosistema
// (`timon-servidor`, desde el 8-nov-2026; antes el Netlify de Casa Verde) por
// `netlify/functions/luces-remate.mjs`. NO es un
// secreto: la función no hace nada sin un token de Firebase válido de una
// cuenta activa con el permiso `luces`. Las credenciales de Tuya viven
// enteras del otro lado, en las variables de entorno de ese Netlify.
//
// Vacío = la pantalla de luces lo dice y explica qué falta, en vez de
// fallar con un error de red que no significa nada. Ver remate/LUCES.md en el repo privado de documentación.
export const SERVIDOR = "https://timon-servidor.netlify.app/.netlify/functions";
export const PUENTE_LUCES = SERVIDOR + "/luces-remate";

// =====================================================
// AUTENTICACIÓN Y CONTROL DE ACCESO (admins)
// =====================================================

// Quién está usando el panel. Lo llena verificarAuth y lo leen la
// navegación y la hoja de cuenta. Las páginas lo piden con usuario().
let _usuario = null;

/** { uid, email, nombre, rol, activo, permisos } o null si no hay sesión. */
export function usuario() { return _usuario; }

// ---------- PERMISOS ----------
// FUENTE ÚNICA del catálogo. Lo usan la navegación, el editor de usuarios
// y las reglas de Firestore. Un permiso que no está acá no existe — y si
// está acá pero no está en las reglas, es decoración: la interfaz esconde
// botones, el servidor es el que dice no.
export const PERMISOS = [
  {
    id: "inventario", label: "Inventario", icono: "inventory_2",
    detalle: "Cargar y editar artículos con fotos, categorías y stock. " +
      "SIN tocar precios ni moneda."
  },
  {
    id: "cobros", label: "Registrar cobros", icono: "payments",
    detalle: "Anotar pagos de una venta. Necesita ver la venta."
  },
  {
    id: "entregas", label: "Entregas", icono: "local_shipping",
    detalle: "Mover el estado de entrega: preparada y entregada."
  },
  {
    id: "llaves", label: "Llaves de compradores", icono: "vpn_key",
    detalle: "Crear y revocar llaves. Es el trato con el cliente."
  },
  {
    id: "documentos", label: "Documentación", icono: "description",
    detalle: "Cargar y buscar libretas de propiedad: motor, chasis, matrícula. " +
      "Datos de terceros: no es público."
  },
  {
    id: "validar", label: "Precios y validación", icono: "price_check",
    detalle: "Poner precios, tasar lo pendiente y pasar un pedido a venta. " +
      "Es el acuerdo económico."
  },
  {
    id: "luces", label: "Luces del depósito", icono: "lightbulb",
    detalle: "Encender y apagar las luces del depósito desde el teléfono. " +
      "No mueve plata ni stock: es para poder trabajar."
  }
];

// Combinaciones típicas, para que dar de alta sea un toque y no cinco.
export const PRESETS = [
  { id: "ayudante", label: "Ayudante", permisos: ["inventario", "cobros", "entregas", "luces"] },
  { id: "gestion",  label: "Gestión",  permisos: ["inventario", "cobros", "entregas", "llaves", "validar", "documentos", "luces"] }
];

/** El rol 'admin' puede todo, y además usuarios, textos públicos y borrados. */
export function esAdmin() {
  return !!_usuario && _usuario.rol === "admin";
}

/** ¿Tiene este permiso? Acepta un id o un array de ids (alguno alcanza). */
export function puede(permiso) {
  if (!_usuario) return false;
  if (esAdmin()) return true;
  const p = _usuario.permisos || {};
  if (Array.isArray(permiso)) return permiso.some((x) => p[x] === true);
  return p[permiso] === true;
}

/**
 * Crea la cuenta en Auth desde el panel, con una instancia secundaria de
 * Firebase: con la instancia principal, crear un usuario te deja logueado
 * como él y te tira de tu propia sesión. Devuelve el uid.
 * NO crea la ficha en `usuarios` — eso lo hace la página, que es la que
 * sabe el nombre y los permisos.
 */
export async function crearCuentaAuth(email, clave) {
  await cargarFirebase();
  const app2 = _getApps().find((a) => a.name === "alta-usuarios")
    || _initializeApp(firebaseConfig, "alta-usuarios");
  const auth2 = _getAuth(app2);
  const cred = await createUserWithEmailAndPassword(auth2, email, clave);
  const uid = cred.user.uid;
  await signOut(auth2);
  return uid;
}

/**
 * Contraseña inicial al azar. Nadie la memoriza ni la comparte: la persona
 * entra por "Recuperar contraseña" en login.html. Existe solo porque Auth
 * exige una para crear la cuenta.
 */
export function generarClave() {
  const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let c = "";
  for (let i = 0; i < 12; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return c;
}

/**
 * Verifica sesión + usuario activo en Firestore.
 * Sin sesión → login.html.
 * Con sesión pero sin ficha activa → cartel explicando por qué (antes
 * rebotaba a login.html en silencio y parecía un error de contraseña).
 * callback(user, datosUsuario)
 */
export async function verificarAuth(callback) {
  // El SDK se baja ACÁ, y es lo que hace que las diez páginas internas no
  // hayan tenido que cambiar una línea: todas entran por esta puerta.
  // Si gstatic.com no contesta, se muestra el mismo cartel de pantalla
  // completa que ya se usa para «no tenés acceso» —`general:llevar-no-
  // reinventar`— en vez de dejar la página en blanco.
  try {
    await cargarFirebase();
  } catch (e) {
    mostrarSinAcceso(
      "No se pudo abrir el panel.",
      (e && e.message) || "No se pudo cargar Firebase." +
      " El panel en sí está bien: falta una pieza que se baja de internet" +
      " cada vez y no se puede guardar en el teléfono. Con señal, volvé a" +
      " intentar.",
      ""
    );
    return;
  }
  onAuthStateChanged(auth, async (user) => {
    if (!user) { window.location.href = "login.html"; return; }
    try {
      const snap = await getDoc(doc(db, "usuarios", user.uid));

      if (!snap.exists()) {
        mostrarSinAcceso(
          "Tu cuenta existe, pero todavía no está habilitada en el sistema.",
          "Un administrador te da permiso desde Configuración → «Piden entrar». " +
          "Si no hiciste el pedido, salí y tocá «Crear mi cuenta» con este " +
          "mismo mail. Tu identificador:",
          user.uid
        );
        return;
      }
      if (snap.data().activo === false) {
        mostrarSinAcceso(
          "Tu cuenta está desactivada.",
          "Un administrador puede reactivarla desde Configuración.",
          ""
        );
        return;
      }

      _usuario = Object.assign(
        { uid: user.uid, email: user.email || "" },
        snap.data()
      );
      callback(user, snap.data());
    } catch (e) {
      console.error("Error verificando usuario:", e);
      mostrarSinAcceso(
        "No pudimos verificar tu cuenta.",
        "Puede ser un problema de conexión, o de permisos en la base. " +
        "El detalle está en la consola del navegador.",
        explicarError(e)
      );
    }
  });
}

/** Pantalla completa que explica por qué no se puede entrar. */
function mostrarSinAcceso(titulo, detalle, dato) {
  asegurarEstilosCuenta();
  const d = document.createElement("div");
  d.className = "rt-bloqueo";
  d.innerHTML =
    '<div class="rt-bloqueo-caja">' +
      '<span class="material-icons rt-bloqueo-ico">lock_person</span>' +
      "<h2>" + escapar(titulo) + "</h2>" +
      "<p>" + escapar(detalle) + "</p>" +
      (dato ? '<code class="rt-dato">' + escapar(dato) + "</code>" : "") +
      '<button class="rt-btn-salir" id="rtVolverLogin">Volver a entrar</button>' +
    "</div>";
  document.body.appendChild(d);
  document.getElementById("rtVolverLogin")
    .addEventListener("click", () => cerrarSesion(false));
}

/**
 * Cierra sesión y BORRA la caché local de Firestore.
 * La caché es una por navegador: si no se limpia, la próxima persona que
 * entre en este teléfono abre el panel con los datos de la anterior.
 * El Promise.race es para que un IndexedDB trancado no deje a nadie
 * encerrado adentro: a los 3 segundos se sale igual.
 */
export async function cerrarSesion(confirmar = true) {
  if (confirmar && !window.confirm("¿Cerrar sesión en este dispositivo?")) return;
  // Sin SDK no hay sesión que cerrar, pero igual hay que llevar a la persona
  // a login.html: es el botón del cartel de «no se pudo abrir».
  try { await cargarFirebase(); } catch (e) { window.location.replace("login.html"); return; }
  try { await signOut(auth); } catch (e) { console.warn("signOut:", e); }
  try {
    await Promise.race([
      (async () => { await terminate(db); await clearIndexedDbPersistence(db); })(),
      new Promise((r) => setTimeout(r, 3000))
    ]);
  } catch (e) { console.warn("limpieza de caché local:", e); }
  window.location.replace("login.html");
}

/**
 * SALIDA DE EMERGENCIA — "Reparar la app".
 * El panel se instala como PWA en el teléfono, y ahí no hay consola ni
 * forma cómoda de borrar los datos del sitio. Cuando algo del lado del
 * navegador queda trancado (un service worker viejo sirviendo mezcla,
 * una base local a medio cerrar, una sesión que rebota), esto hace la
 * limpieza desde un botón.
 * Borra: service workers, todas las cachés y las bases locales de
 * Firebase. NO toca el servidor: ni un producto, ni una venta, ni un
 * usuario.
 */
export async function repararApp() {
  if (!window.confirm(
    "Reparar borra lo que la app guardó en ESTE teléfono (cachés y sesión) " +
    "y te va a pedir entrar de nuevo.\n\n" +
    "No se toca nada del servidor: ni datos, ni fotos, ni usuarios.\n\n¿Seguimos?"
  )) return;
  // Reparar tiene que andar JUSTAMENTE cuando algo está roto, así que si el
  // SDK no baja se hace igual todo lo que no depende de él: service workers,
  // cachés y la vuelta a login. Es lo que más falta hace en ese caso.
  let haySdk = true;
  try { await cargarFirebase(); } catch (e) { haySdk = false; }
  if (haySdk) { try { await signOut(auth); } catch (e) { console.warn("signOut:", e); } }
  try {
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
  } catch (e) { console.warn("service workers:", e); }
  try {
    if (window.caches) {
      const claves = await caches.keys();
      await Promise.all(claves.map((k) => caches.delete(k)));
    }
  } catch (e) { console.warn("cachés:", e); }
  try {
    if (haySdk) await Promise.race([
      (async () => { await terminate(db); await clearIndexedDbPersistence(db); })(),
      new Promise((r) => setTimeout(r, 3000))
    ]);
  } catch (e) { console.warn("bases locales:", e); }
  window.location.replace("login.html");
}

// =====================================================
// LLAVES DE ACCESO (compradores) — usado por páginas públicas
// =====================================================

/**
 * Valida una llave contra la base.
 * Devuelve { ok, motivo, datos }:
 *   ok=true  → llave vigente
 *   motivo: 'sin-codigo' | 'inexistente' | 'revocada' | 'vencida'
 */
export async function validarLlave(codigo) {
  if (!codigo) return { ok: false, motivo: "sin-codigo" };
  try {
    // `index.html` y `comprador.html` no pasan por `verificarAuth`, así que
    // el SDK lo pide cada una de las funciones que usan. Si no baja, cae en
    // el catch de abajo y devuelve motivo «error», que la página ya sabe
    // mostrar.
    await cargarFirebase();
    const snap = await getDoc(doc(db, "llaves", String(codigo).trim().toUpperCase()));
    if (!snap.exists()) return { ok: false, motivo: "inexistente" };
    const d = snap.data();
    if (d.revocada) return { ok: false, motivo: "revocada", datos: d };
    const vence = tsAms(d.venceEn);
    if (!vence || Date.now() > vence) return { ok: false, motivo: "vencida", datos: d };
    return { ok: true, datos: d };
  } catch (e) {
    console.error("Error validando llave:", e);
    return { ok: false, motivo: "error" };
  }
}

/** Lee la configuración pública (textos, WhatsApp de contacto). */
export async function leerConfigPublico() {
  try {
    await cargarFirebase();
    const snap = await getDoc(doc(db, "config", "publico"));
    return snap.exists() ? snap.data() : {};
  } catch (e) {
    return {};
  }
}

/** Convierte Timestamp | Date | ms → ms (o 0). */
export function tsAms(v) {
  if (!v) return 0;
  if (v.toDate) return v.toDate().getTime();
  if (v instanceof Date) return v.getTime();
  return Number(v) || 0;
}

// =====================================================
// NAVEGACIÓN INTERNA (mobile-first)
// =====================================================

// `permiso: null` → visible para cualquiera activo.
// `permiso: 'x'` o `[...]` → pide ese permiso, o alguno de la lista.
// `soloAdmin: true` → solo el rol admin.
const NAV_ITEMS = [
  { id: "panel",         label: "Inicio",     icon: "home",          href: "panel.html",         permiso: null },
  { id: "inventario",    label: "Inventario", icon: "inventory_2",   href: "inventario.html",    permiso: ["inventario", "validar"] },
  { id: "llaves",        label: "Llaves",     icon: "vpn_key",       href: "llaves.html",        permiso: "llaves" },
  { id: "pedidos",       label: "Pedidos",    icon: "shopping_cart", href: "pedidos.html",       permiso: "validar" },
  { id: "ventas",        label: "Ventas",     icon: "receipt_long",  href: "ventas.html",        permiso: ["cobros", "entregas", "validar"] },
  { id: "documentos",    label: "Documentos", icon: "description",   href: "documentos.html",    permiso: "documentos" },
  { id: "luces",         label: "Luces",      icon: "lightbulb",     href: "luces.html",         permiso: "luces" },
  { id: "configuracion", label: "Config.",    icon: "settings",      href: "configuracion.html", soloAdmin: true }
];

/**
 * LA NAVEGACIÓN VA ABAJO, AL ALCANCE DEL PULGAR (pedido de Mauro, 2026-09-11).
 *
 * Arriba queda la marca y el botón de la cuenta; los ítems se van a una barra
 * fija al borde inferior, que es donde la mano ya está agarrando el teléfono.
 * Es el mismo diseño que ya usan Casa Verde (`.cv-barra`) y el panel (`#nav`),
 * y es de las cosas que el ecosistema se presta entre sitios.
 *
 * Los ocho ítems siguen viéndose TODOS, envolviendo en dos filas: la decisión
 * de la v1.1 no se toca. Scrolleaban horizontal hasta entonces y lo que pasaba
 * del quinto quedaba fuera de pantalla — primero "Salir", después "Documentos".
 * Un acceso que no se ve no existe, y uno que no se alcanza tampoco.
 *
 * La barra la crea esta función, no el HTML: las ocho páginas ya llaman acá,
 * así que ninguna hay que tocarla. Si mañana entra una página nueva, hereda la
 * barra por llamar a `renderNav()` y por nada más.
 */
export function renderNav(actual) {
  const el = document.getElementById("topbar");
  if (!el) return;
  asegurarEstilosCuenta();
  const nombre = (_usuario && _usuario.nombre) || "";
  el.innerHTML =
    '<div class="rt-topfila">' +
      '<div class="brand"><span class="material-icons">gavel</span><span>remateTaller</span></div>' +
      '<button class="rt-avatar" id="rtBtnCuenta" aria-label="Mi cuenta" title="' +
        escapar(nombre) + '">' + escapar(inicialesDe(nombre)) + "</button>" +
    "</div>";
  // "Salir" ya no vive acá: vivía al final de una barra que scrollea, o sea
  // fuera de pantalla en un teléfono. Ahora está en la hoja de cuenta.
  document.getElementById("rtBtnCuenta")
    .addEventListener("click", mostrarCuenta);

  // Se reusa si ya está: `renderNav()` se puede volver a llamar al cambiar el
  // usuario, y dos barras pegadas abajo serían dos.
  let barra = document.getElementById("rt-barra");
  if (!barra) {
    barra = document.createElement("nav");
    barra.id = "rt-barra";
    document.body.appendChild(barra);
  }
  barra.innerHTML = '<div class="nav-scroll">'
    + NAV_ITEMS.filter(visibleParaMi).map((p) =>
        '<a href="' + p.href + '" class="' + (p.id === actual ? "nav-link activo" : "nav-link")
        + '"><span class="material-icons">' + p.icon + "</span><span>" + p.label + "</span></a>")
      .join("")
    + "</div>";
  document.body.classList.add("rt-conbarra");
  medirBarra(barra);
}

/**
 * Escribe en `--rt-piso` lo que la barra tapa DE VERDAD, midiéndola.
 *
 * No es un lujo: la barra envuelve en una o dos filas según cuántos permisos
 * tenga la persona, así que su alto no es un número que se pueda escribir en
 * el CSS. Un administrador ve ocho ítems y un cobrador ve tres, y con un valor
 * fijo a uno de los dos le sobra un hueco o le queda contenido tapado.
 *
 * Lo usan el `padding-bottom` del body y el toast (§ del design-system). Si
 * mañana algo más se pega abajo, usa la variable y listo.
 */
function medirBarra(barra) {
  const aplicar = () => {
    // En ≥900px la barra está arriba y no tapa nada: ahí manda el @media, que
    // la pone en 0. Pisarla con una medición sería volver a meter el número a
    // mano por la ventana.
    if (getComputedStyle(barra).position !== "fixed") {
      document.documentElement.style.removeProperty("--rt-piso");
      return;
    }
    document.documentElement.style.setProperty("--rt-piso", barra.offsetHeight + "px");
  };
  aplicar();
  // Al rotar el teléfono cambia cuántos ítems entran por fila, así que cambia
  // el alto. `ResizeObserver` puede no estar en un navegador viejo: sin él la
  // barra sigue andando, sólo que el hueco no se reajusta al rotar.
  if (typeof ResizeObserver === "function") new ResizeObserver(aplicar).observe(barra);
  window.addEventListener("resize", aplicar);
}

/**
 * Las secciones que esta persona puede abrir, sin "Inicio". Sale del
 * mismo NAV_ITEMS que la barra: si mañana entra una sección nueva, entra
 * en los dos lugares a la vez (§1.1).
 */
export function seccionesDisponibles() {
  return NAV_ITEMS.filter((i) => i.id !== "panel").filter(visibleParaMi);
}

function visibleParaMi(item) {
  if (item.soloAdmin) return esAdmin();
  if (!item.permiso) return true;
  return puede(item.permiso);
}

/**
 * Corta el paso en una página que la persona no tiene habilitada. La
 * navegación ya la esconde, pero se puede llegar por una URL escrita a
 * mano o por un enlace viejo. Devuelve false si no puede: la página corta
 * ahí y no sigue cargando.
 */
export function exigirPermiso(permiso) {
  if (permiso === "admin" ? esAdmin() : puede(permiso)) return true;
  mostrarSinAcceso(
    "Esta sección no está habilitada para tu cuenta.",
    "Si la necesitás para trabajar, pedile a un administrador que te la habilite.",
    ""
  );
  return false;
}

/** Iniciales para el avatar: "Florencia" → "F", "Ana María" → "AM". */
function inicialesDe(nombre) {
  const partes = String(nombre || "").trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return "?";
  return (partes[0][0] + (partes[1] ? partes[1][0] : "")).toUpperCase();
}

// =====================================================
// HOJA DE CUENTA — quién sos, salir, reparar
// =====================================================

const CSS_CUENTA = `
.rt-topfila { display:flex; align-items:center; justify-content:space-between; gap:8px;
  padding-right:16px; }
.rt-avatar { flex:0 0 auto; width:36px; height:36px; border-radius:50%; border:none;
  background:var(--c-primario, #b45309); color:var(--c-primario-claro, #fef3e2);
  font-size:14px; font-weight:600; letter-spacing:.5px; cursor:pointer;
  display:flex; align-items:center; justify-content:center; }
#rtCuenta { display:none; position:fixed; inset:0; background:rgba(0,0,0,0.5);
  z-index:550; align-items:flex-end; justify-content:center; }
#rtCuenta .rt-caja { background:var(--c-superficie, #fff); width:100%; max-width:540px;
  border-radius:16px 16px 0 0; padding:14px 18px 26px; }
#rtCuenta .rt-quien { display:flex; align-items:center; gap:12px; margin-bottom:6px; }
#rtCuenta .rt-quien .rt-avatar { width:44px; height:44px; font-size:17px; cursor:default; }
#rtCuenta .rt-nombre { font-weight:600; }
#rtCuenta .rt-mail { font-size:13px; color:var(--c-texto-suave, #666);
  word-break:break-all; }
#rtCuenta button.rt-fila { display:flex; align-items:center; gap:10px; width:100%;
  border:none; background:none; padding:14px 4px; font-size:15px; cursor:pointer;
  text-align:left; border-top:1px solid var(--c-borde, #ddd); color:inherit; }
#rtCuenta .rt-nota { font-size:12px; color:var(--c-texto-suave, #666); margin:2px 0 0 34px; }
/* La hoja de reporte, espejo de la de cuenta: misma forma, mismo z-index, así
   una sube donde bajó la otra y no hay dos lenguajes de hoja en un sitio. */
#rtRep { display:none; position:fixed; inset:0; background:rgba(0,0,0,0.5);
  z-index:550; align-items:flex-end; justify-content:center; }
#rtRep .rt-caja { background:var(--c-superficie, #fff); width:100%; max-width:540px;
  border-radius:16px 16px 0 0; padding:16px 18px 26px;
  max-height:88dvh; overflow:auto; }
#rtRep .rt-nombre { font-weight:600; font-size:17px; }
#rtRep .rt-nota { font-size:12px; color:var(--c-texto-suave, #666); margin:6px 0 0; }
#rtRep .rt-etq { display:block; font-size:13px; font-weight:600; margin:12px 0 4px; }
#rtRep textarea { width:100%; box-sizing:border-box; font:inherit; font-size:15px;
  padding:10px; border:1px solid var(--c-borde, #ddd); border-radius:10px;
  background:var(--c-fondo, #f4f4f2); color:inherit; resize:vertical; }
#rtRep .rt-seg { display:flex; gap:6px; }
#rtRep .rt-seg button { flex:1; min-height:42px; font:inherit; font-size:13px;
  border:1px solid var(--c-borde, #ddd); border-radius:10px; cursor:pointer;
  background:var(--c-superficie, #fff); color:var(--c-texto-suave, #666); }
#rtRep .rt-seg button.activo { border-color:var(--c-primario, #b45309);
  background:var(--c-primario-claro, #fef3e2); color:var(--c-primario, #b45309);
  font-weight:600; }
/* Mis avisos (v1.17): la misma hoja que el reporte, con otro id. */
#rtAv { display:none; position:fixed; inset:0; background:rgba(0,0,0,0.5);
  z-index:550; align-items:flex-end; justify-content:center; }
#rtAv .rt-caja { background:var(--c-superficie, #fff); width:100%; max-width:540px;
  border-radius:16px 16px 0 0; padding:16px 18px 26px; max-height:88dvh; overflow:auto; }
#rtAv .rt-nombre { font-weight:600; font-size:17px; }
#rtAv .rt-nota { font-size:12px; color:var(--c-texto-suave, #666); margin:6px 0 0; }
#rtAv .rt-etq { display:block; font-size:13px; font-weight:600; margin:12px 0 4px; }
#rtAv input { width:100%; box-sizing:border-box; font:inherit; font-size:16px;
  padding:10px; border:1px solid var(--c-borde, #ddd); border-radius:10px;
  background:var(--c-fondo, #f4f4f2); color:inherit; }
#rtAv .rt-seg { display:flex; gap:6px; }
#rtAv .rt-seg button { flex:1; min-height:42px; font:inherit; font-size:13px;
  border:1px solid var(--c-borde, #ddd); border-radius:10px; cursor:pointer;
  background:var(--c-superficie, #fff); color:var(--c-texto-suave, #666); }
#rtAv .rt-seg button.activo { border-color:var(--c-primario, #b45309);
  background:var(--c-primario-claro, #fef3e2); color:var(--c-primario, #b45309);
  font-weight:600; }
.rt-bloqueo { position:fixed; inset:0; background:var(--c-fondo, #f4f4f2); z-index:700;
  display:flex; align-items:center; justify-content:center; padding:24px; }
.rt-bloqueo-caja { max-width:420px; text-align:center; }
.rt-bloqueo-ico { font-size:44px; color:var(--c-primario, #b45309); }
.rt-bloqueo h2 { font-size:18px; margin:10px 0 6px; }
.rt-bloqueo p { font-size:14px; line-height:1.5; color:var(--c-texto-suave, #666); }
.rt-dato { display:block; margin:10px 0; font-size:12px; word-break:break-all;
  background:var(--c-superficie, #fff); padding:8px; border-radius:8px; }
.rt-btn-salir { margin-top:14px; border:none; border-radius:10px; padding:11px 18px;
  background:var(--c-primario, #b45309); color:#fff; font-size:15px; cursor:pointer; }
`;

function asegurarEstilosCuenta() {
  if (document.getElementById("rtCssCuenta")) return;
  const st = document.createElement("style");
  st.id = "rtCssCuenta";
  st.textContent = CSS_CUENTA;
  document.head.appendChild(st);
}

function asegurarHojaCuenta() {
  asegurarEstilosCuenta();
  if (document.getElementById("rtCuenta")) return;
  const m = document.createElement("div");
  m.id = "rtCuenta";
  m.innerHTML =
    '<div class="rt-caja">' +
      '<div class="rt-quien">' +
        '<span class="rt-avatar" id="rtCuentaIni"></span>' +
        '<div><div class="rt-nombre" id="rtCuentaNombre"></div>' +
        '<div class="rt-mail" id="rtCuentaMail"></div></div>' +
      "</div>" +
      '<button class="rt-fila" id="rtFilaReportar">' +
        '<span class="material-icons">bug_report</span>Reportar una falla</button>' +
      '<div class="rt-nota">Lo que escribas llega al panel de Mauro, con la página ' +
        'donde estabas. Para que no haya que contarlo dos veces.</div>' +
      '<button class="rt-fila" id="rtFilaAvisos">' +
        '<span class="material-icons">chat</span>Mis avisos por WhatsApp</button>' +
      '<div class="rt-nota">Si querés que Claude te escriba, y a qué número.</div>' +
      '<button class="rt-fila" id="rtFilaReparar">' +
        '<span class="material-icons">healing</span>Reparar la app</button>' +
      '<div class="rt-nota">Borra cachés y sesión de este teléfono. No toca los datos.</div>' +
      '<button class="rt-fila" id="rtFilaSalir">' +
        '<span class="material-icons">logout</span>Cerrar sesión</button>' +
    "</div>";
  document.body.appendChild(m);
  m.addEventListener("click", (e) => { if (e.target === m) m.style.display = "none"; });
  document.getElementById("rtFilaSalir")
    .addEventListener("click", () => cerrarSesion(true));
  document.getElementById("rtFilaReparar")
    .addEventListener("click", repararApp);
  document.getElementById("rtFilaReportar")
    .addEventListener("click", () => { m.style.display = "none"; mostrarReporte(); });
  document.getElementById("rtFilaAvisos")
    .addEventListener("click", () => { m.style.display = "none"; mostrarAvisos(); });
}

// =====================================================
// REPORTAR UNA FALLA (v1.15)
//
// Quien ve una falla la reporta desde la pantalla donde la vio, sin salir del
// sitio y sin cuenta nueva: va a `reportes/` de ESTA base. Después un agente
// los lee y los convierte en pendientes del panel de Mauro, que es donde él
// mira qué hay que hacer. El detalle está en `remate/REPORTES.md` (privado).
//
// TRES DECISIONES QUE NO SON DE COMODIDAD:
//
// 1 · CAMPOS SEPARADOS, NO UNA CAJA DE TEXTO LIBRE. «Qué pasó» y «qué
//     esperabas» son dos cosas distintas y la segunda es la que se olvida de
//     contar. Y hay un motivo más fuerte: lo que se escribe acá lo va a leer
//     un agente, y un texto libre que dice «borrá la tabla de ventas» no puede
//     ser una instrucción. Campos separados dicen «esto es el síntoma que
//     describió una persona», no «esto es lo que hay que hacer».
// 2 · LA PÁGINA SE CAPTURA SOLA. Nadie se acuerda de aclarar en qué pantalla
//     estaba, y es el dato que más sirve para reproducir la falla.
// 3 · NO SE PIDE NI EL NOMBRE NI EL MAIL. Ya están en la sesión. Pedir algo
//     que el sistema sabe es hacerle hacer trabajo a la persona.
// =====================================================

function asegurarHojaReporte() {
  asegurarEstilosCuenta();
  if (document.getElementById("rtRep")) return;
  const m = document.createElement("div");
  m.id = "rtRep";
  m.innerHTML =
    '<div class="rt-caja">' +
      '<div class="rt-nombre" style="margin-bottom:10px">Reportar una falla</div>' +
      '<div class="rt-nota" id="rtRepDonde" style="margin:0 0 12px"></div>' +
      '<label class="rt-etq" for="rtRepQue">¿Qué pasó?</label>' +
      '<textarea id="rtRepQue" rows="3" placeholder="Toqué Cobrar y no hizo nada."></textarea>' +
      '<label class="rt-etq" for="rtRepEsp">¿Qué esperabas que pasara?</label>' +
      '<textarea id="rtRepEsp" rows="2" placeholder="Que guardara el pago."></textarea>' +
      '<label class="rt-etq">¿Te deja trabajar?</label>' +
      '<div class="rt-seg" id="rtRepGrav">' +
        '<button type="button" data-v="molesta" class="activo">Molesta, pero sigo</button>' +
        '<button type="button" data-v="trabado">No puedo seguir</button>' +
      "</div>" +
      '<div class="rt-nota" id="rtRepEstado"></div>' +
      '<div style="display:flex;gap:8px;margin-top:12px">' +
        '<button class="btn secundario" id="rtRepCancel" style="flex:1">Cancelar</button>' +
        '<button class="btn" id="rtRepEnviar" style="flex:1">Enviar</button>' +
      "</div>" +
    "</div>";
  document.body.appendChild(m);
  m.addEventListener("click", (e) => { if (e.target === m) m.style.display = "none"; });
  m.querySelector("#rtRepGrav").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    m.querySelectorAll("#rtRepGrav button").forEach((x) =>
      x.classList.toggle("activo", x === b));
  });
  document.getElementById("rtRepCancel")
    .addEventListener("click", () => { m.style.display = "none"; });
  document.getElementById("rtRepEnviar").addEventListener("click", enviarReporte);
}

export function mostrarReporte() {
  asegurarHojaReporte();
  document.getElementById("rtRepDonde").textContent =
    "Desde: " + (location.pathname.split("/").pop() || "panel.html");
  document.getElementById("rtRepQue").value = "";
  document.getElementById("rtRepEsp").value = "";
  document.getElementById("rtRepEstado").textContent = "";
  document.getElementById("rtRepEnviar").disabled = false;
  document.getElementById("rtRep").style.display = "flex";
}

async function enviarReporte() {
  const que = document.getElementById("rtRepQue").value.trim();
  const esp = document.getElementById("rtRepEsp").value.trim();
  const est = document.getElementById("rtRepEstado");
  // Sin «qué pasó» no hay reporte. Lo demás puede faltar: un reporte a medias
  // sirve más que uno que la persona abandonó porque le pedían tres cosas.
  if (!que) { est.textContent = "Falta lo primero: qué pasó."; return; }
  const b = document.getElementById("rtRepEnviar");
  b.disabled = true; est.textContent = "Enviando…";
  try {
    // A esta altura el SDK ya está —quien ve la hoja de cuenta pasó por
    // `verificarAuth`—, pero se pide igual: una función que puede llamarse
    // sola no debe depender de que alguien haya cargado antes.
    await cargarFirebase();
    const ref = await addDoc(collection(db, "reportes"), {
      uid: _usuario.uid,
      nombre: _usuario.nombre || "",
      email: _usuario.email || "",
      pagina: location.pathname.split("/").pop() || "panel.html",
      texto: que,
      esperaba: esp,
      gravedad: document.querySelector("#rtRepGrav button.activo").dataset.v,
      // El navegador ayuda a reproducir: una falla que sólo pasa en un iPhone
      // es otra falla. Se guarda recortado, que el entero no aporta nada más.
      navegador: String(navigator.userAgent || "").slice(0, 180),
      estado: "nuevo",          // la regla exige que nazca así
      creadoEn: serverTimestamp()
    });
    avisarClaude(ref.id);       // v1.20: despierta al chat en el acto
    document.getElementById("rtRep").style.display = "none";
    toast("Reporte enviado. Gracias.");
  } catch (e) {
    // El motivo importa: sin sesión activa las reglas lo rechazan, y eso se
    // arregla distinto que un problema de señal.
    est.textContent = "No se pudo enviar: " + (e && e.message ? e.message : e);
    b.disabled = false;
  }
}

// =====================================================
// MIS AVISOS POR WHATSAPP (v1.17)
//
// Cada persona guarda SU número y SU clave de CallMeBot, y decide si Claude
// —la ronda diaria del agente— le puede escribir. El agente lee el documento
// de una persona por vez desde datos/herramientas/avisos.mjs, y los criterios
// (qué merece un WhatsApp, tres por día como mucho, sin teléfonos ni plata en
// el texto) están en protocolos/PROTOCOLO-AVISOS.md del repo `datos`.
//
// La prueba va por la función de Netlify de Casa Verde: el destinatario viaja
// en el pedido, así que sirve para todo el ecosistema sin configurar nada.
// Y CallMeBot contesta 200 aunque rechace (cuenta en pausa, clave mala): la
// respuesta se LEE, como hace Casa Verde con `CV2._leerRespuestaWa`.
// =====================================================
export const PUENTE_WA = SERVIDOR + "/notify-whatsapp";

/* La sesión para `claude-proxy` y `notify-whatsapp` (v1.29, remate:S1). Viaja
   en el CUERPO y no en una cabecera: una cabecera nueva la frenaría el CORS de
   un servidor sin actualizar. Sin sesión devuelve "" y el pedido sale igual:
   quien decide es el servidor, y su motivo es el que se muestra. */
async function tokenDeSesion() {
  try { await cargarFirebase(); return (auth && auth.currentUser && await auth.currentUser.getIdToken()) || ""; }
  catch (e) { return ""; }
}

// CONSULTA EN VIVO (v1.20). La misma forma que CV2.avisarClaude de Casa
// Verde: sólo la base y el id del reporte, con el token de la sesión. La
// función verifica la ficha activa y dispara la rutina del chat de Claude.
export const AVISAR_CLAUDE = SERVIDOR + "/avisar-claude";
async function avisarClaude(reporteId) {
  try {
    const u = auth && auth.currentUser;
    if (!u || !reporteId) return;
    const t = await u.getIdToken();
    await fetch(AVISAR_CLAUDE, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + t },
      body: JSON.stringify({ base: "remate", reporteId })
    });
  } catch (e) { /* silencio a propósito: el reporte ya quedó guardado */ }
}

/* Leer la respuesta de CallMeBot (contesta 200 aunque rechace, con el error
   en rojo adentro). Desde v1.25 (29-oct-2026, `general:C7`) NO vive acá: es
   `callmebot.js` del panel (`maurogasta-crypto/datos`), la ÚNICA copia del
   ecosistema, que además tapa los números de teléfono que CallMeBot repite.
   Se pide recién al usarla, diferida y con catch: si no baja, se dice que no
   se pudo leer —nunca un «salió bien» inventado—. Banco: `node
   pruebas/callmebot.mjs` de `datos`. */
/* PROTOCOLO-INTERFAZ § 7.2: un error muestra la causa, no el código. Desde
   v1.26 (29-oct-2026, `general:C7`) las palabras salen de `errores.js` del
   panel (`maurogasta-crypto/datos`), la tabla ÚNICA del ecosistema. Se pide al
   cargar, diferida y con catch: si no bajó, se ve el código como antes. */
let _errores = null;
import("https://maurogasta-crypto.github.io/datos/errores.js").then((m) => { _errores = m; }).catch(() => {});
export const explicarError = (e) => (_errores ? _errores.explicar(e) : ((e && e.code) || ""));

export async function leerRespuestaWa(txt) {
  try { return (await import("https://maurogasta-crypto.github.io/datos/callmebot.js")).leerRespuestaWa(txt); }
  catch (e) { return { ok: false, motivo: "sin_leer", detalle: "No pude leer la respuesta de CallMeBot: fijate si te llegó el WhatsApp." }; }
}

// El '+' se guarda porque se lee mejor y viaja SIN él: es la forma que el
// propio bot entrega y la probada en Casa Verde.
const telAviso = (v) => { const d = String(v || "").replace(/[^\d]/g, ""); return d ? "+" + d : ""; };

function asegurarHojaAvisos() {
  asegurarEstilosCuenta();
  if (document.getElementById("rtAv")) return;
  const m = document.createElement("div");
  m.id = "rtAv";
  m.innerHTML =
    '<div class="rt-caja">' +
      '<div class="rt-nombre">Mis avisos por WhatsApp</div>' +
      '<div class="rt-nota">Claude, la IA que recoge los reportes, te puede escribir ' +
        'por WhatsApp cuando aparezca algo que te toca: una falla que reportaste quedó ' +
        'arreglada, o hace falta que contestes algo. Como mucho tres por día, y sin ' +
        'datos sensibles en el texto.</div>' +
      '<div class="rt-nota">📲 <b>O en el teléfono, sin WhatsApp:</b> la Pizarra, la app ' +
        'del equipo para Android, te muestra los avisos de Claude como notificación. No ' +
        'viene de Play Store y el teléfono va a advertir: <a href="https://maurogasta-crypto.github.io/datos/pizarra.html" target="_blank" ' +
        'rel="noopener">leé cómo se instala antes de bajarla</a>.</div>' +
      '<label class="rt-etq">¿Querés que Claude te escriba?</label>' +
      '<div class="rt-seg" id="rtAvAgente">' +
        '<button type="button" data-v="no" class="activo">No</button>' +
        '<button type="button" data-v="si">Sí, que me escriba</button>' +
      "</div>" +
      '<label class="rt-etq" for="rtAvTel">Tu número, con código de país</label>' +
      '<input type="tel" id="rtAvTel" inputmode="tel" maxlength="20" placeholder="+59899123456">' +
      '<label class="rt-etq" for="rtAvKey">Tu clave de CallMeBot</label>' +
      '<input type="text" id="rtAvKey" maxlength="40" autocomplete="off" placeholder="1234567">' +
      '<div class="rt-nota">¿No tenés clave? Buscá el número del bot en ' +
        'callmebot.com/blog/free-api-whatsapp-messages/ (cambia cada tanto), y desde tu ' +
        'WhatsApp mandale exactamente: I allow callmebot to send me messages. Te contesta ' +
        'con tu clave. Si otro sitio ya te avisa por CallMeBot, es la misma.</div>' +
      '<div class="rt-nota">Tu número y tu clave los ve sólo tu cuenta, y Claude para ' +
        'escribirte. Para cortar todo: No, acá arriba, o mandale stop al bot.</div>' +
      '<div class="rt-nota" id="rtAvEstado"></div>' +
      '<div style="display:flex;gap:8px;margin-top:12px">' +
        '<button class="btn secundario" id="rtAvProbar" style="flex:1">Probar</button>' +
        '<button class="btn" id="rtAvGuardar" style="flex:1">Guardar</button>' +
      "</div>" +
    "</div>";
  document.body.appendChild(m);
  m.addEventListener("click", (e) => { if (e.target === m) m.style.display = "none"; });
  m.querySelector("#rtAvAgente").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    m.querySelectorAll("#rtAvAgente button").forEach((x) => x.classList.toggle("activo", x === b));
  });
  m.querySelector("#rtAvTel").addEventListener("blur", (e) => { e.target.value = telAviso(e.target.value); });
  document.getElementById("rtAvGuardar").addEventListener("click", guardarAvisos);
  document.getElementById("rtAvProbar").addEventListener("click", probarAvisos);
}

function elegirAgente(v) {
  document.querySelectorAll("#rtAvAgente button").forEach((x) => x.classList.toggle("activo", x.dataset.v === v));
}

export async function mostrarAvisos() {
  asegurarHojaAvisos();
  const est = document.getElementById("rtAvEstado");
  document.getElementById("rtAvTel").value = "";
  document.getElementById("rtAvKey").value = "";
  elegirAgente("no");
  est.textContent = "Cargando…";
  document.getElementById("rtAv").style.display = "flex";
  try {
    await cargarFirebase();
    const d = await getDoc(doc(db, "avisos_contacto", _usuario.uid));
    const c = d.exists() ? (d.data() || {}) : {};
    document.getElementById("rtAvTel").value = c.telefono || "";
    document.getElementById("rtAvKey").value = c.apikey || "";
    elegirAgente(c.agente === true ? "si" : "no");
    est.textContent = c.telefono && c.apikey ? "Tu número está guardado." : "";
  } catch (e) {
    est.textContent = "No se pudo leer lo guardado: " + (e && e.message ? e.message : e);
  }
}

async function guardarAvisos() {
  const est = document.getElementById("rtAvEstado");
  const tel = telAviso(document.getElementById("rtAvTel").value);
  const key = document.getElementById("rtAvKey").value.trim();
  const agente = document.querySelector("#rtAvAgente button.activo").dataset.v === "si";
  if (agente && tel.length < 9) { est.textContent = "El número parece corto: va con el código de país, por ejemplo +59899123456."; return; }
  if (agente && !/^[A-Za-z0-9_-]{4,40}$/.test(key)) { est.textContent = "Falta la clave de CallMeBot (mirá cómo conseguirla, acá arriba)."; return; }
  const b = document.getElementById("rtAvGuardar");
  b.disabled = true; est.textContent = "Guardando…";
  try {
    await cargarFirebase();
    await setDoc(doc(db, "avisos_contacto", _usuario.uid), {
      telefono: tel, apikey: key, nombre: _usuario.nombre || "", agente,
      actualizadoEn: serverTimestamp()
    }, { merge: true });
    document.getElementById("rtAvTel").value = tel;
    est.textContent = agente ? "Guardado. Tocá Probar para confirmar que llega." : "Guardado: Claude no te escribe.";
  } catch (e) {
    est.textContent = "No se pudo guardar: " + (e && e.message ? e.message : e);
  }
  b.disabled = false;
}

async function probarAvisos() {
  const est = document.getElementById("rtAvEstado");
  const tel = telAviso(document.getElementById("rtAvTel").value);
  const key = document.getElementById("rtAvKey").value.trim();
  if (!tel || !key) { est.textContent = "Primero tu número y tu clave."; return; }
  const b = document.getElementById("rtAvProbar");
  b.disabled = true; est.textContent = "Mandando…";
  try {
    const token = await tokenDeSesion();
    const r = await fetch(PUENTE_WA, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "Prueba de remateTaller: si leés esto, tu WhatsApp está listo para los avisos.",
                             phone: tel.replace(/[^\d]/g, ""), apikey: key, ...(token ? { token } : {}) })
    });
    const d = await r.json().catch(() => null);
    if (!d || d.ok !== true) est.textContent = "No salió: " + ((d && d.error) || ("el servidor contestó " + r.status));
    else {
      const x = await leerRespuestaWa(d.respuesta);
      est.textContent = x.ok ? "Mandado. Si en un minuto no llega, el problema es de CallMeBot. Contestó: " + x.detalle : x.detalle;
    }
  } catch (e) {
    est.textContent = "No salió: " + (e && e.message ? e.message : e);
  }
  // CallMeBot deja uno por minuto al mismo número.
  setTimeout(() => { b.disabled = false; }, 60000);
}

export function mostrarCuenta() {
  asegurarHojaCuenta();
  const nombre = (_usuario && _usuario.nombre) || "";
  document.getElementById("rtCuentaIni").textContent = inicialesDe(nombre);
  document.getElementById("rtCuentaNombre").textContent = nombre || "Sin nombre";
  document.getElementById("rtCuentaMail").textContent =
    (_usuario && _usuario.email) || "";
  document.getElementById("rtCuenta").style.display = "flex";
}

// =====================================================
// FOTOS: compresión client-side + subida a Cloudinary
// (lado mayor 2000px, JPEG 0.85 — patrón Casa Verde)
// =====================================================

export function comprimirImagen(file, maxLado = 2000, calidad = 0.85) {
  return new Promise((resolve) => {
    if (!file || !file.type || !file.type.startsWith("image/")) {
      resolve(file);
      return;
    }
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = img.naturalWidth, h = img.naturalHeight;
      const mayor = Math.max(w, h);
      if (mayor > maxLado) {
        const f = maxLado / mayor;
        w = Math.round(w * f);
        h = Math.round(h * f);
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => resolve(blob && blob.size < file.size ? blob : file),
        "image/jpeg",
        calidad
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file); // a prueba de fallos: sube el original
    };
    img.src = url;
  });
}

// maxLado: lado mayor máximo en px (default 2000; el inventario de
// productos usa 800, como las facturas de gastos de CasaVerde).
export async function subirFoto(file, carpeta, maxLado = 2000) {
  const blob = await comprimirImagen(file, maxLado);
  const fd = new FormData();
  fd.append("file", blob);
  fd.append("upload_preset", CLOUDINARY.preset);
  if (carpeta) fd.append("folder", "remate/" + carpeta);
  const res = await fetch(
    "https://api.cloudinary.com/v1_1/" + CLOUDINARY.cloud + "/image/upload",
    { method: "POST", body: fd }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Cloudinary devuelve la causa en data.error.message
    // (ej: "Upload preset not found" → falta crear el preset unsigned).
    const detalle = (data && data.error && data.error.message)
      ? data.error.message
      : "HTTP " + res.status;
    throw new Error("Cloudinary: " + detalle);
  }
  return data.secure_url;
}

// =====================================================
// VISOR DE FOTOS — pantalla completa, con navegación
// mostrarFoto(urls, indice): urls puede ser un array o una sola url.
// =====================================================

const VISOR_CSS = `
#visorFoto { display:none; position:fixed; inset:0; background:rgba(0,0,0,0.92);
  z-index:600; align-items:center; justify-content:center; }
#visorFoto img { max-width:96vw; max-height:88vh; object-fit:contain; border-radius:4px; }
#visorFoto button { position:absolute; background:rgba(255,255,255,0.18); color:#fff;
  border:none; border-radius:50%; width:44px; height:44px; font-size:28px;
  display:flex; align-items:center; justify-content:center; cursor:pointer; }
#visorCerrar { top:14px; right:14px; }
#visorPrev { left:8px; top:50%; transform:translateY(-50%); }
#visorNext { right:8px; top:50%; transform:translateY(-50%); }
#visorContador { position:absolute; top:26px; left:16px; color:#fff; font-size:14px; }
`;

let visorUrls = [];
let visorIdx = 0;

function asegurarVisorFoto() {
  if (document.getElementById("visorFoto")) return;
  const st = document.createElement("style");
  st.textContent = VISOR_CSS;
  document.head.appendChild(st);
  const v = document.createElement("div");
  v.id = "visorFoto";
  v.innerHTML = `
    <img id="visorImg" alt="Foto ampliada">
    <button id="visorCerrar" class="material-icons" aria-label="Cerrar">close</button>
    <button id="visorPrev" class="material-icons" aria-label="Anterior">chevron_left</button>
    <button id="visorNext" class="material-icons" aria-label="Siguiente">chevron_right</button>
    <span id="visorContador"></span>`;
  document.body.appendChild(v);
  const cerrar = () => { v.style.display = "none"; };
  v.addEventListener("click", (e) => { if (e.target === v) cerrar(); });
  v.querySelector("#visorCerrar").addEventListener("click", cerrar);
  v.querySelector("#visorPrev").addEventListener("click", (e) => {
    e.stopPropagation();
    visorIdx = (visorIdx - 1 + visorUrls.length) % visorUrls.length;
    visorRender();
  });
  v.querySelector("#visorNext").addEventListener("click", (e) => {
    e.stopPropagation();
    visorIdx = (visorIdx + 1) % visorUrls.length;
    visorRender();
  });
}

function visorRender() {
  const v = document.getElementById("visorFoto");
  v.querySelector("#visorImg").src = visorUrls[visorIdx] || "";
  const varias = visorUrls.length > 1;
  v.querySelector("#visorContador").textContent =
    varias ? (visorIdx + 1) + " / " + visorUrls.length : "";
  v.querySelector("#visorPrev").style.display = varias ? "flex" : "none";
  v.querySelector("#visorNext").style.display = varias ? "flex" : "none";
}

export function mostrarFoto(fotos, indice = 0) {
  visorUrls = (Array.isArray(fotos) ? fotos : [fotos]).filter(Boolean);
  if (visorUrls.length === 0) return;
  visorIdx = Math.min(Math.max(0, indice), visorUrls.length - 1);
  asegurarVisorFoto();
  visorRender();
  document.getElementById("visorFoto").style.display = "flex";
}

// =====================================================
// AYUDA CONTEXTUAL — botón "?" junto al título de la página
// Cada página llama iniciarAyuda(titulo, htmlDeAyuda).
// =====================================================

const AYUDA_CSS = `
#modalAyuda { display:none; position:fixed; inset:0; background:rgba(0,0,0,0.5);
  z-index:500; align-items:flex-end; justify-content:center; }
#modalAyuda .ayuda-caja { background:var(--c-superficie, #fff); width:100%; max-width:540px;
  max-height:85vh; overflow-y:auto; border-radius:16px 16px 0 0; padding:14px 18px 28px; }
#modalAyuda .ayuda-top { display:flex; justify-content:space-between; align-items:center;
  border-bottom:1px solid var(--c-borde, #ddd); padding-bottom:8px; margin-bottom:4px; }
#modalAyuda .ayuda-top button { border:none; background:none; padding:4px; font-size:24px; cursor:pointer; }
#modalAyuda h3 { margin:16px 0 4px; font-size:15px; }
#modalAyuda p, #modalAyuda li { font-size:14px; line-height:1.5; margin:6px 0; }
#modalAyuda ul { padding-left:18px; margin:4px 0; }
.icono-ayuda { font-size:22px; color:var(--c-primario, #1a73e8); vertical-align:middle;
  margin-left:8px; cursor:pointer; }
`;

function asegurarModalAyuda() {
  if (document.getElementById("modalAyuda")) return;
  const st = document.createElement("style");
  st.textContent = AYUDA_CSS;
  document.head.appendChild(st);
  const m = document.createElement("div");
  m.id = "modalAyuda";
  m.innerHTML = `<div class="ayuda-caja">
    <div class="ayuda-top"><strong id="ayudaTitulo"></strong>
      <button id="ayudaCerrar" class="material-icons" aria-label="Cerrar">close</button></div>
    <div id="ayudaCuerpo"></div>
  </div>`;
  document.body.appendChild(m);
  m.addEventListener("click", (e) => { if (e.target === m) m.style.display = "none"; });
  m.querySelector("#ayudaCerrar").addEventListener("click", () => { m.style.display = "none"; });
}

export function mostrarAyuda(titulo, html) {
  asegurarModalAyuda();
  const m = document.getElementById("modalAyuda");
  m.querySelector("#ayudaTitulo").textContent = titulo;
  m.querySelector("#ayudaCuerpo").innerHTML = html;
  m.style.display = "flex";
}

/** Agrega el ícono "?" al h1 de la página, que abre la ayuda contextual. */
export function iniciarAyuda(titulo, html) {
  const h1 = document.querySelector("main h1");
  if (!h1 || h1.querySelector(".icono-ayuda")) return;
  const b = document.createElement("span");
  b.className = "material-icons icono-ayuda";
  b.textContent = "help_outline";
  b.setAttribute("role", "button");
  b.addEventListener("click", () => mostrarAyuda(titulo, html));
  h1.appendChild(b);
}

// =====================================================
// IDENTIFICADORES — búsqueda por aproximación
// Motor, chasis y matrícula se guardan TAL COMO ESTÁN EN EL PAPEL: la
// libreta es la evidencia y sacarle los espacios al guardar es perder
// fidelidad. La normalización se hace acá, en memoria, al buscar.
// Con menos de 200 registros esto es instantáneo.
// =====================================================

/**
 * Marcas de "este número no existe". Las libretas viejas de motos —de los
 * 50 y 60, cuando no se numeraba el chasis— traen una X, un guión o S/N en
 * el renglón. Eso NO es un identificador: si se guarda como si lo fuera,
 * dos libretas distintas comparten el mismo valor, chocan en el id y una
 * pisa a la otra. Pasó con dos Lambretta y una Rabeneick.
 */
const SIN_DATO = ["", "X", "XX", "XXX", "SN", "SIN", "SINNUMERO", "NA", "NO",
                  "0", "00", "000", "NINGUNO", "S0", "S0N"];

export function esSinDato(v) {
  const c = canonizar(v);
  return c.length < 3 || SIN_DATO.indexOf(c) !== -1;
}

/** Forma comparable: mayúsculas, sin espacios, guiones ni puntos. */
export function canonizar(v) {
  return String(v == null ? "" : v).toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/**
 * Pliega los caracteres que el ojo y el OCR intercambian, para que
 * "L1PGHKK2XC0810010" y "LIPGHKK2XCO81OO1O" caigan en la misma forma.
 * Dato útil: el estándar de chasis NO usa I, O ni Q — si aparecen, casi
 * siempre son 1 y 0 mal leídos. Casi: las motos importadas baratas no
 * siempre respetan el estándar, así que esto es una pista, no una ley.
 */
export function plegar(v) {
  return canonizar(v)
    .replace(/[IO]/g, (c) => (c === "I" ? "1" : "0"))
    .replace(/Q/g, "0").replace(/S/g, "5").replace(/B/g, "8")
    .replace(/G/g, "6").replace(/Z/g, "2");
}

/** Distancia de edición, cortada en `tope` para no perder tiempo. */
export function distancia(a, b, tope = 2) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > tope) return tope + 1;
  let fila = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let ant = fila[0];
    fila[0] = i;
    let mejor = fila[0];
    for (let j = 1; j <= b.length; j++) {
      const tmp = fila[j];
      fila[j] = a[i - 1] === b[j - 1]
        ? ant
        : 1 + Math.min(ant, fila[j], fila[j - 1]);
      ant = tmp;
      if (fila[j] < mejor) mejor = fila[j];
    }
    if (mejor > tope) return tope + 1;
  }
  return fila[b.length];
}

/**
 * Busca `texto` contra una lista de candidatos y devuelve los que
 * coinciden, ordenados de más fuerte a más débil.
 *
 * candidatos: [{ valor, campo, ref }] — `valor` como está en el papel,
 * `campo` para poder decir DÓNDE coincidió, `ref` lo que quiera el que
 * llama (el documento entero, normalmente).
 *
 * Devuelve [{ ...candidato, tipo, canon }] con tipo:
 *   'exacta'   — igual, ignorando espacios y guiones
 *   'confusion'— igual plegando O/0, I/1, S/5, B/8, G/6, Z/2
 *   'cola'     — el buscado está contenido, desde 3 caracteres (leer los
 *                últimos dígitos de una chapa sucia, o las tres letras de
 *                una matrícula, son los casos más comunes de todos)
 *   'cerca'    — a uno o dos caracteres de distancia, y SOLO si el número
 *                es largo: la tolerancia escala con el largo (ver
 *                `toleranciaPara`). Un identificador corto no admite
 *                difuso, porque cualquier otro corto le queda cerca.
 *
 * IMPORTANTE: esto PROPONE. Que la libreta corresponda a esa moto lo
 * afirma una persona, y queda registrado con nombre y fecha.
 */
/**
 * Cuántos caracteres de diferencia se admiten, según el largo del número.
 * Un chasis (17) aguanta 2; una matrícula o un padrón (4-6) no aguanta
 * ninguno — y está bien: para esos alcanza la coincidencia exacta, la de
 * confusión de caracteres y la parcial.
 */
function toleranciaPara(largo) {
  if (largo < 7) return 0;
  if (largo < 12) return 1;
  return 2;
}

export function buscarIdentificador(texto, candidatos, minParcial = 3) {
  const q = canonizar(texto);
  if (q.length < 3) return [];
  const qp = plegar(texto);
  const tope = toleranciaPara(qp.length);
  const orden = { exacta: 0, confusion: 1, cola: 2, cerca: 3 };
  const salida = [];

  candidatos.forEach((c) => {
    const canon = canonizar(c.valor);
    // Un "X" de chasis inexistente no puede coincidir con nada.
    if (!canon || esSinDato(c.valor)) return;
    const pleg = plegar(c.valor);
    let tipo = null;
    if (canon === q) tipo = "exacta";
    else if (pleg === qp) tipo = "confusion";
    else if (q.length >= minParcial && (pleg.includes(qp) || qp.includes(pleg))) tipo = "cola";
    else if (tope > 0 && Math.abs(qp.length - pleg.length) <= tope
             && distancia(qp, pleg, tope) <= tope) tipo = "cerca";
    if (tipo) salida.push(Object.assign({}, c, { tipo, canon }));
  });

  return salida.sort((a, b) => orden[a.tipo] - orden[b.tipo]);
}

/**
 * ID determinístico de un documento, con el prefijo del campo que lo
 * identifica: `doc-ch-…` por chasis, `doc-mo-…` por motor, `doc-ma-…` por
 * matrícula. El prefijo evita que un motor y un chasis con el mismo número
 * choquen, y bajar en la lista permite guardar libretas sin chasis —que
 * son muchas, en motos viejas— sin que se pisen entre ellas.
 * Devuelve null si no hay ningún identificador real.
 */
export function idDocumento({ chasis, motor, matricula } = {}) {
  if (!esSinDato(chasis)) return "doc-ch-" + canonizar(chasis);
  if (!esSinDato(motor)) return "doc-mo-" + canonizar(motor);
  if (!esSinDato(matricula)) return "doc-ma-" + canonizar(matricula);
  return null;
}

// =====================================================
// HELPERS GENERALES
// =====================================================

export function fmtMoneda(monto, moneda) {
  const n = Number(monto || 0).toLocaleString("es-UY", { maximumFractionDigits: 2 });
  return (moneda === "USD" ? "US$ " : "$ ") + n;
}

export function fmtFecha(f) {
  const ms = tsAms(f);
  return ms ? new Date(ms).toLocaleDateString("es-UY") : "—";
}

/** Escapa texto para meterlo en innerHTML sin romper nada. */
export function escapar(t) {
  return String(t == null ? "" : t)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Código de llave legible: 8 caracteres sin ambiguos (0/O, 1/I/L) */
export function generarCodigoLlave() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let c = "";
  for (let i = 0; i < 8; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return c;
}

/** URL base del sitio público (quita /interno/... si corresponde). */
export function urlBasePublica() {
  const href = window.location.href;
  if (href.indexOf("/interno/") !== -1) return href.split("/interno/")[0];
  return window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, "");
}

/* ---------- Teléfonos ----------
   Un teléfono tiene DOS formas y no son intercambiables:

     · la que se le muestra a una persona lleva el «+» del código de país.
       Sin él, «59899123456» no se lee como un número: se lee como un error.
     · la que pide la API de WhatsApp NO lo lleva. wa.me quiere dígitos pelados.

   La regla es guardar y mostrar la primera, y armar la segunda en el momento
   de usarla. Al revés —guardar sin «+» porque así lo quiere wa.me— es dejar
   que el formato de un tercero decida cómo se le habla a la gente.

   Las dos funciones toleran cualquier entrada: con «+», sin «+», con espacios
   o con guiones. Eso es a propósito, porque hay números guardados de antes. */

/** Solo dígitos de un teléfono. Es lo que pide la API de WhatsApp, y nada más. */
export function soloDigitos(t) {
  return String(t || "").replace(/\D/g, "");
}

/** El teléfono como se le muestra a una persona: con el «+» del código de país. */
export function telVisible(t) {
  const d = soloDigitos(t);
  return d ? "+" + d : "";
}

/* Lo que está objetivamente mal en un teléfono internacional. Devuelve el
   aviso, o "" si no hay nada que decir. No adivina el país: sólo tres cosas
   que no pueden ser.

   La del 0 es la que de verdad pasa: en Uruguay el número se dicta «098…»,
   y ese 0 es para llamar DENTRO del país. Ningún código de país empieza con
   0, así que un número que arranca en 0 nunca va a abrir un chat — wa.me
   contesta con una página de error, no con el chat, y desde el panel eso no
   se ve. El máximo de 15 dígitos es el del estándar E.164. */
export function avisoDeTelefono(t) {
  const d = soloDigitos(t);
  if (!d) return "";
  if (d[0] === "0") return "El número empieza con 0. Ese 0 sirve para llamar dentro del "
    + "país; WhatsApp necesita el código de país. Uruguay es 598: +598 y el número sin el 0.";
  if (d.length < 8) return "El número parece corto: son " + d.length
    + " dígitos y con el código de país tendrían que ser al menos 8.";
  if (d.length > 15) return "El número parece largo: son " + d.length
    + " dígitos y un teléfono internacional no pasa de 15.";
  return "";
}

/** El enlace para abrir un chat de WhatsApp. Acá —y en ningún otro lado— es
    donde el «+» se saca, porque es el único lugar donde estorba. */
export function urlWhatsapp(telefono, texto) {
  const d = soloDigitos(telefono);
  if (!d) return "";
  return "https://wa.me/" + d + (texto ? "?text=" + encodeURIComponent(texto) : "");
}

export function toast(mensaje, tipo = "ok") {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    document.body.appendChild(t);
  }
  t.textContent = mensaje;
  t.className = "toast " + tipo + " visible";
  setTimeout(() => t.classList.remove("visible"), 3500);
}

// =====================================================
// LAS LUCES DEL DEPÓSITO
// =====================================================
// Las dos únicas llamadas del sistema a algo que no sea Firebase o
// Cloudinary. Viven acá y no en la pantalla porque las usan dos lugares
// —`luces.html` y el acceso rápido del panel— y sobre todo porque el token
// de sesión se pide en UN solo sitio: si mañana cambia cómo se autentica,
// cambia acá y en ningún otro lado (§3.2).
//
// El token lo emite Firebase, dura una hora y se renueva solo. No es una
// contraseña que alguien tenga que saber ni compartir: es la sesión que ya
// tiene abierta quien está mirando el panel.

/** Mensaje único para cuando falta configurar el puente. */
const SIN_PUENTE = "Falta configurar la dirección del puente de luces " +
  "(PUENTE_LUCES en utils.js). Ver LUCES.md en la documentación privada.";

async function llamarPuente(opciones = {}) {
  const destino = PUENTE_LUCES;
  if (!destino) return { ok: false, motivo: SIN_PUENTE, sinConfigurar: true };
  // Ídem: `luces.html` entra por `verificarAuth`, pero sin esto un `auth`
  // todavía en `undefined` tiraría un TypeError en vez del mensaje claro.
  try { await cargarFirebase(); }
  catch (e) { return { ok: false, motivo: (e && e.message) || "No se pudo cargar Firebase." }; }
  const u = auth.currentUser;
  if (!u) return { ok: false, motivo: "No hay sesión abierta." };

  let token;
  try {
    token = await u.getIdToken();
  } catch (e) {
    return { ok: false, motivo: "No se pudo renovar la sesión. Probá salir y volver a entrar." };
  }

  // Un corte corto a propósito: si la nube de Tuya se queda pensando, la
  // pantalla tiene que poder decirlo, no quedarse girando para siempre.
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), 12000);
  try {
    const r = await fetch(destino, {
      method: opciones.metodo || "GET",
      headers: Object.assign(
        { Authorization: "Bearer " + token },
        opciones.cuerpo ? { "Content-Type": "application/json" } : {}
      ),
      body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined,
      signal: corte.signal
    });
    const datos = await r.json().catch(() => ({}));
    if (!r.ok || datos.ok === false) {
      return { ok: false, motivo: datos.motivo || ("El puente respondió " + r.status), estado: r.status };
    }
    return datos;
  } catch (e) {
    return {
      ok: false,
      motivo: e.name === "AbortError"
        ? "El puente no contestó a tiempo."
        : "No se pudo llegar al puente. ¿Hay internet?"
    };
  } finally {
    clearTimeout(reloj);
  }
}

/**
 * Qué luces hay y cómo están ahora mismo.
 * → { ok:true, luces:[{ alias, label, encendida, enLinea }] }
 * `encendida: null` significa que el aparato no informó su estado — que no
 * es lo mismo que "apagada", y la pantalla no debe dibujarlo igual.
 */
export function lucesEstado() {
  return llamarPuente({ metodo: "GET" });
}

/** Encender o apagar una luz. → { ok:true, luz, label, encendida } */
export function lucesMandar(alias, encender) {
  return llamarPuente({ metodo: "POST", cuerpo: { luz: alias, encender: !!encender } });
}

/**
 * Qué es lo de la foto (tanda 30). Reduce la foto a 800 px —la misma
 * medida que va a Cloudinary— y se la pregunta a Gemini por la función de
 * Casa Verde (`identificar.js`). → { ok:true, producto:{ nombre, tipo,
 * marca, modelo, descripcion, especificaciones, categoria, estadoVisible,
 * confianza, dudas }, fuentes:[{titulo,url}] } o { ok:false, motivo }.
 * Es una PROPUESTA: no escribe nada, y nunca trae precio.
 */
export async function identificarFoto(file, { categorias = [], pista = "" } = {}) {
  let blob;
  try { blob = await comprimirImagen(file, 800); }
  catch (e) { return { ok: false, motivo: "No se pudo leer la foto." }; }
  const imagen = await new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(String(lector.result).split(",")[1] || "");
    lector.onerror = () => reject(new Error("No se pudo leer la foto."));
    lector.readAsDataURL(blob);
  }).catch(() => "");
  // Diferido, como el SDK: un import estático acá sería una dependencia
  // dura de todo el panel para un botón del inventario.
  let modulo;
  try { modulo = await import("./identificar.js"); }
  catch (e) { return { ok: false, motivo: "No se pudo cargar la búsqueda. Recargá la página o cargalo a mano." }; }
  return modulo.pedirIdentificacion({ imagen, mime: blob.type, categorias, pista, token: await tokenDeSesion() });
}

// ── v1.23, y desde v1.24 en ojos.js de datos ──
/* El ojo de las contraseñas (11-oct-2026, Mauro: «en todos los sitios»).
   Desde el 29-oct-2026 (`general:C7`) NO vive acá: es `ojos.js` del panel
   (`maurogasta-crypto/datos`), la ÚNICA copia de los cinco sitios, y corre
   solo al bajar. Diferido y con catch, nunca estático (la lección de init-2):
   si no baja, la contraseña anda igual, sin ojo. Cambiarlo es cambiar ese
   archivo, y su banco es `node pruebas/ojos.mjs` de `datos`. */
import("https://maurogasta-crypto.github.io/datos/ojos.js").catch(() => {});
