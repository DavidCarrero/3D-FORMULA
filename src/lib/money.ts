const fmt = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

/** Formatea pesos colombianos: 89900 → "$ 89.900" */
export const cop = (valor: number) => fmt.format(valor);

/** La pasarela recibe centavos: $69.800 → 6980000 */
export const aCentavos = (pesos: number) => pesos * 100;
