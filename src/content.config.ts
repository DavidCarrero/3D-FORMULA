import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';

export const CATEGORIAS = [
  'gaming',
  'anime',
  'automotriz',
  'decoracion',
  'accesorios',
  'personalizados',
] as const;

const productos = defineCollection({
  loader: file('src/data/productos.json'),
  schema: z.object({
    id: z.string(),
    nombre: z.string(),
    slug: z.string(),
    precio: z.number().int(), // COP, sin decimales
    precioAntes: z.number().int().optional(),
    categoria: z.enum(CATEGORIAS),
    imagenes: z.array(z.string()).min(1),
    descripcion: z.string(),
    material: z.string(),
    dimensiones: z.string(),
    colores: z.array(z.object({ nombre: z.string(), hex: z.string() })),
    tiempoFabricacion: z.string(),
    stock: z.number().int(),
    destacado: z.boolean().default(false),
    etiqueta: z.enum(['nuevo', 'mas-vendido', 'premium']).optional(),
  }),
});

export const collections = { productos };
