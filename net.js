/* 도형 숨바꼭질: 같이하기 (방 코드로 연결). 방장 기기가 심판을 본다.
   학생 기기 → 방장: join, me, shot, whistle, ready / 방장 → 모두: room, start, pos, hunt, found, splat, peek, end */
window.Net=function(G){
const PRE='dohyeong-sumbakkokjil-v33themes-',MAX=30,now=()=>performance.now(),num=(v,a,b)=>{v=+v;return v>=a&&v<=b?v:v>b?b:a},r2=v=>Math.round(v*100)/100;
const clean=s=>String(s??'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,8)||'친구';
let peer=null,host=false,conn=null,myId=0,players=new Map(),nextId=1,phase='lobby',until=0,opts=null,lastMe='',lastAll=0,lastHost=0,hintAt=0,timer=null,code='',playing=false,nick='',again=0,token=0,lastTick=0;
const send=(c,m)=>{try{if(c&&c.open)c.send(m)}catch(e){}};
const all=(m,not)=>{for(const p of players.values())if(p.c&&p.id!=not)send(p.c,m)};
const list=()=>[...players.values()].map(p=>({id:p.id,name:p.name,role:p.role,watch:p.watch}));
// 남의 기기에서 온 값은 범위를 확인하고 쓴다
// Each record is six hex color digits, one width index and four hex bytes.
const validLines=s=>typeof s==='string'&&s.length<=180&&/^(?:[0-9a-fA-F]{6}[012][0-9a-fA-F]{8})*$/.test(s)?s:'';
const unpackPart=a=>({x:num(a[0],-27,27),y:num(a[1],0,14),z:num(a[2],-27,27),s:Math.round(num(a[3],-1,7)),hex:/^#[0-9a-f]{6}$/i.test(a[4])?a[4]:'#ffffff',p:Math.round(num(a[5],0,2)),k:Math.round(num(a[6],0,2)),yaw:num(a[7],-1e4,1e4),mv:a[8]?1:0,dock:Number.isInteger(a[9])&&a[9]>0&&a[9]<=41?a[9]:0,roll:Math.round(num(a[10]||0,0,23)),lines:validLines(a[11])});
const packPart=s=>[r2(s.x),r2(s.y),r2(s.z),s.s,s.hex,s.p,s.k,r2(s.yaw),s.mv?1:0,s.dock||0,s.roll||0,s.lines||''];
const state=a=>({...unpackPart(a),pair:Array.isArray(a[12])?unpackPart(a[12]):null});
const pack=s=>[...packPart(s),s.pair?packPart(s.pair):null];

/* ----- 방장 ----- */
function ingest(p,a){
 const next=state(a);
 if(next.pair&&(p.role!='hide'||next.s<0||next.s!==next.pair.s||G.gap(next,next.pair)>3.025))return;
 for(const d of [next,next.pair]){
 if(!d?.dock)continue;
 const busy=d.dock!==41&&([...players.values()].some(q=>q!==p&&q.role=='hide'&&(q.st?.dock===d.dock||q.st?.pair?.dock===d.dock))||next.pair?.dock===next.dock);
 if(p.role!='hide'||!G.acceptDock(d)||busy){
 if(p.c)send(p.c,{t:'busy',id:d.dock});else G.rejectDock(d.dock);
 return
 }}
 p.st=next;p.dirty=true
}
function hostMsg(p,m){if(!m||typeof m!='object')return;p.seen=now();
 if(m.t=='me'&&Array.isArray(m.a)){ingest(p,m.a)}
 if(m.t=='ready'&&phase=='prep'){p.ready=true;checkReady()}
 if(m.t=='whistle'&&phase=='hunt'&&p.role=='hide'&&now()-(p.wh||0)>5000){p.wh=now();peek(p,true)}
 if(m.t=='shot'&&phase=='hunt'&&p.role=='seek'&&now()-(p.shot||0)>350){p.shot=now();
  if(Array.isArray(m.q)){const q=m.q.slice(0,9).map(v=>num(v,-60,60)),h=/^#[0-9a-f]{6}$/i.test(m.h)?m.h:'#ff3f7f',s={t:'splat',q,h};all(s,p.id);if(p.id!=myId)G.splat(q,h)}
  const v=players.get(m.id);if(v&&v.role=='hide'&&!v.found){p.hits++;v.found=true;v.role='seek';v.at=Math.round((opts.hunt*1000-(until-now()))/1000);const f={t:'found',id:v.id,by:p.id};all(f);G.found(v.id,p.id,left());if(!left())finish()}}}
const left=()=>[...players.values()].filter(p=>p.role=='hide').length;
function peek(p,sound){const m={t:'peek',id:p.id,s:sound?1:0};all(m);G.peek(p.id,sound)}
function checkReady(){if([...players.values()].filter(p=>p.role=='hide').every(p=>p.ready))until=Math.min(until,now()+1500)}
function roomChanged(){const m={t:'room',l:list(),phase};all(m);G.room(list(),myId,host,code,phase)}
function drop(p){if(!players.has(p.id))return;players.delete(p.id);try{p.c.close()}catch(e){}G.gone(p.id);all({t:'gone',id:p.id});roomChanged();if(phase=='hunt'||phase=='prep'){if(!left()||![...players.values()].some(q=>q.role=='seek'))finish()}}
function accept(c){let p=null;c.on('data',m=>{if(!p){if(!m||m.t!='join')return;if(phase=='prep'||phase=='hunt')return send(c,{t:'no',why:'게임이 진행 중이에요. 이번 판이 끝나면 다시 들어오세요.'});if(players.size>=MAX)return send(c,{t:'no',why:'방이 가득 찼어요.'});p={id:nextId++,name:clean(m.name),c,role:'watch',watch:false,turns:0,seen:now()};players.set(p.id,p);send(c,{t:'hi',id:p.id,phase});roomChanged();return}hostMsg(p,m)});
 c.on('close',()=>p&&drop(p));c.on('error',()=>p&&drop(p))}
function begin(o){opts=o;const A=[...players.values()],on=A.filter(p=>!p.watch);if(on.length<2)return'두 명 이상 모여야 시작할 수 있어요.';
 // 술래를 적게 해 본 사람부터 술래
 const n=Math.max(1,Math.min(on.length-1,o.seekers));on.map(p=>[p,p.turns+Math.random()*.9]).sort((a,b)=>a[1]-b[1]).forEach(([p],i)=>{p.role=i<n?'seek':'hide';if(i<n)p.turns++});
 A.forEach(p=>{if(p.watch)p.role='watch';p.found=p.ready=false;p.original=p.role;p.at=p.hits=p.bonus=p.lookMs=p.cool=p.shot=p.wh=0;p.st=null;p.nextPeek=now()+o.prep*1000+rnd(9,20)*1000});
 lastMe="";phase='prep';until=now()+o.prep*1000;hintAt=until+15000;const roles=A.map(p=>[p.id,p.role]),props=G.make(o.map);
 for(const p of A)if(p.c)send(p.c,{t:'start',map:o.map,props,roles,left:o.prep,ink:o.ink,scan:o.scan,quiz:!!o.quiz});G.start({map:o.map,roles,left:o.prep,ink:o.ink,scan:o.scan,quiz:!!o.quiz},myId,true);G.room(list(),myId,host,code,phase);return''}
const rnd=(a,b)=>a+Math.random()*(b-a);
let judgeT=0;
function hunt(){phase='hunt';judgeT=now();hintAt=judgeT+15000;
for(const p of players.values()){p.nextPeek=judgeT;p.lastPeek=judgeT}
until=now()+opts.hunt*1000;all({t:'hunt',left:opts.hunt});G.hunt(opts.hunt);posAll(true)}
function finish(){if(phase=='end'||phase=='lobby')return;phase='end';const s=[...players.values()].filter(p=>p.role=='hide').map(p=>p.id);const rows=[...players.values()].filter(p=>!p.watch).map(p=>[p.id,p.original=='hide'?(p.found?p.at:Math.min(opts.hunt,Math.max(0,Math.round(opts.hunt-(until-now())/1000)))):-1,p.bonus,p.hits]);
 all({t:'end',s,rows});G.end(s,true,rows)}
function posAll(full){const P=[...players.values()].filter(p=>p.st&&p.role!='watch'&&(full||p.dirty)),l=Math.max(0,r2((until-now())/1000));
 for(const q of players.values())if(q.c){const a=P.filter(p=>p.id!=q.id&&!(phase=='prep'&&q.role!='hide')).map(p=>[p.id,p.role,...pack(p.st)]);if(a.length||full)send(q.c,{t:'pos',a,l})}
 for(const p of P){if(p.id!=myId&&!(phase=='prep'&&players.get(myId).role!='hide'))G.pos(p.id,p.role,p.st);p.dirty=false}}
// 이 기기가 잠깐 멈췄던 것이면 상대가 끊긴 것으로 보지 않는다
const paused=t=>{const g=t-lastTick;lastTick=t;return g>3000};
function hostTick(){const t=now(),me=players.get(myId);if(!me)return;if(paused(t))for(const p of players.values())p.seen=t;
 for(const p of[...players.values()])if(p.c&&t-p.seen>20000)drop(p);
 if(phase=='prep'||phase=='hunt'){const s=pack(G.mine()),k=JSON.stringify(s);if(k!=lastMe){lastMe=k;ingest(me,s)}G.clock((until-t)/1000);const full=t-lastAll>2500;if(full)lastAll=t;posAll(full);
  if(phase=='prep'&&t>until)hunt();else if(phase=='hunt'){const H=[...players.values()].filter(p=>p.role=='hide');if(t-judgeT>=250){
 const delta=Math.min(400,t-judgeT);judgeT=t;
 const seekers=[...players.values()].filter(p=>p.role=='seek'&&p.st);
 for(const p of H){if(!p.st)continue;
 const q=G.disguise(p.st),gap=q>=.9?Infinity:q>=.7?35000:q>=.4?22000:12000;
 if(t-p.lastPeek>=gap){p.lastPeek=t;peek(p,false)}
 if(t<p.cool)continue;
 let val=0;for(const a of seekers)val=Math.max(val,G.risk(a.st,p.st));
 p.lookMs=val?p.lookMs+delta:0;
 if(p.lookMs>=3000){p.lookMs=0;p.bonus+=val;p.cool=t+10000;if(p.c)send(p.c,{t:'bonus',n:val});else G.bonus(val)}
 }}
   if(t>hintAt&&H.length){hintAt=t+16000;const candidates=H.filter(p=>p.st&&(until-t<20000||G.disguise(p.st)<.9));if(candidates.length)peek(candidates[Math.random()*candidates.length|0],true)}if(t>until)finish()}}
 else if(t-lastAll>3000){lastAll=t;all({t:'beat'})}}

/* ----- 학생 ----- */
function clientMsg(m){if(!m||typeof m!='object')return;lastHost=now();
 if(['hunt','pos','found','splat','peek','end'].includes(m.t)&&!playing)return;
 if(m.t=='busy'&&playing)G.rejectDock(m.id);if(m.t=='hi'){again=0;playing=false;myId=m.id;phase=m.phase;G.joined(code)}
 if(m.t=='no')stop(String(m.why||'들어갈 수 없어요.').slice(0,60));
 if(m.t=='kick')stop('방장이 방에서 내보냈어요.');
 if(m.t=='room'&&Array.isArray(m.l)){phase=m.phase;players=new Map(m.l.slice(0,MAX+1).map(p=>[+p.id,{id:+p.id,name:clean(p.name),role:p.role,watch:!!p.watch}]));G.room(list(),myId,false,code,phase)}
 if(m.t=='start'&&Array.isArray(m.props)&&Array.isArray(m.roles)){phase='prep';playing=true;lastMe='';for(const[i,r]of m.roles){const p=players.get(i);if(p)p.role=r}
  const props=m.props.slice(0,400).map(d=>{const s=state([d[0],0,d[1],d[3],d[4],d[5],d[6],d[7],0]);return[s.x,s.z,num(d[2],0,8),Math.max(0,s.s),s.hex,s.p,s.k,s.yaw]});G.start({map:Math.round(num(m.map,0,G.maps-1)),props,roles:m.roles,left:num(m.left,1,600),ink:[3,5,8].includes(m.ink)?m.ink:5,scan:!!m.scan,quiz:!!m.quiz},myId,false)}
 if(m.t=='hunt'){phase='hunt';G.hunt(num(m.left,1,1200))}
 if(m.t=='pos'&&Array.isArray(m.a)){if(phase=='prep'||phase=='hunt')G.clock(num(m.l,0,1200));for(const a of m.a)if(players.has(a[0])&&a[0]!=myId){const r=a[1]=='seek'?'seek':'hide';G.pos(a[0],r,state(a.slice(2)))}}
 if(m.t=='found'){const p=players.get(m.id);if(p){p.role='seek';G.found(m.id,m.by,left())}}
 if(m.t=='splat'&&Array.isArray(m.q)&&m.q.length==9)G.splat(m.q.map(v=>num(v,-60,60)),/^#[0-9a-f]{6}$/i.test(m.h)?m.h:'#ff3f7f');
 if(m.t=='bonus'&&playing)G.bonus(num(m.n,0,20));if(m.t=='peek'&&players.has(m.id))G.peek(m.id,!!m.s);
 if(m.t=='gone'){G.gone(m.id);players.delete(m.id)}
 if(m.t=='end'&&Array.isArray(m.s)){phase='end';playing=false;G.end(m.s.filter(i=>players.has(i)),false,Array.isArray(m.rows)?m.rows.slice(0,MAX):[])}}
function clientTick(){if(!conn)return;const t=now();if(paused(t)&&lastHost)lastHost=t;if(lastHost&&t-lastHost>20000)return lost('방장과 연결이 끊겼어요.');
 const play=phase=='prep'||phase=='hunt',s=play?pack(G.mine()):null,k=JSON.stringify(s);if(play&&k!=lastMe||t-lastAll>3000){lastMe=k;lastAll=t;send(conn,s?{t:'me',a:s}:{t:'beat'})}}

/* ----- 연결 ----- */
const WHY={'peer-unavailable':'그 코드의 방이 없어요. 숫자를 다시 확인해 주세요.','browser-incompatible':'이 브라우저에서는 같이하기를 쓸 수 없어요. 크롬이나 사파리로 열어 주세요.'};
function open(id,ready){if(window.claude)return G.fail('클로드 화면 안에서는 기기끼리 연결할 수 없어요. 게임 파일을 GitHub Pages에 올린 주소로 열면 돼요.');
 if(!window.Peer)return G.fail('연결 파일(netlib.js)을 불러오지 못했어요.');leave();const p=peer=new window.Peer(id,window.PEER_OPTS||{});let ok=false;
 const slow=setTimeout(()=>{if(!ok&&peer==p)stop('연결 서버에 닿지 않아요. 학교 인터넷이 막고 있을 수 있어요.')},15000);
 p.on('open',()=>{if(peer!=p)return;if(!ok){ok=true;clearTimeout(slow);ready(p)}});p.on('disconnected',()=>{if(peer==p&&ok&&!p.destroyed)setTimeout(()=>{try{if(peer==p&&p.disconnected&&!p.destroyed)p.reconnect()}catch(e){}},2000)});
 p.on('error',e=>{if(peer!=p)return;if(e.type=='unavailable-id'&&!ok){clearTimeout(slow);return create(G.name(),G.watch())}if(ok&&host)return;clearTimeout(slow);if(ok&&conn&&conn.open)return;stop(again?'방이 닫혔어요.':WHY[e.type]||'연결하지 못했어요. 인터넷을 확인하고 다시 해 주세요.')})}
function create(name,watch){const c=String(10000+Math.random()*90000|0);open(PRE+c,p=>{host=true;code=c;phase='lobby';myId=nextId++;players.set(myId,{id:myId,name:clean(name),role:'watch',watch:!!watch,turns:0});p.on('connection',accept);timer=setInterval(hostTick,110);G.joined(code);roomChanged()})}
function join(c,name){nick=name;c=String(c).replace(/\D/g,'');if(c.length!=5)return G.fail('방 코드 숫자 5개를 넣어 주세요.');open(undefined,p=>{code=c;conn=p.connect(PRE+c,{reliable:true,serialization:'json'});const k=conn,w=setTimeout(()=>{if(conn==k&&!lastHost)stop('방에 연결하지 못했어요. 같은 와이파이인지 확인해 주세요.')},15000);
  k.on('open',()=>{send(k,{t:'join',name:clean(name)})});k.on('data',m=>{clearTimeout(w);if(conn==k)clientMsg(m)});k.on('close',()=>{clearTimeout(w);if(conn==k)lost('방이 닫혔어요.')});timer=setInterval(clientTick,110)})}
// 뜻하지 않게 끊기면 두 번까지 저절로 다시 들어간다
function lost(why){const c=code,n=nick;if(!c||again>=2)return stop(why);again++;leave();G.fail('연결이 끊겨서 다시 들어가는 중이에요...');const k=token;setTimeout(()=>{if(k==token&&!peer)join(c,n)},1200)}
function leave(){token++;lastTick=now();clearInterval(timer);const p=peer;peer=conn=null;host=false;players=new Map();nextId=1;phase='lobby';lastMe='';lastHost=lastAll=0;code='';playing=false;if(p)try{p.destroy()}catch(e){}}
function stop(why){again=0;leave();G.fail(why)}
addEventListener('pagehide',()=>peer&&peer.destroy());
return{create,join,leave,begin,get on(){return!!peer},get host(){return host},name:i=>players.get(i)?.name||'친구',role:i=>players.get(i)?.role,left,
 kick(i){const p=players.get(i);if(host&&p&&p.c){send(p.c,{t:'kick'});setTimeout(()=>drop(p),200)}},setWatch(v){const p=players.get(myId);if(host&&p){p.watch=v;roomChanged()}},
 toHost(m){host?hostMsg(players.get(myId),m):send(conn,m)},
 back(){if(host){phase='lobby';for(const p of players.values())p.role='watch';roomChanged()}}}};
