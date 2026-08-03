/**
 * Integración Wompi — firma de integridad y verificación de eventos.
 * Docs: https://docs.wompi.co/
 */

const enc = new TextEncoder();

async function sha256hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Firma de integridad del Widget: SHA256(referencia + montoEnCentavos + moneda + secreto) */
export function firmaIntegridad(referencia: string, montoCentavos: number, moneda = 'COP') {
  const secreto = import.meta.env.WOMPI_INTEGRITY_SECRET;
  if (!secreto) return null; // modo demo sin llaves
  return sha256hex(`${referencia}${montoCentavos}${moneda}${secreto}`);
}

/** Verifica la firma de un evento de webhook (properties + timestamp + secreto). */
export async function verificarEvento(evento: any): Promise<boolean> {
  const secreto = import.meta.env.WOMPI_EVENTS_SECRET;
  if (!secreto) return false;
  const props: string[] = evento?.signature?.properties ?? [];
  const concatenado = props
    .map((p) => p.split('.').reduce((o: any, k: string) => o?.[k], evento.data))
    .join('');
  const esperado = await sha256hex(`${concatenado}${evento.timestamp}${secreto}`);
  return esperado === evento?.signature?.checksum;
}

/** Consulta la transacción por API — la fuente de verdad antes de aprobar. */
export async function consultarTransaccion(id: string) {
  const base = import.meta.env.PUBLIC_WOMPI_PUBLIC_KEY?.startsWith('pub_prod')
    ? 'https://production.wompi.co/v1'
    : 'https://sandbox.wompi.co/v1';
  const res = await fetch(`${base}/transactions/${id}`);
  if (!res.ok) throw new Error(`Wompi ${res.status}`);
  const { data } = await res.json();
  return data as { id: string; status: string; reference: string; amount_in_cents: number };
}
