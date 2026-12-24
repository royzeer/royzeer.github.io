{
const $=i=>document.getElementById(i),D=window.DILO,face=$('in'),sheet=$('sheet'),eyes=$('eyes');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('dilo.'+k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem('dilo.'+k,JSON.stringify(v))}catch{}};
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')};
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const two=s=>{const i=s.lastIndexOf('|');return i<0?[s,'']:[s.slice(0,i),s.slice(i+1)]};
/* progreso, guardado en este teléfono */
const P=Object.assign({start:null,days:{},g:{},w:{},l:{},cards:{},today:{}},get('p',{}));
let saved=get('saved',[]);
const save=()=>put('p',P);
const today=()=>P.today.d==day()?P.today:(P.today={d:day()});
const did=k=>{today()[k]=1;P.days[day()]=(P.days[day()]||0)+1;save();navigator.storage?.persist?.().catch?.(()=>{})};
const STEP=[1,3,7,14,30];
const learn=k=>{P.cards[k]??={s:0,d:day(1)}};
const due=()=>Object.keys(P.cards).filter(k=>P.cards[k].d<=day()&&card(k));
const streak=()=>{let n=0,i=P.days[day()]?0:-1;while(P.days[day(i)]){n++;i--}return n};

/* ---------- voz ---------- */
const au=new Audio();au.preload='auto';let id=0,free=0;
const SIL='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const files={},box=f=>files[f]??=fetch(f+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete files[f];return{}});
const has=Object.hasOwn;
const hash=t=>{let n=0;for(const c of new TextEncoder().encode(t))n=(n*31+c)%200;return n};
/* a/ = lecciones (con el movimiento de la boca), h/ y v/ = diccionario */
const clip=async t=>{const I=await box('a/index');if(has(I,t)){const o=await box('a/'+I[t]);if(has(o,t))return o[t]}
 const l=t.toLowerCase();if(/^[a-z][a-z']*$/.test(l)){const o=await box('a/w-'+l[0]);if(has(o,l))return[o[l]]}
 const H=await box('h/index');for(const x of[t,l]){const k=hash(x);if(has(H,x)){const o=await box('h/'+k%40);if(has(o,x))return[o[x]]}const o=await box('v/'+k);if(has(o,x))return[o[x]]}return null};
const jaw=v=>document.documentElement.style.setProperty('--j',v);
const still=matchMedia('(prefers-reduced-motion:reduce)');
let env=null,on=0;
const talk=()=>{if(!on){jaw(0);return}const t=au.currentTime;jaw(still.matches?0:env?(+env[Math.floor(t*20)]||0)/9:on==2||!au.paused?Math.abs(Math.sin(performance.now()/95))*.7:0);requestAnimationFrame(talk)};
const begin=(e,m)=>{env=e;const was=on;on=m;if(!was)talk()};
const rec=(c,slow,me)=>new Promise((ok,no)=>{if(me!=id)return ok();const end=()=>{if(me==id)on=0;ok()};au.onended=end;au.onerror=no;au.onpause=()=>{if(me!=id)ok()};au.src='data:audio/mpeg;base64,'+c[0];au.preservesPitch=au.webkitPreservesPitch=true;au.defaultPlaybackRate=au.playbackRate=slow?.68:1;au.play().then(()=>me==id&&begin(c[1],1)).catch(no)});
const S=window.speechSynthesis;S?.getVoices();
const phone=(t,slow,me)=>new Promise((ok,no)=>{const v=(S?.getVoices()||[]).filter(v=>/^en/i.test(v.lang)),x=v.find(v=>/en.US/i.test(v.lang)&&/natural|enhanced|google|samantha/i.test(v.name))||v.find(v=>/en.US/i.test(v.lang))||v[0];if(!x)return no();S.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=x;u.lang=x.lang;u.rate=slow?.6:.95;let st=0;u.onstart=()=>{st=1;if(me==id)begin(null,2)};u.onend=()=>{if(me==id)on=0;ok()};u.onerror=e=>/interrupted|canceled/.test(e.error)?ok():no();window._u=u;S.speak(u);setTimeout(()=>{if(!st)no()},2500)});
const hush=()=>{id++;on=0;jaw(0);S?.cancel();au.pause();document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'))};
const say=async(t,slow,btn)=>{hush();const me=id;btn?.classList.add('playing');
 if(!free){free=1;au.src=SIL;au.play().catch(()=>free=0)}
 let ok=0;for(const f of[async()=>{const c=await clip(t);if(!c)throw 0;await rec(c,slow,me)},()=>phone(t,slow,me)]){if(me!=id)return 0;try{await f();ok=1;break}catch{}}
 btn?.classList.remove('playing');if(!ok&&me==id){on=0;tell('No audio for this one yet. Turn on an English voice in your phone settings.')}return me==id};
const wait=(ms,me)=>new Promise(r=>setTimeout(()=>r(me==id),ms));

/* ---------- piezas ---------- */
const I={play:'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9zM15 8.5v7a4 4 0 0 0 0-7zM15 3v2.2a7 7 0 0 1 0 13.6V21a9.2 9.2 0 0 0 0-18z"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',ok:'<svg viewBox="0 0 24 24"><path d="M5 13l5 5L20 6"/></svg>',no:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
const tell=t=>{$('live').textContent='';const o=document.querySelector('.toast');o?.remove();const p=document.createElement('p');p.className='toast note';p.textContent=t;sheet.prepend(p);$('live').textContent=t};
const words=t=>esc(t).replace(/(&#\d+;)|([A-Za-z](?:[A-Za-z]|&#39;(?=[A-Za-z])|-(?=[A-Za-z]))*)/g,(m,e,w)=>w?`<span class="w" data-w="${w}">${w}</span>`:m);
const tr=es=>es?`<div><button class="tr" type="button" data-tr aria-expanded="false">Translate</button><span class="es" lang="es" hidden>${esc(es)}</span></div>`:'';
const line=(s,who)=>{const[e,es]=two(s);return`<div class="s"><button class="pl" type="button" data-say="${esc(e)}" aria-label="Listen">${I.play}</button><div>${who?`<div class="who">${esc(who)}</div>`:''}<div class="bars" aria-hidden="true">${[...e].slice(0,34).map((c,i)=>`<i style="height:${8+(c.charCodeAt()*7+i*5)%30}px"></i>`).join('')}</div><p class="en">${words(e)}</p>${tr(es)}</div></div>`};
const listenBtns=(t,main)=>`<div class="btns"><button class="${main?'go':'alt'}" type="button" data-say="${esc(t)}">${main?I.play.replace('<svg','<svg style="fill:currentColor;stroke:none"'):''}Listen</button><button class="alt" type="button" data-say="${esc(t)}" data-slow="1">Slow</button></div>`;
const row=(href,t,sub,ok)=>`<li><a class="r" href="${href}"><span class="tooth ${ok?'on':''}"></span><span class="g"><strong>${esc(t)}</strong><small>${esc(sub)}</small></span>${I.next}</a></li>`;
const mood=(m,ms)=>{eyes.className=m||'';clearTimeout(mood.t);if(ms)mood.t=setTimeout(()=>eyes.className='',ms)};
const look=(x,y)=>{eyes.style.setProperty('--x',x+'px');eyes.style.setProperty('--y',y+'px')};
const teeth=(a,cur)=>{$('teeth').innerHTML=a.map((x,i)=>`<span class="${x.c||''} ${i==cur?'now':''}">${x.t||''}</span>`).join('')};
const week=fresh=>{const n=(new Date().getDay()+6)%7;teeth([...'MTWTFSS'].map((t,i)=>({t,c:P.days[day(i-n)]?'on'+(fresh&&i==n?' new':''):''})),n);$('teeth').setAttribute('aria-label','Days you practiced this week');$('teeth').setAttribute('role','img')};
const show=(f,s,lesson)=>{hush();mood();look(0,8);face.innerHTML=f;sheet.innerHTML=s;document.body.classList.toggle('lesson',!!lesson)};

/* ---------- dibujos de tiempo ---------- */
const draw=k=>{const ax='<path d="M14 84H306M298 78l8 6-8 6" stroke="var(--soft)"/><path d="M160 74v20" stroke="var(--soft)"/><text x="56" y="112">Before</text><text x="160" y="112">Now</text><text x="264" y="112">Later</text>';
 const C='stroke="#ff5a3c" stroke-width="9"',dot=(x,y=84,r=9,f='#ff5a3c')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="none"/>`,T=(x,y,t)=>`<text x="${x}" y="${y}">${t}</text>`;
 const m={state:ax+`<path d="M110 84H210" ${C}/>`+dot(160,84,11,'#ffd23f'),habit:ax+[40,80,120,160,200,240,280].map(x=>dot(x)).join(''),now:ax+`<path d="M120 60q10-16 20 0t20 0 20 0 20 0" ${C} stroke-width="7"/>`+dot(160),
 ask:ax+dot(56)+dot(160)+T(56,58,'Did you?')+T(160,58,'Do you?')+T(258,58,'Will you?')+dot(258),point:ax+dot(80,84,12)+'<path d="M80 34v28M72 54l8 9 8-9" stroke="#ff5a3c"/>',during:ax+`<path d="M34 84H130" ${C}/><path d="M92 40v26M84 58l8 9 8-9" stroke="var(--ink)"/>`+dot(92,84,8,'#ffd23f')+T(92,30,'you called'),
 future:ax+dot(260,84,12)+'<path d="M166 66q46-46 86-2M240 60l13 5 3-13" stroke="#ff5a3c" stroke-width="4"/>',since:ax+`<path d="M50 84H156" ${C}/>`+dot(50)+dot(160,84,11,'#ffd23f'),faded:ax+[34,62,90].map(x=>dot(x)).join('')+'<path d="M112 70l24 28M136 70l-24 28" stroke="var(--ink)" stroke-width="4"/>',
 dream:ax+'<path d="M118 58a18 18 0 0 1 6-34 26 26 0 0 1 48-6 20 20 0 0 1 32 20 13 13 0 0 1-4 20z" stroke="#ff5a3c" stroke-width="4" stroke-dasharray="7 9"/>'+dot(160,38,8),fork:'<path d="M20 60H110Q140 60 160 34T220 20H236M110 60Q140 60 160 86T220 100H236" stroke="#ff5a3c" stroke-width="7"/>'+T(272,25,'+ ing')+T(268,105,'+ to'),
 if:ax+dot(200)+dot(272,84,12)+'<path d="M204 66q32-34 62-4M254 58l13 5 3-13" stroke="#ff5a3c" stroke-width="4"/>'+T(200,56,'if'),back:ax+dot(60,84,12)+'<path d="M154 66q-44-50-86-4M66 48v16h16" stroke="#ff5a3c" stroke-width="4"/>',
 scale:[['could',30,24],['can',104,42],['should',178,62],['have to',252,84]].map(([t,x,h],i)=>`<rect x="${x-14}" y="${96-h}" width="60" height="${h}" rx="9" stroke="none" fill="${i==3?'#ff5a3c':'#ffd23f'}"/>`+T(x+16,114,t)).join('')};
 return`<svg viewBox="0 0 320 120" role="img" aria-label="Time drawing">${m[k]}</svg>`};

/* ---------- pantallas ---------- */
const SPARK=["I was going to call you, but I forgot.|Te iba a llamar, pero se me olvidó.","Keep going, you're almost there.|Sigue, ya casi llegas.","Don't tell me. I'll figure it out.|No me digas. Yo lo descubro.","I'm getting better at this.|Estoy mejorando en esto.","You'll get used to the noise.|Te vas a acostumbrar al ruido.","It could have been worse.|Pudo haber sido peor.","In the end, it was worth it.|Al final, valió la pena."];
const nextG=()=>D.grammar.find((u,i)=>i>=(P.start||0)&&!P.g[u.id])||D.grammar.find(u=>!P.g[u.id]),nextW=()=>D.decks.find(u=>!P.w[u.id]),nextL=()=>D.listen.find(u=>u.lv>=Math.floor((P.start||0)/4)&&!P.l[u.id])||D.listen.find(u=>!P.l[u.id]);
const app=matchMedia('(display-mode:standalone)').matches||navigator.standalone;let inst;
const home=()=>{const t=today();
 if(P.start==null){show(`<h1>How much English do you speak?</h1>${tr('¿Cuánto inglés hablas?')}<div class="col"><button class="alt" type="button" data-start="0">I'm just starting</button><button class="alt" type="button" data-start="4">I can have a simple chat</button><button class="alt" type="button" data-start="8">I understand a lot, but I freeze</button></div>`,`<h2>Everything here is in English</h2><p>That way, your mind starts to think in English. If you get lost, tap Translate under any sentence. Tap any word to hear it.</p>${tr('Así tu mente empieza a pensar en inglés. Si te pierdes, toca Translate debajo de cualquier frase. Toca cualquier palabra para oírla.')}<h2>Try it</h2>${line("I'm getting better at this.|Estoy mejorando en esto.")}`);week();return}
 const g=nextG(),w=nextW(),l=nextL(),n=due().length,st=[];
 if(n||t.r)st.push(['#review','Say it from memory',t.r&&!n?'Done for today':n+(n==1?' phrase is':' phrases are')+' ready to come back',t.r&&!n]);
 if(g||t.g)st.push([g?'#'+g.id:'#grammar',t.g?'Grammar':g.t,t.g?'Done for today':'Grammar, about 5 minutes',t.g]);
 if(w||t.w)st.push([w?'#'+w.id:'#words',t.w?'Phrases':w.t,t.w?'Done for today':'8 phrases, about 5 minutes',t.w]);
 if(l||t.l)st.push([l?'#'+l.id:'#listen',t.l?'Conversation':l.t,t.l?'Done for today':'Listen and repeat, about 5 minutes',t.l]);
 const nx=st.find(x=>!x[3]),sp=SPARK[new Date().getDate()%SPARK.length],[e,es]=two(sp),c=streak();
 show(`<h1>${words(e)}</h1>${tr(es)}<div class="btns"><button class="alt" type="button" data-say="${esc(e)}">Listen</button>${nx?`<a class="go" href="${nx[0]}">${st.some(x=>x[3])?'Keep going':'Start today'}</a>`:''}</div>`,
 `<h2>${nx?"Today's practice":'You did it all today'}</h2>${nx?'':'<p class="note">Come back tomorrow and your phrases will be waiting. Want more? Open any lesson.</p>'}<ul class="rows">${st.map(x=>row(...x)).join('')}</ul>
 <h2>So far</h2><div class="stat"><div><b>${c}</b><span>${c==1?'day':'days'} in a row</span></div><div><b>${Object.keys(P.cards).length}</b><span>phrases learned</span></div><div><b>${Object.values(P.cards).filter(x=>x.s>=3).length}</b><span>stay in your memory</span></div></div>
 ${app?'':`<h2>Keep Dilo on your home screen</h2><p>On Android, open the Chrome menu and tap Add to home screen. On iPhone, open this page in Safari, tap Share, then Add to Home Screen.</p>${tr('En Android, abre el menú de Chrome y toca Agregar a pantalla principal. En iPhone, abre esta página en Safari, toca Compartir y luego Agregar a inicio.')}<button id="ib" class="go big" type="button" ${inst?'':'hidden'}>Install Dilo</button>`}
 <p><button class="lk" type="button" data-start="">Change my level</button></p>
 <p class="cred">Made by Roycer Cervantes. Dictionary: <a href="https://www.wiktionary.org/">Wiktionary</a>, via Langle (CC BY-SA 4.0, parts written by AI). Example sentences in the dictionary: <a href="https://tatoeba.org/">Tatoeba</a> (CC BY 2.0 FR). Voices are computer voices: Kokoro (Apache 2.0) and Piper with LJ Speech. Your progress is saved only on this device.</p>`);week()};
const lists={
 grammar(){show(`<h1>Grammar you can use tonight</h1><p>Each lesson has one idea, one picture and five things to do.</p>`,D.levels.map((n,i)=>`<h2>${n}</h2><ul class="rows">${D.grammar.filter(u=>u.lv==i).map(u=>row('#'+u.id,u.t,P.g[u.id]?`${P.g[u.id]} of 5 on the first try`:two(u.use)[0].split(/[.:]/)[0],P.g[u.id])).join('')}</ul>`).join(''));week()},
 words(){show(`<h1>Learn phrases, not lists</h1><p>People don't speak in single words. Take the whole piece.</p>`,`<form class="find" id="f"><input id="q" type="text" aria-label="Look up a word" placeholder="Look up any word" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="search" maxlength="60"><button>Look up</button></form><p id="fm" class="note" role="status"></p><div id="sug" class="chips"></div>
 <h2>Phrases by situation</h2><ul class="rows">${D.decks.map(u=>row('#'+u.id,u.t,u.c.slice(0,2).map(x=>x[0].replace(/[.]$/,'')).join(', '),P.w[u.id])).join('')}</ul><h2>Your saved words</h2>${saved.length?`<ul class="rows">${saved.map(x=>`<li class="r"><button class="pl" type="button" data-say="${esc(x.w)}" aria-label="Listen">${I.play}</button><span class="g"><button class="lk" type="button" data-w="${esc(x.w)}">${esc(x.w)}</button></span></li>`).join('')}</ul>`:'<p class="note">Tap a word anywhere in Dilo, then Save. It will come back in your practice.</p>'}`);week()},
 listen(){show(`<h1>Real talk, at your speed</h1><p>Listen first without the text. Then read it. Then say it.</p>`,D.levels.map((n,i)=>`<h2>${n}</h2><ul class="rows">${D.listen.filter(u=>u.lv==i).map(u=>row('#'+u.id,u.t,u.who.join(' and '),P.l[u.id])).join('')}</ul>`).join(''));week()}};
const unit=u=>{const[us,ues]=two(u.use),[wy,wes]=two(u.trap[2]);show(`<h1>${esc(u.t)}</h1><p>${words(us)}</p>${tr(ues)}`,`<div class="pic">${draw(u.draw)}<p>${esc(u.cap)}</p></div><h2>How to build it</h2><p class="pat">${u.pat.map(x=>`<span>${esc(x)}</span>`).join('')}</p><h2>Hear it</h2>${u.ex.map(x=>line(x)).join('')}<h2>Watch out</h2><div class="trap"><p class="bad">${I.no}<span>${esc(u.trap[0])}</span></p><p>${I.ok}<span>${words(u.trap[1])}</span></p><p class="why" style="font-size:16px"><span>${words(wy)}</span></p>${tr(wes)}</div><button class="go big" type="button" data-go="${u.id}">Practice</button>`);week();$('back').hidden=false};
const deck=u=>{show(`<h1>${esc(u.t)}</h1><p>Eight phrases. Learn four, use four, then again.</p><div class="btns"><button class="go" type="button" data-go="${u.id}">${P.w[u.id]?'Practice again':'Start'}</button></div>`,`<h2>The phrases</h2>${u.c.map(c=>line(c[0]+'|'+c[3])).join('')}`);week()};
let slow=0;
const conv=u=>{slow=0;show(`<h1>${esc(u.t)}</h1><p>${u.who.join(' and ')}. Close your eyes and listen.</p><div class="btns"><button class="go" type="button" id="all">Play it all</button><button class="alt" type="button" id="sl" aria-pressed="false">Slow</button></div>`,`<div id="tx" class="hid"><button class="alt" type="button" id="st">Show the text</button>${u.l.map(([s,t])=>line(t,u.who[s=='a'?0:1])).join('')}</div><button class="go big" type="button" data-go="${u.id}">Answer and repeat</button>`);week();
 $('st').onclick=()=>{const h=$('tx').classList.toggle('hid');$('st').textContent=h?'Show the text':'Hide the text'};
 $('sl').onclick=()=>{slow=!slow;$('sl').setAttribute('aria-pressed',slow);$('sl').textContent=slow?'Normal speed':'Slow'};
 $('all').onclick=async()=>{const b=[...sheet.querySelectorAll('.pl')];for(const[i,x]of u.l.entries()){look(x[0]=='a'?-12:12,6);if(!await say(two(x[1])[0],slow,b[i]))return;if(!await wait(250,id))return}look(0,8)}};

/* ---------- práctica ---------- */
let R=null;
const run=(items,done,back)=>{R={q:items,i:0,res:items.map(()=>''),first:0,done,back,n:items.length};step()};
const bar=()=>teeth(Array.from({length:R.n},(_,i)=>({c:R.res[i]})),R.i<R.n?R.i:-1);
const foot=(h,t,lab='Next')=>{const f=document.createElement('div');f.className='fb';f.innerHTML=`<h2 tabindex="-1">${h}</h2>${t||''}<button class="go big" type="button" data-next>${lab}</button>`;sheet.append(f);f.querySelector('[data-next]').focus({preventScroll:true});f.scrollIntoView({block:'nearest',behavior:still.matches?'auto':'smooth'})};
const mark=ok=>{const q=R.q[R.i];if(R.i<R.n){R.res[R.i]=ok?'on new':'no';if(ok)R.first++}if(!ok&&!q.again&&q.k!='s'&&q.k!='rev')R.q.push({...q,again:1});const m=ok?'happy':'hmm';bar();mood(m,1800);$('live').textContent=ok?'Right':'Not quite'};
const OKS=['Yes, that sounds natural','Right','You got it','Exactly'];
const res=(ok,t,es,noAudio)=>{mark(ok);if(!noAudio)say(t);foot(ok?OKS[Math.random()*OKS.length|0]:'Not quite. Say it like this:',noAudio?(ok?'':`<p>${esc(t)}</p>`):line(t+'|'+es))};
const step=()=>{const q=R.q[R.i];if(!q){const r=R;R=null;return r.done(r)}
 const F={
 c(){show(`<h1>${esc(q.p).replace('___','<span class="blank">&nbsp;</span>')}</h1>`,`<div class="opts">${mix(q.o).map(o=>`<button class="opt" type="button">${esc(o)}</button>`).join('')}</div>`,1);
  pick(q.o[0],()=>{const b=face.querySelector('.blank');b.className='fill';b.textContent=q.o[0]},()=>two(q.t))},
 q(){show(`<h1>${words(q.p)}</h1>`,`<div class="opts">${mix(q.o).map(o=>`<button class="opt" type="button">${esc(o)}</button>`).join('')}</div>`,1);pick(q.o[0],null,null)},
 quiz(){show(`<p>Which phrase fits?</p><h1 style="font-size:clamp(22px,6vw,28px)">${words(q.p)}</h1>`,`<div class="opts">${mix(q.o).map(o=>`<button class="opt" type="button">${esc(o)}</button>`).join('')}</div>`,1);pick(q.o[0],null,()=>two(q.t))},
 tiles(){const[t,es]=two(q.t),w=t.replace(/[.?!]$/,'').split(' '),m=mix(w.map((x,i)=>i)),end=t.slice(-1);
  show(q.l?`<h1>What do you hear?</h1>${listenBtns(t,1)}`:`<h1>Put it in order</h1><p>${end=='?'?'It is a question.':'Read it in your head as you build it.'}</p>`,`<div class="slot" aria-label="Your sentence"></div><div class="tiles">${m.map(i=>`<button class="tile" type="button" data-i="${i}">${esc(w[i])}</button>`).join('')}</div><button class="go big" type="button" id="ck" disabled hidden>Check</button>`,1);
  const got=[],sl=sheet.querySelector('.slot');const pt=()=>{sl.innerHTML=got.map((i,k)=>`<button class="tile" type="button" data-k="${k}">${esc(w[i])}</button>`).join('');sheet.querySelectorAll('.tiles .tile').forEach(b=>{const u=got.includes(+b.dataset.i);b.classList.toggle('used',u);b.disabled=u});const f=got.length==w.length;$('ck').hidden=!f;$('ck').disabled=!f};
  sheet.onclick=e=>{const b=e.target.closest('.tile');if(!b||$('ck')==null)return;if(b.dataset.k)got.splice(+b.dataset.k,1);else got.push(+b.dataset.i);pt()};
  $('ck').onclick=()=>{const ok=got.map(i=>w[i]).join(' ')==w.join(' ');sheet.onclick=null;$('ck').remove();sheet.querySelector('.tiles').remove();sl.querySelectorAll('button').forEach(b=>b.disabled=true);res(ok,t,es)};
  if(q.l&&free)say(t)},
 s(){show(`<p>Say it out loud in English</p><h1 style="font-size:clamp(22px,6vw,28px)">${words(q.p)}</h1>`,`<p class="note">Don't look for the perfect sentence. Say something, even with mistakes. Then compare.</p><button class="go big" type="button" id="rv">I said it. Show me one way</button>`,1);
  $('rv').onclick=()=>{const[t]=two(q.t);say(t);sheet.innerHTML=`<h2>One natural way</h2>${line(q.t)}<div class="btns" style="margin-top:24px"><button class="alt" type="button" data-m="0">Not yet</button><button class="go" type="button" data-m="1">I was close</button></div>`}},
 card(){const c=q.c,[x,xs]=two(c[2]);show(`<h1>${words(c[0])}</h1>${tr(c[3])}${listenBtns(c[0],1)}`,`<h2>What it means</h2><p style="font-size:18px">${words(c[1])}</p><h2>In a sentence</h2>${line(c[2])}<button class="go big" type="button" data-next data-ok="1">Say it out loud, then tap here</button>`,1);if(free)say(c[0])},
 rev(){const c=card(q.key);show(`<p>${c.word?'Say a sentence with this word':'Say it out loud in English'}</p><h1 style="font-size:clamp(22px,6vw,30px)">${words(c.p)}</h1>`,`<button class="go big" type="button" id="rv">Show me</button>`,1);
  $('rv').onclick=async()=>{let ex='';if(c.word){const f=await find(c.p.toLowerCase()).catch(()=>null);ex=f?.[2]?.[0]?.join('|')||''}say(two(c.t)[0]);if(!R)return;sheet.innerHTML=`${line(c.t)}${ex?`<h2>For example</h2>${line(ex)}`:''}<div class="btns" style="margin-top:24px"><button class="alt" type="button" data-m="0">Not yet</button><button class="go" type="button" data-m="1">I knew it</button></div>`}},
 sh(){const[t,es]=two(q.t);show(`<p>Listen, then copy the voice</p><h1 style="font-size:clamp(22px,6.4vw,30px)">${words(t)}</h1>${tr(es)}${listenBtns(t,1)}`,`<h2>Your turn</h2><p>Say it at the same time as the voice. Copy the music, not only the words.</p>${tr('Dilo al mismo tiempo que la voz. Copia la melodía, no solo las palabras.')}<button class="go big" type="button" data-next data-ok="1">I said it</button>`,1);if(free)say(t)}};
 sheet.onclick=null;F[q.k]();$('back').hidden=false;bar();scrollTo(0,0)};
const pick=(right,fill,snd)=>{const bs=[...sheet.querySelectorAll('.opt')];bs.forEach(b=>b.onclick=()=>{const ok=b.textContent==right;bs.forEach(x=>{x.disabled=true;if(x.textContent==right)x.classList.add('ok');else if(x==b)x.classList.add('x')});fill?.();if(snd)res(ok,...snd());else res(ok,right,'',1)})};
/* tarjetas de repaso: se guardan como "w1:3", "g5:4" o "x:palabra" */
const card=k=>{const[a,b]=k.split(/:(.*)/);if(a=='x')return saved.some(x=>x.w==b)?{p:b,t:b,word:1}:null;const d=D.decks.find(x=>x.id==a);if(d)return{p:d.c[b][1],t:d.c[b][0]+'|'+d.c[b][3]};const g=D.grammar.find(x=>x.id==a);return g?.q[b]?{p:g.q[b][1],t:g.q[b][2]}:null};
const end=(h,p,again)=>{const nx=location.hash;show(`<h1>${h}</h1><p>${p}</p><div class="btns"><a class="go" href="#today">Back to today</a></div>`,`<h2>Now use it for real</h2><p>Say three sentences about your own day with what you just learned. Out loud, right now.</p>${tr('Di tres frases sobre tu propio día con lo que acabas de aprender. En voz alta, ahora mismo.')}${again?`<button class="alt big" type="button" data-go="${again}">Do it again</button>`:''}`);week(1);mood('happy',3500);$('back').hidden=true;scrollTo(0,0)};
const start=k=>{const g=D.grammar.find(x=>x.id==k),w=D.decks.find(x=>x.id==k),l=D.listen.find(x=>x.id==k);
 if(g)run(g.q.map(q=>q[0]=='c'?{k:'c',p:q[1],o:q[2],t:q[3]}:q[0]=='s'?{k:'s',p:q[1],t:q[2]}:{k:'tiles',l:q[0]=='l',t:q[1]}),r=>{P.g[k]=Math.max(P.g[k]||0,r.first)||.1;P.g[k]=Math.round(P.g[k])||'0';learn(k+':4');did('g');end(r.first==5?'Five out of five':'Lesson finished',`${r.first} of 5 on the first try.${r.first<5?' The hard ones came back so you could fix them.':''}`,k)},'#'+k);
 if(w){const it=[];for(const h of[0,4]){const c=w.c.slice(h,h+4);c.forEach(c=>it.push({k:'card',c}));mix(c).forEach(c=>it.push({k:'quiz',p:c[1],t:c[0]+'|'+c[3],o:[c[0],...mix(w.c.filter(x=>x!=c)).slice(0,2).map(x=>x[0])]}))}
  run(it,()=>{P.w[k]=1;w.c.forEach((_,i)=>learn(k+':'+i));did('w');end('Eight new phrases','Tomorrow Dilo will ask you for them, so they stay with you.',k)},'#'+k)}
 if(l)run([...l.q.map(([p,o])=>({k:'q',p,o})),...l.l.map(([,t])=>({k:'sh',t}))],()=>{P.l[k]=1;did('l');end('You had the whole conversation','Play it again tomorrow without the text. It will feel slower.',k)},'#'+k)};
const review=()=>{const q=mix(due()).slice(0,15);if(!q.length){show(`<h1>Nothing to review yet</h1><p>Phrases come back after 1, 3, 7, 14 and 30 days.</p><div class="btns"><a class="go" href="#words">Learn new phrases</a></div>`,'<p class="note">Finish a lesson today and it will be here tomorrow.</p>');week();return}run(q.map(key=>({k:'rev',key})),r=>{did('r');end('Memory check finished',`You remembered ${r.first} of ${r.n}.`)},'#today')};

/* ---------- diccionario ---------- */
const load=f=>box('d/'+f);
const norm=s=>s.toLowerCase().replace(/[’`]/g,"'").replace(/[¡!¿?.,;:"]/g,'').replace(/\s+/g,' ').trim();
const bare=s=>s.normalize('NFD').replace(/[\u0301\u0308]/g,'').normalize('NFC');
const find=async w=>{if(!/^[a-z]/.test(w))return null;const d=await load(w[0]);if(has(d,w))return d[w];if(w.includes(' '))return null;const F=await load('forms');if(!has(F,w))return null;const[l,p]=F[w],b=(await load(l[0]))[l];return b&&[p,b[1],b[2],l]};
const word=async raw=>{let w=norm(raw);const e=await find(w);hush();const b=$('wb'),wd=$('wd'),disp=w=='i'?'I':raw,sv=()=>saved.some(x=>x.w==w);
 b.innerHTML=`<div class="hd"><div><h2 id="wh">${esc(disp)}</h2><p class="ipa">${esc(e?.[0]||'')}</p></div><button class="alt pl" type="button" data-x aria-label="Close">${I.no.replace('<svg','<svg style="fill:none;stroke:currentColor"')}</button></div><div class="btns"><button class="go" type="button" data-say="${esc(disp)}">Listen</button><button class="alt" type="button" data-say="${esc(disp)}" data-slow="1">Slow</button><button class="alt" type="button" id="sv">${sv()?'Saved':'Save'}</button></div>${e?`${e[3]&&e[3]!=w?`<p>A form of <button class="lk" type="button" data-w="${esc(e[3])}">${esc(e[3])}</button></p>`:''}${tr(e[1].slice(0,5).map(x=>x[1]).join('; '))}${e[2].length?`<h2 style="font-size:20px;margin-top:22px">See it in use</h2>${e[2].slice(0,4).map(x=>line(x[0]+'|'+(x[1]||''))).join('')}`:''}`:'<p class="note">This one is not in the dictionary, but you can hear it.</p>'}`;
 $('sv').onclick=()=>{if(sv()){saved=saved.filter(x=>x.w!=w);delete P.cards['x:'+w]}else{saved.unshift({w,m:e?.[1][0]?.[1]||''});learn('x:'+w)}put('saved',saved);save();$('sv').textContent=sv()?'Saved':'Save'};
 if(!wd.open)wd.showModal();wd.scrollTop=0;say(disp,0,b.querySelector('[data-say]'))};
const lookup=async raw=>{const w=norm(raw);if(!w)return;let e=await find(w);if(!e||/[áéíóúñü]/.test(w)){const E=await load('es'),k=bare(w),h=[k,k.replace(/s$/,''),k.replace(/es$/,'')].map(x=>has(E,x)?E[x]:0).find(Boolean);if(h){$('fm').textContent='In English:';$('sug').innerHTML=h.slice(0,8).map(x=>`<button type="button" data-w="${esc(x)}">${esc(x)}</button>`).join('');return}}
 if(!e&&!w.includes(' ')){$('fm').textContent='Dilo doesn\u2019t know that word. Check the spelling and try again.';return}$('fm').textContent='';word(w)};
$('wd').addEventListener('close',()=>{hush();if(location.hash=='#words')lists.words()});

/* ---------- navegación y eventos ---------- */
const route=()=>{R=null;sheet.onclick=null;if($('wd').open)$('wd').close();const h=location.hash.slice(1)||'today',u=[...D.grammar,...D.decks,...D.listen].find(x=>x.id==h),tab=u?{g:'grammar',w:'words',l:'listen'}[h[0]]:h=='review'?'today':lists[h]?h:'today';
 if(u)({g:unit,w:deck,l:conv})[h[0]](u);else if(h=='review')review();else(lists[h]||home)();
 $('back').hidden=!u&&h!='review';document.querySelectorAll('#nav a').forEach(a=>a.hash=='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};
addEventListener('hashchange',route);
$('back').onclick=()=>{if(R){const b=R.back;R=null;if(location.hash==b)route();else location.hash=b}else location.hash={g:'grammar',w:'words',l:'listen'}[location.hash[1]]||'today'};
document.addEventListener('click',e=>{const t=e.target.closest('button,[data-w]');
 const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.3;if(e.clientX)look(Math.round(x*26),Math.round(Math.max(-10,Math.min(14,y*30))));
 if(!t)return e.target==$('wd')?$('wd').close():0;const d=t.dataset;
 if('x'in d)$('wd').close();else if('tr'in d){const s=t.nextElementSibling;s.hidden=!s.hidden;t.setAttribute('aria-expanded',!s.hidden);t.textContent=s.hidden?'Translate':'Hide Spanish'}
 else if(d.say)say(d.say,!!d.slow,t);else if(d.w)word(d.w);
 else if('start'in d){P.start=d.start===''?null:+d.start;save();route()}
 else if(d.go){if(!free){free=1;au.src=SIL;au.play().catch(()=>free=0)}start(d.go)}
 else if('next'in d&&R){if(d.ok){R.res[R.i]='on new';R.first++}R.i++;step()}
 else if(d.m&&R){const ok=d.m=='1',q=R.q[R.i];if(q.key){const c=P.cards[q.key];if(c){c.s=ok?Math.min(c.s+1,5):0;c.d=day(ok?STEP[Math.min(c.s,4)]:1);save()}}mark(ok);R.i++;const r=R;setTimeout(()=>R==r&&step(),650);t.closest('.btns').remove()}
 else if(t.id=='ib'&&inst){inst.prompt();inst=null;t.hidden=true}});
document.addEventListener('submit',e=>{if(e.target.id=='f'){e.preventDefault();$('q').blur();lookup($('q').value)}});
document.addEventListener('input',async e=>{if(e.target.id!='q')return;const v=norm(e.target.value);$('fm').textContent='';if(!v){$('sug').innerHTML='';return}const W=await load('words');if(!$('q')||norm($('q').value)!=v||!Array.isArray(W))return;$('sug').innerHTML=W.filter(x=>x.startsWith(v)).slice(0,6).map(x=>`<button type="button" data-w="${esc(x)}">${esc(x)}</button>`).join('')});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;const b=$('ib');if(b)b.hidden=false});
/* las palabras guardadas en la versión anterior entran al repaso */
if(!get('mig',0)){saved.forEach(x=>P.cards['x:'+x.w]??={s:0,d:day()});save();put('mig',1)}
if('serviceWorker'in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
route();
}
