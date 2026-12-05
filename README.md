# El Rey de los Churros

Landing inmersiva en **Astro + Preact + Tailwind CSS v4 + Three.js + Leaflet** para **El Rey de los Churros (Chile)**. Exhibe un churro 3D interactivo, el ritual de preparación, la vitrina de sabores en CLP, el radar de carros en vivo vía Google Sheets y los flujos de pedido anticipado (enrutado al WhatsApp individual de cada carro) y cotización de eventos.

## Comandos

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo en `localhost:4321` |
| `npm run build` | Compila el sitio estático de producción en `./dist/` |
| `npm run preview` | Previsualiza el build de producción |
| `npm run sync:carros` | Sincroniza manualmente `src/data/carros.json` desde `PUBLIC_CARROS_SHEET_URL` |
| `npm run check` | Ejecuta validación de tipos TypeScript (`tsc --noEmit`) |
| `npm run verify:rules` | Verifica límite `<= 150` líneas, tokens semánticos y aislamiento entre módulos |
| `npm test` | Ejecuta la suite de pruebas unitarias (`tests/*.test.mjs`) |

## Arquitectura

- `src/contracts/`: Contratos TypeScript públicos de eventos, store y módulos.
- `src/shared/domain/`: Reglas compartidas de dominio (teléfono WhatsApp Chile, variantes/chispitas, estados de carro, CLP).
- `src/shared/app-store.ts` y `event-bus.ts`: Estado reactivo compartido y bus tipado para islas Astro.
- `src/shared/styles/`: Tokens semánticos (`tokens.css`) y superficies/accesibilidad base (`base.css`).
- `src/features/<modulo>/`: Módulos aislados (`churro-3d`, `hero-scrollytelling`, `vitrina-sabores`, `radar-carros`, `pedidos-eventos`) con `ui/`, `logic/`, `data/` e `index.ts`.
- `src/data/`: Catálogo, textos del ritual, configuración del negocio y respaldo de los 4 carros en JSON.
- `docs/`: Documentación maestra y micro-PRDs en [docs/00-INDEX.md](docs/00-INDEX.md).
