// Zet leerstof/h*.txt en code/leren.* en code/stijl.css in index.html. Gebruik: node bouw.mjs
import fs from 'fs';
const L=[],err=[];
for(let h=1;h<=9;h++){let s,q;
  fs.readFileSync(`leerstof/h${h}.txt`,'utf8').split('\n').forEach((l,i)=>{const at=`h${h}:${i+1}`;
    if(l.startsWith('# ')){const [n,id,t,p]=l.slice(2).split(' | ');s={h:+n,id,t,p,k:'',b:[],x:'',v:[]};q=null;L.push(s);if(+n!==h||!p)err.push(at)}
    else if(l.startsWith('K: '))s.k=l.slice(3);else if(l.startsWith('N: '))s.x=l.slice(3);
    else if(l.startsWith('? ')){q={q:l.slice(2),c:'',w:[],e:''};s.v.push(q)}
    else if(l.startsWith('+ '))q.c=l.slice(2);
    else if(l.startsWith('x ')){const [a,b]=l.slice(2).split(' | ');q.w.push([a,b||'']);if(!b)err.push(at)}
    else if(l.startsWith('! '))q.e=l.slice(2);else if(s&&!q)s.b.push(l);else if(l.trim())err.push(at)})}
L.forEach(s=>{s.b=s.b.join('\n').trim();if(!s.k||!s.x||s.v.length!==2)err.push(s.h+s.id);s.v.forEach(v=>{if(!v.c||v.w.length!==2||!v.e)err.push(v.q)});
  const t=s.b.split('\n');for(let i=0;i<t.length;i++)if(t[i].startsWith('|')){const n=t[i].split('|').length;while(t[i+1]?.startsWith('|')){i++;if(t[i].split('|').length!==n)err.push(s.h+s.id+' tabel: '+t[i])}}});
if(err.length){console.error('Fouten:',err);process.exit(1)}
let f=fs.readFileSync('index.html','utf8');
const put=(a,z,txt,anchor)=>{const i=f.indexOf(a);if(i>=0){f=f.slice(0,i)+a+'\n'+txt+'\n'+f.slice(f.indexOf(z,i))}else{const j=f.indexOf(anchor);if(j<0)throw Error('anker ontbreekt: '+anchor);f=f.slice(0,j)+a+'\n'+txt+'\n'+z+'\n'+f.slice(j)}};
put('/*LEREN-CSS*/','/*EINDE-LEREN-CSS*/',fs.readFileSync('code/leren.css','utf8').trim(),'</style>');
put('/*STIJL-CSS*/','/*EINDE-STIJL-CSS*/',fs.readFileSync('code/stijl.css','utf8').trim(),'</style>');
put('/*LEREN-JS*/','/*EINDE-LEREN-JS*/','const LEER='+JSON.stringify(L).replace(/</g,'\\u003c')+';\n'+fs.readFileSync('code/leren.js','utf8').trim(),'/* ---------- router ---------- */');
fs.writeFileSync('index.html',f);
const w=L.reduce((a,s)=>a+s.b.split(/\s+/).length,0),lo=L.flatMap(s=>s.v).filter(v=>v.w.every(x=>x[0].length<v.c.length)).length;
console.log(L.length,'onderdelen,',w,'woorden,',L.length*2,'vragen, juiste antwoord het langst:',lo);
