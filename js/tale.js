'use strict';
// ================= WHAT CAN BE DUG UP, HUNG, CARRIED AND GIVEN =================
const toI=(w,p)=>w===ocean?(()=>{const q=toW(p);return[q[0]-ISLES[1].x,p[1],q[1]-ISLES[1].z]})():p;
const fromI=(w,x,y,z)=>w===ocean?(()=>{const q=fromW(x+ISLES[1].x,z+ISLES[1].z);return[q[0],y,q[1]]})():[x,y,z];
const boxI=(w,x,y,z,r,h)=>{const p=fromI(w,x,y,z);return[p[0]-r,p[1],p[2]-r,p[0]+r,p[1]+h,p[2]+r]};
const inI=(w,d)=>w===ocean?(m,x)=>d(m,M4.mul(ocean.isl2M,x||I4)):d;
const onIsle=w=>w!==ocean||(state.ashore&&nearIsle(game.p)===1);
{const A=[.8,.7,.7],S=[.5,.4,.3],D=[.3,.9,.3];bitM.sand=prop(p=>box(p,-.05,-.035,-.04,.05,.035,.04,{t:'shore',noOcc:1}),A,S,D);bitM.soot=prop(p=>box(p,-.05,-.035,-.04,.05,.035,.04,{t:'ash',noOcc:1}),A,S,D);bitM.frost=prop(p=>box(p,-.045,-.045,-.045,.045,.045,.045,{t:'white',c:0xd8f4ff,glow:1,noOcc:1}),A,S,D);bitM.husk=prop(p=>box(p,-.05,-.02,-.05,.05,.02,.05,{t:'palmb',noOcc:1}),A,S,D)}

// ---------- the gate, and the palms
ocean.inter.push(
  {get b(){const p=fromI(ocean,PD[0]*PIER1,.42,PD[1]*PIER1);return[p[0]-1,.42,p[2]-1,p[0]+1,3.4,p[2]+1]},far:8,on:()=>faith.e>.85&&!state.gateT&&onIsle(ocean),draw:d=>{const A=mat(ocean.isl2M,M4.ry(PDA),M4.tr(0,.42,PIER1),M4.ry(Math.PI));[-1,1].forEach((s,i)=>d(GLEAF[i],mat(A,M4.tr(s*1.1,0,0))))},act(){state.gateT=1;sfx.gate()}});
const crown=k=>{const[x,z,H,la,ln]=PALMS[k];return[x+Math.sin(la)*ln,H+hB(x,z)-.1,z+Math.cos(la)*ln]};
const COCO0=[[0,.3],[1,.6],[1,2.7],[2,1.2],[2,4.1]];let cocos=[];
const growCocos=()=>{cocos=COCO0.map(([k,a])=>{const c=crown(k);return{k,st:'up',p:[c[0]+Math.cos(a)*.24,c[1]-.22,c[2]+Math.sin(a)*.24],v:[0,0,0]}})};growCocos();
const cocoM=prop(p=>{blob(p,0,.13,0,.14,.15,.14,{t:'palmb',c:0xc08858,lump:.08},8,6);for(const[x,z]of[[-.04,.02],[.04,.02],[0,-.035]])blob(p,x,.27,z,.018,.012,.018,{t:'white',c:0x2a1410},5,3)},[.8,.66,.62],[.6,.5,.36],[.3,.9,.4]);
foodM.coco=prop(p=>{const N=9;for(let j=0;j<3;j++)for(let i=0;i<N;i++){const q=(i,j,r=.14)=>{const b=j/3*1.57;return[Math.cos(i/N*6.283)*Math.cos(b)*r,.1-Math.sin(b)*r,Math.sin(i/N*6.283)*Math.cos(b)*r]},a=(i+.5)/N*6.283;quad(p,q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),{t:'palmb',c:0xc08858},[Math.cos(a),-.4,Math.sin(a)]);quad(p,q(i,j,.12),q(i+1,j,.12),q(i+1,j+1,.12),q(i,j+1,.12),{t:'fluff',c:0xf4e4d0,glow:.62},[-Math.cos(a),.6,-Math.sin(a)])}for(let i=0;i<N;i++)quad(p,[Math.cos(i/N*6.283)*.14,.1,Math.sin(i/N*6.283)*.14],[Math.cos((i+1)/N*6.283)*.14,.1,Math.sin((i+1)/N*6.283)*.14],[Math.cos((i+1)/N*6.283)*.12,.1,Math.sin((i+1)/N*6.283)*.12],[Math.cos(i/N*6.283)*.12,.1,Math.sin(i/N*6.283)*.12],{t:'fluff',c:0xf4e4d0,glow:.8},[0,1,0])},[.8,.66,.62],[.6,.5,.36],[.3,.9,.4]);
PALMS.forEach((P,k)=>{const[x,z,H,la,ln]=P,y=hB(x,z),C=u=>[x+Math.sin(la)*ln*u*u,y+H*u-.1,z+Math.cos(la)*ln*u*u];
  ocean.inter.push({get b(){return boxI(ocean,x,y,z,.45,3)},on:()=>onIsle(ocean),draw:d=>{const e=inI(ocean,d);for(let i=0;i<7;i++)e(tubeP,span(C(i/7),C((i+1)/7),.215-.012*i));for(const c of cocos)if(c.k===k&&c.st==='up')e(cocoM,M4.tr(...c.p))},
    whack(lit){if(lit){state.palmB={k,t:4};sfx.fire(1);for(const c of cocos)if(c.k===k&&c.st==='up'){c.st='fall';c.v=[(Math.random()-.5)*2.4,1,(Math.random()-.5)*2.4]}}state.palmHit={k,t:0};sfx.palm();burst(ocean,fromI(ocean,x,y+1.2,z),'husk',6);const c=cocos.find(c=>c.k===k&&c.st==='up');if(c){c.st='fall';const i=toI(ocean,game.p),l=Math.hypot(i[0]-x,i[2]-z)||1;c.v=[(i[0]-x)/l*1.1+(Math.random()-.5),0,(i[2]-z)/l*1.1+(Math.random()-.5)]}}})});
for(let n=0;n<COCO0.length;n++)ocean.inter.push({get b(){const p=cocos[n].p;return boxI(ocean,p[0],p[1],p[2],.17,.3)},on:()=>cocos[n].st==='down'&&onIsle(ocean),draw:d=>inI(ocean,d)(cocoM,M4.tr(...cocos[n].p)),act(){cocos[n].st='gone';state.bite={t:0,k:'coco'};sfx.crack2()}});

function isleItems(d){const T=frame.T;
  if(state.palmB){const c=crown(state.palmB.k),k=Math.min(1,state.palmB.t,(4-state.palmB.t)*3);for(let i=0;i<7;i++)d(blaze[(Math.floor(T*10)+i)%3],mat(M4.tr(c[0]+Math.cos(i*.9)*1.1*(i?1:0),c[1]-.1,c[2]+Math.sin(i*.9)*1.1*(i?1:0)),M4.ry(i),M4.sc(1.1*k,1.21*k,1.1*k)))}
  for(const c of cocos)if(c.st!=='gone')d(cocoM,mat(M4.tr(...c.p),M4.ry(c.k*2)))}

// ---------- the one in the forest, once he has his friend back: he goes, faster than you. Round a corner there is only a page
// from cell to cell along the paths, turning wherever he can, for as long as you can still see him
function wander(a){const k=a.cell,C=k=>[k.x*MC,k.z*MC],arm=(k,d)=>{a.dir=d;const c=C(k);a.way.push([...c,0],[c[0]+DIR[d][0]*13,c[1]+DIR[d][1]*13,0])},pick=(k,not)=>{const o=k.o.filter(d=>d!==k.b&&(typeof k.k[d]==='object'||k.k[d]===undefined));return o.find(d=>d!==not)??o[0]??k.b};
  if(a.dir===undefined){arm(k,pick(k));return}
  const n=k.k[a.dir];if(typeof n!=='object')return;const back=(a.dir+2)%4,o=n.o.concat(n.b).filter(d=>d!==back&&(typeof n.k[d]==='object'||n.k[d]===undefined));a.cell=n;arm(n,o.find(d=>d!==a.dir)??o[0]??back)}
// with the rabbit whole again he has no use for the page. It falls out of his hands, in front of you, before he goes anywhere:
// left where he vanished, anyone who followed him lost it
function letGo(a){const w=maze;if(w.leaf||journal.has[2])return;const out=a.at==='out',x=game.p[0]-a.p[0],z=game.p[2]-a.p[1],D=Math.hypot(x,z)||1,k=clamp(D*.5,.55,1.25);
  w.leaf={at:out?'cell':'spiral',cell:out?(a.cell||w.cur):w.cur,j:out?0:w.NL-1,p:[a.p[0]+x/D*k,a.p[1]+z/D*k],from:[a.p[0]+x/D*.35,a.p[1]+z/D*.35],t:0};sfx.leaf()}
function leadOff(a){ // plan the way out: back along the spiral, or off down a corridor
  const w=maze;a.st='lead';a.t=0;a.way=[];
  if(w.at==='spiral'){for(let i=w.NL-1;i>=0;i--){const f=w.legF(w.cur,i);a.way.push([f.x,f.z,i-1])}a.way.pop();a.j=w.NL-1}
  else{a.cell=a.cell||w.cur;a.dir=undefined;a.j=0;wander(a)}a.sp=1.5;sfx.soothe()}
function leading(a,dt){const w=maze,p=game.p,D=Math.hypot(p[0]-a.p[0],p[2]-a.p[1]),out=a.at==='out';
  a.sp+=(Math.max(7.5,Math.hypot(game.v[0],game.v[2])*2.7)-a.sp)*Math.min(1,dt*2.4);let go=a.sp*dt;
  while(go>0&&a.way.length){const q=a.way[0],x=q[0]-a.p[0],z=q[1]-a.p[1],l=Math.hypot(x,z);if(l<=go+.02){a.p=[q[0],q[1]];if(!out)a.j=q[2];a.way.shift();go-=l}else{const y=Math.atan2(x,z);a.face=a.face===undefined?y:a.face+Math.atan2(Math.sin(y-a.face),Math.cos(y-a.face))*Math.min(1,dt*7);a.p=[a.p[0]+x/l*go,a.p[1]+z/l*go];go=0}}
  a.y=1.9*Math.exp(-((D/1.9)**2));   // over your head, not through you
  const jn=w.at==='spiral'?w.j:0,hid=out?D>17||(D>9&&Math.abs(p[0]-a.p[0])>4&&Math.abs(p[2]-a.p[1])>4):a.j<=jn-4||w.at!=='spiral';
  if(!hid&&!a.way.length&&!out){ // you kept up all the way down to the mouth of it: on he goes, along the paths
    a.at='out';a.cell=w.cur;a.dir=undefined;a.j=0;wander(a)}
  if(!hid&&out&&!a.way.length)wander(a);
  if(hid){a.st='gone';a.y=0;a.face=undefined;if(!w.leaf&&!journal.has[2])w.leaf={at:out?'cell':'spiral',cell:out?(a.cell||w.cur):w.cur,j:out?0:Math.max(1,a.j),p:[...a.p]}}}
const leafMat=()=>{const l=maze.leaf,u=l.t===undefined?1:clamp(l.t/1.5,0,1),f=1-u,s=Math.sin(u*11)*f,p=l.from||l.p;return mat(M4.tr(p[0]+(l.p[0]-p[0])*E3_(u)+s*.22,.05+1.35*(1-u*u*(1.6-.6*u)),p[1]+(l.p[1]-p[1])*E3_(u)),M4.ry(.6+f*2),M4.rx(-.06+s*.9),M4.rz(Math.cos(u*9)*f*.7),M4.sc(1.5,1.5,1.5))};
const leafHere=()=>{const l=maze.leaf;return!!l&&(l.at==='spiral'?maze.at==='spiral'&&l.cell===maze.cur&&Math.abs(l.j-maze.j+.5)<1:(maze.at==='cell'||maze.at==='spiral'&&maze.j<2)&&maze.cells().has(l.cell))};
maze.inter.push({get b(){const p=maze.leaf?maze.leaf.p:[0,0];return[p[0]-.35,0,p[1]-.35,p[0]+.35,.4,p[1]+.35]},far:9,paper:1,on:()=>leafHere()&&!(maze.leaf.t<1.5),draw:d=>d(pageM,leafMat()),act(){maze.leaf=null;foundLeaf(2)}});

// ---------- each step
function telling(dt){const s=state;if(maze.leaf&&maze.leaf.t<1.5)maze.leaf.t+=dt;leafTick(dt);bookWatch(dt);if(s.palmB&&(s.palmB.t-=dt)<0)s.palmB=null;
  if(s.palmHit&&(s.palmHit.t+=dt)>1)s.palmHit=null;
  for(const c of cocos)if(c.st==='fall'){c.v[1]-=12*dt;for(let i=0;i<3;i++)c.p[i]+=c.v[i]*dt;const y=hB(c.p[0],c.p[2])-.02;if(c.p[1]<=y){c.p[1]=y;if(c.v[1]<-2){c.v=[c.v[0]*.5,-c.v[1]*.28,c.v[2]*.5];sfx.thud(.12)}else c.st='down'}}}
function handsMore(d){const h=holding(),b=Math.sin(game.stride*Math.PI)*.012*game.bob;
  if(h==='journal')d(bookM,mat(M4.tr(.33,-.34+b,-.68),M4.ry(.42),M4.rx(-.35),M4.rz(-.08),M4.sc(.85,.85,.85)));}
const TALE0={journal:'hang'};
function untell(){for(const k in TALE0)Object.assign(loose[k],{where:TALE0[k],w:null,isl:false});growCocos();Object.assign(faith,{seen:false,t:0,hold:0,e:0,w:null});maze.leaf=null;frame.roll=0;state.far=0;heaven.trip=0;for(const k in HV)heaven.sky[k]=HV[k]}
// inside the scarecrow, once there is no more scarecrow
{const M=()=>mat(M4.tr(9.03,1.22,17.06),M4.ry(.15+Math.sin(frame.T*2.1)*.12),M4.rx(1.25),M4.sc(1.6,1.6,1.6)),on=()=>Fd.scare.gone&&!journal.has[5],f1=field.draw;field.draw=(d,...a)=>{f1(d,...a);if(on()){d(pageM,M());d(legM,mat(M4.tr(9,.2,17),M4.sc(1.5,2.1,1.5)))}};
field.inter.push({b:[8.7,.9,16.7,9.4,1.55,17.4],far:9,paper:1,on,draw:d=>d(pageM,M()),act:()=>foundLeaf(5)})}
