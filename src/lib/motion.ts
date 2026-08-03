/**
 * Motor de animaciones — GSAP 3 + ScrollTrigger + Lenis (smooth scroll estilo Apple).
 *
 * Atributos declarativos que puede usar cualquier página:
 *   data-hero            entrada escalonada al cargar (y + blur + skew)
 *   data-reveal          reveal on-scroll en lote (una sola vez)
 *   data-parallax="0.2"  desplazamiento con scrub ligado al scroll
 *   data-count="2500"    contador animado al entrar al viewport
 *   data-tilt            perspectiva 3D siguiendo el mouse (tarjetas / hero)
 *   data-depth="30"      hijos de un data-tilt que flotan a distinta profundidad
 *   data-zoom            escala sutil de imagen ligada al scroll (product hero)
 *
 * Se reinicia en `astro:page-load` y se limpia en `astro:before-swap`
 * (View Transitions). `prefers-reduced-motion` desactiva todo.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;
let tiltCleanups: Array<() => void> = [];

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initLenis() {
  if (lenis || reduced()) return;
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  tickerFn = (time: number) => lenis!.raf(time * 1000);
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);
}

function heroIntro() {
  const items = gsap.utils.toArray<HTMLElement>('[data-hero]');
  if (!items.length) return;
  gsap.fromTo(
    items,
    { opacity: 0, y: 44, skewY: 2.5, filter: 'blur(10px)' },
    {
      opacity: 1,
      y: 0,
      skewY: 0,
      filter: 'blur(0px)',
      duration: 1.1,
      stagger: 0.09,
      ease: 'power4.out',
      clearProps: 'filter,transform',
    },
  );
}

function reveals() {
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.fromTo(
        batch,
        { opacity: 0, y: 36, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.9, stagger: 0.07, ease: 'power3.out', clearProps: 'transform' },
      ),
  });
  // Elementos que ya están sobre el fold al cargar
  ScrollTrigger.refresh();
}

function parallax() {
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
    const speed = parseFloat(el.dataset.parallax || '0.2');
    gsap.to(el, {
      yPercent: speed * 100,
      ease: 'none',
      scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    });
  });
}

function counters() {
  gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
    const target = parseInt(el.dataset.count || '0', 10);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.8,
      ease: 'power2.out',
      snap: { v: 1 },
      onUpdate: () => (el.textContent = obj.v.toLocaleString('es-CO')),
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
}

/** Perspectiva 3D al estilo Apple: la tarjeta rota siguiendo el cursor,
 *  los hijos con data-depth flotan a distinta profundidad (translateZ simulado). */
function tilts() {
  gsap.utils.toArray<HTMLElement>('[data-tilt]').forEach((card) => {
    const strength = parseFloat(card.dataset.tilt || '10');
    card.style.transformStyle = 'preserve-3d';
    (card.parentElement ?? card).style.perspective = '900px';

    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    const layers = card.querySelectorAll<HTMLElement>('[data-depth]');
    const layerTos = Array.from(layers).map((l) => ({
      x: gsap.quickTo(l, 'x', { duration: 0.6, ease: 'power3.out' }),
      y: gsap.quickTo(l, 'y', { duration: 0.6, ease: 'power3.out' }),
      depth: parseFloat(l.dataset.depth || '20'),
    }));

    const onMove = (e: MouseEvent) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5; // -0.5 … 0.5
      const py = (e.clientY - r.top) / r.height - 0.5;
      rx(-py * strength);
      ry(px * strength);
      layerTos.forEach((t) => {
        t.x(px * t.depth);
        t.y(py * t.depth);
      });
    };
    const onLeave = () => {
      rx(0);
      ry(0);
      layerTos.forEach((t) => {
        t.x(0);
        t.y(0);
      });
    };
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
    tiltCleanups.push(() => {
      card.removeEventListener('mousemove', onMove);
      card.removeEventListener('mouseleave', onLeave);
    });
  });
}

function zooms() {
  gsap.utils.toArray<HTMLElement>('[data-zoom]').forEach((el) => {
    gsap.fromTo(
      el,
      { scale: 1.06 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: 0.5 },
      },
    );
  });
}

/** Punto neón que vuela desde el botón hasta el icono del carrito + rebote del contador. */
export function flyToCart(fromEl: HTMLElement) {
  const cartBtn = document.querySelector<HTMLElement>('[data-cart-button]');
  const badge = document.querySelector<HTMLElement>('[data-cart-badge]');
  if (badge) {
    gsap.fromTo(badge, { scale: 1 }, { scale: 1.5, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' });
  }
  if (!cartBtn || reduced()) return;

  const a = fromEl.getBoundingClientRect();
  const b = cartBtn.getBoundingClientRect();
  const dot = document.createElement('div');
  Object.assign(dot.style, {
    position: 'fixed',
    left: `${a.left + a.width / 2 - 7}px`,
    top: `${a.top + a.height / 2 - 7}px`,
    width: '14px',
    height: '14px',
    borderRadius: '50%',
    background: '#95FC00',
    boxShadow: '0 0 18px #95FC00',
    zIndex: '999',
    pointerEvents: 'none',
  });
  document.body.appendChild(dot);
  gsap.to(dot, {
    duration: 0.7,
    ease: 'power2.in',
    motionPath: undefined,
    x: b.left + b.width / 2 - (a.left + a.width / 2),
    y: b.top + b.height / 2 - (a.top + a.height / 2),
    scale: 0.35,
    onComplete: () => dot.remove(),
  });
}

export function initMotion() {
  document.documentElement.classList.toggle('motion', !reduced());
  if (reduced()) return;
  initLenis();
  heroIntro();
  reveals();
  parallax();
  counters();
  tilts();
  zooms();
}

export function destroyMotion() {
  ScrollTrigger.getAll().forEach((st) => st.kill());
  tiltCleanups.forEach((fn) => fn());
  tiltCleanups = [];
  if (tickerFn) gsap.ticker.remove(tickerFn);
  tickerFn = null;
  lenis?.destroy();
  lenis = null;
}
