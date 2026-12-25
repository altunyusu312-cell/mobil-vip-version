import assert from 'node:assert/strict';
import { readFile, access, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const plist = require('plist');
const { parseStringPromise } = require('xml2js');
const xcode = require('xcode');
const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFile(path.join(root, file), 'utf8');
const config = JSON.parse(await read('capacitor.config.json'));
assert.equal(config.server.iosScheme, 'capacitor');
assert.equal(config.ios.contentInset, 'never');
const info = plist.parse(await read('ios/App/App/Info.plist'));
assert.equal(info.CFBundleDisplayName, 'Göktürk');
for (const key of ['NSLocationWhenInUseUsageDescription', 'NSLocationAlwaysAndWhenInUseUsageDescription', 'NSCameraUsageDescription', 'NSPhotoLibraryUsageDescription']) {
  assert.ok(info[key]?.length > 20, `${key} description is missing`);
}
for (const file of ['Base.lproj/LaunchScreen.storyboard', 'Base.lproj/Main.storyboard']) {
  await parseStringPromise(await read(`ios/App/App/${file}`));
}
await parseStringPromise(await read('ios/App/App.xcodeproj/xcshareddata/xcschemes/App.xcscheme'));
const assetRoot = 'ios/App/App/Assets.xcassets';
for (const dir of await readdir(path.join(root, assetRoot), { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const contents = JSON.parse(await read(`${assetRoot}/${dir.name}/Contents.json`));
  for (const image of contents.images || []) {
    if (image.filename) await access(path.join(root, assetRoot, dir.name, image.filename));
  }
}
const icon = await readFile(path.join(root, assetRoot, 'AppIcon.appiconset/AppIcon-512@2x.png'));
assert.equal(icon.readUInt32BE(16), 1024);
assert.equal(icon.readUInt32BE(20), 1024);
assert.equal(icon[25], 2, 'App icon must be RGB without alpha');
const spm = await read('ios/App/CapApp-SPM/Package.swift');
assert.ok(spm.includes('exact: "8.5.2"'));
for (const name of ['CapacitorGeolocation', 'CapacitorShare', 'CapacitorStatusBar']) assert.ok(spm.includes(name), `${name} is not linked`);
const project = await read('ios/App/App.xcodeproj/project.pbxproj');
// Parse the actual Xcode project, not only its XML/asset references.
const parsedProject = xcode.project(path.join(root, 'ios/App/App.xcodeproj/project.pbxproj'));
parsedProject.parseSync();
assert.ok(parsedProject.getFirstTarget().uuid);
const android = await read('android/app/build.gradle');
const version = android.match(/versionName\s+"([^"]+)"/)[1];
const buildNumber = android.match(/versionCode\s+(\d+)/)[1];
assert.equal((project.match(new RegExp(`MARKETING_VERSION = ${version.replaceAll('.', '\\.')};`, 'g')) || []).length, 2, 'iOS marketing version differs from Android');
assert.equal((project.match(new RegExp(`CURRENT_PROJECT_VERSION = ${buildNumber};`, 'g')) || []).length, 2, 'iOS build number differs from Android');
assert.ok(!project.includes('GoogleService-Info.plist in Resources'), 'Firebase configuration must remain optional for a fresh clone');
assert.ok(project.includes('Optional Firebase configuration'));
assert.ok(!(await read('android/gradle.properties')).includes('C:'), 'Shared Gradle settings contain a Windows machine path');
assert.ok(!/path:\s*"[A-Za-z]:|path:\s*"\/Users\//.test(spm), 'SPM contains an absolute workstation path');
for (const file of ['index.html', 'assets/editorial.css', 'assets/reading.css', 'assets/reader.js', 'assets/audio.css', 'assets/audio.js', 'assets/interaction.js', 'assets/native.js', 'assets/admin-config.js', 'assets/admin-bridge.js', 'assets/splash.css', 'assets/brand-mark.svg', 'assets/brand-mark-dark.svg']) {
  assert.equal(await read(`www/${file}`), await read(`ios/App/App/public/${file}`), `${file} is out of sync`);
}
for (const sheet of ['responsive', 'mobile-polish', 'store-theme']) {
  const file = `assets/${sheet}.css`;
  const source = await read(file);
  assert.equal(await read(`www/${file}`), source, `Rebuild www/${file}`);
  assert.equal(await read(`ios/App/App/public/${file}`), source, `Sync iOS ${file}`);
}
const html = await read('index.html');
for (const [, script] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) new Function(script);
new Function(await read('assets/native.js'));
new Function(await read('assets/audio.js'));
assert.ok(info.UIBackgroundModes.includes('audio'), 'Background audio mode is missing');
assert.ok((await read('ios/App/App.xcodeproj/project.pbxproj')).includes('NewsSpeechPlugin.swift in Sources'));
console.log('iOS configuration, XML, icons, plugin links, web assets and JavaScript: OK.');
console.log('Xcode compilation and device tests still require macOS.');
