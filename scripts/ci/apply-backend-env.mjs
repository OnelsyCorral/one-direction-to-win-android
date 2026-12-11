import { readFileSync, writeFileSync } from 'node:fs';

/**
 * Points the app at the backend a GitHub build must use.
 *
 * Newly rewrites these two URLs itself when it builds a release, but a build made
 * anywhere else keeps the development URLs that live in the source. This script runs
 * before `expo prebuild` so a build outside Newly is explicit about where its users
 * would land, and refuses to produce a release that would sign people into the
 * development database.
 */

const FILE = 'src/lib/auth.ts';
const MODE = (process.env.ODI_BACKEND ?? 'prod').trim().toLowerCase();

function fail(message) {
  console.error(`::error::${message}`);
  process.exit(1);
}

function isHTTPS(value) {
  return /^https:\/\/[A-Za-z0-9.-]+(:\d+)?(\/.*)?$/.test(value) && !/\s/.test(value);
}

const source = readFileSync(FILE, 'utf8');
const current = (name) => source.match(new RegExp(`export const ${name} = '([^']*)';`))?.[1] ?? '';
const configured = (envName, currentName) => (process.env[envName] ?? '').trim() || current(currentName);

// In test mode the app keeps the backend baked into the source, so a build needs no setup.
const AUTH_URL = configured('ODI_AUTH_URL', 'AUTH_URL');
const API_URL = configured('ODI_API_URL', 'API_URL');

if (!isHTTPS(AUTH_URL) || !isHTTPS(API_URL)) {
  fail(
    'Faltan ODI_AUTH_URL y ODI_API_URL (o no son direcciones https válidas). ' +
      'Sin ellas la APK no sabría a qué servidor conectarse.',
  );
}

if (MODE === 'test') {
  console.warn('::warning::Compilación de PRUEBA: la APK apuntará a la base de datos de desarrollo.');
} else if (MODE === 'prod') {
  if (AUTH_URL.includes('-dev.') || API_URL.includes('-dev.')) {
    fail(
      'Las direcciones configuradas son del backend de desarrollo. Una APK publicable no puede ' +
        'guardar cuentas reales en la base de desarrollo.',
    );
  }
} else {
  fail(`ODI_BACKEND debe ser "prod" o "test", no "${MODE}".`);
}

const patched = source
  .replace(/(export const AUTH_URL = )'[^']*';/, `$1'${AUTH_URL}';`)
  .replace(/(export const API_URL = )'[^']*';/, `$1'${API_URL}';`);

if (!/export const AUTH_URL = '[^']*';/.test(patched) || !/export const API_URL = '[^']*';/.test(patched)) {
  fail(`No se pudieron localizar las direcciones del servidor en ${FILE}.`);
}

writeFileSync(FILE, patched);

const host = (value) => new URL(value).host;
console.log(`Modo: ${MODE}`);
console.log(`Sesiones: ${host(AUTH_URL)}`);
console.log(`Datos:    ${host(API_URL)}`);
