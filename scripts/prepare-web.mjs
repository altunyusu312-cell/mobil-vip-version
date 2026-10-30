import {existsSync} from 'node:fs';
import { build } from 'esbuild';
import { copyFile, cp, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import './compose-control-bridge.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
await build({
  entryPoints: [path.join(root, 'src/native-adapter.js')],
  define: {__GOKTURK_PUSH_ANDROID__: JSON.stringify(existsSync(path.join(root,'android/app/google-services.json'))), __GOKTURK_PUSH_IOS__: JSON.stringify(existsSync(path.join(root,'ios/App/App/GoogleService-Info.plist')))},
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['safari15', 'chrome100'],
  outfile: path.join(root, 'assets/native.js'),
});
await mkdir(path.join(root, 'www/assets'), { recursive: true });
await build({entryPoints:[path.join(root,'src/word-game.js')],bundle:true,minify:true,format:'iife',target:['safari15','chrome100'],outfile:path.join(root,'assets/word-game.js')});
await build({entryPoints:[path.join(root,'src/pdf-renderer.js')],bundle:true,minify:true,format:'esm',platform:'browser',external:['node:*'],target:['safari15','chrome100'],outfile:path.join(root,'assets/pdf-reader.mjs')});
await copyFile(path.join(root,'node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs'),path.join(root,'assets/pdf.worker.mjs'));
await copyFile(path.join(root,'node_modules/pdfjs-dist/LICENSE'),path.join(root,'assets/pdfjs-LICENSE.txt'));
await cp(path.join(root,'node_modules/pdfjs-dist/cmaps'),path.join(root,'assets/pdf-cmaps'),{recursive:true});
await cp(path.join(root,'node_modules/pdfjs-dist/standard_fonts'),path.join(root,'assets/pdf-fonts'),{recursive:true});
await copyFile(path.join(root, 'index.html'), path.join(root, 'mobile.html'));
for (const file of ['index.html', 'mobile.html', 'manifest.json', 'sw.js', 'privacy.html', 'gizlilik-politikasi.html']) {
  await copyFile(path.join(root, file), path.join(root, 'www', file));
}
await cp(path.join(root, 'assets'), path.join(root, 'www/assets'), { recursive: true });
console.log('Web and native assets prepared from the same source.');
