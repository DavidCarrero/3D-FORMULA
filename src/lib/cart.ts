import { persistentAtom } from '@nanostores/persistent';
import { computed } from 'nanostores';
import { costoEnvio } from '../data/envios';

export interface CartLine {
  slug: string;
  nombre: string;
  precio: number; // COP — solo para mostrar; el servidor recalcula
  categoria: string;
  color?: string;
  cantidad: number;
  tint: string;
  wash: string;
}

export const $cart = persistentAtom<CartLine[]>('3df-cart', [], {
  encode: JSON.stringify,
  decode: JSON.parse,
});

const keyOf = (l: Pick<CartLine, 'slug' | 'color'>) => `${l.slug}::${l.color ?? ''}`;

export function addToCart(line: Omit<CartLine, 'cantidad'>, cantidad = 1) {
  const lines = [...$cart.get()];
  const i = lines.findIndex((l) => keyOf(l) === keyOf(line));
  if (i >= 0) lines[i] = { ...lines[i], cantidad: lines[i].cantidad + cantidad };
  else lines.push({ ...line, cantidad });
  $cart.set(lines);
}

export function setQty(slug: string, color: string | undefined, cantidad: number) {
  const lines = $cart
    .get()
    .map((l) => (keyOf(l) === keyOf({ slug, color }) ? { ...l, cantidad } : l))
    .filter((l) => l.cantidad > 0);
  $cart.set(lines);
}

export function removeLine(slug: string, color?: string) {
  $cart.set($cart.get().filter((l) => keyOf(l) !== keyOf({ slug, color })));
}

export function clearCart() {
  $cart.set([]);
}

export const $count = computed($cart, (lines) => lines.reduce((n, l) => n + l.cantidad, 0));
export const $subtotal = computed($cart, (lines) =>
  lines.reduce((n, l) => n + l.precio * l.cantidad, 0),
);
export const $envio = computed($subtotal, costoEnvio);
export const $total = computed([$subtotal, $envio], (s, e) => (s > 0 ? s + e : 0));
