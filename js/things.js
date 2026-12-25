'use strict';
// ================= HANDS: one thing at a time =================
Object.assign(state,{swing:null,bite:null,wide:[],wideE:0,shade:0,pot:0,sit:null,dead:null,flood:null,read:null,sip:0,paint:0,zoom:1});
const LEGS=['leg0','leg1','leg2'],loose={oars:Object.assign(oars,{isl:false}),head:{w:null,p:[0,0,0],yaw:0,isl:false}};
for(const[k,v]of[['journal','hang']])loose[k]={where:v,w:null,p:[0,0,0],yaw:0,isl:false};
for(const k of LEGS)loose[k]={where:'none',w:null,p:[0,0,0],yaw:0,isl:false,lit:0};
const whereIs=k=>k==='oars'?oars.where:k==='head'?state.head:loose[k].where,setWhere=(k,v)=>{if(k==='oars')oars.where=v;else if(k==='head')state.head=v;else loose[k].where=v};
const isLeg=k=>!!k&&k.startsWith('leg');
const holding=()=>state.read?'book':state.sip?'cup':state.bite?'food':['oars','head','journal',...LEGS].find(k=>whereIs(k)==='held')||null;
const isLoose=(k,w)=>{const L=loose[k];if(whereIs(k)!=='floor'||(w&&L.w!==w))return false;
  return!(L.w===maze&&w&&L.at==='spiral'&&(maze.at!=='spiral'?L.j>1:Math.abs(L.j-maze.j)>1))};
const loosePos=k=>{const L=loose[k];if(!L.isl)return L.p;const b=fromIsl(L.p[0],L.p[2]);return[b[0],L.p[1],b[1]]};
const looseYaw=k=>loose[k].yaw-(loose[k].isl?boat.h:0);
const SEATS=[[2.8,.5],[3.6,2.45],[3.7,.45]];
const sendHome=k=>{if(k==='oars')oars.where='wall';else if(k==='head')state.head='pike';else if(!isLeg(k))loose[k].where=TALE0[k];else{const s=SEATS[+k[3]];Object.assign(loose[k],{where:'floor',w:house,p:[s[0]-.35,0,s[1]-.3],yaw:1,isl:false,lit:0})}};
const keepLoose=()=>{for(const k in loose){const L=loose[k];if(!isLoose(k)||L.w!==maze)continue;const l=maze.lane;
  const ok=L.at==='grove'?maze.cur===L.cell&&L.cell.k[L.cell.b]==='grove':L.at==='spiral'?maze.cur===L.cell:maze.cells().has(L.cell)&&!(l&&(l.o===L.cell||l.to===L.cell)&&maze.inLane(l.o,l.d,L.p)<l.K-.8);if(!ok)sendHome(k)}};
function putDown(){
  const k=holding(),w=game.w,p=game.p;if(k==='book'){if(state.read.seq){closeLeaf();return}state.read=null;sfx.page();return}if(k==='cup'||k==='food'||!k||game.air||w===gullet)return;
  if(w===heaven)return;
  let q=[p[0]-Math.sin(game.yaw)*.75,p[1],p[2]-Math.cos(game.yaw)*.75];
  if(k==='journal')for(let d=1;d<2.5;d+=.25){const t=[p[0]-Math.sin(game.yaw)*d,p[1],p[2]-Math.cos(game.yaw)*d],u=[...t];push(w,u);if(w.bound&&w!==ocean)w.bound(u);if(Math.hypot(u[0]-t[0],u[2]-t[2])>.02)break;q=t}   // laid down where you can see it
  push(w,q);const L=loose[k];L.isl=false;
  if(w===ocean){if(state.ashore){const i=toIsl(q),n=nearIsle(q),W=toW(q);if(Math.hypot(W[0]-ISLES[n].x,W[1]-ISLES[n].z)>ISLES[n].R-.3){q=[...p];if(landH(p)<SEAY+.05)return}}else if(p[1]>-.12){const h=hullClamp(q);q=[h[0],p[1],h[2]]}else q=[...p]}
  if(w===maze&&maze.at==='grove'&&Math.hypot(q[0],q[2]-GZ)>10)q=[...p];
  const gy=ground(w,[q[0],p[1],q[2]]);q[1]=Math.abs(gy-p[1])>1.2?p[1]:gy;
  Object.assign(L,{w,p:q,yaw:game.yaw,at:maze.at,cell:maze.cur,j:maze.j});
  if(w===ocean&&state.ashore){const i=toIsl(q);L.isl=true;L.p=[i[0],q[1],i[1]];L.yaw=game.yaw+boat.h}
  setWhere(k,'floor');sfx.wood()}
for(const w of[ocean,house,field,maze,...PITS,mount])for(const k in loose){const R=k==='oars'?.8:.38;
  w.inter.push({get b(){const p=loosePos(k);return[p[0]-R,p[1]-.1,p[2]-R,p[0]+R,p[1]+.55,p[2]+R]},far:6,on:()=>isLoose(k,w),draw:d=>looseDraw[k](d,loosePos(k),looseYaw(k)),act(){setWhere(k,'held');if(k==='head')state.stage=2;if(k==='journal')openLeaves(0);else sfx.wood()}})}

// ================= THINGS THAT ANSWER WHEN TOUCHED =================
const boundsOf=g=>{const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9],a=p=>{for(let i=0;i<3;i++){b[i]=Math.min(b[i],p[i]);b[i+3]=Math.max(b[i+3],p[i])}};for(const q of g)if(q.q)q.q.forEach(a);else for(const s of[0,1])for(const t of[0,1])a([0,1,2].map(i=>q.o[i]+q.U[i]*s+q.V[i]*t));return b};
for(const w of[house,field,ocean]){w.things={};for(const n in w.parts){const g=w.parts[n],b=boundsOf(g);w.things[n]={n,b:b.map((v,i)=>v+(i<3?-.03:.03)),c:[0,1,2].map(i=>(b[i]+b[i+3])/2),lo:b[1],m:bake({grids:g.slice(),occ:w.occ},w.B),t:1e3,on:0,e:0}}}
{const all=World('rest');for(const n in field.parts)all.grids.push(...field.parts[n]);all.occ=field.occ;field.rest=bake(all,field.B)}
for(const i of[0,1,2])delete house.things['fruit'+i];
const H=house.things,Fd=field.things,Oc=ocean.things;
const about=(p,...m)=>mat(M4.tr(...p),...m,M4.tr(-p[0],-p[1],-p[2]));
const use=(w,n,act,M,o={})=>{const t=w.things[n];t.M=M;w.inter.push(Object.assign({b:t.b,thing:t,on:()=>!t.gone,act(){t.t=0;act(t)},draw:d=>d(t.m,t.M?t.M(t):I4)},o))};
const E3=t=>t*t*(3-2*t);
// the painting, the fire and the clock are there to be looked at, not touched (user's rule)
use(house,'stove',t=>{t.on=1-t.on;sfx.fire(t.on)});
WINF.forEach((r,q)=>{for(const s of[0,1])use(house,'curt'+q+s,()=>{const a=H['curt'+q+0],b=H['curt'+q+1];a.on=b.on=1-a.on;sfx.cloth()},t=>{const x=s?r[2]+.2:r[0]-.2;return mat(M4.tr(x,0,0),M4.sc(1+2.3*E3(t.e),1,1),M4.tr(-x,0,0))})});
// upper cupboard: something is in there
for(const s of['L','R'])use(house,'cab'+s,()=>{H.cabL.on=H.cabR.on=1-H.cabL.on;sfx.door(H.cabL.on);H.eyes.t=0},t=>about([5.11,0,s==='L'?-3.5:-1.5],M4.ry((s==='L'?-1:1)*E3(t.e)*2.0)));
use(house,'armchair',()=>sitDown());
for(let i=0;i<9;i++)use(house,'hint'+i,()=>{state.read={t:0,one:i};sfx.page()},null,{far:5});
for(const i of[0,1,2])use(house,'win'+i,()=>smash(i),null,{b:[WINB[i][0],WINB[i][1],-4.12,WINB[i][2],WINB[i][3],-3.94]});
// outside
use(field,'mail',t=>{t.n=1;sfx.click();feed(field,[1.55,1.3,8.05],'fruit',[.2,1.6,-1.3])},null,{on:()=>!Fd.mail.n});
use(field,'crown',t=>{sfx.leaves();if(t.n<3){t.n++;feed(field,[-13+(Math.random()-.5)*2,3.2,-5.6+Math.random()*1.2],'fruit',[0,0,1])}},t=>t.t>1.6?I4:about([-13,3,-7],M4.rz(Math.sin(t.t*17)*.05*(1-t.t/1.6)),M4.rx(Math.sin(t.t*13)*.04*(1-t.t/1.6))),{b:[-13.8,0,-7.8,-12.2,3.4,-6.2]});

// ================= BITS, FOOD, AND A CHAIR LEG =================
const bitM={};{const A=[.72,.6,.7],S=[.6,.5,.34],D=[.3,.9,.4],mk=(n,f)=>bitM[n]=prop(f,A,S,D);
  mk('wood',p=>box(p,-.16,-.03,-.035,.16,.03,.035,{t:'beam',c:0xffd0a0,rot:1,noOcc:1}));mk('slat',p=>box(p,-.2,-.05,-.018,.2,.05,.018,{t:'beam',c:0xffd0a0,rot:1,noOcc:1}));
  [0x2ec4c4,0xffc83c,0xe83e6c].forEach((c,i)=>mk('pot'+i,p=>{for(const s of[1,-1])quad(p,[-.07,-.05,s*.012],[.07,-.04,s*.012],[.02,.08,s*.012],[-.04,.06,s*.012],{t:'white',c},[0,0,s])}));
  mk('straw',p=>{for(let i=0;i<5;i++){const a=i*1.3;quad(p,[Math.cos(a)*.02,-.02,Math.sin(a)*.02],[Math.cos(a)*.04,.0,Math.sin(a)*.04],[Math.cos(a)*.2,.06+i*.01,Math.sin(a)*.2],[Math.cos(a)*.19,.03+i*.01,Math.sin(a)*.21],{t:'hay'},[0,1,0])}});
  mk('fluff',p=>blob(p,0,0,0,.09,.08,.09,{t:'fluff',lump:.5},6,4));mk('slime',p=>blob(p,0,0,0,.07,.07,.07,{t:'tent',lump:.3},6,4));mk('ember',p=>box(p,-.02,-.02,-.02,.02,.02,.02,{t:'white',c:0xffa030,glow:1.5,noOcc:1}))}
const foodM={hay:prop(p=>{for(let i=0;i<13;i++){const a=i*2.4,r=.05+.13*rnd(i,3);quad(p,[Math.cos(a)*r-.02,0,Math.sin(a)*r],[Math.cos(a)*r+.02,0,Math.sin(a)*r],[Math.cos(a)*(r+.12)+.02,.13+.1*rnd(i,4),Math.sin(a)*(r+.12)],[Math.cos(a)*(r+.12)-.02,.13+.1*rnd(i,4),Math.sin(a)*(r+.12)],{t:'hay'},[Math.cos(a),.6,Math.sin(a)])}blob(p,0,.06,0,.16,.08,.15,{t:'hay',lump:.3},7,4)},[.72,.62,.6],[.5,.44,.3],[.3,.9,.4])};
[0xf0384c,0x9ad83c,0xffb41e].forEach((c,i)=>foodM['fruit'+i]=prop(p=>{blob(p,0,.085,0,.095,.088,.095,{t:'white',c},8,6);box(p,-.008,.16,-.008,.008,.21,.008,{t:'beam',noOcc:1});quad(p,[0,.18,0],[.05,.2,.02],[.08,.23,0],[.03,.22,-.02],{t:'leaf'},[0,1,0])},[.66,.56,.64],[.6,.5,.36],[.3,.9,.4]));
let bits=[];const burst=(w,p,m,n,sp=1)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(1+Math.random()*2.4)*sp;bits.push({w,m,p:[p[0]+Math.cos(a)*.12,p[1]+(Math.random()-.4)*.4,p[2]+Math.sin(a)*.12],v:[Math.cos(a)*v,1.2+Math.random()*3*sp,Math.sin(a)*v],a:Math.random()*6,b:Math.random()*6,s:.75+Math.random()*.6,t:0})}while(bits.length>150)bits.shift()};
// food is counted: what is in the house, three from the tree, what falls out of things, and that is all
const foods=Array.from({length:32},()=>({on:false,w:null,p:[0,0,0],v:null,k:'fruit0'}));
const feed=(w,p,kind,v)=>{const f=foods.find(f=>!f.on);if(f)Object.assign(f,{on:true,w,p:[...p],v:v||null,k:kind==='fruit'?'fruit'+(Math.random()*3|0):kind,y:Math.random()*6})};
for(const w of[house,field])for(const f of foods)w.inter.push({get b(){const p=f.p;return[p[0]-.17,p[1]-.02,p[2]-.17,p[0]+.17,p[1]+.26,p[2]+.17]},on:()=>f.on&&f.w===w,draw:d=>d(foodM[f.k],mat(M4.tr(...f.p),M4.ry(f.y))),act(){f.on=false;state.bite={t:0,k:f.k}}});
const stock=()=>{foods.forEach(f=>f.on=false);for(const[x,y,z]of[[3.1,.9,1.4],[3.3,.9,1.42],[3.2,.92,1.57],[5.05,.98,-3.4],[5.2,.98,-3.2],[5.02,.98,-3.02]])feed(house,[x,y,z],'fruit');state.pot=Math.random()*3|0;H.painting.n=Fd.mail.n=0;Fd.crown.n=0;Fd.scare.n=0};
// what breaks
const colsNear=(w,x,z,r)=>w.cols.filter(c=>Math.abs((c.b[0]+c.b[3])/2-x)<r&&Math.abs((c.b[2]+c.b[5])/2-z)<r&&c.b[1]===0&&c.b[3]-c.b[0]<1.5);
const breaks=(w,n,o)=>{const t=w.things[n];t.M=o.M||null;w.inter.push({b:o.b||t.b,thing:t,on:()=>!t.gone,draw:d=>d(t.m,t.M?t.M(t):I4),act:o.act,whack:o.hit||o.act})};
SEATS.forEach(([x,z],i)=>{const t=H['seat'+i],go=()=>{t.gone=true;burst(house,[x,.5,z],'wood',9);burst(house,[x,.8,z],'slat',7);sfx.smash();Object.assign(loose['leg'+i],{where:'floor',w:house,p:[x-.3,0,z-.25],yaw:i*1.9,isl:false,lit:0})};
  for(const c of colsNear(house,x,z,.05))c.skip=()=>t.gone;breaks(house,'seat'+i,{act:go})});
[0,1,2].forEach(i=>breaks(house,'vase'+i,{act(){const t=H['vase'+i];t.gone=true;burst(house,t.c,'pot'+i,14,.7);sfx.glass();if(state.pot===i)feed(house,[-4.6,1.5,t.c[2]],'fruit',[1.6,1,0])}}));
{const t=H.crate;for(const c of colsNear(house,-3.65,2.05,.1))c.skip=()=>t.gone;for(const c of house.cols)if(Math.abs(c.b[0]+4)<.01&&Math.abs(c.b[1]-3.2)<.01&&Math.abs(c.b[3]+3.3)<.01)c.skip=()=>t.gone;
  breaks(house,'crate',{act(){t.gone=true;burst(house,[-3.65,3.5,2.05],'slat',14);sfx.smash();for(let i=0;i<2;i++)feed(house,[-3.8+i*.3,3.5,2.05],'fruit',[(i-.5)*1.4,1.5,-.8])}})}
for(const n in Fd)if(n.startsWith('bale')){const t=Fd[n];for(const c of colsNear(field,t.c[0],t.c[2],.05))c.skip=()=>t.gone;breaks(field,n,{act:undefined,hit(){t.gone=true;burst(field,t.c,'straw',22);sfx.hay();for(let i=0;i<2;i++)feed(field,[t.c[0]+(i-.5)*.6,.6,t.c[2]],'hay',[(i-.5)*2,2,1])}})}
breaks(field,'scare',{act:undefined,hit(lit){const t=Fd.scare;t.t=0;sfx.hay();burst(field,[9,1.3,17],'straw',10);const p=game.p,l=Math.hypot(p[0]-9,p[2]-17)||1;const n=lit?4-t.n:1;for(let i=0;i<n&&t.n<4;i++){t.n++;feed(field,[9+(p[0]-9)/l*.4,1.3,17+(p[2]-17)/l*.4],'hay',[(p[0]-9)/l*1.6+(Math.random()-.5)*2,1.8,(p[2]-17)/l*1.6+(Math.random()-.5)*2])}if(t.n>=4){t.gone=true;if(lit)burst(field,[9,1.4,17],'ember',22);burst(field,[9,1.4,17],'straw',26);burst(field,[9,1,17],'wood',6);sfx.smash()}},
  M:t=>{const u=t.t;return mat(about([9,0,17],M4.rx(u>1.2?0:Math.sin(u*17)*.16*(1-u/1.2)),M4.rz(u>1.2?0:Math.sin(u*13)*.12*(1-u/1.2))),M4.tr(9,0,17),M4.sc(1-t.n*.11,1-t.n*.03,1-t.n*.11),M4.tr(-9,0,-17))}});
Fd.scare.n=0;Fd.crown.n=0;
for(const i of[0,1,2]){const e=house.inter.find(e=>e.thing===H['win'+i]);e.whack=()=>smash(i)}
maze.reaches.forEach(t=>maze.inter.push({get b(){return[t.x-1.3,0,t.z-1.3,t.x+1.3,3.2,t.z+1.3]},on:()=>t.on&&t.e>.4&&!t.hurt,draw:d=>maze.drawReach(t,d),whack(lit){t.go=0;t.hurt=1;burst(maze,[t.x,1.2,t.z],'slime',12);maze.next=Math.max(maze.next,lit?28:7);sfx.yelp(.7)}}));
// fire to hold a chair leg in
const lightIt=()=>{const L=loose[holding()];L.lit=150;sfx.fire(1)};
// swing the leg into a fire and it catches: the hearth always, the stove when it is lit. Nothing else can be done to the hearth
for(const[b,on,m,at]of[[[-5.3,.05,-.62,-4.9,1.2,.62],()=>state.fireT===1,'logs',[-5.05,.45,0]],[[4.85,.9,-1.3,5.4,1.25,-.5],()=>H.stove.on===1,'stove',[5.1,1.1,-.9]]])house.inter.push({b,on:()=>on()&&!(loose[holding()]||{}).lit,draw:d=>d(H[m].m),whack(){lightIt();burst(house,at,'ember',12,.6)}});
const swing=()=>{if(state.swing)return;state.swing={t:0};sfx.swing()};
const legM=prop(p=>{box(p,-.032,-.1,-.032,.032,.56,.032,{t:'trim',c:0xffb060,rot:1});box(p,-.042,.44,-.042,.042,.52,.042,{t:'trim',c:0xffd090});box(p,-.036,-.12,-.036,.036,-.09,.036,{t:'beam'})});
for(const k of LEGS)looseDraw[k]=(d,p,y)=>{const M=mat(M4.tr(p[0],p[1]+.05,p[2]),M4.ry(y),M4.rz(1.5),M4.tr(0,-.2,0));d(legM,M);if(loose[k].lit>0)torch(d,mat(M,M4.tr(0,.54,0),M4.rz(-1.5)))};
const torch=(d,M,s=1)=>d(blaze[Math.floor(frame.T*11)%3],mat(M,M4.sc(.26*s,.3*s,.26*s)));
// ---- the hatch over the boat's stair: two leaves that fold out onto the boards
const bleaf=[-1,1].map(s=>{const g=World('leaf');box(g,s>0?0:-.56,0,-1.1,s>0?.56:0,.045,1.1,{t:'board',c:0xffc890,seg:.35});for(const z of[-.8,.55])box(g,s>0?.03:-.53,.045,z,s>0?.53:-.03,.075,z+.14,{t:'beam',c:0xffd8a0,noOcc:1});box(g,s>0?.05:-.12,.045,-.12,s>0?.12:-.05,.1,.12,{t:'iron',c:0xffd040,noOcc:1});return prop(p=>p.grids=g.grids,[.72,.56,.7],[.6,.42,.26],[.3,.9,.5])});
const leafB=d=>{const e=E3(state.bh);[-1,1].forEach((s,i)=>d(bleaf[i],mat(M4.tr(s*.56,.05,.23),M4.rz(-s*e*2.98),M4.tr(-s*.56,0,0))))};
ocean.cols.push({b:[-.56,-.1,-.95,.56,.09,1.36],stair:1,skip:()=>state.bh>.12});
ocean.inter.push({b:[-.56,-.02,-.9,.56,.12,1.36],far:6,on:()=>!state.bhT&&!state.ashore,act(){state.bhT=1;sfx.door(1);setTimeout(()=>sfx.thud(.35),750)},draw:leafB});
portals.find(p=>p.world===ocean&&p.to.world===house).on=()=>state.bh>.02;
// ---- coffee
{const g=World('coffee');g.occ=house.occ;box(g,5.0,.98,-2.02,5.34,1.04,-1.66,{t:'iron'});box(g,5.22,1.04,-2.02,5.34,1.44,-1.66,{t:'white',c:0xe83e4c});box(g,5.0,1.34,-2.02,5.34,1.46,-1.66,{t:'white',c:0xe83e4c});box(g,5.03,1.04,-1.94,5.19,1.24,-1.74,{t:'white',c:0x3a1a10});box(g,5.05,1.24,-1.92,5.17,1.27,-1.76,{t:'white',c:0xd0e8f0});box(g,4.99,1.38,-1.9,5.0,1.42,-1.86,{t:'white',c:0x50ff70,glow:1.4});
  const b=boundsOf(g.grids);H.coffee={n:'coffee',b,c:[5.17,1.2,-1.84],lo:.98,m:bake(g,house.B),t:1e3,on:0,e:0};use(house,'coffee',()=>{state.sip=.001;sfx.pour()},t=>t.t>1.2?I4:about([5.17,.98,-1.84],M4.rz(Math.sin(t.t*40)*.02)))}
const mug=prop(p=>{const N=10,q=(i,r,y)=>[Math.cos(i/N*6.283)*r,y,Math.sin(i/N*6.283)*r];for(let i=0;i<N;i++){const a=(i+.5)/N*6.283,n=[Math.cos(a),0,Math.sin(a)];quad(p,q(i,.075,0),q(i+1,.075,0),q(i+1,.085,.17),q(i,.085,.17),{t:'white',c:i%5<1?0xff5a4c:0xfff4e0},n);quad(p,q(i,.075,.17),q(i+1,.075,.17),q(i+1,.07,.12),q(i,.07,.12),{t:'white',c:0xe8dcc8},[-n[0],.3,-n[2]]);quad(p,q(i,.073,.135),q(i+1,.073,.135),[0,.135,0],[0,.135,0],{t:'white',c:0x4a2410},[0,1,0])}for(const y of[.04,.11])box(p,.08,y,-.012,.14,y+.022,.012,{t:'white',c:0xfff4e0});box(p,.125,.04,-.012,.145,.132,.012,{t:'white',c:0xfff4e0})});
const puff=prop(p=>blob(p,0,0,0,1,1,1,{t:'white',lump:.3,glow:.95},6,4));
// ---- a picture from the attic, held up close
const HP=Array.from({length:9},(_,i)=>prop(p=>{hintTiles(i,(a,b,s,t)=>{const m=.66,z=(a,b)=>-.012+.05*Math.max(0,Math.abs(a)+Math.abs(b)-.7);p.grids.push({q:[[a*m,b*m,z(a,b)],[(a+s)*m,b*m,z(a+s,b)],[(a+s)*m,(b+s)*m,z(a+s,b+s)],[a*m,(b+s)*m,z(a,b+s)]],uv:[[0,0],[1,0],[1,1],[0,1]],n:[0,0,1],k:{t,glow:.9}})})}));
function hands(d){
  const r=state.read;handsMore(d);if(r&&r.seq)return;
  if(r){const u=E3(Math.min(1,r.t/.45)),B=mat(M4.tr(0,-.62+.56*u,-.56),M4.rx(-.28-(1-u)*.8),M4.rz(Math.sin(frame.T*.9)*.01));
    if(r.one!==undefined){d(HP[r.one],B);return}
    }
  if(state.bite){const b=state.bite,u=E3(clamp(b.t/.35,0,1)),n=Math.floor(Math.max(0,b.t-.45)/.38),k=(1-.27*n)*(b.k==='coco'?.62:1);if(k>.15)d(foodM[b.k],mat(M4.tr(.2-.2*u,-.5+.28*u+(b.t>.45?Math.sin(b.t*16.5)*.02:0),-.5+.12*u),M4.rx(.35),M4.sc(k,k,k)))}
  {const h=holding();if(isLeg(h)){const s=state.swing,u=s?s.t:0,w=u<.12?-E3(u/.12)*.5:u<.27?-.5+E3((u-.12)/.15)*2.5:2*(1-E3(clamp((u-.27)/.28,0,1))),bob=Math.sin(game.stride*Math.PI)*.012*game.bob,M=mat(M4.tr(.36-.34*Math.max(0,w)*.5,-.36+bob+.1*Math.max(0,w),-.55-.16*Math.max(0,w)),M4.rz(-.25+.55*Math.max(0,w)),M4.rx(-.25-w*.72));d(legM,M);if(loose[h].lit>0)torch(d,mat(M,M4.tr(0,.5,0)),1)}}
  if(state.sip){const s=state.sip,up=E3(clamp(s/.5,0,1))*(1-E3(clamp((s-3)/.5,0,1))),dr=E3(clamp((s-.9)/.4,0,1))*(1-E3(clamp((s-2.5)/.4,0,1)));
    d(mug,mat(M4.tr(.24-.22*dr,-.62+.36*up+.12*dr,-.55+.17*dr),M4.rx(1.0*dr),M4.ry(-.5)));if(dr<.2)for(let i=0;i<4;i++){const v=(frame.T*.6+i*.25)%1;d(puff,mat(M4.tr(.24+Math.sin(v*6+i)*.02,-.09+.36*(up-1)+v*.16,-.55),M4.sc(.016*(1-v)+.004,.016*(1-v)+.004,.01)))}}}

// ================= CHAIR, FIRE, PAINTING, FLOOD =================
const SITYAW=1.28,EYES={paint:[-4.9,2.08,0],fire:[-5.1,.55,0]};
function sitDown(){game.yaw=SITYAW+Math.atan2(Math.sin(game.yaw-SITYAW),Math.cos(game.yaw-SITYAW));state.sit={t:0,on:null};state.fireT=1;H.painting.on=0;sfx.cloth()}
function standUp(){state.sit=null;state.zoom=1;game.p=[-3.05,0,.2];sfx.cloth()}
function sitLook(){if(state.sit.t<.6)return;game.yaw=clamp(game.yaw,SITYAW-.42,SITYAW+.42);game.pitch=clamp(game.pitch,-.42,.55)}
function smash(i){if(state.flood)return;const r=WINB[i],x=(r[0]+r[2])/2;H['win'+i].gone=true;state.doorT=0;state.read=null;state.sip=0;
  state.flood={t:0,i,x,g:Array.from({length:34},()=>({p:[r[0]+Math.random()*(r[2]-r[0]),r[1]+Math.random()*1.3,-3.95],v:[(Math.random()-.5)*4,Math.random()*3.5,3+Math.random()*7],a:Math.random()*6,s:.05+Math.random()*.12}))};
  const dx=game.p[0]-x;state.push=[clamp(dx,-1,1)*3,9.5];game.v[1]=2.6;game.air=true;state.shake=1.6;sfx.glass();sfx.rush()}
house.water=0;house.waterMesh=(()=>{const v=[],n=16;for(let i=0;i<n;i++)for(let j=0;j<12;j++){const a=-5.5+i*11/n,b=a+11/n,c=-4+j*8/12,d=c+8/12;v.push(a,0,c,b,0,c,b,0,d,a,0,c,b,0,d,a,0,d)}return posMesh(v)})();
const die=kind=>{if(!state.dead){state.dead={t:0,kind};if(kind==='fire')sfx.thud(1)}};
// runs first in every step; true means the player's own movement is off this step
function ritual(dt){
  const g=game,s=state;if(onward(dt)){world(dt);return true}if(s.sink){sinking(dt);world(dt);return true}if(s.slide){climbing(dt);world(dt);return true}
  if(s.dead){s.dead.t+=dt;if(s.dead.t>2.2){restart();return true}world(dt);return true}
  if(s.sit){const c=s.sit,k=Math.min(1,dt*6);c.t+=dt;const q=[-2.36,0,.75];for(let i=0;i<3;i++)g.p[i]+=(q[i]-g.p[i])*k;g.eye+=(1.12-g.eye)*k;g.v=[0,0,0];g.bob*=.9;if(c.t<.6){g.yaw+=(SITYAW-g.yaw)*k;g.pitch+=(0-g.pitch)*k}
    const o=eyePos();let on=null,ba=.3;for(const n in EYES){const e=sub(EYES[n],o),l=Math.hypot(...e),a=Math.acos(clamp(dot(e,fwd())/l,-1,1));if(a<ba){ba=a;on=n;c.to=[Math.atan2(-e[0],-e[2]),Math.asin(e[1]/l)]}}
    if(c.t<.7)on=null;if(on!==c.on){c.on=on;if(on)sfx.stare(on)}
    if(on){g.yaw+=(c.to[0]-g.yaw)*Math.min(1,dt*1.3);g.pitch+=(c.to[1]-g.pitch)*Math.min(1,dt*1.3)}   // it holds your eye
    s.paint=clamp(s.paint+(on==='paint'?dt:-dt*2),0,10);s.burn=clamp(s.burn+(on==='fire'?dt/10:-dt/4),0,1);
    s.zoom+=((on?1-.34*Math.max(s.paint/10,s.burn)-.08:1)-s.zoom)*Math.min(1,dt*2);
    if(on==='paint'&&Math.random()<dt*2)sfx.bubble();if(on==='fire'&&Math.random()<dt*(3+s.burn*14))sfx.crack(s.burn);if(s.burn>.5)s.shake=Math.max(s.shake,(s.burn-.5)*.5);
    if(s.paint>=10)die('water');if(s.burn>=1)die('fire');world(dt);return true}
  s.paint=Math.max(0,s.paint-dt*3);s.burn=Math.max(0,s.burn-dt/3);
  if(s.flood){const f=s.flood;f.t+=dt;s.shake=Math.max(s.shake,.35);const lv=house.water;if(g.w===house&&lv>g.p[1]+.3){s.push[0]+=Math.sin(f.t*2.3)*dt*9;s.push[1]+=Math.cos(f.t*1.7)*dt*7}
    for(const q of f.g){q.v[1]-=11*dt;for(let i=0;i<3;i++)q.p[i]+=q.v[i]*dt;if(q.p[1]<.03){q.p[1]=.03;q.v=[0,0,0]}if(q.p[2]>3.9)q.v[2]*=-.3,q.p[2]=3.9;q.a+=dt*Math.hypot(...q.v)}
    if(f.t>2.4&&Math.random()<dt*5)sfx.bubble();if(f.t>8.5)die('water')}
  return false}
// everything that goes on by itself
function living(dt){lingerTick();beyond(dt);telling(dt);peakTick(dt);
  const s=state;for(const w of[house,field,ocean])for(const n in w.things){const t=w.things[n];t.t+=dt;t.e+=clamp((t.on?1:0)-t.e,-dt*1.8,dt*1.8)}
  s.coffee=Math.max(0,s.coffee-dt);if(s.sip){const o=s.sip;s.sip+=dt;if(o<1.1&&s.sip>=1.1)sfx.slurp();if(o<1.8&&s.sip>=1.8){sfx.slurp();s.coffee=60}if(s.sip>3.5)s.sip=0}
  const f=s.flood;house.water=f?(f.t<.25?0:f.t<4.2?Math.pow((f.t-.25)/3.95,.8)*3:3+(f.t-4.2)*1.4):s.paint>.05?s.paint/10*1.9:0;
  if(s.read)s.read.t+=dt;
  // eating widens the eye. Each mouthful lasts three minutes, and they add up
  if(s.bite){const b=s.bite,o=b.t;b.t+=dt;for(const q of[.5,.88,1.26])if(o<q&&b.t>=q)b.k==='hay'?sfx.hay():sfx.crunch();if(b.t>1.65){s.bite=null;if(b.k==='coco'){s.float=1;sfx.float()}else{s.wide.push(180);sfx.widen()}}}
  for(let i=s.wide.length;i--;)if((s.wide[i]-=dt)<=0)s.wide.splice(i,1);s.wideE+=(Math.min(s.wide.length,5)-s.wideE)*Math.min(1,dt*1.6);
  s.shade=(H.curt00.e+H.curt10.e)/2;
  if(s.swing){const w=s.swing,o=w.t;w.t+=dt;if(o<.2&&w.t>=.2){const h=aim();if(h&&h.whack){h.whack(loose[holding()]&&loose[holding()].lit>0);s.shake=Math.max(s.shake,.3);sfx.thud(.2)}}if(w.t>.56)s.swing=null}
  for(const k of LEGS){const L=loose[k];if(L.lit>0&&(L.lit-=dt)<=0){if(L.where==='held')burst(game.w,[game.p[0],game.p[1]+1,game.p[2]],'ember',8,.5);L.lit=0;sfx.fire(0)}}
  for(const b of bits){b.t+=dt;if(b.rest)continue;b.v[1]-=11*dt;for(let i=0;i<3;i++)b.p[i]+=b.v[i]*dt;b.a+=dt*8;const g=b.w===house&&b.p[1]>3?3.23:.03;if(b.p[1]<g&&b.v[1]<0){b.p[1]=g;b.v=[b.v[0]*.4,-b.v[1]*.25,b.v[2]*.4];if(Math.abs(b.v[1])<.6){b.rest=true;b.b=0}}}
  for(const f of foods)if(f.on&&f.v){f.v[1]-=11*dt;for(let i=0;i<3;i++)f.p[i]+=f.v[i]*dt;const g=f.w===house&&f.p[1]>3?3.2:0;if(f.p[1]<g){f.p[1]=g;f.v=Math.abs(f.v[1])>1.2?[f.v[0]*.5,-f.v[1]*.3,f.v[2]*.5]:null}if(f.w===house){f.p[0]=clamp(f.p[0],-5.2,4.6);f.p[2]=clamp(f.p[2],-3.7,3.7)}}
  // night and day over the fields
  const n=s.night;if(n!==s.nightT){s.hand+=dt*9;s.night=clamp(n+Math.sign(s.nightT-n)*dt/2.4,0,1);dusk()}}
const DAY={},NIGHT={top:hex(0x04051e),mid:hex(0x1a1656),hor:hex(0x6a3a8c),low:hex(0x161238),sunCol:[.42,.5,.78],cl:[hex(0x8a8ed8),hex(0x4a4490),hex(0x1e1a50)]};
for(const k in NIGHT)DAY[k]=field.sky[k];
const mixv=(a,b,t)=>Array.isArray(a[0])?a.map((x,i)=>mixv(x,b[i],t)):a.map((x,i)=>x+(b[i]-x)*t);
function dusk(){const t=E3(state.night);for(const k in NIGHT)field.sky[k]=mixv(DAY[k],NIGHT[k],t);field.tint=mixv([1,1,1],[.27,.33,.66],t)}

// ================= DRAWING ALL THAT =================
const burnAt=[];{for(let i=0;i<64;i++){const k=i%4,a=rnd(i,201),b=rnd(i,202);const p=k===0?[-5.35,b*2.2,-3.8+a*7.6]:k===1?[-5.2+a*10.4,b*2,3.8]:k===2?[-5.2+a*10.4,b*2,-3.8]:[-5+a*10,.02,-3.6+b*7.2];if(Math.hypot(p[0]+2.4,p[2]-.75)<2.1||(k===3&&p[0]<-2.4&&Math.abs(p[2])<1.6))continue;burnAt.push({p,r:rnd(i,203)*3,s:.8+rnd(i,204)*.9,th:clamp(Math.hypot(p[0]+5,p[1]-.4,p[2])/11+.06,.06,.9)})}}
const blaze=[0,1,2].map(i=>prop(p=>{for(const a of[0,1.57]){const c=Math.cos(a)*.5,s=Math.sin(a)*.5;quad(p,[-c,0,-s],[c,0,s],[c,1.5,s],[-c,1.5,-s],{t:'fire'+i,glow:.95})}}));
// quads are half-textured by size; stretch flames to a whole picture
const burner=prop(p=>{for(let i=0;i<8;i++){const a=i/8*6.283;blob(p,Math.cos(a)*.09,.03,Math.sin(a)*.09,.014,.045,.014,{t:'white',c:0x58b8ff,glow:1.6},5,4)}});
const shard=prop(p=>{for(const s of[1,-1])quad(p,[-1,-.6,s*.02],[.9,-1,s*.02],[.2,1.1,s*.02],[.2,1.1,s*.02],{t:'white',c:0xa8f0ff,glow:1.1},[0,0,s])});
const jet=prop(p=>{const N=12,S=22;for(let j=0;j<S;j++)for(let i=0;i<N;i++){const q=(i,j)=>{const t=j/S,r=.75+t*1.1,z=t*7.6;return[Math.cos(i/N*6.283)*r*1.0,-t*t*1.75+Math.sin(i/N*6.283)*r*.62,z]},a=(i+.5)/N*6.283,k=rnd(i,j,7);quad(p,q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),{t:'white',c:k>.66?0xe8fffa:k>.33?0x38c8d8:0x1470b8,glow:.95},[Math.cos(a),Math.sin(a),0])}});
const beamP=prop(p=>box(p,-.1,-.1,-4,.1,.1,4,{t:'beam',seg:.6}),[.7,.45,.35],[.5,.3,.1]);
const bitsDraw=(w,d)=>{for(const b of bits)if(b.w===w)d(bitM[b.m],mat(M4.tr(...b.p),M4.ry(b.a),M4.rx(b.b),M4.sc(b.s,b.s,b.s)));for(const f of foods)if(f.on&&f.w===w)d(foodM[f.k],mat(M4.tr(...f.p),M4.ry(f.y)))};
const partsDraw=(w,d,skip=[])=>{bitsDraw(w,d);for(const n in w.things){const t=w.things[n];if(!t.gone&&!skip.includes(n))d(t.m,t.M?t.M(t):I4)}};
{const h0=house.draw;house.draw=(d,cam,...a)=>{h0(d,cam,...a);const T=T0(),s=state;
  const under=s.night;void under;partsDraw(house,d,[H.cabL.e<.05||H.eyes.t>2.6?'eyes':'',H.painting.e<.03?'hole':'']);
  if(H.stove.on)for(const z of[-1.07,-.72])d(burner,mat(M4.tr(5.1,.985,z),M4.sc(1,1+.2*Math.sin(T*23+z*9),1)));
  if(s.burn>.03){for(const f of burnAt){const k=clamp((s.burn-f.th)*6,0,1);if(k>0)d(blaze[Math.floor(T*10+f.r)%3],mat(M4.tr(f.p[0],f.p[1],f.p[2]),M4.ry(f.r),M4.sc(f.s*k*1.5,f.s*k*(1.15+.2*Math.sin(T*9+f.r)),f.s*k*1.5)))}
    const q=clamp((s.burn-.72)/.09,0,1);if(q>0)d(beamP,mat(M4.tr(-3.75,2.9-q*q*2.2,.4),M4.rz(q*.2),M4.rx(q*q*.26)))}
  if(s.flood){const f=s.flood,r=WINB[f.i],k=Math.min(1,f.t/.35);for(const q of f.g)d(shard,mat(M4.tr(...q.p),M4.ry(q.a),M4.rx(q.a*1.3),M4.sc(q.s,q.s,q.s)));
    if(house.water<2.6)for(let i=0;i<4;i++)d(jet,mat(M4.tr(f.x+(i-1.5)*.36+Math.sin(T*31+i*5)*.03,1.72-(i%2)*.4+Math.sin(T*37+i)*.03,-4.0),M4.ry((i-1.5)*.13),M4.sc(.3,.75,k*(1-i%2*.2)),M4.tr(0,0,0)))}}}
{const f0=field.draw;field.draw=(d,...a)=>{f0(d,...a);partsDraw(field,d)}}
{const o0=ocean.draw;ocean.draw=(d,...a)=>{o0(d,...a);partsDraw(ocean,d);leafB(d)}}
{const m0=maze.draw;maze.draw=(d,...a)=>{m0(d,...a);bitsDraw(maze,d)}}
function effects(){const s=state,e=eyePos();let wet=0,hot=0;if(game.w===house){wet=clamp((house.water-e[1]+.12)*5,0,1);if(s.dead&&s.dead.kind==='water')wet=1}hot=s.burn;
  if(s.paint>0)wet=Math.max(wet,s.paint/10*.45);return[s.sink&&!isHell(game.w)&&e[1]<SEAY+.05?1:wet,hot,clamp(s.coffee/5,0,1)*.85,s.slide?heaven.trip*(s.calm?.15:.55):0]}
function flash2(f){const x=state.dead,b=state.born;if(state.win)return whiteOut();if(x)return x.kind==='fire'?[.05,.0,.0,clamp((x.t-.4)/1.3,0,1)]:[0,.03,.08,clamp((x.t-.2)/1.6,0,1)];if(b>0)return[0,0,0,Math.min(1,b)];if(s_k())return[.30,.0,.02,.8];const z=state.slide;if(z&&z.fl>.02)return[.86,.88,1,z.fl*z.fl*(state.calm?.12:.34)];return f}
const s_k=()=>state.sink&&isHell(game.w)&&eyePos()[1]<SEAY+.05;
// ---- starting over
stock();
const FRESH=JSON.parse(JSON.stringify(state)),THINGS0=[house,field,ocean].map(w=>Object.values(w.things));
function restart(){
  const calm=state.calm;Object.assign(state,JSON.parse(JSON.stringify(FRESH)));state.calm=calm;state.born=1.2;
  Object.assign(boat,{x:0,z:0,h:0,v:0,w:0,ph:0,e:[0,0],k:1});ocean.off=[0,0];Object.assign(oars,{where:'wall',w:null,isl:false});loose.head.w=null;for(const k of LEGS)Object.assign(loose[k],{where:'none',lit:0});bits=[];
  for(const l of THINGS0)for(const t of l)Object.assign(t,{t:1e3,on:0,e:0,gone:false,a:undefined});house.water=0;stock();
  Object.assign(toy,{s:0,park:false,dead:false,poof:0,wind:null});dusk();linger.o=null;maze.reset();untell();pitReset();
  Object.assign(game,{w:ocean,p:[0,0,-2.1],v:[0,0,0],yaw:2.92,pitch:-.3,eye:EYE,air:false,bob:0,stride:0})}
