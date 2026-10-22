// Generate launch artwork from vector geometry, independently of the launcher icon.
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const require=createRequire(new URL('../admin-site/package.json',import.meta.url));
const sharp=require('sharp');
const g='M121 43C110 23 91 12 67 12C32 12 7 38 7 78C7 116 34 144 70 144C89 144 105 136 116 123L116 142H140V72H69V96H113C108 111 94 121 76 121C49 121 32 103 32 78C32 52 48 36 71 36C85 36 95 40 103 50Z';
const d='M150 14H187C229 14 256 39 256 78C256 118 228 144 187 144H150Z';
const paper='M171 57L233 43L227 110L209 128L171 136ZM179 64V126L205 120L219 105L225 54Z';
const lines='M185 72L216 65L215 72L185 79ZM185 86L197 83V90L185 93ZM203 82L214 79L212 95L203 98ZM185 101L211 95L210 102L185 108ZM185 114L205 109L203 116L185 121Z';
function mark(ink){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 264 160"><defs><mask id="paper"><rect width="264" height="160" fill="white"/><path d="${paper} ${lines}" fill="black" fill-rule="evenodd"/></mask></defs><path d="${g}" fill="${ink}"/><path d="${d}" fill="#b3261e" mask="url(#paper)"/></svg>`;}
async function save(file,value){await mkdir(path.dirname(path.join(root,file)),{recursive:true});await writeFile(path.join(root,file),value);}
await save('assets/brand-mark.svg',mark('#202522'));
await save('assets/brand-mark-dark.svg',mark('#f4eee5'));
for(const [mode,ink] of [['light','#202522'],['dark','#f4eee5']]){
  const suffix=mode==='dark'?'-dark':'';
  const png=await sharp(Buffer.from(mark(ink))).resize(528,320).png().toBuffer();
  await save(`ios/App/App/Assets.xcassets/BrandLogo.imageset/logo${suffix}.png`,png);
  const signature=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="180" viewBox="0 0 600 180"><text x="300" y="64" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="51" font-weight="bold" letter-spacing="5">GÖKTÜRK</text><text x="300" y="103" text-anchor="middle" fill="${ink}" opacity=".7" font-family="Arial,sans-serif" font-size="15" letter-spacing="4">DERGİSİ VE GAZETESİ</text><path d="M284 130H316" stroke="#b3261e" stroke-width="3"/><text x="300" y="163" text-anchor="middle" fill="${ink}" opacity=".65" font-family="Arial,sans-serif" font-size="17">Yaşadığınız yerin hikâyesi.</text></svg>`;
  await save(`android/app/src/main/res/drawable${mode==='dark'?'-night':''}-nodpi/launch_signature.png`,await sharp(Buffer.from(signature)).png().toBuffer());
}
await save('ios/App/App/Assets.xcassets/BrandLogo.imageset/Contents.json',JSON.stringify({images:[{filename:'logo.png',idiom:'universal'},{filename:'logo-dark.png',idiom:'universal',appearances:[{appearance:'luminosity',value:'dark'}]}],info:{author:'xcode',version:1}},null,2)+'\n');
const vector=`<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="288dp" android:height="288dp" android:viewportWidth="288" android:viewportHeight="288">
  <group android:name="brand" android:pivotX="144" android:pivotY="144">
    <group android:scaleX="0.62" android:scaleY="0.62" android:translateX="62.16" android:translateY="94.4">
      <path android:fillColor="@color/launch_ink" android:pathData="${g}"/>
      <path android:fillColor="#b3261e" android:pathData="${d}"/>
      <path android:fillColor="@color/launch_background" android:pathData="${paper} ${lines}"/>
    </group>
  </group>
</vector>
`;
await save('android/app/src/main/res/drawable/launch_mark.xml',vector);
await save('android/app/src/main/res/drawable/launch_mark_static.xml',vector);
console.log('Transparent web, Android and iOS launch artwork generated from the same vector mark.');
