const fs=require('fs'),vm=require('vm'),path=require('path');
const root=process.argv[2]||path.join(__dirname,'..');
const store={};
const ctx={console,Math,JSON,Date,performance:{now:()=>Date.now()},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},document:{addEventListener(){}},navigator:{},addEventListener(){},requestAnimationFrame:()=>0};
ctx.window=ctx; vm.createContext(ctx);
for(const f of ['js/util.js','js/state.js','data/inhalt.js','data/verstaendnis.js','js/plots.js','js/tasks.js','js/content.js','js/skills.js','data/welt1.js','data/welt2.js','data/welt3.js','data/welt4.js','data/welt5.js','data/welt6.js','data/welt7.js','data/welt8.js','data/grafik.js','js/adventure.js'])
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const SQ=ctx.SQ; SQ.inhalt.forEach(w=>{ if(!SQ.content.templates.some(t=>t.world===w.id)) SQ.content.registerGeneric(w); });
const U=SQ.util; let errs=0; const counts={};
const err=(id,m,t)=>{errs++; if(errs<40) console.log('FEHLER',id,m, t?JSON.stringify(t).slice(0,300):'');};
for(const tpl of SQ.content.templates){
  counts[tpl.type]=(counts[tpl.type]||0)+1;
  for(let i=0;i<(tpl.id==='g8_p_tongue'?20:300);i++){
    const R=U.makeRng(i*7919+13); let t;
    try{ t=tpl.gen(R);}catch(e){err(tpl.id,'gen wirft '+e.message);break;}
    const type=t.type||tpl.type; const topic=t.topic||tpl.topic;
    if(!topic||topic==='*') err(tpl.id,'kein Thema');
    if(type!=='card' && type!=='chain' && !t.prompt) err(tpl.id,'kein prompt');
    if(type==='number'){ if(!isFinite(t.answer)) err(tpl.id,'answer nicht endlich',t); if(!t.explain) err(tpl.id,'keine Erklärung'); }
    if(type==='mc'){ if(!(t.correctIndex>=0&&t.correctIndex<t.options.length)) err(tpl.id,'correctIndex',t); if(new Set(t.options).size!==t.options.length) err(tpl.id,'doppelte Optionen',t); if(t.options.length<3) err(tpl.id,'zu wenige Optionen',t);}
    if(type==='formula'){ const pool=t.pool.slice(); for(const tk of t.target){const k=pool.indexOf(tk); if(k<0) err(tpl.id,'Token fehlt '+tk); else pool.splice(k,1);} 
       const extra=pool; // Ablenker dürfen keine gleichwertige Alternative erzeugen: prüfe dass target != eine Permutation mit Ablenker
    }
    if(type==='graph'){ if(!(t.correctIndex>=0&&t.correctIndex<t.plots.length)) err(tpl.id,'graph idx'); for(const p of t.plots) for(const s of p.series) if(s.y.some(v=>!isFinite(v)&&v!==null)) err(tpl.id,'NaN im Plot'); }
    if(type==='tf'){ if(t.items.length!==4) err(tpl.id,'tf Anzahl'); if(t.items.every(x=>x.correct)||t.items.every(x=>!x.correct)) err(tpl.id,'tf alle gleich'); }
    if(type==='pick'){ if(!t.targets||!t.targets.length) err(tpl.id,'keine Ziele'); t.targets.forEach(q=>{ if(!isFinite(q.x)||!isFinite(q.y)) err(tpl.id,'Ziel nicht endlich'); }); if(!t.plot) err(tpl.id,'kein Plot'); }
    if(type==='chain'){ if(!t.steps||!t.steps.length) err(tpl.id,'keine Schritte'); t.steps.forEach(st=>{ if(!isFinite(st.answer)) err(tpl.id,'Schritt nicht endlich',st); if(!st.prompt) err(tpl.id,'Schritt ohne Text'); }); }
    if(type==='sim'){ const p={}; t.sim.params.forEach(q=>p[q.key]=q.value); const r=t.sim.goal(p); if(!r||typeof r.ok!=='boolean') err(tpl.id,'goal'); }
  }
}
console.log('Vorlagen:',SQ.content.templates.length,counts,'Fehler:',errs);
// Sim-Lösbarkeit: Brute force über Slider-Raster
for(const tpl of SQ.content.templates.filter(t=>t.type==='sim')){
  for(let i=0;i<30;i++){
    const t=tpl.gen(U.makeRng(i*31+1)); const ps=t.sim.params;
    const grids=ps.map(q=>{const a=[]; for(let v=q.min; v<=q.max+1e-9; v+=q.step) a.push(+v.toFixed(6)); return a;});
    let ok=false, n=0;
    const rec=(k,p)=>{ if(ok) return; if(k===ps.length){ n++; if(t.sim.goal(Object.assign({},p)).ok) ok=true; return;} 
      const g=grids[k]; const stepBy = tpl.id==='w1_s_duffing'?1:1; for(let j=0;j<g.length && !ok;j+=stepBy){ p[ps[k].key]=g[j]; rec(k+1,p);} };
    rec(0,{});
    if(!ok){ errs++; console.log('SIM unlösbar',tpl.id,i,JSON.stringify(ps)); }
  }
  console.log('sim ok geprüft',tpl.id);
}
// Startwert soll nicht schon Lösung sein
for(const tpl of SQ.content.templates.filter(t=>t.type==='sim')){ let pre=0; for(let i=0;i<50;i++){const t=tpl.gen(U.makeRng(i+500)); const p={}; t.sim.params.forEach(q=>p[q.key]=q.value); if(t.sim.goal(p).ok) pre++;} console.log(tpl.id,'Startwert schon gelöst in',pre,'/50'); }
// Formel-Normalisierung
const N=SQ.tasks.normalizeFormula;
console.log(N(['m·ẍ','+','b·ẋ','+','c·x','=','F(t)','+','m·g'])===N(['c·x','+','m·ẍ','+','b·ẋ','=','m·g','+','F(t)']), N(['T','=','2π','/','ω'])===N(['2π','/','ω','=','T']), N(['T','=','2π','/','ω'])!==N(['T','=','ω','/','2π']));
console.log('parse', U.parseNum('1,5'), U.parseNum('2π'), U.parseNum('√2'), U.parseNum('3e-2'), U.parseNum('1/4'), U.parseNum('2*10^3'), U.parseNum('abc'), U.parseNum('-0,25'));
// Picker
const st=SQ.state; for(let i=0;i<50;i++){ const r=SQ.content.pick({world:1,types:['mc','tf','graph'],recent:[]}); if(!r.task) console.log('pick fail'); }
// Levelgenerator
for(let sd=0; sd<200; sd++){ const L=SQ.adv._generate(1, sd*977+3); const types={}; L.ents.forEach(e=>types[e.type]=(types[e.type]||0)+1);
  if(!types.boss||!types.gate||!types.lever||types.crystal!==3) { errs++; console.log('Level unvollständig', sd, JSON.stringify(types)); }
  if(L.grid.some(c=>c.length!==L.grid[0].length)) { errs++; console.log('Spaltenhöhe falsch'); }
  if(sd===0) console.log('Level 0:', L.cols, 'Spalten', JSON.stringify(types)); }
// leichte Aufgaben vorhanden
for(let i=0;i<50;i++){ const r=SQ.content.pick({world:1,types:['mc','tf','graph'],easy:true}); if(!r.tpl.easy){errs++;console.log('nicht leicht',r.tpl.id);} }
// Erreichbarkeit: Standflächen als Knoten, Sprünge bis 3 Kacheln hoch und 4 weit, Fallen bis 6 weit
function reach(L){
  const R=L.grid[0].length, SOL=new Set([1,2,3,5,6,7,9]); const g=L.grid, W=g.length;
  const stand=[]; const key=(x,y)=>x+','+y; const S=new Set();
  for(let x=0;x<W;x++) for(let y=1;y<R;y++) if(SOL.has(g[x][y]) && g[x][y]!==3 && !SOL.has(g[x][y-1]) && !SOL.has(g[x][y-2]||0) && g[x][y-1]!==8){ stand.push([x,y-1]); S.add(key(x,y-1)); }
  // bewegliche Plattformen als Standflächen über ihre ganze Bahn (Brücken offen angenommen, Tore offen)
  L.ents.filter(e=>e.type==='mover').forEach(m=>{ const y=Math.round(m.y/32)-1; for(let x=Math.floor(m.x1/32); x<=Math.floor((m.x2+m.w)/32); x++){ if(!S.has(key(x,y))){ stand.push([x,y]); S.add(key(x,y)); } } });
  L.ents.filter(e=>e.type==='lever').forEach(l=>{ for(let x=l.bridge[0];x<=l.bridge[1];x++){ const y=l.bridge[2]-1; if(!S.has(key(x,y))){ stand.push([x,y]); S.add(key(x,y)); } } });
  const start=stand.find(([x,y])=>x===3) || stand[0]; const seen=new Set([key(...start)]); const q=[start];
  while(q.length){ const [x,y]=q.shift(); for(const [nx,ny] of stand){ const dx=Math.abs(nx-x), up=y-ny; if(seen.has(key(nx,ny))) continue;
      if((up<=3 && up>=0 && dx<=4) || (up<0 && dx<=6)) { seen.add(key(nx,ny)); q.push([nx,ny]); } } }
  return (x,y)=>seen.has(key(x,y));
}
let unreach=0;
for(let sd=0; sd<40; sd++){ const L=SQ.adv._generate(1, sd*131+7); const ok=reach(L);
  for(const e of L.ents.filter(e=>e.type==='scroll'||e.type==='crystal'||e.type==='chest')){ const x=Math.floor((e.x+e.w/2)/32), y=Math.floor((e.y+e.h-2)/32); if(!ok(x,y)){ unreach++; if(unreach<6) console.log('nicht erreichbar', sd, e.type, x, y); } }
  const bx=L.arena.x1-2, by=L.grid[0].length-L.arena.h-1; if(!ok(bx,by)){ unreach++; console.log('Arenaende nicht erreichbar', sd); }
}
errs+=unreach; console.log('Erreichbarkeit geprüft, Probleme:', unreach);
console.log('Fehler gesamt', errs);
