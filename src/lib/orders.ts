/**
 * Pedidos — stub en memoria.
 * TODO: reemplazar por Turso/Supabase (DATABASE_URL) antes de producción;
 * en serverless la memoria no persiste entre invocaciones.
 */

export type EstadoPedido = 'PENDIENTE' | 'APROBADO' | 'RECHAZADO' | 'ERROR';

export interface Pedido {
  id: string;
  referencia: string;
  estado: EstadoPedido;
  pasarela: 'wompi' | 'mercadopago';
  transaccion?: string;
  metodo?: string;
  items: Array<{ slug: string; nombre: string; precio: number; cantidad: number; color?: string }>;
  subtotal: number;
  envio: number;
  total: number;
  cliente: { nombre: string; email: string; telefono: string };
  entrega: { departamento: string; ciudad: string; direccion: string; indicaciones?: string };
  token: string;
  creadoEn: string;
}

const memoria = new Map<string, Pedido>();

export function crearPedido(p: Omit<Pedido, 'id' | 'token' | 'creadoEn' | 'estado'>): Pedido {
  const id = String(memoria.size + 1).padStart(6, '0');
  const pedido: Pedido = {
    ...p,
    id,
    estado: 'PENDIENTE',
    token: crypto.randomUUID(),
    creadoEn: new Date().toISOString(),
  };
  memoria.set(pedido.referencia, pedido);
  return pedido;
}

export function pedidoPorReferencia(ref: string) {
  return memoria.get(ref) ?? null;
}

export function actualizarEstado(ref: string, estado: EstadoPedido, transaccion?: string, metodo?: string) {
  const p = memoria.get(ref);
  if (!p) return null;
  // Idempotente: un evento repetido no cambia nada si ya está en estado final
  if (p.estado !== 'PENDIENTE') return p;
  Object.assign(p, { estado, transaccion, metodo });
  return p;
}
