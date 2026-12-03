// Weka signing config ya release kwenye Gradle ikiwa keystore ya release imetolewa na CI.
const fs = require('fs');
const path = require('path');

if (!process.env.ANDROID_KEYSTORE_PATH) {
  console.warn('[Chuini build] Keystore haijatolewa; release itatumia signing config ya kawaida ya Expo/Android.');
  process.exit(0);
}

const file = path.join(__dirname, 'android', 'app', 'build.gradle');
if (!fs.existsSync(file)) throw new Error('android/app/build.gradle haijapatikana baada ya Expo prebuild.');
let source = fs.readFileSync(file, 'utf8');

function blockBounds(text, expression, from = 0) {
  const match = expression.exec(text.slice(from));
  if (!match) return null;
  const start = from + match.index;
  const open = text.indexOf('{', start);
  if (open < 0) return null;
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}' && --depth === 0) return { start, open, close: i };
  }
  return null;
}

const signing = blockBounds(source, /signingConfigs\s*\{/);
if (!signing) throw new Error('Gradle signingConfigs block haijapatikana.');
const releaseConfig = `\n        release {\n            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))\n            storePassword System.getenv("KEYSTORE_PASSWORD")\n            keyAlias System.getenv("KEY_ALIAS")\n            keyPassword System.getenv("KEYSTORE_PASSWORD")\n        }\n`;
if (!/\brelease\s*\{/.test(source.slice(signing.open + 1, signing.close))) {
  source = source.slice(0, signing.close) + releaseConfig + source.slice(signing.close);
}

const buildTypes = blockBounds(source, /buildTypes\s*\{/);
if (!buildTypes) throw new Error('Gradle buildTypes block haijapatikana.');
const release = blockBounds(source, /release\s*\{/, buildTypes.open + 1);
if (!release || release.start >= buildTypes.close) throw new Error('Gradle buildTypes.release block haijapatikana.');
let releaseBody = source.slice(release.open + 1, release.close);
if (/signingConfig\s+signingConfigs\.[A-Za-z0-9_]+/.test(releaseBody)) {
  releaseBody = releaseBody.replace(/signingConfig\s+signingConfigs\.[A-Za-z0-9_]+/, 'signingConfig signingConfigs.release');
} else {
  releaseBody = '\n            signingConfig signingConfigs.release' + releaseBody;
}
source = source.slice(0, release.open + 1) + releaseBody + source.slice(release.close);
fs.writeFileSync(file, source);
console.log('[Chuini build] Release APK itasainiwa kwa keystore iliyotolewa na GitHub Actions.');
