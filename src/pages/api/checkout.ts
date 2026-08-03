import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { costoEnvio } from '../../data/envios';
import { aCentavos } from '../../lib/money';
import { firmaIntegridad } from '../../lib/wompi';
import { crearPedido } from '../../lib/orders';

export const prerender = false;

interface CheckoutBody {
  items: Array<{ slug: string; cantidad: number; color?: string }>;
  cliente: { nombre: string; email: string; telefono: string };
  entrega: { departamento: string; ciudad: string; direccion: string; indicaciones?: string };
  pasarela: 'wompi' | 'mercadopago';
}

export const POST: APIRoute = async ({ request }) => {
  let body: CheckoutBody;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Cuerpo inválido' }, 400);
  }

  if (!body.items?.length) return json({ error: 'El carrito está vacío' }, 400);
  if (!body.cliente?.email || !body.cliente?.nombre) return json({ error: 'Faltan datos del cliente' }, 400);

  // Regla no negociable: el monto se calcula SIEMPRE en el servidor
  const catalogo = await getCollection('productos');
  const items = [];
  for (const it of body.items) {
    const p = catalogo.find((c) => c.data.slug === it.slug);
    if (!p) return json({ error: `Producto no encontrado: ${it.slug}` }, 400);
    const cantidad = Math.max(1, Math.min(99, Math.trunc(it.cantidad)));
    if (cantidad > p.data.stock) return json({ error: `Stock insuficiente para ${p.data.nombre}` }, 409);
    items.push({ slug: p.data.slug, nombre: p.data.nombre, precio: p.data.precio, cantidad, color: it.color });
  }

  const subtotal = items.reduce((n, i) => n + i.precio * i.cantidad, 0);
  const envio = costoEnvio(subtotal);
  const total = subtotal + envio;

  const referencia = `3DF-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
  const pedido = crearPedido({
    referencia,
    pasarela: body.pasarela ?? 'wompi',
    items,
    subtotal,
    envio,
    total,
    cliente: body.cliente,
    entrega: body.entrega,
  });

  const amountInCents = aCentavos(total);
  const firma = await firmaIntegridad(referencia, amountInCents);

  if (!firma) {
    // Sin llaves configuradas: modo demo para desarrollo
    return json({ demo: true, referencia, pedidoId: pedido.id, total, amountInCents });
  }

  return json({
    referencia,
    pedidoId: pedido.id,
    amountInCents,
    firma,
    publicKey: import.meta.env.PUBLIC_WOMPI_PUBLIC_KEY,
  });
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
