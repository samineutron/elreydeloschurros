# El Rey de los Churros — Índice para Agentes IA (`index.md`)

> **Instrucción para agentes IA:** Lee este archivo **primero** al iniciar cualquier conversación nueva en este proyecto. Usa las tablas de abajo para ir directo al archivo que necesitas sin re-escanear todo el repositorio, salvo que el usuario pida explícitamente una auditoría completa archivo por archivo. Actualiza este archivo cada vez que crees, muevas, elimines archivos o cambies dependencias clave (ej. tipografías, contratos o tokens).

## 1. Resumen y Stack

Landing inmersiva para **El Rey de los Churros (Chile)**: muestra un churro 3D procedural interactivo, un ritual de preparación en 3 tiempos, vitrina de sabores en CLP, radar de carros en vivo sincronizado desde Google Sheets y flujos de pedido anticipado por WhatsApp individual de cada carro + cotización de eventos.

- **Stack:** Astro (`^7.5.2`), Tailwind CSS v4 (`@tailwindcss/vite`), Preact (`@astrojs/preact`), Three.js (`^0.174.0`), Leaflet (`^1.9.4`), GSAP (`^3.12.7`) + Lenis (`^1.2.3`), Lucide (`lucide-preact`), `@fontsource-variable/urbanist`.
- **Tipografía:** Títulos (`--font-display`) y cuerpo (`--font-sans`) en `Urbanist Variable` (descargada y autoalojada localmente vía `@fontsource-variable/urbanist`, pesos 100–900, subsets `latin` + `latin-ext`); números, precios CLP, horarios y coordenadas (`--font-mono`) en `JetBrains Mono`.
- **Estilo visual:** 3D / Scrollytelling + Bento Neo-brutalista cálido con bandas alternadas (`data-band="mostaza | cafe | crema"`).
- **Motor requerido:** Node.js `>= 22.23.4`.

## 2. Comandos Clave (`package.json`)

| Comando | Qué hace |
| :--- | :--- |
| `npm run dev` | Servidor de desarrollo Astro en `localhost:4321`. |
| `npm run build` | Compila el sitio estático de producción en `dist/`. |
| `npm run preview` | Sirve el build generado en `dist/`. |
| `npm run sync:carros` | Ejecuta `scripts/sync-carros.mjs` para actualizar `src/data/carros.json` desde `PUBLIC_CARROS_SHEET_URL`. |
| `npm run check` | Valida tipos TypeScript (`tsc --noEmit`). |
| `npm run verify:rules` | Verifica límite `<= 150` líneas, ausencia de hex/rgb en UI y aislamiento SOLID entre features. |
| `npm test` | Ejecuta los 14 tests unitarios (`tests/*.test.mjs`) con `tests/ts-loader.mjs`. |

## 3. Reglas Críticas de Arquitectura

Verificado automáticamente por `scripts/verify-rules.mjs` (fuentes: `AGENTS.md`, `docs/01-RULES.md`):

- **Límite `<= 150` líneas:** Ningún archivo `.astro`, `.ts`, `.tsx` o `.css` dentro de `src/` puede superar las 150 líneas. Si crece, divídelo en submódulos antes de editar.
- **Cero colores hex/rgb hardcodeados:** Prohibidos en `/ui/`, `src/layouts/` y `src/pages/` fuera de `src/shared/styles/tokens.css`. Usa solo tokens semánticos (`bg-section`, `bg-surface`, `text-ink`, `bg-accent-secondary`, etc.).
- **Aislamiento SOLID por feature:** Cada módulo vive en `src/features/<modulo>/` con `ui/`, `logic/`, `data/` e `index.ts`. Prohibido importar internals (`ui/`, `logic/`, `data/`) de otro módulo; la comunicación ocurre vía `src/contracts/`, `src/shared/event-bus.ts` y `src/shared/app-store.ts`.
- **Enrutamiento WhatsApp individual:** Cada uno de los 4 carros tiene su propio `whatsappPhone` (`569XXXXXXXX`). Los pedidos anticipados **siempre** se enrutan al WhatsApp del carro seleccionado. Las cotizaciones de eventos van al `whatsappEventos` central en `src/data/negocio.json`.
- **Multimedia y 3D:** Videos propios siempre con `<SmartVideo>` (`.webm` + `.mp4`, sin audio, `poster` `.webp`, lazy loading con `IntersectionObserver`). Respetar `prefers-reduced-motion` (`src/shared/motion/`). Instancias WebGL/Leaflet se montan en cliente (`client:visible`) con limpieza `.dispose()` / `.remove()`.
- **Mobile-first y accesibilidad:** Diseñar desde 360px, controles táctiles mínimos `44x44px`, contraste WCAG AA y sanitización de datos desde Google Sheets.

## 4. Guía Rápida — Dónde Editar Según la Tarea

| Quiero cambiar… | Archivo(s) exacto(s) |
| :--- | :--- |
| Tipografía, paleta de marca y tokens CSS | `src/shared/styles/tokens.css`, `src/layouts/BaseLayout.astro`, `docs/02-DESIGN-TOKENS.md` |
| Estilos base, botones `.nb-btn`, tarjetas `.nb-card*`, skip-link | `src/shared/styles/base.css` |
| Header, links de navegación, Footer y lista viva de carros en footer | `src/shared/ui/Header.astro`, `src/shared/ui/Footer.astro`, `src/shared/ui/BrandLogo.astro` |
| Metadatos SEO, Schema.org `FoodEstablishment`, fuentes y layout HTML | `src/layouts/BaseLayout.astro`, `src/data/negocio.json` |
| Orden de secciones en la landing | `src/pages/index.astro` |
| Catálogo, descripciones, precios CLP y chispitas | `src/data/sabores.json`, `src/features/vitrina-sabores/` |
| Textos del Hero, CTAs, video principal y 3 capítulos del Ritual | `src/data/ritual.json`, `src/features/hero-scrollytelling/` |
| Carros, direcciones, horarios y `whatsappPhone` de respaldo | `src/data/carros.json`, `.env` (`PUBLIC_CARROS_SHEET_URL`), `src/features/radar-carros/` |
| Churro 3D procedural (geometría, textura, chispitas, controles) | `src/features/churro-3d/` |
| Carrito, pedido anticipado, formato WhatsApp y cotizador de eventos | `src/features/pedidos-eventos/`, `src/data/negocio.json` |
| Estado global entre islas Astro | `src/shared/app-store.ts`, `src/shared/use-app-store.ts`, `src/shared/event-bus.ts` |
| Reglas de dominio compartidas (CLP, chispitas, estados de carro, WA Chile) | `src/shared/domain/{carros,churros,whatsapp}.ts` |

**Anclas de la landing (`src/pages/index.astro`):** `#hero`, `#ritual`, `#sabores`, `#radar-carros`, `#pedidos-eventos`, `#cotizador-eventos`.

## 5. Flujo de Composición, Bandas y Eventos

```text
BaseLayout.astro (Header + <main> + Footer)
 └── src/pages/index.astro
      ├── HeroScrollytelling  [data-band="mostaza" Hero | "cafe" Ritual]
      │    └── <ChurroCanvas slot="churro-3d" client:visible />  (DIP via slot)
      ├── VitrinaSabores      [data-band="crema"]
      ├── RadarCarros         [data-band="mostaza"]
      └── PedidosEventos      [data-band="cafe"]
Footer                        [data-band="cafe"]
```

**Eventos tipados en `src/contracts/events.contract.ts` (`eventBus`):**

- `churro3d:toppingChanged` — `{ topping, chispitas }` (emitido por `churro-3d`, escuchado por `hero-scrollytelling`).
- `vitrina:productoAgregado` — `ProductoAgregadoPayload` (emitido por `vitrina-sabores`, consumido por `appStore` / `pedidos-eventos`).
- `carros:carroSeleccionado` — `{ id, nombre, comuna, whatsappPhone }` (emitido por `radar-carros` / `appStore`, consumido por `pedidos-eventos`).
- `carros:listaActualizada` — `{ carros, source: 'sheets' | 'fallback' }` (sincroniza `Footer.astro`, `radar-carros` y `pedidos-eventos`).
- `pedidos:abrirResumen` — `{ origen: 'header' | 'vitrina' | 'radar' | 'hero' }`.

## 6. Inventario Completo de Rutas y Archivos

### 6.1 Raíz, Configuración y `docs/`

| Ruta | Propósito |
| :--- | :--- |
| `index.md` | Este mapa maestro de rutas, módulos y arquitectura para agentes IA. |
| `AGENTS.md` | Reglas operativas obligatorias para agentes IA en este repo. |
| `README.md` | Resumen general del proyecto, comandos y arquitectura. |
| `PROMPTS-MODULOS.md` | Registro/prompts usados para construir los módulos del sitio. |
| `astro.config.mjs` | Configura Astro con integración `@astrojs/preact` y plugin `@tailwindcss/vite`. |
| `package.json` | Scripts npm, `engines` y dependencias (incluye `@fontsource-variable/urbanist`). |
| `tsconfig.json` | TypeScript strict para Astro + JSX `preact` + alias `@/*` → `src/*`. |
| `.env` | Variable de entorno `PUBLIC_CARROS_SHEET_URL` para sincronizar carros desde Google Sheets. |
| `docs/00-INDEX.md` | Índice maestro de módulos y micro-PRDs (todos completados). |
| `docs/01-RULES.md` | Reglas de ingeniería SOLID, multimedia, seguridad, SEO y bugs conocidos. |
| `docs/02-DESIGN-TOKENS.md` | Especificación de tipografía, paleta maestra y bandas `data-band`. |
| `docs/features/churro-3d.md` | Micro-PRD y matriz de 5 estados del módulo `churro-3d`. |
| `docs/features/hero-scrollytelling.md` | Micro-PRD del módulo `hero-scrollytelling`. |
| `docs/features/vitrina-sabores.md` | Micro-PRD del módulo `vitrina-sabores`. |
| `docs/features/radar-carros.md` | Micro-PRD del módulo `radar-carros`. |
| `docs/features/pedidos-eventos.md` | Micro-PRD del módulo `pedidos-eventos`. |
| `docs/brand-assets/` | Editables (`.ai`, `.eps`, `.pdf`), tarjetas de presentación, PNGs de marca/personaje y `.zip` original. |
| `docs/imagenes/` | Imágenes y video originales sin optimizar (`hero-bg.mp4`, fotos sabores/ritual). |

### 6.2 Entrada, Layout y Datos (`src/`)

| Ruta | Propósito |
| :--- | :--- |
| `src/env.d.ts` | Tipos de referencia de Astro client (`/// <reference types="astro/client" />`). |
| `src/pages/index.astro` | Página principal que compone los 5 módulos de la landing vía sus fachadas `index.ts`. |
| `src/layouts/BaseLayout.astro` | Shell HTML (`lang="es"`), SEO/OpenGraph, Schema.org, import local de `@fontsource-variable/urbanist`, Google Font `JetBrains Mono`, `<Header />`, `<main>` y `<Footer />`. |
| `src/data/carros.json` | Respaldo estático de los 4 carros (id, comuna, dirección, lat/lng, horario, estado, `whatsappPhone`). |
| `src/data/negocio.json` | Nombre, marca registrada, tagline, `whatsappEventos`, Instagram, clave env y SEO. |
| `src/data/ritual.json` | Video/poster del Hero, copy principal, CTAs y los 3 capítulos de "El Ritual del Churro". |
| `src/data/sabores.json` | Catálogo de productos (españoles 6/12 un. y rellenos manjar/Nutella), precios CLP y `posterWebp`. |

### 6.3 Contratos Públicos (`src/contracts/`)

| Ruta | Propósito |
| :--- | :--- |
| `src/contracts/domain.contract.ts` | Tipos base de dominio: `ChispitasOptionId`, `EstadoCarro`, `ChispitasOption`, `EstadoCarroMeta`. |
| `src/contracts/events.contract.ts` | Mapa `AppEvents`, `ProductoAgregadoPayload` e interfaz `IEventBus`. |
| `src/contracts/store.contract.ts` | `CarrosDataSource`, `AppStateSnapshot` e interfaz `IAppStore`. |
| `src/contracts/churro-3d.contract.ts` | `ChurroTopping`, `ChurroChispitas`, `ChurroSceneConfig`, `IChurroSceneController`. |
| `src/contracts/hero-scrollytelling.contract.ts` | `RitualChapterDTO` e `IHeroContentRepository`. |
| `src/contracts/vitrina-sabores.contract.ts` | `SaborCategoria`, `OpcionChispitas`, `ProductoChurroDTO`, `ISaboresRepository`. |
| `src/contracts/radar-carros.contract.ts` | `CarroDTO`, `EstadoCarro` e `ICarrosRepository`. |
| `src/contracts/pedidos-eventos.contract.ts` | `ItemPedidoDTO`, `PedidoAnticipadoDTO`, `CotizacionEventoDTO`. |

### 6.4 Núcleo Compartido (`src/shared/`)

| Ruta | Propósito |
| :--- | :--- |
| `src/shared/app-store.ts` | Store reactivo central (`appStore`) que sincroniza carros, selección e ítems del pedido. |
| `src/shared/event-bus.ts` | Implementación singleton `eventBus` tipada con `AppEvents` y memoria del último evento (`getLast`). |
| `src/shared/use-app-store.ts` | Hook Preact `useAppStore()` para suscribir islas al `appStore`. |
| `src/shared/session-storage.ts` | Persistencia segura del pedido en `sessionStorage` (`load/save/clearPedidoSession`). |
| `src/shared/formatters.ts` | Re-export corto de `formatClp` y `buildChurroVariant` desde `domain/churros.ts`. |
| `src/shared/domain/carros.ts` | Metadata de estados (`ESTADO_CARRO_META`), selección por defecto y nombre visible de carros. |
| `src/shared/domain/churros.ts` | Opciones `CHISPITAS_OPTIONS`, `formatClp`, `getChispitasShortSuffix`, `buildChurroVariant` y `getSuggestedPickupTime`. |
| `src/shared/domain/whatsapp.ts` | Sanitización de texto, normalización `569XXXXXXXX`, display y constructor `buildWhatsappUrl`. |
| `src/shared/motion/motionPrefs.ts` | Helper `prefersReducedMotion()` y `clampProgress()`. |
| `src/shared/motion/Reveal.astro` | Wrapper de aparición progresiva respetando `prefers-reduced-motion`. |
| `src/shared/motion/ScrollChapter.astro` | Wrapper de capítulos de scroll (`data-scroll-chapter`). |
| `src/shared/styles/tokens.css` | Tailwind v4 `@theme inline`, paleta maestra `:root`, tipografías (`Urbanist Variable` + `JetBrains Mono`) y bandas `data-band`. |
| `src/shared/styles/base.css` | Estilos base HTML, focus rings, `.nb-card*`, `.nb-btn`, `.skip-link` y reduced-motion. |
| `src/shared/ui/ChispitasSelector.tsx` | Selector compartido de chispitas (`Sin` / `Colores` / `Chocolate`) con íconos Lucide unificados para Hero 3D, Vitrina y Pedido rápido. |
| `src/shared/ui/BrandLogo.astro` | Renderiza el logo oficial (`mostaza`, `crema`, `cafe`) en WebP/PNG. |
| `src/shared/ui/Header.astro` | Barra sticky Neo-brutalista con logo, navegación por anclas y CTA "Pedir ahora". |
| `src/shared/ui/Footer.astro` | Footer en banda café con ilustración del Rey, lista dinámica de carros (escucha `carros:listaActualizada`) y CTA eventos. |
| `src/shared/ui/SmartVideo.astro` | Reproductor optimizado sin audio (`.webm`/`.mp4`, `poster` `.webp`, lazy via `IntersectionObserver`). |
| `src/shared/ui/SurfaceCard.astro` | Contenedor reutilizable con variantes Neo-brutalistas (`nb-card`, `nb-card-alt`, `nb-card-quiet`). |

### 6.5 Feature `src/features/churro-3d/`

| Ruta | Propósito |
| :--- | :--- |
| `index.ts` | Fachada pública: exporta `ChurroCanvas`, `createChurroSceneController`, configs y tipos. |
| `data/toppingsConfig.ts` | Opciones de toppings (`azucar-flor`, `manjar`, `nutella`), chispitas y `CHURRO_FALLBACK_POSTER`. |
| `logic/churroGeometry.ts` | Geometría procedural en Three.js (curva `CatmullRomCurve3`, perfil estriado 8 puntas, relleno y azúcar flor). |
| `logic/churroCrownGeometry.ts` | Cúpula orgánica irregular de relleno con gotas cortas abrazando las estrías superiores y muestreo de normales. |
| `logic/churroTextures.ts` | Texturas procedurales en canvas para la masa dorada y relieve cremoso sutil (`bumpMap`) del relleno. |
| `logic/churroMaterials.ts` | Materiales satinados de masa, relleno cálido (`manjar` / `nutella`) y paletas de chispitas de colores/chocolate contrastadas. |
| `logic/churroSprinkles.ts` | Distribución tangencial (`120` instancias) de chispitas exclusivamente sobre la cúpula superior y sus gotas cortas. |
| `logic/churroSceneInput.ts` | Detección WebGL (`supportsWebGL`), luces de estudio e interacción pointer/drag. |
| `logic/churroSceneController.ts` | Orquestador de escena WebGL, loop, scroll, cambios de topping y `dispose()`. |
| `ui/ChurroCanvas.tsx` | Isla Preact `client:visible` con fallback `.webp`, montaje de escena y pausa fuera de viewport. |
| `ui/ChurroControls.tsx` | Controles táctiles (`>= 44px`) para versión del churro y chispitas gratis. |

### 6.6 Feature `src/features/hero-scrollytelling/`

| Ruta | Propósito |
| :--- | :--- |
| `index.ts` | Fachada pública: `HeroScrollytelling` y `ritualRepository`. |
| `data/ritualRepository.ts` | Carga `src/data/ritual.json` implementando `IHeroContentRepository`. |
| `logic/ritualLogic.ts` | Helpers de presentación de capítulos (span Bento, video disponible, copy por topping). |
| `ui/HeroScrollytelling.astro` | Contenedor que ensambla `HeroSection` (pasando slot `churro-3d`) y `RitualSection`. |
| `ui/HeroSection.astro` | Hero `100svh` en banda `mostaza` con `<SmartVideo>`, titular, CTAs y escenario 3D. |
| `ui/RitualSection.astro` | Sección `#ritual` en banda `cafe` con los 3 tiempos Bento e indicadores numéricos. |
| `ui/RitualChapterCard.astro` | Tarjeta individual de cada capítulo del ritual (imagen/video + número tabular). |

### 6.7 Feature `src/features/vitrina-sabores/`

| Ruta | Propósito |
| :--- | :--- |
| `index.ts` | Fachada pública: `VitrinaSabores`, `VitrinaSkeleton`, `saboresRepository`, `formatClp`. |
| `data/saboresRepository.ts` | Carga `src/data/sabores.json` implementando `ISaboresRepository`. |
| `logic/vitrinaLogic.ts` | Etiquetas de categoría, spans Bento, variantes con chispitas y payload de `vitrina:productoAgregado`. |
| `ui/VitrinaSabores.astro` | Sección `#sabores` en banda `crema` con grilla Bento de 12 columnas. |
| `ui/ProductoBentoCard.astro` | Tarjeta Bento con foto `.webp`, badge, precio CLP `tabular-nums` y `<AddToOrderButton />`. |
| `ui/AddToOrderButton.tsx` | Isla Preact para elegir chispitas (si aplica), cantidad y emitir `vitrina:productoAgregado`. |
| `ui/VitrinaEmptyState.astro` | Estado vacío Neo-brutalista si no hay sabores disponibles. |
| `ui/VitrinaSkeleton.astro` | Skeleton Bento con proporciones fijas (evita CLS). |

### 6.8 Feature `src/features/radar-carros/`

| Ruta | Propósito |
| :--- | :--- |
| `index.ts` | Fachada pública: `RadarCarros` y `sheetsCarrosRepository`. |
| `sync.ts` | Punto de entrada usado por `scripts/sync-carros.mjs` (parser, validador, normalizador URL). |
| `data/sheetsCarrosRepository.ts` | Consulta Google Sheets con timeout y cache corto, con fallback a `src/data/carros.json`. |
| `logic/sheetsUrlNormalizer.ts` | Convierte URLs de edición o publicadas de Google Sheets a endpoint CSV. |
| `logic/carrosParsing.ts` | Parser CSV/payload que mapea alias de columnas en español. |
| `logic/carrosValidator.ts` | Sanitiza y valida filas, coordenadas, estados y `whatsappPhone` sin mezclar teléfonos entre IDs. |
| `logic/carrosLinks.ts` | URLs directas a Google Maps / Waze, formato display WA y conteo de carros abiertos. |
| `ui/RadarCarrosSection.astro` | Sección `#radar-carros` en banda `mostaza` que monta `RadarCarrosIsland`. |
| `ui/RadarCarrosIsland.tsx` | Isla Preact que sincroniza Sheets, estado `appStore`, lista de tarjetas y mapa Leaflet. |
| `ui/RadarLeafletMap.tsx` | Mapa interactivo Leaflet en cliente con limpieza `.remove()`, pines y popups. |
| `ui/leafletPinFactory.ts` | Pines personalizados con corona de marca y HTML de popup para cada carro. |
| `ui/leafletTiles.ts` | Centro por defecto en Santiago y proveedores de tiles sin API key. |
| `ui/radar-map.css` | Estilos del mapa Leaflet y popups usando exclusivamente tokens CSS. |
| `ui/CarroCard.tsx` | Tarjeta Bento seleccionable por carro (estado, horario, dirección, WA, Maps/Waze). |
| `ui/RadarToolbar.tsx` | Barra superior con resumen de carros abiertos, origen de datos y recarga manual. |
| `ui/RadarSkeleton.tsx` | Skeleton de carga para mapa y tarjetas. |
| `ui/MapOfflineFallback.tsx` | Respaldo accesible con enlaces GPS externos si falla el mapa. |

### 6.9 Feature `src/features/pedidos-eventos/`

| Ruta | Propósito |
| :--- | :--- |
| `index.ts` | Fachada pública: `PedidosEventos`, `pedidosRepository` y tipos. |
| `data/pedidosRepository.ts` | Datos bootstrap desde `src/data/{carros,sabores,negocio}.json`. |
| `data/pedidoSessionStorage.ts` | Re-export de `src/shared/session-storage.ts` para este módulo. |
| `logic/pedidoCartLogic.ts` | Operaciones del carrito, totales CLP, advertencia de horario y validación de pedido anticipado. |
| `logic/eventosValidation.ts` | Validación inline y por campo del cotizador de eventos (`fecha`, `invitados`, `telefono`, etc.). |
| `logic/whatsappFormatter.ts` | Construye mensajes estructurados para WhatsApp de pedido por carro y cotización de eventos. |
| `logic/useCarrosLiveSync.ts` | Hook para mantener sincronizada la lista de carros en vivo dentro del módulo. |
| `ui/PedidosEventosSection.astro` | Sección `#pedidos-eventos` en banda `cafe` que monta `PedidosEventosIsland`. |
| `ui/PedidosEventosIsland.tsx` | Isla Preact que une `PedidoAnticipadoCard`, `CotizadorEventosCard` y `FloatingPedidoBar`. |
| `ui/PedidoAnticipadoCard.tsx` | Flujo completo de pedido anticipado enrutado al `whatsappPhone` del carro elegido. |
| `ui/PedidoItemsList.tsx` | Lista editable de ítems del carrito (+ / - / eliminar) con subtotal en CLP. |
| `ui/QuickAddEmptyState.tsx` | Accesos rápidos para agregar productos cuando el carrito está vacío. |
| `ui/CarroSelector.tsx` | Selector de carro de retiro con badge de estado y número WhatsApp destino. |
| `ui/PedidoClienteFields.tsx` | Inputs de nombre y hora estimada de retiro con alerta de horario. |
| `ui/CotizadorEventosCard.tsx` | Formulario `#cotizador-eventos` que envía la cotización a `whatsappEventos`. |
| `ui/EventoTypeSelector.tsx` | Selector de tipo de evento (cumpleaños, matrimonio, corporativo, etc.). |
| `ui/FloatingPedidoBar.tsx` | Barra flotante inferior en móvil/desktop con cantidad de ítems, total CLP y acceso rápido. |
| `ui/FormFeedbackBanner.tsx` | Banner accesible de feedback (error, advertencia, éxito con enlace directo a WhatsApp). |

### 6.10 Assets Estáticos (`public/`), Scripts y Tests

| Ruta | Propósito |
| :--- | :--- |
| `public/favicon.ico`, `public/favicon.svg` | Iconos del sitio. |
| `public/logos/logo-{cafe,crema,mostaza}.{png,webp}` | Variantes oficiales del logo para fondos claros y oscuros. |
| `public/images/brand/rey-personaje*.webp` | Ilustraciones optimizadas del personaje (`rey-personaje.webp` y `rey-personaje-claro.webp`). |
| `public/images/ritual/ritual-{1,2,3}.webp` | Fotografías de los 3 pasos de "El Ritual del Churro". |
| `public/images/sabores/*.webp` | Fotos de catálogo (`espanoles-media-docena`, `espanoles-docena`, `relleno-manjar`, `relleno-nutella`). |
| `public/posters/hero-churros.webp` | Poster inmediato del video Hero y fallback del churro 3D / OpenGraph. |
| `public/videos/hero-churros.{mp4,webm}` | Video macro en bucle silencioso del Hero. |
| `scripts/sync-carros.mjs` | Script CLI para sincronizar `src/data/carros.json` desde Google Sheets. |
| `scripts/verify-rules.mjs` | Linter de reglas de arquitectura (`<= 150` líneas, no hex/rgb en UI, aislamiento SOLID). |
| `tests/ts-loader.mjs` | Loader ESM para ejecutar tests de Node directamente sobre módulos `.ts`. |
| `tests/churro-crown-sprinkles.test.mjs` | Tests de cúpula orgánica 3D, normales hacia afuera, 120 chispitas solo en la punta y variantes de chispitas. |
| `tests/carros-validator.test.mjs` | Tests de normalización WA, estados, parser de Sheets y validación sin mezclar teléfonos. |
| `tests/formatters-and-vitrina.test.mjs` | Tests de `formatClp`, variantes con chispitas y clamp de cantidades. |
| `tests/pedidos-logic.test.mjs` | Tests de carrito, advertencia de horario, validación de pedido y mensajes WA. |
| `tests/sheets-url-and-eventos.test.mjs` | Tests de normalización de URL de Sheets, cotizador de eventos y sincronización `appStore`. |
