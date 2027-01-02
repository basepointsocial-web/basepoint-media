// StoryForge town kit: small original block-toy world. One shot = set + props + people + camera.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
let R=null;
const SETS={
 snow:{sky:'#a9c4d8',ground:'#eef3f7',fog:[40,130],sun:2.2,hemi:1.5,flakes:260},
 storm:{sky:'#8197a8',ground:'#dfe7ee',fog:[14,62],sun:1.0,hemi:1.5,flakes:900,wind:1},
 day:{sky:'#8fd0f2',ground:'#8cc26a',fog:[50,160],sun:2.7,hemi:1.4},
 plains:{sky:'#f3cf94',ground:'#cdb163',fog:[50,150],sun:2.6,hemi:1.3},
 night:{sky:'#141c33',ground:'#39465f',fog:[35,120],sun:1.5,hemi:1.35,stars:1},
 snownight:{sky:'#17223d',ground:'#b9c8dc',fog:[35,120],sun:1.4,hemi:1.3,stars:1,flakes:200},
 dusk:{sky:'#e58f6d',ground:'#6f8a5a',fog:[40,140],sun:2.1,hemi:1.1},
 room:{sky:'#d9c7a5',ground:'#9a6d46',fog:[60,200],sun:1.7,hemi:1.7,room:1}};
const mats={};const M=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]??=new T.MeshStandardMaterial({color:c,roughness:.82,metalness:0,...o})};
const box=(w,h,d,c,r=.05,o)=>{const m=new T.Mesh(r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)):new T.BoxGeometry(w,h,d),M(c,o));m.castShadow=m.receiveShadow=true;return m};
const at=(m,x,y,z)=>{m.position.set(x,y,z);return m};
const rng=s=>()=>{s=(s*16807+11)%2147483647;return s/2147483647};
const pick=(a,r)=>a[Math.floor(r()*a.length)];
function label(text,w,h,bg='#F3EEE2',fg='#14161A',font='Anton'){
 const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);
 const L=String(text).split('|');let s=c.height/L.length*.78;g.font=`${s}px ${font}`;const mw=Math.max(...L.map(l=>g.measureText(l).width));if(mw>930)s*=930/mw;
 g.font=`${s}px ${font}`;g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';L.forEach((l,i)=>g.fillText(l,512,c.height*(i+.5)/L.length+s*.04));
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false}));}

export function person(o={}){
 const r=rng((o.seed??1)*977+5), g=new T.Group(), insp=o.look==='inspector', elder=o.look==='elder';
 const skin=o.skin??pick(['#f0c7a0','#c98f62','#8b5a3c','#e6b48a','#6f4630'],r);
 const coat=insp?'#F2C230':elder?'#7d5ba6':o.coat??pick(['#C8372D','#2f6fb3','#3d8b5f','#8a5bb0','#d97a2b','#4a5568','#c05a86'],r);
 const pants=insp?'#28324a':pick(['#2d3748','#5a4632','#34495e','#3f3f46'],r), hair=insp?'#3b2618':elder?'#e9e9ee':pick(['#1f1a17','#5b3a21','#b5793a','#7a2f1d','#d8b25c'],r);
 const torso=at(box(.92,.95,.56,coat,.16),0,1.12,0);
 const head=new T.Group();head.position.y=2.02;
 head.add(box(.94,.88,.84,skin,.24));
 const eye=x=>{const e=at(box(.1,.17,.05,'#1b1b1f',.04),x,.03,.42);head.add(e);return e};const eyes=[eye(-.19),eye(.19)];
 const brow=[-.19,.19].map(x=>{const b=at(box(.2,.05,.05,hair,.02),x,.21,.43);head.add(b);return b});
 const mouth=at(box(.24,.06,.05,'#7a2b2b',.02),0,-.2,.42);head.add(mouth);
 head.add(at(box(.12,.12,.1,skin,.05),0,-.07,.45));
 if(insp){head.add(at(box(1.18,.1,1.12,'#C8372D',.05),0,.42,.06),at(box(.8,.36,.78,'#C8372D',.14),0,.6,0));torso.add(at(box(.98,.2,.64,'#C8372D',.08),0,.46,0));
   torso.add(at(box(.5,.4,.16,'#7a4b2a',.05),.45,-.28,.28));const st=at(box(.09,1.15,.62,'#7a4b2a',.03),0,.05,0);st.rotation.z=.75;torso.add(st);}
 else if(elder){head.add(at(box(1.0,.34,.9,hair,.15),0,.36,-.02),at(box(.5,.34,.4,hair,.15),0,.62,-.2));for(const x of[-.19,.19]){const t=new T.Mesh(new T.TorusGeometry(.13,.02,8,20),M('#333'));head.add(at(t,x,.03,.46));}torso.add(at(box(.7,.8,.08,'#F3EEE2',.05),0,-.1,.28));}
 else {const st=Math.floor(r()*3);head.add(at(box(1.0,st===1?.5:.32,.9,hair,.14),0,st===1?.32:.36,-.03));if(st===2)head.add(at(box(1.02,.8,.3,hair,.12),0,0,-.34));if(o.hat)head.add(at(box(1.04,.4,.96,o.hat,.16),0,.44,0));}
 const limb=(x,y,w,h,c,end)=>{const p=new T.Group();p.position.set(x,y,0);p.add(at(box(w,h,w*1.05,c,.1),0,-h/2+.06,0));p.add(at(box(w*1.04,.2,w*(end[1]),end[0],.07),0,-h+.06,end[2]||0));return p};
 const la=limb(-.61,1.52,.28,.82,coat,[skin,1.05]),ra=limb(.61,1.52,.28,.82,coat,[skin,1.05]);
 const ll=limb(-.23,.72,.36,.7,pants,['#1f1f24',1.5,.07]),rl=limb(.23,.72,.36,.7,pants,['#1f1f24',1.5,.07]);
 g.add(torso,head,la,ra,ll,rl);g.scale.setScalar(o.size??1);
 g.userData={head,torso,la,ra,ll,rl,mouth,eyes,brow,o,ph:r()*6};return g;}
function act(g,t,secs){const u=g.userData,o=u.o,a=o.act||'idle',p=u.ph;let k=t*(o.pace??1);
 u.torso.position.y=1.12+Math.sin(t*3+p)*.015;u.head.position.y=2.02+Math.sin(t*3+p)*.022;u.head.rotation.set(0,Math.sin(t*1.1+p)*.12,0);
 for(const l of[u.la,u.ra,u.ll,u.rl])l.rotation.set(0,0,0);u.la.rotation.z=-.08;u.ra.rotation.z=.08;
 const bl=((t+p)%3.1)<.1?.12:1;u.eyes.forEach(e=>e.scale.y=bl);
 if(o.to){const f=Math.min(1,t/(o.arrive??secs));g.position.x=o.x+(o.to[0]-o.x)*f;g.position.z=o.z+(o.to[1]-o.z)*f;
  if(f<1){const s=a==='run'?13:8,A=a==='run'?1:.62;const q=Math.sin(t*s+p);u.ll.rotation.x=q*A;u.rl.rotation.x=-q*A;u.la.rotation.x=-q*A;u.ra.rotation.x=q*A;g.position.y=(o.y||0)+Math.abs(Math.cos(t*s+p))*.08;g.rotation.y=Math.atan2(o.to[0]-o.x,o.to[1]-o.z);if(a==='run')u.torso.rotation.x=.12;}
  else {g.rotation.y=T.MathUtils.degToRad(o.face??0);g.position.y=o.y||0}}
 const talk=()=>{u.mouth.scale.y=1+Math.abs(Math.sin(t*15))*2.2};
 if(o.talk||a==='talk')talk();
 if(a==='talk'){u.ra.rotation.x=-.9-Math.sin(t*5)*.25;u.ra.rotation.z=.25;}
 if(a==='wave'){u.ra.rotation.z=2.55+Math.sin(t*11)*.3;}
 if(a==='point'){u.ra.rotation.x=-1.55;u.ra.rotation.z=.12+Math.sin(t*4)*.05;talk();}
 if(a==='up'){u.ra.rotation.x=-2.7;u.head.rotation.x=-.45;}
 if(a==='shrug'){const s=Math.max(0,Math.sin(t*2.4));u.la.rotation.z=-.5-s*.75;u.ra.rotation.z=.5+s*.75;u.la.rotation.x=u.ra.rotation.x=-.7;u.head.rotation.z=s*.16;talk();}
 if(a==='jump'){g.position.y=(o.y||0)+Math.abs(Math.sin(t*6+p))*.55;u.la.rotation.z=-2.5;u.ra.rotation.z=2.5;}
 if(a==='read'){u.la.rotation.x=u.ra.rotation.x=-1.15;u.la.rotation.z=.25;u.ra.rotation.z=-.25;u.head.rotation.x=.3;}
 if(a==='panic'){u.la.rotation.z=-2.4+Math.sin(t*22)*.3;u.ra.rotation.z=2.4+Math.sin(t*20)*.3;u.head.rotation.y=Math.sin(t*9)*.6;u.brow.forEach(b=>b.position.y=.3);u.mouth.scale.y=3.4;}
 if(a==='cold'){g.position.x=(o.to?g.position.x:o.x)+Math.sin(t*42)*.018;u.la.rotation.x=u.ra.rotation.x=-1.2;u.la.rotation.z=.6;u.ra.rotation.z=-.6;}
 if(a==='sit'){u.ll.rotation.x=u.rl.rotation.x=-1.5;}
 if(a==='stamp'){u.ra.rotation.x=-1.0-Math.abs(Math.sin(t*4.2))*1.2;}
 if(a==='shock'){u.brow.forEach(b=>b.position.y=.32);u.mouth.scale.set(.8,4,1);u.la.rotation.x=u.ra.rotation.x=-.5;}
}
const P={
 tower(o,r){const g=new T.Group(),n=o.floors??14,w=o.w??13,d=5,h=.98;const wing=[[-w/3,0],[0,.35],[w/3,0]];
  const lit=[],geo=new T.BoxGeometry(.72,.56,.08);for(const[wx,dz]of wing){g.add(at(box(w/3-.08,n*h+.6,d,o.c??'#d8c3a0',.06),wx,(n*h+.6)/2,dz));g.add(at(box(w/3+.1,.3,d+.3,'#8d5a44',.05),wx,n*h+.7,dz));
   for(let f=0;f<n;f++)for(let i=0;i<4;i++){lit.push([wx+(i-1.5)*(w/3-.5)/4,f*h+.85,dz+d/2+.03])}}
  for(const on of[1,0]){const L=lit.filter(()=>1).filter((_,i)=>((i*7919+13)%10<(o.lit??6))===!!on);const im=new T.InstancedMesh(geo,on?M('#ffd98a',{emissive:'#ffb648',emissiveIntensity:o.glow??.55}):M('#4b6078',{roughness:.3}),L.length);const m=new T.Matrix4();L.forEach((p,i)=>im.setMatrixAt(i,m.makeTranslation(...p)));g.add(im)}
  g.add(at(box(2.2,1.7,.3,'#5b3a2a',.05),0,.85,d/2+.42),at(box(3.2,.2,1.4,'#8d5a44',.05),0,1.9,d/2+.8));return g},
 cutaway(o){const g=new T.Group(),names=o.rooms??['POST OFFICE','MARKET','CHURCH','POLICE','CLINIC','HOME'];const cols=['#e7a977','#8fc1a9','#c9b3e6','#8fb4dd','#f0d58c','#e79a9a'];
  names.forEach((n,i)=>{const y=i*2.9;g.add(at(box(6.4,.18,3.2,'#8d5a44',0),0,y,0),at(box(6.4,2.8,.15,cols[i%6],0),0,y+1.45,-1.5),at(box(.18,2.9,3.2,'#d8c3a0',0),-3.2,y+1.4,0),at(box(.18,2.9,3.2,'#d8c3a0',0),3.2,y+1.4,0));
   g.add(at(label(n,2.9,.62,'#14161A','#F2C230'),-1.35,y+2.5,1.62));g.add(at(box(1.7,.85,.7,'#a87447',.04),-1.6,y+.52,-.4));const p=person({seed:i*3+4,act:i%2?'idle':'wave'});p.scale.setScalar(.72);at(p,-1.6,y+.09,-1.0);g.userData.kids=(g.userData.kids||[]).concat(p);g.add(p);});
  g.add(at(box(1.5,names.length*2.9,.1,'#59606b',0),2.2,names.length*1.45,-1.38));
  const car=new T.Group();car.add(at(box(1.3,2.3,.1,'#c9ced6',.02),0,1.15,-1.2),at(box(1.4,.1,1.2,'#7b828c',.02),0,.05,-.6));const v=person({look:'inspector'});v.scale.setScalar(.72);v.position.set(0,.1,-.5);car.add(v);car.position.x=2.2;g.add(car);g.userData.car=car;g.userData.v=v;
  g.userData.tick=(t,s)=>{const stops=o.stops??[0,names.length-1];const f=Math.min(1,t/s)*(stops.length-1),i=Math.min(stops.length-2,Math.floor(f)),q=T.MathUtils.smoothstep(f-i,.12,.8);car.position.y=(stops[i]+(stops[i+1]-stops[i])*q)*2.9+.09;act(v,t,s);g.userData.kids.forEach(k=>act(k,t,s))};return g},
 house(o,r){const g=new T.Group(),c=o.c??pick(['#d9583b','#e0a23b','#4b86b4','#7ba05b','#b8627d','#e8dcc2'],r),w=o.w??3.2;g.add(at(box(w,2.3,2.8,c,.05),0,1.15,0));for(const s of[-1,1]){const p=at(box(w+.4,.16,1.95,o.roof??'#5a3a32',.03),0,2.78,s*.78);p.rotation.x=s*.62;g.add(p)}
  const gab=new T.Mesh(new T.CylinderGeometry(0,1.62,1.1,4,1),M(c));g.add(at(box(.75,1.35,.08,'#5a3a2a',.02),0,.68,1.42));for(const x of[-1,1])g.add(at(box(.6,.6,.08,'#ffe2a0',.02,{emissive:'#ffb648',emissiveIntensity:o.glow??.25}),x,1.35,1.42));if(o.sign)g.add(at(label(o.sign,w*.8,.55,'#14161A','#F2C230'),0,2.05,1.48));return g},
 tree(o,r){const g=new T.Group(),s=.8+r()*.7,c=o.snow?'#6f9484':'#3f7d4e';g.add(at(box(.3,1,.3,'#6b4a30',.03),0,.5,0));for(let i=0;i<3;i++){const m=new T.Mesh(new T.ConeGeometry(1.25-i*.32,1.3,7),M(c));m.castShadow=true;g.add(at(m,0,1.4+i*.75,0));if(o.snow){const q=new T.Mesh(new T.ConeGeometry(.8-i*.2,.7,7),M('#ffffff'));g.add(at(q,0,1.78+i*.75,0))}}g.scale.setScalar(s);return g},
 forest(o,r){const g=new T.Group();for(let i=0;i<(o.n??26);i++){const t=P.tree(o,r);g.add(at(t,(r()-.5)*(o.w??50),0,(r()-.5)*(o.d??10)))}return g},
 mountains(o,r){const g=new T.Group();for(let i=0;i<(o.n??11);i++){const h=12+r()*16,m=new T.Mesh(new T.ConeGeometry(h*.85,h,5),M(o.c??'#66788c',{flatShading:true}));const x=(i-(o.n??11)/2)*9+r()*4,z=-r()*12;g.add(at(m,x,h/2-1,z));if(!o.bare){const k=new T.Mesh(new T.ConeGeometry(h*.85*.42,h*.42,5),M('#fbfdff',{flatShading:true}));k.rotation.y=m.rotation.y=r()*3;g.add(at(k,x,h-h*.21-.95,z))}}return g},
 graves(o,r){const g=new T.Group(),n=o.cols??16,m=o.rows??16,geo=new RoundedBoxGeometry(.8,1.1,.22,2,.1);const im=new T.InstancedMesh(geo,M('#c9ccd1'),n*m);im.castShadow=true;const M4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();let k=0;for(let i=0;i<n;i++)for(let j=0;j<m;j++){e.set(0,(r()-.5)*.2,(r()-.5)*.09);M4.compose(new T.Vector3((i-(n-1)/2)*1.55,.5,-j*1.9),q.setFromEuler(e),new T.Vector3(1,.8+r()*.5,1));im.setMatrixAt(k++,M4)}g.add(im);return g},
 grave(o){const g=new T.Group();g.add(at(box(1.5,1.9,.35,'#c9ccd1',.2),0,.95,0),at(label(o.text??'RIP',1.15,.9,'#c9ccd1','#3a3f47'),0,1.15,.19),at(box(1.9,.2,.8,'#aab0b8',.05),0,.1,0));return g},
 sign(o){const g=new T.Group(),w=o.w??4.2,h=o.h??1.7;g.add(at(box(.2,o.y??2.6,.2,'#6b4a30',.03),-w*.36,(o.y??2.6)/2,-.1),at(box(.2,o.y??2.6,.2,'#6b4a30',.03),w*.36,(o.y??2.6)/2,-.1),at(box(w+.2,h+.2,.14,o.edge??'#14161A',.06),0,o.y??2.6,0),at(label(o.text,w,h,o.bg??'#F3EEE2',o.fg??'#14161A'),0,o.y??2.6,.08));return g},
 car(o,r){const g=new T.Group(),c=o.c??pick(['#C8372D','#2f6fb3','#e0a23b','#59806a','#e8e3d6'],r);g.add(at(box(1.7,.7,3.5,c,.16),0,.72,0),at(box(1.45,.62,1.8,'#2b3440',.14),0,1.3,-.15),at(box(1.5,.12,1.6,c,.06),0,1.62,-.15));for(const x of[-.8,.8])for(const z of[-1.1,1.1]){const w=new T.Mesh(new T.CylinderGeometry(.37,.37,.26,16),M('#1b1c20'));w.rotation.z=Math.PI/2;w.castShadow=true;g.add(at(w,x,.38,z))}for(const x of[-.55,.55])g.add(at(box(.32,.2,.06,'#fff3c4',.03,{emissive:'#ffe08a',emissiveIntensity:1.2}),x,.78,1.76));return g},
 train(o){const g=new T.Group();for(let i=0;i<4;i++)g.add(at(box(2.3,2.5,5.4,i?'#2f6fb3':'#F2C230',.18),0,1.75,-i*5.8),at(box(2.34,.6,4.6,'#ffe2a0',.05,{emissive:'#ffb648',emissiveIntensity:.5}),0,2.2,-i*5.8),at(box(2,.5,5,'#22252b',.05),0,.35,-i*5.8));g.add(at(box(.5,.4,.08,'#fff3c4',.05,{emissive:'#ffe9a8',emissiveIntensity:2}),0,1.2,2.74));return g},
 tunnel(o){const g=new T.Group();const rock=new T.Mesh(new T.DodecahedronGeometry(13,1),M('#77869a',{flatShading:true}));g.add(at(rock,0,1,-13.6));const c=new T.Mesh(new T.DodecahedronGeometry(9,1),M('#f6fafd',{flatShading:true}));g.add(at(c,1,8.6,-14.5));
  const s=new T.Shape();s.moveTo(-3.6,0);s.lineTo(-3.6,4.2);s.absarc(0,4.2,3.6,Math.PI,0,true);s.lineTo(3.6,0);s.lineTo(2.5,0);s.lineTo(2.5,3.7);s.absarc(0,3.7,2.5,0,Math.PI,false);s.lineTo(-2.5,0);const f=new T.Mesh(new T.ExtrudeGeometry(s,{depth:2.4,bevelEnabled:false,curveSegments:20}),M('#cfc8ba'));f.castShadow=true;g.add(at(f,0,0,-.4));
  g.add(at(new T.Mesh(new T.PlaneGeometry(5,6.3),new T.MeshBasicMaterial({color:'#07090d'})),0,3.1,-.2));
  if(o.door!=null){const d=new T.Group();for(let i=0;i<6;i++)d.add(at(box(5,1.02,.22,i%2?'#C8372D':'#F3EEE2',.02),0,i*1.04+.5,0));at(d,0,0,1.5);g.add(d);g.userData.tick=(t,s)=>{d.position.y=6.4*(1-T.MathUtils.smoothstep(t,s*(o.door||.15),s*.6))}}
  if(o.text)g.add(at(label(o.text,4.6,.95,'#14161A','#F2C230'),0,8.6,2.08));return g},
 road(o){const g=new T.Group();g.add(at(box(o.w??3.6,.06,o.l??90,'#4a4f59',0),0,.03,0));for(let i=0;i<(o.l??90)/4;i++)g.add(at(box(.16,.02,1.6,'#F2C230',0),0,.075,i*4-(o.l??90)/2));return g},
 telescope(o){const g=new T.Group();const top=new T.Group();const pts=[];for(let i=0;i<=16;i++){const x=i/16*7;pts.push(new T.Vector2(x,x*x*.045))}const d=new T.Mesh(new T.LatheGeometry(pts,40),M('#f4f6f8',{side:T.DoubleSide,roughness:.5}));d.castShadow=true;top.add(d);for(let i=0;i<14;i++){const b=at(box(.12,.12,7,'#aab3bd',0),0,1.0,0);const h=new T.Group();h.add(at(b,0,-.15,3.5));h.rotation.y=i/14*6.283;h.children[0].rotation.x=-.3;top.add(h)}const arm=at(box(.35,8.4,.35,'#dfe4e9',.05),3.4,4.2,0);arm.rotation.z=.36;top.add(arm,at(box(1.2,.9,1.0,'#C8372D',.1),1.6,8,0));top.position.y=11;
  g.add(top);for(const s of[-1,1])for(const k of[-1,1]){const l=at(box(.45,11.4,.45,'#dfe4e9',.05),s*3,5.4,k*2.4);l.rotation.z=s*.24;l.rotation.x=-k*.2;g.add(l)}g.add(at(box(11,.8,8.4,'#b9c2cb',.1),0,.6,0));for(const y of[3,6])g.add(at(box(7-y*.35,.25,.25,'#dfe4e9',.03),0,y,2),at(box(7-y*.35,.25,.25,'#dfe4e9',.03),0,y,-2));
  g.userData.tick=t=>{top.rotation.set(.55,0,0);g.rotation.y=(o.face??0)*Math.PI/180+t*.09};return g},
 waves(o){const g=new T.Group(),L=[];for(let i=0;i<5;i++){const m=new T.Mesh(new T.TorusGeometry(1,.05,8,40),new T.MeshBasicMaterial({color:o.c??'#F2C230',transparent:true}));g.add(m);L.push(m)}g.userData.tick=t=>L.forEach((m,i)=>{const f=((t*.55+i/5)%1);m.scale.setScalar(.3+f*(o.r??4));m.material.opacity=1-f});return g},
 phone(o){const g=new T.Group();g.add(box(1.9,3.7,.28,'#1b1d22',.2),at(label(o.text??'NO|SIGNAL',1.65,3.2,o.bg??'#C8372D','#F3EEE2'),0,0,.16));g.userData.tick=t=>{g.rotation.z=Math.sin(t*(o.buzz?40:2))*.05};return g},
 microwave(o){const g=new T.Group();g.add(at(box(2.6,1.6,1.5,'#e8e8ea',.1),0,.8,0),at(box(1.6,1.1,.06,'#22252b',.05,{emissive:o.on?'#ffb648':'#000000',emissiveIntensity:.8}),-.3,.8,.77),at(box(.4,1.1,.06,'#9aa1ab',.03),.95,.8,.77));return g},
 bar(o){const g=new T.Group();g.add(at(box(8,1.25,1.2,'#7a4b2a',.05),0,.62,0),at(box(8.4,.16,1.5,'#a8703f',.05),0,1.32,0));for(let i=0;i<13;i++){const b=new T.Group();const c=['#3d8b5f','#c98a2b','#C8372D','#4b86b4'][i%4];b.add(at(box(.3,.7,.3,c,.08),0,.35,0),at(box(.12,.35,.12,c,.03),0,.85,0));g.add(at(b,(i-6)*.6,2.85,-2.6))}g.add(at(box(8.4,.14,.6,'#5b3a2a',.02),0,2.8,-2.6),at(label(o.text??'TAVERN',3.4,.9,'#14161A','#F2C230'),0,4.6,-2.75));return g},
 desk(o){const g=new T.Group();g.add(at(box(3.6,.16,1.6,'#a8703f',.04),0,1.2,0),at(box(3.3,1.15,1.3,'#7a4b2a',.04),0,.58,0));if(o.text)g.add(at(label(o.text,2.6,.55,'#14161A','#F2C230'),0,.7,.67));const p=box(1.1,.05,.8,'#F3EEE2',.01);g.add(at(p,0,1.31,.1));return g},
 books(o,r){const g=new T.Group();for(let y=0;y<(o.rows??5);y++){g.add(at(box(o.w??7,.12,.8,'#7a4b2a',.02),0,y*1.05+.1,0));for(let x=-(o.w??7)/2+.2;x<(o.w??7)/2-.15;){const w=.12+r()*.16,h=.6+r()*.3;g.add(at(box(w,h,.55,pick(['#C8372D','#2f6fb3','#3d8b5f','#F2C230','#8a5bb0','#e8dcc2','#28324a'],r),.02),x+w/2,y*1.05+.16+h/2,0));x+=w+.02}}for(const s of[-1,1])g.add(at(box(.14,(o.rows??5)*1.05+.2,.85,'#5b3a2a',.02),s*(o.w??7)/2,(o.rows??5)*.525,0));return g},
 bed(o){const g=new T.Group();g.add(at(box(2.2,.5,4,'#7a4b2a',.05),0,.35,0),at(box(2.1,.35,3.8,'#f6f6f8',.12),0,.72,0),at(box(2.14,.3,2.4,o.c??'#4b86b4',.12),0,.86,.65),at(box(1.4,.25,.7,'#fff',.1),0,.98,-1.4));return g},
 bear(o){const g=new T.Group(),c='#f7f5ee';g.add(at(box(1.7,1.5,2.8,c,.4),0,1.5,0));const h=new T.Group();h.add(box(1.1,1,1.1,c,.3),at(box(.6,.45,.5,c,.15),0,-.15,.7),at(box(.24,.17,.12,'#1b1b1f',.04),0,-.02,.98),at(box(.1,.12,.05,'#1b1b1f',.02),-.24,.17,.56),at(box(.1,.12,.05,'#1b1b1f',.02),.24,.17,.56),at(box(.25,.25,.15,c,.08),-.42,.52,0),at(box(.25,.25,.15,c,.08),.42,.52,0));at(h,0,2.1,1.7);g.add(h);const L=[];for(const x of[-.5,.5])for(const z of[-.95,.95]){const l=new T.Group();l.add(at(box(.5,1.1,.55,c,.15),0,-.45,0));at(l,x,1,z);g.add(l);L.push(l)}g.userData.tick=(t,s)=>{L.forEach((l,i)=>l.rotation.x=Math.sin(t*6+(i%3?3.1:0))*.4);h.rotation.x=Math.sin(t*3)*.08;if(o.to){const f=Math.min(1,t/s);g.position.x=o.x+(o.to[0]-o.x)*f;g.position.z=o.z+(o.to[1]-o.z)*f}};return g},
 plane(o){const g=new T.Group();g.add(box(1.5,1.5,7,'#f4f6f8',.6),at(box(11,.2,1.6,'#C8372D',.06),0,0,.2),at(box(4,.16,.9,'#C8372D',.05),0,.4,-3.1),at(box(.18,1.7,1.1,'#C8372D',.05),0,1.2,-3.1),at(box(1.2,.4,.5,'#2b3440',.1),0,.45,3));return g},
 cityline(o,r){const g=new T.Group();for(let i=0;i<(o.n??22);i++){const h=3+r()*(o.h??13),w=2+r()*1.6;const b=at(box(w,h,2.4,pick(['#8f9bb0','#a7a1b8','#c2a48f','#7f94a3'],r),.04),(i-(o.n??22)/2)*2.7,h/2,-r()*7);g.add(b);for(let y=1;y<h-.5;y+=1.1)g.add(at(box(w*.7,.35,.04,'#ffe2a0',0,{emissive:'#ffb648',emissiveIntensity:.35}),b.position.x,y,b.position.z+1.22))}return g},
 pile(o,r){const g=new T.Group();for(let i=0;i<(o.n??30);i++){const m=o.c?box(.6,.55,.6,o.c,.1):box(.8,1.05,.2,'#b9bdc4',.08);m.rotation.set(r()*3,r()*3,r()*3);const q=r()*6.28,d=r()*2.2;g.add(at(m,Math.cos(q)*d,.3+(2.2-d)*r()*.9,Math.sin(q)*d))}return g},
 wall(o){return at(box(o.w??30,o.h??14,.3,o.c??'#e2cfa8',0),0,(o.h??14)/2,0)},
 window(o){const g=new T.Group();g.add(box(3.2,2.6,.12,'#6b4a30',.05),at(box(2.8,2.2,.1,o.c??'#9fc6de',0,{emissive:o.c??'#9fc6de',emissiveIntensity:.35}),0,0,.05),at(box(.12,2.2,.14,'#6b4a30',0),0,0,.08),at(box(2.8,.12,.14,'#6b4a30',0),0,0,.08));return g},
 virus(o){const g=new T.Group();const c=new T.Mesh(new T.IcosahedronGeometry(1,2),M('#7ba05b'));g.add(c);for(let i=0;i<26;i++){const v=new T.Vector3().setFromSphericalCoords(1.18,Math.acos(1-2*(i+.5)/26),i*2.4);const m=box(.16,.42,.16,'#C8372D',.05);m.position.copy(v);m.lookAt(0,0,0);m.rotateX(1.57);g.add(m)}g.userData.tick=t=>{g.rotation.y=t*.8;g.rotation.x=t*.4};return g},
 x(o){const g=new T.Group();for(const s of[-1,1]){const b=box(5.2,.8,.3,'#C8372D',.08);b.rotation.z=s*.785;g.add(b)}g.userData.tick=t=>g.scale.setScalar((o.s??1)*T.MathUtils.clamp(1.7-Math.max(0,t-(o.at??.3))*6,1,1.7)*(t>(o.at??.3)?1:.0001));return g},
 hill(o,r){const g=new T.Group(),c=o.c??'#c9824f';const m=new T.Mesh(new T.IcosahedronGeometry(6,2),M(c,{flatShading:true}));m.scale.set(1.25,.95,.8);m.castShadow=m.receiveShadow=true;g.add(at(m,0,.2,-4.4));for(const q of[-1,1]){const k=new T.Mesh(new T.IcosahedronGeometry(3.6,1),M('#b9713f',{flatShading:true}));k.scale.y=.7;g.add(at(k,q*7,.1,-5))}
  g.add(at(box(3.1,3.3,1.2,'#e8c9a0',.08),0,1.65,.3),at(box(1.6,2.5,.12,o.door??'#2f6fb3',.05),0,1.25,.95),at(box(.14,.14,.12,'#F2C230',.04),.55,1.2,1.04),at(box(3.5,.28,1.5,'#8d5a44',.05),0,3.4,.35));if(o.sign)g.add(at(label(o.sign,2.5,.55,'#14161A','#F2C230'),0,2.86,.96));
  const v=new T.Mesh(new T.CylinderGeometry(.16,.16,1.8,10),M('#dfe4e9'));v.castShadow=true;g.add(at(v,2.2,6.1,-3.6),at(box(.6,.16,.6,'#C8372D',.04),2.2,7.05,-3.6));return g},
 cave(o){const g=new T.Group(),c=o.c??'#d08a55',w=o.w??3.1,h=o.h??3.4;g.add(at(box(22,14,.4,'#c27a47',0),0,7,-3.6));for(let i=0;i<13;i++){const b=at(box(22,.07,.06,i%2?'#b06a3a':'#dc9a66',0),0,.5+i*.55,-3.36);b.rotation.z=(i%3-1)*.012;g.add(b)}
  const s=new T.Shape();s.moveTo(-13,-.2);s.lineTo(-13,16);s.lineTo(13,16);s.lineTo(13,-.2);s.lineTo(w,-.2);s.lineTo(w,h);s.absarc(0,h,w,0,Math.PI,false);s.lineTo(-w,-.2);const f=new T.Mesh(new T.ExtrudeGeometry(s,{depth:1.2,bevelEnabled:false,curveSegments:22}),M(c));f.castShadow=f.receiveShadow=true;g.add(at(f,0,0,-1.6));return g},
 lamp(o){const g=new T.Group();g.add(at(box(.05,1.4,.05,'#2b2b30',0),0,.9,0),at(box(.7,.34,.7,'#ffe2a0',.12,{emissive:'#ffb648',emissiveIntensity:1.3}),0,.1,0));return g},
 cross(o){const g=new T.Group(),c=o.c??'#7a4b2a';g.add(box(.26,2,.2,c,.03),at(box(1.2,.26,.2,c,.03),0,.35,0));return g},
 sunball(o){const g=new T.Group(),m=new T.Mesh(new T.SphereGeometry(2.2,24,16),new T.MeshBasicMaterial({color:'#fff0a8',fog:false}));g.add(m);const h=[1.35,1.75].map(k=>{const q=new T.Mesh(new T.SphereGeometry(2.2*k,24,16),new T.MeshBasicMaterial({color:'#ffd35a',transparent:true,opacity:.22,fog:false,depthWrite:false}));g.add(q);return q});g.userData.tick=t=>h.forEach((q,i)=>q.scale.setScalar(1+Math.sin(t*3+i)*.07));return g},
 opal(o){const g=new T.Group(),cs=['#5fe0d0','#7a8cff','#ff8ad0','#8cff9a','#ffd76a'];for(let i=0;i<9;i++){const m=new T.Mesh(new T.OctahedronGeometry(.34+(i%3)*.12),M(cs[i%5],{roughness:.15,emissive:cs[i%5],emissiveIntensity:.35}));m.castShadow=true;g.add(at(m,Math.cos(i*2.4)*.75*(i/9+.2),.35+(i%4)*.28,Math.sin(i*2.4)*.5))}g.userData.tick=t=>{g.rotation.y=(o.face??0)+t*.7};return g},
 turf(o){const g=new T.Group();g.add(at(box(1.5,.14,1.1,'#4fa84a',.04),0,.08,0),at(box(.05,.3,.05,'#fff',0),0,.28,0));const b=new T.Mesh(new T.SphereGeometry(.13,16,12),M('#ffffff'));g.add(at(b,0,.55,0));return g},
 flagpole(o){const g=new T.Group(),v=o.kind==='be',c=v?['#1b1b1f','#F2C230','#C8372D']:['#C8372D','#f6f6f8','#2f55a3'];g.add(at(box(.12,o.h??4.6,.12,'#dfe4e9',.02),0,(o.h??4.6)/2,0));const f=new T.Group();c.forEach((k,i)=>f.add(v?at(box(.62,1.2,.05,k,0),.37+i*.62,0,0):at(box(1.86,.4,.05,k,0),.99,.4-i*.4,0)));at(f,0,(o.h??4.6)-.7,0);g.add(f);g.userData.tick=t=>{f.rotation.y=Math.sin(t*2.4)*.16};return g},
 border(o){const g=new T.Group(),n=o.n??14;for(let i=0;i<n;i++){for(const a of[.785,-.785]){const b=box(.62,.05,.15,'#ffffff',0);b.rotation.y=a;g.add(at(b,0,.05,-i*1.5))}}if(o.letters!==0){const L=(t,x)=>{const q=label(t,1.3,1.1,o.lbg??'#8f959e','#ffffff');q.rotation.x=-Math.PI/2;g.add(at(q,x,.045,o.lz??-.4))};L('B',-1.2);L('NL',1.2)}return g},
 facade(o){const g=new T.Group(),w=5.4;g.add(at(box(w/2,3.6,2.6,o.a??'#e0a23b',.02),-w/4,1.8,0),at(box(w/2,3.6,2.6,o.b??'#4b86b4',.02),w/4,1.8,0),at(box(w+.5,.35,3,'#5a3a32',.05),0,3.75,0));for(const x of o.win??[-1.95,1.95])g.add(at(box(.85,.85,.08,'#ffe2a0',.02,{emissive:'#ffb648',emissiveIntensity:.3}),x,2.1,1.33));
  const d=new T.Group();d.add(box(1.35,2.3,.12,'#3b2a22',.04),at(box(1.1,2.05,.06,o.dc??'#C8372D',.03),0,0,.06),at(box(.13,.13,.1,'#F2C230',.03),.36,-.05,.12));at(d,o.door??0,1.15,1.36);g.add(d);if(o.line)g.add(at(box(.1,3.6,.05,'#ffffff',0),0,1.8,1.45));if(o.nums){g.add(at(label(o.nums[0],.75,.55,'#14161A','#F2C230'),-1.12,2.75,1.4),at(label(o.nums[1],.75,.55,'#2f55a3','#ffffff'),1.12,2.75,1.4))}
  if(o.doorTo!=null)g.userData.tick=(t,s)=>{const f=T.MathUtils.smoothstep(t,s*.25,s*.8);d.position.x=(o.door??0)+(o.doorTo-(o.door??0))*f;d.position.y=1.15+Math.abs(Math.sin(f*Math.PI*4))*.18};return g},
 table(o){const g=new T.Group();g.add(at(box(2,.14,1.3,'#f6f1e4',.05),0,1.12,0),at(box(.3,1.05,.3,'#5b3a2a',.03),0,.52,0));for(const x of[-.55,.55]){const p=new T.Mesh(new T.CylinderGeometry(.28,.28,.05,20),M('#ffffff'));g.add(at(p,x,1.22,.15),at(box(.24,.16,.2,x<0?'#C8372D':'#7ba05b',.05),x,1.3,.15))}return g},
 floor(o){const g=new T.Group();g.add(at(box(14,.04,30,o.a??'#c98f4a',0),-7,.02,0),at(box(14,.04,30,o.b??'#5f8fb8',0),7,.02,0));return g},
 smoke(o,r){const g=new T.Group(),L=[];for(let i=0;i<(o.n??12);i++){const m=new T.Mesh(new T.IcosahedronGeometry(.6,1),new T.MeshStandardMaterial({color:o.c??'#d8d8dc',transparent:true,roughness:1,depthWrite:false}));m.userData={p:i/(o.n??12),x:(r()-.5)*(o.w??.8),s:r()*6};g.add(m);L.push(m)}g.userData.tick=t=>L.forEach(m=>{const u=m.userData,f=(t*(o.v??.28)+u.p)%1;m.position.set(u.x+Math.sin(t*.9+u.s)*.4*f+f*(o.wind??.8),f*(o.h??5.5),0);m.scale.setScalar(.25+f*(o.r??1.9));m.material.opacity=.62*Math.sin(Math.PI*Math.min(1,f*1.02))});return g},
 crack(o,r){const g=new T.Group();let x=0;const L=[];for(let i=0;i<(o.n??9);i++){const b=box(.32+r()*.22,.05,1.25,'#ff7a2b',0,{emissive:'#ff5a14',emissiveIntensity:1.6}),k=box(.85+r()*.3,.03,1.4,'#2a1d18',0);const a=(i%2?1:-1)*(.35+r()*.3);b.rotation.y=k.rotation.y=a;x+=Math.sin(a)*.5;g.add(at(k,x,.03,-i*1.05),at(b,x,.055,-i*1.05));L.push(b)}g.userData.tick=t=>{for(const b of L)b.material.emissiveIntensity=1.3+Math.sin(t*5)*.5};return g},
 ember(o,r){const g=new T.Group();g.add(at(box(16,3.4,3,o.top??'#6f8a5a',0),0,o.gy??5.4,-1),at(box(16,.5,3.06,'#4f7a42',0),0,(o.gy??5.4)+1.7,-1),at(box(16,5.4,3,'#1d1a1c',0),0,1,-1));const L=[];for(let i=0;i<34;i++){const m=new T.Mesh(new T.DodecahedronGeometry(.35+r()*.45),new T.MeshStandardMaterial({color:'#3a1c12',emissive:'#ff5a14',emissiveIntensity:1,flatShading:true}));m.userData.p=r()*6;g.add(at(m,(r()-.5)*9,.4+r()*2.9,.55+r()*.3));L.push(m)}g.userData.tick=(t,s)=>L.forEach(m=>{const on=o.grow?T.MathUtils.smoothstep(t/s*9-1,Math.abs(m.position.x)-.8,Math.abs(m.position.x)+.8):1;m.material.emissiveIntensity=on*(.9+Math.sin(t*4+m.userData.p)*.55)});return g},
 dump(o,r){const g=new T.Group();for(let i=0;i<34;i++){const m=box(.35+r()*.6,.3+r()*.5,.35+r()*.5,pick(['#8a6f52','#5f6b75','#b08b57','#46525c','#a65a3c'],r),.04);m.rotation.set(r()*3,r()*3,r()*3);const q=r()*6.28,d=r()*2.4;g.add(at(m,Math.cos(q)*d,.2+(2.4-d)*r()*.8,Math.sin(q)*d*.7))}const F=[];if(o.fire)for(let i=0;i<9;i++){const m=new T.Mesh(new T.ConeGeometry(.42,1.5,7),new T.MeshBasicMaterial({color:i%2?'#ffb13b':'#ff6a1f'}));g.add(at(m,(i-4)*.42,1.6,(i%3-1)*.5));F.push(m)}g.userData.tick=t=>F.forEach((m,i)=>{m.scale.set(1,.75+Math.abs(Math.sin(t*7+i*1.7))*.7,1);m.position.y=1.5+m.scale.y*.35});return g},
 mule(o,r){const g=new T.Group(),c=o.c??pick(['#8a6446','#6f4c35','#a88562','#5c4433'],r),L=[];g.add(at(box(1.15,1.15,2.5,c,.28),0,1.75,0));
  const nk=at(box(.55,1.35,.62,c,.16),0,2.55,1.25);nk.rotation.x=.5;const h=new T.Group();h.add(box(.58,.6,1.15,c,.16),at(box(.46,.42,.34,'#d9c7ab',.1),0,-.08,.6),at(box(.08,.12,.05,'#1b1b1f',.02),-.3,.1,.16),at(box(.08,.12,.05,'#1b1b1f',.02),.3,.1,.16),at(box(.14,.72,.1,c,.05),-.17,.58,-.38),at(box(.14,.72,.1,c,.05),.17,.58,-.38),at(box(.62,.07,.66,'#C8372D',.02),0,-.02,.3));at(h,0,3.1,1.75);g.add(nk,h,at(box(.14,1.1,.14,'#2b2019',.05),0,1.5,-1.32),at(box(.2,1.1,.3,'#2b2019',.06),0,2.95,1.0));
  for(const x of[-.36,.36])for(const z of[-.85,.85]){const q=new T.Group();q.position.set(x,1.3,z);q.add(at(box(.32,1.3,.34,c,.08),0,-.6,0),at(box(.35,.2,.38,'#241b16',.04),0,-1.2,0));g.add(q);L.push(q)}
  if(o.load!==0){const k=['#e8e3d6','#2f6fb3','#b98a54'];g.add(at(box(1.3,.12,1.5,'#C8372D',.04),0,2.36,-.1));for(const s of[-1,1])g.add(at(box(.5,.9,1.3,o.bag??'#e8e3d6',.1),s*.82,1.9,-.1),at(box(.52,.3,1.32,'#2f6fb3',.04),s*.82,1.9,-.1));g.add(at(box(.9,.55,.95,k[2],.03),0,2.7,-.1),at(box(.92,.56,.16,'#e0c48f',.01),0,2.7,-.1));}
  g.userData.tick=t=>{const w=o.walk===0?0:1,p=(o.ph??0);L.forEach((q,i)=>q.rotation.x=w*Math.sin(t*7+p+(i===0||i===3?0:Math.PI))*.42);h.rotation.x=.12+Math.sin(t*(w?7:1.6)+p)*.07;h.rotation.y=w?0:Math.sin(t*.9+p)*.25};return g},
 canyon(o,r){const g=new T.Group(),cs=['#a9512f','#c56a3d','#b85c36','#d98a55','#c9744a','#e0a06c'];for(const s of[-1,1]){for(let z=0;z<(o.n??7);z++){let w=7+r()*2;for(let k=0;k<6;k++){const h=2.2+r()*1.3,y=k*2.7;const b=box(w*2,h+.7,7.4,cs[k],.12);at(b,s*((o.gap??5)+w+k*1.25+r()*.5),y+h/2-.2,-z*6.4);g.add(b)}}}if(o.back){for(let k=0;k<7;k++)g.add(at(box(60,2.9,4,cs[k%6],.1),0,k*2.7+1,-(o.n??7)*6.4-k*1.1))}return g},
 heli(o){const g=new T.Group(),c=o.c??'#2f6fb3';g.add(at(box(1.9,1.7,2.6,c,.5),0,0,0),at(box(1.5,1,.5,'#bfe3f2',.2),0,.1,1.2),at(box(.4,.4,3.2,c,.12),0,.3,-2.6),at(box(.12,1.1,.6,c,.04),0,.8,-4),at(box(.2,.5,.2,'#3a3f47',.03),0,1.05,0));for(const s of[-1,1])g.add(at(box(.14,.14,2.8,'#3a3f47',.04),s*.75,-1.25,0),at(box(.1,.6,.1,'#3a3f47',.02),s*.75,-.95,.6),at(box(.1,.6,.1,'#3a3f47',.02),s*.75,-.95,-.6));const ro=new T.Group();ro.add(box(8,.07,.34,'#22252b',.02));const r2=box(.34,.07,8,'#22252b',.02);ro.add(r2);at(ro,0,1.35,0);g.add(ro);g.userData.tick=t=>{ro.rotation.y=t*24};return g},
 parcel(o){const g=new T.Group();g.add(at(box(1.1,.9,1.1,o.c??'#b98a54',.03),0,.45,0),at(box(1.12,.91,.2,'#e0c48f',.01),0,.45,0));if(o.text)g.add(at(label(o.text,.9,.4,'#F3EEE2','#14161A'),0,.45,.57));return g},
};
export function makeTown(cv,s,secs){
 if(!R){R=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});R.setSize(1080,1920,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;}
 const E=SETS[s.set||'day'],S=new T.Scene();S.background=new T.Color(s.sky??E.sky);S.fog=new T.Fog(s.sky??E.sky,...E.fog);
 S.add(new T.HemisphereLight('#ffffff',E.stars?'#5a6a94':'#8a7f6d',E.hemi));const sun=new T.DirectionalLight(E.stars?'#9fb8ff':'#fff1d6',E.sun);const L=s.cam.look??[0,2,0];sun.position.set(L[0]+14,24,L[2]+16);sun.target.position.set(L[0],0,L[2]);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-24,right:24,top:26,bottom:-20,near:1,far:80});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun,sun.target);
 const gr=new T.Mesh(new T.PlaneGeometry(400,400),M(s.ground??E.ground));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;S.add(gr);
 const r=rng(s.seed??7),ticks=[];
 for(const p of s.props||[]){const[n,x,z,o={}]=p;const Q={...o,x,z};if(!P[n])throw new Error('unknown prop '+n);const g=P[n](Q,r);const base=n==='wall'?g.position.y:0;g.position.set(x,(o.y&&n!=='sign'?o.y:0)+base,z);if(o.face&&n!=='telescope')g.rotation.y=o.face*Math.PI/180;if(o.size)g.scale.setScalar(o.size);S.add(g);if(g.userData.tick)ticks.push(g.userData.tick);
  if(o.move)ticks.push((t,d)=>{const f=Math.min(1,t/d);g.position.x=x+o.move[0]*f;g.position.y=(o.y||0)+(o.move[2]||0)*f;g.position.z=z+o.move[1]*f});
  if(o.bob)ticks.push(t=>{g.position.y=(o.y||0)+Math.sin(t*2.2)*o.bob});}
 const ppl=[];for(const p of s.people||[]){const[x,z,o={}]=p;const g=person({...o,x,z});g.position.set(x,o.y||0,z);g.rotation.y=(o.face||0)*Math.PI/180;S.add(g);ppl.push(g)}
 let snow=null;if(E.flakes){const n=E.flakes,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(r()-.5)*44;a[i*3+1]=r()*26;a[i*3+2]=(r()-.5)*44}const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(a.slice(),3));snow=new T.Points(b,new T.PointsMaterial({color:'#fff',size:.19}));snow.userData.a=a;S.add(snow)}
 if(E.stars){const a=[];for(let i=0;i<420;i++){const q=r()*6.28,e=.12+r()*1.3;a.push(Math.cos(q)*Math.cos(e)*150,Math.sin(e)*150,Math.sin(q)*Math.cos(e)*150)}const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(a,3));S.add(new T.Points(b,new T.PointsMaterial({color:'#fff',size:1.1,fog:false})))}
 const C=new T.PerspectiveCamera(s.cam.fov??42,1080/1920,.1,400),A=new T.Vector3(...s.cam.from),B=new T.Vector3(...(s.cam.to??s.cam.from)),l1=new T.Vector3(...L),l2=new T.Vector3(...(s.cam.look2??L)),v=new T.Vector3();
 return t=>{const f=Math.min(1,t/secs),e=f*f*(3-2*f)*.6+f*.4;C.position.lerpVectors(A,B,e);v.lerpVectors(l1,l2,e);C.lookAt(v);
  ticks.forEach(k=>k(t,secs));ppl.forEach(p=>act(p,t,secs));
  if(snow){const a=snow.userData.a,q=snow.geometry.attributes.position;for(let i=0;i<a.length/3;i++){q.array[i*3]=((a[i*3]+(E.wind?t*16:Math.sin(t+i)*.5)+22)%44+44)%44-22+C.position.x*.3;q.array[i*3+1]=((a[i*3+1]-t*(E.wind?5:2.4))%26+26)%26}q.needsUpdate=true}
  R.render(S,C);return cv};
}
