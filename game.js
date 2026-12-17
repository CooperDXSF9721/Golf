import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
{
// ================= tuning =================
const G=9.8,K=0.004,KL=0.0034,SPIN_FADE=5,CURV=0.025,WPUSH=0.12,R=0.11,CUPR=0.32,ROLL57=5/7;
const CLUBS=[ // speed m/s, launch angle, backspin lift, roll kept after landing, meter speed
 {n:'Driver',v:88,deg:8.5,spin:.82,keep:.6,ms:2.1,head:'wood'},{n:'3 Wood',v:79,deg:9.5,spin:.88,keep:.5,ms:2,head:'wood'},
 {n:'5 Iron',v:67,deg:12.5,spin:.95,keep:.32,ms:1.8,head:'iron'},{n:'9 Iron',v:54,deg:20,spin:1.05,keep:.18,ms:1.6,head:'iron'},
 {n:'Wedge',v:48,deg:26,spin:1.1,keep:.08,ms:1.5,head:'iron'},{n:'Sand wedge',v:38,deg:36,spin:1.15,keep:0,ms:1.4,head:'iron'},
 {n:'Putter',v:17,deg:0,spin:0,keep:1,put:1,ms:1.2,head:'putter'}];
const SURF={tee:{n:'Tee box',roll:2.2,rest:.3,keep:1,pow:1},fair:{n:'Fairway',roll:2.2,rest:.3,keep:1,pow:1},
 fringe:{n:'Fringe',roll:1.4,rest:.25,keep:.9,pow:1},green:{n:'Green',roll:.8,rest:.2,keep:.85,pow:1},
 rough:{n:'Rough',roll:4.5,rest:.15,keep:.5,pow:.85},sand:{n:'Sand',roll:11,rest:.02,keep:.1,pow:.7}};
// green: [x, z, radius x, radius z, height above ground, slope x, slope z]   hills: [x, z, size, height]
const HOLES=[
 {name:'Pond carry',par:3,seed:1,scale:1.3,tee:[0,0],cup:[5,-147],green:[3,-145,13,10,1,.018,-.012],fw:0,fair:[],
  bunkers:[[-14,-140,5],[16,-153,4.5]],water:[[0,-82,24,16]],hills:[[-35,-100,25,4],[38,-60,30,5]],wind:4.5},
 {name:'Dogleg ridge',par:4,seed:2,scale:1.25,tee:[0,0],cup:[73,-323],green:[70,-320,15,12,3,-.022,.014],fw:30,fair:[[[0,-25],[0,-180],[30,-250],[45,-272]]],
  bunkers:[[54,-300,6],[89,-331,5],[13,-200,7],[-14,-215,6]],water:[[-30,-120,12,22]],hills:[[70,-320,30,2.5],[-45,-250,40,6],[95,-200,40,7]],wind:7.5},
 {name:'Bunker alley',par:4,seed:5,scale:1.25,tee:[0,0],cup:[-6,-310],green:[-5,-307,14,11,1,.015,.02],fw:28,fair:[[[0,-25],[-5,-275]]],
  bunkers:[[-22,-150,7],[20,-190,7],[-20,-232,6],[18,-262,6],[-21,-300,5],[11,-318,5]],water:[],hills:[[-60,-200,40,6],[60,-120,40,5],[-5,-330,28,2]],wind:7},
 {name:'Creek crossing',par:5,seed:3,scale:1.2,tee:[0,0],cup:[-3,-458],green:[0,-455,16,13,1.5,.02,.016],fw:32,fair:[[[0,-25],[-20,-188]],[[-16,-242],[10,-385]]],
  bunkers:[[-42,-170,7],[26,-330,8],[-18,-440,5],[16,-468,5]],water:[[-15,-215,70,6],[32,-410,14,18]],hills:[[-60,-300,45,8],[60,-120,40,6],[0,-470,25,2]],wind:9},
 {name:'Island green',par:3,seed:4,scale:1.25,tee:[0,0],cup:[2,-121],green:[0,-118,11,9,.6,.012,.016],fw:0,fair:[],
  bunkers:[],water:[[0,-113,34,28]],hills:[[-40,-60,30,5],[40,-150,35,6]],wind:6},
 {name:'Lakeside dogleg',par:4,seed:6,scale:1.25,tee:[0,0],cup:[-80,-300],green:[-78,-298,14,11,1.2,-.015,.015],fw:30,fair:[[[0,-25],[0,-170],[-30,-240],[-60,-275]]],
  bunkers:[[18,-185,7],[-96,-310,5],[-63,-284,5]],water:[[-55,-150,30,40]],hills:[[45,-150,40,6],[-120,-260,40,7]],wind:7.5},
 {name:'Long valley',par:5,seed:7,scale:1.2,tee:[0,0],cup:[20,-445],green:[18,-442,15,12,2,.018,-.02],fw:32,fair:[[[0,-25],[10,-200]],[[15,-235],[25,-400]]],
  bunkers:[[-15,-215,7],[37,-428,5],[1,-455,5],[40,-250,6]],water:[[62,-300,12,25]],hills:[[-60,-250,50,10],[90,-180,50,9],[-40,-420,35,6]],wind:8},
 {name:'Cliff top',par:4,seed:8,scale:1.25,tee:[0,0],cup:[35,-290],green:[33,-287,14,11,3.5,-.02,.018],fw:30,fair:[[[0,-25],[10,-150],[28,-245]]],
  bunkers:[[-10,-160,7],[30,-160,6],[50,-280,5],[18,-300,5]],water:[[-40,-60,18,14]],hills:[[35,-290,30,3],[-60,-200,40,7],[80,-120,40,6]],wind:8.5},
 {name:'Home stretch',par:4,seed:9,scale:1.3,tee:[0,0],cup:[0,-320],green:[0,-318,15,12,1,.01,-.02],fw:30,fair:[[[0,-25],[-4,-280]]],
  bunkers:[[-20,-120,7],[22,-160,7],[-17,-326,5],[-18,-205,6]],water:[[24,-283,13,10]],hills:[[-55,-180,40,6],[55,-240,40,7]],wind:7.5},
];
// stretch each layout to its full length (sizes of greens and bunkers stay the same)
HOLES.forEach(h=>{const f=h.scale,P=p=>{p[0]*=f;p[1]*=f};P(h.tee);P(h.cup);P(h.green);h.fair.forEach(l=>l.forEach(P));h.bunkers.forEach(P);
 h.water.forEach(w=>{P(w);w[2]*=f;w[3]*=f});h.hills.forEach(x=>{P(x);x[2]*=f})});
// ================= scene =================
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color('#8fd3f4');scene.fog=new THREE.Fog('#a9def5',300,900);
const camera=new THREE.PerspectiveCamera(55,1,0.1,3000);
scene.add(new THREE.HemisphereLight('#ffffff','#4d8a35',1.05));
const sun=new THREE.DirectionalLight('#fff4dd',1.7);sun.position.set(120,160,40);scene.add(sun);
const mat=c=>new THREE.MeshLambertMaterial({color:c});
const outer=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),mat('#3f8a31'));outer.rotation.x=-Math.PI/2;outer.position.y=-12;scene.add(outer);
{const hm=mat('#4f9a3c'),cm=new THREE.MeshLambertMaterial({color:'#fff',emissive:'#9ab'});
 for(let i=0;i<26;i++){const a=i/26*6.283,d=650+(i*97%160),h=new THREE.Mesh(new THREE.SphereGeometry(110+(i*53%70),16,8),hm);
  h.scale.y=.4+(i*31%20)/100;h.position.set(Math.cos(a)*d,-14,-230+Math.sin(a)*d);scene.add(h)}
 for(let i=0;i<14;i++){const c=new THREE.Group();for(let j=0;j<4;j++){const s=new THREE.Mesh(new THREE.SphereGeometry(10+j*3,10,8),cm);s.position.set(j*12-18,(j%2)*4,0);c.add(s)}
  const a=i/14*6.283;c.position.set(Math.cos(a)*480,130+(i*37%50),-230+Math.sin(a)*480);c.scale.y=.5;scene.add(c)}}
// ball, shadow, aim dots, landing ring, ping marker
const tc=document.createElement('canvas');tc.width=128;tc.height=64;{const g=tc.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,64);g.fillStyle='#e63946';
 for(let i=0;i<8;i++){g.beginPath();g.arc(8+i*16,i%2?20:44,6,0,7);g.fill()}}
const ball=new THREE.Mesh(new THREE.SphereGeometry(R,24,16),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(tc),roughness:.4}));scene.add(ball);
const blob=new THREE.Mesh(new THREE.CircleGeometry(R*1.3,20),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.35,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));blob.rotation.x=-Math.PI/2;scene.add(blob);
const dotG=new THREE.SphereGeometry(1,8,6),dots=[];for(let i=0;i<20;i++){const d=new THREE.Mesh(dotG,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85}));scene.add(d);dots.push(d)}
const ring=new THREE.Mesh(new THREE.RingGeometry(.8,1,32),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.9,depthWrite:false}));ring.rotation.x=-Math.PI/2;scene.add(ring);
const ping=new THREE.Group();{const pm=new THREE.MeshBasicMaterial({color:'#ffd23f'});
 const pr=new THREE.Mesh(new THREE.RingGeometry(.7,1,32),pm);pr.rotation.x=-Math.PI/2;pr.position.y=.1;ping.add(pr);
 const pc=new THREE.Mesh(new THREE.ConeGeometry(.5,1.2,12),pm);pc.rotation.x=Math.PI;pc.position.y=1.8;ping.add(pc);
 const pp=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.2,6),pm);pp.position.y=.6;ping.add(pp)}
ping.visible=false;scene.add(ping);
// shot trail: a ribbon that always faces the camera, drawn on top like the tracer on TV golf
const trail=[],TMAX=900,trailGeo=new THREE.BufferGeometry(),trailPos=new Float32Array(TMAX*2*3),trailIdx=[];
for(let i=0;i<TMAX-1;i++){const a=i*2;trailIdx.push(a,a+1,a+2,a+1,a+3,a+2)}
trailGeo.setAttribute('position',new THREE.BufferAttribute(trailPos,3));trailGeo.setIndex(trailIdx);
const trailMesh=new THREE.Mesh(trailGeo,new THREE.MeshBasicMaterial({color:'#ff3b30',transparent:true,opacity:.85,side:THREE.DoubleSide,depthTest:false}));
trailMesh.frustumCulled=false;trailMesh.renderOrder=5;scene.add(trailMesh);
function drawTrail(){const n=Math.min(trail.length,TMAX);trailMesh.visible=OPT.trail&&n>1;if(!trailMesh.visible)return;
 const c=camera.position,t=new THREE.Vector3(),v=new THREE.Vector3(),w=new THREE.Vector3();
 for(let i=0;i<n;i++){const p=trail[i],q=trail[Math.min(n-1,i+1)],o=trail[Math.max(0,i-1)];t.subVectors(q,o).normalize();v.subVectors(c,p);
  w.crossVectors(t,v).normalize().multiplyScalar(Math.max(.05,v.length()*.0035));
  trailPos.set([p.x+w.x,p.y+w.y,p.z+w.z,p.x-w.x,p.y-w.y,p.z-w.z],i*6)}
 trailGeo.attributes.position.needsUpdate=true;trailGeo.setDrawRange(0,(n-1)*6)}
// the club: a shaft that pivots beside the ball, with a head for each kind of club
const clubG=new THREE.Group();clubG.rotation.order='YXZ';scene.add(clubG);
const SH=1.35,shaft=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,SH,8),new THREE.MeshStandardMaterial({color:'#c9ccd3',metalness:.6,roughness:.3}));shaft.position.y=-SH/2;clubG.add(shaft);
const grip=new THREE.Mesh(new THREE.CylinderGeometry(.04,.034,.32,8),mat('#e63946'));grip.position.y=-.16;clubG.add(grip);
const heads={wood:new THREE.Mesh(new THREE.SphereGeometry(.1,16,10),new THREE.MeshStandardMaterial({color:'#2b2d42',roughness:.3})),
 iron:new THREE.Mesh(new THREE.BoxGeometry(.17,.08,.03),new THREE.MeshStandardMaterial({color:'#dfe3ea',metalness:.7,roughness:.25})),
 putter:new THREE.Mesh(new THREE.BoxGeometry(.2,.05,.06),new THREE.MeshStandardMaterial({color:'#9aa0a6',metalness:.7,roughness:.3}))};
heads.wood.scale.set(1.5,.9,1.2);for(const h of Object.values(heads)){h.position.set(.05,-SH,0);clubG.add(h)}
// ================= course shape and height =================
let H,course,bounds,ext,trees=[],treeMesh=[],flagG,flag,cup,groundMesh;
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const dSeg=(x,z,a,b)=>{const abx=b[0]-a[0],abz=b[1]-a[1];let t=((x-a[0])*abx+(z-a[1])*abz)/(abx*abx+abz*abz);t=Math.max(0,Math.min(1,t));return Math.hypot(x-a[0]-abx*t,z-a[1]-abz*t)};
const dLine=(x,z,pts)=>{if(pts.length===1)return Math.hypot(x-pts[0][0],z-pts[0][1]);let m=1e9;for(let i=0;i<pts.length-1;i++)m=Math.min(m,dSeg(x,z,pts[i],pts[i+1]));return m};
const dFair=(x,z)=>H.fair.reduce((m,l)=>Math.min(m,dLine(x,z,l)),1e9);
const eGreen=(x,z)=>{const g=H.green;return Math.hypot((x-g[0])/g[2],(z-g[1])/g[3])};
function base(x,z){const s=H.seed;let y=1.4*Math.sin(x*.043+s)*Math.cos(z*.031+s*.7)+1.1*Math.sin((x-z)*.021+s*2)+.45*Math.sin(z*.09+x*.05+s);
 for(const[hx,hz,r,a]of H.hills)y+=a*Math.exp(-((x-hx)**2+(z-hz)**2)/(r*r));return y}
function hgt(x,z){let y=base(x,z);
 for(const w of H.water){const e=Math.hypot((x-w[0])/w[2],(z-w[1])/w[3]);if(e<1.7){y+=(w.lvl+.5-y)*(1-ss(1,1.7,e));y+=(w.lvl-1.6-y)*(1-ss(.72,1,e))}}
 for(const[bx,bz,r]of H.bunkers){const d=Math.hypot(x-bx,z-bz)/r;if(d<1.1)y-=.65*(1-ss(.45,1.08,d))}
 const g=H.green,e=eGreen(x,z);if(e<1.5){const p=H.gh+g[5]*(x-g[0])+g[6]*(z-g[1]);y+=(p-y)*(1-ss(1.05,1.5,e))}
 const dt=Math.hypot(x-H.tee[0],z-H.tee[1]);if(dt<12)y+=(H.th-y)*(1-ss(6,12,dt));return y}
function grad(x,z){const e=.3;return[(hgt(x+e,z)-hgt(x-e,z))/(2*e),(hgt(x,z+e)-hgt(x,z-e))/(2*e)]}
function surf(x,z){const b=bounds;
 if(x<b.x0+3||x>b.x1-3||z<b.z0+3||z>b.z1-3)return'oob';
 const e=eGreen(x,z);if(e<1)return'green';
 if(H.water.some(([wx,wz,rx,rz])=>((x-wx)/rx)**2+((z-wz)/rz)**2<.88))return'water';
 if(H.bunkers.some(([bx,bz,r])=>Math.hypot(x-bx,z-bz)<r))return'sand';
 if(e<1.2)return'fringe';
 if(Math.abs(x-H.tee[0])<5&&Math.abs(z-H.tee[1])<3.5)return'tee';
 if(dFair(x,z)<H.fw/2)return'fair';return'rough'}
function seeded(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function paint(ppm){
 const W=ext.x1-ext.x0,D=ext.z1-ext.z0,cv=document.createElement('canvas');cv.width=Math.round(W*ppm);cv.height=Math.round(D*ppm);const g=cv.getContext('2d');
 const X=x=>(x-ext.x0)*ppm,Z=z=>(z-ext.z0)*ppm,rnd=seeded(11);
 g.fillStyle='#46913a';g.fillRect(0,0,cv.width,cv.height);
 g.fillStyle='#4f9e3b';g.fillRect(X(bounds.x0),Z(bounds.z0),(bounds.x1-bounds.x0)*ppm,(bounds.z1-bounds.z0)*ppm);
 for(let i=0;i<14000;i++){g.fillStyle=rnd()<.5?'#56a842':'#468f33';g.fillRect(rnd()*cv.width,rnd()*cv.height,2+rnd()*4,2+rnd()*4)}
 const f=document.createElement('canvas');f.width=cv.width;f.height=cv.height;const h=f.getContext('2d');
 h.lineCap=h.lineJoin='round';h.lineWidth=H.fw*ppm;h.strokeStyle='#6fcb4f';
 H.fair.forEach(l=>{h.beginPath();l.forEach(([x,z],i)=>i?h.lineTo(X(x),Z(z)):h.moveTo(X(x),Z(z)));h.stroke()});
 h.fillStyle='#7ed95d';h.fillRect(X(H.tee[0]-5),Z(H.tee[1]-3.5),10*ppm,7*ppm);
 const[gx,gz,rx,rz]=H.green;h.fillStyle='#74cf55';h.beginPath();h.ellipse(X(gx),Z(gz),rx*1.2*ppm,rz*1.2*ppm,0,0,7);h.fill();
 h.fillStyle='#8fe36b';h.beginPath();h.ellipse(X(gx),Z(gz),rx*ppm,rz*ppm,0,0,7);h.fill();
 h.globalCompositeOperation='source-atop';h.fillStyle='#ffffff14';for(let z=0;z<f.height;z+=16*ppm)h.fillRect(0,z,f.width,8*ppm);
 g.drawImage(f,0,0);
 H.bunkers.forEach(([x,z,r])=>{g.fillStyle='#eed8a0';g.strokeStyle='#c8ae72';g.lineWidth=.6*ppm;g.beginPath();g.arc(X(x),Z(z),r*ppm,0,7);g.fill();g.stroke()});
 H.water.forEach(([x,z,rx,rz])=>{g.fillStyle='#3a86c8';g.beginPath();g.ellipse(X(x),Z(z),rx*ppm,rz*ppm,0,0,7);g.fill()});
 // the green sits on top of water on an island hole
 if(H.water.some(([wx,wz,wrx,wrz])=>((gx-wx)/wrx)**2+((gz-wz)/wrz)**2<1)){g.fillStyle='#74cf55';g.beginPath();g.ellipse(X(gx),Z(gz),rx*1.25*ppm,rz*1.25*ppm,0,0,7);g.fill();
  g.fillStyle='#8fe36b';g.beginPath();g.ellipse(X(gx),Z(gz),rx*ppm,rz*ppm,0,0,7);g.fill()}
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t}
function build(i){
 if(course)scene.remove(course);course=new THREE.Group();scene.add(course);H=HOLES[i];
 const pts=[H.tee,H.cup,[H.green[0]+H.green[2],H.green[1]],[H.green[0]-H.green[2],H.green[1]],...H.fair.flat(),...H.bunkers,...H.water.flatMap(w=>[[w[0]-w[2],w[1]],[w[0]+w[2],w[1]]])];
 bounds={x0:Math.min(...pts.map(p=>p[0]))-55,x1:Math.max(...pts.map(p=>p[0]))+55,z0:Math.min(...pts.map(p=>p[1]))-45,z1:Math.max(...pts.map(p=>p[1]))+30};
 ext={x0:bounds.x0-160,x1:bounds.x1+160,z0:bounds.z0-160,z1:bounds.z1+120};
 H.water.forEach(w=>{w.lvl=base(w[0],w[1])-.6});H.gh=base(H.green[0],H.green[1])+H.green[4];H.th=base(H.tee[0],H.tee[1])+.3;
 const W=ext.x1-ext.x0,D=ext.z1-ext.z0,ppm=Math.min(4,4000/Math.max(W,D)),geo=new THREE.PlaneGeometry(W,D,Math.round(W/2.5),Math.round(D/2.5));
 geo.rotateX(-Math.PI/2);const cx=ext.x0+W/2,cz=ext.z0+D/2,pa=geo.attributes.position;
 for(let k=0;k<pa.count;k++)pa.setY(k,hgt(pa.getX(k)+cx,pa.getZ(k)+cz));geo.computeVertexNormals();
 groundMesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:paint(ppm)}));groundMesh.position.set(cx,0,cz);course.add(groundMesh);
 H.water.forEach(([x,z,rx,rz],k)=>{const w=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshLambertMaterial({color:'#3d8fd6',transparent:true,opacity:.92}));
  w.rotation.x=-Math.PI/2;w.scale.set(rx*1.05,rz*1.05,1);w.position.set(x,H.water[k].lvl,z);course.add(w)});
 // a light grid on the green shows its slope, like in mobile golf games
 {const[gx,gz,rx,rz]=H.green,v=[],st=1.5;
  for(let a=-rx;a<=rx;a+=st)for(let b=-rz;b<rz;b+=.75){const x=gx+a,z=gz+b;if(eGreen(x,z)<1&&eGreen(x,z+.75)<1)v.push(x,hgt(x,z)+.03,z,x,hgt(x,z+.75)+.03,z+.75)}
  for(let b=-rz;b<=rz;b+=st)for(let a=-rx;a<rx;a+=.75){const x=gx+a,z=gz+b;if(eGreen(x,z)<1&&eGreen(x+.75,z)<1)v.push(x,hgt(x,z)+.03,z,x+.75,hgt(x+.75,z)+.03,z)}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
  course.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.28})))}
 const pm=mat('#ffffff'),pg=new THREE.CylinderGeometry(.12,.12,1.2,6);
 for(const[ax,az,bx,bz]of[[bounds.x0,bounds.z0,bounds.x1,bounds.z0],[bounds.x1,bounds.z0,bounds.x1,bounds.z1],[bounds.x1,bounds.z1,bounds.x0,bounds.z1],[bounds.x0,bounds.z1,bounds.x0,bounds.z0]]){
  const L=Math.hypot(bx-ax,bz-az);for(let s=0;s<L;s+=12){const p=new THREE.Mesh(pg,pm),x=ax+(bx-ax)*s/L,z=az+(bz-az)*s/L;p.position.set(x,hgt(x,z)+.6,z);course.add(p)}}
 // trees, inside the course and a forest outside it
 const line=[H.tee,[H.green[0],H.green[1]]],rnd=seeded(5+(H.seed-1)*77);trees=[];
 const ok=(x,z,gap)=>surf(x,z)!=='water'&&dLine(x,z,line)>gap&&dFair(x,z)>H.fw/2+8&&eGreen(x,z)>1.9&&Math.hypot(x-H.tee[0],z-H.tee[1])>14&&!H.bunkers.some(([bx,bz,r])=>Math.hypot(x-bx,z-bz)<r+4)&&
  !H.water.some(([wx,wz,rx,rz])=>((x-wx)/(rx+5))**2+((z-wz)/(rz+5))**2<1)&&!trees.some(t=>Math.hypot(t.x-x,t.z-z)<5);
 for(let k=0;k<1200&&trees.length<130;k++){const x=bounds.x0+5+rnd()*(bounds.x1-bounds.x0-10),z=bounds.z0+5+rnd()*(bounds.z1-bounds.z0-10);if(!ok(x,z,22))continue;const s=.8+rnd()*.6;trees.push({x,z,r:2.6*s,h:9*s,s,y:hgt(x,z)})}
 for(let k=0;k<900&&trees.length<330;k++){const x=ext.x0+rnd()*(ext.x1-ext.x0),z=ext.z0+rnd()*(ext.z1-ext.z0);
  if(x>bounds.x0-4&&x<bounds.x1+4&&z>bounds.z0-4&&z<bounds.z1+4)continue;if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<6))continue;const s=.9+rnd()*.7;trees.push({x,z,r:2.6*s,h:9*s,s,y:hgt(x,z)})}
 treeMesh=[[new THREE.CylinderGeometry(.35,.45,3.2,7),'#7a4b2a',1.6],[new THREE.ConeGeometry(2.8,6.5,8),'#2f7d36',5.2],[new THREE.ConeGeometry(2.2,4.5,8),'#3a9442',7.6]]
  .flatMap(([g,c,y])=>[false,true].map(ghost=>{const m=new THREE.InstancedMesh(g,ghost?new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:.22,depthWrite:false}):mat(c),trees.length);
   m.userData={y,ghost};course.add(m);return m}));
 trees.forEach((t,k)=>setTree(k,true));
 cup=new THREE.Vector3(H.cup[0],hgt(H.cup[0],H.cup[1]),H.cup[1]);
 const hole=new THREE.Mesh(new THREE.CircleGeometry(CUPR,32),new THREE.MeshBasicMaterial({color:'#0d1f10',polygonOffset:true,polygonOffsetFactor:-2}));hole.rotation.x=-Math.PI/2;hole.position.set(cup.x,cup.y+.02,cup.z);course.add(hole);
 flagG=new THREE.Group();flagG.position.copy(cup);course.add(flagG);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,2.4,8),mat('#f4f4f4'));pole.position.y=1.2;flagG.add(pole);
 const fg=new THREE.PlaneGeometry(.9,.6,10,2);fg.translate(.45,0,0);flag=new THREE.Mesh(fg,new THREE.MeshLambertMaterial({color:'#e63946',side:THREE.DoubleSide}));flag.position.y=2.1;flagG.add(flag);
 [-3,3].forEach(o=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),mat('#ffd23f'));b.position.set(H.tee[0]+o,H.th+.15,H.tee[1]);course.add(b)});
}
const tm=new THREE.Matrix4(),tq=new THREE.Quaternion(),tv=new THREE.Vector3(),ts=new THREE.Vector3();
function setTree(k,show){const t=trees[k];t.hidden=!show;
 treeMesh.forEach(m=>{ts.setScalar(show!==m.userData.ghost?t.s:0);tv.set(t.x,t.y+m.userData.y*t.s,t.z);m.setMatrixAt(k,tm.compose(tv,tq,ts));m.instanceMatrix.needsUpdate=true})}
// make see-through any tree between the camera and the ball, next to the camera, or just ahead of the ball when aiming
function clearView(){const cx=camera.position.x,cz=camera.position.z,a=[cx,cz],b=[pos.x,pos.z],low=view==='tee'||view==='follow',
 aiming=mode==='aim'||mode==='meter'||mode==='swing',c=[pos.x+Math.sin(aim)*30,pos.z+Math.cos(aim)*30];
 trees.forEach((t,k)=>{const block=low&&(dSeg(t.x,t.z,a,b)<t.r+1.5||Math.hypot(t.x-cx,t.z-cz)<t.r+4||(aiming&&dSeg(t.x,t.z,b,c)<t.r+2));if(block!==t.hidden)setTree(k,!block)})}
// ================= state =================
const pos=new THREE.Vector3(),vel=new THREE.Vector3(),safe=new THREE.Vector3(),wind=new THREE.Vector3(),ZERO=new THREE.Vector3();
let loft=0,flyT=0,overCup=false,shotT=0,rec=[],lastRec=null,replay=null,hi=0,strokes=0,scores=[],aim=0,mode='aim',ci=0,target=100,pingP=null,shotClub=CLUBS[0],shotPow=0,bounced=false,hitTrees=new Set(),sinkT=0,rollT=0;
let spinX=0,spinY=0,shotSX=0,shotSY=0,meterT=0,meterM=0,swingT=0,swingMax=1,launched=false,aimTurn=0,drag=null,view='tee',toastT=0;
let practice=false,logs=[],shots=[],prevMode=null;
const VIEWS={tee:'Tee',follow:'Follow',map:'Map',free:'Free cam'};
const OPT={follow:true,trail:true,replay:true};try{Object.assign(OPT,JSON.parse(localStorage.getItem('coopersGolf.settings')||'{}'))}catch(e){}
const $=id=>document.getElementById(id);
const lie=()=>surf(pos.x,pos.z),lieS=()=>SURF[lie()]||SURF.fair,toHole=()=>Math.hypot(cup.x-pos.x,cup.z-pos.z);
function toast(t,s=2){$('toast').innerHTML=t;$('toast').style.opacity=1;toastT=s}
// launch angle = the club's loft plus the angle you add or take away with ▲ ▼
const launchDeg=c=>c.put?0:Math.max(3,Math.min(70,c.deg+loft));
function launchV(club,p){const L=club.put?1:lieS().pow,s=club.v*p*L,a=launchDeg(club)*Math.PI/180;
 return new THREE.Vector3(Math.sin(aim)*s*Math.cos(a),s*Math.sin(a),Math.cos(aim)*s*Math.cos(a))}
// one slice of ball flight: gravity, air drag against the wind, backspin lift, a direct wind push, sideways curve
function air(p,v,h,cv,w,lift){const rx=v.x-w.x,ry=v.y,rz=v.z-w.z,s=Math.hypot(rx,ry,rz)||1e-6,hs=Math.hypot(rx,rz)||1e-6,L=KL*lift*s;
 const ax=-K*s*rx-v.z*cv*CURV+WPUSH*w.x-L*rx*ry/hs,az=-K*s*rz+v.x*cv*CURV+WPUSH*w.z-L*rz*ry/hs,ay=-K*s*ry-G+L*hs;
 v.x+=ax*h;v.y+=ay*h;v.z+=az*h;p.addScaledVector(v,h)}
// how far each club goes (carry + roll, flat fairway, no wind or spin) at each power
const rollOut=s=>Math.max(0,(s-8.8*Math.log(1+s/8.8))/.25); // how far a ball rolls on fairway from speed s
function simTotal(c,p,deg=c.deg){if(c.put){let s=c.v*p,d=0;while(s>.02){s-=(SURF.green.roll+.25*s)/120;d+=Math.max(0,s)/120}return d}
 const q=new THREE.Vector3(0,0,0),v=new THREE.Vector3(0,c.v*p*Math.sin(deg*Math.PI/180),c.v*p*Math.cos(deg*Math.PI/180));
 let t=0;while(!(q.y<0&&v.y<0)){air(q,v,1/120,0,ZERO,c.spin*Math.exp(-t/SPIN_FADE));t+=1/120}let hz=v.z*Math.max(0,c.keep),d=q.z;while(hz>.05){hz-=(2.2+.25*hz)/120;d+=hz/120}return d}
CLUBS.forEach(c=>{c.tab=[0];for(let i=1;i<=40;i++)c.tab.push(simTotal(c,i/40));c.dist=Math.round(c.tab[40])});
const tabs={};function tabFor(c,g=launchDeg(c)){const k=c.n+g;if(!tabs[k]){const t=[0];for(let i=1;i<=40;i++)t.push(simTotal(c,i/40,g));tabs[k]=t}return tabs[k]}
const maxD=(c,g)=>Math.round(tabFor(c,g)[40]);
const degAt=(c,l)=>c.put?0:Math.max(3,Math.min(70,c.deg+l));
function powerFor(c,d){const t=tabFor(c);for(let i=1;i<=40;i++)if(t[i]>=d)return(i-1+(d-t[i-1])/(t[i]-t[i-1]))/40;return 1}
// the power for your distance on the real ground along your aim: uphill takes more, downhill less
const shotP=new THREE.Vector3(),shotV=new THREE.Vector3();let pCache={k:'',p:1};
function shotPower(c,d){if(c.put)return powerFor(c,d);const k=[ci,loft,d,aim.toFixed(3),pos.x.toFixed(1),pos.z.toFixed(1),lie()].join();if(pCache.k===k)return pCache.p;
 const total=p=>{shotP.copy(pos);shotV.copy(launchV(c,p));let t=0;
  while(t<15&&!(shotV.y<0&&shotP.y<hgt(shotP.x,shotP.z)+R)){air(shotP,shotV,1/60,0,ZERO,c.spin*Math.exp(-t/SPIN_FADE));t+=1/60}
  return Math.hypot(shotP.x-pos.x,shotP.z-pos.z)+rollOut(Math.hypot(shotV.x,shotV.z)*Math.max(0,c.keep))};
 let lo=.02,hi=1;if(total(hi)<=d)lo=hi;else for(let i=0;i<14;i++){const m=(lo+hi)/2;if(total(m)<d)lo=m;else hi=m}
 pCache={k,p:lo};return lo}
function suggestClub(){const s=lie(),d=toHole();if(s==='green'||(s==='fringe'&&d<25))return CLUBS.length-1;
 let k=0;for(let j=0;j<CLUBS.length-1;j++)if(CLUBS[j].dist>=d)k=j;if(s==='sand'&&k<2)k=d<60?5:2;if(s==='rough'&&k===0)k=1;return k}
function setTarget(d){const c=CLUBS[ci];target=Math.max(1,Math.min(maxD(c),Math.round(d*(c.put?2:1))/(c.put?2:1)));ui()}
function spinText(){if(CLUBS[ci].put)return'No spin<small>Putter</small>';
 const y=spinY>.6?'Big topspin':spinY>.2?'Topspin':spinY<-.6?'Big backspin':spinY<-.2?'Backspin':'No spin',
  x=spinX<-.6?'Big left':spinX<-.2?'Curve left':spinX>.6?'Big right':spinX>.2?'Curve right':'Straight';return`${y}<small>${x}</small>`}
function ui(){const c=CLUBS[ci],s=lie();
 $('hole').textContent=practice?`Practice · Hole ${hi+1} · Par ${H.par}`:`Hole ${hi+1} of ${HOLES.length} · Par ${H.par}`;if($('sc').classList.contains('open'))drawCard();
 $('info').textContent=`Stroke ${strokes+1} · ${(SURF[s]||{n:'—'}).n}${s==='rough'||s==='sand'?' (shots go shorter)':''}`;
 $('club').innerHTML=`${c.n}<small>max ${c.dist} m</small>`;drawPad();
 $('spinL').innerHTML=spinText();
 $('spinDot').style.left=(50+spinX*38)+'%';$('spinDot').style.top=(50-spinY*38)+'%';
 $('mph').textContent=Math.round(wind.length()*2.237)+' mph'}
function ready(){if(view==='follow')setView('tee');mode='aim';rollT=0;safe.copy(pos);aim=Math.atan2(cup.x-pos.x,cup.z-pos.z);spinX=spinY=0;loft=0;ci=suggestClub();setTarget(toHole());$('swing').textContent='Swing'}
function startHole(i,quiet){hi=i;strokes=0;shots=logs[i]=[];trail.length=0;lastRec=null;$('replayBtn').style.display='none';build(i);pos.set(H.tee[0],H.th+R,H.tee[1]);vel.set(0,0,0);ball.visible=true;clearPing();
 const a=Math.random()*6.283,s=H.wind*(.35+.65*Math.random());wind.set(Math.cos(a)*s,0,Math.sin(a)*s);
 setView('tee');$('card').style.display='none';ready();snapCam();
 saveRound();if(!quiet)toast(`Hole ${i+1}: ${H.name}<br><small>Par ${H.par} · ${Math.round(toHole())} m</small>`,2.5)}
function clearPing(){pingP=null;ping.visible=false;$('pingTag').style.display='none'}
const free={p:new THREE.Vector3(),yaw:0,pitch:-.4,go:0,lift:0};
function freeHome(){free.p.set(pos.x-Math.sin(aim)*25,pos.y+18,pos.z-Math.cos(aim)*25);free.yaw=aim;free.pitch=-.45}
function setView(v){if(v==='free'&&view!=='free')freeHome();
 if(v!=='free'&&locked())document.exitPointerLock();fkeys.clear();view=v;$('view').textContent=VIEWS[v];$('freeCtl').style.display=v==='free'?'flex':'none';$('cross').style.display=v==='free'?'block':'none'}
// swing: first press starts the meter, second press stops it and the club swings
function swingPress(){if($('card').style.display==='grid')return;
 if(replay)return;if(mode==='aim'){mode='meter';meterT=0;setView('tee');$('replayBtn').style.display='none';$('meter').style.display='block';$('swing').textContent='Stop!';$('hint').style.opacity=0;return}
 if(mode==='meter'){const m=meterM;$('meter').style.display='none';
  const c=CLUBS[ci],f=m>=.86?1:.5+.5*m/.86;shotPow=shotPower(c,target)*f;
  toast(m>=.86?'Perfect!':m>=.6?'A little short':'Way short!',1.3);
  shotClub=c;shotSX=c.put?0:spinX;shotSY=c.put?0:spinY;swingMax=c.put?.25+.7*Math.min(1,shotPow*1.4):.9+1.6*shotPow;swingT=0;launched=false;mode='swing';$('swing').textContent='Swing'}}
function hit(){if(OPT.follow&&view!=='map')setView('follow');trail.length=0;vel.copy(launchV(shotClub,shotPow));strokes++;shots.push({c:shotClub.n,d:0,r:''});bounced=false;hitTrees.clear();rollT=0;flyT=0;overCup=false;shotT=0;rec=[];
 mode=shotClub.put?'roll':'fly';if(mode==='roll')vel.y=0;sfx(shotClub.put?500:220,.12,'triangle',.25+Math.min(1,shotPow)*.4);ui()}
function penalty(msg){logEnd(msg.replace('!',''),0,true);shotOver();strokes++;toast(msg+'<br><small>+1 stroke, try again from your last spot</small>',2.4);vel.set(0,0,0);mode='wait';
 setTimeout(()=>{if(mode==='wait'){pos.copy(safe);ready();snapCam()}},1400)}
// ================= physics =================
function step(dt){
 if(mode!=='fly'&&mode!=='roll')return;const n=8,h=dt/n;
 for(let k=0;k<n;k++){
  if(mode==='fly'){flyT+=h;air(pos,vel,h,shotSX,wind,shotClub.spin*(1-.35*shotSY)*Math.exp(-flyT/SPIN_FADE));
   for(let j=0;j<trees.length;j++){const t=trees[j];if(hitTrees.has(j))continue;
    if(Math.hypot(pos.x-t.x,pos.z-t.z)<t.r&&pos.y>t.y+t.h*.25&&pos.y<t.y+t.h){hitTrees.add(j);vel.multiplyScalar(.22);vel.x*=-1;vel.z*=-1;vel.y=Math.min(vel.y,0);sfx(120,.15,'sawtooth',.15);toast('Bonk! Hit a tree',1.2)}}
   const gy=hgt(pos.x,pos.z)+R;
   if(pos.y<=gy){pos.y=gy;const s=surf(pos.x,pos.z);
    if(s==='water'){sfx(90,.4,'sine',.4);splash();penalty('Splash!');return}if(s==='oob'){penalty('Out of bounds!');return}
    if(Math.hypot(pos.x-cup.x,pos.z-cup.z)<CUPR){sink();return}
    // bounce off the slope: the normal part bounces, the sliding part keeps some speed (spin changes how much)
    const[gx,gz]=grad(pos.x,pos.z),nl=Math.hypot(gx,1,gz),nx=-gx/nl,ny=1/nl,nz=-gz/nl,vn=vel.x*nx+vel.y*ny+vel.z*nz;
    if(vn<0){const S=SURF[s];let kp=bounced?.75:Math.max(-.08,Math.min(.95,shotClub.keep+.25*shotSY));kp*=S.keep;
     const tx=vel.x-vn*nx,ty=vel.y-vn*ny,tz=vel.z-vn*nz,b=-vn*S.rest;vel.set(tx*kp+nx*b,ty*kp+ny*b,tz*kp+nz*b);
     if(!bounced&&kp<0)toast('Backspin!',1);bounced=true;if(b<1.2){mode='roll';vel.y=0}else sfx(150,.06,'sine',.2)}}}
  else{const s=surf(pos.x,pos.z);rollT+=h;
   if(s==='water'){sfx(90,.4,'sine',.4);splash();penalty('Splash!');return}if(s==='oob'){penalty('Out of bounds!');return}
   // rolling: gravity pulls the ball down the slope, the grass slows it
   const[gx,gz]=grad(pos.x,pos.z),q=1+gx*gx+gz*gz,ax=-G*ROLL57*gx/q,az=-G*ROLL57*gz/q,S=SURF[s];
   vel.x+=ax*h;vel.z+=az*h;const sp=Math.hypot(vel.x,vel.z),dec=(S.roll+.25*sp)*h;
   if(sp>dec){vel.x*=(sp-dec)/sp;vel.z*=(sp-dec)/sp}else vel.set(0,0,0);
   pos.x+=vel.x*h;pos.z+=vel.z*h;pos.y=hgt(pos.x,pos.z)+R;
   for(const t of trees){const dx=pos.x-t.x,dz=pos.z-t.z,d=Math.hypot(dx,dz);if(d<.5*t.s+R){const nx=dx/d,nz=dz/d,vn=vel.x*nx+vel.z*nz;if(vn<0){vel.x-=1.6*vn*nx;vel.z-=1.6*vn*nz}}}
   const dc=Math.hypot(pos.x-cup.x,pos.z-cup.z),sp2=Math.hypot(vel.x,vel.z);
   if(dc<CUPR){if(!overCup){overCup=true;const cx=cup.x-pos.x,cz=cup.z-pos.z,cr=sp2>1e-4?(vel.x*cz-vel.z*cx)/sp2:0,off=Math.abs(cr)/CUPR;
     // the closer to the middle, the faster it can be going and still drop
     if(sp2<.4+2.6*Math.sqrt(Math.max(0,1-off*off))){sink();return}
     const a=cr>0?-.45:.45,c=Math.cos(a),sn=Math.sin(a),vx=vel.x,vz=vel.z;vel.x=(vx*c-vz*sn)*.8;vel.z=(vz*c+vx*sn)*.8;sfx(300,.08,'square',.15);toast('Lipped out!',1.2)}}
   else overCup=false;
   if((sp2<.08&&Math.hypot(ax,az)<S.roll*.9)||rollT>25){vel.set(0,0,0);if(strokes>=12){shotOver();finish();return}
    logEnd((SURF[lie()]||{n:''}).n,Math.hypot(pos.x-safe.x,pos.z-safe.z));shotOver();toast(`That went ${Math.round(Math.hypot(pos.x-safe.x,pos.z-safe.z))} m`,1.4);ready();return}}}
}
function sink(){logEnd('In the hole!',Math.hypot(cup.x-safe.x,cup.z-safe.z));shotOver();mode='sink';sinkT=0;vel.set(0,0,0);sfx(140,.25,'sine',.5);setTimeout(()=>sfx(90,.3,'sine',.4),120)}
// ================= effects =================
const conf=[];
function particles(p,n,cols,spd,up,life,size){for(let k=0;k<n;k++){const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size*.7),new THREE.MeshBasicMaterial({color:cols[k%cols.length],side:THREE.DoubleSide}));
 m.position.copy(p);m.userData={v:new THREE.Vector3((Math.random()-.5)*spd,up*(.6+Math.random()*.8),(Math.random()-.5)*spd),t:life};scene.add(m);conf.push(m)}}
function burst(){particles(new THREE.Vector3(cup.x,cup.y+.4,cup.z),120,['#e63946','#ffd23f','#3a86ff','#fff','#7bd389'],6,8,2.5,.15)}
function splash(){particles(pos.clone(),40,['#bfe6ff','#ffffff','#7cc4f2'],3,5,1,.2)}
// ================= end of hole =================
const NAMES={'-3':'Albatross!','-2':'Eagle!','-1':'Birdie!','0':'Par!','1':'Bogey','2':'Double bogey'};
function finish(){mode='done';scores[hi]=strokes;burst();drawCard();bump();
 const d=strokes-H.par,title=strokes===1?'Hole in one!':(NAMES[d]||'In the hole!'),last=!practice&&hi===HOLES.length-1,
  tot=scores.reduce((a,b)=>a+(b||0),0),par=HOLES.reduce((a,b)=>a+b.par,0);
 let msg='',best=null;
 if(last){lsSet('coopersGolf.round',null);best=lsGet('coopersGolf.best');
  if(!best||tot<best.tot){lsSet('coopersGolf.best',{tot,par});msg=' New best round!'}else msg=` Best: ${best.tot} (${vsPar(best.tot-best.par)})`}
 else if(!practice)lsSet('coopersGolf.round',{hi:hi+1,scores});
 $('cardIn').innerHTML=`<h1>${title}</h1><p>${strokes} stroke${strokes>1?'s':''} on a par ${H.par}.${last?`<br><b>You shot ${tot} (${vsPar(tot-par)}).</b>${msg}`:''}</p>`+
  (practice?'':scoreTable())+
  (practice?`<button class="go" id="nx">Play it again</button>`:last?`<button class="go" id="nx">New round</button>`:`<button class="go" id="nx">Next hole</button>`)+
  ` <button id="toMenu">Menu</button>`+(OPT.replay&&lastRec?` <button id="rp">▶ Replay</button>`:'');
 $('card').style.display='grid';$('replayBtn').style.display='none';if($('rp'))$('rp').onclick=startReplay;$('toMenu').onclick=()=>openMenu(true);
 const b=$('nx');b.focus();b.onclick=()=>{if(last){scores=[];logs=[]}startHole(practice?hi:last?0:hi+1)}}
// ================= sound =================
let ac;function sfx(f,len,type,vol){try{ac=ac||new AudioContext();const o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.value=f;
 gn.gain.setValueAtTime(vol,ac.currentTime);gn.gain.exponentialRampToValueAtTime(.001,ac.currentTime+len);o.connect(gn).connect(ac.destination);o.start();o.stop(ac.currentTime+len)}catch(e){}}
// ================= input =================
const cv=renderer.domElement,ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
cv.addEventListener('contextmenu',e=>e.preventDefault());
const locked=()=>document.pointerLockElement===cv;
const look2=(mx,my,k)=>{free.yaw-=mx*k;free.pitch=Math.max(-1.5,Math.min(1.2,free.pitch-my*k))};
document.addEventListener('mousemove',e=>{if(view==='free'&&locked())look2(e.movementX,e.movementY,.0024)});
function pingAt(x,y){ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const hit=ray.intersectObject(groundMesh)[0];if(!hit)return;
 pingP=hit.point.clone();ping.position.copy(pingP);ping.visible=true;$('pingTag').style.display='block';sfx(880,.08,'sine',.2)}
cv.addEventListener('pointerdown',e=>{if(replay)return;
 // free cam with a mouse: the first click grabs the mouse for looking around, later clicks ping where the crosshair points
 if(view==='free'&&e.pointerType==='mouse'&&mode!=='meter'){if(locked()){if(mode==='aim')pingAt(innerWidth/2,innerHeight/2);return}try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(err){}}if(mode==='meter'){swingPress();return}if($('card').style.display==='grid')return;
 if(view!=='free'&&mode!=='aim')return;drag={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,a:aim,moved:false};try{cv.setPointerCapture(e.pointerId)}catch(err){}});
cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>6||Math.abs(e.clientY-drag.y)>6)drag.moved=true;
 if(view==='free'){const mx=e.clientX-drag.lx,my=e.clientY-drag.ly;drag.lx=e.clientX;drag.ly=e.clientY;if(!locked())look2(mx,my,.005);return}
 if(view!=='map'&&drag.moved)aim=drag.a-dx*.004});
cv.addEventListener('wheel',e=>{if(view!=='free')return;e.preventDefault();free.p.y=Math.max(hgt(free.p.x,free.p.z)+1.5,free.p.y-e.deltaY*.05)},{passive:false});
cv.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;if(d.moved||view==='tee'||view==='follow'||mode!=='aim')return;
 // tap in the map or free cam drops a ping that shows distances; it does not aim or pick a club for you
 if(view==='free'&&e.pointerType==='mouse')return;pingAt(e.clientX,e.clientY)});
cv.addEventListener('pointercancel',()=>drag=null);
[['left',1],['right',-1]].forEach(([id,d])=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();aimTurn=d});
 ['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,()=>aimTurn=0))});
const club=d=>{if(mode!=='aim')return;ci=(ci+d+CLUBS.length)%CLUBS.length;setTarget(Math.min(target,maxD(CLUBS[ci]))||toHole())};
const tilt=d=>{if(mode!=='aim'||CLUBS[ci].put)return;loft=Math.max(-10,Math.min(30,loft+d));setTarget(target)};
// the shot pad: left-right is distance on a scale that never changes for the club, up-down is launch angle.
// the shaded part is out of reach at that angle, so the dot slides along its edge instead of the scale jumping
const pad=$('pad'),px=pad.getContext('2d');
function drawPad(){const c=CLUBS[ci],dpr=Math.min(2,devicePixelRatio||1),W=pad.clientWidth,Hh=pad.clientHeight;if(!W)return;
 if(pad.width!==Math.round(W*dpr)){pad.width=Math.round(W*dpr);pad.height=Math.round(Hh*dpr)}px.setTransform(dpr,0,0,dpr,0,0);px.clearRect(0,0,W,Hh);
 const XM=c.dist,X=v=>6+(W-12)*v/XM,Y=l=>Hh-8-(Hh-16)*(l+10)/40,gy=Hh*.7;
 if(!c.put){px.fillStyle='#17331f30';for(let l=-10;l<=30;l+=2){const x0=X(Math.min(XM,maxD(c,degAt(c,l))));px.fillRect(x0,Y(l)-(Hh-16)/40,W-x0,(Hh-16)/20+.5)}}
 const tx=X(target),deg=launchDeg(c),h=c.put?0:Math.min(gy-4,Math.tan(deg*Math.PI/180)*(tx-6)*.55);
 px.strokeStyle='#e63946';px.lineWidth=2.5;px.beginPath();px.moveTo(6,gy);px.quadraticCurveTo((6+tx)/2,gy-2*h,tx,gy);px.stroke();
 px.fillStyle='#fff';px.strokeStyle='#17331f';px.lineWidth=2;px.beginPath();px.arc(tx,c.put?gy:Y(loft),7,0,7);px.fill();px.stroke();
 $('padL').textContent=c.put?`Putt ${target} m`:`Hit it ${target} m · ${Math.round(deg)}°${loft?` (${loft>0?'+':''}${loft})`:''}`}
let padDrag=false;
function padAt(e){if(mode!=='aim')return;const c=CLUBS[ci],r=pad.getBoundingClientRect(),W=r.width,Hh=r.height;
 if(!c.put){const l=Math.round(((Hh-8-(e.clientY-r.top))/(Hh-16)*40-10)/2)*2;loft=Math.max(-10,Math.min(30,l))}
 setTarget(Math.max(1,(e.clientX-r.left-6)/(W-12)*c.dist))}
pad.addEventListener('pointerdown',e=>{padDrag=true;pad.setPointerCapture(e.pointerId);padAt(e)});pad.addEventListener('pointermove',e=>{if(padDrag)padAt(e)});
pad.addEventListener('pointerup',()=>padDrag=false);pad.addEventListener('pointercancel',()=>padDrag=false);
$('cPrev').onclick=()=>club(-1);$('cNext').onclick=()=>club(1);

function setSpin(x,y){if(mode!=='aim'||CLUBS[ci].put)return;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}spinX=Math.abs(x)<.15?0:x;spinY=Math.abs(y)<.15?0:y;ui()}
// ================= scorecard =================
const vsPar=d=>d===0?'even':d>0?'+'+d:''+d;
function lsGet(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function lsSet(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function saveRound(){if(!practice)lsSet('coopersGolf.round',{hi,scores})}
// note how each shot ended, so the scorecard can list them
function logEnd(r,d,pen){const L=shots[shots.length-1];if(!L||L.r)return;L.r=pen?r+' (+1)':r;L.d=Math.round(d);if(pen)shots.push({c:'Penalty',d:0,r:'+1 stroke'});bump();if($('sc').classList.contains('open'))drawCard()}
function bump(){const b=$('scBtn');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}
function scoreTable(){const par=HOLES.reduce((a,b)=>a+b.par,0);let tot=0,tp=0;
 const rows=HOLES.map((h,k)=>{const sc=scores[k],live=!practice&&k===hi&&sc==null&&mode!=='done'&&strokes>0;
  if(sc!=null){tot+=sc;tp+=h.par}const d=sc-h.par,cls=sc==null?'':d<=-2?'eagle':d===-1?'birdie':d===0?'':d===1?'bogey':'dbl';
  return`<tr class="${k===hi&&!practice?'cur':''}"><td>${k+1}</td><td class="nm">${h.name}</td><td>${h.par}</td><td><span class="s ${cls}">${sc??(live?`<i>${strokes}</i>`:'–')}</span></td></tr>`}).join('');
 return`<table class="sct"><tr><th>#</th><th class="nm">Hole</th><th>Par</th><th>You</th></tr>${rows}<tr class="tot"><th></th><th class="nm">Total${tp?` <small>(${vsPar(tot-tp)})</small>`:''}</th><th>${par}</th><th>${tp?tot:'–'}</th></tr></table>`}
function drawCard(){$('scBody').innerHTML=(practice?`<p class="note">Practice holes don't go on your card.</p>`:scoreTable())+
 `<h3>Hole ${hi+1} shots</h3>`+(shots.length?`<ol>${shots.map(q=>`<li><b>${q.c}</b>${q.d?` · ${q.d} m`:''}${q.r?` · ${q.r}`:' · …'}</li>`).join('')}</ol>`:`<p class="note">No shots yet.</p>`)}
$('scBtn').onclick=()=>{const o=$('sc').classList.toggle('open');if(o)drawCard()};$('scClose').onclick=()=>$('sc').classList.remove('open');
// ================= menu =================
function openMenu(fromGame){if(mode==='menu')return;if(replay)endReplay();cancelSwing();if(view==='free')setView('tee');if(locked())document.exitPointerLock();
 prevMode=fromGame?mode:null;mode='menu';document.body.classList.add('menu');$('sc').classList.remove('open');$('settings').style.display='none';menuPage('main')}
function closeMenu(){document.body.classList.remove('menu');$('settings').style.display='none'}
function play(i,pr,sc){practice=pr;scores=sc||[];logs=[];prevMode=null;closeMenu();startHole(i)}
function menuPage(pg){const sv=lsGet('coopersGolf.round')||(hotData&&Number.isInteger(hotData.hi)?hotData:null),best=lsGet('coopersGolf.best'),par=HOLES.reduce((a,b)=>a+b.par,0);let h='';
 if(pg==='main'){
  if(prevMode)h+=`<button class="go big" id="mResume">Resume<small>${practice?'Practice · ':''}Hole ${hi+1} · stroke ${strokes+1}</small></button>`;
  else if(sv&&sv.hi>0&&sv.hi<HOLES.length)h+=`<button class="go big" id="mCont">Continue round<small>Hole ${sv.hi+1} of ${HOLES.length}</small></button>`;
  h+=`<button class="${prevMode||sv?.hi>0?'':'go '}big" id="mNew">New 9-hole round<small>Par ${par}</small></button><button class="big" id="mPrac">Practice a hole</button>
   <div class="row"><button id="mHow">How to play</button><button id="mSet">Settings</button></div>${best?`<p class="best">Best round: ${best.tot} (${vsPar(best.tot-best.par)})</p>`:''}`}
 if(pg==='prac')h+=`<div class="holes">${HOLES.map((q,k)=>`<button data-k="${k}"><b>${k+1}</b> ${q.name}<small>Par ${q.par} · ${Math.round(Math.hypot(q.cup[0]-q.tee[0],q.cup[1]-q.tee[1]))} m</small></button>`).join('')}</div><button id="mBack">Back</button>`;
 if(pg==='how')h+=`<ul class="how"><li>Pick a club with ◀ ▶. Drag the shot pad: right hits farther, up hits higher.</li><li>Tap the spin ball to curve it or add top/back spin.</li><li>Aim by dragging the course or with ◀ ▶ next to the camera button.</li>
  <li>Press <b>Swing</b>, then stop the meter in the big green part at the top.</li><li>Watch the wind arrow. Water and out of bounds cost a stroke.</li><li>Use Map or Free cam to plan, and tap the ground to ping a spot.</li><li>Your scorecard (📋) fills itself in after every shot.</li></ul><button id="mBack">Back</button>`;
 $('menuBody').innerHTML=h;const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
 on('mResume',()=>{mode=prevMode;prevMode=null;closeMenu()});on('mCont',()=>play(sv.hi,false,sv.scores));on('mNew',()=>play(0,false));
 on('mPrac',()=>menuPage('prac'));on('mHow',()=>menuPage('how'));on('mBack',()=>menuPage('main'));on('mSet',()=>{$('settings').style.display='block'});
 $('menuBody').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>play(+b.dataset.k,true));const f=$('menuBody').querySelector('button');if(f)f.focus()}
$('menuBtn').onclick=()=>openMenu(true);
const sp=$('spin');let spinDrag=false;
const spinAt=e=>{const r=sp.getBoundingClientRect();setSpin(((e.clientX-r.left)/r.width-.5)*2.6,-((e.clientY-r.top)/r.height-.5)*2.6)};
sp.addEventListener('pointerdown',e=>{spinDrag=true;sp.setPointerCapture(e.pointerId);spinAt(e)});sp.addEventListener('pointermove',e=>{if(spinDrag)spinAt(e)});
sp.addEventListener('pointerup',()=>spinDrag=false);sp.addEventListener('dblclick',()=>setSpin(0,0));
$('view').onclick=()=>{if(mode==='meter')return;const moving=mode==='fly'||mode==='roll',order=moving?['follow','tee','map','free']:['tee','map','free'];
 setView(order[(order.indexOf(view)+1)%order.length]);if(view==='free')toast(matchMedia('(pointer:fine)').matches?'Free cam: click to look with the mouse, WASD to move, Space up, Shift down. Click again to ping, Esc to let go':'Free cam: drag to look, use the buttons to move. Tap to ping',3.2);else if(!moving&&view==='map')toast('Tap the ground to ping a spot',1.6)};
const saveOpt=()=>{try{localStorage.setItem('coopersGolf.settings',JSON.stringify(OPT))}catch(e){}};
$('optFollow').checked=OPT.follow;$('optTrail').checked=OPT.trail;$('optReplay').checked=OPT.replay;
$('optReplay').onchange=e=>{OPT.replay=e.target.checked;saveOpt();if(!OPT.replay)$('replayBtn').style.display='none'};
$('replayBtn').onclick=startReplay;
[['fUp','lift',1],['fDn','lift',-1],['fF','go',1],['fB','go',-1]].forEach(([id,k,v])=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();free[k]=v});
 ['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,()=>free[k]=0))});
$('fBall').onclick=freeHome;$('skip').onclick=()=>endReplay();
$('optFollow').onchange=e=>{OPT.follow=e.target.checked;saveOpt()};$('optTrail').onchange=e=>{OPT.trail=e.target.checked;saveOpt()};
$('gear').onclick=()=>{$('settings').style.display=$('settings').style.display==='block'?'none':'block'};$('setClose').onclick=()=>$('settings').style.display='none';
$('swing').onclick=swingPress;
function cancelSwing(){if(mode!=='meter')return;mode='aim';$('meter').style.display='none';$('swing').textContent='Swing'}
$('cancel').onclick=cancelSwing;
const FK={KeyW:'f',KeyS:'b',KeyA:'l',KeyD:'r',Space:'u',ShiftLeft:'d',ShiftRight:'d',KeyQ:'d',KeyE:'u'},fkeys=new Set();
addEventListener('keydown',e=>{if(view==='free'&&FK[e.code]&&e.target.tagName!=='INPUT'){e.preventDefault();fkeys.add(FK[e.code]);return}},true);
addEventListener('keyup',e=>{if(FK[e.code])fkeys.delete(FK[e.code])},true);
addEventListener('keydown',e=>{if(view==='free'&&FK[e.code])return;if(e.repeat||e.target.tagName==='INPUT'&&e.code!=='Space')return;const k=e.key.toLowerCase();
 if(k==='arrowup'){e.preventDefault();tilt(2)}if(k==='arrowdown'){e.preventDefault();tilt(-2)}if(k==='arrowleft'||k==='a')aimTurn=1;if(k==='arrowright'||k==='d')aimTurn=-1;
 if(k==='q')club(-1);if(k==='e')club(1);if(k==='v'||k==='m')$('view').click();
 if(k==='z')setSpin(spinX-.5,spinY);if(k==='x')setSpin(spinX+.5,spinY);if(k==='r')setSpin(spinX,spinY+.5);if(k==='f')setSpin(spinX,spinY-.5);
 if(k==='w'&&mode==='aim')setTarget(target+(CLUBS[ci].put?.5:5));if(k==='s'&&mode==='aim')setTarget(target-(CLUBS[ci].put?.5:5));
 if(e.code==='Space'){e.preventDefault();swingPress()}if(k==='escape'){if(mode==='menu'){if(prevMode)$('mResume').click();return}cancelSwing();if(replay)endReplay()}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(e.code==='Space')e.preventDefault();if(view==='free'&&FK[e.code])return;if(['arrowleft','arrowright','a','d'].includes(k))aimTurn=0});
// ================= camera =================
const camT=new THREE.Vector3(),look=new THREE.Vector3(),lookT=new THREE.Vector3();
function camTarget(){const bx=pos.x,bz=pos.z,by=pos.y,dx=Math.sin(aim),dz=Math.cos(aim),moving=mode==='fly'||mode==='roll';
 if(mode==='menu'){const t=performance.now()/1000*.07;camT.set(cup.x+Math.sin(t)*95,cup.y+55,cup.z+Math.cos(t)*95);lookT.copy(cup);return}
 if(view==='free'){const cp=Math.cos(free.pitch);camT.copy(free.p);lookT.set(free.p.x+Math.sin(free.yaw)*cp*60,free.p.y+Math.sin(free.pitch)*60,free.p.z+Math.cos(free.yaw)*cp*60);return}
 if(view==='map'){const mx=(bx+cup.x)/2,mz=(bz+cup.z)/2,d=Math.hypot(cup.x-bx,cup.z-bz);camT.set(mx,d*.95+35,mz+d*.3+12);lookT.set(mx,0,mz);return}
 // follow: chases the ball while it flies and rolls
 if(view==='follow'&&moving){const hs=Math.hypot(vel.x,vel.z)||1,vx=vel.x/hs,vz=vel.z/hs,back=shotClub.put?5:15;
  if(hs>.3)camT.set(bx-vx*back,Math.max(by+(shotClub.put?2.6:6),hgt(bx,bz)+3),bz-vz*back);lookT.copy(pos);return}
 // tee cam while the ball is moving: stays where you hit from and watches the ball, like on TV
 if(moving){const p=shotClub.put;camT.set(safe.x-dx*(p?4.5:9),safe.y+(p?2.8:5),safe.z-dz*(p?4.5:9));lookT.copy(pos);return}
 if(mode==='sink'||mode==='done'){camT.set(cup.x-dx*5,cup.y+3,cup.z-dz*5);lookT.copy(cup);return}
 const p=CLUBS[ci].put,tall=camera.aspect<.8,back=p?4.5:9,up=p?(tall?3.4:2.8):(tall?6.5:5),ahead=p?(tall?1.5:4):(tall?8:16);
 camT.set(bx-dx*back,by+up,bz-dz*back);lookT.set(bx+dx*ahead,hgt(bx+dx*ahead,bz+dz*ahead),bz+dz*ahead)}
function snapCam(){camTarget();camera.position.copy(camT);look.copy(lookT);camera.lookAt(look)}
// ================= drawing helpers =================
const tmpP=new THREE.Vector3(),tmpV=new THREE.Vector3(),proj=new THREE.Vector3();
// the guide only shows the start of the flight and a ring where a plain shot would land: no wind, spin or curve
function preview(){const c=CLUBS[ci];dots.forEach(d=>d.visible=false);ring.visible=false;if(mode!=='aim'&&mode!=='meter')return;
 const p=shotPower(c,target);
 if(c.put){for(let k=0;k<12;k++){const o=dots[k],t=Math.min(target,12)*.5*(k+1)/12,x=pos.x+Math.sin(aim)*t,z=pos.z+Math.cos(aim)*t;o.visible=true;o.position.set(x,hgt(x,z)+.05,z);o.scale.setScalar(.04)}return}
 tmpP.copy(pos);tmpV.copy(launchV(c,p));const path=[];let n=0;
 while(n<4000&&!(tmpV.y<0&&tmpP.y<hgt(tmpP.x,tmpP.z)+R)){air(tmpP,tmpV,1/60,0,ZERO,c.spin*Math.exp(-n/60/SPIN_FADE));if(n%4===0)path.push(tmpP.clone());n++}
 const show=Math.floor(path.length*(path.length<70?1:.4)),st=Math.max(1,Math.ceil(show/dots.length));
 dots.forEach((o,k)=>{const q=path[k*st];if(!q||k*st>show)return;o.visible=true;o.position.copy(q);o.scale.setScalar(Math.max(.07,camera.position.distanceTo(q)/180))});
 ring.visible=true;ring.position.set(tmpP.x,hgt(tmpP.x,tmpP.z)+.12,tmpP.z);ring.scale.setScalar(Math.max(1.2,camera.position.distanceTo(tmpP)/60))}
function tag(el,v,txt){proj.copy(v).project(camera);if(proj.z>1||Math.abs(proj.x)>1.1||Math.abs(proj.y)>1.1){el.style.visibility='hidden';return}
 el.style.visibility='visible';el.textContent=txt;el.style.left=((proj.x+1)/2*innerWidth)+'px';el.style.top=((1-proj.y)/2*innerHeight-6)+'px'}
const elev=dy=>Math.abs(dy)<1?'level':dy>0?`↑ ${Math.round(dy)} m uphill`:`↓ ${Math.round(-dy)} m downhill`;
function club3d(dt){const show=mode==='aim'||mode==='meter'||mode==='swing'||((mode==='fly'||mode==='roll')&&swingT<1.6);clubG.visible=show&&view==='tee';if(!show)return;
 const c=mode==='swing'||mode==='fly'||mode==='roll'?shotClub:CLUBS[ci];for(const[k,h]of Object.entries(heads))h.visible=k===c.head;
 let a=0;if(mode==='swing'||mode==='fly'||mode==='roll'){swingT+=dt;const t=swingT;
  if(t<.6)a=swingMax*Math.sin(t/.6*Math.PI/2);else if(t<.72)a=swingMax;else if(t<.86){const u=(t-.72)/.14;a=swingMax*(1-u*u)}else a=-Math.min(1,(t-.86)/.3)*swingMax*.9;
  if(t>=.86&&!launched){launched=true;hit()}}
 else if(mode==='meter')a=.05*Math.sin(performance.now()/120);
 const L=c.put?.95:SH,dx=Math.sin(aim),dz=Math.cos(aim),sc=L/SH,side=c.put?.35:.6,tilt=-Math.asin(side/L),b=launched?safe:pos;
 clubG.scale.setScalar(sc);clubG.position.set(b.x-dx*.14+Math.cos(aim)*side,b.y-R+L*Math.cos(tilt)+.05,b.z-dz*.14-Math.sin(aim)*side);clubG.rotation.set(a,aim,tilt)}
// ================= replay =================
function shotOver(){if(rec.length>3){lastRec={pts:rec,putt:!!shotClub.put};if(OPT.replay&&mode!=='done')$('replayBtn').style.display='block'}rec=[]}
const rpPos=new THREE.Vector3();
function sampleRec(t){const P=lastRec.pts;let i=1;while(i<P.length-1&&P[i][0]<t)i++;const a=P[i-1],b=P[i],u=Math.max(0,Math.min(1,(t-a[0])/((b[0]-a[0])||1)));
 return[rpPos.set(a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,a[3]+(b[3]-a[3])*u),i]}
// cinematic cameras are placed along the shot: behind the hitter, off to the side, at the landing spot, then a low chase
function startReplay(){if(!lastRec||replay||mode==='fly'||mode==='roll'||mode==='swing'||mode==='meter')return;
 const P=lastRec.pts,T=P[P.length-1][0];let land=P.findIndex((q,i)=>i>4&&q[2]-hgt(q[1],q[3])<R+.08);if(land<0)land=P.length-1;
 const s=P[0],e=P[land],tl=e[0],dx=e[1]-s[1],dz=e[3]-s[3],L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,rx=-uz,rz=ux,apex=Math.max(...P.map(q=>q[2]-s[2]));
 const at=(x,z,up)=>new THREE.Vector3(x,Math.max(hgt(x,z)+2,up),z);let cams;
 if(lastRec.putt||apex<2)cams=[{until:T*.4,p:at(s[1]-ux*3+rx*1.2,s[3]-uz*3+rz*1.2,s[2]+1.2)},{until:1e9,follow:1}];
 else cams=[{until:tl*.2,p:at(s[1]-ux*7+rx*2.5,s[3]-uz*7+rz*2.5,s[2]+1.6)},
  {until:tl*.62,p:at(s[1]+dx*.5+rx*(L*.3+25),s[3]+dz*.5+rz*(L*.3+25),s[2]+apex*.5)},
  {until:tl+1.3,p:at(e[1]+ux*30+rx*9,e[3]+uz*30+rz*9,e[2]+4)},{until:1e9,follow:1}];
 replay={t:0,T,cams,cam:-1,card:$('card').style.display};$('card').style.display='none';$('replayBtn').style.display='none';
 $('ctl').style.visibility='hidden';$('replayBar').style.display='flex';$('dist').style.visibility='hidden';$('flagTag').style.visibility='hidden';$('pingTag').style.display='none';ball.visible=true;dots.forEach(d=>d.visible=false);ring.visible=false;clubG.visible=false}
function endReplay(){if(!replay)return;const r=replay;replay=null;$('ctl').style.visibility='';$('replayBar').style.display='none';$('dist').style.visibility='';
 trail.length=0;lastRec.pts.forEach(q=>trail.push(new THREE.Vector3(q[1],q[2],q[3])));
 if(r.card==='grid'){$('card').style.display='grid';ball.visible=false}else if(OPT.replay)$('replayBtn').style.display='block';snapCam()}
function replayFrame(dt){const r=replay;r.t+=dt;const[b,i]=sampleRec(r.t),P=lastRec.pts;
 ball.position.copy(b);const cd=camera.position.distanceTo(b),bs=Math.max(1,cd/35);ball.scale.setScalar(bs);
 const gy=hgt(b.x,b.z);blob.position.set(b.x,gy+.05,b.z);blob.scale.setScalar(bs*Math.max(.4,1-(b.y-gy)/30));
 trail.length=0;for(let k=0;k<=i&&k<P.length;k++)trail.push(new THREE.Vector3(P[k][1],P[k][2],P[k][3]));trail.push(b.clone());drawTrail();
 let c=r.cams.findIndex(q=>r.t<q.until);if(c<0)c=r.cams.length-1;const cam=r.cams[c];
 if(cam.follow){const q=P[Math.max(0,i-3)],vx=b.x-q[1],vz=b.z-q[3],l=Math.hypot(vx,vz)||1;camT.set(b.x-vx/l*7,Math.max(b.y+2.5,hgt(b.x,b.z)+2),b.z-vz/l*7);
  if(c!==r.cam)camera.position.copy(camT);else camera.position.lerp(camT,1-Math.exp(-dt*4))}
 else if(c!==r.cam)camera.position.copy(cam.p);
 if(c!==r.cam)look.copy(b);else look.lerp(b,1-Math.exp(-dt*10));r.cam=c;camera.lookAt(look);
 if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0}
 if(r.t>r.T+1.2)endReplay()}
// ================= loop =================
let last=performance.now();
function frame(now){const dt=Math.min(.033,(now-last)/1000);last=now;
 if(replay){replayFrame(dt);renderer.render(scene,camera);requestAnimationFrame(frame);return}
 if(mode==='aim')aim+=aimTurn*(CLUBS[ci].put?.5:.9)*dt;
 if(mode==='meter'){meterT+=dt;meterM=.5-.5*Math.cos(meterT*CLUBS[ci].ms*Math.PI);$('mark').style.top=(100-100*meterM)+'%'}
 const px=pos.x,pz=pos.z;step(dt);club3d(dt);
 if(mode==='fly'||mode==='roll'){shotT+=dt;if(rec.length<5000)rec.push([shotT,pos.x,pos.y,pos.z])}
 if(mode==='sink'){sinkT+=dt;pos.x+=(cup.x-pos.x)*Math.min(1,dt*12);pos.z+=(cup.z-pos.z)*Math.min(1,dt*12);pos.y=cup.y+R-sinkT*1.2;if(sinkT>.45){ball.visible=false;finish()}}
 ball.position.copy(pos);const ml=Math.hypot(pos.x-px,pos.z-pz);
 if(ml>1e-5&&mode==='roll')ball.rotateOnWorldAxis(new THREE.Vector3((pos.z-pz)/ml,0,-(pos.x-px)/ml),ml/R);
 const cd=camera.position.distanceTo(pos),bs=Math.max(1,cd/35);ball.scale.setScalar(bs);
 const gy=hgt(pos.x,pos.z);blob.visible=ball.visible;blob.position.set(pos.x,gy+.05,pos.z);blob.scale.setScalar(bs*Math.max(.4,1-(pos.y-gy)/30));
 flagG.scale.setScalar(Math.max(1,camera.position.distanceTo(cup)/40));
 if(ping.visible)ping.scale.setScalar(Math.max(1,camera.position.distanceTo(ping.position)/30));
 preview();
 if((mode==='fly'||mode==='roll')&&trail.length<TMAX&&(!trail.length||trail[trail.length-1].distanceToSquared(pos)>.25))trail.push(pos.clone());
 drawTrail();
 const dh=Math.round(toHole());
 if(mode==='fly'||mode==='roll')$('dist').innerHTML=`${Math.round(Math.hypot(pos.x-safe.x,pos.z-safe.z))} m<small>this shot</small>`;
 else $('dist').innerHTML=`${dh} m<small>to the hole · ${elev(cup.y-pos.y+R)}</small>`;
 tag($('flagTag'),tv.set(cup.x,cup.y+2.6*flagG.scale.x,cup.z),`${dh} m`);
 if(pingP)tag($('pingTag'),tv.set(pingP.x,pingP.y+2.2*ping.scale.x,pingP.z),`${Math.round(Math.hypot(pingP.x-pos.x,pingP.z-pos.z))} m · ${elev(pingP.y-pos.y+R)} · ${Math.round(Math.hypot(pingP.x-cup.x,pingP.z-cup.z))} m to hole`);
 const fx=look.x-camera.position.x,fz=look.z-camera.position.z,fl=Math.hypot(fx,fz)||1,wf=(wind.x*fx+wind.z*fz)/fl,wr=(-wind.x*fz+wind.z*fx)/fl;
 $('arrow').style.transform=`rotate(${Math.atan2(wr,wf)*57.3}deg)`;
 if(wind.length()>.1)flagG.rotation.y=Math.atan2(-wind.z,wind.x);
 if(flag){const a=flag.geometry.attributes.position,t=now/250;for(let k=0;k<a.count;k++){const x=a.getX(k);a.setZ(k,Math.sin(x*7-t)*.08*x*(.4+wind.length()/4))}a.needsUpdate=true}
 for(let k=conf.length-1;k>=0;k--){const c=conf[k],u=c.userData;u.v.y-=9*dt;c.position.addScaledVector(u.v,dt);c.rotation.x+=dt*6;c.rotation.y+=dt*4;u.t-=dt;if(u.t<0){scene.remove(c);conf.splice(k,1)}}
 if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0}
 camTarget();const f=1-Math.exp(-dt*(mode==='fly'?3.5:view==='map'?2.5:5));
 if(view==='free'){const fw=(fkeys.has('f')?1:0)-(fkeys.has('b')?1:0)+free.go,st=(fkeys.has('r')?1:0)-(fkeys.has('l')?1:0),up=(fkeys.has('u')?1:0)-(fkeys.has('d')?1:0)+free.lift,
  sy=Math.sin(free.yaw),cy=Math.cos(free.yaw),sp=28*dt;free.p.x+=(sy*fw-cy*st)*sp;free.p.z+=(cy*fw+sy*st)*sp;free.p.y=Math.max(hgt(free.p.x,free.p.z)+1.5,free.p.y+up*sp*.8);camTarget();camera.position.copy(camT);look.copy(lookT)}
 else{camera.position.lerp(camT,f);look.lerp(lookT,f)}
 const cg=hgt(camera.position.x,camera.position.z)+1.2;if(camera.position.y<cg)camera.position.y=cg;camera.lookAt(look);
 clearView();
 renderer.render(scene,camera);requestAnimationFrame(frame)}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.8?72:55;camera.updateProjectionMatrix()}
addEventListener('resize',()=>{resize();drawPad()});resize();
// keep progress if the Claude preview reloads; on GitHub Pages this is skipped
let hotData=null;const hot=window.claude?.hot;if(hot)hot.snapshot(()=>({hi,scores:practice?[]:scores}));
const start=d=>{hotData=d&&Number.isInteger(d.hi)&&d.hi>=0&&d.hi<HOLES.length?d:null;const sv=lsGet('coopersGolf.round')||hotData;
 if(sv&&Array.isArray(sv.scores)&&sv.hi<HOLES.length)scores=sv.scores;startHole(sv&&sv.hi<HOLES.length?sv.hi:0,true);openMenu(false);requestAnimationFrame(frame)};
hot?.ready?hot.ready(start):start(hot?.data??{});
}
