export interface Categoria {
  slug: string;
  label: string;
  frame: string; // color de acento de la tarjeta
  wash: string; // fondo degradado
}

export const categorias: Categoria[] = [
  { slug: 'gaming', label: 'Gaming', frame: '#95FC00', wash: 'rgba(149,252,0,.10)' },
  { slug: 'anime', label: 'Anime', frame: '#6539ED', wash: 'rgba(101,57,237,.14)' },
  { slug: 'automotriz', label: 'Automotriz', frame: '#C7F902', wash: 'rgba(199,249,2,.09)' },
  { slug: 'decoracion', label: 'Decoración', frame: '#3B0183', wash: 'rgba(59,1,131,.22)' },
  { slug: 'accesorios', label: 'Accesorios', frame: '#95FC00', wash: 'rgba(149,252,0,.08)' },
  { slug: 'personalizados', label: 'Personalizados', frame: '#6539ED', wash: 'rgba(101,57,237,.12)' },
];

export const catLabel = (slug: string) =>
  categorias.find((c) => c.slug === slug)?.label ?? slug;
