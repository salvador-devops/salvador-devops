// Una sola línea recorre todo el perfil y termina en el cuadrito de hoy.
import { Lienzo, R, arbol, cuadritos, cuentas, frase, titulos, pie } from './lienzo.mjs';
const NEGRO = '#0a090b', CLARO = '#f3f1f4', GRIS = '#98939e', LILA = '#b79be0', ROSA = '#dd8ba3', NIVELES = ['#211e26', '#532f73', '#7c3f86', '#a9527f', '#eda3b6'];
export default function (C, dias, m) {
  const P = C.principal, E = C.empresa, T = titulos(C), W = m ? 420 : 840, x = m ? 40 : 72, a = m ? 14 : 28, b = W - a, R0 = m ? 30 : 52, c = 420, u = 20, al = 28;
  const x1 = W - x, r = cuentas(dias), F = frase(r), L = new Lienzo(W, 10, NEGRO, Object.values(T).join(' '));
  // Alturas de los cuatro tramos de la línea; crecen con el texto.
  const nR = L.renglones(C.resumen, m ? W - 2 * x : x1 - c, u).length, nP = L.renglones(P.texto, m ? W - 2 * x : x1 - c, u).length, nE = L.renglones(E.texto, m ? W - 2 * x : 330, u).length, nS = C.stack.length;
  const h0 = m ? 206 + nR * al : 270 + nR * al, h1 = h0 + (m ? 224 + nP * al : Math.max(292, 184 + nP * al)), h2 = h1 + (m ? 490 + nE * al : Math.max(430, 340 + nE * al)), h3 = h2 + (m ? 306 + nS * 62 : 288 + nS * 38);
  const h = [h0, h1, h2, h3], H = h3 + 34; L.h = H; L.out[0] = R(0, 0, W, H, NEGRO);
  const hoy = cuadritos(L, dias, { x, y: h[3] - (m ? 142 : 120), w: x1 - x, cuantas: m ? 26 : 53, colores: NIVELES, texto: GRIS });
  // la línea pasa por debajo, sube por los días que faltan de la semana y enmarca el de hoy
  const e = (hoy.paso - hoy.lado) / 2, q0 = hoy.x - e, q1 = hoy.x + hoy.lado + e, s0 = hoy.y - e, s1 = hoy.y + hoy.lado + e, cxh = (q0 + q1) / 2, rr = 8;
  const d = `M${W} ${h[0]}H${a + R0}Q${a} ${h[0]} ${a} ${h[0] + R0}V${h[1] - R0}Q${a} ${h[1]} ${a + R0} ${h[1]}H${b - R0}Q${b} ${h[1]} ${b} ${h[1] + R0}V${h[2] - R0}Q${b} ${h[2]} ${b - R0} ${h[2]}H${a + R0}Q${a} ${h[2]} ${a} ${h[2] + R0}V${h[3] - R0}Q${a} ${h[3]} ${a + R0} ${h[3]}H${(cxh - rr).toFixed(1)}Q${cxh.toFixed(1)} ${h[3]} ${cxh.toFixed(1)} ${h[3] - rr}V${s1.toFixed(1)}H${q0.toFixed(1)}V${s0.toFixed(1)}H${q1.toFixed(1)}V${s1.toFixed(1)}H${cxh.toFixed(1)}`;
  L.defs = `<linearGradient id="tono" gradientUnits="userSpaceOnUse" x1="0" y1="${h[0]}" x2="0" y2="${h[3]}"><stop offset=".12" stop-color="#8a5fc6"/><stop offset=".62" stop-color="#a02c52"/></linearGradient><linearGradient id="savia" gradientUnits="userSpaceOnUse" x1="0" y1="${h[2] - 380}" x2="0" y2="${h[2]}"><stop offset="0" stop-color="${LILA}"/><stop offset="1" stop-color="#d0708c"/></linearGradient>`;
  L.css = '@keyframes corre{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}#l{stroke-dasharray:1;animation:corre 5s cubic-bezier(.4,0,.2,1) both}';
  L.add(`<path id="l" pathLength="1" d="${d}" fill="none" stroke="url(#tono)" stroke-width="${m ? 2.5 : 3}" stroke-linejoin="round"/>`);
  const tn = m ? 84 : 158; L.texto(C.nombre, x - tn * .07, m ? 112 : 176, tn, CLARO, { f: 'm', tr: -35 });
  L.texto(C.puesto, x, m ? 160 : 242, u, CLARO); L.parrafo(C.resumen, m ? x : c, m ? 190 : 242, m ? W - 2 * x : x1 - c, u, GRIS, al);
  const tt = m ? 58 : 80;
  L.texto(P.nombre, x - tt * .06, h[0] + (m ? 82 : 106), tt, CLARO, { f: 'm', tr: -28 });
  if (m) { L.texto(P.rol, x, h[0] + 122, u, LILA); L.parrafo(P.texto, x, h[0] + 164, W - 2 * x, u, CLARO, al); L.texto(P.hecho, x, h[1] - 32, 18, GRIS); }
  else { L.texto(P.rol, x, h[1] - 84, u, LILA).texto(P.hecho, x, h[1] - 56, u, GRIS); L.parrafo(P.texto, c, h[1] - 56, x1 - c, u, CLARO, al, true); }
  // el árbol se para sobre la línea: ramas de sauce, raíces de mangle
  if (m) {
    L.texto(E.renglones.join(' '), x - 3, h[1] + 78, 50, CLARO, { f: 'm', tr: -28 }).texto(E.estado, x, h[1] + 120, u, ROSA).texto(E.giro, x, h[1] + 162, u, CLARO); L.parrafo(E.texto, x, h[1] + 190, W - 2 * x, u, GRIS, al);
    arbol(L, { cx: 210, y0: h[2] - 296, k: .82, suelo: h[2], color: 'url(#savia)', espera: 1.6 });
  } else {
    E.renglones.forEach((t, i) => L.texto(t, x - tt * .06, h[1] + 106 + i * 82, tt, CLARO, { f: 'm', tr: -28 }));
    L.texto(E.estado, x, h[1] + 236, u, ROSA).texto(E.giro, x, h[2] - 56 - nE * al, u, CLARO); L.parrafo(E.texto, x, h[2] - 56, 330, u, GRIS, al, true);
    arbol(L, { cx: 610, y0: h[2] - 372, k: 1.03, suelo: h[2], color: 'url(#savia)', espera: 1.6 });
  }
  C.stack.forEach(([k, t], i) => { if (m) { const z = h[2] + 52 + i * 62; L.texto(k, x, z, 17, GRIS).texto(t, x, z + 25, 19, CLARO); } else { const z = h[2] + 66 + i * 38; L.texto(k, x, z, u, GRIS).texto(t, c, z, u, CLARO); } });
  const ye = h[3] - (m ? 214 : 176);
  L.texto(`${r.total} ${F[0]} ${F[1]}`, x, ye, m ? 19 : u, CLARO); if (m) L.texto(`${r.racha} ${F[2]} ${F[3]}`, x, ye + 26, 19, GRIS); else L.texto(`${r.racha} ${F[2]} ${F[3]}`, c, ye, u, GRIS);
  return [['perfil', L], ...pie(C, m, { fondo: NEGRO, texto: CLARO, raya: '#a02c52', linea: NEGRO, margen: x, f: 'r', arriba: false })];
}
