# Reglas para Agentes IA - El Rey de los Churros

- **Stack:** Astro ^7.4.14 + Tailwind CSS v4 + Preact + Three.js + Leaflet + GSAP/Lenis + Lucide.
- **Estilo visual:** 3D e inmersivo / Scrollytelling + Bento Neo-brutalista calido.
- **Limite estricto de archivo:** Maximo 150 lineas por archivo de codigo. Si crece mas, divide en subcomponentes antes de editar.
- **Arquitectura SOLID:** Cada feature vive en `src/features/<modulo>/` con `ui/`, `logic/`, `data/` e `index.ts`. Prohibido importar internals de otro modulo; usa solo `src/contracts/` y `src/shared/`.
- **Datos fuera de la vista:** Catalogos, textos, prompts/rutas de videos y fallback de los 4 carros van en `src/data/` (`.json`).
- **Paleta y temas:** Prohibido usar colores hex/rgb fijos en componentes. Usa solo tokens semanticos de `src/shared/styles/tokens.css` y `data-theme="mostaza | cafe | crema"`.
- **Videos y 3D:** Usa `<SmartVideo>` (sin audio, `poster` `.webp`, lazy loading) y wrappers en `src/shared/motion/` respetando `prefers-reduced-motion`.
- **Regla de negocio critica:** Cada uno de los 4 carros tiene su propio numero de WhatsApp (`whatsappPhone`); los pedidos anticipados siempre se enrutan al WhatsApp del carro seleccionado.
- **Entrega de modulos:** Empaqueta todo el codigo nuevo de cada modulo en un `.zip` listo para extraer en la raiz del proyecto.
