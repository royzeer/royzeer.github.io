{
const $=i=>document.getElementById(i),D=window.DILO,face=$('in'),sheet=$('sheet'),eyes=$('eyes');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('dilo.'+k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem('dilo.'+k,JSON.stringify(v))}catch{}};
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')};
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const two=s=>{const i=s.lastIndexOf('|');return i<0?[s,'']:[s.slice(0,i),s.slice(i+1)]};
/* progreso, guardado en este teléfono */
const P=Object.assign({start:null,lvl:null,days:{},g:{},w:{},l:{},s:{},cards:{},today:{},at:null},get('p',{}));
if(P.lvl==null&&P.start!=null)P.lvl=0;
let saved=get('saved',[]);
const save=()=>put('p',P);
const today=()=>P.today.d==day()?P.today:(P.today={d:day()});
const did=k=>{today()[k]=1;P.days[day()]=(P.days[day()]||0)+1;save();navigator.storage?.persist?.().catch?.(()=>{})};
const STEP=[1,3,7,14,30];
const learn=k=>{P.cards[k]??={s:0,d:day(1)}};
const due=()=>Object.keys(P.cards).filter(k=>P.cards[k].d<=day()&&card(k));
const streak=()=>{let n=0,i=P.days[day()]?0:-1;while(P.days[day(i)]){n++;i--}return n};

/* ---------- voz ---------- */
const au=new Audio();au.preload='auto';let id=0,free=0,mute=0;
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
let env=null,on=0,kar=null;
const talk=()=>{if(!on){jaw(0);return}const t=au.currentTime;if(kar&&!au.paused&&au.duration>.1){const f=t/au.duration;kar.forEach(x=>x.el.classList.toggle('sung',f>=x.at))}jaw(still.matches?0:env?(+env[Math.floor(t*20)]||0)/9:on==2||!au.paused?Math.abs(Math.sin(performance.now()/95))*.7:0);requestAnimationFrame(talk)};
const begin=(e,m)=>{env=e;const was=on;on=m;if(!was)talk()};
const rec=(c,slow,me)=>new Promise((ok,no)=>{if(me!=id)return ok();const end=()=>{if(me==id)on=0;ok()};au.onended=end;au.onerror=no;au.onpause=()=>{if(me!=id)ok()};au.src='data:audio/mpeg;base64,'+c[0];au.preservesPitch=au.webkitPreservesPitch=true;au.defaultPlaybackRate=au.playbackRate=slow===true?.68:slow||1;au.play().then(()=>me==id&&begin(c[1],1)).catch(no)});
const S=window.speechSynthesis;S?.getVoices();
const phone=(t,slow,me)=>new Promise((ok,no)=>{const v=(S?.getVoices()||[]).filter(v=>/^en/i.test(v.lang)),x=v.find(v=>/en.US/i.test(v.lang)&&/natural|enhanced|google|samantha/i.test(v.name))||v.find(v=>/en.US/i.test(v.lang))||v[0];if(!x)return no();S.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=x;u.lang=x.lang;u.rate=slow===true?.6:slow||.95;let st=0;u.onstart=()=>{st=1;if(me==id)begin(null,2)};u.onboundary=e=>{if(me!=id||!kar||e.name=='sentence')return;const n=(t.slice(0,e.charIndex+1).match(/[A-Za-z](?:[A-Za-z]|'(?=[A-Za-z])|-(?=[A-Za-z]))*/g)||[]).length;kar.forEach((x,i)=>x.el.classList.toggle('sung',i<n))};u.onend=()=>{if(me==id)on=0;ok()};u.onerror=e=>/interrupted|canceled/.test(e.error)?ok():no();window._u=u;S.speak(u);setTimeout(()=>{if(!st)no()},2500)});
const hush=()=>{id++;on=0;kar=null;jaw(0);S?.cancel();au.pause();document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'))};
const say=async(t,slow,btn)=>{hush();const me=id;btn?.classList.add('playing');
 if(!free){free=1;au.src=SIL;au.play().catch(()=>free=0)}
 let ok=0;for(const f of[async()=>{const c=await clip(t);if(!c)throw 0;await rec(c,slow,me)},()=>phone(t,slow,me)]){if(me!=id)return 0;try{await f();ok=1;break}catch{}}
 btn?.classList.remove('playing');if(me==id)mute=!ok;if(!ok&&me==id){on=0;tell('No audio for this one yet. Turn on an English voice in your phone settings.')}return me==id};
const wait=(ms,me)=>new Promise(r=>setTimeout(()=>r(me==id),ms));

/* ---------- piezas ---------- */
const I={play:'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9zM15 8.5v7a4 4 0 0 0 0-7zM15 3v2.2a7 7 0 0 1 0 13.6V21a9.2 9.2 0 0 0 0-18z"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',ok:'<svg viewBox="0 0 24 24"><path d="M5 13l5 5L20 6"/></svg>',no:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
const tell=t=>{$('live').textContent='';const o=document.querySelector('.toast');o?.remove();const p=document.createElement('p');p.className='toast note';p.textContent=t;sheet.prepend(p);$('live').textContent=t};
const words=t=>esc(t).replace(/(&#\d+;)|([A-Za-z](?:[A-Za-z]|&#39;(?=[A-Za-z])|-(?=[A-Za-z]))*)/g,(m,e,w)=>w?`<span class="w" data-w="${w}">${w}</span>`:m);
const tr=es=>es?`<div><button class="tr" type="button" data-tr aria-expanded="false">Translate</button><span class="es" lang="es" hidden>${esc(es)}</span></div>`:'';
const line=(s,who)=>{const[e,es]=two(s);return`<div class="s"><button class="pl" type="button" data-say="${esc(e)}" aria-label="Listen">${I.play}</button><div>${who?`<div class="who">${esc(who)}</div>`:''}<div class="bars" aria-hidden="true">${[...e].slice(0,34).map((c,i)=>`<i style="height:${8+(c.charCodeAt()*7+i*5)%30}px"></i>`).join('')}</div><p class="en">${words(e)}</p>${tr(es)}</div></div>`};
const hl=(s,k)=>{const i=s.toLowerCase().indexOf(k.toLowerCase().replace(/[.?]$/,'')),n=k.replace(/[.?]$/,'').length;return i<0?words(s):words(s.slice(0,i))+'<mark>'+words(s.slice(i,i+n))+'</mark>'+words(s.slice(i+n))};
const listenBtns=(t,main)=>`<div class="btns"><button class="${main?'go':'alt'}" type="button" data-say="${esc(t)}">${main?I.play.replace('<svg','<svg style="fill:currentColor;stroke:none"'):''}Listen</button><button class="alt" type="button" data-say="${esc(t)}" data-slow="1">Slow</button></div>`;
const row=(href,t,sub,ok)=>`<li><a class="r" href="${href}"><span class="tooth ${ok?'on':''}"></span><span class="g"><strong>${esc(t)}</strong><small>${esc(sub)}</small></span>${I.next}</a></li>`;
const mood=(m,ms)=>{eyes.className=m||'';clearTimeout(mood.t);if(ms)mood.t=setTimeout(()=>eyes.className='',ms)};
const look=(x,y)=>{eyes.style.setProperty('--x',x+'px');eyes.style.setProperty('--y',y+'px')};
const teeth=(a,cur)=>{$('teeth').innerHTML=a.map((x,i)=>`<span class="${x.c||''} ${i==cur?'now':''}">${x.t||''}</span>`).join('')};
const week=fresh=>{const n=(new Date().getDay()+6)%7;teeth([...'MTWTFSS'].map((t,i)=>({t,c:P.days[day(i-n)]?'on'+(fresh&&i==n?' new':''):''})),n);$('teeth').setAttribute('aria-label','Days you practiced this week');$('teeth').setAttribute('role','img')};
const show=(f,s,lesson)=>{if(yt)vstop();hush();mood();look(0,8);face.innerHTML=f;sheet.innerHTML=s;document.body.classList.toggle('lesson',!!lesson)};

/* ---------- dibujos de tiempo ---------- */
const draw=k=>{const ax='<path d="M14 84H306M298 78l8 6-8 6" stroke="var(--soft)"/><path d="M160 74v20" stroke="var(--soft)"/><text x="56" y="112">Before</text><text x="160" y="112">Now</text><text x="264" y="112">Later</text>';
 const C='stroke="#ff5a3c" stroke-width="9"',dot=(x,y=84,r=9,f='#ff5a3c')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="none"/>`,T=(x,y,t)=>`<text x="${x}" y="${y}">${t}</text>`;
 const ax0='',box=(x,y,w,t,f)=>`<rect x="${x}" y="${y}" width="${w}" height="44" rx="14" fill="${f}" stroke="none"/><text x="${x+w/2}" y="${y+28}" style="fill:#2b1233;font-size:15px">${t}</text>`,bars=a=>a.map(([t,h],i)=>{const w=300/a.length,x=10+i*w;return`<rect x="${x+8}" y="${96-h}" width="${w-16}" height="${h}" rx="9" stroke="none" fill="${i==a.length-1?'#ff5a3c':'#ffd23f'}"/>`+T(x+w/2,114,t)}).join('');
 const m={state:ax+`<path d="M110 84H210" ${C}/>`+dot(160,84,11,'#ffd23f'),habit:ax+[40,80,120,160,200,240,280].map(x=>dot(x)).join(''),now:ax+`<path d="M120 60q10-16 20 0t20 0 20 0 20 0" ${C} stroke-width="7"/>`+dot(160),
 ask:ax+dot(56)+dot(160)+T(56,58,'Did you?')+T(160,58,'Do you?')+T(258,58,'Will you?')+dot(258),point:ax+dot(80,84,12)+'<path d="M80 34v28M72 54l8 9 8-9" stroke="#ff5a3c"/>',during:ax+`<path d="M34 84H130" ${C}/><path d="M92 40v26M84 58l8 9 8-9" stroke="var(--ink)"/>`+dot(92,84,8,'#ffd23f')+T(92,30,'you called'),
 future:ax+dot(260,84,12)+'<path d="M166 66q46-46 86-2M240 60l13 5 3-13" stroke="#ff5a3c" stroke-width="4"/>',since:ax+`<path d="M50 84H156" ${C}/>`+dot(50)+dot(160,84,11,'#ffd23f'),faded:ax+[34,62,90].map(x=>dot(x)).join('')+'<path d="M112 70l24 28M136 70l-24 28" stroke="var(--ink)" stroke-width="4"/>',
 dream:ax+'<path d="M118 58a18 18 0 0 1 6-34 26 26 0 0 1 48-6 20 20 0 0 1 32 20 13 13 0 0 1-4 20z" stroke="#ff5a3c" stroke-width="4" stroke-dasharray="7 9"/>'+dot(160,38,8),fork:'<path d="M20 60H110Q140 60 160 34T220 20H236M110 60Q140 60 160 86T220 100H236" stroke="#ff5a3c" stroke-width="7"/>'+T(272,25,'+ ing')+T(268,105,'+ to'),
 if:ax+dot(200)+dot(272,84,12)+'<path d="M204 66q32-34 62-4M254 58l13 5 3-13" stroke="#ff5a3c" stroke-width="4"/>'+T(200,56,'if'),back:ax+dot(60,84,12)+'<path d="M154 66q-44-50-86-4M66 48v16h16" stroke="#ff5a3c" stroke-width="4"/>',
scale4:ax0+bars([['a bit',22],['a lot',46],['much',66],['way',88]]),scale4c:ax0+bars([['none',8],['one',30],['most',62],['all',88]]),scale4d:ax0+bars([['no way',8],['may',36],['may well',62],['bound to',88]]),
 soft2:ax0+bars([['Help me',26],['Can you?',54],['I was wondering',88]]),
 clash2:box(14,40,130,'that reason','#ffd23f')+box(176,40,130,'this reason','#ff5a3c')+'<path d="M24 50l110 26" stroke="var(--ink)" stroke-width="5"/>',
 want:box(6,40,82,'I want','#ffd23f')+box(112,40,82,'you','#ff5a3c')+box(218,40,96,'to come','#ffd23f')+'<path d="M90 62h20M196 62h20" stroke="var(--ink)" stroke-width="4"/>',
 pair:box(40,40,120,'depends','#ff5a3c')+box(164,40,70,'on','#ffd23f'),
 tag:box(20,14,130,'You are','#ff5a3c')+box(174,14,130,"aren't you?",'#ffd23f')+box(20,70,130,"You aren't",'#ffd23f')+box(174,70,130,'are you?','#ff5a3c'),
 sense:box(8,40,92,'I see it','#ffd23f')+'<path d="M106 62h22M120 54l9 8-9 8" stroke="var(--ink)" stroke-width="4"/>'+box(136,40,176,'You look tired','#ff5a3c'),scale3:ax0+bars([['not enough',26],['enough',56],['too much',88]]),scale4b:ax0+bars([["can't",10],['might',42],['must',86]]),
 link:box(16,40,120,'main idea','#ff5a3c')+box(184,40,120,'extra detail','#ffd23f')+'<path d="M136 62h48" stroke="var(--ink)" stroke-width="5"/>',
 swap:box(20,14,120,'it','#ff5a3c')+box(180,14,120,'is','#ffd23f')+box(20,74,120,'is','#ffd23f')+box(180,74,120,'it','#ff5a3c')+'<path d="M140 50l40 24M180 50l-40 24" stroke="var(--ink)" stroke-width="3"/>',
 near:ax+dot(136,84,10)+dot(160,84,11,'#ffd23f')+'<path d="M136 36v30M128 58l8 9 8-9" stroke="#ff5a3c"/>',
 split:box(8,40,92,'turn','#ff5a3c')+box(116,40,88,'it','#ffd23f')+box(220,40,92,'down','#ff5a3c'),
 loud:[30,52,40,100,44,34].map((h,i)=>`<rect x="${44+i*41}" y="${108-h}" width="26" height="${h}" rx="9" stroke="none" fill="${i==3?'#ff5a3c':'#ffd23f'}"/>`).join(''),
 before2:ax+dot(48,84,12)+dot(112,84,12,'#ffd23f')+T(48,60,'first')+T(112,60,'then'),
 future2:ax+`<path d="M214 84H270" ${C}/>`+dot(242,84,11,'#ffd23f')+T(242,56,'that moment'),
 flip:box(20,40,110,'my bike','#ff5a3c')+'<path d="M140 62h34M166 54l9 8-9 8" stroke="var(--ink)" stroke-width="4"/>'+box(184,40,116,'was stolen','#ffd23f'),
 hand:box(6,40,72,'me','#ffd23f')+box(112,40,96,'a pro','#ff5a3c')+box(242,40,72,'done','#ffd23f')+'<path d="M80 62h30M210 62h30" stroke="var(--ink)" stroke-width="4"/>',
 dreamback:ax+'<path d="M30 58a18 18 0 0 1 6-34 26 26 0 0 1 48-6 20 20 0 0 1 32 20 13 13 0 0 1-4 20z" stroke="#ff5a3c" stroke-width="4" stroke-dasharray="7 9"/>'+dot(72,84,10),
 clash:'<path d="M20 60h104M112 48l13 12-13 12" stroke="#ff5a3c" stroke-width="8"/><path d="M300 60H196M208 48l-13 12 13 12" stroke="#ffd23f" stroke-width="8"/><path d="M160 26v68" stroke="var(--ink)" stroke-width="4"/>'+T(70,38,'it was late')+T(250,38,'I went'),
 climb:'<path d="M20 100h50V80h50V60h50V40h50V20h70" stroke="#ff5a3c" stroke-width="8"/>'+dot(284,20,11,'#ffd23f'),
 aim:[[56,'in general','coffee'],[160,'one','a coffee'],[264,'that one','the coffee']].map(([x,t,w],i)=>`<circle cx="${x}" cy="46" r="${40-i*13}" stroke="#ff5a3c" stroke-width="5"/>`+dot(x,46,i*3+3,'#ffd23f')+T(x,110,w)).join(''),
 light:'<path d="M160 6L100 92h120z" fill="#ffd23f" stroke="none"/>'+T(160,82,'sleep').replace('<text','<text style="fill:#2b1233;font-size:16px"')+T(48,82,'I need')+T(160,112,'What I need is some sleep'),
 merge:'<path d="M20 26h70q50 0 80 34M20 94h70q50 0 80-34H300M288 48l13 12-13 12" stroke="#ff5a3c" stroke-width="8"/>',
 crowd:[60,110,160,210,260].map(x=>`<circle cx="${x}" cy="46" r="15" fill="#ffd23f" stroke="none"/><path d="M${x-20} 98a20 26 0 0 1 40 0z" fill="#ff5a3c" stroke="none"/>`).join(''),
 cut:T(92,66,"I'd love to").replace('<text','<text style="font-size:20px"')+T(232,66,'come with you').replace('<text','<text style="font-size:18px;opacity:.45"')+'<path d="M160 60h146" stroke="#ff5a3c" stroke-width="4"/>',
 soft:ax0+bars([['might',30],['tends to',58],['always',88]]),
 all:'<path d="M20 20q80 0 130 38M20 60h130M20 100q80 0 130-38M150 60h130M268 48l13 12-13 12" stroke="#ff5a3c" stroke-width="7"/>',
 scale:[['could',30,24],['can',104,42],['should',178,62],['have to',252,84]].map(([t,x,h],i)=>`<rect x="${x-14}" y="${96-h}" width="60" height="${h}" rx="9" stroke="none" fill="${i==3?'#ff5a3c':'#ffd23f'}"/>`+T(x+16,114,t)).join('')};
 return`<svg viewBox="0 0 320 120" role="img" aria-label="Time drawing">${m[k]}</svg>`};

/* ---------- pantallas ---------- */
const SPARK=["I was going to call you, but I forgot.|Te iba a llamar, pero se me olvidó.","Keep going, you're almost there.|Sigue, ya casi llegas.","Don't tell me. I'll figure it out.|No me digas. Yo lo descubro.","I'm getting better at this.|Estoy mejorando en esto.","You'll get used to the noise.|Te vas a acostumbrar al ruido.","It could have been worse.|Pudo haber sido peor.","In the end, it was worth it.|Al final, valió la pena."];
const nx=(L,done)=>L.find(u=>u.lv==P.lvl&&!done[u.id])||L.find(u=>u.lv>P.lvl&&u.lv<3&&!done[u.id])||L.find(u=>!done[u.id]);
const app=matchMedia('(display-mode:standalone)').matches||navigator.standalone;let inst;
const all=[...D.grammar,...D.decks,...D.listen,...D.shadow],TAB={g:'grammar',w:'words',l:'listen',s:'shadow'},KEEP="Everything is saved on this phone. You don't need an account. If you delete the browser data, it goes away too.|Todo queda guardado en este celular. No necesitas cuenta. Si borras los datos del navegador, también se borra.";
const home=()=>{const t=today();
 if(P.lvl==null){show(`<h1>Where is your English today?</h1>${tr('¿En qué punto está tu inglés hoy?')}<div class="col"><button class="alt" type="button" data-lvl="0">I can chat, but I make mistakes (B1)</button><button class="alt" type="button" data-lvl="1">I manage, but I repeat myself (B2)</button><button class="alt" type="button" data-lvl="2">I'm good. I want to sound natural (C1)</button></div>`,`<h2>Everything here is in English</h2><p>That way, your mind starts to think in English. If you get lost, tap Translate under any sentence. Tap any word to hear it.</p>${tr('Así tu mente empieza a pensar en inglés. Si te pierdes, toca Translate debajo de cualquier frase. Toca cualquier palabra para oírla.')}<h2>Try it</h2>${line("I'm getting better at this.|Estoy mejorando en esto.")}<p style="margin-top:18px"><button class="lk" type="button" data-lvl="3">I need to refresh the basics first</button></p>`);week();return}
 const n=due().length,st=[],at=P.at&&all.find(x=>x.id==P.at.k),add=(k,L,done,name,sub)=>{const u=nx(L,done);if(u||t[k])st.push([u?'#'+u.id:'#'+TAB[k],t[k]?name:u.t,t[k]?'Done for today':sub,t[k]])};
 if(n||t.r)st.push(['#review','Say it from memory',t.r&&!n?'Done for today':n+(n==1?' sentence is':' sentences are')+' ready to come back',t.r&&!n]);
 add('g',D.grammar,P.g,'Grammar','Grammar, about 5 minutes');add('w',D.decks,P.w,'Everyday sentences','8 everyday sentences, about 5 minutes');add('s',D.shadow,P.s,'Shadowing','Shadowing, about 5 minutes');add('l',D.listen,P.l,'Conversation','Conversation, about 5 minutes');
 const go=st.find(x=>!x[3]),sp=SPARK[new Date().getDate()%SPARK.length],[e,es]=two(sp),c=streak(),[ke,kes]=two(KEEP);
 show(`<h1>${words(e)}</h1>${tr(es)}<div class="btns"><button class="alt" type="button" data-say="${esc(e)}">Listen</button>${at?`<button class="go" type="button" data-go="${at.id}">Continue</button>`:go?`<a class="go" href="${go[0]}">${st.some(x=>x[3])?'Keep going':'Start today'}</a>`:''}</div>${at?`<p>You stopped in the middle of: ${esc(at.t)}</p>`:''}`,
 `<h2>${go?"Today's practice":'You did it all today'}</h2>${go?'':'<p class="note">Come back tomorrow and your sentences will be waiting. Want more? Open any lesson.</p>'}<ul class="rows">${st.map(x=>row(...x)).join('')}${row('#say','Your own sentence','Write anything, hear it and repeat it')}</ul>
 <h2>So far</h2><div class="stat"><div><b>${c}</b><span>${c==1?'day':'days'} in a row</span></div><div><b>${Object.keys(P.cards).length}</b><span>sentences learned</span></div><div><b>${all.filter(u=>P[u.id[0]][u.id]).length}</b><span>of ${all.length} lessons</span></div></div><p class="note" style="margin-top:14px">${esc(ke)}</p>${tr(kes)}
 ${app?'':`<h2>Keep Dilo on your home screen</h2><p>On Android, open the Chrome menu and tap Add to home screen. On iPhone, open this page in Safari, tap Share, then Add to Home Screen.</p>${tr('En Android, abre el menú de Chrome y toca Agregar a pantalla principal. En iPhone, abre esta página en Safari, toca Compartir y luego Agregar a inicio.')}<button id="ib" class="go big" type="button" ${inst?'':'hidden'}>Install Dilo</button>`}
 <p><button class="lk" type="button" data-lvl="">Change my level</button></p>
 <p class="cred">Made by Roycer Cervantes. Topics follow the <a href="https://www.eaquals.org/resources/the-core-inventory-for-general-english/">Core Inventory for General English</a>; the sentences are our own. Dictionary: <a href="https://www.wiktionary.org/">Wiktionary</a>, via Langle (CC BY-SA 4.0, parts written by AI). Example sentences in the dictionary: <a href="https://tatoeba.org/">Tatoeba</a> (CC BY 2.0 FR). The voice is made by a computer with Pocket TTS by Kyutai (CC BY 4.0), based on a recording from the <a href="https://datashare.ed.ac.uk/handle/10283/3443">VCTK corpus</a> (CC BY 4.0). Less common dictionary words use Kokoro and Piper.</p>`);week()};
const byLv=(L,done,sub)=>D.levels.map((n,i)=>{const x=L.filter(u=>u.lv==i);return x.length?`<h2>${n}</h2><ul class="rows">${x.map(u=>row('#'+u.id,u.t,sub(u),done[u.id])).join('')}</ul>`:''}).join('');
const lists={
 grammar(){show(`<h1>Grammar you can use tonight</h1><p>Each lesson has one idea, one picture and five things to do.</p>`,byLv(D.grammar,P.g,u=>P.g[u.id]?`${P.g[u.id]} of 5 on the first try`:two(u.use)[0].split(/[.:]/)[0]));week()},
 words(){show(`<h1>Learn whole sentences, not words</h1><p>Take the sentence as it is. Then make it yours.</p>`,`<form class="find" id="f"><input id="q" type="text" aria-label="Look up a word" placeholder="Look up a word" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="search" maxlength="60"><button>Look up</button></form><p id="fm" class="note" role="status"></p><div id="sug" class="chips"></div>
 ${byLv(D.decks,P.w,u=>two(u.c[0][2])[0])}<h2>Your saved words</h2>${saved.length?`<ul class="rows">${saved.map(x=>`<li class="r"><button class="pl" type="button" data-say="${esc(x.w)}" aria-label="Listen">${I.play}</button><span class="g"><button class="lk" type="button" data-w="${esc(x.w)}">${esc(x.w)}</button></span></li>`).join('')}</ul>`:'<p class="note">Tap a word anywhere in Dilo, then Save. It will come back in your practice, inside a sentence.</p>'}`);week()},
 listen(){show(`<h1>Real talk, at your speed</h1><p>Listen first without the text. Then read it. Then say it.</p>`,byLv(D.listen,P.l,u=>u.who.join(' and ')));week()},
 shadow(){show(`<h1>Be the echo</h1><p>Speak at the same time as the voice, half a second behind. Your mouth learns what your eyes can't.</p>${tr('Habla al mismo tiempo que la voz, medio segundo detrás. Tu boca aprende lo que tus ojos no pueden.')}`,`<ul class="rows" style="margin-bottom:26px">${row('#say','Your own sentence','Write anything, hear it and repeat it')}${row('#videos','Real scenes from the internet','Movies, series and interviews')}</ul>`+byLv(D.shadow,P.s,u=>two(u.l[0])[0]));week()}};
const unit=u=>{const[us,ues]=two(u.use),[wy,wes]=two(u.trap[2]);show(`<h1>${esc(u.t)}</h1><p>${words(us)}</p>${tr(ues)}`,`<div class="pic">${draw(u.draw)}<p>${esc(u.cap)}</p></div><h2>How to build it</h2><p class="pat">${u.pat.map(x=>`<span>${esc(x)}</span>`).join('')}</p><h2>Hear it</h2>${u.ex.map(x=>line(x)).join('')}<h2>Watch out</h2><div class="trap"><p class="bad">${I.no}<span>${esc(u.trap[0])}</span></p><p>${I.ok}<span>${words(u.trap[1])}</span></p><p class="why" style="font-size:16px"><span>${words(wy)}</span></p>${tr(wes)}</div><button class="go big" type="button" data-go="${u.id}">Practice</button>`);week();$('back').hidden=false};
const deck=u=>{show(`<h1>${esc(u.t)}</h1><p>Eight sentences. Learn four, use four, then again.</p><div class="btns"><button class="go" type="button" data-go="${u.id}">${P.w[u.id]?'Practice again':'Start'}</button></div>`,`<h2>The sentences</h2>${u.c.map(c=>line(c[2])).join('')}`);week()};
/* reproduce todas las frases seguidas; f recibe el número de la frase */
const chain=async(L,rate,f)=>{for(const[i,x]of L.entries()){const b=f?.(i);const p=say(two(x)[0],typeof rate=='function'?rate():rate,b);f?.(i,1);if(!await p)return 0;if(!await wait(220,id))return 0}return 1};
const echo=u=>{show(`<h1>${esc(u.t)}</h1><p>Listen to the whole thing once. Don't speak yet.</p><div class="btns"><button class="alt" type="button" id="all">Play it all</button><button class="go" type="button" data-go="${u.id}">Start</button></div>`,u.l.map(x=>line(x)).join(''));week();$('all').onclick=()=>{const b=[...sheet.querySelectorAll('.pl')];chain(u.l,1,i=>b[i])}};
let slow=0;
const conv=u=>{slow=0;show(`<h1>${esc(u.t)}</h1><p>${u.who.join(' and ')}. Close your eyes and listen.</p><div class="btns"><button class="go" type="button" id="all">Play it all</button><button class="alt" type="button" id="sl" aria-pressed="false">Slow</button></div>`,`<div id="tx" class="hid"><button class="alt" type="button" id="st">Show the text</button>${u.l.map(([s,t])=>line(t,u.who[s=='a'?0:1])).join('')}</div><button class="go big" type="button" data-go="${u.id}">Answer and repeat</button>`);week();
 $('st').onclick=()=>{const h=$('tx').classList.toggle('hid');$('st').textContent=h?'Show the text':'Hide the text'};
 $('sl').onclick=()=>{slow=!slow;$('sl').setAttribute('aria-pressed',slow);$('sl').textContent=slow?'Normal speed':'Slow'};
 $('all').onclick=async()=>{const b=[...sheet.querySelectorAll('.pl')];for(const[i,x]of u.l.entries()){look(x[0]=='a'?-12:12,6);if(!await say(two(x[1])[0],slow,b[i]))return;if(!await wait(250,id))return}look(0,8)}};

/* ---------- práctica ---------- */
let R=null;
const run=(items,done,back,k)=>{const o=P.at;R=k&&o?.k==k?{q:o.q,i:o.i,res:o.res,first:o.first,n:o.n,done,back,k}:{q:items,i:0,res:items.map(()=>''),first:0,done,back,n:items.length,k};step()};
const bar=()=>teeth(Array.from({length:R.n},(_,i)=>({c:R.res[i]})),R.i<R.n?R.i:-1);
const foot=(h,t,lab='Next')=>{const f=document.createElement('div');f.className='fb';f.innerHTML=`<h2 tabindex="-1">${h}</h2>${t||''}<button class="go big" type="button" data-next>${lab}</button>`;sheet.append(f);f.querySelector('[data-next]').focus({preventScroll:true});f.scrollIntoView({block:'nearest',behavior:still.matches?'auto':'smooth'})};
const mark=ok=>{const q=R.q[R.i];if(R.i<R.n){R.res[R.i]=ok?'on new':'no';if(ok)R.first++}if(!ok&&!q.again&&q.k!='s'&&q.k!='rev')R.q.push({...q,again:1});const m=ok?'happy':'hmm';bar();mood(m,1800);$('live').textContent=ok?'Right':'Not quite'};
const OKS=['Yes, that sounds natural','Right','You got it','Exactly'];
const res=(ok,t,es,noAudio)=>{mark(ok);if(!noAudio)say(t);foot(ok?OKS[Math.random()*OKS.length|0]:'Not quite. Say it like this:',noAudio?(ok?'':`<p>${esc(t)}</p>`):line(t+'|'+es))};
const step=()=>{const q=R.q[R.i];if(!q){const r=R;R=null;if(r.k){P.at=null;save()}return r.done(r)}
 if(R.k&&R.i){P.at={k:R.k,q:R.q,i:R.i,res:R.res.map(x=>x.replace(' new','')),first:R.first,n:R.n};save()}
 const F={
 c(){show(`<h1>${esc(q.p).replace('___','<span class="blank">&nbsp;</span>')}</h1>`,`<div class="opts">${mix(q.o).map(o=>`<button class="opt" type="button">${esc(o)}</button>`).join('')}</div>`,1);
  pick(q.o[0],()=>{const b=face.querySelector('.blank');b.className='fill';b.textContent=q.o[0]},()=>two(q.t))},
 q(){show(`<h1>${words(q.p)}</h1>`,`<div class="opts">${mix(q.o).map(o=>`<button class="opt" type="button">${esc(o)}</button>`).join('')}</div>`,1);pick(q.o[0],null,null)},
 quiz(){show(`<p>Which sentence says this?</p><h1 style="font-size:clamp(22px,6vw,28px)">${words(q.p)}</h1>`,`<div class="opts">${mix(q.o).map(o=>`<button class="opt" type="button">${esc(o)}</button>`).join('')}</div>`,1);pick(q.o[0],null,()=>two(q.t))},
 tiles(){const[t,es]=two(q.t),w=t.replace(/[.?!]$/,'').split(' '),m=mix(w.map((x,i)=>i)),end=t.slice(-1);
  show(q.l?`<h1>What do you hear?</h1>${listenBtns(t,1)}`:`<h1>Put it in order</h1><p>${end=='?'?'It is a question.':'Read it in your head as you build it.'}</p>`,`<div class="slot" aria-label="Your sentence"></div><div class="tiles">${m.map(i=>`<button class="tile" type="button" data-i="${i}">${esc(w[i])}</button>`).join('')}</div><button class="go big" type="button" id="ck" disabled hidden>Check</button>`,1);
  const got=[],sl=sheet.querySelector('.slot');const pt=()=>{sl.innerHTML=got.map((i,k)=>`<button class="tile" type="button" data-k="${k}">${esc(w[i])}</button>`).join('');sheet.querySelectorAll('.tiles .tile').forEach(b=>{const u=got.includes(+b.dataset.i);b.classList.toggle('used',u);b.disabled=u});const f=got.length==w.length;$('ck').hidden=!f;$('ck').disabled=!f};
  sheet.onclick=e=>{const b=e.target.closest('.tile');if(!b||$('ck')==null)return;if(b.dataset.k)got.splice(+b.dataset.k,1);else got.push(+b.dataset.i);pt()};
  $('ck').onclick=()=>{const ok=got.map(i=>w[i]).join(' ')==w.join(' ');sheet.onclick=null;$('ck').remove();sheet.querySelector('.tiles').remove();sl.querySelectorAll('button').forEach(b=>b.disabled=true);res(ok,t,es)};
  if(q.l&&free)say(t)},
 s(){show(`<p>Say it out loud in English</p><h1 style="font-size:clamp(22px,6vw,28px)">${words(q.p)}</h1>`,`<p class="note">Don't look for the perfect sentence. Say something, even with mistakes. Then compare.</p><button class="go big" type="button" id="rv">I said it. Show me one way</button>`,1);
  $('rv').onclick=()=>{const[t]=two(q.t);say(t);sheet.innerHTML=`<h2>One natural way</h2>${line(q.t)}<div class="btns" style="margin-top:24px"><button class="alt" type="button" data-m="0">Not yet</button><button class="go" type="button" data-m="1">I was close</button></div>`}},
 card(){const c=q.c,[x,xs]=two(c[2]);show(`<h1>${hl(x,c[0])}</h1>${tr(xs)}${listenBtns(x,1)}`,`<h2>What it means</h2><p style="font-size:18px">${words(c[1])}</p>${tr(c[3])}<h2>Make it yours</h2><p>Keep the yellow part and change the rest. Say one sentence about your own life.</p>${tr('Deja la parte amarilla y cambia el resto. Di una frase sobre tu propia vida.')}<button class="go big" type="button" data-next data-ok="1">I said mine</button>`,1);if(free)say(x)},
 sd(){const[t,es]=two(q.t);show(`<h1 id="ka" style="font-size:clamp(23px,6.6vw,31px)">${words(t)}</h1>${tr(es)}`,`<h2 id="sh"></h2><p id="sp" style="font-size:18px"></p><div class="btns" style="margin-top:22px;justify-content:flex-start"><button class="alt" type="button" id="rp">Again</button><button class="alt" type="button" id="rs">Slow</button></div><button class="go big" type="button" id="nx"></button>`,1);
  const ST=[['First, just listen','Notice where the voice goes up and which words almost disappear.','Now with me'],['Now speak with the voice','Follow the yellow words. Stay half a second behind and don\'t stop.','Now without the text'],['Now without the text','Your ears do the work this time. Speak with the voice again.','Next']];let s=0;
  const pl=sl=>{const p=say(t,sl);if(s==1)sing();return p},set=()=>{$('sh').textContent=ST[s][0];$('sp').textContent=ST[s][1];$('nx').textContent=ST[s][2];$('ka').classList.toggle('dim',s==2);pl()};
  $('rp').onclick=()=>pl();$('rs').onclick=()=>pl(true);$('nx').onclick=()=>{if(s<2){s++;set();return}R.res[R.i]='on new';R.first++;R.i++;step()};set()},
 full(){let rate=1;show(`<p>The whole thing, no pauses</p><h1 id="ka" style="font-size:clamp(22px,6.2vw,29px)">${words(two(q.l[0])[0])}</h1><div class="btns"><button class="go" type="button" id="pa">Go</button></div>`,`<h2>Be the echo</h2><p>Speak from the first word to the last one. If you get lost, jump back in. Don't stop.</p>${tr('Habla desde la primera palabra hasta la última. Si te pierdes, vuelve a entrar. No pares.')}<h2>Speed</h2><div class="btns" id="sr" style="justify-content:flex-start">${[[.8,'Slower'],[1,'Normal'],[1.15,'Faster']].map(([v,n])=>`<button class="alt" type="button" data-r="${v}" aria-pressed="${v==1}">${n}</button>`).join('')}</div><button class="go big" type="button" data-next data-ok="1">I did it</button>`,1);
  $('sr').onclick=e=>{const b=e.target.closest('button');if(!b)return;rate=+b.dataset.r;$('sr').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b))};
  $('pa').onclick=async()=>{$('pa').textContent='From the start';await chain(q.l,()=>rate,(i,go)=>{if(go)sing();else if($('ka'))$('ka').innerHTML=words(two(q.l[i])[0])})}},
 rev(){const c=card(q.key);show(`<p>${c.word?'Say a sentence with this word':'Say it out loud in English'}</p><h1 style="font-size:clamp(22px,6vw,30px)">${words(c.p)}</h1>`,`<button class="go big" type="button" id="rv">Show me</button>`,1);
  $('rv').onclick=async()=>{let ex='';if(c.word){const f=await find(c.p.toLowerCase()).catch(()=>null);ex=f?.[2]?.[0]?.join('|')||''}say(two(c.t)[0]);if(!R)return;sheet.innerHTML=`${line(c.t)}${ex?`<h2>For example</h2>${line(ex)}`:''}<div class="btns" style="margin-top:24px"><button class="alt" type="button" data-m="0">Not yet</button><button class="go" type="button" data-m="1">I knew it</button></div>`}},
 sh(){const[t,es]=two(q.t);show(`<p>Listen, then copy the voice</p><h1 style="font-size:clamp(22px,6.4vw,30px)">${words(t)}</h1>${tr(es)}${listenBtns(t,1)}`,`<h2>Your turn</h2><p>Say it at the same time as the voice. Copy the music, not only the words.</p>${tr('Dilo al mismo tiempo que la voz. Copia la melodía, no solo las palabras.')}<button class="go big" type="button" data-next data-ok="1">I said it</button>`,1);if(free)say(t)}};
 sheet.onclick=null;F[q.k]();$('back').hidden=false;bar();scrollTo(0,0)};
/* las palabras se encienden mientras suena la voz */
const sing=()=>{const w=[...($('ka')?.querySelectorAll('.w')||[])],L=w.map(x=>x.textContent.length+1),n=L.reduce((a,b)=>a+b,0);let c=0;kar=w.map((el,i)=>{const at=c/n*.94;c+=L[i];return{el,at}})};
const pick=(right,fill,snd)=>{const bs=[...sheet.querySelectorAll('.opt')];bs.forEach(b=>b.onclick=()=>{const ok=b.textContent==right;bs.forEach(x=>{x.disabled=true;if(x.textContent==right)x.classList.add('ok');else if(x==b)x.classList.add('x')});fill?.();if(snd)res(ok,...snd());else res(ok,right,'',1)})};
/* tarjetas de repaso: se guardan como "w1:3", "g5:4" o "x:palabra" */
const card=k=>{const[a,b]=k.split(/:(.*)/);if(a=='x')return saved.some(x=>x.w==b)?{p:b,t:b,word:1}:null;const d=D.decks.find(x=>x.id==a);if(d)return{p:d.c[b][1],t:d.c[b][2]};const g=D.grammar.find(x=>x.id==a);return g?.q[b]?{p:g.q[b][1],t:g.q[b][2]}:null};
const end=(h,p,again)=>{const nx=location.hash;show(`<h1>${h}</h1><p>${p}</p><div class="btns"><a class="go" href="#today">Back to today</a></div>`,`<h2>Now use it for real</h2><p>Say three sentences about your own day with what you just learned. Out loud, right now.</p>${tr('Di tres frases sobre tu propio día con lo que acabas de aprender. En voz alta, ahora mismo.')}${again?`<button class="alt big" type="button" data-go="${again}">Do it again</button>`:''}`);week(1);mood('happy',3500);$('back').hidden=true;scrollTo(0,0)};
const start=k=>{const g=D.grammar.find(x=>x.id==k),w=D.decks.find(x=>x.id==k),l=D.listen.find(x=>x.id==k),s=D.shadow.find(x=>x.id==k);
 if(g)run(g.q.map(q=>q[0]=='c'?{k:'c',p:q[1],o:q[2],t:q[3]}:q[0]=='s'?{k:'s',p:q[1],t:q[2]}:{k:'tiles',l:q[0]=='l',t:q[1]}),r=>{P.g[k]=Math.max(P.g[k]||0,r.first)||.1;P.g[k]=Math.round(P.g[k])||'0';learn(k+':4');did('g');end(r.first==5?'Five out of five':'Lesson finished',`${r.first} of 5 on the first try.${r.first<5?' The hard ones came back so you could fix them.':''}`,k)},'#'+k,k);
 if(w){const it=[];for(const h of[0,4]){const c=w.c.slice(h,h+4);c.forEach(c=>it.push({k:'card',c}));mix(c).forEach(c=>it.push({k:'quiz',p:c[1],t:c[2],o:[c,...mix(w.c.filter(x=>x!=c)).slice(0,2)].map(x=>two(x[2])[0])}))}
  run(it,()=>{P.w[k]=1;w.c.forEach((_,i)=>learn(k+':'+i));did('w');end('Eight new sentences','Tomorrow Dilo will ask you for them, so they stay with you.',k)},'#'+k,k)}
 if(l)run([...l.q.map(([p,o])=>({k:'q',p,o})),...l.l.map(([,t])=>({k:'sh',t}))],()=>{P.l[k]=1;did('l');end('You had the whole conversation','Play it again tomorrow without the text. It will feel slower.',k)},'#'+k,k);
 if(s)run([...s.l.map(t=>({k:'sd',t})),{k:'full',l:s.l}],()=>{P.s[k]=1;did('s');end('That was real speaking',`You said ${s.l.length} sentences in a row. Do the same one again tomorrow and go faster.`,k)},'#'+k,k)};
const review=()=>{const q=mix(due()).slice(0,15);if(!q.length){show(`<h1>Nothing to review yet</h1><p>Sentences come back after 1, 3, 7, 14 and 30 days.</p><div class="btns"><a class="go" href="#words">Learn new sentences</a></div>`,'<p class="note">Finish a lesson today and it will be here tomorrow.</p>');week();return}run(q.map(key=>({k:'rev',key})),r=>{did('r');end('Memory check finished',`You remembered ${r.first} of ${r.n}.`)},'#today')};

/* ---------- videos reales (YouTube) ---------- */
const CAT={Movies:'Movies',Series:'Series',Interviews:'Interviews',Talks:'Talks',Mine:'My videos'},SPD=['Slow','Normal speed','Fast'];
P.v??={};let mine=get('myv',[]),bad=get('nov',[]),web=null,vf='All',vq='',vn=12,yt=null,vt=0;
const RAW='https://raw.githubusercontent.com/royzeer/royzeer.github.io/main/dilo/videos.json';
const grab=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>{if(!Array.isArray(a))throw 0;return a.filter(v=>/^[\w-]{11}$/.test(v.id))});
const fresh=()=>web?Promise.resolve(web):grab(RAW).catch(()=>grab('videos.json')).then(a=>web=a,()=>[]);
/* mezcla que cambia cada día, para no ver siempre los mismos */
const seed=s=>{let n=7;for(const c of s+day())n=(n*31+c.charCodeAt())>>>0;return n};
const clean=t=>t.replace(/\s*[|-]\s*(Movieclips|HBO Max|HBO|Max|Netflix|Hulu|FX|TBS|TED|TED-Ed|SNL|MIRAMAX|Peacock)\s*$/i,'').replace(/\s*\(?\d+\/\d+\)?/,'').replace(/\s*(Movie CLIP|\(HD\)|\bHD$|\b4K\b)/gi,'').replace(/\s+/g,' ').trim();
const vids=()=>{const ok=v=>!bad.includes(v.id),W=(web||[]).filter(v=>ok(v)&&!mine.some(m=>m.id==v.id)),last=W.reduce((m,v)=>v.a>m?v.a:m,'');
 const A=D.clips.filter(ok).sort((x,y)=>seed(x.id)-seed(y.id)),B=W.map(v=>({...v,t:clean(v.t),isNew:v.a==last&&last>=day(-6)})).sort((x,y)=>y.isNew-x.isNew||seed(x.id)-seed(y.id)),M=[];for(let i=0;i<Math.max(A.length,B.length);i++)M.push(...A.slice(i,i+1),...B.slice(i,i+1));return[...mine.map(v=>({...v,c:'Mine'})),...M.filter(v=>!v.x),...M.filter(v=>v.x)]};
const vid=id=>vids().find(v=>v.id==id)||(web||[]).find(v=>v.id==id);
const mmss=n=>(n/60|0)+':'+String(Math.round(n%60)).padStart(2,'0');
const vsub=v=>P.v[v.id]?'Done':v.s?'Cut line by line, '+SPD[v.sp].toLowerCase():v.c=='Mine'?'Added by you':[v.isNew&&'New',v.f,v.d&&mmss(v.d)].filter(Boolean).join(', ');
const vlist=()=>{const q=norm(vq),L=vids().filter(v=>(vf=='All'||v.c==vf)&&(!q||q.split(' ').every(w=>norm(v.t+' '+(v.f||'')).includes(w)))),b=$('vl');if(!b)return;
 b.innerHTML=L.length?`<ul class="vids">${L.slice(0,vn).map(v=>`<li><a href="#v:${v.id}"><img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><strong>${esc(v.t)}</strong><small>${esc(vsub(v))}</small></a></li>`).join('')}</ul>${L.length>vn?'<button class="alt big" type="button" id="vm">Show more</button>':''}`:`<p class="note">${vf=='Mine'&&!q?'You have no videos here yet. Paste a YouTube link below.':'Nothing found. Try another word.'}</p>`;
 if($('vm'))$('vm').onclick=()=>{vn+=12;vlist()}};
const ytid=s=>(s.trim().match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})(?![\w-])/)||s.trim().match(/^([\w-]{11})$/)||[])[1];
lists.videos=()=>{show(`<h1>Speak with real people</h1><p>Scenes from movies, series and interviews. Copy the voice, the speed and the feeling.</p>${tr('Escenas de películas, series y entrevistas. Copia la voz, la velocidad y la emoción.')}<div class="btns"><button class="go" type="button" id="vr">Surprise me</button></div>`,
 `<form class="find" id="vs"><input id="vq" type="search" aria-label="Search the videos" placeholder="Search a movie or series" value="${esc(vq)}" autocomplete="off" enterkeyhint="search" maxlength="60"></form><div class="chips" id="vc">${['All',...Object.keys(CAT)].map(k=>`<button type="button" data-c="${k}" aria-pressed="${k==vf}">${k=='All'?'All':CAT[k]}</button>`).join('')}</div><div id="vl"></div>
 <h2>Add your own video</h2><p>Copy the link of any YouTube video in English and paste it here.</p>${tr('Copia el enlace de cualquier video de YouTube en inglés y pégalo aquí.')}<form class="find" id="va" style="margin-top:12px"><input id="vu" type="text" inputmode="url" aria-label="YouTube link" placeholder="YouTube link" autocapitalize="none" autocorrect="off" autocomplete="off"><button>Add</button></form><p id="ve" class="note" role="status"></p><p class="note">Dilo looks for new scenes on official YouTube channels every Monday and Thursday. You need internet to watch them.</p>`);week();vlist();
 fresh().then(()=>$('vl')&&vlist());
 $('vc').onclick=e=>{const b=e.target.closest('button');if(!b)return;vf=b.dataset.c;vn=12;$('vc').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));vlist()};
 $('vq').oninput=()=>{vq=$('vq').value;vn=12;vlist()};$('vs').onsubmit=e=>{e.preventDefault();$('vq').blur()};
 $('vr').onclick=()=>another();
 $('va').onsubmit=e=>{e.preventDefault();const i=ytid($('vu').value);if(!i){$('ve').textContent='That is not a YouTube video link. Copy it again from the Share button.';return}bad=bad.filter(x=>x!=i);put('nov',bad);if(!mine.some(m=>m.id==i)){mine.unshift({id:i,t:'My video'});put('myv',mine)}location.hash='#v:'+i}};
let auto=0;const another=()=>{auto=1;const L=vids().filter(v=>!v.x&&!P.v[v.id]&&'#v:'+v.id!=location.hash&&(vf=='All'||v.c==vf)),A=L.length?L:vids();location.hash='#v:'+A[Math.random()*A.length|0].id};
let api=null;const ytapi=()=>api??=new Promise((ok,no)=>{if(window.YT?.Player)return ok();const fail=()=>{api=null;no()};window.onYouTubeIframeAPIReady=ok;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=fail;document.head.append(s);setTimeout(()=>window.YT?.Player||fail(),12000)});
const vstop=()=>{clearInterval(vt);vt=0;try{yt?.destroy()}catch{}yt=null;document.body.classList.remove('video')};
const watch=async id=>{const lucky=auto;auto=0;const h=location.hash;if(!vid(id))await fresh();if(location.hash!=h)return;const v=vid(id)||{id,t:'Video',c:'Mine'};
 const cut=v.s?Array.from({length:v.s.length/2},(_,i)=>[v.s[i*2]/10,v.s[i*2+1]/10]):null;
 let i=0,seg=cut?[...cut[0]]:[0,6],len=6,mode='together',rate=1,all=0,ready=0,live=0,skip=0,gap=0,tries=0;
 show(`<div class="scr"><div id="yt"></div></div><h1 class="vt">${esc(v.t)}</h1>`,
 `<p id="vp" class="vp" role="status">Loading the video</p><div class="vb"><button class="alt" type="button" id="b0" aria-label="Previous line"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="go" type="button" id="b1" disabled>Play</button><button class="alt" type="button" id="b2" aria-label="Next line">${I.next}</button></div>
 <div class="tri" id="md" role="group" aria-label="How to practice">${[['listen','Just listen'],['together','Together'],['turn','My turn']].map(([k,n])=>`<button class="alt" type="button" data-k="${k}" aria-pressed="${k==mode}">${n}</button>`).join('')}</div><p id="mh" class="note"></p>
 <div class="tri" id="vz" role="group" aria-label="Speed">${[[.5,'Very slow'],[.75,'Slow'],[1,'Normal']].map(([k,n])=>`<button class="alt" type="button" data-k="${k}" aria-pressed="${k==1}">${n}</button>`).join('')}</div>
 <button class="alt big" type="button" id="va2">${cut?'Play the whole scene':'Play from here without stopping'}</button>
 ${cut?'':`<h2>How long is each piece?</h2><div class="tri" id="vl2" role="group" aria-label="Length">${[4,6,10].map(k=>`<button class="alt" type="button" data-k="${k}" aria-pressed="${k==6}">${k} seconds</button>`).join('')}</div>`}
 <h2>Does it cut a word?</h2><div class="cut"><span>Start</span><button class="alt" type="button" data-e="0" data-n="-.4">Earlier</button><button class="alt" type="button" data-e="0" data-n=".4">Later</button><span>End</span><button class="alt" type="button" data-e="1" data-n="-.4">Earlier</button><button class="alt" type="button" data-e="1" data-n=".4">Later</button></div>
 ${v.n?`<h2>What to copy</h2><p style="font-size:18px">${words(v.n)}</p>`:''}${v.y?`<h2>Make it yours</h2>${line(v.y)}`:''}
 <button class="go big" type="button" id="vd">I practiced this one</button>
 <p class="note" style="margin-top:22px">The text on the screen comes from YouTube. If you don't see it, tap the video and then CC. ${v.c=='Mine'?'<button class="lk" type="button" id="rm">Remove this video</button>':''}</p>`,1);
 document.body.classList.add('video');$('back').hidden=false;
 const MH={listen:'Hear one line and stop.',together:'The line repeats. Speak at the same time as the voice.',turn:'The line plays, then it waits for you to say it alone.'};
 const st=t=>{const p=$('vp');if(p&&p.textContent!=t)p.textContent=t};
 const paint=()=>{if(!$('b1'))return;$('mh').textContent=MH[mode];const n=cut?.length,k=cut?Math.round(i/(n-1||1)*9):-1;teeth(Array.from({length:10},(_,x)=>({c:cut&&x<=k&&i?'on':''})),k);$('b1').textContent=live?'Pause':'Play';$('b0').disabled=cut?!i:seg[0]<=0;$('b2').disabled=!!cut&&i==n-1;if(ready)st(gap?'Your turn. Say it now':all?'The whole scene. Keep up with them':cut?`Line ${i+1} of ${n}`:`From ${mmss(seg[0])} to ${mmss(seg[1])}`)};
 const stop=()=>{live=0;all=0;gap=0;try{yt?.pauseVideo()}catch{}paint()};
 const from=(t)=>{if(!ready)return;hush();live=1;gap=0;skip=performance.now()+700;tries=performance.now();yt.setPlaybackRate(rate);yt.seekTo(Math.max(0,t),true);yt.playVideo();paint()};
 const go=()=>{all=0;from(seg[0])};
 const move=n=>{all=0;if(cut){i=Math.max(0,Math.min(cut.length-1,i+n));seg=[...cut[i]]}else{const a=n>0?seg[1]:Math.max(0,seg[0]-len),e=yt?.getDuration?.()||1e9;if(a>=e-1)return stop();seg=[a,a+len]}go()};
 paint();st('Loading the video');
 $('b1').onclick=()=>live?stop():go();$('b0').onclick=()=>move(-1);$('b2').onclick=()=>move(1);
 const press=(b,f)=>b&&(b.onclick=e=>{const t=e.target.closest('button');if(!t)return;b.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==t));f(t.dataset.k)});
 press($('md'),k=>{mode=k;if(live)go();else paint()});press($('vz'),k=>{rate=+k;if(ready)yt.setPlaybackRate(rate)});press($('vl2'),k=>{len=+k;seg[1]=seg[0]+len;if(live)go();else paint()});
 $('va2').onclick=()=>{if(!ready)return;all=1;from(seg[0])};
 sheet.querySelector('.cut').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.e,x=seg[k]+ +b.dataset.n;if(k?x-seg[0]<.8:x<0||seg[1]-x<.8)return;seg[k]=x;if(cut)cut[i]=[...seg];go()};
 $('vd').onclick=()=>{stop();P.v[id]=1;did('s');vstop();show('<h1>Nice work</h1><p>Do the same scene again tomorrow. It gets easier every time.</p>','<button class="go big" type="button" id="vo">Another scene</button><p style="margin-top:14px"><a class="lk" href="#videos">All the videos</a></p>');week(1);$('back').hidden=false;mood('happy',2500);$('vo').onclick=another};
 if($('rm'))$('rm').onclick=()=>{mine=mine.filter(m=>m.id!=id);put('myv',mine);location.hash='#videos'};
 const broke=(t,hide)=>{stop();ready=0;if(hide&&!bad.includes(id)){bad.push(id);put('nov',bad)}if(!$('vp'))return;if(hide&&lucky)return another();$('vp').innerHTML=`${esc(t)} <a class="lk" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Open it on YouTube</a> or <button class="lk" type="button" id="vo">try another scene</button>`;$('b1').disabled=true;$('vo').onclick=another};
 try{await ytapi()}catch{if(location.hash==h&&$('vp'))broke('The video could not load. Check your internet.');return}
 if(location.hash!=h||!$('yt'))return;
 yt=new YT.Player('yt',{videoId:id,width:'100%',height:'100%',playerVars:{playsinline:1,rel:0,cc_load_policy:1,cc_lang_pref:'en',hl:'en',start:Math.floor(seg[0]),origin:location.origin},events:{
  onReady(){if(location.hash!=h||!$('b1'))return;ready=1;$('b1').disabled=false;const t=yt.getVideoData?.().title;if(v.c=='Mine'&&t){const m=mine.find(m=>m.id==id);if(m&&m.t!=t){m.t=t;put('myv',mine)}face.querySelector('.vt').textContent=t}paint()},
  onError(e){[100,101,150].includes(e.data)?broke('This video can\u2019t be played here or in your country.',v.c!='Mine'):broke('The video could not play.')},
  onStateChange(e){if(!$('b1')||!ready)return;if(e.data==1&&!live){/* tocó el video directamente */live=1;all=1;skip=performance.now()+300;paint()}else if(e.data==2&&live&&!gap&&performance.now()>skip){live=0;all=0;paint()}else if(e.data==0){live=0;all=0;paint()}}}});
 vt=setInterval(()=>{if(!$('b1')){return vstop()}if(!live||!ready)return;const now=performance.now();
  if(gap){if(now>=gap)go();return}
  if(yt.getPlayerState()!=1){if(yt.getPlayerState()!=3&&now-tries>2500)st('Tap the video once to start it');return}
  if(now<skip)return;const t=yt.getCurrentTime();
  if(all){if(cut){if(t>=cut[cut.length-1][1])return stop();const k=cut.findIndex(c=>t<c[1]);if(k>=0&&k!=i){i=k;seg=[...cut[i]];paint()}}else if(t>=seg[1]){seg=[t,t+len];paint()}return}
  if(t>=seg[1]){if(mode=='listen')stop();else if(mode=='turn'){gap=now+Math.max(1800,(seg[1]-seg[0])*1300/rate);yt.pauseVideo();paint()}else go()}},60)};

/* ---------- tu propia frase: la escribes, Dilo la dice y tú la repites ---------- */
let mys=get('mys',[]);
lists.say=()=>{let t='',live=0,n=0,mode='turn',rate=0;const N=10;
 const MH={turn:'Dilo says it, then waits for you to say it alone.',together:'It repeats without waiting. Speak at the same time as the voice.',listen:'Hear it once and stop.'};
 show(`<div id="sf"><h1>Write it, hear it, say it</h1><p>Any sentence you want. Dilo says it and you repeat it.</p>${tr('La frase que tú quieras. Dilo la dice y tú la repites.')}</div><h1 id="ka" style="font-size:clamp(22px,6.4vw,31px)" hidden></h1><p id="sp" role="status" hidden></p>`,
 `<form class="find" id="sy"><input id="si" type="text" lang="en" aria-label="Your sentence in English" placeholder="Write a sentence in English" autocomplete="off" enterkeyhint="go" maxlength="220"><button>Say it</button></form>
 <div id="sc" hidden><button class="go big" type="button" id="sb" style="margin:8px 0 18px">Play</button>
 <div class="tri" id="sm" role="group" aria-label="How to practice">${[['listen','Just listen'],['together','Together'],['turn','My turn']].map(([k,x])=>`<button class="alt" type="button" data-k="${k}" aria-pressed="${k==mode}">${x}</button>`).join('')}</div><p id="mh" class="note"></p>
 <div class="tri" id="sz" role="group" aria-label="Speed">${[[.5,'Very slow'],[.72,'Slow'],[0,'Normal']].map(([k,x])=>`<button class="alt" type="button" data-k="${k}" aria-pressed="${!k}">${x}</button>`).join('')}</div></div>
 <div id="sl"></div>`);week();
 const st=x=>{const p=$('sp');if(p&&p.textContent!=x)p.textContent=x};
 const paint=()=>{if(!$('sb'))return;$('sb').textContent=live?'Stop':n>=N?'Ten more times':'Play';$('mh').textContent=MH[mode];if(t)teeth(Array.from({length:N},(_,i)=>({c:i<n?'on':''})),n<N?n:-1)};
 const list=()=>{$('sl').innerHTML=`<h2>Your sentences</h2>${mys.length?`<ul class="rows">${mys.map((x,i)=>`<li class="r"><span class="g"><button class="lk" type="button" data-i="${i}" style="text-align:start">${esc(x)}</button></span><button class="pl" type="button" data-del="${i}" aria-label="Delete">${I.no.replace('<svg','<svg style="fill:none;stroke:currentColor"')}</button></li>`).join('')}</ul>`:'<p class="note">The sentences you write stay here, on this phone.</p>'}`};
 const go=async()=>{if(!t)return;if(n>=N)n=0;const me=live={};sheet.querySelector('.toast')?.remove();paint();
  while(live===me){const ka=$('ka');ka.querySelectorAll('.sung').forEach(x=>x.classList.remove('sung'));st('Listen');const t0=performance.now(),p=say(t,rate);sing();
   if(!await p||live!==me||mute)break;const ms=performance.now()-t0;
   if(mode=='listen')break;
   if(mode=='turn'){st('Your turn. Say it now');if(!await wait(Math.max(2000,ms*1.3+700),id)||live!==me)break}else if(!await wait(450,id)||live!==me)break;
   n++;if(n==1)did('s');if(n>=N){mood('happy',3000);break}paint()}
  if(live===me||!live){live=0;if($('sp')){st(n>=N?'Ten times. Now say it from memory':'');paint()}}};
 const stop=()=>{live=0;hush();st('');paint()};
 const use=x=>{t=x;n=0;live=0;mys=[t,...mys.filter(y=>y!=t)].slice(0,40);put('mys',mys);$('sf').hidden=true;$('sc').hidden=false;const k=$('ka');k.hidden=$('sp').hidden=false;k.innerHTML=words(t);list();scrollTo({top:0,behavior:still.matches?'auto':'smooth'});go()};
 $('sy').onsubmit=e=>{e.preventDefault();const x=$('si').value.replace(/[’`]/g,"'").replace(/\s+/g,' ').trim();if(!x)return $('si').focus();$('si').value='';$('si').blur();use(x)};
 $('sb').onclick=()=>live?stop():go();
 const press=(b,f)=>b.onclick=e=>{const q=e.target.closest('button');if(!q)return;b.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==q));f(q.dataset.k);if(live)go();else paint()};
 press($('sm'),k=>mode=k);press($('sz'),k=>rate=+k);
 $('sl').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.del){mys.splice(+b.dataset.del,1);put('mys',mys);list()}else use(mys[+b.dataset.i])};
 list();box('a/index');box('h/index')};

/* ---------- diccionario ---------- */
const load=f=>box('d/'+f);
const norm=s=>s.toLowerCase().replace(/[’`]/g,"'").replace(/[¡!¿?.,;:"]/g,'').replace(/\s+/g,' ').trim();
const bare=s=>s.normalize('NFD').replace(/[\u0301\u0308]/g,'').normalize('NFC');
const find=async w=>{if(!/^[a-z]/.test(w))return null;const d=await load(w[0]);if(has(d,w))return d[w];if(w.includes(' '))return null;const F=await load('forms');if(!has(F,w))return null;const[l,p]=F[w],b=(await load(l[0]))[l];return b&&[p,b[1],b[2],l]};
const word=async raw=>{let w=norm(raw);const e=await find(w);hush();const b=$('wb'),wd=$('wd'),disp=w=='i'?'I':raw,sv=()=>saved.some(x=>x.w==w);
 b.innerHTML=`<div class="hd"><div><h2 id="wh">${esc(disp)}</h2><p class="ipa">${esc(e?.[0]||'')}</p></div><button class="alt pl" type="button" data-x aria-label="Close">${I.no.replace('<svg','<svg style="fill:none;stroke:currentColor"')}</button></div><div class="btns"><button class="go" type="button" data-say="${esc(disp)}">Listen</button><button class="alt" type="button" data-say="${esc(disp)}" data-slow="1">Slow</button><button class="alt" type="button" id="sv">${sv()?'Saved':'Save'}</button></div>${e?`${e[3]&&e[3]!=w?`<p>A form of <button class="lk" type="button" data-w="${esc(e[3])}">${esc(e[3])}</button></p>`:''}${tr(e[1].slice(0,5).map(x=>x[1]).join('; '))}${e[2].length?`<h2 style="font-size:20px;margin-top:22px">See it in use</h2>${e[2].slice(0,4).map(x=>line(x[0]+'|'+(x[1]||''))).join('')}`:''}`:'<p class="note">This one is not in the dictionary, but you can hear it.</p>'}`;
 $('sv').onclick=()=>{if(sv()){saved=saved.filter(x=>x.w!=w);delete P.cards['x:'+w]}else{saved.unshift({w,m:e?.[1][0]?.[1]||''});learn('x:'+w)}put('saved',saved);save();$('sv').textContent=sv()?'Saved':'Save'};
 if(!wd.open)wd.showModal();wd.scrollTop=0;say(disp,0,b.querySelector('[data-say]'))};
const lookup=async raw=>{const w=norm(raw);if(!w)return;let e=await find(w);if(!e||/[áéíóúñü]/.test(w)){const E=await load('es'),k=bare(w),h=[k,k.replace(/s$/,''),k.replace(/es$/,'')].map(x=>has(E,x)?E[x]:0).find(Boolean);if(h){$('fm').textContent='In English, tap one:';$('sug').innerHTML=h.slice(0,8).map(x=>`<button type="button" data-w="${esc(x)}">${esc(x)}</button>`).join('');return}}
 if(!e&&!w.includes(' ')){$('fm').textContent='Dilo doesn\u2019t know that word. Check the spelling and try again.';return}$('fm').textContent='';word(w)};
$('wd').addEventListener('close',()=>{hush();if(location.hash=='#words')lists.words()});

/* ---------- navegación y eventos ---------- */
const route=()=>{R=null;sheet.onclick=null;if(yt)vstop();if($('wd').open)$('wd').close();const h=location.hash.slice(1)||'today',u=all.find(x=>x.id==h),V=h.match(/^v:([\w-]{11})$/),tab=u?TAB[h[0]]:V||h=='videos'||h=='say'?'shadow':h=='review'?'today':lists[h]?h:'today';
 if(u)({g:unit,w:deck,l:conv,s:echo})[h[0]](u);else if(V)watch(V[1]);else if(h=='review')review();else(lists[h]||home)();
 $('back').hidden=!u&&!V&&h!='videos'&&h!='say'&&h!='review';document.querySelectorAll('#nav a').forEach(a=>a.hash=='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};
addEventListener('hashchange',route);
$('back').onclick=()=>{if(location.hash.startsWith('#v:'))location.hash='#videos';else if(location.hash=='#videos'||location.hash=='#say')location.hash='#shadow';else if(R){const b=R.back;R=null;if(location.hash==b)route();else location.hash=b}else location.hash=TAB[location.hash.length>2&&/\d/.test(location.hash)?location.hash[1]:'']||'today'};
document.addEventListener('click',e=>{const t=e.target.closest('button,[data-w]');
 const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.3;if(e.clientX)look(Math.round(x*26),Math.round(Math.max(-10,Math.min(14,y*30))));
 if(!t)return e.target==$('wd')?$('wd').close():0;const d=t.dataset;
 if('x'in d)$('wd').close();else if('tr'in d){const s=t.nextElementSibling;s.hidden=!s.hidden;t.setAttribute('aria-expanded',!s.hidden);t.textContent=s.hidden?'Translate':'Hide Spanish'}
 else if(d.say)say(d.say,!!d.slow,t);else if(d.w)word(d.w);
 else if('lvl'in d){P.lvl=d.lvl===''?null:+d.lvl;P.start??=0;save();route()}
 else if(d.go){if(!free){free=1;au.src=SIL;au.play().catch(()=>free=0)}const h='#'+d.go;if(location.hash!=h){location.hash=h;setTimeout(()=>start(d.go),60)}else start(d.go)}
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
