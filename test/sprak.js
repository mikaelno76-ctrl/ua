// Kollar översättningarna: varje Txt('…') i koden och varje text i index.html ska finnas på alla fem språken, med samma {0}, {1} …
//   node test/sprak.js
const fs=require('fs'),path=require('path'),ROT=path.join(__dirname,'..');
const TABELLER=['sprak_texter.js'],EGNA=/^(GOTLAND|FÅRÖ|JAS|SPRÅNGSKIKTET|60 m|6|m)$/;
const tabell=new Map();let fel=0;const miss=t=>{fel++;console.log('  '+t)};
global.Sprak={texter(r){for(const x of r){
  if(x.length!==5||x.some(y=>typeof y!=='string'||!y))miss('fel antal språk: '+x[0]);
  const h=s=>(s.match(/\{\d+\}|<\/?\w+/g)||[]).sort().join();for(let i=1;i<5;i++)if(h(x[i]||'')!==h(x[0]))miss(['','en','fr','es','it'][i]+' har andra hål eller taggar: '+x[0]);
  if(tabell.has(x[0])&&tabell.get(x[0]).join()!==x.join())miss('står två gånger: '+x[0]);tabell.set(x[0],x)}}};
for(const f of TABELLER)new Function(fs.readFileSync(path.join(ROT,f),'utf8'))();
const anv=new Set();
function kolla(s,var_){
  const t=s.trim();if(!t||EGNA.test(t)||!/[A-Za-zÅÄÖåäö]{2}/.test(t.replace(/\{\d+\}|&[a-z]+;/g,'')))return;
  if(tabell.has(s)){anv.add(s);return}if(tabell.has(t)){anv.add(t);return}
  if(/<[a-z/!]/i.test(s)){for(const d of s.split(/(<[^>]*>)/))if(d[0]==='<'){for(const m of d.matchAll(/\b(aria-label|title|placeholder|alt)="([^"]*)"/g))kolla(m[2],var_)}else kolla(d,var_);return}
  miss(var_+' saknas: '+t);
}
let n=0;
for(const f of fs.readdirSync(ROT).filter(x=>x.endsWith('.js')&&!x.startsWith('sprak'))){
  const src=fs.readFileSync(path.join(ROT,f),'utf8');
  for(const m of src.matchAll(/\bTxt\('((?:\\.|[^'\\])*)'/g)){n++;kolla(m[1].replace(/\\(.)/g,(_,c)=>c==='n'?'\n':c),f)}
}
const html=fs.readFileSync(path.join(ROT,'index.html'),'utf8').replace(/<(script|style|svg)[\s\S]*?<\/\1>/g,'');
kolla(html.slice(html.indexOf('<main')),'index.html');
// Ägarformerna byggs i core.js av svenskan + s
for(const b of ['Patrullbåten','Robotbåten','Robotkorvetten','Fregatten','Ledningsfartyget'])kolla(b+'s','core.js');
for(const k of tabell.keys())if(!anv.has(k))console.log('  används inte: '+k);
console.log(n+' texter i koden, '+tabell.size+' rader i tabellen, '+fel+' fel');process.exit(fel?1:0);
