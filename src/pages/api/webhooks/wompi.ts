import type { APIRoute } from 'astro';
import { verificarEvento, consultarTransaccion } from '../../../lib/wompi';
import { actualizarEstado, pedidoPorReferencia } from '../../../lib/orders';

export const prerender = false;

/**
 * Webhook de eventos Wompi (transaction.updated).
 * Reglas: verificar firma + consultar la transacción por API antes de aprobar.
 * Idempotente: un evento repetido no cambia un pedido ya finalizado.
 */
export const POST: APIRoute = async ({ request }) => {
  const evento = await request.json().catch(() => null);
  if (!evento) return new Response('bad request', { status: 400 });

  if (!(await verificarEvento(evento))) {
    return new Response('invalid signature', { status: 401 });
  }

  const txId: string | undefined = evento?.data?.transaction?.id;
  const ref: string | undefined = evento?.data?.transaction?.reference;
  if (!txId || !ref) return new Response('missing transaction', { status: 400 });

  const pedido = pedidoPorReferencia(ref);
  if (!pedido) return new Response('unknown reference', { status: 404 });

  // Fuente de verdad: la transacción consultada por API, no el cuerpo del evento
  const tx = await consultarTransaccion(txId);
  if (tx.reference !== ref) return new Response('reference mismatch', { status: 400 });

  const estado =
    tx.status === 'APPROVED' ? 'APROBADO' : tx.status === 'DECLINED' ? 'RECHAZADO' : tx.status === 'ERROR' ? 'ERROR' : null;

  if (estado) {
    const antes = pedido.estado;
    actualizarEstado(ref, estado, tx.id);
    if (antes === 'PENDIENTE' && estado === 'APROBADO') {
      // TODO: enviar correos con Resend (aviso al dueño + confirmación al cliente)
    }
  }

  return new Response('ok', { status: 200 });
};
