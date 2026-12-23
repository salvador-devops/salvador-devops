// Cada dibujo del perfil, por separado. El README los acomoda entre el texto.
import { Lienzo, R, arbol, cuadritos, cuentas } from './lienzo.mjs';
const NEGRO = '#0a090b', CLARO = '#f3f1f4', GRIS = '#98939e', RAYA = '#2b282f', NIVELES = ['#211e26', '#532f73', '#7c3f86', '#a9527f', '#eda3b6'];
const tono = (id, x1, y1, x2, y2, a = '#8a5fc6', b = '#b03a62') => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const TRAZO = '@keyframes corre{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}#l{stroke-dasharray:1;animation:corre 3s cubic-bezier(.4,0,.2,1) both}';
const linea = (d) => `<path id="l" pathLength="1" d="${d}" fill="none" stroke="url(#t)" stroke-width="3" stroke-linejoin="round"/>`;

function banner(C) {
  const L = new Lienzo(840, 240, NEGRO, C.nombre);
  L.defs = tono('t', 0, 0, 840, 0); L.css = TRAZO;
  return L.add(linea('M0 200H596C716 200 676 44 796 44H840')).texto(C.nombre, 38, 154, 154, CLARO, { f: 'm', tr: -35 });
}

// Las frases se escriben y se borran letra por letra.
function escribe(C) {
  const W = 480, tam = 26, L = new Lienzo(W, 44, null, C.frases.join('. ')), sube = .06, baja = .03, pausa = 2.4, hueco = .4;
  let t = .3; const turnos = C.frases.map((f) => { const n = [...f].length, a = t, b = a + n * sube + pausa; t = b + n * baja + hueco; return { f, n, a, b }; }), T = t, pc = (s) => (s / T * 100).toFixed(2), pasos = [];
  turnos.forEach(({ f, n, a, b }, k) => {
    const letras = [...f], x0 = (W - L.mide(f, tam)) / 2;
    pasos.push([k ? a - .2 : 0, x0]);
    letras.forEach((c, i) => {
      const on = a + i * sube, off = b + (n - i) * baja, x = x0 + L.mide(letras.slice(0, i + 1).join(''), tam) - L.mide(c, tam);
      L.css += `@keyframes f${k}_${i}{0%,${pc(on - .01)}%{opacity:0}${pc(on)}%,${pc(off - .01)}%{opacity:1}${pc(off)}%,100%{opacity:0}}`;
      if (c !== ' ') { L.add(`<g opacity="${k ? 0 : 1}" style="animation:f${k}_${i} ${T.toFixed(2)}s linear infinite">`).texto(c, x, 30, tam, '#9a74cf').add('</g>'); }
      const fin = x0 + L.mide(letras.slice(0, i + 1).join(''), tam) + 3; pasos.push([on, fin], [off, x - x0 + x0 + 3]);
    });
  });
  pasos.sort((p, q) => p[0] - q[0]);
  L.css += `@keyframes c{${pasos.map(([s, x]) => `${pc(s)}%{transform:translateX(${x.toFixed(1)}px)}`).join('')}}@keyframes p{50%{opacity:0}}.c{animation:c ${T.toFixed(2)}s steps(1) infinite}.p{animation:p 1s steps(1) infinite}@media (prefers-reduced-motion:reduce){.c{display:none}}`;
  return L.add(`<g class="c"><rect class="p" y="9" width="2" height="26" fill="#b03a62"/></g>`);
}

function sauceMangle() {
  const L = new Lienzo(330, 380, null, 'A tree with willow branches and mangrove roots');
  L.defs = tono('t', 0, 20, 0, 376, '#9a74cf', '#b8446c');
  arbol(L, { cx: 165, y0: 14, k: 1, suelo: 374, color: 'url(#t)', grosor: 1.5 });
  return L.add(`<path d="M8 375H322" stroke="#b8446c" stroke-width="2.5"/>`);
}

function actividad(dias, m) {
  const W = m ? 420 : 840, x = m ? 26 : 44, H = m ? 372 : 336, r = cuentas(dias), contrib = r.total === 1 ? 'contribution' : 'contributions', mejor = Math.max(...dias.map((d) => d[1]));
  const L = new Lienzo(W, H, NEGRO, `${r.total} ${contrib} in the last year, ${r.racha}-day streak, ${mejor} on the best day`), t = m ? 46 : 60, col = (W - 2 * x) / 3;
  L.css = TRAZO; L.defs = tono('t', 0, H, W, H);
  [[r.total, m ? [contrib, 'last year'] : [`${contrib} in the last year`]], [r.racha, ['day streak']], [mejor, m ? ['on my', 'best day'] : ['on my best day']]].forEach(([n, ls], i) => {
    const cx = x + col * (i + .5); if (i) L.add(R(x + col * i, 38, 1, m ? 86 : 76, RAYA));
    L.texto(String(n), cx - L.mide(String(n), t, 'm') / 2, m ? 78 : 86, t, CLARO, { f: 'm' }); ls.forEach((l, k) => L.texto(l, cx - L.mide(l, m ? 17 : 18) / 2, (m ? 104 : 114) + k * 21, m ? 17 : 18, GRIS));
  });
  const y = m ? 204 : 186, h = cuadritos(L, dias, { x, y, w: W - 2 * x, cuantas: m ? 26 : 53, colores: NIVELES, texto: GRIS });
  // la línea entra por la izquierda, pasa por debajo y termina en el cuadro de hoy
  const b = H - 30, e = (h.paso - h.lado) / 2, a0 = h.x - e, a1 = h.x + h.lado + e, s0 = h.y - e, s1 = h.y + h.lado + e, c = (a0 + a1) / 2;
  return L.add(linea(`M0 ${b}H${c - 8}Q${c} ${b} ${c} ${b - 8}V${s1}H${a0}V${s0}H${a1}V${s1}H${c}`));
}

function etiqueta(t, color) {
  const tam = 17, px = 14, pt = color ? 17 : 0, L = new Lienzo(10, 34, null, t), w = Math.round(L.mide(t, tam)) + px * 2 + pt;
  L.w = w; L.add(R(0, 0, w, 34, color ? '#1b1820' : '#4f1f5e', 'rx="5"'));
  if (color) L.add(`<circle cx="${px + 4}" cy="17" r="4" fill="${color}"/>`);
  return L.texto(t, px + pt, 23, tam, CLARO);
}

export function piezas(C, dias) {
  return [['banner', banner(C)], ['typing', escribe(C)], ['sauce-and-mangle', sauceMangle()], ['activity', actividad(dias)], ['activity-mobile', actividad(dias, true)], ...C.etiquetas.map(([a, t, g]) => ['badge-' + a, etiqueta(t, C.colores[g])])];
}
