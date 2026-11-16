import { cp, mkdir, mkdtemp, readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
await mkdir(path.join(root, 'scratch'), { recursive: true });
const stage = await mkdtemp(path.join(root, 'scratch/ios-cloud-source-'));
const entries = [
  '.github/workflows/build-ios.yml', 'package.json', 'package-lock.json',
  'capacitor.config.json', 'index.html', 'manifest.json', 'sw.js',
  'privacy.html', 'gizlilik-politikasi.html', 'IOS_KURULUM.md', 'SESLI_HABER.md',
  'assets', 'src', 'ios', 'tests/audio.test.mjs',
  'scripts/prepare-web.mjs', 'scripts/compose-control-bridge.mjs',
  'scripts/check-ios.mjs', 'scripts/package-ios-ipa.mjs',
  'android/app/build.gradle', 'android/gradle.properties',
];
const excluded = new Set(['build', 'DerivedData', 'Pods', 'output', 'public', 'symlinks',
  'GoogleService-Info.plist', 'google-services.json', 'capacitor.config.json', 'config.xml',
  'xcuserdata', 'capacitor-cordova-ios-plugins', '.git', 'node_modules']);
for (const entry of entries) {
  const dest = path.join(stage, entry);
  await mkdir(path.dirname(dest), { recursive: true });
  await cp(path.join(root, entry), dest, {
    recursive: true,
    filter: file => file === path.join(root, entry) ||
      (!excluded.has(path.basename(file)) && !path.basename(file).startsWith('.env')),
  });
}
const output = path.join(root, 'Gokturk-iOS-Cloud-Source.zip');
const result = process.platform === 'darwin'
  ? spawnSync('/usr/bin/ditto', ['-c', '-k', '--norsrc', stage, output], { encoding: 'utf8' })
  : spawnSync('tar', ['-a', '-c', '-f', output, '-C', stage, '.'], { encoding: 'utf8' });
if (result.error) throw result.error;
if (result.status !== 0) throw new Error(result.stderr);
// Check the ZIP central directory and verify it is a real archive.
const bytes = await readFile(output);
if (bytes.readUInt32LE(0) !== 0x04034b50) throw new Error('Expected ZIP archive');
console.log(`Cloud source archive ready: ${path.basename(output)}`);
console.log('Contains mobile sources only. This is not a compiled IPA.');
