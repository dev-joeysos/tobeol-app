'use strict';{
// 저장: 이 기기의 localStorage 한 곳. 바깥으로 보내지 않아요.
const KEY='tobeol1',$=s=>document.querySelector(s),clone=o=>JSON.parse(JSON.stringify(o));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const okState=o=>o&&Array.isArray(o.days)&&o.days.length&&o.days.every(d=>typeof d.date=='string'&&Array.isArray(d.stops))&&Array.isArray(o.pack)&&Array.isArray(o.pays);
let S;try{S=JSON.parse(localStorage[KEY])}catch{}
if(!okState(S))S=clone(SEED);
const save=()=>{try{localStorage[KEY]=JSON.stringify(S);return true}catch{toast('저장 공간이 부족해요. 사진을 줄여 주세요.');return false}};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const STAT={'':'예약 없음',need:'예약 필요',done:'예약 완료',check:'확인 필요'},CAT=['식비','쇼핑','교통','숙소','기타'];
let tab='plan',day=Math.max(0,S.days.findIndex(d=>d.date==today())),sel=null,map=null,layer=null,timer;
const wd=d=>'일월화수목금토'[new Date(d+'T00:00').getDay()],md=d=>`${+d.slice(5,7)}/${+d.slice(8,10)}`;
const yen=n=>Math.round(n).toLocaleString('ko-KR')+'엔';
const src=p=>/^data:image\/|^img\/[a-z]+\.jpg$/.test(p||'')?p:'';
function toast(m,undo){clearTimeout(timer);const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${undo?'<button>되돌리기</button>':''}`;t.className='show';try{t.hidePopover();t.showPopover()}catch{}
 if(undo)t.querySelector('button').onclick=()=>{S=undo;save();t.className='';draw()};timer=setTimeout(()=>t.className='',undo?7000:3500)}
const change=(f,m)=>{const old=clone(S);f();if(!save()){S=old;return false}draw();if(m)toast(m,old);else $('#toast').className='';return true};
const ico=p=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const TABS=[['plan','일정','<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>'],['pack','준비물','<path d="m4 7 2 2 3-4M4 16l2 2 3-4M13 7h7M13 16h7"/>'],['money','가계부','<path d="M4 6h16v13H4zM4 10h16M15 15h2"/>'],['more','더보기','<path stroke-width="4" d="M5 12h.01M12 12h.01M19 12h.01"/>']];
const hasPos=s=>Number.isFinite(s.lat)&&Number.isFinite(s.lng);
const gq=s=>s.q||s.name,gmap=s=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(gq(s));
const gdir=(a,b)=>'https://www.google.com/maps/dir/?api=1&travelmode=transit'+(a?'&origin='+encodeURIComponent(gq(a)):'')+'&destination='+encodeURIComponent(gq(b));
// ── 일정
function item(s,i){const p=src(s.photo);
 return `<li class="item ${s.did?'did':''}" data-id="${esc(s.id)}"><span class="num">${i+1}</span><div class="open" data-open><div><span class="soft">${esc(s.time)}</span> ${STAT[s.stat]&&s.stat?`<span class="tag ${s.stat}">${STAT[s.stat]}</span>`:''}${s.did?' <span class="tag check">다녀옴</span>':''}<h3><button aria-haspopup="dialog">${esc(s.name)}</button></h3></div>${p?`<img src="${p}" alt="">`:''}</div>
 <button class="grip" aria-label="${esc(s.name)} 순서 바꾸기. 위아래 화살표 키로도 옮겨요">${ico('<path d="M5 9h14M5 15h14"/>')}</button></li>`}
// 장소를 누르면 아래에서 올라오는 창
function detail(id){const A=S.days[day].stops,i=A.findIndex(s=>s.id==id),s=A[i],D=$('#sheet');if(!s)return;sel=id;const p=src(s.photo);
 D.innerHTML=`<div class="detail" tabindex="-1"><div class="dh"><span class="soft">${i+1}번째 장소</span><button class="x" id="no" aria-label="닫기">×</button></div>${p?`<img class="hero" src="${p}" alt="">`:''}
 <div><p><span class="soft">${esc(s.time)}</span> ${STAT[s.stat]&&s.stat?`<span class="tag ${s.stat}">${STAT[s.stat]}</span>`:''}</p><h2>${esc(s.name)}</h2>${s.memo?`<p class="memo" style="margin-top:8px">${esc(s.memo)}</p>`:''}</div>
 <div class="row"><a class="btn alt" style="text-align:center;text-decoration:none" href="${gmap(s)}" target="_blank" rel="noopener">구글 지도</a><button class="btn alt" data-did>${s.did?'다녀옴 취소':'다녀왔어요'}</button><button class="btn alt" data-edit>수정</button></div>
 <a class="btn wide" href="${gdir(A[i-1],s)}" target="_blank" rel="noopener">${i?'앞 장소에서 길찾기':'길찾기'}</a></div>`;
 const close=()=>{D.close();D.innerHTML='';D.onclick=null};D.oncancel=e=>{e.preventDefault();close()};D.onclick=e=>{if(e.target==D)close()};$('#no').onclick=close;
 D.querySelector('[data-edit]').onclick=()=>{close();editStop(id)};
 D.querySelector('[data-did]').onclick=()=>{close();const y=scrollY;change(()=>{const x=S.days[day].stops.find(x=>x.id==id);x.did=!x.did},s.did?'다녀옴을 취소했어요':'다녀왔어요로 표시했어요');scrollTo(0,y)};
 D.showModal();D.firstElementChild.focus({preventScroll:true});D.scrollTop=0}
function plan(){const d=S.days[day];
 $('#app').innerHTML=`<header><h1>${esc(S.title)}</h1><p class="soft">${md(S.days[0].date)}부터 ${md(S.days.at(-1).date)}까지</p></header>
 <div class="days">${S.days.map((x,i)=>`<button data-day="${i}" aria-pressed="${i==day}"><b>${i+1}일차</b>${md(x.date)} ${wd(x.date)}</button>`).join('')}</div><div class="mapbox"><div id="map" aria-label="${day+1}일차 지도"></div></div>
 <div class="wrap"><section class="card"><h2>${esc(d.title)}</h2><ol class="list" id="list">${d.stops.map(item).join('')||'<li class="empty">아직 장소가 없어요. 백업 파일이 있으면 더보기에서 불러오고, 없으면 첫 장소를 추가해요.</li>'}</ol><button class="btn tint wide" style="margin-top:10px" data-new>장소 추가</button></section></div>`;
 drawMap()}
// 공항처럼 혼자 먼 곳이 있으면 모여 있는 곳에 맞춰요
const near=a=>{const m=i=>a.map(p=>p[i]).sort((x,y)=>x-y)[a.length>>1],c=[m(0),m(1)],n=a.filter(p=>Math.abs(p[0]-c[0])<.15&&Math.abs(p[1]-c[1])<.15);return n.length>2?n:a};
const tiles=()=>L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,crossOrigin:true,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
function drawMap(){if(map){map.remove();map=null}
 map=L.map('map',{scrollWheelZoom:false});tiles().addTo(map);layer=L.layerGroup().addTo(map);
 const st=S.days[day].stops,P=st.map((s,i)=>({s,i})).filter(o=>hasPos(o.s));if(!P.length){map.setView([36.5,136],5);return}
 const G={};P.forEach(o=>(G[o.s.lat.toFixed(4)+','+o.s.lng.toFixed(4)]??=[]).push(o));
 L.polyline(P.map(o=>[o.s.lat,o.s.lng]),{color:'#2272eb',weight:4,opacity:.7}).addTo(layer);
 Object.values(G).forEach(g=>L.marker([g[0].s.lat,g[0].s.lng],{title:g.map(o=>o.s.name).join(', '),icon:L.divIcon({className:'',iconSize:[0,0],html:`<div class="pin ${g.every(o=>o.s.did)?'did':''}">${g.map(o=>o.i+1).join(', ')}</div>`})}).on('click',()=>{const k=g.findIndex(o=>o.s.id==sel);detail(g[(k+1)%g.length].s.id)}).addTo(layer));
 map.fitBounds(near(P.map(o=>[o.s.lat,o.s.lng])),{padding:[36,36],maxZoom:15})}
const move=(id,to)=>change(()=>{const a=S.days[day].stops,f=a.findIndex(s=>s.id==id);a.splice(to,0,a.splice(f,1)[0])},'순서를 바꿨어요');
// 끌어서 순서 바꾸기
document.addEventListener('pointerdown',e=>{const g=e.target.closest('.grip');if(!g||e.button)return;e.preventDefault();
 const li=g.closest('.item'),all=[...li.parentNode.children],from=all.indexOf(li),y0=e.clientY,s0=scrollY,mid=all.map(x=>{const r=x.getBoundingClientRect();return r.top+r.height/2+s0}),h=li.offsetHeight;let to=from,ly=y0,raf;
 g.setPointerCapture(e.pointerId);li.classList.add('drag');
 const upd=()=>{const dy=ly-y0+scrollY-s0,c=mid[from]+dy;to=mid.filter((m,i)=>i!=from&&m<c).length;li.style.transform=`translateY(${dy}px)`;all.forEach((x,i)=>{if(i!=from)x.style.transform=i>from&&i<=to?`translateY(${-h}px)`:i<from&&i>=to?`translateY(${h}px)`:''})};
 const tick=()=>{if(ly>innerHeight-120)scrollBy(0,8);else if(ly<110)scrollBy(0,-8);upd();raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
 const mv=v=>{ly=v.clientY},end=v=>{cancelAnimationFrame(raf);g.removeEventListener('pointermove',mv);g.removeEventListener('pointerup',end);g.removeEventListener('pointercancel',end);all.forEach(x=>x.style.transform='');li.classList.remove('drag');
  if(v.type=='pointerup'&&to!=from){const y=scrollY;move(li.dataset.id,to);scrollTo(0,y)}};
 g.addEventListener('pointermove',mv);g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end)});
document.addEventListener('keydown',e=>{const g=e.target.closest?.('.grip');if(!g||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();const id=g.closest('.item').dataset.id,a=S.days[day].stops,i=a.findIndex(s=>s.id==id),t=i+(e.key=='ArrowUp'?-1:1);if(t<0||t>=a.length)return;move(id,t);[...document.querySelectorAll('.item')].find(x=>x.dataset.id==id).querySelector('.grip').focus()});
// 장소 추가, 수정
const shrink=f=>new Promise((ok,no)=>{const i=new Image,u=URL.createObjectURL(f);i.onerror=()=>{URL.revokeObjectURL(u);no()};i.onload=()=>{const k=Math.min(1,720/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.75))};i.src=u});
function editStop(id){const old=S.days[day].stops.find(s=>s.id==id),s=old?clone(old):{id:uid(),name:'',time:'',memo:'',stat:'',q:''},D=$('#sheet');let pm,mk;
 D.innerHTML=`<form><h2>${old?'장소 수정':'장소 추가'}</h2>
 <label class="f">장소 찾기<span class="add" style="margin:0"><input id="fq" type="search" placeholder="예: 東京タワー, Tokyo Tower" enterkeyhint="search"><button type="button" class="btn alt" id="find">찾기</button></span></label><div class="hits" id="hits"></div>
 <div id="pick"></div><p class="soft">지도를 누르면 핀이 그 자리로 옮겨져요.</p>
 <label class="f">이름<input id="fn" type="text" maxlength="80" value="${esc(s.name)}"></label>
 <div class="two"><label class="f">시각<input id="ft" type="text" maxlength="30" placeholder="예: 14:00쯤" value="${esc(s.time)}"></label><label class="f">날짜<select id="fd">${S.days.map((d,i)=>`<option value="${i}" ${i==day?'selected':''}>${i+1}일차 ${md(d.date)}</option>`).join('')}</select></label></div>
 <label class="f">예약 상태<select id="fs">${Object.entries(STAT).map(([k,v])=>`<option value="${k}" ${k==(s.stat||'')?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="f">메모<textarea id="fm" rows="4" maxlength="1500">${esc(s.memo)}</textarea></label>
 <label class="f">구글 지도 검색어<input id="fg" type="text" maxlength="120" placeholder="비우면 이름으로 찾아요" value="${esc(s.q)}"></label>
 <div id="ph"></div><label class="f">사진<input id="fp" type="file" accept="image/*"></label>
 <div class="row"><button class="btn">저장</button><button type="button" class="btn alt" id="no">취소</button>${old?'<button type="button" class="btn alt" id="del">삭제</button>':''}</div></form>`;
 const ph=()=>{$('#ph').innerHTML=src(s.photo)?`<img class="thumb" src="${src(s.photo)}" alt="고른 사진"><button type="button" class="btn alt" style="margin-top:8px">사진 빼기</button>`:'';const b=$('#ph button');if(b)b.onclick=()=>{delete s.photo;ph()}};ph();
 D.showModal();const near=hasPos(s)?s:S.days[day].stops.filter(hasPos).at(-1);
 pm=L.map('pick').setView(near?[near.lat,near.lng]:[36.5,136],hasPos(s)?16:near?13:5);tiles().addTo(pm);
 const put=(a,b,z)=>{s.lat=+(+a).toFixed(5);s.lng=+(+b).toFixed(5);mk?mk.setLatLng([a,b]):mk=L.marker([a,b],{icon:L.divIcon({className:'',iconSize:[0,0],html:'<div class="pin">여기</div>'})}).addTo(pm);if(z)pm.setView([a,b],16)};
 if(hasPos(s))put(s.lat,s.lng);pm.on('click',e=>put(e.latlng.lat,e.latlng.lng));
 const close=()=>{pm.remove();D.close();D.innerHTML=''};D.oncancel=e=>{e.preventDefault();close()};$('#no').onclick=close;
 const find=async()=>{const q=$('#fq').value.trim(),H=$('#hits');if(!q)return;H.textContent='찾는 중이에요.';$('#find').disabled=true;
  try{const r=await(await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=ko,ja&q='+encodeURIComponent(q))).json();if(!H.isConnected)return;
   H.innerHTML=r.map((x,i)=>`<button type="button" data-i="${i}">${esc(x.display_name)}</button>`).join('')||'<p class="soft">못 찾았어요. 일본어나 영어 이름으로 찾거나 지도를 눌러 주세요.</p>';
   H.querySelectorAll('button').forEach(b=>b.onclick=()=>{const x=r[b.dataset.i];put(+x.lat,+x.lon,1);if(!$('#fn').value.trim())$('#fn').value=x.name||q;if(!$('#fg').value.trim())$('#fg').value=q;H.innerHTML=''})}
  catch{if(H.isConnected)H.innerHTML='<p class="soft">연결이 안 돼요. 지도를 눌러 위치를 정해도 돼요.</p>'}
  setTimeout(()=>{const b=$('#find');if(b)b.disabled=false},1000)};
 $('#find').onclick=find;$('#fq').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();if(!$('#find').disabled)find()}};
 $('#fp').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{s.photo=await shrink(f);if($('#ph'))ph()}catch{toast('이 사진은 열 수 없어요.')}};
 if(old)$('#del').onclick=()=>{close();sel=null;change(()=>{S.days[day].stops=S.days[day].stops.filter(x=>x.id!=id)},'장소를 지웠어요')};
 D.querySelector('form').onsubmit=e=>{e.preventDefault();const n=$('#fn').value.trim();if(!n){toast('이름을 적어 주세요.');$('#fn').focus();return}
  Object.assign(s,{name:n,time:$('#ft').value.trim(),memo:$('#fm').value.trim(),stat:$('#fs').value,q:$('#fg').value.trim()});const to=+$('#fd').value,from=day;
  const done=change(()=>{const a=S.days[from].stops,i=a.findIndex(x=>x.id==s.id);if(i>=0&&to==from)a[i]=s;else{if(i>=0)a.splice(i,1);S.days[to].stops.push(s)}});
  if(done){close();day=to;sel=s.id;draw();toast('저장했어요')}}}
// ── 준비물
function pack(){const l=S.pack.filter(p=>!p.on).length;
 $('#app').innerHTML=`<header><h1>${!S.pack.length?'챙길 것을<br>적어 보세요':l?`챙길 것이<br>${l}개 남았어요`:'모두<br>챙겼어요'}</h1></header><div class="wrap">${S.pack.length?`<section class="card" style="padding-block:8px">
 ${S.pack.map(p=>`<div class="chk"><label><input type="checkbox" data-pk="${esc(p.id)}" ${p.on?'checked':''}><span>${esc(p.t)}</span></label><button class="x" data-pd="${esc(p.id)}" aria-label="${esc(p.t)} 지우기">×</button></div>`).join('')}</section>`:''}</div><div class="cta"><button class="btn wide" data-pn>추가하기</button></div>`}
function addPack(){sheet(`<h2>챙길 것 추가</h2><label class="f">챙길 것이나 할 일<input id="pi" type="text" maxlength="80" enterkeyhint="done"></label><div class="row"><button type="button" class="btn alt" id="no">취소</button><button class="btn">추가</button></div>`,()=>{const t=$('#pi').value.trim();if(!t){toast('챙길 것을 적어 주세요.');return false}return change(()=>S.pack.unshift({id:uid(),t,on:false}))});$('#pi').focus()}
// ── 가계부
const COL={'식비':'#12a594','쇼핑':'#2272eb','교통':'#f59f0a','숙소':'#8b5cf6','기타':'#6b7684'};
function money(){const T=S.pays.reduce((a,p)=>a+p.y,0),C=CAT.map(c=>[c,S.pays.filter(p=>p.c==c).reduce((a,p)=>a+p.y,0)]).filter(c=>c[1]).sort((a,b)=>b[1]-a[1]);
 $('#app').innerHTML=`<header><h1>가계부</h1></header><div class="wrap"><section class="card sum"><p class="soft">지금까지 쓴 돈</p><p class="big">${yen(T)}</p>${S.rate>0?`<p class="soft">약 ${Math.round(T*S.rate/100).toLocaleString('ko-KR')}원</p>`:''}<button class="rate" data-rate>${S.rate>0?`100엔 = ${S.rate}원, 환율 바꾸기`:'환율 넣고 원화로 보기'}</button>${C.length?`<div class="stack" aria-hidden="true">${C.map(([c,n])=>`<i style="flex:${n} 1 0;background:${COL[c]}"></i>`).join('')}</div>`:''}${C.map(([c,n])=>`<div class="lg"><span><i style="background:${COL[c]}"></i>${c}</span><b>${yen(n)}</b></div>`).join('')}</section>
 ${S.days.map((d,i)=>{const P=S.pays.filter(p=>p.d==d.date);return P.length?`<section class="card"><div class="hd"><h2>${i+1}일차 ${md(d.date)}</h2><span class="soft">${yen(P.reduce((a,p)=>a+p.y,0))}</span></div>`+P.map(p=>`<button class="pay" data-pay="${esc(p.id)}"><span><b>${esc(p.m||p.c)}</b><br><span class="soft">${esc(p.c)}</span></span><b>${yen(p.y)}</b></button>`).join('')+'</section>':''}).join('')||'<p class="empty">아직 적은 돈이 없어요.</p>'}</div><div class="cta"><button class="btn wide" data-pay="">쓴 돈 적기</button></div>`}
const num=v=>{const n=Number(String(v).replace(/[,\s]/g,''));return Number.isFinite(n)&&n>0&&n<1e8?n:0};
function sheet(html,ok){const D=$('#sheet'),close=()=>{D.close();D.innerHTML=''};D.innerHTML=`<form>${html}</form>`;D.oncancel=e=>{e.preventDefault();close()};D.showModal();$('#no').onclick=close;D.querySelector('form').onsubmit=e=>{e.preventDefault();if(ok()!==false)close()};return close}
function editPay(id){const p=S.pays.find(x=>x.id==id)||{id:uid(),d:S.days[day].date,c:'식비',m:'',y:''},old=p.y!=='';
 const close=sheet(`<h2>${old?'쓴 돈 수정':'쓴 돈 적기'}</h2><label class="f">금액(엔)<input id="py" inputmode="numeric" maxlength="11" value="${p.y}"></label><label class="f">내용<input id="pm" type="text" maxlength="80" value="${esc(p.m)}"></label><div class="two"><label class="f">종류<select id="pc">${CAT.map(c=>`<option ${c==p.c?'selected':''}>${c}</option>`).join('')}</select></label><label class="f">날짜<select id="pd">${S.days.map((d,i)=>`<option value="${d.date}" ${d.date==p.d?'selected':''}>${i+1}일차 ${md(d.date)}</option>`).join('')}</select></label></div><div class="row"><button class="btn">저장</button><button type="button" class="btn alt" id="no">취소</button>${old?'<button type="button" class="btn alt" id="del">삭제</button>':''}</div>`,()=>{const y=Math.round(num($('#py').value));if(!y){toast('금액을 숫자로 적어 주세요.');return false}const n={id:p.id,y,m:$('#pm').value.trim(),c:$('#pc').value,d:$('#pd').value};return change(()=>{const i=S.pays.findIndex(x=>x.id==p.id);i<0?S.pays.push(n):S.pays[i]=n})});
 $('#py').focus();if(old)$('#del').onclick=()=>{close();change(()=>{S.pays=S.pays.filter(x=>x.id!=p.id)},'내역을 지웠어요')}}
const editRate=()=>sheet(`<h2>환율</h2><label class="f">100엔은 몇 원인가요?<input id="rt" inputmode="decimal" maxlength="8" value="${S.rate||''}"></label><p class="soft">자동으로 바뀌지 않아요. 비우면 원화는 보이지 않아요.</p><div class="row"><button class="btn">저장</button><button type="button" class="btn alt" id="no">취소</button></div>`,()=>change(()=>{S.rate=num($('#rt').value)}));
// ── 더보기
function more(){const alone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 $('#app').innerHTML=`<header><h1>더보기</h1></header><div class="wrap">
 ${alone?'':'<section class="card"><h2>홈 화면에 추가하기</h2><p class="memo" style="margin-top:6px">사파리의 공유 버튼을 누르고 "홈 화면에 추가"를 골라요. 추가한 다음에는 홈 화면 아이콘으로만 열어 주세요. 사파리와 저장 공간이 따로라 적은 내용이 이어지지 않아요.</p></section>'}
 <section class="card"><h2>백업</h2><p class="soft" style="margin:4px 0 12px">적은 내용은 이 기기에만 있어요. 앱을 지우면 함께 사라지니 여행 전에 백업해 두세요.</p>
 <p class="row"><button class="btn" id="out">백업 파일 만들기</button><button class="btn alt" id="in">백업 불러오기</button><input type="file" id="inf" accept=".json,application/json" hidden></p></section><section class="card" style="padding-block:6px">
 <details><summary>모두 비우기</summary><p>일정, 준비물, 가계부가 모두 지워져요. 먼저 백업 파일을 만들어 두세요.</p><p><button class="btn alt" id="reset">모두 비우기</button></p></details>
 <details><summary>인터넷이 없을 때</summary><p>일정, 준비물, 가계부는 그대로 열려요. 지도는 전에 본 곳만 보이고, 장소 찾기는 안 돼요.</p></details>
 <details><summary>바깥으로 나가는 정보</summary><p>장소 찾기에 적은 말과 지금 보는 지도의 위치는 OpenStreetMap으로 가요. 메모, 사진, 가계부는 보내지 않아요.</p></details>
 ${(Array.isArray(S.credits)?S.credits:[]).filter(c=>/^https:/.test(c.u)&&(!c.w||/^https:/.test(c.w))).length?`<details><summary>사진 출처</summary><p>${S.credits.filter(c=>/^https:/.test(c.u)&&(!c.w||/^https:/.test(c.w))).map(c=>`<a href="${esc(c.u)}" target="_blank" rel="noopener">${esc(c.c)}</a> (${esc(c.by)}, ${c.w?`<a href="${esc(c.w)}" target="_blank" rel="noopener">${esc(c.l)}</a>`:esc(c.l)})`).join(' · ')}. 크기를 줄였고 화면에서 가장자리가 잘려 보여요.</p></details>`:""}</section></div>`;
 $('#out').onclick=async()=>{const f=new File([JSON.stringify(S)],`tobeol-${today()}.json`,{type:'application/json'});
  if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]});return}catch(e){if(e.name=='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
 $('#in').onclick=()=>$('#inf').click();
 $('#inf').onchange=async e=>{const f=e.target.files[0];if(!f)return;let o;try{o=JSON.parse(await f.text())}catch{}if(!okState(o)){toast('이 앱의 백업 파일이 아니에요.');return}change(()=>{S=o;day=0;sel=null},'백업을 불러왔어요')};
 $('#reset').onclick=()=>change(()=>{S=clone(SEED);day=0;sel=null},'모두 비웠어요')}
function draw(){if(map){map.remove();map=null}day=Math.min(day,S.days.length-1);({plan,pack,money,more})[tab]();
 document.body.classList.toggle('has-cta',!!$('.cta'));$('#tabs').innerHTML=TABS.map(([k,n,p])=>`<button data-tab="${k}" ${k==tab?'aria-current="page"':''}>${ico(p)}${n}</button>`).join('')}
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;if(q('dialog'))return;
 if(b=q('[data-tab]')){tab=b.dataset.tab;draw();scrollTo(0,0)}
 else if(b=q('[data-day]')){day=+b.dataset.day;sel=null;draw();scrollTo(0,0)}
 else if(q('[data-new]'))editStop();else if(q('[data-pn]'))addPack();
 else if(q('[data-open]'))detail(q('.item').dataset.id);
 else if(b=q('[data-pd]'))change(()=>{S.pack=S.pack.filter(p=>p.id!=b.dataset.pd)},'항목을 지웠어요');
 else if(b=q('[data-pay]'))editPay(b.dataset.pay);else if(q('[data-rate]'))editRate()});
document.addEventListener('change',e=>{const k=e.target.dataset.pk;if(k)change(()=>{const p=S.pack.find(p=>p.id==k);p.on=!p.on})});
draw();
if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.storage?.persist?.().catch(()=>{});
}
