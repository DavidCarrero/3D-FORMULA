export const TARIFA_ENVIO = 8900; // COP
export const ENVIO_GRATIS_DESDE = 200000; // COP

export const costoEnvio = (subtotal: number) =>
  subtotal >= ENVIO_GRATIS_DESDE ? 0 : TARIFA_ENVIO;
