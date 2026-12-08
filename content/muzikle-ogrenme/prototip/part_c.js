
// ---------- MODEL 3: karaoke + dokun-cevir (zorluk = maskeli kelime orani, hiz, ceviri) ----------
function m3(){
  const R=lyricsView({tap:true, kmask:T().kmask});
  $('sub').innerHTML='<div class="wcard" id="wc"><span>Bir kelimeye dokun, anlamını gör.</span></div><div class="hint" id="hint">Defterim: <b id="dn">'+S.deck.length+'</b> kelime</div><div class="bar"><i id="prog"></i></div>';
  R.lines.forEach(el=>el.querySelectorAll('.w').forEach(sp=>{ sp.onclick=()=>{
    if(sp._kmask){ sp._rev=true; sp._kmask=false; sp.classList.remove('mask'); sp.textContent=sp._tok; }
    const k=N(sp._tok); const m=(D.glossary||{})[k]; const wc=$('wc');
    wc.innerHTML='<span><b>'+sp._tok.replace(/[,.!?]/g,'')+'</b> = '+(m||'(sözlükte yok)')+'</span>'+(m?'<button id="add">'+(S.deck.includes(k)?'Defterde ✓':'Deftere ekle')+'</button>':'');
    if(m) $('add').onclick=()=>{ if(!S.deck.includes(k)) S.deck.push(k); $('add').textContent='Defterde ✓'; $('dn').textContent=S.deck.length; }; }; }));
  intro('Karaoke + Dokun-çevir','Sözler müzikle akar, söylenen kelime yanar. Kelimeye dokununca anlamı çıkar. Zorlukla bazı kelimeler gizlenir (söylenince açılır); Pro\'da hepsi gizli, sadece dokununca açılır. Soru yok, can gitmez.',start);
  function start(){ R.last=-1; startAudio(Math.max(0,firstStart-3)); raf=requestAnimationFrame(loop); }
  function loop(){ const t=au.currentTime; hl(R,t); $('prog').style.width=Math.min(100,t/lastEnd*100)+'%'; if(t>=lastEnd||au.ended){ au.pause(); ov('<h1>Bitti</h1><p>Defterinde '+S.deck.length+' kelime var.</p>','Tekrar',()=>enter(3)); return; } raf=requestAnimationFrame(loop); }
}

// ---------- segment cal ----------
function playSeg(ln, slow){ clearTimeout(segT); au.playbackRate=slow?0.6:(S.slow?0.75:T().speed); try{au.currentTime=Math.max(0,ln.start-0.1);}catch(e){} const p=au.play(); if(p&&p.catch) p.catch(()=>{}); segT=setTimeout(()=>au.pause(), (ln.end-ln.start+0.25)*1000/au.playbackRate); }
function playWord(w){ clearTimeout(segT); au.playbackRate=S.slow?0.75:T().speed; try{au.currentTime=Math.max(0,w.start-0.05);}catch(e){} const p=au.play(); if(p&&p.catch) p.catch(()=>{}); segT=setTimeout(()=>au.pause(), (w.end-w.start+0.3)*1000/au.playbackRate); }
function endOv(title,html,again){ ov('<h1>'+title+'</h1><p>'+html+'</p>','Tekrar',again||(()=>enter(S.mode))); }

// ---------- 4: satir siralama (zorluk = satir sayisi, metin gorunurlugu) ----------
function m4(){
  shell();
  intro('Satırları sırala','Satırları ▶ ile dinle, doğru sıraya diz. Tüm sıra doğruysa puanın çarpanla katlanır; hatalı kontrol = 1 can. Zorlukla satır sayısı artar, Extreme\'de satırların yalnız başı, Pro\'da sadece ses (A, B, C…) görünür.',begin);
  function begin(){
    if(noLives()){ lifeOut(begin,''); return; }
    const n=Math.min(T().ord, D.lines.length), st=Math.floor(Math.random()*(D.lines.length-n+1));
    const win=D.lines.slice(st,st+n); let items=shuffle(win.slice()), chosen=[], checked=false;
    const label=(ln,idx)=> T().ordText==='letters' ? 'Satır '+String.fromCharCode(65+idx) : T().ordText==='part' ? ln.text.split(/\s+/).slice(0,2).join(' ')+' …' : ln.text;
    const tag=new Map(items.map((l,i)=>[l,i]));
    function draw(){
      $('main').innerHTML='<div class="pad"><h2>Satırları sırala</h2><p class="mut">▶ ile dinle, tıklayarak doğru sıraya diz.</p><div id="pool"></div><h2 style="font-size:16px;margin-top:8px">Sıran</h2><div id="ans"></div><div class="row2"><button id="chk">Kontrol et</button><button id="rst">Sıfırla</button></div><div class="mut" id="res"></div></div><div class="ov hidden" id="ov"></div>';
      items.forEach(ln=>{ const d=document.createElement('div'); d.className='item'+(chosen.includes(ln)?' used':''); d.innerHTML='<button class="pl">▶</button><span class="t"></span>'; d.querySelector('.t').textContent=label(ln,tag.get(ln)); d.querySelector('.pl').onclick=()=>playSeg(ln,false); d.querySelector('.t').onclick=()=>{ if(!checked&&!chosen.includes(ln)){ chosen.push(ln); draw(); } }; $('pool').appendChild(d); });
      chosen.forEach((ln,i)=>{ const d=document.createElement('div'); d.className='item'+(checked?(ln===win[i]?' ok':' bad'):''); d.innerHTML='<b>'+(i+1)+'.</b><span class="t"></span>'; d.querySelector('.t').textContent=checked?ln.text:label(ln,tag.get(ln)); d.querySelector('.t').onclick=()=>{ if(!checked){ chosen.splice(i,1); draw(); } }; $('ans').appendChild(d); });
      $('rst').onclick=()=>{ items=shuffle(win.slice()); chosen=[]; checked=false; draw(); };
      $('chk').onclick=()=>{
        if(checked){ enter(4); return; }
        if(chosen.length<win.length){ $('res').textContent='Önce tüm satırları diz.'; return; }
        checked=true; const g=chosen.filter((l,i)=>l===win[i]).length, perfect=g===win.length;
        const base=g*10, gain=applyMult(base,perfect); S.xp+=gain; if(!perfect) loseLife(); hud(); draw();
        $('res').textContent=g+' / '+win.length+' doğru yerde. +'+gain+' XP'+(perfect?' (çarpan X'+T().mult+')':(S.premium?'':' (-1 can)'));
        $('chk').textContent='Yeni tur';
      };
    }
    draw();
  }
}

// ---------- 5: kelime eslestirme (zorluk = cift sayisi, sure, Pro'da sesli) ----------
function m5(){
  shell();
  intro('Kelime eşleştirme','Soldaki kelimeyi sağdaki anlamıyla eşleştir. Yanlış çift = 1 can; hatasız bitirirsen puan çarpanla katlanır. Extreme/Pro\'da 60 sn süre var (dolunca can gider); Pro\'da kelimeler yazılı değil, şarkıdan duyduğun kelimedir (🔊).',begin);
  function begin(){
    if(noLives()){ lifeOut(begin,''); return; }
    const g=D.glossary||{};
    const pool=Object.keys(g).filter(w=>w.length>=3 && !STOP.has(w) && D.words.some(x=>N(x.w)===w));
    const pick=shuffle(pool).slice(0,Math.min(T().pairs,pool.length)); let selL=null, selR=null, mist=0, left=pick.length, finished=false;
    const L=shuffle(pick), Rr=shuffle(pick), audio=T().hide;
    $('main').innerHTML='<div class="pad"><h2>Kelime eşleştirme</h2><p class="mut" id="tm"></p><div class="pairs" id="pr"></div><div class="mut" id="res" style="margin-top:10px"></div></div><div class="ov hidden" id="ov"></div>';
    const bl={}, br={}; const grid=$('pr');
    for(let i=0;i<pick.length;i++){
      const a=document.createElement('button'); a.textContent=audio?'🔊 '+(i+1):L[i]; bl[L[i]]=a;
      a.onclick=()=>{ if(finished||a.classList.contains('done')) return; selL=L[i]; if(audio) playWord(D.words.find(x=>N(x.w)===L[i])); mark(); try_(); };
      const b=document.createElement('button'); b.textContent=g[Rr[i]]; br[Rr[i]]=b; b.onclick=()=>{ if(finished||b.classList.contains('done')) return; selR=Rr[i]; mark(); try_(); };
      grid.appendChild(a); grid.appendChild(b);
    }
    let sec=T().timer;
    function startTimer(){ if(!T().timer) return; clearInterval(iv); $('tm').textContent='Süre: '+sec+' sn'; iv=setInterval(()=>{ sec--; $('tm').textContent='Süre: '+sec+' sn'; if(sec<=0){ clearInterval(iv); timeUp(); } },1000); }
    startTimer();
    function timeUp(){
      if(finished) return; const dead=loseLife();
      if(dead){ lifeOut(()=>{ sec=T().timer; startTimer(); }, (pick.length-left)+' / '+pick.length+' çift.'); return; }
      finish(false,true,true);
    }
    function mark(){ Object.keys(bl).forEach(k=>{ if(!bl[k].classList.contains('done')) bl[k].classList.toggle('sel',k===selL); }); Object.keys(br).forEach(k=>{ if(!br[k].classList.contains('done')) br[k].classList.toggle('sel',k===selR); }); }
    function finish(win,timeout,lifeDone){
      if(finished) return; finished=true; clearInterval(iv);
      const base=(pick.length-left)*10, perfect=win&&mist===0, gain=applyMult(base,perfect); S.xp+=gain; hud();
      endOv(win?'Bitti!':(timeout?'Süre doldu':'Canların bitti'), (pick.length-left)+' / '+pick.length+' çift, '+mist+' yanlış. +'+gain+' XP'+(perfect?' (çarpan X'+T().mult+')':'')+(timeout&&!S.premium?' (-1 can)':''), ()=>enter(5));
    }
    function try_(){
      if(selL===null||selR===null) return;
      if(selL===selR){ bl[selL].className='done'; br[selR].className='done'; left--; }
      else { mist++; const dead=loseLife(); const a=bl[selL], b=br[selR]; a.classList.add('no'); b.classList.add('no'); setTimeout(()=>{ a.classList.remove('no','sel'); b.classList.remove('no','sel'); },500); if(dead){ selL=null; selR=null; mark(); clearInterval(iv); lifeOut(()=>{ startTimer(); }, (pick.length-left)+' / '+pick.length+' çift, '+mist+' yanlış.'); return; } }
      selL=null; selR=null; mark();
      if(left===0) finish(true,false);
    }
  }
}

// ---------- 6: dinle-yaz (zorluk = satir sayisi, ipucu, dinleme hakki, gecme esigi) ----------
function m6(){
  shell();
  intro('Dinle ve yaz','Satırı dinle, duyduğunu yaz. Doğru oranı eşiğin altındaysa 1 can gider; tüm satırlar %100 doğruysa puan çarpanla katlanır. Zorlukla ipucu azalır, dinleme hakkı kısıtlanır (Pro: 1 kez).',begin);
  function begin(){
    if(noLives()){ lifeOut(begin,''); return; }
    const qs=shuffle(D.lines.slice()).slice(0,Math.min(T().dictN,D.lines.length)).sort((a,b)=>a.i-b.i); let idx=0, tot=0, allPerfect=true;
    function hintOf(ln){ const ws=ln.text.split(/\s+/); if(T().hint==='first') return ws.map(w=>w[0]+'_'.repeat(Math.max(1,N(w).length-1))).join(' '); if(T().hint==='count') return ws.length+' kelime'; return ''; }
    function draw(){
      if(idx>=qs.length){ const gain=applyMult(tot,allPerfect); S.xp+=gain-tot; hud(); endOv('Bitti', tot+' XP'+(allPerfect?' → çarpan X'+T().mult+': <b>'+gain+' XP</b>':'. Tüm satırlar %100 olmadığı için çarpan yok.'), ()=>enter(6)); return; }
      const ln=qs[idx]; let listens=0;
      $('main').innerHTML='<div class="pad"><h2>Dinle ve yaz ('+(idx+1)+'/'+qs.length+')</h2><p class="mut">'+hintOf(ln)+'</p><div class="row2"><button id="p1">▶ Dinle</button>'+(T().slowOk?'<button id="p2">▶ Yavaş</button>':'')+'</div><p class="mut" id="ls"></p><input id="inp" placeholder="Duyduğun cümle..." autocomplete="off"><div class="row2"><button id="ck">Kontrol et</button></div><div id="res"></div></div><div class="ov hidden" id="ov"></div>';
      const lim=T().listens; function ls(){ $('ls').textContent=lim?('Dinleme hakkı: '+(lim-listens)+'/'+lim):''; } ls();
      function play(slow){ if(lim && listens>=lim) return; listens++; ls(); playSeg(ln,slow); }
      $('p1').onclick=()=>play(false); if($('p2')) $('p2').onclick=()=>play(true);
      $('ck').onclick=()=>{
        const ans=ln.text.split(/\s+/), user=$('inp').value.split(/\s+/).map(N).filter(Boolean); const pool=user.slice(); let ok=0;
        const html=ans.map(w=>{ const i=pool.indexOf(N(w)); if(i>=0){ pool.splice(i,1); ok++; return '<span class="good">'+w+'</span>'; } return '<span class="miss">'+w+'</span>'; }).join(' ');
        const ratio=ok/ans.length, pts=Math.round(10*ratio); S.xp+=pts; tot+=pts; if(ratio<1) allPerfect=false;
        const lost=ratio<T().pass; let dead=false; if(lost) dead=loseLife(); hud();
        $('res').innerHTML='<p>'+html+'</p><p class="mut">'+ok+' / '+ans.length+' kelime doğru. +'+pts+' XP'+(lost&&!S.premium?' (-1 can)':'')+'</p><div class="row2"><button id="nx">'+(dead?'Bitir':(idx+1<qs.length?'Sonraki':'Bitir'))+'</button></div>';
        $('nx').onclick=()=>{ if(dead){ lifeOut(()=>{ idx++; draw(); }, tot+' XP.'); return; } idx++; draw(); }; $('ck').disabled=true;
      };
    }
    draw();
  }
}

// ---------- menu ----------
const MODES=[[1,'1 Durdurmalı',m1],[2,'2 Akışlı',m2],[3,'3 Karaoke',m3],[4,'4 Sıralama',m4],[5,'5 Eşleştirme',m5],[6,'6 Dinle-yaz',m6]];
function enter(n){ cleanup(); bankXp(); S.mode=n; loadSong(); [...$('tabs').children].forEach((b,i)=>b.classList.toggle('act', MODES[i][0]===n)); MODES.find(m=>m[0]===n)[2](); hud(); }
MODES.forEach(m=>{ const b=document.createElement('button'); b.textContent=m[1]; b.onclick=()=>enter(m[0]); $('tabs').appendChild(b); });
loadSong();
$('ttl').textContent='Lexis Clip'; $('sub0').textContent='prototip (ticari değil) · ses: '+D.title;
$('bPrem').onclick=()=>{ S.premium=!S.premium; $('bPrem').classList.toggle('act',S.premium); $('bPrem').textContent='Premium: '+(S.premium?'açık':'kapalı'); hud(); };
$('bTr').onclick=()=>{ S.tr=!S.tr; $('bTr').classList.toggle('act',S.tr); $('bTr').textContent='Çeviri '+(S.tr?'açık':'kapalı'); document.querySelectorAll('.tr').forEach(e=>e.style.display=S.tr?'block':'none'); };
$('bSlow').onclick=()=>{ S.slow=!S.slow; $('bSlow').classList.toggle('act',S.slow); rate(); };
$('bLives').onclick=()=>{ S.lives=5; S.cont={}; saveLives(); hud(); enter(S.mode); };
enter(1);
