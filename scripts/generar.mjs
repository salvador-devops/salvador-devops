// Dibuja tu perfil y escribe el README. Sin dependencias: node scripts/generar.mjs
// Con GITHUB_TOKEN en el entorno, primero actualiza tus contribuciones reales.
import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync } from 'node:fs';
import * as C from './contenido.mjs';
import { alt, cuentas } from './lienzo.mjs';
import dibuja from './linea.mjs';

const raiz = new URL('../', import.meta.url);

async function contribuciones() {
  const ruta = new URL('scripts/recursos/contribuciones.json', raiz), token = process.env.GITHUB_TOKEN;
  if (!token) return JSON.parse(readFileSync(ruta));
  const query = 'query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}';
  const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': C.usuario }, body: JSON.stringify({ query, variables: { u: C.usuario } }) });
  const j = await r.json(), sem = j.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!sem) throw new Error('GitHub no devolvió contribuciones: ' + JSON.stringify(j.errors ?? j));
  const nivel = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
  const dias = sem.flatMap((s) => s.contributionDays.map((d) => [d.date, d.contributionCount, Math.max(0, nivel.indexOf(d.contributionLevel))]));
  writeFileSync(ruta, JSON.stringify(dias) + '\n');
  return dias;
}

const dias = await contribuciones(), compu = dibuja(C, dias, false), movil = dibuja(C, dias, true);
const assets = new URL('assets/', raiz);
mkdirSync(assets, { recursive: true });
for (const f of readdirSync(assets)) if (f.endsWith('.svg')) rmSync(new URL(f, assets));
for (const [n, L] of compu) writeFileSync(new URL(n + '.svg', assets), L.svg());
for (const [n, L] of movil) writeFileSync(new URL(n + '-movil.svg', assets), L.svg());

const pic = (n, L, w) => `<picture><source media="(max-width: 600px)" srcset="./assets/${n}-movil.svg"><img src="./assets/${n}.svg" width="${w}" align="top" alt="${alt(L)}"></picture>`;
const url = Object.fromEntries(C.enlaces.map(([a, u]) => ['enlace-' + a, u]));
const piezas = compu.filter(([n]) => !url[n]).map(([n, L]) => pic(n, L, '100%')).join('\n');
const enlaces = compu.filter(([n]) => url[n]).map(([n, L]) => `<a href="${url[n]}">${pic(n, L, '50%')}</a>`).join('');
writeFileSync(new URL('README.md', raiz), `<p>\n${piezas}\n${enlaces}\n</p>\n`);
console.log('Listo:', cuentas(dias));
