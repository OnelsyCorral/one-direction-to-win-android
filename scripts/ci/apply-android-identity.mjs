import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

/**
 * Gives a GitHub build its own Android package name.
 *
 * The project keeps `app.newly.preview` so Newly's preview binary stays reusable, but an APK
 * handed to a person is a real app: it needs its own id, not the shared preview placeholder,
 * or it would collide with the preview client on the same phone.
 *
 * It also writes the build-provenance manifest the project's own config plugin expects, so a
 * build on a checkout without Newly's session data still has the commit it came from.
 */

const FILE = 'app.json';
const PACKAGE = (process.env.ODI_ANDROID_PACKAGE ?? '').trim();

function writeProvenance() {
  try {
    const sourceCommit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const nativeFingerprint = execFileSync('git', ['rev-parse', 'HEAD^{tree}'], { encoding: 'utf8' })
      .trim()
      .padEnd(64, '0')
      .slice(0, 64);
    const manifest = {
      schemaVersion: 1,
      sourceCommit,
      turnId: `github:${process.env.GITHUB_RUN_ID ?? sourceCommit.slice(0, 12)}`,
      nativeFingerprint,
      buildIdentity: `github-${process.env.GITHUB_RUN_ID ?? 'local'}`,
      createdAt: new Date().toISOString(),
    };
    mkdirSync('.newly', { recursive: true });
    writeFileSync('.newly/build-provenance.json', `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`Origen del build: ${sourceCommit.slice(0, 12)}`);
  } catch {
    console.log('Sin datos de origen del build: se usarán los que genere la preparación.');
  }
}

writeProvenance();

if (!PACKAGE) {
  console.log('Sin ODI_ANDROID_PACKAGE: se conserva el identificador del proyecto.');
  process.exit(0);
}

if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(PACKAGE)) {
  console.error(`::error::"${PACKAGE}" no es un identificador de Android válido.`);
  process.exit(1);
}

const config = JSON.parse(readFileSync(FILE, 'utf8'));
config.expo.android = { ...config.expo.android, package: PACKAGE };
writeFileSync(FILE, `${JSON.stringify(config, null, 2)}\n`);

console.log(`Identificador de la app: ${PACKAGE}`);
