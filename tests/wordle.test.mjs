import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize, WORDS, ANSWERS, dailyAnswer, dateKey, scoreGuess, hardError, outcome, restoreGame, summarize, shareText} from '../src/wordle-engine.mjs';

test('Turkish letters remain distinct and composed',()=>{
  assert.equal(normalize('çiçek ılık insan'),'ÇİÇEK ILIK İNSAN');
  assert.equal(normalize('s\u0327ehir'),'ŞEHİR');
  assert.ok(WORDS.length>500);assert.ok(ANSWERS.length>150);
  assert.ok(WORDS.every(w=>/^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{5}$/.test(w)));
  assert.ok(ANSWERS.every(w=>WORDS.includes(w)));
});
test('duplicate feedback consumes greens first and never overcounts yellows',()=>{
  assert.deepEqual(scoreGuess('KALEM','KABAK'),['correct','correct','absent','absent','absent']);
  assert.deepEqual(scoreGuess('KABAK','KALEM'),['correct','correct','absent','absent','absent']);
  assert.deepEqual(scoreGuess('KABAK','BAKLA'),['present','correct','present','absent','present']);
  assert.deepEqual(scoreGuess('KİTAP','KİTAP'),Array(5).fill('correct'));
});
test('hard mode preserves positions, misplaced clues and repeated counts',()=>{
  assert.match(hardError('KABAK',['BAKLA'],'BALIK'),/başka/);
  assert.match(hardError('KABAK',['BAKLA'],'KARAR'),/B/);
  assert.match(hardError('KABAK',['BAKLA'],'KABUK'),/A/);
  assert.equal(hardError('KABAK',['BAKLA'],'KABAK'),'');
  assert.match(hardError('KİTAP',[],'KALEM',[1]),/İ/);
});
test('daily puzzle uses Istanbul midnight and deterministic answers',()=>{
  assert.equal(dateKey(new Date('2026-10-29T20:59:59Z')),'2026-10-29');
  assert.equal(dateKey(new Date('2026-10-29T21:00:00Z')),'2026-10-30');
  assert.equal(dailyAnswer('2026-10-29'),dailyAnswer('2026-10-29'));
  assert.notEqual(dailyAnswer('2026-10-29'),dailyAnswer('2026-10-30'));
  assert.ok(ANSWERS.includes(dailyAnswer('2026-01-01')));
});
test('resume derives outcome and sanitizes corrupt guesses and hints',()=>{
  const g=restoreGame({guesses:['kalem','kitap','çilek'],hints:[1,1,-1,8,3,4],hard:true},'KİTAP','2026-10-29');
  assert.deepEqual(g.guesses,['KALEM','KİTAP']);assert.deepEqual(g.hints,[1,3]);assert.equal(outcome(g),'won');
  assert.deepEqual(restoreGame({guesses:['KALEM','KALEM','KİTAP']},'KİTAP','x').guesses,['KALEM']);
  assert.deepEqual(restoreGame({guesses:['XXXXX','KİTAP']},'KİTAP','x').guesses,[]);
});
test('stats deduplicate results and preserve yesterday streak before today completes',()=>{
  const row=(id,result='won')=>({id,result,attempts:3});
  const history=[row('2026-10-26'),row('2026-10-27'),row('2026-10-28'),row('2026-10-28')];
  const s=summarize(history,'2026-10-29');assert.equal(s.played,3);assert.equal(s.streak,3);assert.equal(s.best,3);assert.equal(s.distribution[2],3);
  assert.equal(summarize([...history,row('2026-10-29','lost')],'2026-10-29').streak,0);
  assert.equal(summarize(history,'2026-10-30').streak,0);
});
test('share contains no answer or guesses, and marks assisted hard games',()=>{
  const g={id:'2026-10-29',answer:'KİTAP',guesses:['KALEM','KİTAP'],hard:true,hints:[1]};
  const text=shareText(g,'daily');assert.ok(!text.includes('KİTAP')&&!text.includes('KALEM'));assert.match(text,/2\/6 · Zor mod · İpuçlu/);assert.match(text,/🟩🟩🟩🟩🟩/);
  assert.match(shareText(g,'practice',true),/🟦🟦🟦🟦🟦/);
});
