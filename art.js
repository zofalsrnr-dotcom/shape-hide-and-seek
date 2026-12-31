/* 도형 숨바꼭질: 그림 담당 (모양, 재질, 조명, 배경, 캐릭터, 후처리) */
window.Art=function(T,R,scene,cam){
const PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
let seed=7;const sr=()=>(seed=(seed*16807)%2147483647)/2147483647,s2=(a,b)=>a+sr()*(b-a);   // 배경은 항상 같은 모습
let theme=0;

/* ---------- 텍스처 ---------- */
const aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
function paint(n,draw,color=true){const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso;if(color)t.colorSpace=T.SRGBColorSpace;return t}
const speck=(x,n,k,a)=>{for(let i=0;i<k;i++){x.fillStyle=`rgba(${sr()<.5?'0,0,0':'255,255,255'},${a*sr()})`;const r=s2(.5,2.6);x.fillRect(sr()*n,sr()*n,r,r)}};
const grey=v=>`rgb(${v},${v},${v})`;
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
const FLOOR=[
 // 퍼즐 매트
 x=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=grey((i+j)%2?255:236);x.fillRect(i*256,j*256,256,256)}
  speck(x,512,5000,.06);
  const seam=(flip,p,q)=>{x.save();if(flip){x.transform(0,1,1,0,0,0)}x.translate(q*256,p*256);x.fillStyle=grey((p+q)%2?236:255);
   for(let k=0;k<3;k++){const cx=43+k*85;x.beginPath();x.arc(cx,14,19,0,7);x.fill();x.fillRect(cx-11,-3,22,10)}
   x.strokeStyle='rgba(40,30,30,.42)';x.lineWidth=3;x.beginPath();x.moveTo(0,0);for(let k=0;k<3;k++){const cx=43+k*85;x.lineTo(cx-11,0);x.arc(cx,14,19,PI*1.2,PI*1.8,true);x.lineTo(cx+11,0)}x.lineTo(256,0);x.stroke();x.restore()};
  for(const f of[0,1])for(const p of[0,1])for(const q of[0,1])seam(f,p,q)},
 // 돌바닥
 x=>{x.fillStyle=grey(150);x.fillRect(0,0,512,512);const H=[0,110,250,350,512];for(let j=0;j<4;j++){let a=-s2(0,90);while(a<512){const w=s2(110,190),v=s2(222,255)|0;x.fillStyle=grey(v);for(const o of[0,512,-512]){rr(x,a+4+o,H[j]+4,w-8,H[j+1]-H[j]-8,14);x.fill()}a+=w;if(a>400){x.fillStyle=grey(236);rr(x,a+4,H[j]+4,508-a,H[j+1]-H[j]-8,14);x.fill();break}}}speck(x,512,9000,.16)},
 // 사탕 타일
 x=>{x.fillStyle=grey(255);x.fillRect(0,0,512,512);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=grey((i+j)%2?250:222);rr(x,i*128+3,j*128+3,122,122,20);x.fill()}},
 // 대리석
 x=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.save();x.beginPath();x.rect(i*256,j*256,256,256);x.clip();x.fillStyle=grey((i+j)%2?255:226);x.fillRect(i*256,j*256,256,256);for(let k=0;k<7;k++){x.strokeStyle=`rgba(90,90,110,${s2(.05,.2)})`;x.lineWidth=s2(.6,3);x.beginPath();let a=i*256+s2(-20,256),b=j*256+s2(-20,40);x.moveTo(a,b);for(let m=0;m<7;m++){a+=s2(-25,60);b+=s2(10,60);x.lineTo(a,b)}x.stroke()}x.restore();x.strokeStyle='rgba(60,60,70,.35)';x.lineWidth=2;x.strokeRect(i*256,j*256,256,256)}},
 // 무덤 돌바닥
 x=>{x.fillStyle=grey(120);x.fillRect(0,0,512,512);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=grey(s2(205,250)|0);rr(x,i*128+3,j*128+3,122,122,7);x.fill();if((i*3+j)%5==0){x.strokeStyle='rgba(60,40,20,.4)';x.lineWidth=2;x.beginPath();x.moveTo(i*128+s2(10,60),j*128+4);x.lineTo(i*128+s2(40,90),j*128+60);x.lineTo(i*128+s2(30,110),j*128+124);x.stroke()}}speck(x,512,12000,.2)}];
const WALL=[
 x=>{for(let i=0;i<4;i++){x.fillStyle=grey(s2(236,255)|0);x.fillRect(i*128,0,128,512);x.strokeStyle='rgba(0,0,0,.05)';for(let k=0;k<7;k++){x.lineWidth=s2(1,4);x.beginPath();const a=i*128+s2(8,120);x.moveTo(a,0);x.bezierCurveTo(a+s2(-12,12),170,a+s2(-12,12),340,a,512);x.stroke()}x.fillStyle='rgba(30,20,20,.34)';x.fillRect(i*128,0,5,512)}},
 x=>{x.fillStyle=grey(165);x.fillRect(0,0,512,512);for(let j=0;j<6;j++)for(let i=-1;i<4;i++){x.fillStyle=grey(s2(215,255)|0);rr(x,i*170+(j%2)*85+4,j*85.3+4,162,77,9);x.fill()}speck(x,512,9000,.2)},
 x=>{x.fillStyle=grey(255);x.fillRect(0,0,512,512);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const g=x.createLinearGradient(i*128,j*128,i*128+110,j*128+110);g.addColorStop(0,grey(196));g.addColorStop(1,grey(240));x.fillStyle=g;rr(x,i*128+14,j*128+14,100,100,14);x.fill()}},
 // 전시실 벽
 x=>{x.fillStyle=grey(248);x.fillRect(0,0,512,512);speck(x,512,5000,.06);x.lineWidth=5;for(const o of[0,256]){x.strokeStyle='rgba(0,0,0,.2)';x.strokeRect(o+24,24,208,464);x.strokeStyle='rgba(255,255,255,.9)';x.strokeRect(o+29,29,198,454)}},
 // 그림 문자가 새겨진 돌벽
 x=>{x.fillStyle=grey(140);x.fillRect(0,0,512,512);for(let j=0;j<4;j++)for(let i=-1;i<4;i++){const a=i*170+(j%2)*85,b=j*128;x.fillStyle=grey(s2(212,250)|0);rr(x,a+3,b+3,164,122,6);x.fill();if((i+j)%2)continue;x.save();x.translate(a+85,b+64);x.strokeStyle=x.fillStyle='rgba(70,40,15,.55)';x.lineWidth=6;x.beginPath();const k=(i+j*3+8)%6;
   if(k==0){x.ellipse(0,0,36,16,0,0,7);x.stroke();x.beginPath();x.arc(0,0,9,0,7);x.fill();x.beginPath();x.moveTo(-6,16);x.lineTo(-14,38)}
   if(k==1){for(const y of[-22,0,22]){x.moveTo(-40,y);for(let m=0;m<8;m++)x.lineTo(-40+m*11.4,y+(m%2?-8:4))}}
   if(k==2){x.arc(0,-6,24,0,7);x.moveTo(-40,34);x.lineTo(40,34);x.moveTo(8,-6);x.arc(0,-6,8,0,7)}
   if(k==3){x.moveTo(-34,34);x.lineTo(0,-34);x.lineTo(34,34);x.closePath();x.moveTo(-17,0);x.lineTo(17,0)}
   if(k==4){x.moveTo(-30,20);x.quadraticCurveTo(-20,-30,10,-26);x.quadraticCurveTo(30,-22,24,-6);x.lineTo(38,0);x.moveTo(-30,20);x.lineTo(20,18);x.quadraticCurveTo(28,6,24,-6);x.moveTo(-6,20);x.lineTo(-6,40);x.moveTo(8,20);x.lineTo(8,40)}
   if(k==5){x.arc(-22,0,14,PI*.5,PI*2);x.moveTo(-8,0);x.lineTo(-8,26);x.moveTo(12,-28);x.lineTo(12,28);x.moveTo(30,-28);x.lineTo(30,28)}x.stroke();x.restore()}speck(x,512,9000,.2)}];
const surf={};const surface=(kind,i)=>surf[kind+i]||(surf[kind+i]=paint(512,(kind=='f'?FLOOR:WALL)[i]));
const grain=paint(256,(x,n)=>{x.fillStyle='#808080';x.fillRect(0,0,n,n);speck(x,n,6000,.5)},false);
const radial=(...st)=>paint(128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);st.forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,128,128)});
const softDot=radial([0,'rgba(255,255,255,1)'],[.45,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']);
const splatTex=[0,1,2].map(()=>paint(128,x=>{x.fillStyle='#fff';x.beginPath();x.arc(64,64,27,0,7);x.fill();for(let i=0;i<11;i++){const a=i/11*2*PI+s2(-.2,.2),l=s2(30,54),r=s2(4,9);x.lineWidth=r*1.3;x.strokeStyle='#fff';x.beginPath();x.moveTo(64,64);x.lineTo(64+Math.cos(a)*l,64+Math.sin(a)*l);x.stroke();x.beginPath();x.arc(64+Math.cos(a)*l,64+Math.sin(a)*l,r,0,7);x.fill()}}));

/* ---------- 도형 (모서리가 둥근) ---------- */
function triUV(g,round){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,uv=new Float32Array(p.count*2),a=new T.Vector3,b=new T.Vector3,c=new T.Vector3,n=new T.Vector3;
 for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.copy(b).sub(a).cross(c.clone().sub(a)).normalize();const top=Math.abs(n.y)>.86;let u0=null;
  [a,b,c].forEach((v,k)=>{let u,w;if(top){u=v.x/1.2+.5;w=v.z/1.2+.5}else if(round){let t=Math.atan2(v.x,v.z)/(2*PI);if(u0===null)u0=t;if(t-u0>.5)t-=1;if(t-u0<-.5)t+=1;u=t*3;w=v.y/1.2}else{const ax=Math.abs(n.x)>Math.abs(n.z);u=(ax?v.z:v.x)/1.2+.5;w=v.y/1.2}uv[(i+k)*2]=u;uv[(i+k)*2+1]=w})}
 g.setAttribute('uv',new T.BufferAttribute(uv,2));return g}
const lathe=pts=>new T.LatheGeometry(pts.map(p=>new T.Vector2(Math.max(p[0],1e-4),p[1])),36);
const arc=(cx,cy,r,a,b,n=7)=>Array.from({length:n},(_,i)=>{const t=a+(b-a)*i/(n-1);return[cx+Math.cos(t)*r,cy+Math.sin(t)*r]});
// 뾰족한 다면체의 모든 모서리를 반지름 r로 둥글린다
function rounded(corners,r){let g=new T.IcosahedronGeometry(1,9);const p=g.attributes.position,nr=g.attributes.normal,id=[];const n=new T.Vector3;
 for(let i=0;i<p.count;i++){n.fromBufferAttribute(p,i).normalize();let k=0,m=-9;corners.forEach((c,j)=>{const d=n.x*c[0]+n.y*c[1]+n.z*c[2];if(d>m+1e-7){m=d;k=j}});id.push(k);const c=corners[k];p.setXYZ(i,c[0]+n.x*r,c[1]+n.y*r,c[2]+n.z*r);nr.setXYZ(i,n.x,n.y,n.z)}
 const a=new T.Vector3,b=new T.Vector3,c=new T.Vector3;for(let i=0;i<p.count;i+=3)if(new Set([id[i],id[i+1],id[i+2]]).size==3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);b.sub(a).cross(c.sub(a)).normalize();for(let k=0;k<3;k++)nr.setXYZ(i+k,b.x,b.y,b.z)}
 return g}
const ring=(n,r,y,o=0)=>Array.from({length:n},(_,i)=>[Math.sin(o+i/n*2*PI)*r,y,Math.cos(o+i/n*2*PI)*r]);
// 평면도형: 모서리를 살짝 다듬은 두툼한 판. 꼭짓점과 변의 비율은 정확하게 지킨다
const FLAT=.44,GEO=window.SHAPE_PTS.map(P=>{const b=.035,g=new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p))),{depth:FLAT-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2});return triUV(g.translate(0,0,-(FLAT-2*b)/2))});
GEO.forEach(g=>g.userData.keep=true);

/* ---------- 재질 ---------- */
let cache={};const col=new T.Color;
function accent(hex){const c=new T.Color(hex),o={};c.getHSL(o,T.SRGBColorSpace);if(o.s<.02)o.h=.02;if(o.l>.78)c.setHSL(o.h,.78,.66,T.SRGBColorSpace);else if(o.l<.34)c.setHSL((o.h+.03)%1,Math.min(1,o.s+.1),o.l+.27,T.SRGBColorSpace);else c.setHSL((o.h+.98)%1,Math.min(1,o.s+.08),o.l*.68,T.SRGBColorSpace);return'#'+c.getHexString()}
function mat(hex,p=0){const k=hex+p;if(cache[k])return cache[k];
 const map=p?paint(256,x=>{x.fillStyle=hex;x.fillRect(0,0,256,256);x.fillStyle=accent(hex);if(p==1)for(let i=0;i<4;i++)x.fillRect(0,i*64+16,256,32);else for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(const w of[0,256]){x.beginPath();x.arc(i*64+(j%2?32:0)+w,j*64+32,17,0,7);x.fill()}}):null;
 const o={color:map?'#ffffff':hex,map};
 return cache[k]=theme==1||theme==4?new T.MeshStandardMaterial({...o,roughness:theme==4?.7:.88,bumpMap:grain,bumpScale:1.6}):new T.MeshPhysicalMaterial({...o,roughness:theme==3?.34:theme?.28:.42,clearcoat:theme?1:.55,clearcoatRoughness:theme?.1:.28})}
const keep={};const std=(hex,rough=.5,extra)=>{const k=hex+rough+JSON.stringify(extra||0);return keep[k]||(keep[k]=new T.MeshStandardMaterial({color:hex,roughness:rough,...extra}))};
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
const box=(w,h,d,r=.06,s=3)=>new T.RoundedBoxGeometry(w,h,d,s,Math.min(r,w/2.01,h/2.01,d/2.01));
function worldUV(g,s){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i));if(y>x&&y>z)u.setXY(i,p.getX(i)*s,p.getZ(i)*s);else if(x>z)u.setXY(i,p.getZ(i)*s,p.getY(i)*s);else u.setXY(i,p.getX(i)*s,p.getY(i)*s)}return g}
const dressMat=(kind,hex)=>{const k=kind+hex;return cache[k]||(cache[k]=new T.MeshStandardMaterial({color:hex,map:surface(kind,theme),bumpMap:surface(kind,theme),bumpScale:[1.6,3,1.6,.5,3.4][theme],roughness:kind=='f'&&theme==3?.16:[.7,.92,.42,.75,.95][theme]}))};

/* ---------- 장식: 색이 든 조각을 한 덩어리로 합쳐 가볍게 ---------- */
function Decor(){const b={};const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler;return{
 add(g,hex,x=0,y=0,z=0,o={}){g=g.index?g.toNonIndexed():g.clone();for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal')g.deleteAttribute(k);
  const s=o.s||1,S=Array.isArray(s)?s:[s,s,s];M.compose(new T.Vector3(x,y,z),Q.setFromEuler(E.set(o.rx||0,o.ry||0,o.rz||0,'YXZ')),new T.Vector3(...S));g.applyMatrix4(M);
  col.set(hex);const c=new Float32Array(g.attributes.position.count*3);for(let i=0;i<c.length;i+=3){c[i]=col.r;c[i+1]=col.g;c[i+2]=col.b}g.setAttribute('color',new T.BufferAttribute(c,3));(b[o.kind||'matte']=b[o.kind||'matte']||[]).push(g)},
 finish(group,shadow=true){for(const k in b){const g=T.mergeGeometries(b[k]);b[k].forEach(x=>x.dispose());const m=mesh(g,k=='glow'?keep.glow||(keep.glow=new T.MeshBasicMaterial({vertexColors:true})):keep[k+'v']||(keep[k+'v']=new T.MeshStandardMaterial({vertexColors:true,side:k=='cloth'?T.DoubleSide:T.FrontSide,roughness:k=='gold'?.24:k=='gloss'?.25:.8,metalness:k=='gold'?.85:0})));m.castShadow=shadow&&k!='glow';group.add(m)}}}}
const cyl=(a,b,h,n=24)=>new T.CylinderGeometry(a,b,h,n),ball=(r,n=20)=>new T.SphereGeometry(r,n,Math.round(n*.7)),tube=(pts,r,n=24,k=10)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,k);

/* ---------- 벽과 바닥 ---------- */
const WS=[.5,.42,.5,.3,.36];const wallGeo=(w,h,d)=>worldUV(box(w,h,d,.05,2),WS[theme]);
function wallMesh(w,h,d,hex){const g=worldUV(box(w,h,d,.07,2),WS[theme]);return mesh(g,dressMat('w',hex))}
function floorMesh(hex){const g=new T.PlaneGeometry(27,27);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*4.5,u.getY(i)*4.5);return mesh(g,dressMat('f',hex))}
const blobMat=new T.MeshBasicMaterial({map:softDot,color:'#2a1a30',transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),blobGeo=new T.PlaneGeometry(2,2).rotateX(-PI/2);blobGeo.userData.keep=true;
const contact=r=>{const o=new T.Mesh(blobGeo,blobMat);o.scale.setScalar(r);return o};
const shade=(o,r,yaw)=>{o.scale.set(r*1.5,1,yaw===undefined?r*1.5:.36*r+.36);o.rotation.set(0,yaw||0,0)};
function contacts(group,list){const m=new T.InstancedMesh(blobGeo,blobMat,list.length),d=new T.Object3D;list.forEach((s,i)=>{shade(d,s.r,s.yaw);d.position.set(s.x,s.y0+.012,s.z);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.frustumCulled=false;group.add(m)}

/* ---------- 하늘, 조명, 먼 배경 ---------- */
const LOOK=[
 {top:'#f2faff',mid:'#fff8ee',low:'#e6d3c0',sun:'#fff0d6',si:2.5,pos:[-16,26,-15],env:.7,fog:['#fdf3e6',60,150],exp:1.12},
 {top:'#3f9fd6',mid:'#ffe1ae',low:'#e2b684',sun:'#ffdcae',si:3.6,pos:[22,19,-12],env:.8,fog:['#ffdcae',50,170],exp:1.12},
 {top:'#7db9ff',mid:'#ffd9ec',low:'#ff9ec7',sun:'#fff0dc',si:2.6,pos:[-15,25,14],env:.66,fog:['#ffdcee',55,160],exp:1.08},
 {top:'#79b9ee',mid:'#eef6ff',low:'#d8d2c8',sun:'#fff3df',si:2.25,pos:[12,30,9],env:.72,fog:['#eaf1f8',55,170],exp:1.05},
 {top:'#8a7a68',mid:'#c9b8a0',low:'#94826c',sun:'#fff0d2',si:2.5,pos:[7,30,5],env:.85,fog:['#8f7350',34,120],exp:1.12}];
const sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:1,far:95});sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=3;scene.add(sun,sun.target);
// 그림자는 보고 있는 곳 둘레만 그려 선명하고 가볍게
const focus=(x,y,z)=>{x=Math.round(x/2)*2;z=Math.round(z/2)*2;const p=LOOK[theme].pos;sun.target.position.set(x,0,z);sun.position.set(x+p[0],p[1],z+p[2])};
const fire=[];for(let i=0;i<4;i++){const l=new T.PointLight('#ff9a3a',0,22,1.6);scene.add(l);fire.push(l)}let torches=[],flames=[];
function torch(g,x,y,z,lit){const m=new T.Mesh(new T.ConeGeometry(.17,.62,10),keep.flame||(keep.flame=new T.MeshBasicMaterial({color:new T.Color('#ffa63a').multiplyScalar(1.9)})));m.position.set(x,y,z);g.add(m);flames.push(m);if(lit)torches.push([x,y,z])}
const clearTorches=()=>{torches=[];flames=[]};
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new T.Color},mid:{value:new T.Color},low:{value:new T.Color},sc:{value:new T.Color},sd:{value:new T.Vector3}},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 top,mid,low,sc,sd;void main(){vec3 n=normalize(d);vec3 c=n.y>0.?mix(mid,top,pow(smoothstep(0.,.75,n.y),.8)):mix(mid,low,smoothstep(0.,-.3,n.y));float s=max(dot(n,sd),0.);c+=sc*(pow(s,900.)*6.+pow(s,24.)*.22);gl_FragColor=vec4(c,1.);}'});
const sky=new T.Mesh(new T.SphereGeometry(190,32,24),skyMat);sky.frustumCulled=false;scene.add(sky);
const pm=new T.PMREMGenerator(R);let far=null,envT=null;
const motes=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(220*3).map((_,i)=>i%3==1?rnd(.3,9):rnd(-27,27)),3)),new T.PointsMaterial({map:softDot,size:.09,transparent:true,opacity:.65,depthWrite:false,color:'#fff6df'}));motes.frustumCulled=false;scene.add(motes);
function clouds(D,hex,n){for(let i=0;i<n;i++){const a=i/n*2*PI+s2(-.2,.2),r=s2(75,115),x=Math.sin(a)*r,z=Math.cos(a)*r,y=s2(26,52);for(let k=0;k<6;k++)D.add(ball(1,18),hex,x+Math.cos(a)*(k-2.5)*5,y+s2(-1,1.5),z-Math.sin(a)*(k-2.5)*5,{s:[s2(4,6),s2(3,5)*(k>0&&k<5?1.2:.7),s2(4,6)]})}}
function terrain(h,colr,rep){const g=new T.PlaneGeometry(360,360,110,110).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.max(Math.abs(x),Math.abs(z));p.setY(i,-.35+Math.max(0,Math.min(1,(r-22)/30))*h(x,z))}g.computeVertexNormals();
 const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*rep,u.getY(i)*rep);const o=mesh(g,std(colr,.95));o.castShadow=false;return o}
function setTheme(i){for(const k in cache){const m=cache[k];if(m.map&&!Object.values(surf).includes(m.map))m.map.dispose();m.dispose()}theme=i;cache={};const L=LOOK[i];seed=5;
 if(far){scene.remove(far);far.traverse(o=>o.geometry&&!o.geometry.userData.keep&&o.geometry.dispose())}far=new T.Group;scene.add(far);
 sun.color.set(L.sun);sun.intensity=L.si;sun.position.set(...L.pos);const U=skyMat.uniforms;for(const k of['top','mid','low'])U[k].value.set(L[k]);U.sc.value.set(L.sun).multiplyScalar(i&&i<4?1:0);U.sd.value.set(...L.pos).normalize();
 scene.fog=new T.Fog(L.fog[0],L.fog[1]*1.3,L.fog[2]*1.4);if(i<3)far.scale.set(1.5,1.35,1.5);sky.visible=i!=4;R.toneMappingExposure=L.exp;
 // 반사광 환경
 const e=new T.Scene,d=new T.Mesh(new T.SphereGeometry(50,24,16),skyMat);e.add(d);const soft=(x,y,z,w,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,w),new T.MeshBasicMaterial({color:new T.Color(L.sun).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};soft(...L.pos.map(v=>v*1.2),16,9);soft(20,14,22,14,3.2);soft(-26,9,8,8,2.4);
 if(envT)envT.dispose();envT=pm.fromScene(e,.03);scene.environment=envT.texture;scene.environmentIntensity=L.env;
 const D=Decor(),S=Decor();
 if(i==0){ // 커다란 아이 방: 놀이터가 장난감 크기
  const fl=mesh(worldUV(new T.BoxGeometry(150,1,150),.06),new T.MeshStandardMaterial({color:'#d79a62',map:surface('w',0),roughness:.45}),0,-1.6,0);fl.castShadow=false;far.add(fl);
  D.add(box(41,1,41,.4),'#ffffff',0,-.62,0,{kind:'gloss'});D.add(cyl(33,33,.25,64),'#6fc3c9',0,-1,0);D.add(cyl(30,30,.27,64),'#f7efd9',0,-.99,0);
  const W=56;for(const[x,z,w,d]of[[0,-W,2*W,1],[0,W,2*W,1],[-W,0,1,2*W],[W,0,1,2*W]]){S.add(new T.BoxGeometry(w,62,d),'#a9dbe4',x,29,z);S.add(new T.BoxGeometry(w+(w>1?0:.6),7,d+(d>1?0:.6)),'#fffaf0',x,2,z);S.add(new T.BoxGeometry(w+(w>1?0:1),1,d+(d>1?0:1)),'#ffffff',x,6,z)}
  for(let k=0;k<46;k++){const v=k%4,a=-50+(k/4|0)*9,y=12+(k%3)*9;if(v==0&&Math.abs(a+6)<22)continue;const P=[[a,-W+.56],[a,W-.56],[-W+.56,a],[W-.56,a]][v];S.add(new T.CircleGeometry(1.2,k%2?5:24),k%2?'#ffe08a':'#d3f0f3',P[0],y,P[1],{ry:[0,PI,PI/2,-PI/2][v]})}
  // 창문
  S.add(new T.PlaneGeometry(30,24),'#bfe9ff',-6,24,-W+.7,{kind:'glow'});for(const[a,b,r]of[[-12,20,3],[-8,21,4],[-3,20,3],[3,29,2.4],[6,30,3]])S.add(new T.CircleGeometry(r,24),'#ffffff',a,b,-W+.75,{kind:'glow'});
  for(const x of[-21.5,-6,9.5])S.add(box(1.4,26,1.4,.3),'#ffffff',x,24,-W+1.2);for(const y of[11.5,24,36.5])S.add(box(32,1.4,1.4,.3),'#ffffff',-6,y,-W+1.2);
  for(const s of[-1,1])for(let k=0;k<6;k++)S.add(cyl(1.5,1.7,34,14),k%2?'#ff8f6b':'#ff7a5c',-6+s*(18+k*1.9),22,-W+2.4);S.add(cyl(.5,.5,58,12),'#ffd23f',-6,40,-W+3,{rz:PI/2,kind:'gloss'});
  // 책
  let z=-34;const bc=['#e8503a','#2f7fd1','#f7b52c','#3aa56b','#8a63d2','#f08cb0','#f4ead2'];for(let k=0;k<13;k++){const t=s2(3,5.4),h=s2(17,27);S.add(box(13,h,t-.2,.3),bc[k%7],-46,h/2-1.1,z+t/2);S.add(new T.BoxGeometry(.3,1.2,t-.1),'#fff3cf',-39.45,h*.78,z+t/2);S.add(new T.BoxGeometry(.3,.6,t-.1),'#fff3cf',-39.45,h*.2,z+t/2);z+=t}
  // 고리 쌓기, 큰 블록, 크레용, 공
  S.add(cyl(8,8.5,2,48),'#f7b52c',40,0,-34,{kind:'gloss'});['#e8503a','#f7912c','#ffd23f','#4cb86a','#2f8fe0','#8a63d2'].forEach((c,k)=>S.add(new T.TorusGeometry(5.6-k*.65,1.75-k*.1,18,44),c,40,2.7+k*3,-34,{rx:PI/2,kind:'gloss'}));S.add(ball(2.4,28),'#e8503a',40,21.5,-34,{kind:'gloss'});
  for(const[x,y,zz,c,r]of[[38,3.9,30,'#2f8fe0',.3],[29,3.9,41,'#ffd23f',-.2],[35,13.9,35,'#e8503a',.6],[-34,3.9,41,'#4cb86a',.2]])S.add(box(10,10,10,.9),c,x,y,zz,{ry:r,kind:'gloss'});
  [['#8a63d2',31,3,1.35],['#f08cb0',35,10,1.7],['#3aa56b',-14,42,.15]].forEach(([c,x,zz,ry])=>{const a=[Math.cos(ry),-Math.sin(ry)];S.add(cyl(1.5,1.5,14,28),c,x,.4,zz,{rz:PI/2,ry,kind:'gloss'});S.add(cyl(1.53,1.53,9,28),'#fff7ea',x,.4,zz,{rz:PI/2,ry});S.add(new T.ConeGeometry(1.3,3,28),c,x-a[0]*8.4,.4,zz-a[1]*8.4,{rz:PI/2,ry,kind:'gloss'})});
  S.add(ball(6.5,36),'#ff6f91',8,5.4,46,{kind:'gloss'});S.add(new T.TorusGeometry(6.45,.45,12,48),'#ffffff',8,5.4,46,{ry:.5,rx:.4,kind:'gloss'})}
 if(i==1){
  far.add(terrain((x,z)=>2.4+Math.sin(x*.07+z*.03)*2.2+Math.sin(z*.09-x*.04)*1.8+Math.sin(x*.021)*3.5,'#edbd7a',1));
  for(const[x,z,s]of[[-70,-95,44],[-15,-120,60],[95,-70,38],[80,90,46],[-105,40,34]])for(let k=0;k<9;k++)S.add(new T.BoxGeometry(s*(1-k/9.5),s*.075,s*(1-k/9.5)),k%2?'#dba263':'#e6b274',x,1+k*s*.073,z,{ry:.5});
  for(let k=0;k<16;k++){const a=k/16*2*PI+.2,r=s2(25,31),x=Math.sin(a)*r,z=Math.cos(a)*r,h=s2(3,8);if(k%3==2){ // 야자수
    let px=x,pz=z;const dx=s2(-.3,.3),dz=s2(-.3,.3);for(let j=0;j<9;j++){S.add(cyl(.3-.012*j,.42-.012*j,.95,9),j%2?'#a5713f':'#8f5f33',px,.4+j*.85,pz);px+=dx*j*.12;pz+=dz*j*.12}
    for(let j=0;j<9;j++){const b=j/9*2*PI;for(let m=0;m<5;m++)S.add(new T.ConeGeometry(.5-.06*m,2,4),j%2?'#4f9e4a':'#3c8743',px+Math.sin(b)*(.5+m*.72),8.1+.45*m-.21*m*m,pz+Math.cos(b)*(.5+m*.72),{ry:b,rx:PI/2-.35+m*.28,s:[1,1,.25]})}
    for(let j=0;j<3;j++)S.add(ball(.24,10),'#7a4a21',px+Math.sin(j*2)*.35,7.6,pz+Math.cos(j*2)*.35)}
   else{S.add(box(2.6,.7,2.6,.1),'#e9c38b',x,.6,z);S.add(cyl(.85,.95,h,14),'#ecca95',x,.9+h/2,z);if(h>5.5){S.add(cyl(1.35,.9,.7,14),'#f3dcae',x,1.2+h,z);S.add(box(2.7,.5,2.7,.08),'#f3dcae',x,1.8+h,z)}else S.add(cyl(.8,.8,3.4,14),'#e3bd85',x+2.4,1.5,z+1,{rz:PI/2-.15,ry:a})}}
  for(let k=0;k<14;k++){const a=s2(0,6.3),r=s2(34,60),x=Math.sin(a)*r,z=Math.cos(a)*r,s=s2(1,1.9),c='#5d9a56';const y=2;S.add(new T.CapsuleGeometry(.6*s,3.4*s,8,14),c,x,y+1.6*s,z);for(const e of[-1,1]){S.add(new T.CapsuleGeometry(.36*s,.9*s,6,12),c,x+e*.95*s,y+1.7*s,z,{rz:PI/2});S.add(new T.CapsuleGeometry(.36*s,1.1*s,6,12),c,x+e*1.5*s,y+2.4*s,z)}S.add(ball(.3*s,10),'#ff6f91',x,y+4*s,z)}
  D.add(box(41,1.4,41,.3),'#dfb272',0,-.75,0);clouds(S,'#fff6e8',7)}
 if(i==2){
  far.add(terrain((x,z)=>3+Math.sin(x*.06+1)*3+Math.cos(z*.075)*3+Math.sin((x+z)*.03)*4,'#ffb7d5',1));
  D.add(box(41,1.6,41,.6),'#fff4dc',0,-.85,0,{kind:'gloss'});D.add(box(42.4,1.2,42.4,.6),'#8a4b32',0,-1.7,0,{kind:'gloss'});
  const sw=(a,b)=>paint(256,x=>{x.fillStyle=a;x.fillRect(0,0,256,256);x.fillStyle=b;for(let k=0;k<6;k++){x.beginPath();x.moveTo(128,128);for(let t=0;t<=30;t++){const r=t*4.4,g=k/6*2*PI+t*.075;x.lineTo(128+Math.cos(g)*r,128+Math.sin(g)*r)}for(let t=30;t>=0;t--){const r=t*4.4,g=(k+.5)/6*2*PI+t*.075;x.lineTo(128+Math.cos(g)*r,128+Math.sin(g)*r)}x.fill()}});
  const sm=[['#ffffff','#f0437a'],['#fff3b0','#ff9a3d'],['#ffffff','#38b6e8'],['#eaffef','#43c08a']].map(c=>new T.MeshStandardMaterial({map:sw(...c),roughness:.18}));
  const disc=(()=>{const g=ball(1,40);g.scale(1,1,.26);const p=g.attributes.position,u=g.attributes.uv;for(let k=0;k<p.count;k++)u.setXY(k,p.getX(k)/2+.5,p.getY(k)/2+.5);return g})();
  for(let k=0;k<18;k++){const a=k/18*2*PI+.1,r=s2(25,44),x=Math.sin(a)*r,z=Math.cos(a)*r,s=s2(2.2,4.4),h=s2(6,13);
   if(k%3==0){const c=[[x,-1,z],[x,h*.5,z],[x,h,z],[x+1,h+1.8,z],[x+2.6,h+1.9,z],[x+3.4,h+.6,z]],cv=new T.CatmullRomCurve3(c.map(p=>new T.Vector3(...p)));for(let j=0;j<16;j++){const A=cv.getPointAt(j/16),B=cv.getPointAt((j+1)/16),C=A.clone().lerp(B,.5);S.add(new T.TubeGeometry(new T.LineCurve3(A,B),1,.62,12),j%2?'#ffffff':'#ee3f5f',0,0,0,{kind:'gloss'});S.add(ball(.62,12),j%2?'#ffffff':'#ee3f5f',B.x,B.y,B.z,{kind:'gloss'})}}
   else if(k%3==1){S.add(cyl(.28,.28,h+4,12),'#ffffff',x,h/2-1,z,{kind:'gloss'});const o=mesh(disc,sm[k%4],x,h+s*.7,z);o.scale.setScalar(s);o.lookAt(0,h+s*.5,0);far.add(o)}
   else{const c=pick(['#ff8fb8','#8a4b32','#8fe0c8','#fff0a8']);S.add(new T.TorusGeometry(s*.8,s*.42,18,36),'#e8b06a',x,s*1.1+2,z,{ry:a});for(const e of[1,-1])S.add(new T.TorusGeometry(s*.8,s*.37,18,36),c,x+Math.sin(a)*e*s*.1,s*1.1+2,z+Math.cos(a)*e*s*.1,{ry:a,kind:'gloss'});
    for(let j=0;j<26;j++){const t=s2(0,6.3),q2=s2(.6,1.05)*s;S.add(new T.CapsuleGeometry(.07,.28,3,6),pick(['#ffffff','#ffd23f','#49b6f5','#ff5a8a']),x+Math.cos(a)*Math.cos(t)*q2-Math.sin(a)*s*.45,s*1.1+2+Math.sin(t)*q2,z-Math.sin(a)*Math.cos(t)*q2-Math.cos(a)*s*.45,{ry:a,rz:s2(0,3)})}}}
  for(const[x,z,s]of[[-80,-75,17],[70,-95,21],[95,45,18],[-60,95,20]]){S.add(cyl(s,s*.75,s*.9,28),'#8a63d2',x,s*.4,z);[1.12,.85,.55,.25].forEach((r,k)=>S.add(ball(1,28),k%2?'#fff4f9':'#ffd3e6',x,s*(.95+k*.3),z,{s:[s*r,s*.32,s*r]}));S.add(ball(s*.17),'#ee2f4f',x,s*2.2,z,{kind:'gloss'})}
  clouds(S,'#fff0f8',9)}
 if(i==3){D.add(box(64,1,64,.1),'#cfd6cf',0,-.62,0);clouds(S,'#ffffff',12)}
 D.finish(far,false);S.finish(far,true);
 // 멀리 있는 것은 그림자 지도에 넣지 않는다
 far.traverse(o=>{if(o.isMesh)o.castShadow=false})}

/* ---------- 캐릭터 ---------- */
const eyeW=std('#ffffff',.12),eyeB=std('#141428',.08),shine=new T.MeshBasicMaterial({color:'#ffffff'});
const G={eye:ball(1,24),body:lathe([[0,0],[.2,.01],[.34,.07],[.42,.2],[.44,.36],[.4,.54],[.36,.68],[.37,.8],[.38,.92],[.34,1.05],[.23,1.15],[.1,1.19],[0,1.2]]),belly:ball(1,24),foot:ball(1,16),
 tail:(()=>{const p=[];for(let i=0;i<=26;i++){const t=i/26,a=-PI*.5+t*PI*3.1,r=.27*(1-t*.78);p.push([0,.42+Math.sin(a)*r+.12*t,-.52-Math.cos(a)*r])}return tube([[0,.24,-.2],[0,.13,-.36],...p],.075,60,10)})(),smile:new T.TorusGeometry(.11,.017,8,18,PI),crest:ball(1,14)};Object.values(G).forEach(g=>g.userData.keep=true);
function eyes(gap=.17,r=.13){const g=new T.Group;for(const s of[-1,1]){const w=mesh(G.eye,eyeW,s*gap),b=mesh(G.eye,eyeB,s*gap*.94,0,r*.52),h=mesh(G.eye,shine,s*gap*.94+r*.22,r*.28,r*.98);w.scale.setScalar(r);b.scale.setScalar(r*.62);h.scale.setScalar(r*.17);w.castShadow=b.castShadow=h.castShadow=false;g.add(w,b,h)}return g}
// 아기 카멜레온
function critter(hex='#ffffff'){const g=new T.Group,m=new T.MeshPhysicalMaterial({color:hex,roughness:.38,clearcoat:.7,clearcoatRoughness:.22,sheen:.4}),a=std(accent(hex),.45),in_=new T.Group;g.add(in_);
 in_.add(mesh(G.body,m,0,.1,0));const be=mesh(G.belly,std('#fff3dc',.6),0,.42,.215);be.scale.set(.27,.29,.26);in_.add(be);
 for(let k=0;k<5;k++){const c=mesh(G.crest,a,0,1.3-k*.17-(k>2?.03:0),-.06-k*.095+(k>2?.04:0));c.scale.set(.05,.1-.008*k,.09);c.rotation.x=-.5-k*.25;in_.add(c)}
 const e=new T.Group;for(const s of[-1,1]){const t=mesh(G.eye,m,s*.25,1,.17);t.scale.setScalar(.185);const w=mesh(G.eye,eyeW,s*.275,1.005,.215);w.scale.setScalar(.155);const p=mesh(G.eye,eyeB,s*.285,1.01,.3);p.scale.setScalar(.088);const h=mesh(G.eye,shine,s*.285+.035,1.05,.378);h.scale.setScalar(.024);const ck=mesh(G.eye,std('#ff9aa8',.7),s*.235,.8,.27);ck.scale.set(.065,.04,.03);e.add(t,w,p,h,ck)}in_.add(e);
 const sm=mesh(G.smile,std('#7a3a4a',.6),0,.85,.366);sm.scale.set(.8,.8,1);sm.rotation.x=.05;sm.rotation.z=PI;in_.add(sm);
 const tail=mesh(G.tail,m);in_.add(tail);const f=[],h=[];for(const s of[-1,1]){const o=mesh(G.foot,m,s*.21,.09,.05);o.scale.set(.13,.09,.19);g.add(o);f.push(o);const k=mesh(G.foot,m,s*.43,.55,.08);k.scale.set(.085,.17,.085);k.rotation.z=s*.55;in_.add(k);h.push(k)}
 g.userData.tick=(t,go)=>{const w=go?Math.sin(t*13):0;f[0].position.z=.05+w*.17;f[1].position.z=.05-w*.17;f[0].position.y=.09+Math.max(0,-Math.cos(t*13))*(go?.1:0);f[1].position.y=.09+Math.max(0,Math.cos(t*13))*(go?.1:0);
  in_.position.y=go?Math.abs(w)*.05:0;in_.rotation.z=go?w*.07:0;in_.rotation.x=go?.1:0;const br=1+Math.sin(t*2.6)*.012;in_.scale.set(1/br,br,1/br);tail.rotation.y=Math.sin(t*(go?9:2.2))*.22;h[0].rotation.x=w*.7;h[1].rotation.x=-w*.7;e.scale.y=(t%3.4)<.12?.92:1};g.userData.own=[m];return g}
const fanMat=new T.MeshBasicMaterial({map:radial([0,'rgba(255,226,120,.75)'],[.6,'rgba(255,214,90,.38)'],[1,'rgba(255,205,70,.0)']),transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3});
// 술래 로봇
function robot(){const g=new T.Group,w=std('#f4f6ff',.3,{metalness:.05}),n=std('#39457a',.35,{metalness:.25}),o=std('#ff7a2a',.32),k=std('#11152b',.08,{metalness:.4}),gl=new T.MeshBasicMaterial({color:new T.Color('#ffd95a').multiplyScalar(1.7)}),bodyG=new T.Group;g.add(bodyG);
 const wheel=mesh(new T.TorusGeometry(.24,.13,14,28),k,0,.36,0);wheel.rotation.y=PI/2;g.add(wheel);const hub=mesh(cyl(.15,.15,.3,20),o,0,.36,0);hub.rotation.z=PI/2;g.add(hub);
 const add=(m,...p)=>{m.position.set(...p);bodyG.add(m);return m};
 add(mesh(box(.5,.24,.42,.1),n),0,.68,0);add(mesh(box(.86,.66,.62,.2,5),w),0,1.1,0);add(mesh(box(.44,.26,.1,.05),n),0,1.12,.29);for(let i=0;i<3;i++)add(mesh(ball(.045,12),i?i==1?std('#ffd23f',.3):std('#5fd08a',.3):o),-.12+i*.12,1.12,.35);
 add(mesh(cyl(.14,.17,.14),n),0,1.48,0);const head=new T.Group;head.position.y=1.8;bodyG.add(head);head.add(mesh(box(.92,.58,.66,.24,6),o));const v=mesh(box(.74,.34,.14,.12,5),k,0,.0,.3);head.add(v);
 for(const s of[-1,1]){const e=mesh(new T.CapsuleGeometry(.055,.07,6,12),gl,s*.17,.0,.365);e.castShadow=false;head.add(e);const r=mesh(cyl(.13,.13,.12),n,s*.49,0,0);r.rotation.z=PI/2;head.add(r);
  const arm=mesh(new T.CapsuleGeometry(.085,.36,6,12),n,s*.54,1.02,.06);arm.rotation.x=-.5;bodyG.add(arm);bodyG.add(mesh(ball(.13,16),o,s*.54,.84,.2))}
 head.add(mesh(cyl(.02,.02,.26,8),n,0,.4,0));const tip=mesh(ball(.075,14),gl,0,.56,0);tip.castShadow=false;head.add(tip);
 const f=new T.Mesh(new T.CircleGeometry(10,28,PI/2-.6,1.2),fanMat);f.rotation.x=PI/2;f.position.y=.03;g.add(f);
 g.userData.tick=(t,go)=>{wheel.rotation.x+=go?.18:0;bodyG.position.y=Math.sin(t*(go?14:3))*.018;bodyG.rotation.x=go?.07:0;head.rotation.y=go?Math.sin(t*2.1)*.15:Math.sin(t*1.7)*.4;const p=1+Math.sin(t*6)*.2;tip.scale.setScalar(p)};return g}
// 1인칭 물감총
function blaster(){const g=new T.Group,w=std('#f7f8ff',.25),o=std('#ff6a3d',.28),b=std('#2467c9',.3),t=new T.MeshPhysicalMaterial({color:'#ffcf33',roughness:.1,clearcoat:1});const a=(m,x,y,z,rx=0)=>{m.position.set(x,y,z);m.rotation.x=rx;m.castShadow=false;m.receiveShadow=false;g.add(m)};
 a(mesh(box(.2,.2,.56,.07,4),w),0,0,0);a(mesh(cyl(.075,.09,.3),o),0,.01,-.38,PI/2);a(mesh(new T.TorusGeometry(.085,.028,10,24),b),0,.01,-.53);a(mesh(new T.CapsuleGeometry(.1,.14,8,20),t),0,.2,.02,PI/2);a(mesh(cyl(.105,.105,.04),b),0,.2,-.08,PI/2);a(mesh(cyl(.105,.105,.04),b),0,.2,.12,PI/2);a(mesh(box(.12,.3,.15,.05),b),0,-.2,.16,.3);a(mesh(box(.21,.05,.4,.02),o),0,-.02,.02);g.userData.paint=t;g.userData.rings=[];
 const navy=std('#10294f',.32),rim=std('#e3f7ff',.19);
 a(mesh(cyl(.097,.097,.24,24),navy),0,.01,-.375,PI/2);
 for(let i=0;i<5;i++){
  const led=new T.MeshBasicMaterial({color:'#5fffe0'});
  a(mesh(new T.TorusGeometry(.098,.009,6,24),led),0,.01,-.46+i*.04);
  g.userData.rings.push(g.children.at(-1))
 }
 a(mesh(new T.TorusGeometry(.093,.014,8,24),rim),0,.01,-.55);
 a(mesh(box(.216,.055,.45,.02),navy),0,.055,0);
 for(const x of [-.11,.11])for(let i=0;i<3;i++)a(mesh(box(.015,.06,.025,.006),b),x,-.04,.09-i*.055,.3);
 a(mesh(new T.TorusGeometry(.108,.013,8,32),navy),0,.2,.155);
 a(mesh(new T.TorusGeometry(.078,.007,8,32),rim),0,.2,.226);
 a(mesh(cyl(.042,.042,.028,24),navy),0,.2,.254,PI/2);
 a(mesh(cyl(.03,.03,.029,24),g.userData.rings[0].material),0,.2,.258,PI/2);
 g.scale.setScalar(.59);g.rotation.y=.1;return g}
const splat=(p,n,hex,s=.55)=>{const o=new T.Mesh(blobGeo2,new T.MeshStandardMaterial({color:hex,alphaMap:null,map:pick(splatTex),transparent:true,alphaTest:.4,roughness:.15,polygonOffset:true,polygonOffsetFactor:-4}));o.position.copy(p).addScaledVector(n,.02);o.lookAt(p.clone().add(n));o.rotateZ(rnd(0,6));o.scale.setScalar(s);o.userData.mat=true;return o};
const blobGeo2=new T.PlaneGeometry(2,2);blobGeo2.userData.keep=true;
const beamGeo=cyl(.035,.035,1,8).translate(0,.5,0).rotateX(PI/2);beamGeo.userData.keep=true;
const beam=(a,b,hex)=>{const o=new T.Mesh(beamGeo,new T.MeshBasicMaterial({color:new T.Color(hex).multiplyScalar(1.6),transparent:true,opacity:.9}));o.position.copy(a);o.lookAt(b);o.scale.z=a.distanceTo(b);return o};

/* ---------- 후처리: 주변광 음영, 빛 번짐, 색 보정 ---------- */
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NeutralToneMapping;
let comp,gtao,bloom,tier=-1;
const GRADE={uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;varying vec2 v;void main(){vec3 c=texture2D(tDiffuse,v).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.08);c=mix(c,c*c*(3.-2.*c),.07);c=mix(c*vec3(.98,.99,1.04),c*vec3(1.02,1.005,.98),smoothstep(.2,.8,l));float d=length(v-.5);c*=1.-smoothstep(.45,.95,d)*.22;gl_FragColor=vec4(c,1.);}'};
function size(w,h){R.setSize(w,h,false);if(comp){comp.setPixelRatio(R.getPixelRatio());comp.setSize(w,h)}}
function quality(t){if(t==tier)return;tier=t;const w=innerWidth,h=innerHeight,dpr=devicePixelRatio||1;R.setPixelRatio(Math.min(dpr,[1,1.25,1.5][t]));
 sun.shadow.mapSize.setScalar([1024,2048,2048][t]);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 if(comp){comp.dispose();if(gtao)gtao.dispose();bloom.dispose();comp=gtao=null}
 if(t){comp=new T.EffectComposer(R,new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4}));comp.addPass(new T.RenderPass(scene,cam));
  if(t>1){gtao=new T.GTAOPass(scene,cam,w,h);gtao.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1,scale:1.15,samples:12});gtao.updatePdMaterial({radius:6,samples:12});gtao.blendIntensity=.9;comp.addPass(gtao)}
  bloom=new T.UnrealBloomPass(new T.Vector2(w/2,h/2),.12,.4,1.15);comp.addPass(bloom);comp.addPass(new T.OutputPass);comp.addPass(new T.ShaderPass(GRADE))}
 size(w,h)}
const p=motes.geometry.attributes.position;
function tick(dt,t){for(let i=0;i<p.count;i++){let y=p.getY(i)+dt*.12*(theme==2?-1:1);if(y>9)y=.2;if(y<.1)y=9;p.setXYZ(i,p.getX(i)+Math.sin(t*.4+i)*dt*.15,y,p.getZ(i)+Math.cos(t*.3+i*2)*dt*.12)}p.needsUpdate=true;
 flames.forEach((f,i)=>{f.scale.set(1,1+Math.sin(t*13+i*2)*.16+Math.sin(t*23+i)*.1,1);f.rotation.z=Math.sin(t*7+i)*.12});
 const c=cam.position;const near=torches.map(o=>[o,(o[0]-c.x)**2+(o[2]-c.z)**2]).sort((a,b)=>a[1]-b[1]);fire.forEach((l,i)=>{if(near[i]){l.position.set(...near[i][0]);l.position.x*=.96;l.position.z*=.96;l.intensity=(34+Math.sin(t*11+i*3)*5)*Math.max(0,Math.min(1,(900-near[i][1])/300))}else l.intensity=0})}
let odd=0;const render=()=>{if(!tier){R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=!(odd++%3)}else R.shadowMap.autoUpdate=true;return comp?comp.render():R.render(scene,cam)};
return{Decor,rbox:box,cyl,ball,tube,paint,seeded:s2,surface,wallGeo,dressMat,focus,torch,clearTorches,GEO,mat,mesh,std,setTheme,wallMesh,floorMesh,contact,contacts,shade,critter,robot,blaster,eyes,splat,beam,quality,size,render,tick,accent,get tier(){return tier},info:()=>({calls:R.info.render.calls,tris:R.info.render.triangles,geo:R.info.memory.geometries,tex:R.info.memory.textures})}};
