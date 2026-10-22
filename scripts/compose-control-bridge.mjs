import {readFile,writeFile} from 'node:fs/promises';
const file=new URL('../assets/admin-bridge.js',import.meta.url);
const current=await readFile(file,'utf8');
const report=current.slice(current.indexOf('  async function compress(photo)'));
if(!report.startsWith('  async function compress(photo)'))throw Error('Missing report implementation');
await writeFile(file,(await readFile(new URL('../src/control-content-prefix.js',import.meta.url),'utf8'))+report);
