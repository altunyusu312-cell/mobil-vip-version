import { readdir, cp, mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const target = path.join(root, 'scratch/ios-cloud-repository');
await stat(path.join(target, '.git'));
const skipDirectories = new Set(['.git','node_modules','scratch','node_bin','.idea','.vercel','.agents','.codex',
  'www','.gradle','build','dist','.next','.vinext','.wrangler','.sites-runtime','outputs','work','coverage',
  'DerivedData','xcuserdata','Pods','symlinks','capacitor-cordova-android-plugins','capacitor-cordova-ios-plugins']);
const ignoredFiles = new Set(['local.properties','keystore.properties','next-env.d.ts','google-services.json','GoogleService-Info.plist']);
const excludedExtensions = /\.(?:apk|aab|ipa|zip|log|tsbuildinfo|jks|keystore|p12|p8|pem|key|mobileprovision)$/i;
const skippedRelative = new Set(['android/gradle/wrapper/dists','android/app/src/main/assets/public',
  'android/app/src/main/assets/capacitor.config.json','android/app/src/main/assets/capacitor.plugins.json',
  'android/app/src/main/res/xml/config.xml','ios/App/App/public','ios/App/App/capacitor.config.json','ios/App/App/config.xml',
  'vercel-mobile/api/migration.mjs', 'vercel-veritabani-hazir.png', 'vercel-veritabani-onay.png']);
let copied = 0;
const manifest = [];
async function copy(source, dest, relative) {
  const name = path.basename(source);
  if (skipDirectories.has(name) || ignoredFiles.has(name) || excludedExtensions.test(name) ||
      name.startsWith('.env') || name.startsWith('.dev.vars') || /service-account.*\.json$/i.test(name) || name.includes('.backup.') || skippedRelative.has(relative)) return;
  const info = await stat(source);
  if (info.isDirectory()) {
    await mkdir(dest, {recursive:true});
    for (const entry of await readdir(source)) await copy(path.join(source,entry),path.join(dest,entry),`${relative}/${entry}`);
  } else {
    await mkdir(path.dirname(dest), {recursive:true});
    await cp(source,dest);
    manifest.push(relative); copied++;
  }
}
// Only the mobile product and its services belong in the mobile repository.
// Other independent projects can live alongside it in the local workspace.
const productDirectories = new Set(['.github', 'android', 'ios', 'assets', 'src', 'tests', 'scripts',
  'admin-site', 'mobile-api-site', 'vercel-admin', 'vercel-mobile', 'legal-site', 'pulse',
  'playstore-ekran-goruntuleri', 'tanitim-gorselleri']);
for (const entry of await readdir(root)) {
  if ((await stat(path.join(root, entry))).isDirectory() && !productDirectories.has(entry)) continue;
  if (entry.toLowerCase() === 'readme.md') {
    await copy(path.join(root,entry),path.join(target,'docs/original-brief.md'),'docs/original-brief.md');
  } else await copy(path.join(root,entry),path.join(target,entry),entry);
}
// Keep workstation-only Gradle paths out of the shared project.
const gradle = path.join(target,'android/gradle.properties');
await writeFile(gradle,(await readFile(gradle,'utf8')).split(/\r?\n/).filter(line =>
  !line.startsWith('org.gradle.java.home=') && !line.startsWith('systemProp.gradle.user.home=')).join('\n'));
await writeFile(path.join(target,'README.md'), await readFile(path.join(root,'PROJECT.md')));
await writeFile(path.join(root,'scratch/full-project-sync-manifest.json'),JSON.stringify(manifest,null,2));
console.log(`Copied ${copied} project files; private keys, local environment, nested Git metadata and generated outputs excluded.`);
