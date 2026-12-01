# Guía de Prompts Modulares y Context Slicing — El Rey de los Churros

Esta guía define el orden recomendado de construcción, los archivos exactos que debes adjuntar en cada conversación (sin contaminar el contexto con código interno de otros módulos) y el prompt listo para copiar y pegar.

## Reglas de oro antes de iniciar cada chat

1. **Un chat = un módulo:** Abre una conversación limpia por cada paso para que la IA mantenga máxima precisión y respete el límite de **150 líneas por archivo**.
2. **Cero acoplamiento cruzado:** Nunca adjuntes carpetas internas (`ui/`, `logic/`, `data/`) de otro módulo; adjunta únicamente sus contratos en `src/contracts/` y los componentes compartidos de `src/shared/`.
3. **Al terminar cada chat:** Extrae el `.zip` generado en la raíz de tu proyecto, actualiza `docs/00-INDEX.md` marcando `[x]` en el módulo terminado y verifica con `npm run build` que no haya errores de compilación antes de pasar al siguiente chat.

---

## Paso 1: `esqueleto` (Base compartida del proyecto)

### Qué archivos adjuntar en este chat
- `AGENTS.md`
- `docs/00-INDEX.md`
- `docs/01-RULES.md`
- `docs/02-DESIGN-TOKENS.md`
- `src/contracts/events.contract.ts`
- `package.json`

### Prompt para copiar y pegar
```markdown
Trabajaremos con la skill `new-proj-modern-web-with-ia` en modo construccion aislada.

**Modulo objetivo:** `esqueleto` (Base compartida del proyecto)

**Instruccion:** Construye unicamente la base compartida del proyecto en Astro ^7.4.14:
1. Configuracion de Tailwind CSS v4 (`@tailwindcss/vite`) enlazada a `src/shared/styles/tokens.css` con soporte completo para `data-theme="mostaza | cafe | crema"`, tipografias `Bricolage Grotesque`, `Plus Jakarta Sans` y `JetBrains Mono`, y utilidades Neo-brutalistas (borde `2.5px` y sombra dura `4px 4px 0px`).
2. Bus de eventos tipado en `src/shared/event-bus.ts` implementando `src/contracts/events.contract.ts`.
3. Componentes base reutilizables en `src/shared/ui/`:
   - `SmartVideo.astro` (soporte `.webm` + `.mp4`, `poster` `.webp`, `muted`, `playsinline`, `IntersectionObserver` y fallback para `prefers-reduced-motion`).
   - `SurfaceCard.astro` (tarjeta Bento Neo-brutalista con borde y sombra dura usando tokens).
   - `BrandLogo.astro` (alterna automaticamente entre `/logos/logo-mostaza.png`, `/logos/logo-cafe.png` y `/logos/logo-crema.png` segun el `data-theme` activo).
   - `ThemeSwitcher.tsx` (isla Preact discreta para probar las 3 paletas en vivo).
4. Wrappers ligeros de animacion en `src/shared/motion/` respetando `prefers-reduced-motion`.
5. Layout base `src/layouts/BaseLayout.astro` (con Header flotante y Footer tri-cromaticos) y pagina `src/pages/index.astro` con los slots listos para conectar los 5 modulos, mas archivos de respaldo iniciales en `src/data/` (`carros.json`, `sabores.json`, `ritual.json`, `negocio.json`) con datos realistas de Chile (4 carros con `whatsappPhone` individual en formato `569XXXXXXXX`).

Respeta el limite estricto de 150 lineas por archivo, cero colores hex/rgb fuera de `tokens.css`, y entrega todo el codigo nuevo en un archivo `.zip` listo para extraer en la raiz del proyecto, mas un patch de maximo 5 lineas para marcar `esqueleto` como completado en `docs/00-INDEX.md`.
```

---

## Paso 2: `churro-3d` (Escena 3D Procedural en Three.js)

### Qué archivos adjuntar en este chat
- `AGENTS.md`
- `docs/00-INDEX.md`
- `docs/01-RULES.md`
- `docs/02-DESIGN-TOKENS.md`
- `docs/features/churro-3d.md`
- `src/contracts/churro-3d.contract.ts`
- `src/contracts/events.contract.ts`
- `src/shared/styles/tokens.css`
- `src/shared/event-bus.ts`

### Prompt para copiar y pegar
```markdown
Trabajaremos con la skill `new-proj-modern-web-with-ia` en modo construccion aislada.

**Modulo objetivo:** `churro-3d`

**Instruccion:** Implementa el modulo `src/features/churro-3d/` (`ui/`, `logic/`, `data/`, `index.ts`) cumpliendo estrictamente `docs/features/churro-3d.md` y `src/contracts/churro-3d.contract.ts`:
1. En `logic/churroGeometry.ts`, crea la geometria procedural en Three.js de un churro estriado (seccion transversal en estrella de 8 puntas extruida sobre curva suave) con nucleo interior de relleno y chispitas instanciadas sobre la superficie, sin depender de archivos `.glb` externos.
2. En `logic/churroMaterials.ts`, genera materiales procedurales en canvas para masa dorada crocante con brillo de cristales de azucar flor, relleno interior intercambiable (`azucar-flor`, `manjar`, `nutella`) y chispitas opcionales (`ninguna`, `colores`, `chocolate`), cuidando la liberacion de memoria (`dispose()`).
3. En `ui/ChurroCanvas.tsx` y `ui/ChurroControls.tsx`, crea la isla Preact (`client:visible`) con fondo transparente, rotacion vinculada al scroll del Hero y al arrastre tactil/mouse, selector flotante Neo-brutalista para cambiar la version y chispitas gratis emitiendo `churro3d:toppingChanged` en `event-bus.ts`, y fallback estatico `.webp` si WebGL falla o si `prefers-reduced-motion: reduce` esta activo.
4. Exporta la fachada publica en `src/features/churro-3d/index.ts`.

Respeta el limite de 150 lineas por archivo, cero colores hex/rgb hardcodeados en UI (usa tokens de `tokens.css`), y entrega todo en un `.zip` listo para extraer en la raiz del proyecto mas el patch de `docs/00-INDEX.md`.
```

---

## Paso 3: `hero-scrollytelling` (Hero inmersivo + Ritual del Churro)

### Qué archivos adjuntar en este chat
- `AGENTS.md`
- `docs/00-INDEX.md`
- `docs/01-RULES.md`
- `docs/02-DESIGN-TOKENS.md`
- `docs/features/hero-scrollytelling.md`
- `src/contracts/hero-scrollytelling.contract.ts`
- `src/contracts/churro-3d.contract.ts`
- `src/contracts/events.contract.ts`
- `src/shared/ui/SmartVideo.astro`
- `src/shared/ui/SurfaceCard.astro`
- `src/shared/motion/` (archivos creados en el esqueleto)
- `src/data/ritual.json`
- `src/pages/index.astro`

### Prompt para copiar y pegar
```markdown
Trabajaremos con la skill `new-proj-modern-web-with-ia` en modo construccion aislada.

**Modulo objetivo:** `hero-scrollytelling`

**Instruccion:** Implementa el modulo `src/features/hero-scrollytelling/` (`ui/`, `logic/`, `data/`, `index.ts`) cumpliendo `docs/features/hero-scrollytelling.md` y `src/contracts/hero-scrollytelling.contract.ts`:
1. Crea el Hero a pantalla completa (`100svh`, `data-theme="mostaza"`) con `<SmartVideo>` silencioso de fondo, overlay de contraste legible, titular display en `Bricolage Grotesque`, dos botones Neo-brutalistas (`#radar-carros` y `#pedidos-eventos`) y el contenedor donde se monta `churro-3d` (importando unicamente desde `src/features/churro-3d/index.ts`).
2. Crea la seccion "El Ritual del Churro" (`data-theme="cafe"`) con 3 capitulos Bento narrativos alimentados desde `src/data/ritual.json`, usando `<SmartVideo>`, `<SurfaceCard>` y los wrappers de `src/shared/motion/`.
3. Conecta el modulo en `src/pages/index.astro` dentro de su slot correspondiente.

Respeta el limite de 150 lineas por archivo, cero colores hardcodeados fuera de `tokens.css`, y entrega el resultado en un `.zip` listo para extraer en la raiz del proyecto mas el patch para `docs/00-INDEX.md`.
```

---

## Paso 4: `vitrina-sabores` (Catálogo Bento con micro-videos)

### Qué archivos adjuntar en este chat
- `AGENTS.md`
- `docs/00-INDEX.md`
- `docs/01-RULES.md`
- `docs/02-DESIGN-TOKENS.md`
- `docs/features/vitrina-sabores.md`
- `src/contracts/vitrina-sabores.contract.ts`
- `src/contracts/events.contract.ts`
- `src/shared/ui/SmartVideo.astro`
- `src/shared/ui/SurfaceCard.astro`
- `src/shared/event-bus.ts`
- `src/data/sabores.json`
- `src/pages/index.astro`

### Prompt para copiar y pegar
```markdown
Trabajaremos con la skill `new-proj-modern-web-with-ia` en modo construccion aislada.

**Modulo objetivo:** `vitrina-sabores`

**Instruccion:** Implementa el modulo `src/features/vitrina-sabores/` (`ui/`, `logic/`, `data/`, `index.ts`) cumpliendo `docs/features/vitrina-sabores.md` y `src/contracts/vitrina-sabores.contract.ts`:
1. Carga los productos desde `src/data/sabores.json` mediante el repositorio en `data/`.
2. Construye la vitrina en grilla Bento Neo-brutalista (`data-theme="crema"`) con filtro por categorias (`Todos`, `Espanoles`, `Rellenos`), selector de chispitas gratis en los rellenos, tarjetas destacadas con micro-video silencioso via `<SmartVideo>` y precios en CLP formateados con `JetBrains Mono` (`tabular-nums`).
3. Al pulsar "Agregar al pedido" en cualquier producto, emite `vitrina:productoAgregado` en `src/shared/event-bus.ts` con confirmacion visual tactil en la tarjeta.
4. Contempla los 5 estados (ideal, vacio si un filtro no tiene resultados, carga, fallback de poster si falla video) y conecta el modulo en `src/pages/index.astro`.

Respeta el limite de 150 lineas por archivo, cero colores fijos fuera de `tokens.css`, y entrega todo en un `.zip` listo para extraer en la raiz del proyecto mas el patch de `docs/00-INDEX.md`.
```

---

## Paso 5: `radar-carros` (Mapa Leaflet + Google Sheets de los 4 carros)

### Qué archivos adjuntar en este chat
- `AGENTS.md`
- `docs/00-INDEX.md`
- `docs/01-RULES.md`
- `docs/02-DESIGN-TOKENS.md`
- `docs/features/radar-carros.md`
- `src/contracts/radar-carros.contract.ts`
- `src/contracts/events.contract.ts`
- `src/shared/ui/SurfaceCard.astro`
- `src/shared/event-bus.ts`
- `src/data/carros.json`
- `src/pages/index.astro`

### Prompt para copiar y pegar
```markdown
Trabajaremos con la skill `new-proj-modern-web-with-ia` en modo construccion aislada.

**Modulo objetivo:** `radar-carros`

**Instruccion:** Implementa el modulo `src/features/radar-carros/` (`ui/`, `logic/`, `data/`, `index.ts`) cumpliendo `docs/features/radar-carros.md` y `src/contracts/radar-carros.contract.ts`:
1. En `data/sheetsCarrosRepository.ts`, implementa la lectura desde Google Sheets (`import.meta.env.PUBLIC_CARROS_SHEET_URL` en formato CSV/JSON publicado) con timeout de 4 segundos, sanitizacion de campos y fallback automatico a `src/data/carros.json`.
2. Asegura que cada uno de los 4 carros conserve su propio `whatsappPhone` independiente y validado (`569XXXXXXXX`).
3. Construye la vista Split Bento (`data-theme="mostaza"`, id `radar-carros`): mapa interactivo Leaflet (`client:visible`) con pines personalizados de marca y limpieza `.remove()` al desmontar, junto a las 4 tarjetas Bento con badge de estado (`abierto`, `preparacion`, `cerrado`), horario, enlaces externos "Como llegar" (Google Maps y Waze) y boton para seleccionar el carro.
4. Al seleccionar un carro, centra el mapa y emite `carros:carroSeleccionado` con su `whatsappPhone` especifico en `src/shared/event-bus.ts`. Conecta el modulo en `src/pages/index.astro`.

Respeta el limite de 150 lineas por archivo, cero colores fijos fuera de `tokens.css`, y entrega todo en un `.zip` listo para extraer en la raiz del proyecto mas el patch de `docs/00-INDEX.md`.
```

---

## Paso 6: `pedidos-eventos` (Pedido por WhatsApp del carro + Cotizador de Eventos)

### Qué archivos adjuntar en este chat
- `AGENTS.md`
- `docs/00-INDEX.md`
- `docs/01-RULES.md`
- `docs/02-DESIGN-TOKENS.md`
- `docs/features/pedidos-eventos.md`
- `src/contracts/pedidos-eventos.contract.ts`
- `src/contracts/radar-carros.contract.ts`
- `src/contracts/vitrina-sabores.contract.ts`
- `src/contracts/events.contract.ts`
- `src/shared/ui/SurfaceCard.astro`
- `src/shared/event-bus.ts`
- `src/data/carros.json`
- `src/data/sabores.json`
- `src/data/negocio.json`
- `src/pages/index.astro`

### Prompt para copiar y pegar
```markdown
Trabajaremos con la skill `new-proj-modern-web-with-ia` en modo construccion aislada.

**Modulo objetivo:** `pedidos-eventos`

**Instruccion:** Implementa el modulo `src/features/pedidos-eventos/` (`ui/`, `logic/`, `data/`, `index.ts`) cumpliendo `docs/features/pedidos-eventos.md` y `src/contracts/pedidos-eventos.contract.ts`:
1. **Flujo A — Pedido anticipado por carro (`data-theme="cafe"`, id `pedidos-eventos`):**
   - Escucha `vitrina:productoAgregado` y `carros:carroSeleccionado` desde `event-bus.ts` (y sincroniza estado en `sessionStorage` para no perder el pedido al navegar).
   - Permite sumar/restar productos, seleccionar obligatoriamente uno de los 4 carros de retiro (mostrando su direccion, estado y numero destino), ingresar nombre y hora estimada de retiro.
   - Al confirmar, valida campos y abre `https://wa.me/<carro.whatsappPhone>?text=<mensaje>` enviando el pedido exclusivamente al WhatsApp del carro elegido.
2. **Flujo B — Cotizador de eventos y cumpleanos:**
   - Formulario Neo-brutalista con tipo de evento (`cumpleanos`, `matrimonio`, `corporativo`, `otro`), fecha, comuna, cantidad estimada de invitados, nombre y telefono, que arma el mensaje y lo dirige al WhatsApp central de eventos definido en `src/data/negocio.json`.
3. Incluye una barra o boton flotante compacto en movil/escritorio cuando el pedido tenga productos agregados y conecta el modulo en `src/pages/index.astro`.

Respeta el limite de 150 lineas por archivo, cero colores fijos fuera de `tokens.css`, y entrega todo en un `.zip` listo para extraer en la raiz del proyecto mas el patch final para `docs/00-INDEX.md`.
```
