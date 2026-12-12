import { appendFileSync, existsSync } from 'node:fs';

/**
 * Signs the release APK with the project's own keystore when the build provides one.
 *
 * The generated Gradle file signs release builds with the public Android debug key, which is
 * fine for a test install and wrong for a distributable file. This appends one more `android {}`
 * block, which Gradle evaluates after the generated one, so the project's key takes over without
 * rewriting the generated file.
 */

const GRADLE = 'android/app/build.gradle';
const KEYSTORE = (process.env.ODI_KEYSTORE_PATH ?? '').trim();
const STORE_PASSWORD = (process.env.ODI_KEYSTORE_PASSWORD ?? '').trim();
const KEY_ALIAS = (process.env.ODI_KEY_ALIAS ?? '').trim();
const KEY_PASSWORD = (process.env.ODI_KEY_PASSWORD ?? '').trim() || STORE_PASSWORD;

function note(message) {
  console.log(`::notice::${message}`);
}

const configured = KEYSTORE && STORE_PASSWORD && KEY_ALIAS;

if (!configured) {
  note(
    'Sin clave de firma del proyecto: el APK se firma con la clave de depuración de Android. ' +
      'Se instala en el teléfono, pero no sirve para publicarlo en la tienda.',
  );
  process.exit(0);
}

if (!existsSync(KEYSTORE)) {
  console.error(`::error::No existe el archivo de firma indicado en ODI_KEYSTORE_PATH.`);
  process.exit(1);
}

const escape = (value) => value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

const block = `
// Firma del proyecto, añadida por scripts/ci/apply-signing.mjs
android {
    signingConfigs {
        odiRelease {
            storeFile file('${escape(KEYSTORE)}')
            storePassword '${escape(STORE_PASSWORD)}'
            keyAlias '${escape(KEY_ALIAS)}'
            keyPassword '${escape(KEY_PASSWORD)}'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.odiRelease
        }
    }
}
`;

appendFileSync(GRADLE, block);
note('Firma del proyecto aplicada al APK de release.');
