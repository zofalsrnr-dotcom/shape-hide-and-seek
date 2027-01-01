/* 도형 숨바꼭질: 맵 설계도. 숫자는 미터, 가운데가 (0,0), 한 변은 54m */
window.HALF=27;
// 구역 색: [바닥, 벽, 도형 색들, 도형 종류, 무늬]
window.MAPS=[
 {name:'블록 놀이방',look:0,plan:'play',spawn:[0,0,.785],view:[0,0,.82],z:[
  ['#f6bfa6','#e0644a',['#d93a26','#f39a2e','#fff0d8'],[5,7],[0,1]],
  ['#a9d6f0','#3b86c8',['#1f5fae','#56bde6','#ffffff'],[1,6],[0,2]],
  ['#fbe08a','#e5a82a',['#f2b705','#e8702a','#7a4a21'],[2,5,0],[0,1]],
  ['#b4e0a4','#4f9d55',['#2c7a3f','#8ccf4d','#f6f2c4'],[3,4,7],[0,2]]]},
 {name:'박물관',look:3,plan:'museum',spawn:[6.5,8,.7],view:[5.5,7,.62],z:[
  ['#d5e0c8','#7f9a6a',['#5c7d4a','#c9b26b','#efe6cc'],[0,1,7],[0,2]],
  ['#bfcbe6','#3c4f86',['#26366b','#e8edf7','#f08a3c'],[6,4],[0,1]],
  ['#f1dcdc','#c9485b',['#d8334a','#f4c531','#ffffff'],[5,2,3],[0,1,2]],
  ['#eadcc3','#b98a4e',['#a8622f','#d9a441','#f1e3c6'],[3,5,1],[0,1]]]},
 {name:'피라미드 안',look:4,plan:'pyramid',spawn:[14,0,1.57],view:[14,2.4,1.32],z:[
  ['#dcb878','#c2914c',['#d9a22b','#8f5a24','#f3d98a'],[1,0],[0,1]],
  ['#b9b08e','#8b8a72',['#1f4f9e','#3f9ac2','#ecdcae'],[4,6],[0,2]],
  ['#d3a079','#a8623c',['#a63d22','#dd7a3a','#f0d3a0'],[5,2,7],[0,1]],
  ['#a9b890','#6c8560',['#1f7a5c','#63b58a','#efe2b0'],[3,0,6],[0,2]]]},
 {name:'사막 유적',look:1,plan:'play',spawn:[0,0,.785],view:[0,0,.82],z:[
  ['#ecc48c','#c98d4e',['#b8763a','#e0ab66','#8c5227'],[1,5],[0,1]],
  ['#e3b7a0','#b5583e',['#9c3f2b','#d9825f','#f0d5b8'],[2,0],[0,1]],
  ['#dcd2a4','#8f9a55',['#6f7d3a','#b9c06d','#f4ebc3'],[3,4],[0,2]],
  ['#a8d4cf','#2f8f8b',['#1d6f70','#58b9b0','#f2e2b6'],[7,6,5],[0,2]]]},
 {name:'사탕 나라',look:2,plan:'play',spawn:[0,0,.785],view:[0,0,.82],z:[
  ['#ffd3e2','#ee6f9f',['#e0407f','#ff9dc0','#ffffff'],[6,7],[1,2]],
  ['#d9ccf7','#8c6bd6',['#6b46c1','#b79bf0','#fff3b0'],[1,4],[0,1]],
  ['#c4f0e2','#3fb795',['#1f9c7c','#83e0c3','#ffffff'],[2,5],[1,0]],
  ['#ffe6b3','#f09a3e',['#e8792b','#ffc04d','#7a3b1d'],[3,0,7],[0,2]]]}];

/* c: 게임이 넘겨주는 도구
   c.box(x0,x1,z0,z1,y0,y1,색)  부딪히는 상자
   c.stairs(x0,x1,z0,z1,방향,꼭대기 높이,색)  1m마다 한 칸
   c.surf(구역,x0,x1,z0,z1,y,개수)  도형을 올려둘 윗면
   c.keep(x0,x1,z0,z1,y)  길이라서 비워둘 곳 */
window.Plans=function(T,A){
const PI=Math.PI,H=27,{Decor,rbox,cyl,ball,tube,mesh,std,paint,seeded}=A,S=[[-1,-1,0],[1,-1,1],[-1,1,2],[1,1,3]];
const TRIM=['#fff7ea','#f3dcae','#ffffff','#ffffff','#e8c27c'],pick=a=>a[Math.random()*a.length|0];
const R=(c,sx,sz,x0,x1,z0,z1,...r)=>c.box(Math.min(sx*x0,sx*x1),Math.max(sx*x0,sx*x1),Math.min(sz*z0,sz*z1),Math.max(sz*z0,sz*z1),...r);
const keep=(c,sx,sz,x0,x1,z0,z1,y=0)=>c.keep(Math.min(sx*x0,sx*x1),Math.max(sx*x0,sx*x1),Math.min(sz*z0,sz*z1),Math.max(sz*z0,sz*z1),y);
const surf=(c,q,sx,sz,x0,x1,z0,z1,y,n)=>c.surf(q,Math.min(sx*x0,sx*x1),Math.max(sx*x0,sx*x1),Math.min(sz*z0,sz*z1),Math.max(sz*z0,sz*z1),y,n);
function outer(c,h,trim){for(const[sx,sz,q]of S){const hex=c.z[q][1];R(c,sx,sz,0,H+.5,H,H+.5,0,h,hex);R(c,sx,sz,H,H+.5,0,H+.5,0,h,hex)}
 for(const v of[0,1])for(const s of[-1,1]){const P=(a,b)=>v?[b,a]:[a,b],[x,z]=P(0,s*(H+.2)),[bx,bz]=P(0,s*(H-.06));c.D.add(rbox(v?.9:55.6,.26,v?55.6:.9,.1),trim,x,h+.08,z,{kind:'gloss'});c.D.add(rbox(v?.08:53.8,.34,v?53.8:.08,.03),trim,bx,.17,bz)}}
// 모서리 2층, 계단, 이어주는 길
function decks(c,trim,o={}){const Y=3.2;for(const[sx,sz,q]of S){const hex=c.z[q][1];
  R(c,sx,sz,17,H,17,H,Y-.4,Y,hex);c.stairs(sx>0?24:-27,sx>0?27:-24,Math.min(sz*11,sz*17),Math.max(sz*11,sz*17),sz>0?'+z':'-z',Y,hex);
  if(!o.rooms)for(const[x,z]of[[17.4,17.4],[17.4,23.4]]){R(c,sx,sz,x-.35,x+.35,z-.35,z+.35,0,Y-.4,c.z[q][2][0]);c.D.add(rbox(1.1,.25,1.1,.08),trim,sx*x,.12,sz*z);c.D.add(rbox(1.1,.25,1.1,.08),trim,sx*x,Y-.5,sz*z)}
  // 난간
  rail(c,trim,[sx*17.12,Y,sz*17.1],[sx*23.9,Y,sz*17.1],o.rail);rail(c,trim,[sx*17.12,Y,sz*17.1],[sx*17.12,Y,sz*23.9],o.rail);
  surf(c,q,sx,sz,17.5,26.5,18.2,23.6,Y,7);surf(c,q,sx,sz,19,26.5,23.6,26.5,Y,3);
  keep(c,sx,sz,23,27,7.5,11.5);keep(c,sx,sz,23.6,27,17,19.2,Y);keep(c,sx,sz,17,19,23.4,27,Y)}
 for(const s of[-1,1]){const e=o.gap||0;for(const a of e?[-1,1]:[0]){const x0=a?Math.min(a*e,a*17):-17,x1=a?Math.max(a*e,a*17):17;c.box(x0,x1,Math.min(s*24,s*27),Math.max(s*24,s*27),Y-.4,Y,trim);rail(c,trim,[x0,Y,s*24.1],[x1,Y,s*24.1],o.rail);
   for(let x=x0+4;x<x1-1;x+=6.2)if(Math.abs(x)>1.5)c.box(x-.25,x+.25,Math.min(s*24.2,s*24.7),Math.max(s*24.2,s*24.7),0,Y-.4,trim)}}}
function rail(c,hex,a,b,kind='wood'){const L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(2,Math.round(L/1.3)),ry=Math.atan2(b[0]-a[0],b[2]-a[2]),brass=kind=='brass';
 for(let i=0;i<=n;i++){const t=i/n;c.D.add(brass?cyl(.035,.035,.8,8):cyl(.07,.07,.62,10),brass?'#d8a83e':hex,a[0]+(b[0]-a[0])*t,a[1]+(brass?.4:.31),a[2]+(b[2]-a[2])*t,{kind:'gloss'})}
 for(const y of brass?[.8,.45]:[.62])c.D.add(brass?cyl(.045,.045,L,8):cyl(.09,.09,L,10),brass?'#e6b84e':hex,(a[0]+b[0])/2,a[1]+y,(a[2]+b[2])/2,{rx:PI/2,ry,kind:'gloss'})}
// 폴짝폴짝 올라가는 상자 계단
function hops(c,x,z,dx,dz,hex,trim){[.9,1.8,2.7].forEach((h,i)=>{const X=x+dx*i*1.7,Z=z+dz*i*1.7;c.box(X-.8,X+.8,Z-.8,Z+.8,0,h,hex[i%3]);c.D.add(rbox(1.7,.1,1.7,.05),trim,X,h-.04,Z,{kind:'gloss'})})}

/* ===== 놀이방, 사막, 사탕: 네 구역과 구름다리 ===== */
function play(c){const th=c.look,trim=TRIM[th],D=c.D,hh=5.4;outer(c,hh,trim);
 for(const[sx,sz,q]of S){const hex=c.z[q][1];for(const[a,b]of[[3,8],[13.5,27]]){R(c,sx,sz,a,b,0,.4,0,2.6,hex);R(c,sx,sz,0,.4,a,b,0,2.6,hex)}
  // 가운데 단상
  if(th===1){
   // Stepped sanctuary with a processional path and two banded pillars.
   for(let i=0;i<4;i++)R(c,sx,sz,8+i*.74,15-i*.74,8+i*.74,15-i*.74,0,.4*(i+1),[trim,hex,'#c08a52','#eac890'][i]);
   surf(c,q,sx,sz,10.3,12.7,10.3,12.7,1.6,2);
   for(const a of [9,14]){
    const x=sx*a,z=sz*18.2;
    R(c,sx,sz,a-.63,a+.63,17.57,18.83,0,3.9,'#dfae73');
    for(const y of [.2,3.42,3.83])D.add(rbox(1.53,.25,1.53,.05),y===3.42?'#175573':trim,x,y,z);
    D.add(cyl(.6,.74,.21,12),'#ffc449',x,4.03,z)
   }
  }else if(th===2){
   // Two offset chocolate bars separated by a walkable aisle.
   for(const [z,y] of [[9.1,.42],[13.8,.86]]){
    R(c,sx,sz,8,15,z-1.17,z+1.17,0,y-.13,'#713423');
    for(let k=0;k<4;k++)R(c,sx,sz,8.04+k*1.74,9.7+k*1.74,z-1.13,z+1.13,y-.15,y,k%2?'#ad6041':'#8b452e');
    surf(c,q,sx,sz,8.2,14.8,z-1,z+1,y,2);
   }
   for(const a of [8.8,14.2]){
    const x=sx*a,z=sz*18.5;
    R(c,sx,sz,a-.22,a+.22,18.28,18.72,0,3,trim);
    D.add(cyl(1.11,1.11,.46,32),trim,x,3.26,z,{rx:PI/2});
    const spiral=Array.from({length:49},(_,i)=>{const t=i*.28,r=.06+.019*i;return [x+r*Math.cos(t),3.26+r*Math.sin(t),z-sz*.245]});
    D.add(tube(spiral,.096,54,6),a<10?'#ed3975':'#48cbad',0,0,0,{kind:'gloss'})
   }
  }else{R(c,sx,sz,8,15,8,15,0,.42,trim);R(c,sx,sz,9,14,9,14,0,.84,hex);surf(c,q,sx,sz,9.2,13.8,9.2,13.8,.84,3)}
  keep(c,sx,sz,7,14.5,0,3.2);keep(c,sx,sz,0,3.2,7,14.5);keep(c,sx,sz,0,4,0,4);
  if(sx==sz)hops(c,sx*1.4,sz*15.2,0,sz,c.z[q][2],trim)}
 decks(c,trim);
 const Z=(x,z)=>c.z[(x>0?1:0)+(z>0?2:0)];
 for(const v of[0,1])for(const s of[-1,1]){const P=(a,b)=>v?[b,a]:[a,b];
  for(const[m,w]of[[5.5,5],[20.25,13.5]]){const[x,z]=P(s*m,0);D.add(rbox(v?.98:w+.1,.16,v?w+.1:.98,.07),trim,x,2.58,z,{kind:'gloss'});D.add(rbox(v?.92:w,.26,v?w:.92,.05),trim,x,.13,z);
   if(th==2)for(let k=-w/2+.3;k<w/2;k+=.55)for(const e of[-1,1]){const[a,b]=P(s*m+k,e*.42);D.add(ball(.24,14),trim,a,2.42-Math.abs(Math.sin(k*9))*.14,b,{s:[1,1.2+Math.abs(Math.sin(k*5))*.5,.6],kind:'gloss',ry:v?PI/2:0})}}
  for(const m of[3,8,13.5]){const[x,z]=P(s*m,0),hex=Z(x||s,z||-s)[2][0];
   if(th==1){D.add(cyl(.46,.52,2.9,10),'#e7c48a',x,1.45,z);D.add(rbox(1.25,.25,1.25),trim,x,2.98,z);D.add(rbox(1.2,.3,1.2),trim,x,.15,z)}
   else{D.add(cyl(.47,.47,2.9),th?trim:hex,x,1.45,z,{kind:'gloss'});if(th)for(let k=0;k<4;k++)D.add(new T.TorusGeometry(.47,.07,8,24),hex,x,.45+k*.68,z,{rx:PI/2+.25,kind:'gloss'});D.add(ball(.4),th?hex:trim,x,3.1,z,{kind:'gloss'})}}
  const pts=[];for(let k=0;k<=12;k++){const t=k/12*PI,[x,z]=P(s*(10.75+Math.cos(t)*2.75),0);pts.push([x,3.05+Math.sin(t)*1.5,z])}const[ax,az]=P(s*10.75,0);D.add(tube(pts,th==1?.22:.19,30),Z(ax||1,az||1)[2][1],0,0,0,{kind:th==1?'matte':'gloss'});
  if(th==1)for(let k=-26;k<=26;k+=2.4){const[a,b]=P(k,s*(H+.25));D.add(rbox(v?.8:1.1,.75,v?1.1:.8,.08),'#e2b679',a,hh+.5,b)}
  else for(let k=-25.8;k<=25.9;k+=1.15){const f=((k+25.8)%6.9)/6.9,[a,b]=P(k,s*(H-.1));D.add(new T.CircleGeometry(.32,3),pick(['#ff5a4a','#ffc531','#37a7f2','#42c173','#ff7fb3']),a,hh-.35-Math.sin(f*PI)*.45,b,{rz:-PI/2,ry:v?(s>0?-PI/2:PI/2):(s>0?PI:0),kind:'cloth'})}}
 for(const[a,b,q]of S){const x=a*(H+.7),z=b*(H+.7),k=c.z[q][2];
  if(th==0){D.add(cyl(1.7,1.8,7.4),c.z[q][1],x,3.7,z);D.add(cyl(1.95,1.95,.5),trim,x,7.4,z,{kind:'gloss'});D.add(new T.ConeGeometry(1.95,3,32),k[0],x,9.1,z,{kind:'gloss'});D.add(ball(.34),'#ffd23f',x,10.7,z,{kind:'gloss'})}
  if(th==1){D.add(rbox(3,1,3,.1),trim,x,.5,z);D.add(cyl(.85,1.35,10,4),'#e0ad6b',x,6,z,{ry:PI/4});D.add(new T.ConeGeometry(.85,1.3,4),'#ffd23f',x,11.6,z,{ry:PI/4,kind:'gloss'})}
  if(th==2){D.add(new T.ConeGeometry(2,7.4,28),'#e0a25c',x,3.6,z,{rx:PI});for(const[i,h]of[[0,7.6],[1,9.4],[2,10.8]])D.add(ball(2-i*.45,28),k[(i+1)%3],x,h,z,{kind:'gloss'});D.add(ball(.4),'#e8264a',x,12,z,{kind:'gloss'})}}
 for(let i=0;i<110;i++){const x=(Math.random()*2-1)*26,z=(Math.random()*2-1)*26;if(Math.min(Math.abs(x),Math.abs(z))<1||c.solidAt(x,z))continue;const k=pick(Z(x,z)[2]),ry=Math.random()*6;
  if(th==1)D.add(new T.IcosahedronGeometry(.05+Math.random()*.09,0),'#c99a5e',x,.04,z,{ry});else if(th==2)D.add(new T.CapsuleGeometry(.035,.14,3,6),pick(['#ff5a8a','#ffc531','#49b6f5','#5fd08a']),x,.035,z,{rz:PI/2,ry,kind:'gloss'});
  else if(i%5==0){D.add(cyl(.05,.05,.6,10),k,x,.05,z,{rz:PI/2,ry,kind:'gloss'});D.add(new T.ConeGeometry(.05,.14,10),k,x-Math.cos(ry)*.37,.05,z+Math.sin(ry)*.37,{rz:PI/2,ry})}}}

/* ===== 박물관: 공룡이 있는 큰 홀, 네 전시실, 빙 둘러 있는 2층 ===== */
const art=[0,1,2,3,4,5].map(k=>{let t;return()=>t||(t=new T.MeshStandardMaterial({roughness:.6,map:paint(256,x=>{const P=[['#f4ead2','#d8334a','#1f3f8f','#f4c531'],['#20304f','#f08a3c','#7fd0e8','#fff3d0'],['#ffffff','#111827','#e24a3b','#5aa88b'],['#f7d9c4','#7a4a8f','#ef8fa8','#2f6f73'],['#0f3d3e','#e2c275','#f5f0dc','#c85a3a'],['#e7eef7','#2f7fd1','#ffcf33','#e85a4f']][k];x.fillStyle=P[0];x.fillRect(0,0,256,256);for(let i=0;i<11;i++){x.fillStyle=P[1+i%3];const a=seeded(20,230),b=seeded(20,230),r=seeded(14,62);x.beginPath();if((i+k)%3==0)x.arc(a,b,r,0,7);else if((i+k)%3==1)x.rect(a-r,b-r*.4,r*1.6,r*.8);else{x.moveTo(a,b-r);x.lineTo(a+r,b+r*.7);x.lineTo(a-r,b+r*.7)}x.fill()}})}))});
function museum(c){const D=c.D,W='#ffffff',Y=3.6,top=11,M=c.group;outer(c,top,'#f4efe6');
 // 2층 복도
 const mz='#f3eee4';c.box(-27,27,-27,-19,Y-.4,Y,mz);c.box(-27,27,19,27,Y-.4,Y,mz);c.box(-27,-19,-19,19,Y-.4,Y,mz);c.box(19,27,-19,19,Y-.4,Y,mz);
 c.stairs(12,19,-3,3,'+x',Y,mz);c.stairs(-19,-12,-3,3,'-x',Y,mz);
 for(const s of[-1,1]){rail(c,W,[-19,Y,s*19.1],[19,Y,s*19.1],'brass');for(const e of[-1,1])rail(c,W,[s*19.1,Y,e*3.1],[s*19.1,Y,e*19],'brass');
  D.add(rbox(7.2,.03,3.4,.01),'#b3263c',s*15.6,.02,0);for(let k=0;k<7;k++)D.add(rbox(1.02,.03,3,.01),'#b3263c',s*(12.5+k),.45*(k+1)+.012,0);}
 for(const[sx,sz,q]of S){const hex=c.z[q][1],k=c.z[q][2];
  for(const[a,b]of[[10,14],[17,27]])R(c,sx,sz,0,.3,a,b,0,Y-.4,hex);R(c,sx,sz,19.4,22,0,.3,0,Y-.4,hex);R(c,sx,sz,24.6,27,0,.3,0,Y-.4,hex);
  for(const[x,z]of[[19.5,7],[19.5,13],[19.5,19.5],[13,19.5],[7,19.5]]){R(c,sx,sz,x-.35,x+.35,z-.35,z+.35,0,Y-.4,'#ffffff');for(const[y,h]of[[.2,.4],[Y-.55,.3]])D.add(rbox(1.05,h,1.05,.08),'#efe6d2',sx*x,y,sz*z);
   D.add(cyl(.26,.3,top-Y,20),'#ffffff',sx*x,(top+Y)/2,sz*z,{kind:'gloss'});D.add(cyl(.5,.28,.5,20),'#e6c36a',sx*x,top-.3,sz*z,{kind:'gloss'})}
  // 받침대 위 조각
  for(const[x,z]of[[6.5,14.5],[14.5,14.5],[14.5,6.5],[23.5,10],[10,23.5]]){R(c,sx,sz,x-.85,x+.85,z-.85,z+.85,0,.84,'#ffffff');surf(c,q,sx,sz,x-.05,x+.05,z-.05,z+.05,.84,1);D.add(rbox(.5,.16,.03,.01),'#d8a83e',sx*x,.5,sz*z+(sz>0?-.87:.87),{kind:'gloss'})}
  R(c,sx,sz,21,26,21,26,0,.42,k[2]);surf(c,q,sx,sz,21.3,25.7,21.3,25.7,.42,4);
  surf(c,q,sx,sz,4,26.4,20.4,26.4,Y,10);surf(c,q,sx,sz,20.4,26.4,4.5,18.5,Y,6);
  keep(c,sx,sz,0,3,13,18);keep(c,sx,sz,21,25.5,0,2.4);keep(c,sx,sz,17,22,0,4.5,Y);keep(c,sx,sz,9,13,0,4);keep(c,sx,sz,4,9,5,10);keep(c,sx,sz,0,26.5,19,20.6,Y);keep(c,sx,sz,19,20.6,0,26.5,Y);
  if(sx!=sz)hops(c,sx*1.3,sz*11.2,sx,0,k,'#ffffff');
  // 그림
  let n=q*3;const pic=(x,y,z,w,h,ry)=>{const o=mesh(new T.PlaneGeometry(w,h),art[n++%6](),x,y,z);o.rotation.y=ry;o.castShadow=false;M.add(o);const d=.05;D.add(rbox(w+.3,h+.3,.09,.04),n%2?'#d8a83e':'#3a2a20',x-Math.sin(ry)*d,y,z-Math.cos(ry)*d,{ry,kind:'gloss'})};
  for(const[a,y,w,h]of[[6,5.9,3,2.4],[12,6.1,2.2,2.8],[18,5.9,3.4,2.2],[23.4,6.1,2.2,2.6],[8,1.75,2.2,1.6],[15,1.75,2.4,1.6]]){pic(sx*a,y,sz*(H-.12),w,h,sz>0?PI:0);pic(sx*(H-.12),y,sz*a,w,h,sx>0?-PI/2:PI/2)}
  // 빨간 줄 울타리
  const po=[[7.6,3.6],[7.6,.4]];po.forEach(([x,z],i)=>{D.add(cyl(.05,.05,1,12),'#d8a83e',sx*x,.5,sz*z,{kind:'gloss'});D.add(ball(.09,12),'#f0c95a',sx*x,1.04,sz*z,{kind:'gloss'});D.add(cyl(.22,.25,.05,18),'#d8a83e',sx*x,.03,sz*z,{kind:'gloss'})});
  D.add(tube([[sx*7.6,.92,sz*.4],[sx*7.6,.62,sz*2],[sx*7.6,.92,sz*3.6]],.045,16,8),'#b3263c');D.add(tube([[sx*7.6,.92,sz*3.6],[sx*5,.62,sz*3.7],[sx*2.4,.92,sz*3.6]],.045,16,8),'#b3263c');D.add(cyl(.05,.05,1,12),'#d8a83e',sx*2.4,.5,sz*3.6,{kind:'gloss'});
  // 늘어뜨린 현수막
  D.add(rbox(1.9,4.6,.05,.02),hex,sx*9.5,8.2,sz*(H-.4));D.add(new T.CircleGeometry(.55,q%2?28:3),k[2],sx*9.5,8.8,sz*(H-.46),{ry:sz>0?PI:0,rz:q%2?0:PI/2,kind:'cloth'})}
 // 유리 천장
 for(let i=-27;i<=27;i+=5.4){D.add(rbox(.22,.4,54.6,.05),W,i,top+1.1,0);D.add(rbox(54.6,.3,.18,.05),W,0,top+1.1,i)}
 dino(c);
 // 매달린 행성과 로켓
 [['#f08a3c',12,-13,1.5],['#56bde6',8,-9,.8],['#e8d29a',16,-8,1.1]].forEach(([h,x,z,r],i)=>{D.add(ball(r,28),h,x,8.4-i*.5,z,{kind:'gloss'});D.add(cyl(.015,.015,4,5),'#888888',x,10.4,z);if(i==2)D.add(new T.TorusGeometry(r*1.7,.13,8,44),'#fff3d0',x,8.4-i*.5,z,{rx:1.25,ry:.3,s:[1,1,.4]})});}
function dino(c){const D=c.D,B='#f3e6c4',y0=.5;c.box(-6,6,-2.4,2.4,0,y0,'#8a5a3a');c.box(-5.2,5.2,-1.7,1.7,y0,y0+.06,'#c9b26b');
 const cv=new T.CatmullRomCurve3([[-7.4,2.2,0],[-5.4,2.4,0],[-3.3,3.1,0],[-1,3.9,0],[1,4,0],[2.7,4.7,0],[3.6,6,0],[4.5,6.9,0]].map(p=>new T.Vector3(...p))),N=44;
 for(let i=0;i<=N;i++){const t=i/N,p=cv.getPointAt(t),r=.09+.16*Math.sin(Math.min(1,t*1.5)*PI*.62);D.add(ball(r,10),B,p.x,p.y,p.z,{s:[.75,1,1]});if(t>.12)D.add(new T.ConeGeometry(r*.35,r*2.2,6),B,p.x,p.y+r*1.35,p.z)
  if(t>.42&&t<.7&&i%2==0){const w=1.25*Math.sin((t-.36)/.4*PI);for(const e of[-1,1])D.add(tube([[p.x,p.y,0],[p.x+.05,p.y-.25,e*w*.75],[p.x+.15,p.y-1.1,e*w],[p.x+.3,p.y-1.9,e*w*.45]],.055,14,6),B)}}
 for(const e of[-1,1]){for(const[a,b,r]of[[[-.6,3.7,e*.45],[.2,2.3,e*.85],.17],[[.2,2.3,e*.85],[-.7,1.1,e*.85],.13],[[-.7,1.1,e*.85],[0,.75,e*.85],.11]]){D.add(tube([a,[(a[0]+b[0])/2,(a[1]+b[1])/2,a[2]*.5+b[2]*.5],b],r,8,10),B);D.add(ball(r*1.45,12),B,...b)}for(const k of[-.22,0,.22])D.add(new T.ConeGeometry(.09,.75,8),B,.42,.68,e*.85+k,{rz:-PI/2-.12});
  D.add(tube([[2.6,3.9,e*.5],[3.1,3.3,e*.62],[3.6,3.5,e*.6]],.07,10,8),B);
  D.add(ball(.17,12),'#3a2a20',5,7.2,e*.33)}
 D.add(rbox(1.15,.75,.82,.25),B,4.95,7.1,0);D.add(rbox(1.3,.42,.66,.16),B,5.85,6.92,0);D.add(rbox(1.7,.2,.62,.09),B,5.6,6.3,0,{rz:-.2});
 for(let i=0;i<8;i++)for(const e of[-1,1]){D.add(new T.ConeGeometry(.055,.24,6),'#ffffff',5.35+i*.15,6.62,e*.27,{rx:PI});D.add(new T.ConeGeometry(.045,.18,6),'#ffffff',5.2+i*.15,6.47-i*.03,e*.25)}
 for(const x of[-3,1.6])D.add(cyl(.04,.05,x<0?2.6:3.4,8),'#555555',x,x<0?1.8:2.2,0)}

/* ===== 피라미드 안: 가운데 계단 제단, 네 방, 옥상 길 ===== */
function pyramid(c){const D=c.D,sand='#dcbd8c',trim='#ead2a4',gold='#ffc93c',M=c.group;outer(c,5.6,trim);
 for(let k=1;k<=8;k++){const h=12-k;c.box(-h,h,-h,h,k>1?.45*(k-1)-.1:0,.45*k,k%2?'#d9b98a':'#e6cda2')}
 for(const s of[-1,1]){const a=Math.min(s*4,s*11),b=Math.max(s*4,s*11);c.box(-1.5,1.5,a,b,.2,3.6,trim);c.box(-1.5,1.5,Math.min(s*11,s*19),Math.max(s*11,s*19),3.2,3.6,trim);c.box(-5,5,Math.min(s*19,s*27),Math.max(s*19,s*27),3.2,3.6,trim);
  for(const x of[-4.5,4.5])c.box(x-.4,x+.4,Math.min(s*19.2,s*20),Math.max(s*19.2,s*20),0,3.2,sand);
  for(const q of s<0?[0,1]:[2,3]){const e=q%2?1:-1;c.surf(q,Math.min(e*1.8,e*4.7),Math.max(e*1.8,e*4.7),Math.min(s*19.4,s*23.4),Math.max(s*19.4,s*23.4),3.6,3)}
  c.keep(-1.6,1.6,Math.min(s*18,s*27),Math.max(s*18,s*27),3.6);c.keep(-5,5,Math.min(s*24,s*27),Math.max(s*24,s*27),3.6)}
 decks(c,trim,{rooms:1,gap:5,rail:'wood'});
 for(const[sx,sz,q]of S){const hex=c.z[q][1];R(c,sx,sz,17,17.4,17,19.5,0,2.8,hex);R(c,sx,sz,17,17.4,22.5,27,0,2.8,hex);R(c,sx,sz,17,24,17,17.4,0,2.8,hex);keep(c,sx,sz,15,19.5,19,23);
  c.surf(q,sx>0?.6:-3.7,sx>0?3.7:-.6,sz>0?.6:-3.7,sz>0?3.7:-.6,3.6,3);keep(c,sx,sz,0,1.6,2.4,4,3.6);
  R(c,sx,sz,19,19.5,4,9,0,3,hex);if(sx==sz)hops(c,sx*20.5,sz*5,0,sz,c.z[q][2],trim);keep(c,sx,sz,12,18,0,4);
  // 기둥
  for(const[x,z]of[[14.5,14.5],[8.5,14.5]]){R(c,sx,sz,x-.6,x+.6,z-.6,z+.6,0,5.2,sand);D.add(cyl(1.1,.62,.9,16),c.z[q][2][0],sx*x,5.5,sz*z);D.add(rbox(1.9,.4,1.9,.06),trim,sx*x,6.1,sz*z);for(const y of[1,2.6,4.2])D.add(new T.TorusGeometry(.72,.1,8,4),c.z[q][2][y>2?1:0],sx*x,y,sz*z,{rx:PI/2,rz:0,ry:0,s:[1.2,1.2,1.4]})}
  cat(D,sx*13.6,sz*9.4,sx>0?-PI/2:PI/2,gold);R(c,sx,sz,12.8,14.4,8.4,10.4,0,.8,sand);
  // 보물 더미와 관
  tomb(D,sx*21.8,sz*25.6,gold,c.z[q][2]);R(c,sx,sz,20,23.6,24.9,26.4,0,.95,'#8f5a24');
  for(let i=0;i<34;i++){const a=Math.random()*6.3,r=Math.random()*.95;D.add(cyl(.11,.11,.03,12),gold,sx*25.8+Math.cos(a)*r,.05+(1-r)*.42*Math.random(),sz*20+Math.sin(a)*r,{rx:Math.random()*.7,ry:a,kind:'gold'})}
  for(const[x,z,k]of[[25.9,22.4,0],[25.1,23.2,1]]){const o=c.z[q][2][k];D.add(ball(.36,18),o,sx*x,.42,sz*z,{s:[1,1.15,1]});D.add(cyl(.17,.24,.24,16),o,sx*x,.92,sz*z);D.add(new T.TorusGeometry(.2,.05,8,20),gold,sx*x,1.04,sz*z,{rx:PI/2,kind:'gold'})}
  // 횃불
  for(const[x,z]of[[26.75,6],[10,26.75],[17,16.8]]){const y=x==17?2.2:x==10?4.9:3.2;D.add(cyl(.12,.05,.9,10),'#6b4022',sx*x,y,sz*z);D.add(cyl(.19,.14,.16,12),gold,sx*x,y+.48,sz*z,{kind:'gold'});c.torch(sx*x,y+.78,sz*z,x!=17)}}
 // 황금 제단과 떠 있는 태양
 c.box(-.9,.9,-.9,.9,3.6,4.5,'#8f5a24');D.add(rbox(2,.16,2,.05),gold,0,4.55,0,{kind:'gold'});const orb=mesh(ball(.55,28),new T.MeshBasicMaterial({color:new T.Color('#ffd45a').multiplyScalar(1.5)}),0,5.7,0);orb.castShadow=false;M.add(orb);D.add(new T.TorusGeometry(.95,.07,10,40),gold,0,5.7,0,{kind:'gold'});
 // 안으로 기울어진 천장
 const sh=new T.ConeGeometry(28*Math.SQRT2,34,4,1,true).rotateY(PI/4).toNonIndexed();sh.computeVertexNormals();{const p=sh.attributes.position,u=sh.attributes.uv;for(let i=0;i<p.count;i+=6)for(let k=0;k<6;k++){const f=Math.abs(p.getX(i)+p.getX(i+1)+p.getX(i+2))>Math.abs(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2));u.setXY(i+k,(f?p.getZ(i+k):p.getX(i+k))*.16,p.getY(i+k)*.2)}}
 const ceil=new T.Mesh(sh,new T.MeshStandardMaterial({color:'#b98448',map:A.surface('w',4),bumpMap:A.surface('w',4),bumpScale:3,roughness:1,side:T.BackSide}));ceil.position.y=22.4;M.add(ceil);
 const ray=new T.Mesh(new T.CylinderGeometry(1,5.5,33,32,1,true),new T.MeshBasicMaterial({color:'#ffdf9a',map:paint(64,x=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#777777');g.addColorStop(1,'#000000');x.fillStyle=g;x.fillRect(0,0,64,64)}),transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));ray.position.y=20;M.add(ray)}
function cat(D,x,z,ry,gold){const f=(dx,dz)=>[x+Math.cos(ry)*dx+Math.sin(ry)*dz,z-Math.sin(ry)*dx+Math.cos(ry)*dz],k='#2b2a3a',a=(g,h,dx,y,dz,o={})=>{const[p,q]=f(dx,dz);D.add(g,h,p,y,q,{kind:'gloss',...o,ry})};
 a(ball(.62,24),k,0,1.45,-.2,{s:[.85,1.05,1]});a(new T.CapsuleGeometry(.38,.9,8,20),k,0,1.95,.1,{rx:-.22});for(const e of[-1,1]){a(new T.CapsuleGeometry(.13,.95,6,12),k,e*.2,1.35,.5);a(ball(.17,12),k,e*.2,.9,.62,{s:[1,.6,1.4]});a(new T.ConeGeometry(.16,.42,12),k,e*.22,3.22,.14,{rz:-e*.14});a(ball(.055,10),gold,e*.15,2.86,.52,{s:[1.3,.8,.6]})}
 a(ball(.4,24),k,0,2.8,.2,{s:[1,.92,.95]});a(ball(.17,14),k,0,2.7,.55);a(new T.TorusGeometry(.4,.09,10,32),gold,0,2.45,.16,{rx:PI/2-.1,kind:'gold'})}
function tomb(D,x,z,gold,k){D.add(rbox(3.4,.5,1.3,.25,5),gold,x,1.15,z,{kind:'gold'});D.add(ball(.42,20),'#d99a5e',x-1.15,1.5,z,{s:[1,.7,.85]});D.add(rbox(.95,.36,1.15,.16),k[0],x-1.25,1.4,z,{kind:'gloss'});for(let i=0;i<5;i++)D.add(rbox(.16,.06,1.2,.02),k[i%2],x-.5+i*.44,1.41,z,{kind:'gloss'})}
return{play,museum,pyramid}};
