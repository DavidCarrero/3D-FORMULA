# Arquitectura técnica — 3D Fórmula (Astro + Wompi)

> Síntesis del documento de handoff `Arquitectura Astro y Wompi.dc.html` del proyecto de Claude Design (versión 1, agosto 2026). Acompaña al prototipo `design/3d-formula.dc.html`.

## Decisión: ¿Astro o Next?

**Astro.** Para este MVP no hace falta un framework extra: Astro 5 con SSR (adaptador de Vercel) cubre el frontend y los endpoints de backend en un mismo repositorio. Los tres endpoints necesarios —firma de integridad, webhook de la pasarela y correos— caben en `src/pages/api/`. Next duplicaría lo que Astro ya hace, con peor rendimiento en páginas mayormente estáticas como el catálogo. Un backend aparte (Nest) solo tendría sentido cuando aparezcan panel administrativo, inventario multicanal o varios equipos.

## Stack

| Capa | Elección | Por qué |
|---|---|---|
| Framework | Astro 5, `output: 'server'` | Catálogo prerenderizado, checkout dinámico, API en el mismo repo |
| Hosting | Vercel (`@astrojs/vercel`) | Funciones serverless, preview por rama, variables de entorno |
| Datos | Content Collections (JSON/MDX) + Turso o Supabase para pedidos | Productos en el repo = cero costo y despliegue atómico; los pedidos sí necesitan BD |
| Estilos | CSS con variables de la paleta (+ Tailwind opcional) | Paleta del PDF en `src/styles/tokens.css` |
| Animación | GSAP 3 + ScrollTrigger (solo cliente) | Reveals, parallax, contadores, "volar al carrito" |
| Estado carrito | Nanostores + `persistentAtom` (localStorage) | Sobrevive a View Transitions y recargas; sin cuentas |
| Pagos | Wompi (Widget/Checkout Web) · Mercado Pago Checkout Pro | Cobertura PSE, Nequi, Bancolombia y tarjetas en Colombia |
| Correo | Resend + React Email | Aviso al dueño y confirmación al cliente |

## Rutas y render

| Ruta | Render |
|---|---|
| `/`, `/tienda`, `/tienda/[categoria]`, `/producto/[slug]`, `/carrito`, `/contacto`, `/sobre-nosotros` | Estático (carrito con isla cliente) |
| `/checkout` | SSR — recalcula precios en servidor, nunca confía en el precio del cliente |
| `/pago/resultado` | SSR — lee el estado real del pedido en BD, no el query param |
| `/pedido/[id]` | SSR — enlace del correo, protegido por token aleatorio |
| `src/pages/api/` | `checkout.ts`, `webhooks/wompi.ts`, `webhooks/mercadopago.ts`, `contacto.ts` |

## Modelo de datos

- **Productos** (content collection, zod): nombre, slug, precio (COP enteros), precioAntes, categoría (`gaming, anime, automotriz, decoracion, accesorios, personalizados`), imágenes, descripción, material, dimensiones, colores, tiempoFabricacion, stock, destacado, etiqueta.
- **Pedidos** (tabla en Turso/Supabase): id, referencia única, estado (`PENDIENTE | APROBADO | RECHAZADO | ERROR`), pasarela, transacción, método, items JSON, subtotal, envío, total, cliente JSON, entrega JSON, token de acceso, timestamps.

## Flujo de pago Wompi

1. `POST /api/checkout` → el servidor recalcula precios desde content, crea pedido `PENDIENTE`, genera firma de integridad `SHA256(referencia + monto + COP + secreto)`.
2. El cliente abre el Widget/Checkout Web de Wompi y paga; la pasarela redirige a `/pago/resultado?id=…` (solo informativo).
3. Wompi envía el **webhook firmado** → se verifica la firma, se consulta `GET /transactions/:id` como fuente de verdad, se actualiza el pedido y se envían los correos.
4. `/pago/resultado` muestra el estado real leído de la BD.

### Reglas no negociables

- El monto se calcula **siempre en el servidor**.
- El estado del pedido lo fija **solo el webhook verificado**; el redirect es informativo.
- Verificar firma del evento **y** consultar la transacción por API antes de aprobar.
- Webhook **idempotente**: el mismo evento dos veces no duplica correos ni pedidos.
- Montos a la pasarela en **centavos** (`$69.800 → 6980000`).
- Llaves privadas y secretos solo en variables de entorno del servidor.

### Variables de entorno

```
WOMPI_PUBLIC_KEY=
WOMPI_PRIVATE_KEY=
WOMPI_INTEGRITY_SECRET=
WOMPI_EVENTS_SECRET=
MP_ACCESS_TOKEN=
MP_WEBHOOK_SECRET=
RESEND_API_KEY=
ORDER_NOTIFY_EMAIL=
DATABASE_URL=
PUBLIC_SITE_URL=
```

## Orden de implementación

1. Base: layout, tokens de la paleta, header/footer, WhatsApp flotante.
2. Catálogo: content collections con 10–15 productos reales y fotos.
3. Ficha de producto y carrito con nanostores persistente.
4. Checkout SSR con recálculo de precios y validación de formulario.
5. Wompi en **sandbox**: firma, widget, webhook, página de resultado.
6. Correos: aviso al dueño y confirmación al cliente.
7. GSAP y pulido responsive.
8. Producción: llaves reales, dominio, Analytics y prueba con un pago pequeño.

## Pendientes por decidir

- Fotografía real de producto (1000×1000, fondo oscuro consistente).
- Catálogo definitivo: nombres, precios y stock reales.
- Cuenta de comercio Wompi aprobada y medios de pago habilitados.
- Correo del negocio y dominio verificado en Resend.
- Textos legales: términos, privacidad y política de cambios.
