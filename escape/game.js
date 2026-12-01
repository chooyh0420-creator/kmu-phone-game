/* 찢어진 포스터 — 캠퍼스 방탈출 (PC·가로 화면용) */
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const SAVE='kmu_escape_v2';
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};

/* ---------- 화면 맞추기 (1600×900 무대) ---------- */
const stage=$('#stage');let SC=1;
function fit(){const w=innerWidth,h=innerHeight;SC=Math.min(w/1600,h/900);stage.style.transform=`translate(-50%,-50%) scale(${SC})`;
 $('#rot').classList.toggle('on',h>w*1.05&&!window._rotOk)}
addEventListener('resize',fit);fit();
$('#rotGo').onclick=()=>{window._rotOk=1;fit()};

/* ---------- 소리 ---------- */
let AC=null,MUTE=store.get('kmu_escape_mute')||false,AMB=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC}
function tone(f,d,t='sine',v=.12,dl=0){const a=ac();if(!a||MUTE)return;const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+dl;o.type=t;o.frequency.setValueAtTime(f,s);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(a.destination);o.start(s);o.stop(s+d+.05)}
function noise(d,v=.08,fq=1800){const a=ac();if(!a||MUTE)return;const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type='bandpass';f.frequency.value=fq;g.gain.value=v;s.buffer=b;s.connect(f).connect(g).connect(a.destination);s.start()}
const SFX={click:()=>tone(900,.05,'square',.04),tick:()=>{noise(.03,.12,3200)},paper:()=>noise(.25,.1,2400),
 wrong:()=>{tone(180,.18,'sawtooth',.08);tone(140,.25,'sawtooth',.07,.12)},open:()=>{noise(.08,.2,900);tone(520,.12,'triangle',.1,.08);tone(780,.2,'triangle',.1,.18)},
 piece:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.5,'triangle',.11,i*.09)),step:()=>noise(.12,.06,600),win:()=>[392,523,659,784,1047,1319].forEach((f,i)=>tone(f,.9,'triangle',.1,i*.12))};
function ambient(on){const a=ac();if(!a)return;if(AMB){try{AMB.g.gain.linearRampToValueAtTime(0,a.currentTime+.6);const s=AMB;setTimeout(()=>{try{s.src.stop();s.o.stop()}catch(e){}},700)}catch(e){}AMB=null}
 if(!on||MUTE)return;const len=a.sampleRate*4,b=a.createBuffer(1,len,a.sampleRate),c=b.getChannelData(0);let l=0;for(let i=0;i<len;i++){l=(l+.02*(Math.random()*2-1))/1.02;c[i]=l*3}
 const src=a.createBufferSource();src.buffer=b;src.loop=true;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=700;const o=a.createOscillator();o.frequency.value=55;const og=a.createGain();og.gain.value=.012;const g=a.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.35,a.currentTime+1.5);
 src.connect(f).connect(g);o.connect(og).connect(g);g.connect(a.destination);src.start();o.start();AMB={src,o,g}}

/* ---------- 포스터 직소 ---------- */
const PZ={W:900,H:1297,img:'../img/c5_poster.jpg'};
const EH=[[1,-1],[-1,1],[1,-1]],EV=[1,-1,-1,1];
function jE(x0,y0,x1,y1,s){if(!s)return `L${x1.toFixed(1)},${y1.toFixed(1)}`;const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,nx=uy*s,ny=-ux*s,M=324;
 const P=(d,h)=>`${(x0+ux*(L/2+d*M)+nx*h*M).toFixed(1)},${(y0+uy*(L/2+d*M)+ny*h*M).toFixed(1)}`;
 return `L${P(-.16,0)}C${P(-.10,0)} ${P(-.08,.06)} ${P(-.12,.11)}C${P(-.18,.20)} ${P(-.08,.25)} ${P(0,.25)}C${P(.08,.25)} ${P(.18,.20)} ${P(.12,.11)}C${P(.08,.06)} ${P(.10,0)} ${P(.16,0)}L${x1.toFixed(1)},${y1.toFixed(1)}`}
function jP(i){const r=i>>1,c=i&1,w=PZ.W/2,h=PZ.H/4,x=c*w,y=r*h;const t=r?-EH[r-1][c]:0,rt=c?0:EV[r],b=r<3?EH[r][c]:0,lf=c?-EV[r]:0;
 return `M${x},${y}`+jE(x,y,x+w,y,t)+jE(x+w,y,x+w,y+h,rt)+jE(x+w,y+h,x,y+h,b)+jE(x,y+h,x,y,lf)+'Z'}
const WDEF=k=>`<linearGradient id="${k}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f3f1ec"/><stop offset="1" stop-color="#dedad1"/></linearGradient>`;
/* 조각: 모으는 동안은 하얀 빈 조각, 8개를 다 모으면(reveal) 포스터 그림 */
function boardSVG(have,k,o={}){const ids=[0,1,2,3,4,5,6,7],rv=!!o.reveal;
 return `<svg class="bd" viewBox="-12 -12 924 1321">${o.bg===false?'':'<rect x="-12" y="-12" width="924" height="1321" rx="14" fill="rgba(0,0,0,.25)"/>'}<defs>${WDEF(k)}${rv?ids.map(i=>`<clipPath id="${k}${i}"><path d="${jP(i)}"/></clipPath>`).join(''):''}</defs>
 ${ids.map(i=>have.includes(i)?(rv?`<g><image href="${PZ.img}" width="900" height="1297" clip-path="url(#${k}${i})"/><path d="${jP(i)}" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="3"/></g>`
   :`<g class="wp"><path d="${jP(i)}" fill="url(#${k}w)" stroke="rgba(60,50,30,.28)" stroke-width="3"/><text x="${(i&1)*450+225}" y="${(i>>1)*324+200}" text-anchor="middle" font-size="110" font-weight="800" fill="rgba(120,110,90,.16)">?</text></g>`)
  :`<path d="${jP(i)}" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.3)" stroke-width="3" stroke-dasharray="14 10"/><text x="${(i&1)*450+225}" y="${(i>>1)*324+185}" text-anchor="middle" font-size="70" font-weight="800" fill="rgba(255,255,255,.22)">${i+1}</text>`).join('')}</svg>`}
function pieceSVG(i,k,rv=false){const r=i>>1,c=i&1;return `<svg class="pc" viewBox="${c*450-90} ${r*324.25-90} 630 504.25"><defs>${WDEF(k)}<clipPath id="${k}"><path d="${jP(i)}"/></clipPath></defs>${rv?`<image href="${PZ.img}" width="900" height="1297" clip-path="url(#${k})"/><path d="${jP(i)}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="4"/>`
 :`<path d="${jP(i)}" fill="url(#${k}w)" stroke="rgba(60,50,30,.3)" stroke-width="4"/><text x="${c*450+225}" y="${r*324.25+205}" text-anchor="middle" font-size="120" font-weight="800" fill="rgba(120,110,90,.18)">?</text>`}</svg>`}

/* ---------- 단서 화면들 ---------- */
const note=(h,cls='')=>`<div class="paper ${cls}">${h}</div>`;
const photo=(src,t)=>`<div class="zph"><img src="${src}" alt=""><p>${t}</p></div>`;
function sudoku(){const g=[[0,3,0,4],[2,0,0,0],[0,0,0,0],[0,2,3,0]];return `<div class="chalk"><div class="sd">${g.map((r,ri)=>r.map((v,ci)=>`<i class="${ri===ci?'d':''} ${ci===1?'br':''} ${ri===1?'bb':''}">${v||''}</i>`).join('')).join('')}</div><p>칠판 한가운데 분필로 그려진 숫자 퍼즐</p></div>`}
function staff(ys,title,labels,extra='',acc=null,cap=null){const w=Math.max(300,ys.length*52+50);return `<div class="paper staff"><b>${title}</b><svg viewBox="0 0 ${w} 150" width="100%">${[60,70,80,90,100].map(y=>`<path d="M16 ${y}H${w-16}" stroke="#222" stroke-width="1.4"/>`).join('')}<path d="M16 60V100M${w-16} 60V100" stroke="#222" stroke-width="2"/>${ys.map((y,i)=>{const x=56+i*52;return `${y>=110?`<path d="M${x-13} 110h26" stroke="#222" stroke-width="1.4"/>`:''}<ellipse cx="${x}" cy="${y}" rx="7.5" ry="5.5" transform="rotate(-20 ${x} ${y})" fill="#111"/><path d="M${x+6.5} ${y-1}V${y-34}" stroke="#111" stroke-width="1.7"/>${acc&&acc[i]?`<path d="M${x-5} 22L${x+11} 28L${x-5} 34" fill="none" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/>`:''}${labels?`<text x="${x}" y="140" text-anchor="middle" font-size="15" font-weight="700" fill="#7c2d12">${labels[i]}</text>`:''}`}).join('')}</svg>${labels?'<small>도는 아래 덧줄 위, 미는 첫째 줄 위 · 시 다음은 다시 도</small>':`<small>${cap||'음표 네 개가 그려진 짧은 악보'}</small>`}${extra}</div>`}
function pianoKeys(){const nm=['도','레','미','파','솔','라','시'],st=[3,'?',1,'?',9,'?',6];return `<div class="pn"><div class="keys">${nm.map((n,i)=>`<div class="wk"><span${st[i]==='?'?' class="off"':''}>${st[i]}</span><small>${n}</small></div>`).join('')}${[0,1,3,4,5].map(k=>`<div class="bk" style="left:${(k+1)*14.2857-4.2}%"></div>`).join('')}</div><p>흰 건반마다 숫자 스티커가 붙어 있는데, <b>세 개</b>가 떨어져 나갔다.</p><div class="pmemo">📝 보면대 옆 조율 메모<br>· 일곱 건반의 스티커 숫자를 모두 더하면 <b>33</b><br>· <b>레</b>는 <b>라</b>의 4배<br>· <b>파</b>는 <b>라</b>의 2배</div></div>`}
function mirrorClock(){const a=d=>d*Math.PI/180;return `<div class="mr"><svg viewBox="-60 -60 120 120" width="230"><g transform="scale(-1 1)"><circle r="54" fill="#f8fafc" stroke="#475569" stroke-width="5"/>${[...Array(12)].map((_,k)=>`<text x="${(Math.sin(a(k*30))*40).toFixed(1)}" y="${(-Math.cos(a(k*30))*40+5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">${k||12}</text>`).join('')}<path d="M0 0L${(Math.sin(a(215))*26).toFixed(1)} ${(-Math.cos(a(215))*26).toFixed(1)}" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M0 0L${(Math.sin(a(60))*38).toFixed(1)} ${(-Math.cos(a(60))*38).toFixed(1)}" stroke="#111" stroke-width="3" stroke-linecap="round"/><circle r="3.5" fill="#111"/></g></svg><p>거울 속 벽시계. 실제 시계는 등 뒤 벽에 있어 보이지 않는다.</p></div>`}
function keyboard(){const R=['Q ㅂ','W ㅈ','E ㄷ','R ㄱ','T ㅅ','Y ㅛ','U ㅕ','I ㅑ','O ㅐ','P ㅔ','|','A ㅁ','S ㄴ','D ㅇ','F ㄹ','G ㅎ','H ㅗ','J ㅓ','K ㅏ','L ㅣ','|','Z ㅋ','X ㅌ','C ㅊ','V ㅍ','B ㅠ','N ㅜ','M ㅡ'];let rows=[[]];R.forEach(k=>k==='|'?rows.push([]):rows[rows.length-1].push(k.split(' ')));
 return `<div class="kb">${rows.map((r,i)=>`<div class="kr" style="padding-left:${i*18}px">${r.map(k=>`<span><b>${k[0]}</b><small>${k[1]}</small></span>`).join('')}</div>`).join('')}<p>두벌식 키보드. 한/영 키에 「고장」 스티커가 붙어 있다.</p></div>`}
const tbl=rows=>`<table class="tb">${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

/* ---------- 장소 8곳 ---------- */
const ROOMS=[
{id:'gate',name:'정문 안내소',bld:'정문',photo:'kmu_gate',img:'img/gate.jpg',desc:'불이 켜진 채 아무도 없는 정문 안내소. 책상 위에 쪽지가 남아 있다.',
 hs:{win:[21,1,77,55],cctv:[84,5,99,31],note:[31,61,41.5,69],mug:[48.5,56,55.5,66],box:[82,73,97,98]},
 objs:{
  note:{t:'책상 위 쪽지',ic:'📝',z:()=>note(`<b>분실물 상자 비밀번호</b><br><small>세 자리 · 숫자는 모두 다름</small>${tbl([['8 1 7','하나는 숫자도 자리도 맞다'],['8 2 9','하나는 숫자도 자리도 맞다'],['5 6 8','하나는 맞지만 자리가 틀리다'],['0 7 3','하나는 맞지만 자리가 틀리다'],['3 1 4','맞는 숫자가 하나도 없다']])}<div class="sig">— K</div>`,'mm')},
  cctv:{t:'CCTV 모니터',ic:'📺',z:()=>`<div class="scr"><div class="cam">● REC · CAM 02 · 2026-11-27 21:04</div><p>후드티를 입은 사람이 <b>찢어진 포스터</b>를 둘둘 말아 들고 정문 쪽으로 지나간다.<br>얼굴은 보이지 않는다.</p><p class="k">화면 구석에 매직으로 적힌 글자 — <b>「K」</b></p></div>`},
  win:{t:'창밖 — 정문',ic:'🪟',z:()=>photo('../img/kmu_gate.jpg','빗속의 정문. 하얀 기둥 사이로 밤 9시쯤 누군가 종이 뭉치를 들고 캠퍼스 안쪽으로 뛰어갔다고 한다.')},
  mug:{t:'식은 커피',ic:'☕',z:()=>note('아직 반쯤 남은 커피. 컵 아래 깔린 영수증 뒷면에 낙서가 있다.<br><br><span class="hand">「 마감은 지키라고 있는 것 」</span>')},
  box:{t:'분실물 상자',lock:1}},
 lock:{type:'num',n:3,ans:'627',title:'분실물 상자',sub:'세 자리 숫자 자물쇠'},
 hints:['「3 1 4」에는 맞는 숫자가 없어요. 3·1·4를 먼저 지우고 시작하세요.','「0 7 3」에서 3은 없으니 0과 7 중 하나만 맞아요. 「8 1 7」과 함께 보면 7이 <b>마지막 자리</b>일 가능성이 커요.','정답은 <b>6 2 7</b> 이에요.'],
 tip:'국가장학금은 <b>반드시 학생 본인이 직접</b> 신청해야 해. 부모님이 대신 해줄 수 없어!'},
{id:'meet',name:'행소관 3층 회의실',bld:'행소관',photo:'kmu_mainhall',img:'img/meet.jpg',desc:'회의가 끝난 회의실. 화이트보드에 조건이 빼곡하다.',
 hs:{board:[0,5,21,57],win:[34,12,67,52],frame:[83,10,98,48],log:[35,70,63,83],safe:[86,60,99,85]},
 objs:{
  board:{t:'화이트보드',ic:'📋',z:()=>`<div class="wb"><b>포스터 조각을 숨긴 사람은 이 다섯 명 중 <u>정확히 두 명</u>이다.</b><ol><li>민준이 숨겼다면, 서연도 숨겼다.</li><li>지호와 하린 중 적어도 한 명은 숨기지 않았다.</li><li>서연과 도윤 중 정확히 한 명만 숨겼다.</li><li>하린이 숨기지 않았다면, 도윤도 숨기지 않았다.</li><li>지호가 숨겼다면, 민준도 숨겼다.</li><li>하린이 숨겼다면, 민준도 숨겼다.</li></ol></div>`},
  log:{t:'출입 기록부',ic:'📖',z:()=>note(`<b>회의실 출입 기록 · 11/27(금)</b>${tbl([['21:12','민준 (경영 3)'],['21:15','서연 (국문 2)'],['21:20','지호 (컴공 4)'],['21:31','하린 (시디 1)'],['21:40','도윤 (기계 2)']])}<small>※ 다섯 명 모두 21:50에 함께 나감</small>`,'lg')},
  frame:{t:'벽의 액자',ic:'🖼️',z:()=>photo('../img/kmu_mainhall.jpg','행소관 사진이 담긴 액자. 뒷면에 쪽지가 붙어 있다.<br><span class="hand">「두 사람을 정확히 지목하면 금고가 열린다. — K」</span>')},
  win:{t:'창밖 — 행소관',ic:'🌙',z:()=>note('달빛 아래 행소관 종탑이 보인다.<br>창틀에 연필로 작게 적힌 글씨: <span class="hand">「⑥번 조건부터 보면 쉬워」</span>')},
  safe:{t:'회의실 금고',lock:1}},
 lock:{type:'pick',need:2,opts:['민준','서연','지호','하린','도윤'],ans:['민준','서연'],title:'회의실 금고',sub:'조각을 숨긴 두 사람을 지목하세요'},
 hints:['조건 ⑥부터 보세요. 하린이 숨겼다면 민준도 숨겼으니 이미 두 명이에요.','하린이 범인이면 하린+민준인데, ①에 따라 서연까지 세 명이 되어 모순! 하린은 범인이 아니에요. 그러면 ④에 따라…','정답은 <b>민준과 서연</b>이에요.'],
 tip:'신청하려면 <b>전자서명수단</b>(공동인증서·금융인증서·간편인증) 하나는 미리 준비해 둬.'},
{id:'lib',name:'동산도서관 열람실',bld:'동산도서관',photo:'kmu_library',img:'img/lib.jpg',desc:'밤 10시의 열람실. 누군가 급하게 메모를 남기고 갔다.',
 hs:{memo:[47.5,62,56.5,69.5],desk:[13,60,25,68],win:[28,7,72,47],drawer:[89,72,98,86]},
 objs:{
  memo:{t:'열람석 위 메모',ic:'📝',z:()=>note(`<b>조각을 가져간 사람은 이 넷 중 한 명.<br>넷 중 <u>단 한 명만</u> 진실을 말했다.</b>${tbl([['가윤','“나는 안 가져갔어.”'],['나래','“다온이 가져갔어.”'],['다온','“라희가 가져갔어.”'],['라희','“다온은 거짓말을 하고 있어.”']])}`,'st')},
  desk:{t:'사서 데스크 배정표',ic:'📋',z:()=>note(`<b>오늘의 열람석 배정표</b>${tbl([['가윤','112번'],['나래','205번'],['다온','318번'],['라희','421번']])}<small>※ 마감 30분 전 반납 필수</small>`,'lg')},
  win:{t:'창밖 — 동산도서관 앞',ic:'🌲',z:()=>photo('../img/kmu_library.jpg','창밖으로 동산도서관 앞 둥근 소나무와 벽돌 광장이 보인다. 서가 아래 서랍에는 <b>세 자리 자물쇠</b>가 걸려 있다.')},
  drawer:{t:'서가 아래 서랍',lock:1}},
 lock:{type:'num',n:3,ans:'112',title:'서가 아래 서랍',sub:'가져간 사람의 열람석 번호'},
 hints:['라희의 말은 「다온의 말이 거짓」이라는 뜻이에요. 그러니 다온과 라희 중 <b>정확히 한 명</b>은 진실이에요.','진실을 말한 사람은 다온·라희 중 한 명뿐이니 가윤과 나래는 둘 다 거짓말쟁이예요. 가윤의 말이 거짓이라면…?','범인은 가윤, 정답은 <b>1 1 2</b> 예요.'],
 tip:'재학생은 <b>1차 신청이 원칙</b>이야. 2차 신청으로 받을 수 있는 건 재학 중 딱 2번뿐!'},
{id:'class',name:'공과대학 강의실',bld:'공과대학',photo:'kmu_engcollege',img:'img/class.jpg',desc:'공과대학 강의실. 창밖으로 공대 건물이 보인다. 칠판에 숫자 퍼즐이 그려져 있다.',
 hs:{chalk:[24,13,76,39.5],podium:[43,40,57,49],laptop:[18,40,25.5,48.5],kit:[62.5,49,75.5,59.5],win:[84,5,100,47]},
 objs:{
  chalk:{t:'칠판',ic:'🟩',z:sudoku},
  podium:{t:'교탁 위 쪽지',ic:'📝',z:()=>note(`<b>칠판 퍼즐 규칙</b><ol><li>가로줄, 세로줄, 굵은 선 2×2 칸마다 1~4가 <u>한 번씩</u>만 들어간다.</li><li><b>회색 칸</b>의 숫자를 왼쪽 위부터 오른쪽 아래로 읽으면 비밀번호.</li></ol><div class="sig">— K</div>`)},
  win:{t:'창밖 — 공과대학',ic:'🏛️',z:()=>photo('../img/kmu_engcollege.jpg','창밖으로 산자락 아래 공과대학 건물이 보인다. 불 꺼진 강의실 창문들 사이로 이 방만 칠판이 밝다.')},
  laptop:{t:'노트북',ic:'💻',z:()=>`<div class="scr lt"><div class="cam">📅 과제 제출함</div><p>「공학수학 과제」 마감 <b>23:59</b><br>제출 시각 <b style="color:#f87171">00:01</b> → <b style="color:#f87171">미제출 처리</b></p><p class="k">메모장: <span class="hand">「마감은 1분만 지나도 끝. — K」</span></p></div>`},
  kit:{t:'실험 키트 상자',lock:1}},
 lock:{type:'num',n:4,ans:'1441',title:'실험 키트 상자',sub:'네 자리 숫자 자물쇠'},
 hints:['첫째 줄에는 이미 3과 4가 있으니 빈칸은 1과 2예요. 왼쪽 위 2×2 칸에 2가 있다는 점을 이용하세요.','첫째 줄은 <b>1 3 2 4</b>, 둘째 줄은 <b>2 4 1 3</b>이에요. 같은 방법으로 나머지도 채워 보세요.','대각선은 1 · 4 · 4 · 1. 정답은 <b>1 4 4 1</b> 이에요.'],
 tip:'2027년 1학기부터 학자금 지원구간이 10구간에서 <b>「가·나·다·라·마」 5구간</b>으로 바뀌어.'},
{id:'art',name:'계명아트센터 연습실',bld:'계명아트센터',photo:'kmu_artcenter',img:'img/music.jpg',desc:'계명아트센터 연습실. 창밖으로 하얀 기둥 현관이 보인다. 보면대 위에 악보가 놓여 있다.',
 hs:{win:[9,3,51,40],piano:[5,58,40,69],chart:[70,10,92,44],score:[84,37,99,55],bench:[21,71.5,46,82]},
 objs:{
  win:{t:'창밖 — 계명아트센터',ic:'🎭',z:()=>photo('../img/kmu_artcenter.jpg','창밖으로 계명아트센터의 하얀 반원 기둥 현관이 보인다. 공연이 끝난 밤, 조명만 남아 있다.')},
  piano:{t:'피아노 건반',ic:'🎹',z:pianoKeys},
  score:{t:'보면대 위 악보',ic:'🎼',z:()=>staff([100,90,95,105,80,85,100,110],'K의 멜로디',null,'<div class="stn">📌 악보 귀퉁이 포스트잇<br>「지난 연주회 땐 <b>도 미 솔</b>을 <b>미 솔 시</b>로 쳤지.<br>이번엔 거기서 <b>한 음 더</b> 올려서, 강세(&gt;) 붙은 음만.」 <i>— K</i></div>',[0,1,0,1,0,1,0,1],'음표 여덟 개 중 몇 개에만 꺾쇠(&gt;) 표시가 있다')},
  chart:{t:'벽의 계이름 표',ic:'🖼️',z:()=>staff([110,105,100,95,90,85,80],'계이름 표',['도','레','미','파','솔','라','시'])},
  bench:{t:'피아노 의자',lock:1}},
 lock:{type:'num',n:4,ans:'3984',title:'피아노 의자 속 상자',sub:'「K가 이번에 칠 음을 건반 스티커 숫자로」'},
 hints:['악보에서 <b>강세(&gt;) 표시가 붙은 음 4개</b>만 계이름 표로 읽어 보세요. 포스트잇의 예시(도 미 솔 → 미 솔 시)를 보면 K가 지난번에 몇 음씩 올렸는지 알 수 있어요.','강세 음은 <b>솔 · 레 · 라 · 도</b>. 지난번엔 두 음, 이번엔 한 음 더 → <b>세 음씩</b> 올려서 <b>도 · 솔 · 레 · 파</b>. 떨어진 스티커는 피아노의 조율 메모로 계산해 보세요.','보이는 스티커 3+1+9+6=19 → 레+파+라=14, 4라+2라+라=7라=14 → 라=2, 레=8, 파=4. 도·솔·레·파 = <b>3 9 8 4</b> 예요.'],
 tip:'신청은 <b>한국장학재단 누리집(www.kosaf.go.kr)</b>이나 <b>모바일 앱</b>에서 할 수 있어.'},
{id:'cafe',name:'공과대학 라운지 매점',bld:'공과대학',photo:'kmu_plaza',img:'img/cafe.jpg',desc:'공과대학 라운지의 매점. 창밖으로 공대 건물의 곡선 발코니가 보인다. 메뉴판의 가격표가 찢겨 나가 있다.',
 hs:{menu:[1,2,35,31],win:[40,8,86,47],rc:[54,63,66.5,70.5],note:[67,63,74.5,70],safe:[76,74,93,98]},
 objs:{
  menu:{t:'메뉴판',ic:'🍽️',z:()=>`<div class="scr dk" style="text-align:center"><b style="color:#fde68a;font-size:22px">오늘의 분식</b><div class="mn"><span>🍜 라면</span><span>🍙 주먹밥</span><span>🍢 어묵</span></div><p>가격표가 전부 찢겨 나갔다…</p></div>`},
  win:{t:'창밖 — 공과대학',ic:'🌃',z:()=>photo('../img/kmu_plaza.jpg','창밖으로 공과대학의 하얀 곡선 발코니 건물이 보인다. 낮에는 공대생들로 붐비는 곳인데, 지금은 가로등만 켜져 있다.')},
  rc:{t:'계산대의 영수증',ic:'🧾',z:()=>`<div class="rcs">${[['🍜 라면','🍙 주먹밥','5,500'],['🍙 주먹밥','🍢 어묵','6,500'],['🍜 라면','🍢 어묵','6,000']].map((r,i)=>`<div class="rc" style="transform:rotate(${-4+i*4}deg)"><b>공대 라운지 매점</b><small>영수증 #${1027+i}</small><div>${r[0]}</div><div>${r[1]}</div><div class="sum">합계 <b>${r[2]}원</b></div></div>`).join('')}</div>`},
  note:{t:'계산대 위 쪽지',ic:'📝',z:()=>note(`<b>금고 비밀번호</b><div class="eq">🍙 + 🍜 × 2 − 🍢</div><small>(답은 원 단위 숫자 네 자리)</small><div class="sig">— K</div>`)},
  safe:{t:'매점 금고',lock:1}},
 lock:{type:'num',n:4,ans:'4500',title:'매점 금고',sub:'🍙 + 🍜 × 2 − 🍢'},
 hints:['영수증 세 장을 모두 더하면 세 메뉴를 <b>두 번씩</b> 산 값이에요. 그러면 한 번씩 산 값은?','라면 2,500원 · 주먹밥 3,000원 · 어묵 3,500원. 그리고 <b>곱셈을 먼저</b> 계산하는 것 잊지 마세요!','3,000 + 2,500×2 − 3,500 = 4,500. 정답은 <b>4 5 0 0</b> 이에요.'],
 tip:'<b>마감이 지나면</b> 국가장학금 신청은 아예 불가능해. 꼭 기간 안에!'},
{id:'adams',name:'동영관 라운지',bld:'동영관',photo:'kmu_adamscollege',img:'img/lounge.jpg',desc:'동영관 라운지. 창밖으로 유리 계단탑이 빛난다. 이 방엔 시계가 거울 속에만 보인다.',
 hs:{win:[3,5,29,78],mirror:[43,3,62,53],note:[48.5,66,58,75],locker:[79,20,99,85]},
 objs:{
  mirror:{t:'라운지의 거울',ic:'🪞',z:mirrorClock},
  note:{t:'소파 위 쪽지',ic:'📝',z:()=>note(`<b>이 방의 시계는 거울 속에만 있다.</b><br>보이는 대로 믿지 마라.<br><br>사물함 비밀번호 = <b>진짜 시각의 30분 뒤</b><br><small>(시시분분 네 자리 · 예: 9시 5분 → 0905)</small><div class="sig">— K</div>`)},
  win:{t:'창밖 — 동영관',ic:'🌃',z:()=>photo('../img/kmu_adamscollege.jpg','창밖으로 동영관의 유리 계단탑이 보인다. 라운지 이용 시간은 23시까지.')},
  locker:{t:'사물함 B-07',lock:1}},
 lock:{type:'num',n:4,ans:'0740',title:'사물함 B-07',sub:'시 시 · 분 분',sep:2,sepc:':'},
 hints:['거울에 비친 시계는 <b>좌우가 뒤집혀</b> 보여요. 바늘이 가리키는 방향도 반대예요.','거울 속 4시 50분은 실제로 <b>7시 10분</b>이에요. (12:00 − 4:50)','7시 10분의 30분 뒤 = 7시 40분. 정답은 <b>0 7 4 0</b> 이에요.'],
 tip:'헷갈리는 건 <b>한국장학재단 상담센터 1599-2000</b>에 물어보면 돼.'},
{id:'club',name:'동아리방',bld:'학생회관',photo:'kmu_ivy',img:'img/club.jpg',desc:'불 켜진 동아리방. 창밖으로 담쟁이 건물이 보인다. 벽에는 「계명의 상징」 액자, 책상 위엔 펼쳐진 조류도감.',
 hs:{win:[0,0,22,42],frame:[67,5,91.5,49],pc:[20,40,46,68],kb:[16,72.5,44,80.5],book:[40.5,72,75,94]},
 objs:{
  win:{t:'창밖 — 담쟁이 건물',ic:'🌿',z:()=>photo('../img/kmu_ivy.jpg','창밖으로 담쟁이로 뒤덮인 빨간 벽돌 건물이 보인다. 동아리방 창문 너머의 익숙한 풍경.')},
  frame:{t:'「계명의 상징」 액자',ic:'🖼️',z:()=>`<div class="sym"><div class="symh">계명의 상징</div><div class="symg">
   <figure><img src="img/sym_ginkgo.jpg" alt=""><figcaption><small>교목 校木</small><b>은행나무</b></figcaption></figure>
   <figure><img src="img/sym_flower.jpg" alt=""><figcaption><small>교화 校花</small><b>이팝나무 꽃</b></figcaption></figure>
   <figure><img src="img/sym_stone.jpg" alt=""><figcaption><small>교석 校石</small><b>청금석</b></figcaption></figure>
   <figure class="miss"><img src="img/sym_bird.jpg" alt=""><figcaption><small>교조 校鳥</small><b>이름표가 떨어져 나갔다</b></figcaption></figure></div>
   <p>네 칸 중 새 사진 아래의 이름표만 떨어져 나가 있다.</p></div>`},
  book:{t:'펼쳐진 조류도감',ic:'📗',z:()=>`<div class="paper bk"><b>우리 주변의 새 — 조류도감</b><div class="bkl">
   <div><h4>까치</h4><p>머리와 등은 검은색, 배는 흰색. 꼬리가 길고 윤기 나는 검푸른 깃을 가졌다.</p></div>
   <div><h4>물총새</h4><p>등은 파란색, 배는 주황색. 몸이 작고 부리가 크며 물가에서 물고기를 잡는다.</p></div>
   <div><h4>후투티</h4><p>머리에 <b>부채처럼 펼쳐지는 주황색 깃</b>이 있다. 날개에는 <b>검은색과 흰색 줄무늬</b>, 부리는 가늘고 길게 휘었다.</p></div>
   <div><h4>원앙</h4><p>수컷은 주황색 부채꼴 날개깃과 화려한 얼굴 무늬를 가졌다. 주로 물 위에서 지낸다.</p></div></div></div>`},
  kb:{t:'키보드',ic:'⌨️',z:keyboard},
  pc:{t:'동아리 PC',lock:1}},
 lock:{type:'alpha',n:6,ans:'GNXNXL',title:'동아리 PC 로그인',sub:'비밀번호: 우리 학교 <b>교조(校鳥)</b>의 이름 (3글자)<br><span style="color:#7c2d12">⚠ 포스트잇: 「한/영 키 고장 — 영어로만 입력됨」</span>'},
 hints:['벽의 「계명의 상징」 액자에서 이름표가 없는 칸은 <b>교조(새)</b>예요. 사진 속 새를 책상 위 조류도감에서 찾아보세요.','주황색 부채 깃 + 흑백 줄무늬 날개 = <b>후투티</b>! 이제 한/영 키가 영어인 상태로 「후투티」를 쳐 보세요. (키보드 참고)','ㅎ=G, ㅜ=N, ㅌ=X, ㅜ=N, ㅌ=X, ㅣ=L → 정답은 <b>G N X N X L</b> 이에요.'],
 tip:'후투티·은행나무·이팝나무 꽃·청금석 — 우리 학교 상징처럼, <b>1차 신청 마감일</b>도 꼭 기억해 두자. 신청하고 2~3일 뒤엔 누리집·앱에서 <b>제출할 서류</b>가 있는지도 확인!'}
];
const FINAL={img:'img/board.jpg',cork:[43.6,20.2,56.4,53.5],lock:[45,66,53.5,82],
 lk:{type:'num',n:4,ans:'0107',title:'게시판 마지막 자물쇠',sub:'2027학년도 1학기 국가장학금 1차 신청 마감일 (월월 · 일일)',sep:2,sepc:'·'}};

/* ---------- 상태 ---------- */
let G=null;
const newG=()=>({stage:'title',room:null,seen:{},have:[],hints:0,hl:{},wrong:0,playS:0,done:false,tut:false});
function save(){if(G&&G.stage!=='title')store.set(SAVE,{...G,rk:null})}
const score=()=>Math.max(0,100-G.hints*5);
const fmt=s=>{s=Math.round(s||0);return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
setInterval(()=>{if(!G||document.hidden||G.done||!['map','room','final'].includes(G.stage))return;G.playS++;const t=$('#tm');if(t)t.textContent=fmt(G.playS);if(G.playS%10===0)save()},1000);

/* ---------- 렌더 ---------- */
const view=$('#view'),hud=$('#hud'),inv=$('#inv'),ov=$('#ov');
function go(stage,room){G.stage=stage;G.room=room??null;save();render()}
function render(){ov.innerHTML='';const s=G.stage;stage.dataset.s=s;
 if(s==='title')return title();if(s==='map')return map();if(s==='room')return room();if(s==='final')return final();if(s==='end')return ending()}
function hudHTML(place){return `<div class="hl"><span class="chip pl">📍 ${place}</span><span class="chip">🧩 <b>${G.have.length}</b> / 8</span><span class="chip">⏱ <b id="tm">${fmt(G.playS)}</b></span><span class="chip">⭐ ${score()}점</span></div>
 <div class="hr">${G.stage==='room'?'<button class="hb" data-a="hint">💡 힌트</button>':''}${G.stage!=='map'?'<button class="hb" data-a="map">🗺 캠퍼스</button>':''}<button class="hb ic" data-a="mute">${MUTE?'🔇':'🔊'}</button><button class="hb ic" data-a="quit">⏏</button></div>`}
function title(){hud.innerHTML='';inv.innerHTML='';const s=store.get(SAVE),can=s&&!s.done&&(s.have.length||Object.keys(s.seen||{}).length);
 view.innerHTML=`<div class="ttl"><div class="bgimg" style="background-image:url(img/title.jpg)"></div><div class="rain"></div><div class="vig"></div>
 <div class="tc"><small>KEIMYUNG UNIVERSITY · CAMPUS ESCAPE</small><h1>찢어진 포스터</h1><p>캠퍼스 여덟 곳에 숨겨진 포스터 조각을 찾아라</p>
 <div class="tb2">${can?`<button class="btn gold" data-a="cont">▶ 이어하기 <span>🧩 ${s.have.length}/8 · ${fmt(s.playS)}</span></button><button class="btn" data-a="new">처음부터</button>`:`<button class="btn gold" data-a="new">▶ 시작하기</button>`}<button class="btn" data-a="rank">🏆 랭킹</button></div>
 <div class="tf">🎧 소리를 켜고 플레이하면 더 몰입돼요 · 가로 화면 권장</div></div>
 <div class="tl">${[[5,0,-14,0],[2,150,60,12],[6,40,250,-6]].map(([i,x,y,r])=>`<div style="position:absolute;left:${x}px;top:${y}px;width:230px;transform:rotate(${r}deg)">${pieceSVG(i,'tt'+i)}</div>`).join('')}</div></div>`}
function story(){ov.innerHTML=`<div class="dim st"><div class="letter"><small>게시판에 꽂혀 있던 쪽지</small><p>11월 27일 금요일 밤 9시.<br>학생회관 게시판에 붙어 있던 <b>국가장학금 포스터</b>가 사라졌다.</p>
 <div class="kk">「포스터는 <b>여덟 조각</b>으로 찢어 캠퍼스 여덟 곳에 숨겨 두었다.<br>문제를 풀면 조각을 주지.<br>전부 맞추면 — 너에게 <b>가장 중요한 날짜</b>를 알게 될 거야.」<span>— K</span></div>
 <ul><li>🏫 장소에 들어가 <b>수상한 물건을 클릭</b>해 조사하세요.</li><li>🔐 단서로 문제를 풀어 자물쇠를 열면 <b>포스터 조각 1개</b>!</li><li>💡 막히면 「힌트」 — 단, 볼 때마다 <b>점수 -5점</b></li><li>⏱ 점수와 걸린 시간으로 <b>랭킹</b>이 매겨져요.</li></ul>
 <button class="btn gold" data-a="begin">🔦 조사 시작</button></div></div>`}
function map(){inv.innerHTML='';hud.innerHTML=hudHTML('계명대 성서캠퍼스');const n=G.have.length;
 view.innerHTML=`<div class="mapv"><div class="bgimg blur" style="background-image:url(img/gate.jpg)"></div><div class="vig"></div>
 <div class="mh"><h2>어디부터 조사할까요?</h2><p>순서는 자유예요. 조각 8개를 모두 모으면 학생회관 게시판이 열려요.</p></div>
 <div class="mg">${ROOMS.map((R,i)=>{const ok=G.have.includes(i),sn=Object.keys(G.seen[i]||{}).length;return `<button class="loc ${ok?'ok':''}" data-a="room" data-i="${i}"><div class="ph" style="background-image:url(../img/${R.photo}.jpg)"></div><div class="sh"></div><span class="tag">${ok?'🧩 조각 획득':sn?'🔍 조사 중':'미조사'}</span><div class="tx"><small>${R.bld}</small><b>${R.name}</b></div>${ok?'<div class="okm">✓</div>':''}</button>`}).join('')}</div>
 <button class="locf ${n>=8?'on':''}" data-a="${n>=8?'final':'finalLock'}"><div class="ph" style="background-image:url(img/board.jpg)"></div><div class="sh"></div><div class="tx"><small>FINAL</small><b>📌 학생회관 게시판</b><span>${n>=8?'조각이 모두 모였어요! 포스터를 맞추러 가요':`조각 ${8-n}개를 더 모아야 열려요`}</span></div></button>
 <div class="mpz">${boardSVG(G.have,'mp')}<span>모은 조각</span></div></div>`}
function room(){const i=G.room,R=ROOMS[i],ok=G.have.includes(i),seen=G.seen[i]||{};hud.innerHTML=hudHTML(R.name);
 const H=R.img?R.hs:R.tmp;
 view.innerHTML=`<div class="rv ${R.img?'':'tmpv'}">${R.img?`<img class="scn" src="${R.img}" alt="">`:`<div class="bgimg blur" style="background-image:url(../img/${R.photo}.jpg)"></div><div class="tmpbn">임시 장면 · 실제 장면 이미지는 준비 중이에요</div>`}<div class="vig soft"></div>
 ${Object.entries(H).map(([k,r])=>{const o=R.objs[k];const lockDone=o.lock&&ok;return `<button class="hs ${seen[k]||lockDone?'seen':''} ${o.lock?'lk':''} ${R.img?'':'card'}" data-a="obj" data-k="${k}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]-r[0]}%;height:${r[3]-r[1]}%">${R.img?'':`<span class="ci">${o.lock?'🔒':o.ic}</span><span class="cl">${o.t}</span>`}</button>`}).join('')}
 ${ok?'<div class="done">🧩 이곳의 조각을 찾았어요 — 다른 장소로 가 보세요</div>':''}
 <div class="cap" id="cap">${R.desc}</div></div>`;
 drawInv();setTimeout(()=>{const c=$('#cap');c&&c.classList.add('fade')},4200);
 if(!G.tut){G.tut=true;save();setTimeout(()=>toast('🔍 표시는 따로 없어요. 장면 속 수상한 물건을 <b>직접 하나씩 클릭</b>해 조사하세요. 찾은 단서는 오른쪽 <b>수첩</b>에 모여요.',5600),700)}}
function drawInv(){const i=G.room,R=ROOMS[i],seen=G.seen[i]||{};const items=Object.entries(R.objs).filter(([k,o])=>seen[k]&&!o.lock);
 inv.innerHTML=`<div class="invt">수첩</div>${[0,1,2,3].map(n=>{const it=items[n];return it?`<button class="slot f" data-a="reopen" data-k="${it[0]}" title="${it[1].t}"><span>${it[1].ic}</span><small>${it[1].t}</small></button>`:'<div class="slot"></div>'}).join('')}`}
function final(){inv.innerHTML='';hud.innerHTML=hudHTML('학생회관 게시판');const c=FINAL.cork,l=FINAL.lock;
 view.innerHTML=`<div class="rv"><img class="scn" src="${FINAL.img}" alt=""><div class="vig soft"></div>
 <div class="fpz" style="left:${c[0]}%;top:${c[1]}%;width:${c[2]-c[0]}%;height:${c[3]-c[1]}%">${boardSVG(G.have,'fp',{bg:false})}<div class="fpr">${boardSVG([0,1,2,3,4,5,6,7],'fr',{bg:false,reveal:true})}</div></div><div class="flash"></div>
 <button class="hs lk" data-a="flock" style="left:${l[0]}%;top:${l[1]}%;width:${l[2]-l[0]}%;height:${l[3]-l[1]}%"></button>
 <div class="cap" id="fcap">하얀 조각들을 게시판에 하나씩 맞춰 붙여 본다…</div></div>`;
 $$('.fpz > .bd > g').forEach((g,k)=>{g.style.opacity=0;g.animate([{opacity:0,transform:'translateY(-40px)'},{opacity:1,transform:'none'}],{duration:500,delay:300+k*220,fill:'forwards',easing:'cubic-bezier(.2,.8,.2,1)'});setTimeout(()=>SFX.tick(),300+k*220)});
 setTimeout(()=>{if(G.stage!=='final')return;const f=$('.fpz');f&&f.classList.add('rev','glow');const fl=$('.flash');fl&&fl.animate([{opacity:0},{opacity:.9,offset:.15},{opacity:0}],{duration:1400,easing:'ease-out'});SFX.win();const cp=$('#fcap');if(cp)cp.innerHTML='✨ 마지막 조각을 붙이는 순간 — 하얀 조각들 위로 <b>포스터</b>가 떠올랐다!'},2500);
 setTimeout(()=>{if(G.stage==='final'){zoom('🔐 자물쇠에 걸린 쪽지',note(`포스터가 완성되자 자물쇠에 걸린 쪽지가 보인다.<br><br><b>「포스터 속 2027학년도 1학기 국가장학금 1차 신청 마감일을 입력하라.<br>(월일 네 자리)」</b><div class="sig">— K</div>`),'flock')}},5200)}

/* ---------- 조사 / 확대 ---------- */
function zoom(title,html,after){SFX.paper();ov.innerHTML=`<div class="dim" data-a="zclose"><div class="zm"><div class="zh"><b>${title}</b><button data-a="zclose">✕</button></div><div class="zb">${html}</div>${after?`<button class="btn gold zgo" data-a="${after}">자물쇠 열어 보기 →</button>`:''}</div></div>`;
 $('.zm').animate([{transform:'scale(.94)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1.15)'})}
function toast(h,ms=2600){const t=document.createElement('div');t.className='toast';t.innerHTML=h;stage.appendChild(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),500)},ms)}
function obj(k){const i=G.room,R=ROOMS[i],o=R.objs[k];(G.seen[i]=G.seen[i]||{})[k]=1;save();
 const el=$(`.hs[data-k="${k}"]`);el&&el.classList.add('seen');drawInv();
 if(o.lock){if(G.have.includes(i)){toast('🔓 이미 열었어요. 조각은 챙겼어요!');return}return openLock(R.lock,()=>gotPiece(i))}
 zoom(o.t,o.z())}

/* ---------- 자물쇠 ---------- */
const SETS={num:'0123456789',alpha:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'};let LK=null;
function openLock(lk,ok){LK={lk,ok,v:lk.type==='pick'?[]:Array(lk.n).fill(0),cur:0};SFX.click();drawLock()}
function drawLock(){const {lk,v}=LK;const body=lk.type==='pick'?`<div class="pk">${lk.opts.map(n=>`<button class="${v.includes(n)?'on':''}" data-a="pick" data-n="${n}"><i>${n[0]}</i>${n}</button>`).join('')}</div><small class="pks">${v.length}/${lk.need}명 선택</small>`
 :`<div class="dials ${lk.type}">${v.map((d,k)=>`${lk.sep===k?`<em>${lk.sepc}</em>`:''}<div class="dw ${LK.cur===k?'cur':''}" data-k="${k}"><button data-a="dial" data-k="${k}" data-d="1">▲</button><div class="dv" data-k="${k}"><span class="pv">${SETS[lk.type][(d+SETS[lk.type].length-1)%SETS[lk.type].length]}</span><span class="cv">${SETS[lk.type][d]}</span><span class="nv">${SETS[lk.type][(d+1)%SETS[lk.type].length]}</span></div><button data-a="dial" data-k="${k}" data-d="-1">▼</button></div>`).join('')}</div><small class="kbh">⌨️ 키보드로 바로 입력하거나 ◀ ▶ ▲ ▼ 키를 써도 돼요</small>`;
 ov.innerHTML=`<div class="dim" data-a="lclose"><div class="lock"><button class="lx" data-a="lclose">✕</button><div class="shackle"></div><div class="lbody"><div class="lic">🔒</div><b>${lk.title}</b><p>${lk.sub}</p>${body}<button class="btn dark" data-a="lgo">열기</button></div></div></div>`;
 $$('.dv').forEach(d=>{let y0=null;d.addEventListener('pointerdown',e=>{y0=e.clientY;d.setPointerCapture(e.pointerId)});d.addEventListener('pointerup',e=>{if(y0==null)return;const dy=(e.clientY-y0)/SC;y0=null;dial(+d.dataset.k,Math.abs(dy)>12?(dy<0?1:-1):1)});d.addEventListener('wheel',e=>{e.preventDefault();dial(+d.dataset.k,e.deltaY<0?1:-1)},{passive:false})})}
function dial(k,s){const set=SETS[LK.lk.type];LK.v[k]=(LK.v[k]+s+set.length)%set.length;LK.cur=k;SFX.tick();
 const w=$(`.dw[data-k="${k}"]`);if(!w)return;$$('.dw').forEach(x=>x.classList.toggle('cur',x===w));const d=w.querySelector('.dv');const v=LK.v[k];
 d.querySelector('.pv').textContent=set[(v+set.length-1)%set.length];d.querySelector('.cv').textContent=set[v];d.querySelector('.nv').textContent=set[(v+1)%set.length];
 d.animate([{transform:`translateY(${s>0?14:-14}px)`},{transform:'none'}],{duration:130})}
function lockGo(){const {lk,v,ok}=LK;let right;
 if(lk.type==='pick'){if(v.length<lk.need){toast(`👆 ${lk.need}명을 골라 주세요`);return}right=lk.ans.every(a=>v.includes(a))}else right=v.map(d=>SETS[lk.type][d]).join('')===lk.ans;
 const box=$('.lock');
 if(!right){G.wrong++;save();SFX.wrong();box.animate([{transform:'translateX(0)'},{transform:'translateX(-16px)'},{transform:'translateX(13px)'},{transform:'translateX(-7px)'},{transform:'none'}],{duration:380});try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch(e){}return}
 SFX.open();box.classList.add('open');$('.lic').textContent='🔓';setTimeout(()=>{LK=null;ov.innerHTML='';ok()},800)}
addEventListener('keydown',e=>{if(e.key==='Escape'){if(ov.innerHTML){ov.innerHTML='';LK=null}return}if(!LK||LK.lk.type==='pick')return;const set=SETS[LK.lk.type],n=LK.lk.n;
 if(e.key==='ArrowUp'){dial(LK.cur,1);e.preventDefault()}else if(e.key==='ArrowDown'){dial(LK.cur,-1);e.preventDefault()}else if(e.key==='ArrowLeft'){LK.cur=(LK.cur+n-1)%n;$$('.dw').forEach((x,i)=>x.classList.toggle('cur',i===LK.cur))}else if(e.key==='ArrowRight'){LK.cur=(LK.cur+1)%n;$$('.dw').forEach((x,i)=>x.classList.toggle('cur',i===LK.cur))}
 else if(e.key==='Enter')lockGo();else{const c=e.key.toUpperCase();const idx=set.indexOf(c);if(c.length===1&&idx>=0){const k=LK.cur;LK.v[k]=idx;dial(k,0);LK.cur=Math.min(n-1,k+1);$$('.dw').forEach((x,i)=>x.classList.toggle('cur',i===LK.cur))}}});

/* ---------- 조각 획득 ---------- */
function gotPiece(i){if(!G.have.includes(i))G.have.push(i);save();SFX.piece();const R=ROOMS[i];render();
 ov.innerHTML=`<div class="dim gp"><div class="rays"></div><div class="gpc"><small>PIECE ${G.have.length} / 8</small><h2>🧩 포스터 조각 획득!</h2><div class="pw">${pieceSVG(i,'gpx')}</div><p class="gpq">하얀 조각… 무슨 그림일까? 8조각을 모두 모으면 알 수 있어요.</p>
 <div class="kt"><b>✉ 조각 뒷면에 적힌 K의 메모</b>${R.tip}</div>
 <div class="gb">${G.have.length>=8?'<button class="btn gold" data-a="final">📌 게시판으로 — 포스터 맞추기</button>':'<button class="btn gold" data-a="map">🗺 다음 장소로</button><button class="btn" data-a="zclose">여기 더 둘러보기</button>'}</div></div></div>`;
 $('.pw').animate([{transform:'scale(.2) rotate(-200deg)',opacity:0},{transform:'scale(1.08) rotate(6deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:950,easing:'cubic-bezier(.2,.8,.2,1)'})}

/* ---------- 힌트 ---------- */
function hint(){const i=G.room,R=ROOMS[i];if(G.have.includes(i)){toast('이곳의 조각은 이미 찾았어요! 다른 장소로 가 보세요.');return}
 const lv=G.hl[i]||0,N=R.hints.length;if(lv>=N){zoom(`💡 힌트 ${N}/${N}`,note(R.hints[N-1]));return}
 ov.innerHTML=`<div class="dim" data-a="zclose"><div class="cf"><h3>💡 힌트를 볼까요?</h3><p>힌트를 볼 때마다 <b>점수가 5점씩</b> 깎여요.<br><span>지금 ${score()}점 → 힌트를 보면 ${Math.max(0,score()-5)}점</span>${lv===N-1?'<br><span style="color:#b91c1c">⚠ 마지막 힌트는 정답이에요</span>':''}</p><div class="cfb"><button class="btn" data-a="zclose">취소</button><button class="btn gold" data-a="hintGo">힌트 보기</button></div></div></div>`}
function hintGo(){const i=G.room,R=ROOMS[i],lv=G.hl[i]||0;G.hl[i]=lv+1;G.hints++;save();hud.innerHTML=hudHTML(R.name);zoom(`💡 힌트 ${lv+1}/${R.hints.length}`,note(R.hints[lv]+`<br><br><small>점수 -5 적용 · 현재 ${score()}점</small>`))}

/* ---------- 엔딩 & 랭킹 ---------- */
function finish(){G.done=true;G.stage='end';store.set(SAVE,{...G,rk:null});SFX.win();ambient(false);render()}
function ending(){hud.innerHTML='';inv.innerHTML='';const s=score(),gr=s>=100?'S':s>=85?'A':s>=70?'B':'C';
 view.innerHTML=`<div class="endv"><div class="bgimg blur" style="background-image:url(img/board.jpg)"></div><div class="vig"></div>
 <div class="el">${boardSVG([0,1,2,3,4,5,6,7],'en',{bg:false,reveal:true})}</div>
 <div class="er"><div class="esc">ESCAPE COMPLETE</div><div class="letter sm"><small>K의 마지막 쪽지</small><p>축하해! 찢어진 포스터를 전부 맞췄구나. 사실 포스터를 찢은 건 나, K야. 매년 <b>「마감 지났어요?」</b>라며 장학복지팀을 찾아오는 학생들이 너무 많아서… 이렇게라도 기억하게 하고 싶었어.</p>
 <div class="dd">2027학년도 1학기 국가장학금 1차 신청<b>2026. 11. 24.(화) 9시 ~ 2027. 1. 7.(목) 18시</b></div><span class="sig">— K (계명대학교 학생처 장학복지팀)</span></div>
 <div class="sc"><div><b>${gr}</b><small>등급</small></div><div><b>${s}</b><small>점수</small></div><div><b>${fmt(G.playS)}</b><small>탈출 시간</small></div><div><b>${G.hints}</b><small>힌트</small></div></div>
 <div class="rk" id="rk"><div class="rkh">🏆 랭킹<small id="rkm">불러오는 중…</small></div><div class="rkmsg" id="rkmsg"></div><div class="rkin" id="rkin" style="display:none"><input id="rkn" maxlength="10" autocomplete="off" placeholder="닉네임 (최대 10자)"><button class="btn gold" data-a="rksave">등록</button></div><div class="rkl" id="rkl"></div></div>
 <div class="eb"><button class="btn gold" data-a="new">🔁 다시 도전</button><button class="btn" data-a="home">처음 화면</button></div></div></div>`;
 rkLoad()}
const RK={url:'/api/rank?g=c5',ls:'kmuRank5',shared:null};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rsort=l=>l.sort((a,b)=>b.score-a.score||a.sec-b.sec||a.ts-b.ts);
async function rkFetch(){if(location.protocol!=='file:'){try{const j=await fetch(RK.url,{cache:'no-store'}).then(r=>r.json());if(j&&j.ok){RK.shared=true;return j.list}}catch(e){}}RK.shared=false;return rsort(store.get(RK.ls)||[])}
async function rkPost(e){if(RK.shared!==false&&location.protocol!=='file:'){try{const j=await fetch(RK.url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(e)}).then(r=>r.json());if(j.ok){RK.shared=true;return j}if(j.err&&j.err!=='nokv')return j}catch(x){}}
 RK.shared=false;const id=Math.random().toString(36).slice(2,10);const l=rsort([...(store.get(RK.ls)||[]),{...e,id,ts:Date.now()}]);store.set(RK.ls,l.slice(0,100));return {ok:true,id,rank:l.findIndex(x=>x.id===id)+1,total:l.length,list:l}}
const me=()=>({score:score(),sec:G.playS||0,bat:0,clues:G.have.length});
function rows(list,myId,m){if(!list.length)return '<div class="rke">아직 기록이 없어요. 첫 번째 주인공이 되어 보세요! 👑</div>';
 const row=(e,i)=>`<div class="rr ${e.id===myId?'me':''}"><span class="n">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><b>${esc(e.name)}</b><span class="s">${e.score}점</span><span class="t">${fmt(e.sec)}</span></div>`;
 let h=list.slice(0,10).map(row).join('');const mi=myId?list.findIndex(e=>e.id===myId):-1;if(mi>=10)h+='<div class="dots">⋯</div>'+row(list[mi],mi);
 if(!myId&&m){const p=list.filter(e=>e.score>m.score||(e.score===m.score&&e.sec<m.sec)).length;if(p>=10)h+=`<div class="dots">⋯</div><div class="rr me"><span class="n">${p+1}</span><b>나 (미등록)</b><span class="s">${m.score}점</span><span class="t">${fmt(m.sec)}</span></div>`}return h}
async function rkLoad(){const m=me(),list=await rkFetch();if(!$('#rk'))return;$('#rkm').textContent=RK.shared?`전체 ${list.length}명 참여`:'이 기기에 저장된 기록';
 if(G.rk&&G.rk.id){rkShow(list,G.rk.id,G.rk.rank);return}const pos=list.filter(e=>e.score>m.score||(e.score===m.score&&e.sec<m.sec)).length+1;
 $('#rkmsg').innerHTML=pos===1?'<b class="gold">👑 지금 기록이 1등이에요!</b> 이름을 남겨 명예의 전당에 올라가세요.':`지금 기록이면 <b>${pos}위</b>예요. 이름을 남겨 친구들과 겨뤄 보세요!`;
 $('#rkin').style.display='';$('#rkl').innerHTML=rows(list,null,m);$('#rkn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')rkSave()})}
function rkShow(list,id,rank){$('#rkin').style.display='none';$('#rkmsg').innerHTML=rank===1?'<b class="gold">👑 축하해요! 1등으로 등록됐어요</b>':`<b>${rank}위</b>로 등록됐어요! 다시 도전해서 기록을 줄여 보세요 🔥`;$('#rkl').innerHTML=rows(list,id)}
async function rkSave(){const name=($('#rkn').value||'').trim();if(!name){$('#rkn').focus();toast('✍️ 닉네임을 입력해 주세요');return}if(G.rk&&G.rk.busy)return;G.rk={busy:1};
 const r=await rkPost({name,...me()});if(!r.ok){G.rk=null;toast({badword:'🙅 사용할 수 없는 단어가 들어 있어요',range:'⚠ 기록을 저장할 수 없어요'}[r.err]||'⚠ 잠시 후 다시 시도해 주세요');return}
 G.rk={id:r.id,rank:r.rank};SFX.open();$('#rkm').textContent=RK.shared?`전체 ${r.total}명 참여`:'이 기기에 저장된 기록';rkShow(r.list,r.id,r.rank)}
async function rankView(){ov.innerHTML=`<div class="dim" data-a="zclose"><div class="zm rkv"><div class="zh"><b>🏆 찢어진 포스터 랭킹</b><button data-a="zclose">✕</button></div><div class="zb"><small id="rkm2" class="rkm2">불러오는 중…</small><div class="rkl" id="rkl2"></div><p class="rkf">점수가 높을수록, 같은 점수면 빨리 탈출한 순서예요.</p></div></div></div>`;
 const l=await rkFetch();if(!$('#rkl2'))return;$('#rkl2').innerHTML=rows(l);$('#rkm2').textContent=RK.shared?`전체 ${l.length}명 참여`:'이 기기에 저장된 기록'}

/* ---------- 클릭 처리 ---------- */
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;ac();
 if(el.classList.contains('dim')&&e.target!==el)return;
 if(a==='zclose'||a==='lclose'){ov.innerHTML='';LK=null;return}
 SFX.click();
 switch(a){
  case 'new':store.del(SAVE);G=newG();G.stage='map';story();save();return;
  case 'begin':ambient(true);G.stage='map';render();return;
  case 'cont':{const s=store.get(SAVE);G={...newG(),...s,stage:'map',room:null};ambient(true);render();return}
  case 'home':G=newG();render();return;
  case 'rank':rankView();return;
  case 'map':SFX.step();go('map');return;
  case 'room':SFX.step();go('room',+el.dataset.i);return;
  case 'obj':obj(el.dataset.k);return;
  case 'reopen':{const o=ROOMS[G.room].objs[el.dataset.k];zoom(o.t,o.z());return}
  case 'dial':dial(+el.dataset.k,+el.dataset.d);return;
  case 'pick':{const v=LK.v,n=el.dataset.n,k=v.indexOf(n);if(k>=0)v.splice(k,1);else{if(v.length>=LK.lk.need)v.shift();v.push(n)}drawLock();return}
  case 'lgo':lockGo();return;
  case 'hint':hint();return;
  case 'hintGo':hintGo();return;
  case 'final':go('final');return;
  case 'finalLock':toast(`🔒 조각을 <b>8개</b> 모두 모아야 열려요 (지금 ${G.have.length}/8)`);return;
  case 'flock':openLock(FINAL.lk,finish);return;
  case 'mute':MUTE=!MUTE;store.set('kmu_escape_mute',MUTE);ambient(!MUTE&&G.stage!=='title');render();return;
  case 'quit':ov.innerHTML=`<div class="dim" data-a="zclose"><div class="cf"><h3>처음 화면으로 나갈까요?</h3><p>진행 상황은 이 기기에 자동 저장돼요.</p><div class="cfb"><button class="btn" data-a="zclose">취소</button><button class="btn gold" data-a="home">나가기</button></div></div></div>`;return;
  case 'rksave':rkSave();return;
 }});

/* ---------- 시작 ---------- */
G=newG();render();
[...ROOMS.map(r=>r.img).filter(Boolean),FINAL.img,PZ.img].forEach(s=>{const i=new Image();i.src=s});
