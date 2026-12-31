// Läser in spelets regler så som webbläsaren gör, fil efter fil, så att proven kan köras i Node.
const fs=require('fs'),vm=require('vm'),path=require('path');
const rot=path.join(__dirname,'..');
for(const f of ['core.js','resor.js'])vm.runInThisContext(fs.readFileSync(path.join(rot,f),'utf8'),{filename:f});
// Samma slump varje gång.
let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};
global.slump=n=>{s=n};
