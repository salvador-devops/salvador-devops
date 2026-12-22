// Herramientas de dibujo.
import { readFileSync } from 'node:fs';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const R = (x, y, w, h, f, e = '') => `<rect x="${+(+x).toFixed(1)}" y="${+(+y).toFixed(1)}" width="${+(+w).toFixed(1)}" height="${+(+h).toFixed(1)}" fill="${f}" ${e}/>`;
const letras = JSON.parse(readFileSync(new URL('recursos/letras.json', import.meta.url)));

export class Lienzo {
  constructor(w, h, fondo, titulo) { Object.assign(this, { L: letras, w, h, titulo, usadas: new Map(), css: '', defs: '', out: [R(0, 0, w, h, fondo)] }); }
  add(...s) { this.out.push(...s); return this; }
  mide(t, tam, f = 'r', tr = 0) { const F = this.L[f], c = [...t]; return c.reduce((a, l, i) => a + (F.g[l] ?? F.g['?'])[0] + (F.k[l + c[i + 1]] ?? 0) + tr, 0) * tam / 1000; }
  // Texto como trazos: se ve igual en cualquier equipo, sin fuentes externas.
  texto(t, x, y, tam, color, { f = 'r', fin = false, tr = 0 } = {}) {
    if (fin) x -= this.mide(t, tam, f, tr);
    const F = this.L[f], c = [...t]; let p = 0;
    const g = c.map((l, i) => {
      const [av, d] = F.g[l] ?? F.g['?'], id = f + l.codePointAt(0).toString(36), u = d ? `<use href="#${id}" x="${p}"/>` : '';
      if (d) this.usadas.set(id, d);
      p += av + (F.k[l + c[i + 1]] ?? 0) + tr; return u;
    }).join('');
    return this.add(`<g transform="translate(${+x.toFixed(2)} ${+y.toFixed(2)}) scale(${tam / 1000})" fill="${color}">${g}</g>`);
  }
  renglones(t, max, tam) { const r = ['']; for (const p of t.split(' ')) { const n = r.at(-1) ? r.at(-1) + ' ' + p : p; if (this.mide(n, tam) > max && r.at(-1)) r.push(p); else r[r.length - 1] = n; } return r; }
  // Devuelve la línea base del último renglón. Con "abajo", y es la del último.
  parrafo(t, x, y, max, tam, color, alto, abajo = false) {
    const r = this.renglones(t, max, tam); if (abajo) y -= (r.length - 1) * alto;
    r.forEach((l, i) => this.texto(l, x, y + i * alto, tam, color)); return y + (r.length - 1) * alto;
  }
  svg() {
    const defs = [...this.usadas].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" width="${this.w}" height="${this.h}" preserveAspectRatio="none" role="img" aria-label="${esc(this.titulo)}"><title>${esc(this.titulo)}</title>${this.css ? `<style>${this.css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` : ''}<defs>${this.defs}${defs}</defs>\n${this.out.join('\n')}\n</svg>\n`;
  }
}
export const alt = (L) => esc(L.titulo);

// Cada línea es rama y raíz a la vez: sube del suelo como raíz de mangle y cae como rama de sauce.
export function arbol(L, { cx, y0, k, suelo, color, grosor = 1.4, estira = 0, espera = 0 }) {
  const Y = (v) => +(y0 + v * k).toFixed(1), n = 12; let d = '';
  for (let i = 1; i <= n; i++) for (const s of [-1, 1]) {
    const X = (v) => +(cx + s * v * k).toFixed(1), rama = 5 + i * 12.6, raiz = 3 + i * 11.4, tronco = i * .95 - .4, e = estira;
    const copa = -8 + 34 * (i / n) ** 2, punta = Math.max(104 + 18 * i / n, 150 + e * .5 + (34 + e * .2) * Math.sin(i * 1.9 + s * .8) - (42 + e * .3) * (i / n) ** 3 - (i < 3 ? 46 : 0)), nudo = 262 + e - i * 3.2;
    d += `<path pathLength="1" style="animation-delay:${(espera + i * .05).toFixed(2)}s" d="M${X(raiz)} ${suelo}V${Y(nudo + 92)}C${X(raiz)} ${Y(nudo + 34)} ${X(tronco)} ${Y(nudo + 52)} ${X(tronco)} ${Y(nudo - 10)}V${Y(112)}C${X(tronco)} ${Y(copa)} ${X(rama)} ${Y(copa - 6)} ${X(rama)} ${Y(84 + 18 * i / n)}V${Y(punta)}"/>`;
  }
  L.css += '@keyframes crece{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}path[pathLength]{stroke-dasharray:1;animation:crece 3.2s cubic-bezier(.45,0,.2,1) both}';
  L.add(`<g fill="none" stroke="${color}" stroke-width="${grosor}">${d}</g>`);
}

const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
// Los cuadritos de GitHub: una columna por semana, un cuadro por día, con los mismos cinco niveles.
// y es la parte de arriba de los cuadros; los meses van encima. Devuelve dónde quedó el día de hoy.
export function cuadritos(L, dias, { x, y, w, cuantas, colores, texto, tam = 16 }) {
  const ini = new Date(dias[0][0] + 'T00:00Z').getUTCDay(), sem = [];
  dias.forEach((d, i) => (sem[Math.floor((i + ini) / 7)] ??= []).push([(i + ini) % 7, ...d]));
  const v = sem.slice(-cuantas), paso = w / (v.length - .22), lado = paso * .78; let prev = null, ult = -999, hoy;
  v.forEach((s, i) => {
    const px = x + i * paso;
    s.forEach(([d, , , n]) => { L.add(R(px, y + d * paso, lado, lado, colores[n], `rx="${(lado * .18).toFixed(1)}"`)); hoy = { x: px, y: y + d * paso, lado, paso }; });
    const m = +s[0][1].slice(5, 7) - 1, t = MES[m];
    if (prev !== null && m !== prev && px - ult > tam * 2.4 && px + L.mide(t, tam) <= x + w) { L.texto(t, px, y - 12, tam, texto); ult = px; }
    prev = m;
  });
  return { ...hoy, abajo: y + 6 * paso + lado };
}
export function cuentas(dias) {
  let racha = 0, i = dias.length - 1;
  if (i >= 0 && !dias[i][1]) i--; // el día de hoy todavía puede sumar
  while (i >= 0 && dias[i][1]) { racha++; i--; }
  return { total: dias.reduce((a, d) => a + d[1], 0), racha };
}
export const frase = (r) => [`${r.total === 1 ? 'contribución' : 'contribuciones'}`, 'en el último año', `${r.racha === 1 ? 'día' : 'días'}`, `${r.racha === 1 ? 'seguido' : 'seguidos'}`];
export const titulos = (C) => ({
  persona: `${C.nombre}. ${C.puesto}. ${C.resumen}`,
  principal: `${C.principal.nombre}. ${C.principal.rol}. ${C.principal.texto} Tecnologías: ${C.principal.hecho}.`,
  empresa: `${C.empresa.renglones.join(' ')}. ${C.empresa.estado}. ${C.empresa.giro}. ${C.empresa.texto}`,
  stack: 'Tecnologías. ' + C.stack.map(([a, b]) => `${a}: ${b}`).join('. ') + '.',
  actividad: 'Mi actividad en GitHub durante el último año. Se actualiza todos los días.',
});
// Los dos enlaces del pie, uno a la izquierda y otro a la derecha.
export function pie(C, m, { fondo, texto, raya, linea, margen, f = 'm', arriba = true }) {
  return C.enlaces.map(([a, , largo, corto], i) => {
    const W = m ? 210 : 420, H = m ? 76 : 88, t = m ? corto : largo, tam = m ? 19 : 22, L = new Lienzo(W, H, fondo, largo), w = L.mide(t, tam, f), x = i ? W - margen - w : margen, y = m ? 42 : 52;
    if (arriba) L.add(R(i ? 0 : margen, 0, W - margen, 1, linea));
    L.texto(t, x, y, tam, texto, { f }).add(R(x, y + 7, w, 1.5, raya));
    return ['enlace-' + a, L];
  });
}
