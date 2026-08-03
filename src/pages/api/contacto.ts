import type { APIRoute } from 'astro';

export const prerender = false;

/** Formulario de contacto → correo al dueño. TODO: conectar Resend (RESEND_API_KEY). */
export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  if (!body?.nombre || !body?.email || !body?.mensaje) {
    return new Response(JSON.stringify({ error: 'Faltan campos' }), { status: 400 });
  }

  const apiKey = import.meta.env.RESEND_API_KEY;
  const destino = import.meta.env.ORDER_NOTIFY_EMAIL;

  if (apiKey && destino) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: '3D Fórmula <onboarding@resend.dev>',
        to: [destino],
        reply_to: body.email,
        subject: `[Contacto web] ${body.tema ?? 'Mensaje'} — ${body.nombre}`,
        text: `${body.nombre} <${body.email}>\nTema: ${body.tema}\n\n${body.mensaje}`,
      }),
    });
    if (!res.ok) return new Response(JSON.stringify({ error: 'No se pudo enviar' }), { status: 502 });
  } else {
    console.log('[contacto] (sin RESEND_API_KEY, mensaje solo registrado)', body);
  }

  return new Response(JSON.stringify({ ok: true }), { status: 200 });
};
