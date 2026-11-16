import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {pathToFileURL} from 'node:url';
import {mkdir} from 'node:fs/promises';
import path from 'node:path';
test('password hashing uses individual salts, rejects invalid credentials and normalizes Turkish usernames',async()=>{
 await mkdir('scratch/control-tests',{recursive:true});const outfile=path.resolve('scratch/control-tests/password-test.mjs');await build({entryPoints:['vercel-admin/lib/password.ts'],outfile,bundle:true,format:'esm',platform:'node'});const {hashPassword,verifyPassword,normalizeUsername}=await import(pathToFileURL(outfile).href);
 const a=await hashPassword('Only-local-fixture-123'),b=await hashPassword('Only-local-fixture-123');assert.notEqual(a,b);assert.equal(await verifyPassword('Only-local-fixture-123',a),true);assert.equal(await verifyPassword('wrong-password',a),false);assert.equal(await verifyPassword('anything',''),false);assert.equal(normalizeUsername(' AYŞE '),'ayse');assert.equal(normalizeUsername('İkra'),'ikra');
});
