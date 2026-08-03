# 3D Fórmula

E-commerce de productos impresos en 3D para gamers, coleccionistas y cultura geek. Envíos a toda Colombia.

**Stack:** Astro 5 (SSR, adapter Vercel) · GSAP 3 + ScrollTrigger + Lenis · Nanostores · Content Collections · Wompi.

## Desarrollo

```bash
pnpm install
cp .env.example .env    # llaves Wompi sandbox, Resend, etc.
pnpm dev                # http://localhost:4321
pnpm build              # verifica y genera .vercel/output
```

Sin llaves de Wompi el checkout funciona en **modo demo** (crea el pedido y devuelve la referencia, sin abrir el widget).

## Arquitectura del código

Capas con dependencia en una sola dirección: `pages → components → lib → data`. El detalle completo está en `docs/ARQUITECTURA.md`.

```
src/
├── content.config.ts    # schema zod del catálogo (Content Collections)
├── data/                # fuente de datos: productos.json, categorias, envios
├── lib/                 # dominio puro, sin UI: cart, money, wompi, orders, motion
├── layouts/Base.astro   # head/SEO, header/footer, init de animaciones
├── components/          # por feature: global/ home/ tienda/ producto/ carrito/ checkout/
├── styles/              # tokens.css (paleta) + global.css
└── pages/               # rutas; api/ = endpoints serverless
```

Convenciones:

- **Render:** todo prerenderizado (`prerender = true`) salvo `/checkout`, `/pago/resultado` y `src/pages/api/*` (SSR).
- **Estado:** el carrito vive en nanostores con `persistentAtom` (localStorage); los componentes lo consumen desde `<script>` de Astro — sin framework de UI.
- **Pagos:** el monto se recalcula **siempre** en `/api/checkout`; el estado del pedido lo fija solo el webhook verificado (`/api/webhooks/wompi`).
- **Animaciones:** declarativas por atributo (`data-hero`, `data-reveal`, `data-parallax`, `data-tilt`, `data-depth`, `data-count`, `data-zoom`) — el motor está en `src/lib/motion.ts` (GSAP + Lenis) y respeta `prefers-reduced-motion`.

## Otros archivos

| Ruta | Qué es |
|---|---|
| `design/3d-formula.dc.html` | Prototipo navegable exportado de Claude Design (abrir junto a `support.js`). |
| `docs/ARQUITECTURA.md` | Decisión de stack y arquitectura técnica (Astro 5 + Wompi). |
| `docs/Funcionalidades y Organizacion.docx` | Requerimientos funcionales del MVP. |
| `docs/Diseño y Paleta de colores E-comerce.pdf` | Paleta y lineamientos visuales. |

## Stack decidido (ver `docs/ARQUITECTURA.md`)

- **Astro 5** con `output: 'server'` (adaptador Vercel) — catálogo estático, checkout SSR y API en el mismo repo.
- **Wompi** como pasarela principal (PSE, Nequi, Bancolombia, tarjetas) + Mercado Pago como alternativa.
- **Content Collections** para el catálogo + **Turso/Supabase** para pedidos.
- **Nanostores** (carrito persistente), **GSAP** (animaciones), **Resend** (correos).

## Proyecto de diseño origen

https://claude.ai/design/p/a3a7f8b8-582d-48cc-bfd9-203c4754b088
