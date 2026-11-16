import fs from 'node:fs';
const out = new URL('../legal-site/', import.meta.url);
fs.mkdirSync(out, {recursive:true});
for (const [src,dst] of [['../privacy.html','privacy.html'],['../mobile-api-site/public/contact.html','contact.html']]) {
  const html=fs.readFileSync(new URL(src,import.meta.url),'utf8')
    .replaceAll('https://gokturk-mobil-api.blithemole256.chatgpt.site/contact.html','/contact')
    .replaceAll('/privacy.html','/privacy');
  fs.writeFileSync(new URL(dst,out),html);
}
fs.copyFileSync(new URL('privacy.html',out),new URL('index.html',out));
fs.writeFileSync(new URL('vercel.json',out),JSON.stringify({cleanUrls:true,headers:[{source:'/(.*)',headers:[
  {key:'X-Content-Type-Options',value:'nosniff'},
  {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
  {key:'Content-Security-Policy',value:"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}
]}]},null,2));
console.log('Bağımsız gizlilik ve iletişim sayfaları hazır.');
