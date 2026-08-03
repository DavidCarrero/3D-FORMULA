# 3D Fórmula

E-commerce de productos impresos en 3D para gamers, coleccionistas y cultura geek. Envíos a toda Colombia.

**Estado:** fase de diseño / definición de arquitectura (aún no se ha generado el proyecto Astro).

## Contenido del repositorio

| Ruta | Qué es |
|---|---|
| `design/3d-formula.dc.html` | Prototipo navegable completo (home, tienda, producto, carrito, checkout) exportado de Claude Design. Abrir en navegador junto a `support.js`. |
| `design/support.js` | Runtime del prototipo (generado, no editar). |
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
