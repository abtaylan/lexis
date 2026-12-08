const $ = id => document.getElementById(id);
const au = $('au');
const N = s => (s||'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const shuffle = a => a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
// Iki bagimsiz eksen: SARKI SEVIYESI (A1-C2, kelime/dil bilgisi) ve OYUN ZORLUGU (basic..pro).
const LEVELS=['A1','A2','B1','B2','C1','C2'];
const DIFFS = {
  basic:  {label:'Basic',  bpl:1, speed:1.0,  hide:false, showTr:true,  mult:2,  ord:4, pairs:4, timer:0,  dictN:3, listens:0, hint:'first', slowOk:true,  pass:.5, kmask:0,  kperm:false, ordText:'full',   info:'1 boşluk/satır · hız 1.0x · çeviri açık · çarpan X2'},
  normal: {label:'Normal', bpl:2, speed:1.0,  hide:false, showTr:true,  mult:4,  ord:5, pairs:5, timer:0,  dictN:3, listens:0, hint:'count', slowOk:true,  pass:.6, kmask:0,  kperm:false, ordText:'full',   info:'2 boşluk/satır · hız 1.0x · çarpan X4'},
  advance:{label:'Advance',bpl:3, speed:1.15, hide:false, showTr:true,  mult:6,  ord:6, pairs:6, timer:0,  dictN:4, listens:3, hint:'none',  slowOk:true,  pass:.6, kmask:.3, kperm:false, ordText:'full',   info:'3 boşluk/satır · hız 1.15x · çarpan X6'},
  extreme:{label:'Extreme',bpl:4, speed:1.3,  hide:false, showTr:false, mult:8,  ord:8, pairs:8, timer:60, dictN:5, listens:2, hint:'none',  slowOk:false, pass:.7, kmask:.6, kperm:false, ordText:'part',   info:'4 boşluk/satır · hız 1.3x · çeviri yok · çarpan X8'},
  pro:    {label:'Pro',    bpl:2, speed:1.5,  hide:true,  showTr:false, mult:10, ord:8, pairs:8, timer:60, dictN:6, listens:1, hint:'none',  slowOk:false, pass:.8, kmask:1,  kperm:true,  ordText:'letters',info:'söz YOK, kulaktan · hız 1.5x · çarpan X10'}
};
const STOP = new Set(['the','and','but','you','are','for','not','this','that','with','have','from','was','were','who','his','her','she','our','your','its','all','can','will','now','too','very','just','some','one','out','get']);
let D=null, lastEnd=0, firstStart=0, POOL=[];
const todayKey = () => new Date().toISOString().slice(0,10);
function loadLives(){ try{ const s=JSON.parse(localStorage.getItem('lexisClipLives')||'{}'); return s.d===todayKey()?s.n:5; }catch(e){ return 5; } }
function saveLives(){ try{ localStorage.setItem('lexisClipLives', JSON.stringify({d:todayKey(),n:S.lives})); }catch(e){} }
const S = {mode:1, xp:0, lives:loadLives(), premium:false, song:LEVELS.find(l=>SONGS[l])||'A1', diff:'basic', tr:true, slow:false, deck:[]};
let raf=0, iv=0, segT=0;
const T = () => DIFFS[S.diff];
function loadSong(){
  if(!SONGS[S.song]) S.song=LEVELS.find(l=>SONGS[l]);
  D=SONGS[S.song];
  lastEnd=Math.max(...D.lines.map(l=>l.end))+2; firstStart=Math.min(...D.lines.map(l=>l.start));
  POOL=[...new Set(D.words.map(w=>N(w.w)).filter(n=>n.length>=3 && !STOP.has(n)))];
  if(au.getAttribute('src')!==D.audio_path) au.setAttribute('src',D.audio_path);
}

function hud(){
  $('lives').textContent = S.premium ? '❤ ∞' : '❤ ' + S.lives + '/5';
  $('xp').textContent = S.xp + ' XP';
  $('tinfo').textContent = S.song+' · '+T().label+' · X'+T().mult;
}
function rate(){ au.playbackRate = S.slow ? 0.75 : (S.mode<=3 ? T().speed : 1); }
function cleanup(){ cancelAnimationFrame(raf); clearInterval(iv); clearTimeout(segT); try{au.pause();}catch(e){} try{au.currentTime=0;}catch(e){} }

// ---------- baslangic ekrani: sarki seviyesi + oyun zorlugu ----------
function cfgHTML(){
  return '<div class="cfg"><b>Şarkı seviyesi (kelimeler)</b><div class="chips" id="cl">'+LEVELS.map(l=>'<button data-l="'+l+'" class="'+(S.song===l?'sel':'')+'"'+(SONGS[l]?'':' disabled title="müzik hazır değil"')+'>'+l+'</button>').join('')+'</div>'
   +'<b>Oyun zorluğu</b><div class="chips" id="cd">'+Object.keys(DIFFS).map(k=>'<button data-d="'+k+'" class="'+(S.diff===k?'sel':'')+'">'+DIFFS[k].label+'</button>').join('')+'</div><div class="dinfo">'+T().info+'</div></div>';
}
function intro(title,desc,fn){
  ov('<h1>'+title+'</h1><p>'+desc+'</p>'+cfgHTML(),'Başla',fn);
  document.querySelectorAll('#cl button').forEach(b=>b.onclick=()=>{ S.song=b.dataset.l; enter(S.mode); });
  document.querySelectorAll('#cd button').forEach(b=>b.onclick=()=>{ S.diff=b.dataset.d; enter(S.mode); });
}
function shell(){ $('main').innerHTML='<div class="pad" id="padx"></div><div class="ov" id="ov"></div>'; }
// tum puanli modlarda hatasiz bitis = carpan
function applyMult(base, flawless){ const m=T().mult; return flawless? base*m : base; }

// ---------- can sistemi (tum soru modlarinda) ----------
function noLives(){ return !S.premium && S.lives<=0; }
function loseLife(){ if(S.premium) return false; S.lives=Math.max(0,S.lives-1); saveLives(); hud(); return S.lives<=0; }
function noLivesOv(extra){ ov('<h1>Canların bitti</h1><p>'+(extra||'')+'Ücretsiz sürümde günde 5 can var, premium sınırsız. (Test için "Canları yenile".)</p>',null); }

// ---------- soru uretimi (zorluga gore) ----------
function distract(ans){
  const a=N(ans);
  return shuffle(POOL.filter(p=>p!==a)).sort((x,y)=>Math.abs(x.length-a.length)-Math.abs(y.length-a.length)).slice(0,3);
}
function buildQs(){
  const out=[];
  D.lines.forEach(ln=>{
    const ws=D.words.filter(w=>w.line===ln.i);
    const toks=ln.text.split(/\s+/).filter(t=>N(t));
    const preset=(ln.blanks||[])[0];
    const picks=[]; if(preset) picks.push(preset.word_index);
    const cand=[]; toks.forEach((t,k)=>{ const n=N(t); if(n.length>=3 && !STOP.has(n) && !picks.includes(k) && ws[k]) cand.push(k); });
    const need=Math.max(0, Math.min(T().bpl, picks.length+cand.length) - picks.length);
    for(let j=0;j<need;j++) picks.push(cand[Math.floor((j+0.5)*cand.length/need)]);
    picks.sort((a,b)=>a-b);
    picks.forEach(k=>{
      if(preset && preset.word_index===k) out.push(Object.assign({}, preset, {line:ln.i, k}));
      else { const w=ws[k], ans=toks[k].replace(/[^\p{L}\p{N}']/gu,''); out.push({line:ln.i, k, answer:ans, distractors:distract(ans), pause_at:w.start, word_end:w.end, resume_from:w.end}); }
    });
  });
  return out.sort((a,b)=>a.pause_at-b.pause_at);
}

// ---------- ortak: akan sozler ----------
function lyricsView(opts){
  const hide=!!opts.hide, qs=opts.qs||[];
  $('main').innerHTML = '<div class="stage"><div class="lyrics" id="lyr"><div class="lines'+(opts.tap?' tap':'')+'" id="lines"></div></div></div><div class="sub" id="sub"></div><div class="ov" id="ov"></div>';
  const L = $('lines'), R = {blankEl:new Map(), last:-1};
  D.lines.forEach(ln=>{
    const div = document.createElement('div'); div.className='line';
    const ws = D.words.filter(w=>w.line===ln.i); let k=0;
    ln.text.split(/\s+/).forEach(tok=>{
      const sp = document.createElement('span'); sp.className='w'; sp.textContent=tok;
      if (N(tok)) { sp._w=ws[k]; sp._k=k; sp._tok=tok; k++; }
      div.appendChild(sp);
    });
    [...div.children].forEach(sp=>{
      if(sp._k===undefined) return;
      const q = qs.find(x=>x.line===ln.i && x.k===sp._k);
      if(q){ sp.classList.add('blank'); sp._orig=sp.textContent; sp.textContent=sp.textContent.replace(/[\p{L}\p{N}]/gu,'_'); R.blankEl.set(q,sp); }
      else if(hide){ sp.classList.add('mask'); sp.textContent='•••'; }
      else if(opts.kmask && ((ln.i*31+sp._k*17)%10)/10 < opts.kmask){ sp._kmask=true; sp.classList.add('mask'); sp.textContent='•••'; }
    });
    if (ln.tr && !hide && T().showTr){ const t=document.createElement('small'); t.className='tr'; t.textContent=ln.tr; t.style.display=S.tr?'block':'none'; div.appendChild(t); }
    L.appendChild(div);
  });
  R.lines = [...L.children];
  return R;
}
function hl(R, t){
  let cur=-1; D.lines.forEach((ln,i)=>{ if(t>=ln.start-0.2 && t<ln.end+0.3) cur=i; });
  R.lines.forEach((el,i)=>el.classList.toggle('cur', i===cur));
  R.lines.forEach(el=>[...el.querySelectorAll('.w')].forEach(sp=>{
    if(sp._kmask && (sp._rev || (!T().kperm && t>=sp._w.end))){ sp._kmask=false; sp.classList.remove('mask'); sp.textContent=sp._tok; }
    if(!sp._w || sp._kmask || sp.classList.contains('mask') || sp.classList.contains('blank')||sp.classList.contains('ok')||sp.classList.contains('bad')) return;
    sp.classList.toggle('on', t>=sp._w.start && t<sp._w.end);
    sp.classList.toggle('done', t>=sp._w.end);
  }));
  if (cur!==R.last && cur>=0){
    R.last=cur; const el=R.lines[cur];
    const off=el.offsetTop+el.offsetHeight/2-$('lyr').clientHeight/2;
    $('lines').style.transform='translateY('+(-off)+'px)';
  }
}
function ov(html, btn, fn){ const o=$('ov'); o.classList.remove('hidden'); o.innerHTML=html+(btn?'<button id="ovb">'+btn+'</button>':''); if(btn) $('ovb').onclick=()=>{ o.classList.add('hidden'); fn(); }; }
function resetBlanks(R){ R.blankEl.forEach((sp,b)=>{ sp.className='w blank'; sp.textContent=sp._orig.replace(/[\p{L}\p{N}]/gu,'_'); }); R.last=-1; $('lines').style.transform='translateY(0)'; }
function fillBlank(R,b,ok){ const sp=R.blankEl.get(b); if(!sp) return; sp.classList.remove('blank'); sp.textContent=sp._orig; sp.classList.add(ok?'ok':'bad'); }
function startAudio(from){ rate(); try{au.currentTime=from;}catch(e){} const p=au.play(); if(p&&p.catch) p.catch(e=>{ const h=$('hint'); if(h) h.textContent='Ses açılamadı: '+e.message; }); }

// ---------- ortak: carpan kotasi (art arda dogru) ----------
function meterHTML(){ return '<div class="meter"><span>Çarpan kotası</span><div class="pips" id="pips"></div><span class="mult" id="mult"></span></div>'; }
function meterInit(total){ const p=$('pips'); for(let i=0;i<total;i++) p.appendChild(document.createElement('i')); }
function meterSet(streak){ [...$('pips').children].forEach((p,i)=>p.classList.toggle('f', i<streak)); $('mult').textContent='X'+T().mult; }
function finalOv(good,total,again){
  const full = good===total, mult=T().mult, base=S.xp, fx=full?base*mult:base; S.xp=fx; hud();
  ov('<h1>'+good+' / '+total+' doğru</h1><p>'+(full?'Hatasız! Çarpan X'+mult+': '+base+' → <b>'+fx+' XP</b>':'Kota dolmadı (art arda doğru gerekir), çarpan yok. '+base+' XP kazandın.')+'</p>','Tekrar oyna',again);
}

// ---------- MODEL 1: durdurmali ----------
function m1(){
  const qs=buildQs(), total=qs.length;
  const R=lyricsView({qs, hide:T().hide});
  $('sub').innerHTML=meterHTML()+'<div class="hint" id="hint"></div><div class="choices hidden" id="ch"></div><div class="bar"><i id="prog"></i></div>';
  meterInit(total); meterSet(0);
  intro('Model 1: Durdurmalı','Sözler akar, boşluğa gelince müzik durur. 4 şıktan doğrusunu seç. Yanlış = 1 can. Hiç hata yapmadan bitirirsen puan çarpanla katlanır.'+(T().hide?' <b>Pro: söz görünmez, duyduğunu seç.</b>':''),start);
  let done=new Set(), waiting=false, good=0, streak=0;
  function start(){
    if(noLives()){ noLivesOv(); return; }
    resetBlanks(R); done=new Set(); waiting=false; good=0; streak=0; S.xp=0; hud(); meterSet(0); startAudio(Math.max(0,firstStart-3)); raf=requestAnimationFrame(loop);
  }
  function loop(){
    const t=au.currentTime; hl(R,t); $('prog').style.width=Math.min(100,t/lastEnd*100)+'%';
    if(!waiting) for(const b of qs){ if(done.has(b)) continue; if(t>=b.pause_at-0.03 && t<b.pause_at+0.6){ ask(b); return; } }
    if(t>=lastEnd||au.ended){ fin(); return; }
    raf=requestAnimationFrame(loop);
  }
  function ask(b){
    waiting=true; au.pause(); try{au.currentTime=b.pause_at;}catch(e){}
    const box=$('ch'); box.innerHTML=''; box.classList.remove('hidden');
    shuffle([b.answer,...b.distractors]).forEach(o=>{ const x=document.createElement('button'); x.textContent=o; x.onclick=()=>pick(b,o,x,box); box.appendChild(x); });
    $('hint').textContent='Doğru kelimeyi seç';
  }
  function pick(b,o,x,box){
    if(!waiting) return; const ok=N(o)===N(b.answer); done.add(b);
    [...box.children].forEach(c=>{ c.disabled=true; if(N(c.textContent)===N(b.answer)) c.classList.add('right'); });
    let dead=false;
    if(!ok){ x.classList.add('wrong'); streak=0; dead=loseLife(); } else { good++; streak++; S.xp+=10; hud(); }
    meterSet(streak);
    fillBlank(R,b,ok); $('hint').textContent=ok?'Doğru! +10 XP':'Doğrusu: '+b.answer+(S.premium?'':' (-1 can)');
    setTimeout(()=>{
      box.classList.add('hidden'); $('hint').textContent='';
      if(dead){ cleanup(); ov('<h1>Canların bitti</h1><p>'+good+' doğru, '+S.xp+' XP. Premium ile can sınırsız.</p>',null); return; }
      waiting=false; au.play(); raf=requestAnimationFrame(loop);
    }, ok?650:1500);
  }
  function fin(){ cancelAnimationFrame(raf); au.pause(); finalOv(good,total,start); }
}

// ---------- MODEL 2: akisli, 60 sn, can, carpan ----------
function m2(){
  const qs=buildQs(), total=qs.length;
  const R=lyricsView({qs, hide:T().hide});
  $('sub').innerHTML=meterHTML()
   +'<div class="qcard hidden" id="q"><div class="qtop"><span id="qcnt"></span><span id="qt"></span></div><div class="bar tbar"><i id="tb"></i></div><div class="choices" id="ch"></div></div><div class="hint" id="hint"></div>';
  meterInit(total); meterSet(0);
  let pending=[], trig=new Set(), streak=0, songEnded=false, over=false, good=0;
  intro('Model 2: Akışlı','Şarkı durmaz. Boşluk kelimesi söylenince 60 saniyen başlar. Yanlış veya süre dolması = 1 can (ücretsiz: günde 5). Art arda hatasız doğru bilirsen çarpan kotası dolar.'+(T().hide?' <b>Pro: söz görünmez.</b>':''),start);
  function start(){
    if(noLives()){ noLivesOv(); return; }
    resetBlanks(R); pending=[]; trig=new Set(); streak=0; songEnded=false; over=false; good=0; S.xp=0; hud(); meterSet(0); showQ();
    startAudio(Math.max(0,firstStart-3)); raf=requestAnimationFrame(loop); iv=setInterval(tick,200);
  }
  function loop(){
    const t=au.currentTime; hl(R,t);
    for(const b of qs){ if(!trig.has(b) && t>=b.pause_at){ trig.add(b); pending.push({b,dl:performance.now()+60000,opts:shuffle([b.answer,...b.distractors])}); showQ(); } }
    if(t>=lastEnd||au.ended){ songEnded=true; au.pause(); return; }
    raf=requestAnimationFrame(loop);
  }
  function showQ(){
    const q=pending[0], card=$('q');
    if(!q){ card.classList.add('hidden'); return; }
    card.classList.remove('hidden'); $('qcnt').textContent='Soru'+(pending.length>1?' (+'+(pending.length-1)+' bekliyor)':'');
    const box=$('ch'); box.innerHTML='';
    q.opts.forEach(o=>{ const x=document.createElement('button'); x.textContent=o; x.onclick=()=>answer(q,o,x); box.appendChild(x); });
  }
  function tick(){
    const now=performance.now();
    pending.slice().forEach(q=>{ if(now>q.dl) answer(q,null,null); });
    const q=pending[0]; if(q){ const left=Math.max(0,q.dl-now); $('qt').textContent=Math.ceil(left/1000)+' sn'; $('tb').style.width=(left/600)+'%'; }
    if(songEnded && pending.length===0 && !over) fin();
  }
  function answer(q,o,x){
    if(!pending.includes(q)||over) return;
    const ok = o!==null && N(o)===N(q.b.answer);
    pending=pending.filter(p=>p!==q);
    fillBlank(R,q.b,ok);
    let dead=false;
    if(ok){ good++; S.xp+=10; streak++; $('hint').textContent='Doğru! +10 XP'; }
    else { streak=0; $('hint').textContent=(o===null?'Süre doldu. ':'Yanlış. ')+'Doğrusu: '+q.b.answer+(S.premium?'':' (-1 can)'); dead=loseLife(); }
    hud(); meterSet(streak); showQ();
    if(dead){ over=true; cleanup(); ov('<h1>Canların bitti</h1><p>'+good+' doğru, '+S.xp+' XP. Premium ile can sınırsız.</p>',null); }
  }
  function fin(){ over=true; clearInterval(iv); finalOv(good,total,start); }
}
