// Dibuja las piezas del perfil. Sin dependencias: node scripts/generar.mjs
// Con GITHUB_TOKEN en el entorno, primero actualiza tus contribuciones reales.
import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync } from 'node:fs';
import * as C from './contenido.mjs';
import { cuentas } from './lienzo.mjs';
import { piezas } from './piezas.mjs';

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

const dias = await contribuciones();
const assets = new URL('assets/', raiz);
mkdirSync(assets, { recursive: true });
for (const f of readdirSync(assets)) if (f.endsWith('.svg')) rmSync(new URL(f, assets));
for (const [n, L] of piezas(C, dias)) writeFileSync(new URL(n + '.svg', assets), L.svg());
console.log('Listo:', cuentas(dias));
