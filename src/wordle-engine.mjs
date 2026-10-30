// Original, curated Turkish word list. No external service or dictionary request.
export const normalize = value => String(value || '').normalize('NFC').toLocaleUpperCase('tr-TR');
import {WORDS} from "./wordle-words.mjs";
export {WORDS};
// Answers are deliberately familiar words; accepted guesses use the larger list.
export const ANSWERS = Object.freeze("KİTAP KALEM ÇİÇEK İNSAN DÜNYA BAHAR SEVGİ YÜREK ARMUT ELMAS HABER DERGİ DENİZ GÜNEŞ BULUT YAZAR YORUM EKRAN ÇEVRE SANAT TARİH ŞEHİR ORMAN KİRAZ ÇİLEK KAVUN CEVİZ ŞEKER EKMEK SİMİT SOFRA KAHVE LİMON BİBER BALIK TAVUK ÇORBA MANTI HELVA ÇOCUK BEBEK KADIN KOMŞU KONUK MUTLU HUZUR GÜVEN ÖZLEM SEVDA GÜZEL NAZİK SAKİN SABIR GURUR BARIŞ GÜMÜŞ ALTIN BEYAZ SİYAH YEŞİL KİLİM HALKA PAMUK İPLİK KUMAŞ CEKET ÇORAP ÇANTA ŞAPKA KAPAK DOLAP TABAK KAŞIK ÇATAL BIÇAK PERDE YATAK SALON BAHÇE DUVAR DEMİR ÇELİK TAHTA ÇAMUR KUMRU SERÇE GEYİK TİLKİ KÖPEK HOROZ ÖRDEK MARTI ŞAHİN ASLAN PANDA ZEBRA KÜÇÜK BÜYÜK GENİŞ DERİN YAKIN UZMAN ERKEN AKŞAM SABAH ÖĞLEN YARIN BUGÜN ZAMAN VAKİT HAYAT YAŞAM DEĞER HAYAL HEDEF İSTEK İNANÇ SEBEP SONUÇ SORUN ÇÖZÜM FİKİR BİLGİ BİLİM DENEY PROJE MODEL MAKET RESİM MÜZİK TÜRKÜ ŞARKI ROMAN MASAL GÖREV EYLEM ÇABUK YAVAŞ TEMİZ DOĞAL SOKAK CADDE KÖPRÜ VAPUR MOTOR ARABA KAYIK BİLET YOLCU RAHAT GÖLGE GÖLET IRMAK DOĞUM DÜĞÜN NİSAN MAYIS EYLÜL ŞUBAT KASIM GÜNLÜ GÜREŞ TENİS PATEN KAYAK TOPUK TABAN KULAK YANAK GÖĞÜS BİLEK BİREY NESİL ÖNDER ÇEVİK CANLI BUKET FİDAN ÇINAR SÖĞÜT LADİN ÇAYIR KIYMA İMECE KURAL OYNAK OYMAK YALIN DÜZEN DENGE NOKTA ÇİZGİ DİLEK DUYGU SEÇİM SEYİR DEYİM ANLAM METİN SÜREÇ KAZAN KULÜP KURGU ÖRNEK MERAK MERCİ ZİRVE KANAT KIVAM DOĞRU GÜÇLÜ KİBAR GÖNÜL KÖRPE YUMAK YUMRU MİNİK İNCİR KABAK KABUK FİLİZ YONCA YOSUN SONRA HEMEN HENÜZ DAİMA BİRAZ BÜTÜN YEREL YERLİ SAYGI SAYFA YAZIM YAZIN YAZGI ÜCRET ÜSTÜN ÜNİTE ÜZGÜN ÖZGÜR ÖNLEM ÖNERİ ÖLÇEK ÖLÇÜM ÖDEME ÖDÜNÇ İKLİM İKRAM İLERİ İŞLEM İŞLEV İLETİ İLHAM".split(" "));
const dictionary = new Set(WORDS);
export const isWord = word => dictionary.has(normalize(word));
export const dateKey = (now = new Date()) => new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
const dayNumber = key => Math.floor(Date.parse(key + 'T00:00:00Z') / 86400000);
export function dailyAnswer(key = dateKey()) {
  // Stable permutation, independent of the runtime random generator.
  const pool = [...new Set(ANSWERS)]; let seed = 1627;
  for(let i=pool.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}
  return pool[((dayNumber(key)-dayNumber('2026-01-01'))%pool.length+pool.length)%pool.length];
}
export function scoreGuess(answer, guess) {
  const result = Array(5).fill('absent'), counts = {};
  for(let i=0;i<5;i++)if(guess[i]===answer[i])result[i]='correct';else counts[answer[i]]=(counts[answer[i]]||0)+1;
  for(let i=0;i<5;i++)if(result[i]!=='correct'&&counts[guess[i]]>0){result[i]='present';counts[guess[i]]--;}
  return result;
}
export function hardError(answer, guesses, guess, hints = []) {
  for(const old of guesses){const clues=scoreGuess(answer,old),minimum={};for(let i=0;i<5;i++){
    if(clues[i]==='correct'&&guess[i]!==old[i])return `${i+1}. harf ${old[i]} olmalı.`;
    if(clues[i]==='present'&&guess[i]===old[i])return `${old[i]} harfini başka bir konumda kullan.`;
    if(clues[i]!=='absent')minimum[old[i]]=(minimum[old[i]]||0)+1;
  }for(const [letter,count] of Object.entries(minimum))if([...guess].filter(c=>c===letter).length<count)return `${letter} harfini en az ${count} kez kullan.`;}
  for(const i of hints)if(guess[i]!==answer[i])return `${i+1}. harf ${answer[i]} olmalı.`;
  return '';
}
export const outcome = game => game.guesses.includes(game.answer)?'won':game.guesses.length>=6?'lost':'playing';
export function restoreGame(raw, answer, id) {
  const guesses=[];
  for(const value of Array.isArray(raw?.guesses)?raw.guesses.slice(0,6):[]){const word=normalize(value);if(!isWord(word)||guesses.includes(word)||guesses.includes(answer))break;guesses.push(word);}
  return {id,answer,guesses,hard:raw?.hard===true,hints:[...new Set(Array.isArray(raw?.hints)?raw.hints:[])].filter(i=>Number.isInteger(i)&&i>=0&&i<5).slice(0,2)};
}
export function summarize(records, today=dateKey()) {
  const rows=[...new Map(records.filter(r=>r&&typeof r.id==='string'&&(r.result==='won'||r.result==='lost')&&Number.isInteger(r.attempts)&&r.attempts>=1&&r.attempts<=6).map(r=>[r.id,r])).values()];
  const wins=rows.filter(r=>r.result==='won'), distribution=Array(6).fill(0);wins.forEach(r=>distribution[r.attempts-1]++);
  const days=new Map(rows.filter(r=>/^\d{4}-\d{2}-\d{2}$/.test(r.id)).map(r=>[dayNumber(r.id),r.result]));
  let cursor=dayNumber(today),streak=0,best=0,run=0,previous=-Infinity;
  if(!days.has(cursor))cursor--;
  while(days.get(cursor)==='won'){streak++;cursor--;}
  for(const [day,result] of [...days].sort((a,b)=>a[0]-b[0])){run=result==='won'?(day===previous+1?run+1:1):0;best=Math.max(best,run);previous=day;}
  return {played:rows.length,wins:wins.length,rate:rows.length?Math.round(wins.length/rows.length*100):0,streak,best,distribution};
}
export function shareText(game, mode, accessible=false) {
  const mark=accessible?{correct:'🟦',present:'🟧',absent:'⬜'}:{correct:'🟩',present:'🟨',absent:'⬜'};
  return `Göktürk Kelime · ${mode==='daily'?game.id:'Alıştırma'}\n${outcome(game)==='won'?game.guesses.length:'X'}/6${game.hard?' · Zor mod':''}${game.hints.length?' · İpuçlu':''}\n\n`+game.guesses.map(g=>scoreGuess(game.answer,g).map(s=>mark[s]).join('')).join('\n');
}
