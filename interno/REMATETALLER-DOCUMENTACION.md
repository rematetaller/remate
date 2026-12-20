# REMATE TALLER — Documentación del sistema

**Edición del 8 de septiembre de 2026 · v0.5.16**

> La cabecera decía *"7 de agosto · v0.5.5"* mientras el registro llegaba a la Tanda 19 y
> el código a `utils.js` v1.11. **Un documento que se presenta con la fecha de hace un mes
> avisa mal desde el primer renglón**: quien lo abre asume que lo que falta es de un mes,
> no de un día. La fecha y la versión de acá arriba se suben en la misma tanda que el
> registro, como el resto (§8.4).

Documento único del proyecto: el reglamento técnico, la historia de cada tanda y la
guía de la parte pública, todo en un archivo. **Reemplaza a
`Master_Briefing_remateTaller_v0_5_1.md`**, que queda archivado como referencia
histórica; ante cualquier contradicción, vale este.

Metodología heredada del desarrollo de Casa Verde Canas, incluida la lección que la
originó: **un documento que vive solo en una conversación se pierde con la
conversación**. Este vive en el repositorio y en el conocimiento del proyecto.

---

## Por dónde empezar, según lo que haya que hacer

| Si vas a… | Andá a |
|---|---|
| **tocar un proceso** (inventario, llaves, pedido, validación, cobro, entrega) | **Libro 1 · §10 · FLUJOS** — qué lo dispara, qué crea y sobre todo **qué NO hace** |
| escribir o corregir código | **Libro 1 · §3** — reglas de código · **§8** — trampas conocidas |
| entender una colección de datos | **Libro 1 · §4** — modelo de datos |
| tocar permisos | **Libro 1 · §5** — el criterio de las reglas de Firestore |
| subir algo, o saber dónde vive cada archivo | **Libro 1 · §2** — infraestructura y estructura del repositorio |
| saber por qué algo está como está | **Libro 2** — el registro de tandas, de la más nueva a la más vieja |
| tocar el `index.html` público, la llave del comprador o el catálogo | **Libro 3** |
| poner el sistema en marcha o verificar que lo está | **Libro 1 · §11** — verificaciones pendientes |

## Las tres partes

- **Libro 1 · CONVENCIONES** — el reglamento técnico. Lo que hay que respetar al
  escribir. Es el único que se lee entero alguna vez.
- **Libro 2 · MASTER BRIEFING** — qué se hizo y por qué, tanda por tanda. Se consulta,
  no se lee: la parte útil está arriba de todo.
- **Libro 3 · GUÍA DEL ACCESO PÚBLICO** — la puerta de la llave, el catálogo del
  comprador, los textos editables y el circuito de WhatsApp.

> **Este documento es público.** GitHub Pages sirve los `.md` del repositorio en texto
> plano a cualquiera que sepa la dirección. Acá no va ninguna clave que no sea ya
> pública por diseño (§2), pero **sí van los mails y los `uid` de los dos
> administradores** — que de todos modos ya están en `interno/utils.js`, en el mapa
> `ADMINS_INICIALES`, servido públicamente desde antes que este archivo. Documentarlos
> no agrega exposición; lo que hay que saber es que están expuestos. Contraseñas y
> `api_secret` de Cloudinary no entran acá ni al repositorio, nunca.

---
---

# LIBRO 1 · CONVENCIONES

### Reglamento técnico único · v1.3 (agosto 2026, tanda 12)

> Este documento manda sobre el código. Si algo acá contradice a una implementación,
> **la implementación está mal**. Si una decisión nueva contradice a este documento,
> primero se actualiza el documento y después se escribe el código.
>
> **Por qué nace la v1.0.** Hasta hoy el proyecto tenía un solo archivo, el Master
> Briefing, que mezclaba tres cosas distintas: las reglas que no cambian, el estado
> actual y la historia. Funcionó ocho tandas porque el sistema es chico. Lo que dejó de
> funcionar fue la verificación: el briefing decía que las reglas de Firestore v0.3
> estaban publicadas cuando seguían las v0.2, y con eso el comprador no podía ver el
> catálogo **sin que nada en la interfaz lo dijera**. Un reglamento separado obliga a
> escribir la regla ("una colección nueva entra con su regla, en la misma tanda") en
> lugar de repetir el síntoma tanda tras tanda.

---

## 1. PRINCIPIOS

1. **Una sola fuente para cada cosa.** Ningún dato vive en dos lugares. Ninguna función
   se escribe dos veces: si dos páginas la necesitan, va a `utils.js`.
2. **Los derivados no se guardan.** El estado de pago de una venta **no existe como
   campo**: se calcula al leer, comparando `pago.registros` contra `totales`, moneda por
   moneda. Guardar un derivado es crear una mentira con fecha de vencimiento — y en un
   sistema donde uno cobra y otro entrega, la mentira aparece justo cuando importa.
3. **Cada moneda es un sistema aparte.** UYU y USD **nunca se suman entre sí**, en
   ningún total, saldo ni KPI. No hay conversión ni pivote: la plata se guarda como es.
   Un producto vive en su moneda; los totales van separados siempre.
4. **La venta es un snapshot inmutable.** Al validar, los ítems y los precios quedan
   congelados. El pedido se edita hasta ese momento; después, lo único que cambia de una
   venta es **pago** y **entrega**.
5. **Trazabilidad de todo acto humano.** Quien registra un pago o cambia un estado de
   entrega queda escrito, con nombre y fecha. El sistema existe para que uno pueda
   cobrar y otro entregar sin perder el hilo: sin el "quién", no sirve.
6. **Simple gana.** Ante dos diseños que resuelven lo mismo, va el que tiene menos
   piezas. Se prefiere repetir un patrón conocido (`metodosPago` copia el patrón de
   `categorias`) antes que inventar uno nuevo.
7. **Decisión antes que código.** Las decisiones estructurales se discuten y se cierran
   con el administrador antes de escribir la primera línea. Y Claude avisa —sin que se
   le pregunte— cuando una estructura se volvió confusa y conviene simplificarla.
8. **Todo se prueba en el teléfono.** El administrador trabaja **solo desde móviles**:
   GitHub web, consola de Firebase, la propia interfaz. Si no se puede hacer desde el
   teléfono, no está terminado.
9. **Retrocompatibilidad de datos.** El depósito ya tiene productos cargados. Cambiar la
   forma de un documento nunca puede dejar invisible lo viejo (§3.6).

---

## 2. INFRAESTRUCTURA

| Pieza | Valor |
|---|---|
| Proyecto Firebase | **`remate-acbc9`** (Firestore + Auth email/contraseña) |
| SDK | Firebase **10.12.0 ESM** vía CDN. Sin build, sin frameworks, sin `package.json` |
| Frontend | Vanilla HTML/JS/CSS, módulos ES, template literals, `?.` |
| Repositorio y despliegue | **GitHub Pages**, `github.com/rematetaller`. Lo que se sube queda en vivo, sin etapa intermedia |
| URL | **`https://rematetaller.github.io/remate/`** — usuario `rematetaller`, repo `remate`. Dominio propio: pendiente (§12.2) |
| PWA | `interno/manifest.webmanifest` + `interno/sw.js`. **El panel se instala; la parte pública no** (§3.17) |
| Marca | Fondo `#b45309` (--c-primario), trazo `#fef3e2` (--c-primario-claro). En la topbar, el ícono `gavel` de Material Icons |
| Fotos | Cloudinary cloud **`r9u5oous`**, preset unsigned **`preset-remate`** ✅ creado y verificado, carpeta `remate/productos` |
| Compresión de imágenes | JPEG 0.85 client-side · **productos: máx 800px** · otros usos: máx 2000px |
| Funciones de servidor | **una sola**, desde la tanda 25: `api/tuya.mjs`, el puente a las luces del depósito, **servido desde el Netlify de Casa Verde** desde la tanda 31 (se escribió para Vercel, que nunca se llegó a crear). La IA del inventario (tanda 30) no es propia: usa `claude-proxy`, la función de Netlify de Casa Verde. Existe porque Tuya exige firmar con un secreto, y un secreto no puede vivir en el navegador. El sitio NO se mudó: GitHub Pages sigue publicando todo. Ver `LUCES.md`. Las notificaciones (EmailJS + CallMeBot) siguen pendientes y van por Netlify (§12) |
| Domótica | **Tuya Cloud**, sólo desde `api/tuya.mjs`. Las luces del depósito ya estaban conectadas a un dispositivo Tuya; lo que se agregó es el camino desde el teléfono |
| Variables de entorno | **cinco, desde la tanda 25**, todas en el Netlify de Casa Verde desde la tanda 31: `TUYA_CLIENT_ID`, `TUYA_CLIENT_SECRET`, `TUYA_REGION`, `TUYA_LUCES`, `ORIGENES_PERMITIDOS`. Los nombres están en `/.env.example`; los valores los carga Mauro a mano y **nunca** entran al repositorio |
| Dispositivos | Mobile-first, teléfono Android/iPhone. El escritorio es el caso raro |
| Idioma | Rioplatense, voseo — en la interfaz y en la documentación |

**Config Firebase (pública por diseño):** projectId `remate-acbc9`, apiKey
`AIzaSyB2ZT8nLzhcejyqdOA1Ipuwaipm3KTAaRU`, authDomain `remate-acbc9.firebaseapp.com`,
messagingSenderId `815214584678`, appId `1:815214584678:web:3fd234a6e92eed932e5ea7`.

**Qué es público y qué no.** La apiKey de Firebase y el cloud/preset de Cloudinary son
públicos por diseño: no son secretos, son identificadores. Lo que protege el sistema son
las reglas de Firestore (§5), que las aplica el servidor. **Nunca salen del lado
servidor ni entran al repositorio:** el `api_secret` de Cloudinary, las contraseñas de
los administradores (que además **no se comparten entre ellos**), el Access Secret de
Tuya —que vive en las variables de entorno del Netlify de Casa Verde— y las futuras claves de terceros.

**La dirección del puente de luces (`PUENTE_LUCES` en `utils.js`) sí puede estar en el
código**, y conviene no confundirla con un secreto: la función no hace absolutamente
nada sin un token de Firebase válido de una cuenta activa con el permiso. Publicarla no
abre ninguna puerta; "protegerla" sí rompería la pantalla.

### 2.1 · Estructura del repositorio

```
/index.html                  → LA PUERTA PÚBLICA: valida la llave, o avisa por WhatsApp
/comprador.html              → el catálogo y el carrito del comprador (entra con llave)
/firestore.rules             → copia de las reglas publicadas en la consola
/LUCES.md                    → el puente a Tuya: por qué existe, cómo se pone en marcha
/.env.example                → los NOMBRES de las variables de entorno. Nunca valores
/netlify/functions/luces-remate.mjs → traduce el pedido de Netlify al req/res de api/tuya.mjs
/api/_sesion.mjs             → la sesión de las funciones: verificar el token de
                               Firebase, leer la ficha con ESE token, CORS. No es ruta
/api/tuya.mjs                → LA ÚNICA FUNCIÓN DE SERVIDOR: las luces, firma contra Tuya
/pruebas/luces.mjs           → banco de pruebas del puente. `node pruebas/luces.mjs`
/pruebas/identificar.mjs     → banco de la foto. `node pruebas/identificar.mjs`
/interno/                    → el panel de los dos administradores
   utils.js                  → el núcleo. Firebase, auth, nav, llaves, fotos, ayuda, helpers
   design-system.css         → estilos comunes, mobile-first
   login.html                → login admin
   index.html                → router/portero del panel
   panel.html                → dashboard con KPIs y la tarjeta "El circuito completo"
   inventario.html           → categorías y productos
   llaves.html               → generar llaves y ver el historial de cada comprador
   pedidos.html              → revisar, editar, validar o descartar
   ventas.html               → post-venta: pagos, entrega, detalle de artículo
   luces.html                → encender y apagar las luces del depósito, y quién lo hizo
   configuracion.html        → textos públicos y gestión de usuarios
   manifest.webmanifest      → PWA del panel (nombre, colores, iconos)
   sw.js                     → service worker: instalación + caché network-first
   icons/                    → icon.svg (fuente) + los 7 PNG/WEBP derivados
   REMATETALLER-DOCUMENTACION.md   → este archivo
```

**Las dos páginas de la raíz no tienen manifest ni service worker, y es a propósito**
(§3.17). Sí les corresponden los links de favicon y el `theme-color` — hoy **no los
tienen** (§12.3).

**Las dos páginas de la raíz son públicas y cargan del panel solo lo compartido:**
`interno/design-system.css` por `<link>` e `interno/utils.js` por `import
'./interno/utils.js'`. No importan nada más de `interno/`.

**Hay UN solo documento en el repositorio.** Al subir una edición nueva se reemplaza la
anterior. Dos documentos casi iguales conviviendo garantizan que alguien —persona o
asistente— lea el viejo y trabaje sobre un estado que ya no existe.

---

## 3. REGLAS DE CÓDIGO

Cada una nació de un problema real. Se rompen bajo propio riesgo.

### 3.1 · Archivos completos, nunca diffs
Toda modificación se entrega como **archivo completo listo para subir sustituyendo al
anterior**. El administrador trabaja desde el teléfono, con GitHub web: aplicar un parche
a mano en una pantalla de 6 pulgadas es cómo se rompe un archivo que funcionaba.

### 3.2 · El núcleo es `utils.js` y no se duplica
Firebase (una sola instancia, un solo import de CDN), autenticación con
autoprovisionamiento, navegación, `validarLlave`, `subirFoto`, el visor `mostrarFoto`, la
ayuda `iniciarAyuda`/`mostrarAyuda`, formatos y helpers viven ahí. Si una función se
necesita en dos páginas, sube al núcleo en la misma tanda; no se copia.

### 3.3 · IDs determinísticos para todo lo que genera el sistema
`pedidos/ped-<codigo>` y `ventas/venta-ped-<codigo>`. Con eso, validar dos veces el mismo
pedido no crea dos ventas: sobrescribe la misma. La idempotencia no es elegancia, es la
única defensa contra el doble toque en un teléfono con mala señal.

### 3.4 · Nunca pisar lo que el otro escribió
Al re-validar un pedido, `pago` y `entrega` existentes **se preservan**. Al inicializar
esos campos, se inicializan solo si faltan. La regla general: una escritura del sistema
no borra el trabajo de una persona.

### 3.5 · El estado que se puede calcular, se calcula
El estado de pago se deriva del saldo por moneda (Sin pagar / Pago parcial / Pagada); el
estado disponible/agotado de un producto se deriva del stock. Ninguno de los dos se
guarda como campo.

### 3.6 · Retrocompatibilidad al cambiar la forma de un documento
Los productos anteriores a la v0.4 tienen solo `descripcion`, sin `nombre`. Toda la
interfaz resuelve el nombre con **`nombreDe(p) = p.nombre || p.descripcion`**, y editar
un producto viejo lo migra al formato nuevo. Corolario doloroso: **no se usa `orderBy`
server-side por `nombre` ni por `descripcion`** — Firestore excluye del resultado los
documentos que no tienen el campo, así que ordenar por `nombre` **hace desaparecer todo
el inventario viejo, sin error**. Los listados de productos se ordenan client-side con
`nombreDe(p)`.

### 3.7 · Las fechas dentro de arrays van en milisegundos
`serverTimestamp()` **no funciona dentro de un array**. Los registros de pago y el
historial de entrega usan `Date.now()` en ms, compatibles con los helpers `tsAms` y
`fmtFecha`. Fuera de arrays, `serverTimestamp()` como siempre.

### 3.8 · Todo total lleva la moneda en la clave
No hay un solo lugar del sistema donde se sume plata sin agrupar por moneda: totales del
carrito, totales de la venta, saldo por cobrar, KPIs. Un total que mezcla UYU y USD miente
y no avisa.

### 3.9 · Toda imagen entra por `subirFoto`
Ninguna página arma su propia llamada a Cloudinary. `subirFoto(archivo, maxLado)`
comprime, sube y devuelve la URL — con `maxLado` 800 para productos y 2000 por defecto.
Se guarda siempre la copia propia en Cloudinary, nunca una URL ajena.

### 3.10 · Los errores muestran la causa, no el código HTTP
Un "Error 400" no se puede diagnosticar; "Upload preset not found" se resuelve en un
minuto. `subirFoto` **devuelve al toast el mensaje que manda Cloudinary**. Esta regla
existe porque resolvió, sola, el problema que había bloqueado la carga de fotos.

### 3.11 · Toda página interna llama `iniciarAyuda`
`iniciarAyuda(titulo, html)` inyecta el "?" junto al `<h1>` y abre el panel que explica
los estados y las acciones **de esa sección**. Estilos y modal se autoinyectan desde
`utils.js`: no se toca `design-system.css` para esto. En `panel.html` se llama **después**
de setear el saludo, porque el saludo reemplaza el contenido del `h1` y se lleva el "?"
con él.

### 3.12 · Lo clicable dentro de un `<summary>` frena el toggle
Un elemento interactivo (la foto de un producto en su tarjeta colapsada) necesita
`e.preventDefault()` **y** `e.stopPropagation()`. Sin los dos, tocar la foto abre o cierra
la tarjeta en vez de ampliar la imagen.

### 3.13 · El visor de fotos es uno solo
`mostrarFoto(urls, indice)`: overlay a pantalla completa, navegación ‹ › y contador
cuando hay varias, cierra con × o tocando el fondo. Lo usan inventario, el catálogo del
comprador y el detalle de artículo en ventas. Nada abre una pestaña nueva para mostrar
una imagen.

### 3.14 · Material Icons antes de `design-system.css`
Todo HTML incluye el `<link>` de Material Icons en el `<head>`, **antes** de
`design-system.css`. Falta un solo `<link>` y la página aparece con los nombres de los
íconos escritos en texto.

### 3.15 · Sintaxis validada antes de entregar
Antes de dar un archivo por entregado se valida que el JS parsea. Un error de sintaxis en
un módulo ES no rompe una función: **deja la página en blanco**, sin nada visible que
explique por qué.

### 3.20 · Una falla se reporta desde donde se vio
Desde la **tanda 27**. La hoja de cuenta tiene «Reportar una falla», así que está
en las ocho páginas sin que ninguna la declare. Escribe en `reportes/` de esta
base; un agente los convierte en pendientes del panel de Mauro. El circuito
completo está en `REPORTES.md`, y lo que importa de acá son dos reglas:

- **No se pide nada que el sistema ya sepa.** La página se captura sola, el
  nombre y el mail salen de la sesión. Cada campo que se pide es una razón más
  para abandonar el formulario.
- **Campos separados, nunca una caja de texto libre.** Además de que «qué
  esperabas» es lo que la gente se olvida de contar, lo que se escribe ahí lo va
  a leer un agente — y un texto libre no puede ser una instrucción. La forma del
  formulario es la que dice «esto es un síntoma», no «esto es lo que hay que
  hacer».

### 3.21 · Claude le escribe por WhatsApp a quien lo pidió, y a nadie más
Desde la **tanda 29**. La hoja de cuenta tiene «Mis avisos por WhatsApp»: cada uno
guarda su número y su clave de CallMeBot en `avisos_contacto/{uid}` y elige si la
ronda diaria le puede escribir. Es de la persona —la regla no deja que nadie más la
lea ni la escriba—, y el agente la trae de a una para mandar un aviso. Qué merece un
aviso y qué no: `protocolos/PROTOCOLO-AVISOS.md` del repo `datos`.

### 3.18 bis · La navegación va ABAJO, al alcance del pulgar
Desde la **tanda 26**. La barra de secciones vive pegada al borde inferior de la pantalla,
no arriba: en un teléfono la mano sostiene el aparato por abajo y el rincón superior
izquierdo es el punto más lejano del pulgar. Es el mismo diseño que ya usaban Casa Verde
(`.cv-barra`) y el panel de datos (`#nav`), y llega acá por el camino habitual — si un
sitio del ecosistema ya resolvió algo, se trae.

Dos cosas que **no** cambiaron, y conviene que sigan sin cambiar:

- **Se siguen viendo los ocho ítems**, envolviendo en dos filas (§ v1.1 del
  `design-system.css`). Un acceso que no se ve no existe; uno que no se alcanza, tampoco.
  Por eso la barra es de envolver y no de scrollear, y por eso no hay un botón "Más".
- **Arriba queda la marca y el avatar de la cuenta.** La hoja de cuenta no se movió (§ 3.19).

**Y ningún número escrito a mano para esquivarla.** Lo que la barra tapa se llama
`--rt-piso`, y lo escribe `medirBarra()` en `utils.js` **midiendo la barra**, no
estimándola: su alto depende de cuántos permisos tenga quien entró —un administrador ve
ocho ítems y un cobrador ve tres—, así que no es un número que se pueda poner en el CSS.
Todo lo que se pegue al borde inferior usa esa variable; hoy la usan el hueco del `body` y
el toast, que sin ella quedaba tapado. En ≥900px la barra se va arriba y `--rt-piso` pasa a
valer 0 solo: es la misma barra con otro `position`, no un segundo diseño. Es el
`--cv-piso` de Casa Verde, que ya cometió y corrigió este error.

### 3.19 · La salida vive en la hoja de cuenta, no en la navegación
El avatar de la topbar abre la hoja de cuenta: quién sos, **Cerrar sesión** y **Reparar la
app**. No se pone "Salir" como ítem de la barra de navegación: la barra scrollea horizontal
y en un teléfono entran cinco ítems, así que el último es un botón invisible — que es
exactamente lo que pasó hasta la tanda 12. Y `cerrarSesion` **limpia la caché local**
(`terminate` + `clearIndexedDbPersistence`): la caché de Firestore es una por navegador, y
sin limpiarla la próxima persona que entre en ese teléfono abre el panel con los datos de
la anterior. El `Promise.race` de 3 segundos existe para que un IndexedDB trancado no deje
a nadie encerrado adentro.

### 3.20 · Reparar la app no toca el servidor
`repararApp()` borra service workers, todas las cachés y las bases locales de Firebase.
Nada más. Existe porque dentro de una PWA instalada no hay consola ni forma cómoda de
borrar los datos del sitio, y el síntoma —una pantalla que sirve una mezcla vieja— no se
distingue de un bug. El texto de confirmación dice explícitamente que no se pierde ningún
dato: sin eso, nadie se anima a tocarlo.

### 3.17 · La PWA es del panel, no del sitio público
`manifest.webmanifest` y `sw.js` viven en `interno/` y los registran **solo** las páginas
de ahí, con ruta relativa: el alcance del service worker queda en `/interno/` y **nunca
toca el catálogo del comprador**. Es la decisión correcta por dos motivos: al comprador,
que entra una vez con una llave que vence, ofrecerle "instalar la app" no le sirve; y un
catálogo cacheado es un catálogo que muestra stock que ya no existe. Las páginas públicas
llevan favicon y `theme-color`, nada más.

### 3.18 · Los iconos salen de `icon.svg`
`interno/icons/icon.svg` es la fuente de verdad del dibujo; los siete archivos derivados
(`icon-512`, `icon-192`, `icon-maskable-512`, `apple-touch-icon`, `favicon-32`,
`favicon-16`, `favicon.webp`) se regeneran desde ahí. Tres detalles que no son opcionales:
el **maskable va a sangre**, sin esquinas redondeadas propias (las pone el sistema
operativo; si las trae el archivo, con máscara cuadrada quedan esquinas transparentes) y
con el dibujo dentro del círculo seguro del 80%; los **favicon de 16 y 32 usan una
variante simplificada**, sin el hueco de la boca de la llave, que a ese tamaño se empasta;
y los colores son los del design-system, no unos propios.

### 3.16 · Los archivos llevan versión visible
Cada archivo tiene su número de versión, y el inventario de §6 dice cuál es. Así se puede
verificar desde el teléfono si lo que está subido es lo que el registro dice que está
subido. **Hoy se cumple a medias:** solo `utils.js` y `design-system.css` llevan la
versión escrita adentro; en las páginas HTML la versión vive únicamente en el inventario,
que es justo donde menos sirve para verificar (§12.8).

---

## 4. MODELO DE DATOS

```
usuarios/{uid}       → { nombre, email, rol:'admin', activo, creadoEn }
config/publico       → { nombreContacto, telefonoWhatsapp, mensajeBienvenida,
                         mensajeVencido, mensajeSinLlave, mensajePrecargado,
                         actualizadoEn, actualizadoPor }
categorias/{id}      → { nombre, activa, creadaEn }
metodosPago/{id}     → { nombre, activa, creadoEn, creadoPor }
lucesRegistro/{id}   → { uid, nombre, luz, label, encendida, cuando }
                       Quién encendió o apagó una luz del depósito y cuándo.
                       Se agrega y no se edita: un movimiento es evidencia.
                       `uid` tiene que ser el de quien escribe — lo exige la
                       regla, para que nadie anote a nombre de otro.
                       // solo los métodos custom. "Efectivo" y "Transferencia" son
                       // base hardcodeada en ventas.html
productos/{id}       → { nombre, descripcion, categoriaId, cantidad, ubicacion,
                         moneda:'UYU'|'USD', precioSugerido, precioLote|null,
                         fotos:[urls], estado:'disponible'|'agotado',
                         creadoEn, actualizadoEn }
llaves/{codigo}      → { nombre, telefono, categorias:[ids] (vacío = todas),
                         creadaEn, venceEn (Timestamp), revocada, creadaPor }
pedidos/ped-{codigo} → { llaveCodigo, nombre, telefono,
                         items:[{ productoId, descripcion (= nombre del producto),
                                  moneda, precioUnit, cantidad, esLote, precioLote,
                                  propuestaLote, subtotal, precioFinal (admin) }],
                         estado:'abierto'|'enviado'|'validado'|'descartado',
                         gestionadoPor, actualizadoEn }
compradores/{id}     → { nombre, telefono, nota, origen:'venta-directa', creadoPor, creadoEn }
                       (v1.1) quien compró sin llave; lo da de alta la venta directa
ventas/venta-ped-{codigo} · ventas/venta-dir-{id} (venta directa: + origen:'directa', compradorId)
                     → { fecha, llaveCodigo, comprador:{nombre,telefono},
                         vendedorUid, vendedorNombre,
                         items:[{ productoId, descripcion, cantidad, esLote,
                                  moneda, precioFinal }],
                         totales:{ UYU, USD },
                         pago:{ registros:[{ fecha(ms), monto, moneda, metodo,
                                nota, registradoPor, registradoNombre }] },
                         entrega:{ estado:'pendiente'|'preparada'|'entregada',
                                   historial:[{ estado, fecha(ms), por, porNombre }] } }
```

### Notas de cada colección

**`usuarios/{uid}`** — el id del documento **es el `uid` de Auth**. Para sumar una
persona: crearla en Auth desde la consola de Firebase, copiar su UID y darle de alta la
ficha desde **"Agregar usuario"** en `configuracion.html` (email + nombre + UID; queda con
`rol: 'admin'` y `activo: true`). Las contraseñas no se comparten nunca: la persona entra
por **"Recuperar contraseña"** en `login.html`, que manda el mail de Firebase. Desde
`configuracion.html` se edita el nombre y se activa/desactiva, y **nadie puede
desactivarse a sí mismo** — desde la v0.4 eso lo impide la regla, no la pantalla.
`utils.js` tenía el mapa **`ADMINS_INICIALES`** (ya no está) con la autoprovisión del primer
login, que **la v0.4 dejó sin efecto a propósito** (§5.7). El campo `rol` se escribe
siempre como `'admin'` y hasta la v0.4 nadie lo leía; ahora lo lee la regla.

- Florencia y Mauro (los mails y los `uid` salieron de acá el 20-dic-2026 por el protocolo de privacidad de `datos`: de quién es cada cuenta está en `fichas/` del panel, y el `uid` se ve en la consola de Firebase → Authentication).

Florencia es la gestora principal de la base y del control de ventas.

**`productos/{id}`** — `nombre` es corto y es lo que se ve en todo el sistema;
`descripcion` es el detalle libre y es opcional. `precioLote` es el precio especial por
el stock completo, y es opcional: sin él, el botón "Lote completo" no ofrece precio de
lote pero sí permite proponer uno. `ubicacion` es dónde está en el depósito, y su único
lector real es el detalle de artículo de ventas, para armar el paquete.

**`llaves/{codigo}`** — código de 8 caracteres sin ambiguos. `categorias` vacío significa
**todas**. `venceEn` es un `Timestamp` de Firestore, no ms: la regla de Firestore lo
compara contra `request.time` (§5).

**`pedidos/ped-{codigo}`** — **un pedido por llave.** Si el pedido se validó o se
descartó y el comprador quiere volver a comprar, **se genera una llave nueva**: no es una
limitación técnica, es la decisión que mantiene un pedido por acuerdo.

**`ventas/venta-ped-{codigo}`** — snapshot. `items` y `totales` no se editan nunca. Los
únicos campos que cambian después son `pago` y `entrega`.

---

## 5. SEGURIDAD

### 5.1 · El criterio
Tres círculos, de afuera hacia adentro:

1. **Lectura pública sin sesión:** el catálogo (`productos`, `categorias`), los textos de
   `config/publico` y el `get` puntual de una llave por su código. **Decisión de la
   v0.3:** el catálogo es de lectura pública y el filtrado por categorías de la llave se
   hace en la interfaz. Los datos no son sensibles —son restos de mercadería sin
   documentación— y la alternativa (filtrar server-side por llave) multiplicaba la
   complejidad de las reglas sin proteger nada que importe.
2. **Escritura con llave vigente, validada en el servidor:** solo `pedidos`, y solo
   mientras el pedido esté `abierto` o `enviado`. Un comprador **no puede escribir sobre
   un pedido ya validado**: eso lo garantiza la regla, no la interfaz.
3. **Todo lo demás, solo usuarios activos.** `usuarios`, `ventas`, `metodosPago`,
   `lucesRegistro`, `llaves` (listar), borrados. **Autenticado no alcanza**: la regla
   exige que exista la ficha en `usuarios/{uid}` y que `activo == true` (§5.6).

**Y hay un cuarto círculo, desde la tanda 25, que no vive en Firestore.** Las luces del
depósito no son un documento: la orden va a la nube de Tuya por `api/tuya.mjs`. Esa
función verifica el token de Firebase de quien pide y después lee `usuarios/{uid}`
**con ese mismo token**, o sea pasando por estas mismas reglas. El criterio no se
duplicó: se reusó. Lo que la regla `lucesRegistro` protege es el registro de quién
encendió, no el interruptor. Ver `LUCES.md`.

**Nunca se puede listar `llaves` sin sesión.** El `get` por código está abierto porque el
código *es* la credencial; poder listarlas sería entregar todas las credenciales.

### 5.2 · Las reglas se editan completas, nunca por fragmentos
Reemplazar el archivo por unos pocos bloques **deniega todo lo demás**. Se pega siempre
el archivo entero.

### 5.3 · Una colección nueva entra con su regla, en la misma tanda
**Desde la v0.4 no hay catch-all: rige el default deny.** Una colección sin bloque propio
queda inaccesible desde el cliente y falla a la vista, en la primera prueba. Antes era peor:
el catch-all la dejaba abierta a cualquiera con sesión y el problema aparecía mucho después.
El bloque se escribe en la misma entrega que el código que usa la colección.

### 5.4 · Reglas vigentes (v0.6) — pegar completas en la consola

> **Corrección del 2026-09-07.** Esta sección declaraba la **v0.4** como vigente cuando en
> la consola estaban publicadas las **v0.6** (fechadas 7-ago-2026). Dos versiones enteras
> —la v0.5 y la v0.6— nunca llegaron a este documento. Es el mismo error del §11.1 pero al
> revés: aquella vez la consola estaba *atrás* de lo que el documento decía; esta vez estaba
> *adelante*. La lección no cambia: **el documento no es autoridad sobre las reglas, la
> consola lo es**, y la única forma de saber cuál de las dos está vieja es mirar.

El archivo completo vive en `firestore.rules`, **en la raíz del repositorio**, y es la copia
de lo que hay que pegar en la consola. Hasta el 2026-09-07 ese archivo se declaraba acá pero
**no existía**: se creó copiando el texto real de la consola, no reconstruyéndolo desde esta
descripción.

**Lo que trae la v0.6 sobre la v0.5:**

0. **Entra `documentos` (libretas de propiedad) con su bloque propio.** No es de lectura
   pública, a diferencia del catálogo: tiene el nombre del titular —una persona ajena al
   negocio— y los números de motor y chasis, que publicados sirven para clonar la identidad
   de un vehículo. Solo con permiso `documentos`. **No se borran desde el cliente:** un
   documento cargado es evidencia.

**Lo que trajo la v0.5 sobre la v0.4:**

1. **Los permisos se aplican en el servidor.** El catálogo vive en `utils.js` (`PERMISOS`) y
   las reglas lo hacen valer: `inventario`, `cobros`, `entregas`, `llaves`, `validar`. Sin
   esto, esconder botones es decoración.
2. **El precio es de quien tasa.** Quien tiene `inventario` crea y edita artículos pero no
   toca `precioSugerido`, `precioLote` ni `moneda`. Crea con el precio en `null`; quien
   tiene `validar` lo tasa después desde la bandeja de pendientes.
3. **La venta es inmutable de verdad.** Que `items` y `totales` no se tocaran lo cuidaba la
   interfaz; ahora una actualización de venta solo puede afectar `pago` y `entrega`, y cada
   uno pide su permiso — el que cobra no mueve entregas ni al revés.
4. **El rol `admin` pasa por encima de todos los permisos**, y es el único que toca
   usuarios, textos públicos y borrados.

**Lo que trajo la v0.4 sobre la v0.3** (se conserva porque explica por qué el archivo es
como es, §7.5):

1. **Se eliminó el catch-all `match /{col}/{docId}`.** Rige el default deny (§5.3).
   Consecuencia inmediata: `metodosPago` necesitó su bloque propio, porque vivía del
   catch-all sin que nadie lo hubiera notado.
2. **`usuarios` dejó de ser escribible por cualquier autenticado.** Era el agujero grande:
   con el rol viviendo en ese documento, cualquiera con sesión podía editarse el suyo y
   ponerse `rol: 'admin'`. Ahora escribir usuarios es solo de admin, y **nadie puede
   desactivarse a sí mismo ni cambiarse el rol** — eso pasó de ser un cuidado de la
   interfaz a ser una regla.
3. **Toda escritura de administración exige usuario activo**, no solo autenticado.

### 5.6 · Autenticado no es lo mismo que habilitado
La v0.3 autorizaba con `request.auth != null` y nada más. Eso significaba que desactivar a
alguien le cortaba el panel pero **no los datos**: con su credencial viva podía leer y
escribir Firestore por fuera de la interfaz. Las funciones `activo()` y `esAdmin()` leen la
ficha de `usuarios/{uid}` y exigen `activo == true`. Cada `get()` en una regla cuesta una
lectura facturada y hay un tope de 10 accesos por evaluación: a este volumen es
irrelevante, y el día que exista una función de servidor conviene mover el rol a **custom
claims**, que viajan en el token y no cuestan lecturas (a cambio de tardar hasta una hora
en propagarse).

### 5.7 · La autoprovisión de administradores ya no funciona, y está bien
Hasta la v1.5, `verificarAuth` creaba el documento de usuario en el primer login si el
`uid` estaba en `ADMINS_INICIALES`. **Esa escritura la deniega la regla**, y tiene que ser
así: si el cliente pudiera crear su propia ficha, el agujero del punto 2 volvería por la
ventana. Los dos administradores actuales ya tienen su documento, así que no se rompe nada
hoy — pero el camino para sumar una persona es el que ya existe en `configuracion.html`:
crearla en Auth desde la consola y darle de alta la ficha con su UID desde el panel. **La
v1.6 retiró el bloque** y lo reemplazó por un cartel que explica la situación y muestra el
UID para copiarlo.

### 5.5 · Cuando lleguen las integraciones, salen del catch-all
Hoy `config/` tiene un solo documento, `publico`, con su bloque propio. **El día que
exista un `config/integraciones` con claves de terceros, se le escribe su regla y se lo
excluye del catch-all** — el catch-all lo dejaría legible para cualquier usuario
autenticado. Lección directa de Casa Verde.

---

## 6. INVENTARIO DE ARCHIVOS

Se actualiza en **toda** tanda que cree, borre o cambie un archivo. Un inventario
desactualizado es peor que no tenerlo: da por existente lo que no está.

> **Y esta regla se rompió, revisado el 2026-09-07.** Este inventario declaraba
> `firestore.rules` 0.4 (el archivo no existía y lo publicado era 0.6), `utils.js` 1.6
> (era 1.11) y `design-system.css` 1.0 (era 1.1), y **no listaba `documentos.html` ni
> `prompt-libretas.md`**, dos archivos que sí estaban. Las filas verificables se
> corrigieron leyendo los archivos. Las páginas de `interno/` no llevan sello en su
> cabecera —solo `utils.js` y `design-system.css` lo tienen—, así que para el resto **no
> hay contra qué verificar**: ese es el pendiente §12 de sellos visibles, y es la razón por
> la que este inventario se puede desincronizar sin que nada avise.

| Archivo | v | Qué es |
|---|---|---|
| `index.html` | 1.0 | Puerta pública: valida la llave (por link o a mano) y avisa por WhatsApp si no sirve |
| `firestore.rules` | **1.2** | Copia de las reglas de la consola: default deny sin catch-all, `usuarios` cerrado, `activo` exigido, permisos aplicados en el servidor, venta inmutable, bloque de `documentos`, —desde la tanda 25— `lucesRegistro`, el agente (v0.8), `reportes` (v0.9), —desde la tanda 29— `avisos_contacto` y —desde la tanda 33— `compradores` y el comprador corregible de una venta directa. **Creado el 2026-09-07** copiando el texto real de la consola |
| `LUCES.md` | 1.0 | El puente a Tuya: por qué hay un servidor en un proyecto estático, quién puede encender, la puesta en marcha en cuatro pasos y qué mirar cuando no anda |
| `.env.example` | 1.1 | Los **nombres** de las cinco variables de entorno del puente, que se cargan en el Netlify de Casa Verde. Nunca valores |
| `netlify/functions/luces-remate.mjs` | 1.0 | El puente servido por Netlify (tanda 31): traduce `event` al `req`/`res` de `api/tuya.mjs` y la respuesta de vuelta. Sin lógica. **Viaja en el zip de Casa Verde** con `api/tuya.mjs` y `api/_sesion.mjs`, con las mismas rutas. `vercel.json` se retiró en la misma tanda |
| `api/_sesion.mjs` | 1.0 | La sesión de las funciones (tanda 30): verificar la firma RS256 del token, leer `usuarios/{uid}` con ese token, CORS con lista blanca. Salió de `tuya.mjs`. Viaja en el zip de Netlify |
| `interno/identificar.js` | 1.3 | La foto del inventario (tanda 30): arma el pedido a `claude-proxy` de Casa Verde con la búsqueda de Google, y lee lo que vuelve con desconfianza. **No importa nada**, así lo corre el banco. `utils.js` lo carga diferido |
| `pruebas/identificar.mjs` | 1.2 | Banco de la foto: 13 casos, sin npm ni red. Prueba sobre todo lo que NO hace |
| `api/tuya.mjs` | 1.1 | La única función de servidor. Verifica la firma RS256 del token de Firebase, lee `usuarios/{uid}` **con ese mismo token** (sin credencial de servidor), y recién ahí firma contra Tuya. Lista blanca de luces y de orígenes, freno por aparato |
| `pruebas/luces.mjs` | 1.1 | Banco de pruebas del puente: 28 casos (4 por el adaptador de Netlify) con la nube de Tuya, Firestore y las claves de Google simuladas. Firma tokens de verdad con un par de claves propio, así que la verificación que prueba es la real. `node pruebas/luces.mjs`, sin npm |
| `comprador.html` | 2.3 | Catálogo (nombre + descripción, fotos ampliables), guía "¿Cómo comprar?", carrito, lote, propuesta, envío |
| `interno/utils.js` | **1.22** | Núcleo: Firebase (SDK diferido), auth (sin autoprovisión), **hoja de cuenta / salida limpia / reparar app / reportar / mis avisos por WhatsApp**, nav, `validarLlave`, `subirFoto`, ayuda, visor `mostrarFoto`, `escapar`, teléfonos, **`PUENTE_LUCES` + `lucesEstado()` / `lucesMandar()`**, **`identificarFoto()`**, helpers |
| `interno/design-system.css` | **1.1** | Estilos mobile-first |
| `interno/documentos.html` | — | Libretas de propiedad: alta, listado y consulta. Exige el permiso `documentos`. **Faltaba en este inventario** hasta el 2026-09-07 |
| `interno/diagnostico.html` | **2.2** | Prueba las conexiones reales del panel y **que las reglas estén publicadas**. Sin ítem en la barra y **sin depender del núcleo**: se abre escribiendo la dirección y carga aunque `utils.js` esté roto |
| `interno/prompt-libretas.md` | — | Prompt de extracción de datos de una libreta a JSON. **Faltaba en este inventario** hasta el 2026-09-07 |
| `interno/login.html` | 1.0 | Login admin |
| `interno/index.html` | 1.0 | Router/portero del panel |
| `interno/panel.html` | 1.1 | Dashboard con KPIs, tarjeta "El circuito completo", ayuda con la visión general |
| `interno/inventario.html` | 1.5 | Form desplegable, nombre + descripción, tarjetas colapsadas con Editar / Historial / Eliminar, borrado de categorías vacías, ayuda |
| `interno/llaves.html` | 1.2 | Crear y compartir llaves + historial de compras por comprador + ayuda |
| `interno/pedidos.html` | 1.2 | Revisar / editar / validar / descartar; al validar inicializa `pago` y `entrega` sin pisar lo existente; ayuda |
| `interno/ventas.html` | 2.3 | Post-venta completo: pagos parciales, `metodosPago`, entrega con historial, detalle de artículo, filtros, KPI Por cobrar, ayuda, y —desde la tanda 33— **＋ Venta directa** |
| `interno/venta-directa.js` | 1.0 | Arma una venta directa (comprador, artículos nuevos o descontados, venta y cobro) sin tocar Firebase; lo escribe `ventas.html` en un lote. Banco: `pruebas/venta-directa.mjs` |
| `interno/luces.html` | 1.0 | Las luces del depósito: estado real de cada una, encender y apagar, y los últimos veinte movimientos con quién y cuándo. Exige el permiso `luces` |
| `interno/configuracion.html` | 1.2 | Contacto y textos públicos + gestión de usuarios + ayuda |
| `interno/manifest.webmanifest` | 1.0 | PWA del panel: nombre, `start_url` `index.html`, `display: standalone`, colores `#f4f4f2` / `#b45309`, tres iconos (192, 512, maskable 512) |
| `interno/sw.js` | 1.1 | Service worker: `skipWaiting`, limpieza de cachés viejos, y **network-first** con caída al caché solo para GET del mismo origen (Firebase y CDN siempre van a la red) |
| `interno/icons/icon.svg` | 2.0 | Fuente de verdad del icono |
| `interno/icons/*.png` `.webp` | 2.0 | `icon-512`, `icon-192`, `icon-maskable-512`, `apple-touch-icon` (180), `favicon-32`, `favicon-16`, `favicon.webp` (16) |
| `interno/REMATETALLER-DOCUMENTACION.md` | — | Este archivo |

Las nueve páginas de `interno/` incluyen, además del `<link>` de Material Icons: el
`<link rel="manifest">`, el `<meta name="theme-color" content="#b45309">`, los tres links
de icono y el registro del service worker al final del `<body>`.

**Ningún archivo del repositorio queda sin que alguien lo referencie.** Un archivo
huérfano "por si acaso" es el que después alguien abre creyendo que está en uso.

---

## 7. INTERFAZ

### 7.1 · El teléfono manda
Se diseña para una pantalla de teléfono y se prueba ahí. No se diseña pensando primero en
el escritorio: el escritorio es el caso raro de este sistema.

### 7.2 · Colapsado por defecto
El inventario puede tener cientos de productos. Las tarjetas nacen **colapsadas** y los
formularios largos viven detrás de un botón ("Agregar nuevo producto"). Se abre lo que se
va a usar; el resto no ocupa pantalla.

### 7.3 · Los totales van en barra fija
El total del carrito —separado por moneda— vive fijo abajo mientras el comprador recorre
el catálogo. Es el dato que decide la compra: no puede quedar arriba, fuera de vista.

### 7.4 · Cada pantalla explica sus propios estados
El "?" de cada página interna explica **los estados y las acciones de esa sección**, no el
sistema entero. El sistema entero se explica una vez, en el "?" del panel. El objetivo
declarado de la ayuda es evitar errores de registro cuando dos personas se reparten el
trabajo.

### 7.5 · Los pasos se limitan a lo posible
El stepper de cantidad no pasa del stock. El catálogo del comprador solo muestra stock
> 0. Un botón que permite pedir lo que no hay obliga a un rechazo después.

### 7.6 · La marca es una sola
Un martillo de rematador cuyo mango es una llave mecánica, en `#fef3e2` sobre `#b45309`:
el remate y el taller en un solo dibujo. En la topbar de las páginas internas la marca se
resuelve con el ícono `gavel` de Material Icons, que ya viene cargado; el dibujo propio
(§3.18) es para el favicon y el icono de la app instalada.

### 7.7 · Nada de estilos inyectados desde una página
El CSS vive en `design-system.css`. La única excepción son los estilos que **`utils.js`**
autoinyecta para sus componentes globales (ayuda y visor de fotos), porque son parte del
núcleo y no de una página.

---

## 8. FLUJO DE TRABAJO (tandas)

1. Una **tanda** = uno o más archivos completos + la actualización de este documento
   (inventario + registro del Libro 2). **No se mezclan asuntos entre tandas**: las
   tandas agrupadas existen para poder probar una cosa a la vez.
2. **Siempre archivos completos** (§3.1).
3. Al entregar se dice: qué archivo es nuevo, cuál reemplaza, y **qué acción manual**
   queda pendiente (republicar reglas, crear un índice, cargar un dato en la consola).
4. **La documentación se sube en la misma tanda que el código que describe.** Un
   documento actualizado una tanda después es un documento que estuvo mintiendo una
   tanda.
5. **No se registra como entregado nada que no se haya entregado en la misma tanda.** Y
   al leer un registro viejo: **lo que dice "listo" no está probado que lo esté**. En este
   proyecto ya pasó dos veces —las reglas v0.3 "publicadas" y el preset de Cloudinary—:
   un registro es la intención de quien lo escribió, la verificación es abrir la consola.
6. **Cuando cambia un flujo se revisan todas las pantallas y textos que lo mencionan.**
   La línea *"Dónde se muestra"* de cada flujo en §10 es esa lista, y ahora incluye los
   textos de la ayuda contextual: **cambiar un estado sin cambiar su "?" deja una
   explicación falsa dentro del propio sistema.**
7. Antes de entregar: sintaxis validada (§3.15).
8. **Cómo se retira una función:** primero se saca de la interfaz y se verifica que nada
   la llame; después se borra el código; recién al final, si tenía datos propios, se
   borran los datos y se cierra su regla. Nunca al revés.

---

## 9. TRAMPAS CONOCIDAS Y LO QUE NO SE HACE

### 9.1 · Trampas conocidas

- **Las reglas publicadas no son las reglas escritas.** El síntoma es cruel: el panel
  funciona perfecto (está autenticado) y el comprador no ve nada. Antes de buscar el bug
  en el código del comprador, **abrir la consola de Firestore y leer lo que dice ahí**.
- **`orderBy` por un campo que no todos los documentos tienen los excluye del
  resultado**, sin error. Ordenar el inventario por `nombre` esconde todos los productos
  anteriores a la v0.4 (§3.6).
- **`serverTimestamp()` dentro de un array no guarda nada útil.** Las fechas de registros
  de pago e historial de entrega van en ms (§3.7).
- **Un código HTTP de un servicio de terceros no es un diagnóstico.** El "400" de
  Cloudinary tapó durante toda una tanda un preset que no existía (§3.10).
- **El `<summary>` se come el toque de lo que tiene adentro** (§3.12).
- **`iniciarAyuda` antes de escribir el saludo del panel:** el "?" desaparece porque el
  saludo reemplaza el contenido del `h1` (§3.11).
- **`orderBy` sin índice:** `pedidos.html` ordena por `actualizadoEn`. Si aparece el error
  en la consola del navegador, Firestore da el link para crear el índice con un toque
  (§11.4).
- **Un pedido descartado no se puede reabrir.** Hoy la única salida es generar una llave
  nueva. Es una decisión, no un olvido — pero si retomar negociaciones se vuelve
  frecuente, ver §12.6.
- **Validar dos veces está previsto, borrar no.** La validación es idempotente y preserva
  pago y entrega, pero **descuenta el stock**: revalidar un pedido cuyos ítems se editaron
  entre medio no reconcilia el stock ya descontado. Si hay que corregir cantidades después
  de validar, se corrige el stock a mano en inventario.
- **Autenticado no es habilitado** (§5.6), y **el documento que guarda el permiso hay que
  protegerlo antes que nada**: si el rol vive en `usuarios/{uid}` y ese documento es
  escribible por su dueño, el esquema de roles no existe.
- **Al sacar el catch-all aparecen las colecciones que vivían de él.** `metodosPago` era
  una: nunca tuvo bloque propio. La prueba de que las reglas nuevas están bien no es que el
  panel abra, es que **cada colección se siga usando**.
- **Un `catch` que se traga un error de permisos es un error invisible.** Si algo "no
  carga" y la consola está limpia, sospechar de un `catch` silencioso antes que de la
  lógica.

### 9.2 · Lo que no se hace

- No se guarda un derivado (estado de pago, estado de stock).
- No se suman monedas distintas en un mismo total.
- No se toca `items` ni `totales` de una venta ya validada.
- No se escribe encima del pago o la entrega que registró otra persona.
- No se ordena server-side por un campo que puede faltar.
- No se pone `serverTimestamp()` dentro de un array.
- No se llama a Cloudinary ni se arma un `<input type="file">` fuera de `utils.js`.
- No se guarda la URL de una imagen ajena: siempre la copia propia.
- No se edita `firestore.rules` por fragmentos: siempre completo.
- No se agrega una colección sin su regla en la misma tanda.
- No se deja un documento de `config/` con claves de terceros bajo el catch-all.
- No se comparten contraseñas, ni entran al repositorio, ni a este documento.
- No se entregan diffs: archivos completos.
- No se inyectan estilos desde una página (salvo los globales del núcleo).
- No se muestra en el catálogo del comprador un producto sin stock.
- No se deja una página interna sin su `iniciarAyuda`.
- No se cambia un estado sin actualizar el texto de la ayuda que lo explica.
- No se deja en el repositorio un archivo que nadie referencia.
- No conviven dos versiones de este documento en el repositorio.
- No se implementa una decisión estructural sin cerrarla antes con el administrador.
- No se declara entregado lo que no se entregó, ni se da por hecho lo que un registro
  viejo dice que está hecho.

---

## 10. FLUJOS

Un flujo cuenta **cómo se comporta el sistema de punta a punta**. No es el dato en reposo
(§4), ni la historia de cómo llegamos (Libro 2), ni cómo se usa una pantalla (la ayuda
contextual de cada página). Es la capa que explica el circuito.

**Cada flujo contesta las mismas seis preguntas.** La que más sirve es la última que uno
escribiría: *qué NO hace*.

> **Qué lo dispara** — el hecho concreto, nunca "una fecha"
> **Qué crea** — documentos, con sus IDs
> **Quién lo ve** — alcance y permisos
> **Cómo termina** — la condición de cierre
> **Qué NO hace** — los límites, para cortar suposiciones
> **Dónde se muestra** — las pantallas y los textos de ayuda a revisar cuando cambie

| | Flujo | Empieza en |
|---|---|---|
| **F1** | Del depósito al catálogo | un administrador carga un producto |
| **F2** | La llave: dar acceso a un comprador | un administrador crea la llave y la manda |
| **F3** | El carrito y el pedido | el comprador entra con su llave |
| **F4** | La validación: de pedido a venta | un administrador toca "Valida venta" |
| **F5** | El post-venta: cobro y entrega | existe una venta |
| **F6** | Las fotos: de la cámara al visor | alguien toca "Cámara" o "Galería" |

---

### F1 · Del depósito al catálogo

**Qué lo dispara** — Un administrador, en `inventario.html`. No hay importación masiva:
el depósito se carga a mano, producto por producto, desde el teléfono.

**Qué crea** — `categorias/{id}` y `productos/{id}`. El producto lleva **nombre** (corto,
es lo que se ve en todo el sistema) + **descripción** (opcional, detalle libre),
categoría, cantidad, ubicación en el depósito, moneda, precio unitario, **precio especial
de lote completo** (opcional) y fotos.

**Quién lo ve** — Los dos administradores para escribir. El catálogo es de **lectura
pública** (§5.1); el comprador ve solo las categorías de su llave y solo lo que tiene
stock.

**Cómo termina** — No termina: el inventario es un estado, no un proceso. El estado
`disponible`/`agotado` **se deriva del stock**, no se toca a mano.

**Qué NO hace**
- **No permite borrar una categoría que tenga productos** — se chequea con
  `getCountFromServer` antes de habilitar el borrado.
- **No exige descripción.** Un producto puede ser solo un nombre.
- **No ordena por nombre en el servidor** (§3.6).
- **No reconcilia el stock que descontó una venta.** Si hay que corregirlo, se corrige acá
  a mano.

**Dónde se muestra** — `inventario.html` (lista y formulario) · su "?" · el catálogo de
`comprador.html` · el **Historial** del producto (quién lo compró, leído desde `ventas`).

---

### F2 · La llave: dar acceso a un comprador

**Qué lo dispara** — Un administrador crea la llave en `llaves.html`: nombre + teléfono,
categorías habilitadas (**vacío = todas**) y duración 3 / 7 / 14 / 30 días (default 7).

**Qué crea** — `llaves/{codigo}`, con un código de 8 caracteres sin caracteres ambiguos.
Se comparte por **WhatsApp con mensaje precargado + link** (`URL/?llave=CODIGO`); el
comprador también puede escribir el código a mano en la puerta pública.

**Quién lo ve** — El comprador, con el código. Los administradores, en la lista. **Nadie
sin sesión puede listar las llaves** (§5.1): el código es la credencial.

**Cómo termina** — Se vence (`venceEn`) o se revoca. En los dos casos el comprador ve el
aviso correspondiente con el botón de WhatsApp, y **la regla de Firestore le bloquea la
escritura**, no solo la interfaz.

**Qué NO hace**
- **No registra al comprador.** No hay cuenta, no hay contraseña, no hay recuperación:
  hay una llave.
- **No permite dos pedidos.** Una llave, un pedido (§4). Para volver a comprar, llave
  nueva.
- **No se extiende.** No hay "renovar": se crea otra.

**Dónde se muestra** — `llaves.html` (tarjeta de cada comprador, con su historial de
compras) · su "?" · `index.html` público · los tres textos de `config/publico` (Libro 3).

---

### F3 · El carrito y el pedido

**Qué lo dispara** — El comprador abre el link o mete el código. `index.html` valida la
llave y lo deja pasar a `comprador.html`.

**Qué crea** — `pedidos/ped-<codigo>`, con **autoguardado**: el pedido existe desde el
primer artículo agregado, en estado `abierto`. Cada ítem guarda el **nombre del producto en
`descripcion`** — para que la venta siga siendo legible aunque el producto cambie o se
borre después. Por artículo, el comprador elige **cantidad** (stepper limitado al stock) **o
el lote completo**, y si es lote puede **proponer un precio**.

**Quién lo ve** — El comprador (`get` público del pedido) y los administradores.

**Cómo termina** — El comprador toca **Enviar pedido** → estado `enviado`. **Puede seguir
editando hasta que se valide.** Si entra después de validado, ve la pantalla de compra
confirmada.

**Qué NO hace**
- **No mezcla monedas:** los totales van separados, UYU y USD, en la barra fija.
- **No hay oferta global sobre el pedido.** La propuesta de precio es **por lote de cada
  producto** (§12.3).
- **No convierte monedas.** El comprador ve dos totales, no uno.
- **No descuenta stock.** Nada del stock se mueve hasta F4.
- **No permite escribir sobre un pedido validado o descartado**, ni con llave vigente: lo
  frena la regla.

**Dónde se muestra** — `comprador.html` (catálogo, carrito, barra de totales) · la guía
desplegable **"¿Cómo comprar?"** · `pedidos.html` · su "?".

---

### F4 · La validación: de pedido a venta

**Qué lo dispara** — Un administrador, en `pedidos.html`, sobre un pedido `enviado`
(estado por defecto del listado). Antes puede **editar cantidades y el precio final de
cada renglón**, quitar ítems y guardar. Las propuestas de lote se destacan con badge para
que no pasen de largo.

**Qué crea** — `ventas/venta-ped-<codigo>` (§4), inicializando `pago.registros` vacío y
`entrega.estado = 'pendiente'`. Además: **descuenta el stock** de cada producto —el lote
completo lo deja en 0— y cierra el pedido como `validado`.

**Quién lo ve** — Solo administradores. Ni el pedido ni la venta se validan desde afuera.

**Cómo termina** — Con la venta creada. La alternativa es **descartar** el pedido, que lo
cierra sin crear venta y sin tocar el stock.

**Qué NO hace**
- **No duplica.** El ID es determinístico: revalidar sobrescribe la misma venta y
  **preserva `pago` y `entrega`**.
- **No reconcilia el stock si se revalida** (§9.1).
- **No avisa a nadie.** Hoy no hay notificaciones: el administrador se entera abriendo el
  panel (§12.1).
- **No permite reabrir un pedido descartado** (§12.6).

**Dónde se muestra** — `pedidos.html` · su "?" · `panel.html` (KPIs) · la tarjeta "El
circuito completo".

---

### F5 · El post-venta: cobro y entrega

**Qué lo dispara** — Que exista la venta. Los dos caminos —cobrar y entregar— son
**independientes**: esa separación es la razón de ser de este flujo, porque uno cobra y
otro entrega.

**Qué crea** — Dentro de la venta, y nada más que ahí:
- **`pago.registros[]`** — un registro por cobro: monto, moneda, **método** (Efectivo y
  Transferencia son base; los demás salen de `metodosPago` y se pueden agregar en el
  momento), nota libre, **quién** lo registró y **cuándo** (ms, §3.7).
- **`entrega`** — estado `pendiente → preparada → entregada`, con **historial de quién
  cambió cada estado y cuándo**.

**Quién lo ve** — Administradores. `ventas.html` ordena de más reciente a más antiguo y
tiene buscador, **filtros por estado de pago y de entrega** y KPIs: cantidad, total UYU,
total USD y **Por cobrar** por moneda.

**Cómo termina** — Pago: cuando el saldo de **cada** moneda llega a cero, el estado
derivado pasa a *Pagada* (§3.5) — nadie lo marca. Entrega: en `entregada`.

**Qué NO hace**
- **No guarda el estado de pago.** Se deriva, siempre, de los registros contra los
  totales, por moneda.
- **No compensa monedas:** una venta puede estar pagada en UYU y con saldo en USD, y se
  muestra así.
- **No edita ni borra un registro de pago.** Un cobro mal cargado se corrige con otro
  registro que lo explique en la nota.
- **No devuelve stock** al retroceder una entrega.
- **No manda comprobantes ni avisos** al comprador.

**Dónde se muestra** — `ventas.html` (pago, entrega, detalle de artículo con fotos,
descripción y **ubicación en el depósito** para armar el paquete) · su "?" ·
`panel.html` (KPI Por cobrar) · el historial de compras en `llaves.html`.

---

### F6 · Las fotos: de la cámara al visor

**Qué lo dispara** — En `inventario.html`, los dos botones separados: **Cámara**
(`capture="environment"`, abre la cámara directo) y **Galería**.

**Qué crea** — Un archivo en Cloudinary (`remate/productos`, preset unsigned
`preset-remate`) y su URL dentro de `productos.fotos[]`. `subirFoto` comprime a JPEG 0.85
y **máx 800px** para productos (2000 por defecto en otros usos).

**Quién lo ve** — Cualquiera: las URLs de Cloudinary son públicas. El catálogo del
comprador y el detalle de artículo de ventas las muestran.

**Cómo termina** — Con la URL guardada. Al tocar cualquier foto —en el formulario, en la
tarjeta del inventario, en el catálogo o en el detalle de la venta— se abre
**`mostrarFoto`**, el visor a pantalla completa con navegación entre todas las fotos del
producto (§3.13).

**Qué NO hace**
- **No sube sin comprimir**, ni a tamaño de escritorio: son fotos de depósito hechas con
  el teléfono.
- **No borra de Cloudinary.** Quitar una foto de un producto la saca del array; el archivo
  queda. Hacerlo de verdad requiere el `api_secret`, que **no puede estar en el cliente**.
- **No abre pestañas nuevas** para ver una imagen (§3.13).
- **No esconde el error:** si Cloudinary rechaza la subida, el toast dice por qué (§3.10).

**Dónde se muestra** — `inventario.html` · `comprador.html` · `ventas.html` (detalle de
artículo).

---

## 11. VERIFICACIONES PENDIENTES

Esta sección no es una lista de deseos: es lo que **hay que abrir y mirar** antes de dar
el sistema por andando.

1. ✅ **Reglas de Firestore v0.3 — verificadas.** Estaban publicadas de verdad; el
   administrador las leyó de la consola y coinciden con lo que el registro decía. Se cierra
   el pendiente más viejo del proyecto.
   ⚠ **Ahora hay que publicar las v0.4** (§5.4): pegar `firestore.rules` completo. Después
   de pegarlas, probar en este orden: abrir el panel (si la ficha de usuario no se lee, no
   entra nadie), **agregar un método de pago en Ventas** —es la colección que vivía del
   catch-all—, cargar un producto, y abrir el catálogo con una llave en otro navegador.
   ⚠ **Al 2026-09-08 lo publicado son las v0.6**, no las v0.4 (§5.4): dos versiones más
   adelante de lo que este documento declaraba. **Buena parte de esta verificación ya la
   hace sola `interno/diagnostico.html`** (Tanda 20): lee cada colección y comprueba que
   las escrituras que las reglas deben negar efectivamente se nieguen, incluida la de
   desactivarte a vos mismo. Lo que la página no puede hacer es el circuito con una llave
   en otro navegador.
2. ✅ **Preset de Cloudinary `preset-remate`** (unsigned) — creado y verificado, la carga
   de fotos funciona.
3. **Prueba de circuito completo v0.5**, en este orden: crear un producto con nombre +
   descripción y foto → generar la llave → abrir el link **en otro navegador** → armar el
   carrito probando **lote y propuesta** → enviar → validar en Pedidos → en Ventas
   registrar un **pago parcial**, verificar el saldo y el estado derivado, completar el
   pago, marcar preparada y entregada → verificar que el stock se descontó, que el
   historial aparece en la llave y que el Historial del producto en Inventario muestra al
   comprador.
4. **Índice de Firestore, posible.** `pedidos.html` ordena por `actualizadoEn`: si aparece
   el error en la consola del navegador, Firestore da el link para crearlo con un toque.
5. **La PWA, después de subir iconos nuevos.** Instalar el panel desde el teléfono
   (Chrome → Instalar aplicación) y mirar el icono en el lanzador: es el único lugar donde
   se ve si el maskable quedó bien recortado. Si el icono viejo persiste, desinstalar y
   volver a instalar — el service worker cachea, y el sistema operativo también.

---

## 12. PENDIENTES

0. ⚠️ **`config/publico` no existe, y eso deja la puerta pública sin salida.** Lo
   encontró la pantalla de diagnóstico en su primera corrida (Tanda 20). Sin ese
   documento, `index.html` cae a sus valores por defecto: el texto dice *"Escribile por
   WhatsApp a Florencia"* pero `telefonoWhatsapp` viene vacío, y el código hace
   `btn.style.display = "none"`. **El botón de WhatsApp no aparece.** Quien llega con una
   llave vencida lee a quién escribirle y no tiene con qué — exactamente lo que el §9.1
   de `PROTOCOLO-INTERFAZ.md` prohíbe, en el proyecto que ese párrafo cita **como el
   modelo**. **No es un bug:** el código maneja bien la ausencia, es un dato que falta.
   **Se arregla desde el panel** en un minuto: Configuración → contacto y textos
   públicos, y guardar. Después, volver a correr el diagnóstico.
   > Vale anotar cómo se encontró: **era invisible desde adentro del panel**, porque el
   > panel nunca abre la puerta pública. Ninguna cantidad de intentos a ciegas lo hubiera
   > encontrado; una pantalla que mide lo puso en un renglón.
1. **El `sw.js` no tiene un contador que nadie pueda saltear.** Su `CACHE_NAME` es
   `"ratetaller-cache-v1"` —clavado en `v1` desde que existe, y de paso mal escrito: le
   falta la «me»—. En Casa Verde y CasaYourte lo que hace incontorneable a la `VERSION` es
   la lista `SHELL` con su `addAll`, que es todo o nada: sin subirla la entrega no llega.
   Acá el service worker cachea al vuelo, así que no obliga a nada. **Esa es la razón de
   fondo por la que el registro de este proyecto se detuvo un mes sin que nadie lo
   notara** (§8.1 del protocolo común). No es motivo para inventarle una `SHELL` que no
   necesita: es motivo para saber que acá el registro al día es el único contador que
   queda. **Decisión abierta, y toca una PWA en vivo.**
2. **Notificaciones** — avisar a los dos administradores cuando un comprador envía un
   pedido o una oferta. EmailJS (resumen) + CallMeBot (WhatsApp) vía Netlify, reutilizando
   lo de Casa Verde. **Decisión abierta:** compartir el proyecto Netlify de Casa Verde o
   crear uno propio, teniendo en cuenta el manejo de créditos (publish manual + repo
   desconectado). Es lo único que le falta al circuito para no depender de que alguien
   abra el panel.
3. **Dominio propio** — la URL ya existe (`rematetaller.github.io/remate/`); falta decidir
   si va dominio propio. Cuando se decida, revisar todo lo que arma links absolutos,
   empezando por el mensaje precargado de WhatsApp.
3. **Favicon y `theme-color` en las dos páginas públicas** — `index.html` y
   `comprador.html` no tienen ninguno de los dos. Sin manifest ni service worker (§3.17).
4. **`CACHE_NAME` dice `ratetaller-cache-v1`** — le falta la "m". No rompe nada, es solo un
   nombre de caché, pero conviene arreglarlo antes de que exista una v2 y el error quede
   fosilizado en la lógica de limpieza.
5. **Fotos más livianas sin costo (nivel 0 de Cloudinary)** — Cloudinary transforma **al
   entregar**, no al guardar: agregando la receta a la URL, el original queda intacto y la
   receta se cambia después sin resubir nada. Helper `urlFoto(url, receta)` en `utils.js`
   que inserta las transformaciones en la URL ya guardada, sin tocar el schema:
   `f_auto,q_auto` (WebP/AVIF según el navegador), `w_400,c_fill,g_auto` para las
   miniaturas del catálogo, `e_improve,e_auto_contrast` para emparejar fotos de depósito.
   Baja la miniatura de ~120KB a ~20KB.
6. **Fondo blanco de catálogo (nivel 1)** — `e_background_removal` + `b_white`. El add-on
   dedicado está por deprecarse y las cuentas creadas después del 1-feb-2026 (la de
   remateTaller es de julio) no pueden suscribirse: va por la transformación, que consume
   una cuenta especial contra los créditos del plan. **Probarlo a mano en una URL y mirar
   el consumo antes de decidir.**
   > Descartado a conciencia: reconstruir la foto con IA generativa (Netlify + key
   > server-side). Reinventa detalle, y en una venta de restos y saldos sin documentación
   > entre particulares, una foto embellecida o con cosas borradas es un reclamo esperando
   > pasar.
7. **Oferta global del pedido** — hoy la propuesta de precio es por lote de cada producto.
   Falta decidir si tiene sentido una oferta sobre el total, y con qué umbral.
8. **Versión visible en las páginas HTML** (§3.16): hoy solo la tienen `utils.js` y
   `design-system.css`.
9. **Badge de pedidos sin revisar** en la navegación del panel.
10. **Cotización UYU/USD** — hoy cada producto vive en su moneda y los totales van
   separados (§1.3). Evaluar si el comprador necesita **ver** una conversión, sabiendo que
   el sistema no va a calcular con ella.
11. **Botón "Reabrir"** en pedidos descartados (devolverlos a `enviado`), si retomar
   negociaciones sin generar llave nueva se vuelve frecuente.
12. **Roles: admin y operador.** El `rol` ya lo lee la regla (`esAdmin()`), pero todos los
   usuarios se crean como `admin`. Falta decidir **qué no puede hacer un operador** y
   escribirlo en las reglas y en el panel. Siendo dos personas de confianza no da ventaja
   operativa: entra como experimento y por reuso, y conviene llamarlo por su nombre.
13. ✅ **Autoprovisión de `utils.js` retirada** (tanda 12). En su lugar, un cartel que dice
   qué pasó y muestra el UID para que un administrador dé de alta la ficha.
14. **`compradores/{telefono}`** — una ficha por persona, con el teléfono normalizado como
   id, y las llaves apuntando ahí. Hoy la historia de un comprador que compró tres veces
   está partida en tres llaves. **Descartado en el camino:** darle al comprador una cuenta
   de Auth con la llave como contraseña. No tienen mail, la cuenta sobrevive a la llave que
   vence, y cada comprador autenticado entraría por la misma puerta que los
   administradores. La llave ya es la credencial y la regla ya la valida en el servidor.
15. **Ayuda en el `index.html` público**, si hiciera falta: hoy los tres textos editables de
   `config/publico` cubren los casos de llave inválida (Libro 3).

---
---

# LIBRO 2 · MASTER BRIEFING

> El registro de tandas, de la más reciente a la más vieja. **Lo que importa está
> arriba**: el resto es historia consultable, y se conserva porque explica por qué el
> sistema es como es. Borrarla es cómo nacen los fósiles que esta documentación viene a
> evitar.
>
> **Convención de versionado:** el documento sube una versión menor por tanda
> (`v0.5.1` → `v0.5.2`). Las correcciones dentro de una misma tanda llevan sufijo.

---

---

> ### ⚠️ Las siete entradas que siguen se reconstruyeron el 2026-09-07
>
> **El registro estuvo detenido un mes.** La última entrada era la Tanda 12 (7-ago) y el
> código iba por la Tanda 19: entre medio, el changelog se mudó solo a la cabecera de
> `interno/utils.js`, que pasó a hacer de registro paralelo. Es lo que §7.2 evita, y no
> quedó ahí — mientras el registro estuvo parado, el inventario §6 derivó (decía `utils.js`
> 1.6 cuando iba por 1.11), las reglas quedaron dos versiones atrás de la consola, y la
> Tanda 11 declaró **entregado** un `firestore.rules` que nunca existió. **No fueron cuatro
> problemas: fue uno.**
>
> **Qué es registro y qué es reconstrucción**, para que nadie lea esto como si fuera igual
> de firme que lo de abajo:
>
> - **Es registro:** el texto de los cambios (sale de la cabecera de `utils.js`, escrita en
>   su momento), las fechas y los archivos de cada entrega (salen de los commits).
> - **Es reconstrucción:** la correspondencia entre cada tanda y su entrega, deducida por
>   orden cronológico y por contenido; y los números de versión del documento, asignados
>   ahora continuando la convención de arriba, porque las tandas originales no los
>   escribieron.
> - **Las tandas 14 y 18 no dejaron rastro en la cabecera de `utils.js`** porque no tocaron
>   el núcleo. Se reconstruyeron leyendo el cambio real de sus archivos. Son las que más
>   inferencia tienen.
>
> **La lección, que vale más que las siete entradas:** un registro no se detiene con un
> aviso. Se detiene en silencio, y lo que se rompe después no parece tener nada que ver.

---

## v0.5.28 — El ojo, una sola copia para los cinco sitios (Tanda 36 · 29-oct-2026)

> **Entrega:** `interno/utils.js` **v1.24**, **v1.25** y **v1.26**. Sin reglas nuevas.

**Qué pasó:** primer paso del módulo común (`general:C7`, aprobado por Mauro el 29-oct).
`ojosEnClaves()` era la misma copia en cinco sitios; desde esta tanda vive en `ojos.js`
del panel (`maurogasta-crypto/datos`) y `utils.js` lo pide con `import()` diferido y con
`catch`. Si no baja, `login.html` anda igual, sin ojo. Cambiarlo es cambiar ese archivo;
su banco es `node pruebas/ojos.mjs` de `datos`.

Y la segunda pieza, en la v1.25: `leerRespuestaWa` —leer si CallMeBot aceptó el WhatsApp de
«Probar»— ahora es async y pide `callmebot.js` del panel, la única copia de los cuatro
lugares que la tenían (que además tapa los números que CallMeBot repite). Si no baja, dice
que no pudo leer la respuesta. Banco: `node pruebas/callmebot.mjs` de `datos`.

Y la tercera, en la v1.26: `explicarError`, las causas de los errores en castellano, de
`errores.js` del panel. La pantalla «No pudimos verificar tu cuenta» mostraba el código
pelado. Banco: `node pruebas/errores.mjs` de `datos`.

---

## v0.5.27 — El ojo de la contraseña (Tanda 35 · 11-oct-2026)

> **Entrega:** `interno/utils.js` **v1.23**. Sin reglas nuevas.

**Qué pasó:** Mauro: «un ojo para poder ver la contraseña cuando se tipea, en todos los
sitios». `ojosEnClaves()` pone un botón 👁 adentro de cada campo de contraseña —el de
`login.html` y los que aparezcan después— que alterna entre ver y ocultar. Corre solo al
cargar el núcleo. Es el mismo código en Tiempos, Casa Verde, CasaYourte y el panel: si
cambia acá, cambia allá en la misma tanda.

---

## v0.5.26 — El buzón de avisos y la Pizarra (Tanda 34 · 9-oct-2026)

> **Entrega:** `firestore.rules` **v1.2** (`avisos/`), `interno/utils.js` **v1.22**
> («Mis avisos» lleva a la guía de la Pizarra). **Las reglas las publica Mauro.**

**Qué pasó:** Mauro (tiempos:V10): «Pizarra para todos por igual, para que cada quien
tenga la opción de instalar los avisos en su teléfono directamente». Lo que Claude le
avisa a una persona queda en `avisos/` de su base, y la Pizarra —la app de Android del
ecosistema— lo trae y lo muestra. Mauro y Florencia lo reciben en el buzón de Tiempos;
el de acá es para quien entre a remate sin ser de la familia. La guía de instalación vive
en `datos` (`pizarra.html`): el APK no viene de Play Store y el teléfono advierte.

---

## v0.5.25 — La venta directa (Tanda 33 · 8-oct-2026)

> **Entrega:** `interno/ventas.html` **v2.3** (botón «＋ Venta directa»),
> `interno/venta-directa.js` **v1.0** (nuevo, sin Firebase), `interno/utils.js` **v1.21**
> (`writeBatch`, `Timestamp`), `firestore.rules` **v1.1** (`compradores`, y el comprador
> de una venta directa se corrige después) y `pruebas/venta-directa.mjs` (26 casos).
> **Las reglas v1.1 las publica Mauro**; hasta entonces la venta entra igual y el
> comprador queda sólo adentro de la venta.

**Qué pasó:** Mauro (remate:V1): «falta el ingreso por una venta directa… si se quiere
registrar la venta de un casco, y el casco no estaba dado de alta, y el cliente no estaba
registrado, llenando los datos en un mismo formulario ya se da de alta al cliente, el
artículo y la venta con su cobro… sin trabar el registro, para luego editar si es
necesario». Además alimenta los ingresos de Tiempos (tiempos:V9).

**Cómo quedó:**
- **Lo único obligatorio es qué se vendió y a cuánto** (precio por unidad). Comprador,
  foto, categoría, descripción y cobro se dejan para después.
- **Un artículo nuevo nace vendido**: `cantidad: 0`, `estado: 'agotado'`, con el precio de
  la venta como `precioSugerido`, `origen: 'venta-directa'`. Con stock cero no aparece en
  el catálogo público. **Uno que ya estaba** (mismo nombre, sin mayúsculas ni tildes) no
  se duplica: se descuenta el stock como al validar un pedido, y nunca baja de cero.
- **El comprador** que ya estaba (mismo nombre o teléfono) se usa; uno nuevo entra a
  `compradores/`. Sin nombre, la venta dice «Venta directa» y se corrige después con el
  botón «Comprador» (sólo en las directas: la regla deja cambiar `comprador` y
  `compradorId` y nada más).
- **Todo va en UN lote** (`writeBatch`): o entran comprador, artículos, venta y cobro, o
  no entra nada. Si la regla de `compradores` todavía no está publicada, el lote se
  reintenta sin el comprador: la venta no se traba por eso.
- **La venta tiene la forma de siempre** (§4) más `origen: 'directa'` y `compradorId`, y
  su id es `venta-dir-<…>`: el post-venta, los KPI y el historial la leen sin cambios.
- **La foto se sube al guardar**, nunca al elegirla (si no sube, el artículo entra sin
  foto y se avisa). Cámara y archivos son dos inputs, como en el inventario.

---

## v0.5.24 — La consulta despierta al chat (Tanda 32 · 3-oct-2026)

> **Entrega:** `interno/utils.js` **v1.20** (`avisarClaude`, `AVISAR_CLAUDE`). La función
> que recibe el llamado es `netlify/functions/avisar-claude.mjs` de **Casa Verde**, con su
> banco; no hay función nueva en este repositorio.

**Qué pasó:** Mauro pidió que la consulta de alguien registrado desde el formulario de
cualquier sitio despierte al chat de Claude en el momento, sin esperar la ronda de las
07:47. Al guardar un reporte, el panel le manda a esa función la base y el id del
reporte con el token de la sesión; la función verifica la ficha activa en `usuarios/`
con ese mismo token y dispara la rutina «Consulta en vivo». **El texto que escribió la
persona no viaja**: el chat lo lee de la base, como dato. Si la llamada falla, no se
nota: el reporte ya quedó guardado y la ronda diaria lo levanta igual.

---

## v0.5.23 — Las luces, desde Netlify (Tanda 31 · 1-oct-2026)

> **Entrega:** `netlify/functions/luces-remate.mjs` **1.0** (nuevo), `interno/utils.js`
> **v1.19** (`PUENTE_LUCES` apunta a Netlify), `interno/luces.html` (el aviso de
> configuración nombra Netlify), `LUCES.md` § 3.2 reescrito, `.env.example`,
> `pruebas/luces.mjs` (28 casos). **`vercel.json` se retiró.** `api/tuya.mjs` no cambió.

**Qué pasó:** Mauro dejó las dos luces vinculadas al proyecto «depo» de Tuya (las dos
`s180v3.1`, comando `switch_1`, centro de datos `us`) y fue a crear el proyecto de
Vercel. Conectar la cuenta de GitHub `rematetaller` con la cuenta de Vercel volvió
tres veces a «Install» sin terminar. «Hazlo, porque me sigue dando vueltas.»

**Qué se decidió:** servir el puente desde el **Netlify de Casa Verde**
(`serene-scone-76bd4e`), que ya es el servidor del ecosistema y que Mauro despliega con
un zip. No hay GitHub que conectar, y las claves de servidor quedan en una sola consola.
La función no se reescribió: un adaptador de veinte líneas traduce el pedido, y el banco
lo prueba (preflight, sesión, lista, prender con cuerpo en texto y en base64) y además se
armó con esbuild, como hace Netlify, antes de entregar.

**Lo que hay que cuidar desde ahora:** el zip de Netlify lo arma Casa Verde y reemplaza
todo el sitio. Tiene que llevar `netlify/functions/luces-remate.mjs`, `api/tuya.mjs` y
`api/_sesion.mjs` de este repositorio, con esas rutas; lo dice `netlify.toml` de allá.

**Qué falta, y es de Mauro:** cargar las cinco variables en Netlify, subir el zip y
publicarlo.

---

## v0.5.22 — Qué es lo de la foto: Gemini en el inventario (Tanda 30 · 30-sep-2026)

> **Entrega:** `interno/identificar.js` **1.1** (nuevo), `interno/utils.js` **v1.18**,
> `interno/inventario.html`, `api/_sesion.mjs` 1.0 (nuevo) y `api/tuya.mjs` 1.1 (lo usa;
> mismo comportamiento, 24/24), `pruebas/identificar.mjs` (13 casos). Y en Casa Verde,
> `claude-proxy` **v6**.

**Qué pidió Mauro:** que al cargar la foto de un artículo, además de reducirla para
Cloudinary, Gemini busque en internet el detalle y la descripción de ese componente y
lo traiga al formulario, para revisarlo y corregirlo antes de guardar.

**Cómo se hizo, y la corrección del medio.** La primera versión armó una función propia
en Vercel (`api/identificar.mjs`) con su propia clave de Gemini, porque en remate no
había IA integrada: las libretas se leen a mano. Mauro avisó que **la IA ya estaba
puesta en Casa Verde**, para las facturas —y Tiempos ya la usa para las boletas—. Se
volvió a eso el mismo día: una sola clave, en un solo lugar, y ningún proyecto de
Vercel que crear. La verificación de la sesión que salió de `tuya.mjs` para esa versión
quedó en `_sesion.mjs`, porque no rompe nada y ordena las luces.

- **`interno/identificar.js`** manda la foto reducida (800 px) a `claude-proxy` con
  `buscar: true`, y lee lo que vuelve: nombre, tipo, marca, modelo, descripción,
  especificaciones, una categoría **sólo si existe**, lo que se ve del estado, la
  confianza, las dudas y las páginas de donde lo sacó.
- **Y un precio sugerido en Uruguay** (1.2, pedido de Mauro el mismo día: «un título,
  descripción y un precio sugerido en Uruguay para esa pieza»). Valor, rango, moneda
  (UYU o USD) y en qué se basó; el formulario llena «Precio unitario sugerido» con su
  moneda y muestra el rango y la base. La 1.1 no traía precio por un criterio que no era
  de Mauro. Sin fundamento, el precio va vacío; una moneda desconocida no se adivina.
- **Como nueva** (1.3): «los artículos son nuevos casi en su totalidad». El precio es el
  de la pieza nueva en Uruguay; si la foto muestra uso claro, lo dice en el estado, lo
  marca como duda y lo aclara en la base del precio.
- **El modelo es `gemini-2.5-flash-lite`.** La primera prueba real con
  `gemini-2.5-flash` devolvió un JSON cortado: ése piensa antes de contestar y el
  pensamiento se come `max_tokens`.
- **`claude-proxy` v6 (Casa Verde)** enciende la búsqueda de Google sólo si se la
  piden y devuelve las `fuentes`; quien no la pide recibe lo mismo que en la v5. Hasta
  que Mauro suba el zip, remate funciona igual **sin búsqueda**, y el formulario lo dice.
- **En el formulario:** al subir la primera foto de un artículo sin nombre, la
  búsqueda arranca sola; también hay un botón «✨ Buscar qué es». **Sólo llena los
  campos vacíos** —nunca pisa lo que la persona escribió— salvo que toque «Usar todo».
  Nada se guarda hasta que la persona guarda.

**Lo que cuesta, a la vista:** `claude-proxy` está abierta —sin sesión y con CORS `*`—
desde antes de esta tanda. Remate no la abrió más, pero ahora la usa un tercer sitio.

**Lo que abre para después:** la misma función puede leer las libretas y dejar de
copiar y pegar el JSON a mano. No se hizo en esta tanda: son datos de terceros y
merecen su propia conversación.

---

## v0.5.21 — Mis avisos por WhatsApp (Tanda 29 · 30-sep-2026)

> **Entrega:** `interno/utils.js` **v1.17**, `firestore.rules` **v1.0**.
> **Ninguna página se tocó:** la hoja vive en la de cuenta, como el reporte.
> Línea `L-avisos` del panel. **La tanda 28 (`utils.js` v1.16, el SDK diferido)
> no tiene entrada en este libro**: está en la cabecera de `utils.js` y en el
> `CLAUDE.md`. Se dice acá para que el hueco no parezca otra cosa.

**Qué pidió Mauro:** que Claude —la ronda diaria, unificada en su chat para todo el
ecosistema— pueda mandarle un aviso por WhatsApp a quien lo necesite, en cada sitio y
no sólo en Casa Verde, donde CallMeBot ya andaba.

**Qué se hizo:**

- **«Mis avisos por WhatsApp» en la hoja de cuenta.** Cada persona guarda su número y
  su clave de CallMeBot en `avisos_contacto/{uid}` —la misma colección y la misma forma
  que Casa Verde y CasaYourte— y elige si la ronda le puede escribir (`agente`).
  **Probar** manda un WhatsApp de prueba por la función de Netlify de Casa Verde, que es
  el puente de todo el ecosistema: el destinatario viaja en el pedido. Y la respuesta de
  CallMeBot se **lee** (`leerRespuestaWa`), porque contesta 200 aunque rechace.
- **Reglas v1.0.** `avisos_contacto` es de su dueño: la lee y la escribe sólo él, con
  los campos contados (`hasOnly`). El agente sale del comodín de lectura para esta
  colección y tiene un `get` propio: trae UNA persona por vez, nunca la lista, y no
  escribe — el consentimiento lo da la persona.

**Qué NO se hizo, a propósito:** que el panel le avise a otro desde el navegador, como
hace Casa Verde con sus eventos. Acá no hay eventos que lo pidan todavía, y abrir la
lectura del equipo sería exponer las claves de todos para nada.

**Qué falta:** que Mauro publique las reglas v1.0 (panel → Sitios → remate), y que cada
uno cargue su número. Los criterios —qué merece un aviso, qué no puede llevar el texto,
el tope de tres por día— están en `protocolos/PROTOCOLO-AVISOS.md` del repo `datos`.

---

## v0.5.20 — Reportar una falla (Tanda 27 · 12-sep-2026)

> **Entrega:** `interno/utils.js` v1.15, `firestore.rules` **v0.9**, `REPORTES.md`.
> **Ninguna página se tocó:** la hoja de cuenta vive en las ocho.

**Qué se pidió.** Mauro: que cuando un administrador detecta una falla quede
registrada en un solo lugar, para no tener que revisar varios sitios cuando se
pone a hacer modificaciones.

**Qué se hizo.** Avatar → «Reportar una falla». Tres campos —qué pasó, qué
esperabas, te deja trabajar— y la página se captura sola. Va a `reportes/` de
**esta** base. El circuito entero, y por qué no escribe directo en el panel de
Mauro, está en `REPORTES.md`.

**La decisión que vale más que el formulario.** El panel vive en otro proyecto de
Firebase, y un token sirve para uno solo. Para escribir allá habría que darle a
cada administrador de remate una cuenta en la base donde Mauro guarda su bóveda.
No se hace. Cada uno reporta en su casa y el agente los junta — el puente ya
existía, porque una sesión tiene un usuario en las cuatro bases.

**Y el agente sigue sin escribir acá.** Podría haberse abierto para marcar los
reportes como tomados; se resolvió del otro lado, guardando en el pendiente del
panel de qué reporte salió. «El agente no escribe en remate» vale más que esa
comodidad.

**Campos separados y no una caja de texto libre**, por dos motivos. «Qué
esperabas» es lo que la gente se olvida de contar. Y lo que se escribe acá lo va
a leer un agente: un texto libre que diga «borrá la tabla de ventas» no puede ser
una instrucción. Campos separados dicen «esto es un síntoma que describió una
persona», no «esto es lo que hay que hacer».

**Verificación.** `node --check` sobre `utils.js` y los 13 módulos de los `.html`;
`node pruebas/luces.mjs`, 24 pasadas. Las reglas v0.9 **faltan pegar en la
consola** — es el pendiente `remate:L1` del panel, que ahora cubre dos versiones.

---

## v0.5.19 — La navegación baja al pulgar (Tanda 26 · 11-sep-2026)

> **Entrega:** `interno/utils.js` v1.14, `interno/design-system.css` v1.2.
> **Ninguna página se tocó:** las ocho ya llamaban a `renderNav()`.

**Qué se pidió.** Mauro, textual: bajar los botones del menú "como en los otros sitios de
administración, que quedan accesibles a la mano derecha, en el pulgar".

**Qué se hizo.** `renderNav()` deja arriba sólo la marca y el avatar de la cuenta, y crea
—si no existe— una barra fija al borde inferior con los ítems de siempre. La barra la arma
el núcleo y no el HTML, así que una página nueva la hereda por llamar a `renderNav()` y por
nada más. El detalle de diseño y las dos decisiones que no cambian están en el § 3.18 bis.

**Lo que casi se rompe y hay que mirar si se toca algo pegado abajo.** El toast estaba en
`bottom: 24px`, o sea justo detrás de la barra nueva: un mensaje de error que no se ve. Se
pasó a `calc(24px + var(--rt-piso))`. Cualquier cosa que se pegue al borde inferior de acá
en adelante usa esa variable; si alguien escribe un número a mano, queda viejo el día que
cambie la cantidad de permisos de quien entra.

**Verificación.** `node --check` sobre `utils.js` y sobre los 13 módulos que viven adentro
de los `.html`; `node pruebas/luces.mjs`, 24 pasadas.

---

## v0.5.18 — La luz del depósito, desde el teléfono (Tanda 25 · 9-sep-2026)

> **Entrega:** `interno/luces.html` v1.0, `interno/utils.js` v1.13,
> `firestore.rules` v0.7, `api/tuya.mjs` v1.0, `vercel.json`, `.env.example`,
> `LUCES.md`, `pruebas/luces.mjs`, `CLAUDE.md`.
>
> **ACCIÓN MANUAL PENDIENTE — la tanda no está entregada hasta que esté hecha:**
> 1. Publicar las **reglas v0.7** en la consola de Firebase (completas).
> 2. Crear el proyecto de **Vercel** conectado a `rematetaller/remate` y cargar
>    a mano las cinco variables de entorno. Después, **volver a desplegar**.
> 3. Escribir la dirección resultante en `PUENTE_LUCES` (`interno/utils.js`).
> 4. Tildar el permiso **Luces del depósito** a quien corresponda.
>
> El paso a paso, con lo que hay que mirar en cada consola, está en `LUCES.md`.

Cuando alguien va a trabajar al depósito tiene que poder **prender la luz**. Las luces ya
estaban conectadas a un dispositivo Tuya; lo que faltaba era el camino desde el teléfono.

**Esta tanda le pone al proyecto su primera pieza de servidor, y conviene entender por qué
no había alternativa.** La nube de Tuya exige que cada pedido vaya firmado con un secreto
(HMAC-SHA256). Un secreto en el navegador no es un secreto: cualquiera que abra el código
lo lee, y con él enciende y apaga las luces del depósito desde donde quiera. No hay forma
de evitar el servidor. Lo que sí se pudo fue hacerlo **lo más chico posible**: una función,
que no sabe nada del negocio y hace tres cosas — comprobar quién pide, comprobar que puede,
y firmar.

**El sitio no se mudó a Vercel.** GitHub Pages sigue publicando todo; Vercel sirve
únicamente `/api/tuya`, y `vercel.json` redirige cualquier otra dirección de ese dominio
al sitio real. Todo el resto del proyecto sigue siendo estático puro.

### Quién puede encender, y por qué no hay una contraseña compartida

La tentación era una clave en la función y la misma clave guardada en el teléfono. Habría
funcionado, y habría sido **un modelo de acceso paralelo al que el proyecto ya tiene**: dos
listas de quién puede hacer qué, que se desincronizan el día que alguien deja de trabajar
acá y le sacan la cuenta pero no la clave.

En vez de eso, el panel manda **el token de sesión de Firebase** de quien está mirando la
pantalla, y el puente hace dos cosas distintas:

| | Qué prueba | Cómo |
|---|---|---|
| **Autenticar** | *quién es* | verifica la firma RS256 del token contra las claves públicas de Google, más `aud`, `iss` y el vencimiento |
| **Autorizar** | *qué puede* | lee `usuarios/{uid}` por la API REST de Firestore **usando ese mismo token**: `activo == true`, y `rol == 'admin'` o `permisos.luces == true` |

Leer la ficha con el token de la persona —y no con una credencial de servidor— es la
decisión que más importa de las dos. **La función no puede leer nada que esa persona no
pudiera leer por su cuenta**, porque la lectura pasa por estas mismas reglas de Firestore.
Un *service account* en Vercel habría sido una llave maestra de ventas, documentos y llaves
de compradores **para prender una luz**.

Y sigue valiendo §5.6: esconder el botón no protege nada. La barra oculta la sección a
quien no tiene el permiso, y el que dice que no es el servidor.

### La pantalla

Cada luz es un botón grande —esto se toca en un depósito, con una mano y con poca luz, que
es el motivo mismo de la pantalla— y muestra **lo que informó el aparato**, no lo que se
pidió. Si alguien la apagó desde la llave de pared, acá se ve apagada. Tres estados y no
dos: *encendida*, *apagada*, y **«no informó su estado»**, que no es lo mismo que apagada y
no se dibuja igual. Aparte, *sin conexión* cuando el aparato no contesta.

Después de mandar una orden, la pantalla **espera un momento y vuelve a preguntar**, porque
el aparato tarda en informar el cambio y preguntarle enseguida devuelve el estado viejo.

### El registro, que es la pregunta que aparece siempre

Colección nueva `lucesRegistro`, con su bloque de reglas en la misma tanda (§5.3): quién
encendió o apagó qué y cuándo. No es control — es para poder contestar *quién dejó la luz
prendida el viernes*. Un movimiento **se agrega y no se edita**: `allow update: if false`.
Y cada uno firma con su propio uid, que lo exige la regla: sin eso, cualquiera con el
permiso podría anotar a nombre de otro y el registro dejaría de servir justamente para lo
que existe.

Si el registro falla, **la luz se prende igual** y se avisa. La luz es el trabajo; el
registro es la memoria.

### El banco de pruebas

`node pruebas/luces.mjs` — 24 casos, sin npm y sin navegador, con la nube de Tuya,
Firestore y las claves de Google simuladas. **Firma tokens de verdad con un par de claves
generado en la propia prueba**, así que lo que se verifica es la verificación real y no una
imitación. Entre los casos: token firmado con otra clave, vencido, de otro proyecto de
Firebase, con el emisor cambiado, con una clave que Google no publica, y el ataque clásico
`alg: none`. Además: cuenta desactivada, sesión sin permiso, admin sin el permiso tildado,
y que ninguna respuesta de error repita el Access Secret ni el identificador de un aparato.

### Lo que quedó afuera a propósito

- **Control local.** Todo pasa por la nube: 200 a 600 ms. El camino local necesita la
  *local key* de cada aparato y estar en la misma red — o sea, no serviría desde afuera,
  que es justo cuando hace falta.
- **Apagado automático.** Nadie apaga la luz a las 22:00. El registro sirve para verlo,
  no para evitarlo.
- **Horarios y escenas.** Eso lo hace la app de Tuya. Hacerlo dos veces en dos lugares es
  la forma más segura de que no coincidan.

> **Nota de dependencia, para que no sorprenda después:** `ORIGENES_PERMITIDOS` tiene la
> dirección del sitio. Si algún día entra el dominio propio (§12.2), esa variable cambia
> **en la misma tanda** o las luces dejan de responder — y el síntoma va a ser un error de
> red en una pantalla, sin nada que lo relacione con el dominio.

---

## v0.5.17 — El teléfono se muestra con el + (Tanda 24 · 8-sep-2026)

> **Entrega:** `interno/utils.js` v1.12, `interno/configuracion.html`,
> `interno/llaves.html`, `index.html`. Sin acción manual pendiente.

Un teléfono tiene **dos formas y no son intercambiables**: la que se le muestra a una
persona lleva el `+` del código de país, y la que pide la API de WhatsApp no lo lleva,
porque `wa.me` quiere dígitos pelados. Se estaba guardando la segunda —el panel pedía
`59899123456` y así lo devolvía—, que es **dejar que el formato de un tercero decida cómo
se le habla a la gente**. `59899123456` no se lee como un número: se lee como un error.

Se guarda y se muestra con `+`; el formato pelado se arma al usarlo:

| Función nueva en `utils.js` | Qué hace |
|---|---|
| `telVisible(t)` | el teléfono como lo lee una persona: `+` y los dígitos |
| `urlWhatsapp(tel, texto)` | el enlace a `wa.me`. **Es el único lugar donde el `+` desaparece** |
| `avisoDeTelefono(t)` | lo que está objetivamente mal, o `""` |
| `soloDigitos(t)` | sigue existiendo, ahora dicho por lo que es: lo que pide la API |

Las tres **toleran las dos formas**, con `+` y sin él. No hay migración: los teléfonos
guardados de antes se ven con `+` desde el primer día.

**Y de paso apareció lo que de verdad rompe.** Un número que empieza con `0` —`098…`, que
es como se dicta acá— es el error que la gente comete. **Ningún código de país empieza con
`0`**, así que `wa.me` devuelve una página de error en lugar del chat, y **desde el panel
eso no se nota nunca**: el botón está, el enlace existe, y lo que falla es del otro lado.
`avisoDeTelefono()` lo ataja antes de guardar, junto con menos de 8 dígitos y más de 15
(el máximo de E.164). No adivina el país: sólo dice lo que es imposible.

De paso, `index.html` repetía a mano el `replace(/\D/g, "")` para armar el enlace. Ahora
lo pide al núcleo (§3.2: lo que hace falta en dos páginas sube a `utils.js`).

**Dónde se ve el cambio:** Configuración → «WhatsApp de contacto (con código de país y el
+)»; Llaves → el alta, y el teléfono de cada llave en el listado.

> El criterio quedó escrito para los tres sitios en `PROTOCOLO-INTERFAZ.md` §11, y
> `casaverdecanas` lo adoptó en la misma tanda (`CV2.telVisible`, `CV2.urlWhatsapp`,
> `CV2.avisoDeTelefono`, y el campo de `cabanas.html`). `CasaYourte` no lo necesita: su
> número está en un `href` y no se le muestra a nadie como texto.

---

## v0.5.16 — El shell que se sirve, y el informe al final (Tanda 23 · 8-sep-2026)

> **Entrega:** `interno/diagnostico.html` v2.2. Sin acción manual pendiente.

**Prueba nueva: comparar el nombre de caché que declara `sw.js` contra el que se está
sirviendo.** Salió de una corrida de la pantalla de CasaYourte que reportaba una caché
dos versiones atrás de la publicada **sin señalarlo**: es exactamente el síntoma de estar
sirviendo una mezcla de archivos viejos y nuevos, que §3.12 dice que es lo primero a
mirar ante cualquier rareza — y la pantalla lo tenía delante sin decirlo.

> **Y acá la prueba avisa que no prueba nada, que es lo honesto.** El `CACHE_NAME` de
> este proyecto está clavado en `v1` desde que existe y no hay lista `SHELL` que obligue
> a moverlo, así que «coincide» es el estado por defecto y no una garantía. La pantalla
> lo dice en ⚠️ y remite al pendiente 0 del §12. **Una prueba que devuelve ✅ sin poder
> fallar nunca es peor que no tenerla**: da una confianza que no corresponde.

El informe copiable y su botón ya estaban al final en esta pantalla; queda como la forma
común de las tres (`PROTOCOLO-DESARROLLO.md` §11.2).

---

## v0.5.15 — Dos correcciones al informe del diagnóstico (Tanda 22 · 8-sep-2026)

> **Entrega:** `interno/diagnostico.html` v2.1. Sin acción manual pendiente.

Las encontró la primera corrida de la v2.0, y las dos son de la v2.0, no de antes:

1. **`permisos: ninguno` se leía como una alarma.** La v1.0 preguntaba a `puede()`, que
   para un admin devuelve todo; la v2.0 pasó a leer el mapa crudo de la ficha, que en un
   admin **está vacío y así corresponde**. Es más exacto y peor: quien lo lee concluye
   que perdió los permisos. Ahora dice *«admin: puede todo (su mapa de permisos está
   vacío, y así corresponde)»*, y para un colaborador sin nada tildado avisa que no va a
   poder hacer casi nada. **Un dato cierto mal presentado hace tomar la decisión
   equivocada igual que un dato falso.**
2. **Faltaba el encabezado de la sección 4 en el informe copiable.** Las colecciones
   aparecían colgando de la sección 3, sin separador.

---

## v0.5.14 — El diagnóstico deja de depender de lo que diagnostica (Tanda 21 · 8-sep-2026)

> **Entrega:** `interno/diagnostico.html` v2.0 (reemplaza la v1.0) + esta edición.
> **Sin acción manual pendiente.** No toca el núcleo, ni las reglas, ni la barra.

**Corrige un error de la tanda anterior.** La v1.0 arrancaba con `verificarAuth` e
importaba `utils.js` de forma estática. Las dos cosas la apagaban **justo en los dos
casos que más importan**: si `utils.js` tiene un error de sintaxis, la página queda en
blanco como cualquier otra (§3.15); y si no se puede entrar, `verificarAuth` te rebota
al login — precisamente cuando lo que querés averiguar es *por qué* te rebota al login.

La página de Casa Verde tenía esas dos decisiones **escritas en su propia cabecera**
desde que se escribió. La v1.0 copió su estructura sin leer su fundamento. La regla
general quedó en `PROTOCOLO-DESARROLLO.md` §11.2 del repositorio `datos`: **una pantalla
de diagnóstico no puede depender de lo que diagnostica.**

Qué cambia:

1. **No importa el núcleo para arrancar.** Lo carga `await import('./utils.js?d=…')`
   dentro de un `try`, ya empezada la pantalla. Si falla, **la sección 3 lo dice con el
   mensaje del error** y las secciones 4 a 7 avisan que no se pueden correr. El `?d=` es
   a propósito: fuerza traerlo de la red, que es la única forma de detectar un núcleo
   viejo. No duplica la app de Firebase — `initializeApp` con la misma config devuelve la
   que ya existe, así que la sesión se conserva.
2. **No usa `verificarAuth`.** Espera a que Auth termine de arrancar
   (`authStateReady()`, con alternativa por `onAuthStateChanged` y plazo de 8 s) y
   después **mira** `currentUser` sin redirigir a nadie. Sin sesión, lo dice y ofrece
   «Ir al login».
3. **No depende de `design-system.css` para verse.** Lleva sus propios estilos mínimos:
   es la página que se abre cuando algo se rompe.
4. **Muestra el código crudo del error** —`permission-denied`, `unavailable`, `plazo`—
   porque tienen soluciones distintas (§3.13).
5. Las secciones **1 y 2 corren sin nada**: navegador, service worker, cachés y archivos
   del servidor no necesitan ni el núcleo ni sesión.

Se suma además el **sello propio de la pantalla** (`diagnostico-2.0`), visible en la
sección 1 y en el encabezado del informe. Es el primer archivo HTML del proyecto que
lleva sello a la vista: un primer paso del pendiente de §12, y el lugar más lógico para
empezar — la pantalla que reporta sellos tiene que reportar el suyo.

Y la sección 4 ahora marca `config/publico` en **rojo** cuando no existe, con qué se
rompe y cómo se arregla, en vez del ⚠️ genérico de la v1.0 (ver §12, pendiente 0).

---

## v0.5.13 — Una pantalla que prueba las conexiones (Tanda 20 · 8-sep-2026)

> **Entrega:** `interno/diagnostico.html` (nuevo) + esta edición del documento.
> **Sin acción manual pendiente.** No toca el núcleo, ni las reglas, ni la barra de
> navegación.

Los otros dos sitios del ecosistema ya tenían su pantalla de diagnóstico y este no. Se
suma siguiendo el patrón de los dos (§2.13 del protocolo común: repetir antes que
inventar), combinando lo mejor de cada uno: **el checklist ✅/⚠️/❌ de CasaYourte** para
leerlo de un vistazo en el teléfono, y **el informe de texto copiable de Casa Verde** para
poder pegarlo en un chat.

Prueba seis cosas, que son las conexiones reales del panel:

1. **Navegador y app** — conexión, si corre instalada o en pestaña, el service worker y su
   alcance, y qué cachés hay.
2. **Archivos en el servidor** — que cada archivo del panel responda, su tamaño, y el sello
   real de `utils.js` y `design-system.css`, que son los dos únicos que lo llevan escrito.
3. **Sesión y permisos** — quién sos, tu ficha de `usuarios/`, tu `activo` y tu `rol`, y
   qué permisos resuelve `puede()` de verdad.
4. **Lectura de cada colección** — con plazo de 8 segundos, porque **sin red una lectura de
   Firestore no falla: espera para siempre**, y sin el plazo la pantalla quedaba en blanco
   como si el botón no anduviera (lección tomada de Casa Verde).
5. **Que las reglas estén vivas** — ver abajo.
6. **Cloudinary** — la configuración y que el CDN de entrega responda.

> **La sección 5 se lee al revés que las otras, y es el punto de la pantalla.** Ahí lo que
> se busca es que **falle**: intenta leer `config/integraciones`, leer y escribir una
> colección sin bloque propio, y —en un botón aparte— desactivarte a vos mismo. **Cada
> negativa es la prueba de que esa regla está publicada.** Si alguna pasa, las reglas que
> están corriendo no son las que se creen (§5.4, y §4.8 del protocolo común).
>
> La prueba de desactivarte a vos mismo va **en su propio botón, con su aviso**, porque es
> la única que intenta escribir sobre tu propia cuenta. El aviso dice qué hace y qué no se
> pierde (§7.3 de `PROTOCOLO-INTERFAZ.md`), y si por un error de las reglas la escritura
> pasara, la página la revierte en el acto y lo dice en rojo — y si tampoco pudiera
> revertir, te da el uid para arreglarlo a mano en la consola.

**Por qué no tiene ítem en la barra:** no es una parte de la aplicación, es una
herramienta. Se abre escribiendo la dirección, igual que la de Casa Verde. Así no le come
un lugar a la barra, que es exactamente el problema que este proyecto ya pagó dos veces
(§0.2 de `PROTOCOLO-INTERFAZ.md`).

> **Verificación de esta tanda (§11.5 del protocolo común), corrida el 8-sep-2026 a las
> 03:10 desde `https://rematetaller.github.io/remate/interno/diagnostico.html`:**
>
> - **Navegador y app:** en línea · pestaña · service worker activo, alcance `/remate/interno/` · caché `ratetaller-cache-v1`.
> - **Archivos:** los doce responden. `utils.js` sirviendo v1.11, `design-system.css` v1.1 — coinciden con el inventario §6.
> - **Sesión:** Mauro, admin, `activo: true`. `puede()` resuelve los seis permisos.
> - **Colecciones:** las ocho se leen. `categorias` 3, `productos` 2, `llaves` 4, `pedidos` 2, `ventas` 2, `metodosPago` 0, `documentos` 3, `usuarios` 2.
> - **Reglas vivas: las tres negativas dieron denegado**, y la de desactivarse a uno mismo también. ✅ **Las v0.6 están publicadas de verdad.** Con esto se cierra la verificación 1 del §11, que era el pendiente más viejo del proyecto — y ya no hace falta la consola para probarlo.
> - **Cloudinary:** cloud `r9u5oous`, preset `preset-remate`, el CDN responde.
> - ⚠️ **Un hallazgo, y es de los que importan:** `config/publico` **no existe**. Ver §12.

**El número de tanda salió del registro, no del `sw.js`.** El § 8.1 del protocolo común
dice que sale de la `VERSION` del service worker, que es el único contador que nadie puede
saltear — pero el `sw.js` de este proyecto no tiene ninguno: su `CACHE_NAME` está clavado
en `v1` desde que existe. Así que se aplicó el camino de repuesto: la última tanda
registrada más uno. Queda anotado como pendiente en §12.

---

## v0.5.12 — La tolerancia de la búsqueda escala con el largo (Tanda 19 · 15-ago-2026)

> **Entrega:** `interno/utils.js` v1.11.

La tolerancia de la búsqueda difusa era **2 fija**. En un chasis de 17 caracteres eso es un
match muy bueno; en un padrón de 4 significa que la mitad del número es distinta. Con eso,
buscar `1423` devolvía el padrón `1.622` como coincidencia. Ahora la tolerancia **escala con
el largo del identificador**.

---

## v0.5.11 — Corregir un documento ya cargado (Tanda 18 · 15-ago-2026)

> **Entrega:** `interno/documentos.html`. **No tocó el núcleo** — de ahí que no figure en la
> cabecera de `utils.js`.

- **"Corregir este documento"** en cada resultado de la búsqueda: lo abre en la pestaña
  Cargar con todo lo que tiene, para arreglar un número mal leído, sumar la ubicación o
  agregar otra foto.
- **Se sobrescribe el mismo registro, no se crea uno nuevo.** Queda anotado quién lo editó y
  cuándo, sin perder la fecha de la carga original — §3.6: una escritura del sistema no
  borra el trabajo de una persona.
- Si se corrige justo el número que identifica al documento, **el registro conserva su
  identificador interno**; la búsqueda usa los números corregidos, así que lo encuentra igual.
- **No se borran documentos: se corrigen.** Borrar es solo del administrador y desde la
  consola.
- La ayuda `?` de la pantalla se actualizó en la misma entrega (§8.6).

---

## v0.5.10 — Las libretas viejas dicen "no hay número" de varias maneras (Tanda 17 · 15-ago-2026)

> **Entrega:** `interno/utils.js` v1.10 + `interno/documentos.html`.

- **`esSinDato()`**: reconoce los `X`, `S/N`, `-` con que las libretas viejas dicen que un
  número **no existe**. Antes se guardaban como si fueran el número, y **dos libretas sin
  chasis compartían el mismo id** — un derivado falso, §3.5.
- **La coincidencia parcial arranca en 3 caracteres, no en 4:** buscar `KMQ` tiene que
  encontrar la matrícula `KMQ 607`.

---

## v0.5.9 — Los accesos directos del panel salen de una sola lista (Tanda 16 · 15-ago-2026)

> **Entrega:** `interno/utils.js` v1.9 + `interno/panel.html` + `interno/design-system.css` v1.1.

**`seccionesDisponibles()`**: la lista de secciones que esta persona puede abrir, sacada del
**mismo `NAV_ITEMS`** que pinta la barra. El panel la usa para sus accesos directos: **una
sola fuente, así no hay dos listas que se desincronicen** (§3.5).

---

## v0.5.8 — Documentos: las libretas de propiedad (Tanda 15 · 15-ago-2026)

> **Entrega:** `interno/utils.js` v1.8 + `interno/documentos.html` (nuevo) +
> `interno/prompt-libretas.md` (nuevo).
> **Acción manual pendiente en su momento: publicar el bloque `documentos` de las reglas.**
> Está en las v0.6 publicadas (§5.4).

- **Permiso `documentos`** y su ítem de navegación.
- **Búsqueda por aproximación de identificadores** (motor, chasis, matrícula):
  `canonizar()`, `plegar()` y `buscarIdentificador()`. Viven en el núcleo porque los van a
  usar dos pantallas: `documentos.html` y, cuando exista, el cruce contra las motos del
  inventario (§3.2).

> **Corrección v1.8.1 dentro de la misma tanda:** `renderNav` armaba la fila del avatar pero
> **no inyectaba su CSS** — solo lo hacía `mostrarCuenta`, o sea recién *después* de tocarlo.
> Resultado: un botón sin estilo, cuadrado, apilado debajo de la marca. **Los estilos de un
> componente se inyectan cuando se pinta, no cuando se usa.**

---

## v0.5.7 — La pantalla de usuarios se pone a la altura del catálogo (Tanda 14 · 14-ago-2026)

> **Entrega:** `interno/configuracion.html`. **No tocó el núcleo** — de ahí que no figure en
> la cabecera de `utils.js`.

Es la contracara de la tanda 13: aquella puso el catálogo `PERMISOS` en el núcleo, ésta hizo
la pantalla que lo usa.

- **Chips de permisos tildables uno por uno**, cada uno con su detalle escrito en castellano
  debajo — el límite del permiso se dice, no se deduce.
- **Presets de alta**, para que dar de alta a alguien sea un toque y no cinco.
- **"Usuarios administradores" pasa a llamarse "Usuarios del panel"**: desde la tanda 13 ya
  no son todos administradores, y el título viejo decía lo contrario de lo que pasa.
- Los estilos de los chips van **en la pantalla y no en `design-system.css`**: son de esta
  pantalla. Los globales del núcleo los inyecta `utils.js` (§7.7).

---

## v0.5.6 — El catálogo de permisos entra al núcleo (Tanda 13 · 8-ago-2026)

> **Entrega:** `interno/utils.js` v1.7 + esta edición del documento. En la misma sesión entró
> también `interno/prompt-libretas.md`.

- **`PERMISOS`: catálogo único**, con `puede()`, `esAdmin()`, los presets de alta y la
  navegación filtrada. **El catálogo vive en el núcleo y solo ahí**: lo leen la navegación,
  el editor de usuarios y las reglas de Firestore — que son las que de verdad los aplican.
  Un permiso que está en el catálogo pero no en las reglas **es decoración**: la interfaz
  esconde botones, el servidor es el que dice que no.
- **`crearCuentaAuth()`**: crea la cuenta de Auth desde el panel con una **instancia
  secundaria** de Firebase, para no perder la sesión propia.

## v0.5.5 — Salir del panel de verdad (Tanda 12 · 7-ago-2026)

> **Entrega:** `interno/utils.js` v1.6 + esta edición. Sin cambios de reglas ni de datos.
>
> **El síntoma era "no hay cómo cerrar sesión".** El diagnóstico fue otro: **sí había**,
> era el último ítem de la barra de navegación, y la barra scrollea horizontal. En un
> teléfono entran cinco ítems, así que "Salir" estaba fuera de pantalla desde la tanda 1.
> Un botón que existe pero no se ve no es un botón. De acá sale la regla §3.19.
>
> **Qué reemplaza a eso:** el avatar con las iniciales en la topbar abre una hoja de cuenta
> con el nombre, el mail, **Cerrar sesión** y **Reparar la app**. Patrón tomado de Casa
> Verde, donde nació por el mismo motivo.
>
> **Y lo que importa más que el botón:** `cerrarSesion` ahora **limpia la caché local**.
> La caché de Firestore es una por navegador; un `signOut` pelado deja los datos adentro y
> la próxima persona que entre en ese teléfono los hereda. El caso de uso que lo pidió es
> justo ese: salir para probar como comprador, o prestarle el teléfono a alguien.
>
> **"Reparar la app"** borra service workers, cachés y bases locales, sin tocar el
> servidor (§3.20). remateTaller es PWA instalable desde la tanda anterior: dentro de la
> app instalada no hay consola para borrar los datos del sitio.
>
> **Se cerró §12.13:** la autoprovisión muerta salió de `utils.js`. Ahora, si alguien entra
> con una cuenta de Auth sin ficha habilitada, ve un cartel que lo dice **y muestra su
> UID** para que un administrador lo dé de alta — antes rebotaba a `login.html` sin
> explicación, que se parece a una contraseña mal puesta.
>
> **Sumado al núcleo:** `escapar()` (había HTML armado a mano sin escapar) y `usuario()`,
> que devuelve la ficha en memoria y va a ser la base de los permisos de la tanda que viene.
>
> **Lo que esta tanda NO toca**, y está decidido en conversación pero sin escribir código:
> los permisos (`inventario` / `cobros` / `entregas` / `llaves` / `validar`, §12.12), el
> ciclo del precio con la bandeja de pendientes de tasar, y la digitalización de las
> libretas de propiedad con su búsqueda por aproximación. Las tres esperan turno.

## v0.5.4 — Reglas v0.4: autenticado deja de ser suficiente (Tanda 11 · 7-ago-2026)

> **Entrega:** `firestore.rules` (nuevo archivo en la raíz) + esta edición del documento.
> **Acción manual: pegar las reglas completas en la consola.** Sin eso, esta tanda no
> existe.
>
> ⚠️ **Corrección del 2026-09-07 — este registro decía algo que no pasó.** La mitad manual
> se hizo (las reglas se publicaron, y siguieron evolucionando hasta la v0.6). **El archivo
> nunca se subió al repositorio**: se declaró entregado acá, en el inventario §6 y en el
> mapa §2.1, y no existía. Se detectó al querer comparar lo publicado contra la copia y no
> encontrar copia. Es exactamente lo que §7.4 prohíbe —no se registra como entregado nada
> que no se haya entregado— y no se borra porque explica cómo se llega a creer que algo está
> hecho durante un mes. El archivo se creó el 2026-09-07 copiando el texto real de la
> consola, nunca reconstruyéndolo desde esta descripción.
>
> **Se cerró la verificación más vieja del proyecto.** Las v0.3 estaban publicadas de
> verdad. El registro decía la verdad; lo que faltaba era mirar. Queda como lección al
> revés: el problema no era la regla, era que nadie había abierto la consola en dos meses.
>
> **Y al mirarlas apareció algo peor que lo que se buscaba.** Las v0.3 autorizaban con
> `request.auth != null` y nada más. Dos consecuencias que no estaban escritas en ningún
> lado: desactivar a un usuario le cortaba el panel pero **no los datos**, y `usuarios`
> era escribible por cualquiera con sesión, así que el rol —que estaba por convertirse en
> el eje de los permisos— vivía en un documento que su propio dueño podía editar. Es el
> error clásico del esquema de roles en documentos, y estaba a una tanda de distancia de
> importar de verdad.
>
> **Qué hace la v0.4:** saca el catch-all y pasa a **default deny** (§5.3), cierra
> `usuarios` a los admin con la prohibición de auto-desactivarse y auto-promoverse escrita
> en la regla, y exige **usuario activo** —no solo autenticado— en toda escritura de
> administración (§5.6).
>
> **Efecto colateral buscado:** al sacar el catch-all, `metodosPago` quedó sin regla y hubo
> que escribirle la suya. Vivía de la barredora desde la tanda 6 sin que nadie lo supiera.
> Es el argumento entero a favor del default deny.
>
> **Y uno no buscado, que queda anotado:** la autoprovisión de `utils.js` deja de poder
> escribir (§5.7). Es correcto que no pueda —si el cliente crea su propia ficha, el agujero
> vuelve—, no rompe nada hoy porque los dos administradores ya tienen documento, y el
> camino de alta que ya existe en `configuracion.html` es el bueno. Limpiar ese bloque
> muerto queda como §12.13.
>
> **Decisión de arquitectura, para no repetirla:** el rol se queda en el documento por
> ahora. Las **custom claims** son gratis en las reglas y son lo recomendado cuando el rol
> casi no cambia, pero necesitan Admin SDK, o sea servidor. El día que exista la función de
> Netlify de las notificaciones, ese es el momento de mudarlo.
>
> **También quedó descartado por escrito** darle cuenta de Auth al comprador (§12.14): la
> llave ya es la credencial y la regla ya la valida en el servidor.

## v0.5.3 — El icono, y la capa PWA sale de la sombra (Tanda 10 · 7-ago-2026)

> **Entrega:** los siete archivos de `interno/icons/` + `icon.svg` + esta edición del
> documento.
>
> **El icono.** El anterior era un signo abstracto. El nuevo es literal: **un martillo de
> rematador cuyo mango es una llave mecánica**, golpeando la base — el remate y el taller
> en un solo dibujo. La primera versión tenía la cabeza y el mango en ángulos parecidos y
> se fundían en un bulto que no se leía como martillo; la que quedó respeta la orientación
> del ícono `gavel` de la topbar (cabeza arriba a la derecha, base abajo a la izquierda) y
> pone la boca de la llave en el extremo del mango, donde se distingue incluso a 32px.
> Nace `icon.svg` como fuente de verdad (§3.18), que antes no existía: los PNG estaban
> sueltos, sin nada de dónde regenerarlos.
>
> **Dos correcciones técnicas del set:** el maskable pasa a ir **a sangre**, sin esquinas
> redondeadas propias — el anterior las traía y, con máscara cuadrada, Android dejaba las
> esquinas transparentes. Y los favicon de 16 y 32 usan una variante simplificada, sin el
> hueco de la boca, que a ese tamaño se empasta y ensucia la silueta.
>
> **La capa PWA estaba sin documentar.** Al cargar el repositorio completo aparecieron
> `sw.js`, `manifest.webmanifest`, `interno/icons/`, el `theme-color` y los links de
> favicon en las ocho páginas internas: **nada de eso figuraba en el briefing**. Ahora está
> en §2, en §2.1 y en el inventario de §6. Es exactamente el fósil que este documento viene
> a evitar, y apareció en la primera revisión contra el repo de verdad.
>
> **Decisión tomada: la PWA es del panel, no del sitio público** (§3.17 nueva). Ya estaba
> bien resuelto sin saberlo — `sw.js` vive en `interno/` y lo registran solo las páginas de
> ahí, así que su alcance nunca toca el catálogo del comprador. Queda escrito para que no
> se "arregle" por descuido: al comprador que entra una vez con una llave que vence,
> instalar la app no le sirve, y un catálogo cacheado muestra stock que ya no existe.
>
> **También se cerró §12.2:** la URL es `https://rematetaller.github.io/remate/` (usuario
> `rematetaller`, repo `remate`). Queda pendiente solo el dominio propio.
>
> **Tres cosas que la revisión encontró y esta tanda NO toca**, para no mezclar asuntos:
> las páginas públicas sin favicon ni `theme-color` (§12.3), el `CACHE_NAME` al que le
> falta una letra (§12.4) y las transformaciones de entrega de Cloudinary (§12.5).
>
> **Y sigue arriba de todo, sin confirmar, lo mismo de siempre: las reglas v0.3** (§11.1).

## v0.5.2 — El documento único entra al repositorio (Tanda 9 · 7-ago-2026)

> **Sin cambios de código, sin cambios de reglas.** Esta tanda entrega un solo archivo:
> `interno/REMATETALLER-DOCUMENTACION.md`.
>
> **La decisión.** Los tres documentos que Casa Verde tiene separados —convenciones,
> briefing y guía del sitio público— acá nacen juntos en un archivo, porque el proyecto es
> chico y porque el objetivo es subirlo de una vez al conocimiento y al repositorio. Hasta
> hoy había un solo documento, el Master Briefing, que mezclaba **tres cosas distintas**:
> las reglas que no cambian, el estado actual y la historia. Con ocho tandas ya se notaba
> el costo: las convenciones estaban repartidas entre una lista al final de §6 y frases
> sueltas del registro de cambios, y las verificaciones pendientes vivían al lado de los
> pendientes de producto, como si fueran lo mismo.
>
> **Qué se agregó y no existía antes:**
> · **Libro 1 · §3 · reglas de código numeradas** (3.1 a 3.16). Estaban dispersas: la
>   prohibición de `orderBy` por `nombre`, el `serverTimestamp()` que no sirve dentro de un
>   array, el `<summary>` que se come el toque, `iniciarAyuda` después del saludo. Ahora
>   tienen número y se pueden citar.
> · **§10 · FLUJOS** — los seis procesos escritos de punta a punta, cada uno con **qué NO
>   hace** y con la línea *"dónde se muestra"*, que es la lista de pantallas a revisar
>   cuando el proceso cambie (§8.6). Esta sección es la que Casa Verde tuvo que inventar
>   cuarenta tandas tarde, después de descubrir tres pantallas describiendo un modelo que
>   había cambiado y que nadie había notado.
> · **§9 · trampas conocidas y lo que no se hace** — separando el síntoma ("el comprador no
>   ve el catálogo") de la causa ("las reglas publicadas no son las escritas").
> · **§8.6 nueva** — cambiar un estado obliga a actualizar el texto de la ayuda que lo
>   explica. Con la ayuda contextual dentro del sistema, un estado renombrado deja una
>   explicación falsa **adentro del producto**, no en un documento aparte.
> · **§5.5** — el día que exista un `config/integraciones` con claves, se excluye del
>   catch-all. Se escribe ahora, antes de que las notificaciones lo necesiten.
> · **Libro 3** — la guía del acceso público: la puerta, los tres textos editables, el
>   circuito de WhatsApp y el checklist antes de dar un cambio por publicado.
>
> **La contrapartida, dicha sin adornos:** GitHub Pages sirve los `.md` en texto plano, así
> que este archivo **es público**, con los mails y los `uid` de los dos administradores
> adentro. No es un agujero de seguridad —las reglas las aplica el servidor, no el
> secreto—, y esos datos ya estaban públicos en `utils.js` (`ADMINS_INICIALES`) desde antes.
> Es un dato personal expuesto que conviene saber que está expuesto.
>
> **Acción:** subir `interno/REMATETALLER-DOCUMENTACION.md`, sacar
> `Master_Briefing_remateTaller_v0_5_1.md` del conocimiento del proyecto y borrarlo del
> repositorio si estaba subido. **Un solo documento.**
>
> **Lo que sigue pendiente y esta tanda no toca:** las cuatro verificaciones de §11 —en
> especial **las reglas v0.3, que siguen sin confirmarse**— y los siete pendientes de §12,
> con las notificaciones a la cabeza.

## v0.5.1 — El visor de fotos a pantalla completa (11-jul-2026)

> `mostrarFoto(urls, indice)` en **utils.js v1.5**: overlay autoinyectado, navegación ‹ ›
> y contador cuando hay varias, cierra con × o tocando el fondo. Enganchado en
> **inventario v1.5** (miniaturas del formulario y foto de la tarjeta, frenando el toggle
> del `summary` — de acá sale la regla §3.12), **comprador v2.3** (la foto del catálogo
> abre todas las fotos del producto) y **ventas v2.2** (el detalle de artículo usa el visor
> en lugar de abrir una pestaña nueva).

## v0.5 — Tanda 8: el sistema se explica a sí mismo (11-jul-2026)

> **panel.html v1.1** — la ayuda pasa a contar la **visión general del sistema**, y la
> tarjeta **"El circuito completo"** reemplaza un texto de primeros pasos que estaba
> desactualizado. `iniciarAyuda` se llama **después** de setear el saludo, porque el saludo
> reemplaza el `h1` (§3.11).
> **comprador.html v2.2** — tarjeta desplegable **"¿Cómo comprar?"** con la guía del
> comprador: stepper, lote, propuesta, autoguardado, monedas separadas, envío y edición
> posterior. El comprador no tiene a quién preguntarle: o lo explica la página, o no se
> explica.

## v0.4.1 — Tanda 7: ayuda contextual en todo el panel (11-jul-2026)

> `iniciarAyuda(titulo, html)` + `mostrarAyuda` en **utils.js v1.4**, con estilos y modal
> autoinyectados **sin tocar `design-system.css`**: el "?" junto al `h1` abre el panel
> explicativo. Textos de estados y acciones en **pedidos v1.2, ventas v2.1, inventario
> v1.4, llaves v1.2 y configuracion v1.2**.
> **Objetivo declarado:** coherencia del sistema y **evitar errores de registro** cuando
> uno cobra y otro entrega.

## v0.4 — Tandas 5 y 6: el producto se parte en dos y nace el post-venta (11-jul-2026)

> **Tanda 5 · inventario.html v1.3** — formulario desplegable tras el botón "Agregar nuevo
> producto"; el producto pasa a tener **`nombre` + `descripcion`**, retrocompatible vía
> `nombreDe` (§3.6); tarjetas **colapsadas** con Editar / **Historial** (quién compró ese
> producto, leído desde `ventas`) / Eliminar. **comprador.html v2.1** muestra nombre +
> descripción y **guarda el nombre en `items.descripcion`** para no romper la
> compatibilidad de pedidos y ventas.
>
> **Tanda 6 · el post-venta · ventas.html v2.0** — pagos parciales (`pago.registros[]`),
> **estado derivado del saldo por moneda**, métodos de pago preseteados + agregables en el
> momento (nueva colección **`metodosPago`**, copiando el patrón de `categorias`), entrega
> con estados e historial de quién cambió qué, detalle de producto por ítem (fotos,
> descripción, **ubicación en el depósito**), filtros por pago y entrega, KPI **Por
> cobrar**. **pedidos.html v1.1** inicializa `pago` y `entrega` al validar **preservando lo
> que ya exista** (§3.4).
>
> **Decisión de fondo: el estado de pago se deriva, nunca se guarda** (§1.2, §3.5).

## v0.3.2 — Categorías borrables y errores de Cloudinary visibles (11-jul-2026)

> Botón de eliminar categoría, **solo si no tiene productos** (chequeo con
> `getCountFromServer`). Y los errores de subida de fotos pasan a mostrar **la causa que
> devuelve Cloudinary** en lugar del código HTTP: **eso permitió diagnosticar y resolver el
> preset en minutos**, después de que un "400" genérico lo hubiera tapado. De acá sale la
> regla §3.10. **utils.js v1.3, inventario.html v1.2.**

## v0.3.1 — Cámara directa y fotos livianas (11-jul-2026)

> Botones separados de **cámara directa** (`capture="environment"`) y **galería**;
> redimensionado a **máx. 800px** para productos, criterio heredado de las facturas de Casa
> Verde. `subirFoto` acepta `maxLado` (default 2000). **utils.js v1.2, inventario.html
> v1.1.**

## v0.3 — Tanda 3: el circuito completo, de punta a punta (11-jul-2026)

> Inventario; **comprador v2** (catálogo completo, carrito con autoguardado, lote +
> propuesta, totales por moneda, envío); **pedidos** (edición y validación, con descuento
> de stock y snapshot en `ventas`); **ventas** (historial + KPIs); **llaves v1.1**
> (historial de compras por comprador); **configuracion v1.1** (gestión de usuarios).
> **Reglas de Firestore v0.3**, con validación de llave **server-side**.
>
> **Tres decisiones estructurales que siguen vigentes:** catálogo de **lectura pública**
> con el filtrado en la interfaz (§5.1); **un pedido por llave**, con ID determinístico; y
> **totales siempre separados por moneda**.

## v0.2 — Tandas 1 y 2: la base (11-jul-2026)

> Base del panel, acceso público con llaves, generador de llaves, configuración pública
> editable.

## v0.1 — Borrador inicial (11-jul-2026)

> El objetivo del negocio y el modelo de datos, escritos antes de la primera línea de
> código.

---
---

# LIBRO 3 · GUÍA DEL ACCESO PÚBLICO

### v1.0 · agosto 2026

Todo lo que pasa **antes** de que el comprador tenga acceso, y todo lo que ve mientras lo
tiene. Esta guía manda sobre los dos archivos de la raíz; el Libro 1 manda sobre el panel.

---

## 1 · Qué es y qué no es

**Es** una puerta con una sola pregunta: *¿tenés una llave válida?* Nada más.

**No es** un sitio institucional, ni una tienda, ni tiene portada, ni catálogo abierto, ni
buscador público, ni SEO. **Y no debería tenerlo:** el negocio es vaciar un depósito de
restos y saldos sin documentación, que solo puede venderse entre particulares. La
discreción no es una decisión de diseño, es el modelo del negocio.

**No hay registro de compradores.** No hay cuenta, ni contraseña, ni recuperación de
contraseña, ni mail de confirmación. Hay una llave que alguien mandó por WhatsApp.

---

## 2 · Los archivos

| Archivo | Qué hace |
|---|---|
| `/index.html` | La puerta. Toma la llave del parámetro `?llave=CODIGO` o del campo manual, la valida con `validarLlave` y manda a `comprador.html?llave=…` — o muestra el aviso con el botón de WhatsApp |
| `/comprador.html` | El catálogo y el carrito. Solo se llega con llave válida (F3) |

**Ninguna de las dos tiene manifest ni service worker, y es la decisión** (§3.17). Sí les
faltan el favicon y el `theme-color`, que sí corresponden: hoy la puerta y el catálogo
aparecen en la pestaña sin icono (§12.3).

**Cargan del panel solo lo compartido:** `interno/design-system.css` por `<link>` y
`interno/utils.js` por `import './interno/utils.js'`. **No importan nada más de
`interno/`** y no dependen de que exista una sesión: si el comprador tuviera que
autenticarse, no habría llaves.

**Las dos llevan el `<link>` de Material Icons antes del CSS** (§3.14). Falta uno solo y la
puerta aparece con los nombres de los íconos escritos en texto — en la primera pantalla que
ve un desconocido.

---

## 3 · Lo que lee sin sesión

`llaves/{codigo}` (**`get` puntual, nunca `list`**), `config/publico`, `categorias` y
`productos`. Escribe únicamente en `pedidos/ped-<codigo>`, y solo si la llave está vigente
y el pedido está `abierto` o `enviado`. Todo eso lo garantizan las reglas de §5.4, **no la
interfaz**.

> Si el comprador entra y ve un catálogo vacío, con el panel funcionando bien: **son las
> reglas** (§11.1). Es el error más caro del proyecto hasta hoy, porque no se parece a un
> error.

---

## 4 · Los textos editables — `config/publico`

Se editan desde `configuracion.html`, sin tocar código. Son la voz del negocio con un
desconocido, así que se escriben en rioplatense y con nombre y apellido de persona, no de
sistema.

| Campo | Cuándo se muestra |
|---|---|
| `nombreContacto` | Quién firma el mensaje de WhatsApp |
| `telefonoWhatsapp` | El número al que va el botón de contacto |
| `mensajeBienvenida` | Al entrar con una llave válida |
| `mensajeVencido` | Llave vencida o revocada |
| `mensajeSinLlave` | Llave inexistente, mal escrita, o entrada sin código |
| `mensajePrecargado` | El texto que el administrador manda junto con el link, al crear la llave (F2) |

Quedan registrados `actualizadoEn` y `actualizadoPor`: es un dato público y conviene saber
quién lo cambió.

**Los tres mensajes de error son tres, no uno.** "No pudimos validar tu acceso" no le sirve
a nadie: **vencida** se resuelve pidiendo otra, **mal escrita** se resuelve mirando el
código, y son conversaciones distintas por WhatsApp.

---

## 5 · El circuito de WhatsApp

WhatsApp es el único canal con el comprador, en las dos direcciones:

1. **De salida** — al crear la llave, `llaves.html` arma el mensaje con
   `mensajePrecargado` + el link `URL/?llave=CODIGO` y abre WhatsApp.
2. **De entrada** — cuando la llave no sirve, la puerta muestra el botón que abre WhatsApp
   contra `telefonoWhatsapp`, firmado por `nombreContacto`.

**Qué NO hace este circuito**
- **No avisa a los administradores cuando llega un pedido.** Hoy hay que abrir el panel.
  Es el pendiente §12.1 (EmailJS + CallMeBot vía Netlify).
- **No manda nada automático al comprador**: ni confirmación de pedido, ni recibo, ni aviso
  de que la llave está por vencer.
- **No verifica el teléfono.** El de la llave es un dato de contacto, no una credencial: la
  credencial es el código.

---

## 6 · El código de la llave

Ocho caracteres, **sin caracteres ambiguos** (nada de confundir 0 con O ni 1 con l): está
pensado para que alguien lo lea de una pantalla y lo escriba en otra, o lo dicte por
teléfono.

**El código es la credencial.** Por eso `llaves` **nunca** se puede listar sin sesión
(§5.1): poder listarlas sería publicar todas las credenciales de una vez. Y por eso el link
se manda por WhatsApp a un teléfono concreto, no se publica en ningún lado.

---

## 7 · Despliegue

**GitHub Pages, directo desde el repositorio.** No hay build, ni Actions, ni
`package.json`: **lo que se sube queda en vivo**. No hay etapa intermedia donde revisar,
así que el checklist de abajo no es burocracia — es la única revisión que existe.

**La URL es `https://rematetaller.github.io/remate/`** — usuario `rematetaller`, repo
`remate`, la parte pública en la raíz y el panel en `/interno/`. Falta solo decidir el
dominio propio (§12.2); cuando se decida hay que revisar todo lo que arma links absolutos,
empezando por el mensaje precargado de WhatsApp, que lleva la URL adentro.

---

## 8 · Checklist antes de dar por publicado un cambio en la parte pública

1. Abrir la puerta **con un link de llave válida**, en un navegador donde no haya sesión de
   administrador (otro navegador, o ventana privada). Probar logueado no prueba nada: el
   administrador pasa por las reglas del panel.
2. Probar los **tres** casos de llave que no sirve: vencida, revocada e inexistente. Que
   cada uno muestre su texto y que el botón de WhatsApp abra el número correcto.
3. En el catálogo: que se vean **solo las categorías de esa llave** y **solo lo que tiene
   stock**.
4. Agregar algo al carrito, **cerrar la pestaña y volver a entrar**: el autoguardado tiene
   que devolver el carrito como estaba.
5. Probar **lote completo** y **proponer precio** en un producto que tenga `precioLote`, y
   en uno que no lo tenga.
6. Que la barra de totales muestre **UYU y USD separados** y que ninguno de los dos quede
   tapado por el teclado ni por el borde de la pantalla.
7. Tocar una foto: tiene que abrir el visor a pantalla completa, no una pestaña nueva.
8. Enviar el pedido y verificar que aparece en `pedidos.html` como **enviado**.
9. Volver a entrar con la misma llave: el comprador tiene que **poder seguir editando**.

---

## 9 · Deuda conocida de la parte pública

1. **No hay aviso a los administradores cuando llega un pedido** (§12.1). Es la única pieza
   que falta para que el circuito no dependa de que alguien abra el panel.
2. **Sin favicon ni `theme-color`** en las dos páginas públicas (§12.3), y **dominio
   propio sin decidir** (§12.2).
3. **Una llave, un pedido.** Si el comprador quiere volver a comprar hay que generar otra
   llave, y la anterior queda en su historial. Es la decisión (F2), pero si se vuelve
   incómoda, el lugar de la discusión es §12.6.
4. **La puerta no tiene ayuda propia** (§12.7): hoy los tres textos editables cubren los
   casos. Si empiezan a llegar preguntas por WhatsApp que los textos ya contestan, es señal
   de que hace falta.
5. **Sin traducción, sin idioma alternativo, sin accesibilidad auditada.** Nada de eso está
   en el alcance, y conviene que quede escrito para que nadie lo descubra como si fuera un
   olvido.
