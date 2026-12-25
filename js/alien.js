'use strict';
// ================= THE TOY, THE ALIEN, AND BEING EATEN =================
Object.assign(state,{burnt:false,sky:0,head:'pike',calmed:false,stage:0,papers:0,eat:null,land:0});   // head: pike | held | given
const A_=[.82,.78,.9],S_=[.5,.46,.36],D_=[.2,1,.5];
const TOY=(()=>{
  const pl={t:'plush',lump:.08},f={t:'fluff',lump:.5};
  const body=prop(p=>{blob(p,0,.42,0,.2,.27,.17,pl,8,6);blob(p,0,.4,.1,.13,.18,.1,{t:'fluff',lump:.05},7,5);for(const[x,y,z,r]of[[0,.66,0,.1],[.07,.69,.03,.05],[-.07,.68,-.02,.055],[.02,.72,-.05,.045],[-.02,.71,.05,.04]])blob(p,x,y,z,r,r,r,f,6,4);blob(p,0,.36,-.18,.07,.07,.07,f,6,4);
    for(let i=0;i<12;i++){const a=i*.524,h=rnd(i,2);box(p,Math.cos(a)*.125-.02,.6-h*.16,Math.sin(a)*.105-.02,Math.cos(a)*.125+.02,.67+h*.03,Math.sin(a)*.105+.02,{t:'blood',noOcc:1})}},A_,S_,D_);
  const arm=prop(p=>{blob(p,0,-.14,0,.06,.17,.06,pl,6,5);blob(p,0,-.29,0,.075,.07,.075,{t:'fluff',lump:.1},6,4)},A_,S_,D_);
  const leg=prop(p=>{blob(p,0,-.12,0,.075,.16,.075,pl,6,5);blob(p,0,-.25,.05,.085,.06,.13,{t:'fluff',lump:.1},7,4)},A_,S_,D_);
  const head=prop(p=>{blob(p,0,.19,0,.21,.19,.18,pl,9,7);blob(p,0,.13,.13,.1,.075,.075,{t:'fluff',lump:.05},7,5);blob(p,0,.17,.205,.03,.022,.02,{t:'white',c:0x40102c},5,4);
    for(const s of[-1,1]){blob(p,s*.085,.24,.158,.036,.036,.018,{t:'white',c:0x140818},7,4);box(p,s*.085-.004,.215,.172,s*.085+.004,.265,.18,{t:'fluff',noOcc:1});
      blob(p,s*.1,.5,-.01,.055,.2,.035,pl,7,6);blob(p,s*.1,.5,.02,.03,.14,.02,{t:'fluff',lump:.05},6,5)}
    for(const[x,y,z,r]of[[0,.0,0,.09],[.06,-.03,.03,.05],[-.05,-.04,0,.055]])blob(p,x,y,z,r,r,r,f,6,4);for(let i=0;i<8;i++){const a=i*.79,h=.05+rnd(i,3)*.09;box(p,Math.cos(a)*.1-.012,-.02-h,Math.sin(a)*.09-.012,Math.cos(a)*.1+.012,.05,Math.sin(a)*.09+.012,{t:'blood',noOcc:1})}},A_,S_,D_);
  const draw=(d,M,ph,run,hd)=>{const s=Math.sin(ph*Math.PI*2)*run;d(body,M);for(const q of[-1,1]){d(arm,mat(M,M4.tr(q*.18,.58,0),M4.rz(q*(.5+Math.abs(s)*.5)),M4.rx(-q*s*1.2)));d(leg,mat(M,M4.tr(q*.1,.24,0),M4.rx(q*s*1.0)))}if(hd)d(head,mat(M,M4.tr(0,.66,0)))};
  return{draw,head}})();

// ---------- the alien. A head that has slid down itself, three eyes that do not match, a sewn-up slit, too many arms
// and a spine that hangs loose where a body should be. Built facing +z.
const ALIEN=(()=>{
  const A=[.58,.55,.68],S=[.6,.55,.5],D=[.35,.8,.75],k={t:'pale'};
  // the skull: tall, twisted and sagging. a goes round (front = pi/2), y from -1 to 1
  const skin=(a,y)=>{const u=(y+1)/2,w=.30+.44*Math.sin(Math.PI*Math.pow(u,.72))+.17*Math.exp(-(((y-.45)/.3)**2)),t=a+y*.35,
    l=1+.10*Math.sin(t*3+y*4)+.07*Math.sin(t*5-y*7+1)+.16*Math.exp(-((y+.25)**2)*9)*Math.max(0,Math.cos(t-2.5))+.22*Math.exp(-((y-.7)**2)*14)*Math.max(0,Math.cos(t-.4)),r=y>.995||y<-.995?0:w*l;
    return[Math.cos(a)*r*1.05+.20*Math.sin(y*2.4+.5)+.10*y*y,y*1.12+(y<-.3?-.12*Math.max(0,Math.cos(t-2.3)):0),Math.sin(a)*r*.9+.08*Math.cos(y*3)]};
  const at=(a,y)=>{const p=skin(a,y),n=norm(cross(sub(skin(a,y+.02),p),sub(skin(a+.02,y),p)));return{p,n}};
  const face=(a,y,out=0)=>{const{p,n}=at(a,y),x=norm(cross([0,1,0],n)),u=cross(n,x);return new Float32Array([...x,0,...u,0,...n,0,p[0]+n[0]*out,p[1]+n[1]*out,p[2]+n[2]*out,1])};
  const head=prop(p=>{const nu=22,nv=20,Y=j=>-1+2*j/nv;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=i/nu*6.2832,b=(i+1)/nu*6.2832,m=at((a+b)/2,Y(j+.5)*.99);quad(p,skin(a,Y(j)),skin(b,Y(j)),skin(b,Y(j+1)),skin(a,Y(j+1)),{t:'pale',c:j<5?0xe8c8d8:j%7===3?0xf0dce8:0xffffff,uv:[i*.17,j*.13]},m.n)}
    // wax running off the chin, and growths
    for(let i=0;i<9;i++){const a=i*.7+.3,q=skin(a,-.86),l=.16+rnd(i,41)*.42,w=.05+rnd(i,42)*.05;for(const e of[0,1.57]){const x=Math.cos(e)*w,z=Math.sin(e)*w;quad(p,[q[0]-x*.15,q[1]-l,q[2]-z*.15],[q[0]+x*.15,q[1]-l,q[2]+z*.15],[q[0]+x,q[1]+.08,q[2]+z],[q[0]-x,q[1]+.08,q[2]-z],{t:'pale',c:0xe0bcd0},[Math.cos(a),.1,Math.sin(a)])}}
    for(const[a,y,r]of[[2.9,.2,.13],[3.3,.05,.09],[.3,-.35,.15],[.1,.3,.08],[1.1,.93,.12],[2.6,-.62,.1]]){const q=skin(a,y);blob(p,q[0],q[1],q[2],r,r*1.2,r,{t:'pale',lump:.3,seed:a*9|0,c:0xeac8dc},7,5)}
    // a few long hairs
    for(let i=0;i<15;i++){const a=rnd(i,51)*6.28,q=skin(a,.8+rnd(i,52)*.15);let P0=q;for(let j=0;j<5;j++){const n=[P0[0]+Math.cos(a)*.10*(j<2?1:.25),P0[1]+(j===0?.09:-.26),P0[2]+Math.sin(a)*.10*(j<2?1:.25)];quad(p,P0,n,[n[0]+.012,n[1],n[2]+.012],[P0[0]+.012,P0[1],P0[2]+.012],{t:'white',c:0x140a1c},[Math.cos(a),0,Math.sin(a)]);P0=n}}},A,S,D);
  // an eye: wet, veined, with a pupil far too small. Socket is separate so the ball can roll in it
  const socket=prop(p=>{const N=12;for(let i=0;i<N;i++){const c=(i,r,z)=>[Math.cos(i/N*6.283)*r,Math.sin(i/N*6.283)*r*1.06,z],j=1+.16*rnd(i,61),m=1+.16*rnd((i+1)%N,61),a=(i+.5)/N*6.283;quad(p,c(i,1.5*j,-.25),c(i+1,1.5*m,-.25),c(i+1,1.14,.34),c(i,1.14,.34),{t:'pale',c:0xa878a4},[Math.cos(a),Math.sin(a),.7]);quad(p,c(i,1.14,.34),c(i+1,1.14,.34),c(i+1,.9,.1),c(i,.9,.1),{t:'flesh',glow:.55},[-Math.cos(a),-Math.sin(a),.4])}},A,S,D);
  const ball=prop(p=>{blob(p,0,0,0,1,1,1,{t:'sclera'},14,10);const N=12;for(const[r,z,c,g]of[[.40,.93,0x7a2038,.8],[.35,.955,0xd8c070,.95],[.085,.985,0x060208,.9]])for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1)/N*6.283;quad(p,[0,0,z+.03],[Math.cos(a)*r,Math.sin(a)*r,z],[Math.cos(b)*r,Math.sin(b)*r,z],[0,0,z+.03],{t:'white',c,glow:g},[0,0,1])}blob(p,.3,.42,.84,.07,.09,.03,{t:'white',glow:1.8},5,4)},A,S,D);
  const lid=prop(p=>{const N=10,M=4;for(let j=0;j<M;j++)for(let i=0;i<N;i++){const q=(i,j)=>{const a=i/N*Math.PI,b=j/M*1.5708;return[Math.cos(a)*1.12,Math.sin(a)*Math.sin(b)*1.12,Math.sin(a)*Math.cos(b)*1.12]};const m=q(i+.5,j+.5);quad(p,q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),{t:'pale',c:0xc8a0bc},norm(m))}},A,S,D);
  // the slit, sewn shut: runs down the face
  const slit=prop(p=>{let l=null;for(let i=0;i<=12;i++){const y=.12-i*.078,m=at(1.46+.10*Math.sin(i*.9),y),q=m.p.map((v,o)=>v+m.n[o]*.012);if(l){quad(p,[l[0]-.022,l[1],l[2]],[l[0]+.022,l[1],l[2]],[q[0]+.022,q[1],q[2]],[q[0]-.022,q[1],q[2]],{t:'white',c:0x3a0818},[0,0,1]);if(i%2)box(p,q[0]-.12,q[1]-.008,q[2]-.03,q[0]+.12,q[1]+.012,q[2]+.03,{t:'white',c:0x20101c,noOcc:1})}l=q}},A,S,D);
  // the mouth when it comes open: a ring of lip and flat, human teeth. What is inside it is a real hole
  const maw=prop(p=>{const N=24,wob=i=>1+.05*Math.sin(i/N*6.283*3+1),q=(i,r,z)=>[Math.cos(i/N*6.283)*r*wob(i%N),Math.sin(i/N*6.283)*r*wob(i%N),z],R=[[.96,.02],[1.05,.10],[1.17,.05],[1.16,-.16],[.84,-.5],[.42,-.9]];
    for(let j=0;j<R.length-1;j++)for(let i=0;i<N;i++){const a=(i+.5)/N*6.283;quad(p,q(i,...R[j]),q(i+1,...R[j]),q(i+1,...R[j+1]),q(i,...R[j+1]),j<2?{t:'flesh',glow:j?.62:.8,uv:[i*.3,j*.3]}:{t:'pale',c:j===2?0xd89cb8:0xf0d4e0,uv:[i*.3,j*.4]},[Math.cos(a)*(j<1?-.4:1),Math.sin(a)*(j<1?-.4:1),j<2?.8:-.2])}
    for(let i=0;i<22;i++){const a=(i+.5)/22*6.283+.03*Math.sin(i*5),c=Math.cos(a),s=Math.sin(a),l=.17+.09*rnd(i,71),w=.105+.02*rnd(i,72),z=.05+.03*rnd(i,73),t=(r,o,z)=>[c*r-s*o,s*r+c*o,z],r0=1.0,r1=1.0-l;const g=c_=>({t:'white',c:rnd(i,74)>.72?0xd8c088:0xf4ead0,glow:c_});
      quad(p,t(r0,-w,z+.03),t(r0,w,z+.03),t(r1,w*.85,z+.05),t(r1,-w*.85,z+.05),g(.92),[0,0,1]);quad(p,t(r1,-w*.85,z+.05),t(r1,w*.85,z+.05),t(r1+.02,w*.8,z-.02),t(r1+.02,-w*.8,z-.02),g(.62),[-c,-s,0]);for(const e of[-1,1])quad(p,t(r0,w*e,z+.03),t(r1,w*.85*e,z+.05),t(r1,w*.8*e,z-.02),t(r0,w*e,z-.02),g(.7),[-s*e,c*e,0])}},A,S,D);
  const limb=prop(p=>{const N=6;for(let j=0;j<3;j++)for(let i=0;i<N;i++){const r=[1.35,.7,.85,1.05],q=(i,j)=>[Math.cos(i/N*6.283)*r[j],j/3,Math.sin(i/N*6.283)*r[j]],a=(i+.5)/N*6.283;quad(p,q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),k,[Math.cos(a),0,Math.sin(a)])}},A,S,D);
  const knob=prop(p=>blob(p,0,0,0,1,1,1,{t:'pale',c:0xd8a8c0,lump:.25},6,5),A,S,D);
  const bone=prop(p=>{blob(p,0,0,0,.075,.055,.075,{t:'fluff',c:0xf0dcc8},6,4);for(const s of[-1,1])quad(p,[s*.05,.02,0],[s*.05,-.02,0],[s*.19,-.03,-.02],[s*.19,.0,-.02],{t:'fluff',c:0xf0dcc8},[0,.3,1])},A,S,D);
  const hand=prop(p=>{blob(p,0,0,0,.06,.07,.045,k,6,4);for(let i=0;i<6;i++){const a=(i-2.5)*.36,l=.26+.16*rnd(i,81),m=[Math.sin(a)*l*.55,Math.cos(a)*l*.55,.07],e=[Math.sin(a)*l*.95,Math.cos(a)*l*.8,-.03+.03*i%2];for(const[u,v,w]of[[[Math.sin(a)*.04,.03,0],m,.014],[m,e,.010]]){quad(p,[u[0]-w,u[1],u[2]],[u[0]+w,u[1],u[2]],[v[0]+w,v[1],v[2]],[v[0]-w,v[1],v[2]],k,[0,0,1]);quad(p,[u[0],u[1],u[2]-w],[u[0],u[1],u[2]+w],[v[0],v[1],v[2]+w],[v[0],v[1],v[2]-w],k,[1,0,0])}}},A,S,D);
  const EY=[[2.12,.02,.30],[1.02,.44,.185],[1.75,.76,.105]],MOUTH=(()=>{const m=at(1.46,-.36);return m.p})();
  // H = where the head is. o: how open 0..1 (1 is wide enough to go down), mad, calm, t time
  const draw=(d,H,o,mad,calm,t,whole)=>{
    const st=Math.floor(t*9)/9,j=mad*(state.calm?.2:1),jit=n=>Math.sin(st*37+n*9.1)*Math.sin(st*23+n*4.7),B=mat(H,M4.rz(jit(1)*.16*j+(calm?.18:.07*Math.sin(st*.8))),M4.ry(jit(2)*.13*j),M4.sc(1-.12*o+jit(3)*.05*j,1+.16*o+.10*j+jit(4)*.07*j,1));d(head,B);
    EY.forEach(([a,y,r],i)=>{const sw=1+(i===0?.18:.3)*j*(1+.4*jit(i+5)),E=mat(B,face(a,y,-r*.28),M4.sc(r*sw,r*sw*(1-.1*calm),r*sw));d(socket,E);
      const wild=j>.4?1:.12,rx=(i===1?-.22:.10)+jit(i+11)*.5*wild,ry=(i===0?.34:i===1?-.30:-.05)+jit(i+17)*.6*wild;d(ball,mat(E,M4.ry(calm?ry*.3:ry),M4.rx(calm?.45:rx),M4.sc(.96,.96,.96)));
      const bl=calm?.55:Math.sin(st*(.9+i*.37)+i*2)>.985?1:.08+.05*i;d(lid,mat(E,M4.rx(-1.35+bl*1.5)))});
    if(o<.05)d(slit,B);
    // spine
    for(let i=0;i<13;i++){const u=i/13,x=Math.sin(t*1.3-i*.45)*.14*u*(1+j)+.06,z=-.1+Math.cos(t*1.1-i*.5)*.12*u;d(bone,mat(H,M4.tr(x,-1.12-i*.105,z),M4.ry(i*.3+t*.2),M4.sc(1.25-u*.8,1.1,1.25-u*.8)))}
    // two arms hold the toy, three hang and reach
    const fl=(a,b)=>Math.sin(t*a+b)*j,T=[-.02+fl(13,0)*.5,-1.30-calm*.12+Math.max(0,fl(9,1))*1.0,.62+calm*.32+fl(11,2)*.3];
    TOY.draw(d,mat(H,M4.tr(...T),M4.rz(fl(15,0)*1.3),M4.rx(fl(12,1)*.9-.1),M4.sc(.95,.95,.95),M4.tr(0,-.42,0)),t*(1+2*mad),.25+.75*j,whole);
    const arm=(S,mids,G,r)=>{let P=S;[...mids,G].forEach((q,i)=>{d(limb,M4.mul(H,span(P,q,r*(1-i*.16))));d(knob,mat(H,M4.tr(...P),M4.sc(r*1.7,r*1.7,r*1.7)));P=q});return P};
    for(const s of[-1,1]){const S=skin(s>0?.15:2.95,s>0?-.45:-.1),G=[T[0]+s*.2,T[1]+.02,T[2]+.02];arm(S,[[S[0]+s*.38,S[1]-.05+fl(8,s)*.2,S[2]+.1],[s*(.62+.1*Math.sin(t+s)),(S[1]+G[1])/2-.25,.25]],G,.045);d(hand,mat(H,M4.tr(...G),M4.rz(s*.9),M4.rx(.5)))}
    [[2.5,.55,-1.05,-1.5,.1],[3.5,-.55,-.7,-1.75,-.1],[.35,.1,.95,-1.55,.25]].forEach(([a,y,x,b,z],i)=>{const S=skin(a,y),w=(n,k)=>Math.sin(t*(.7+i*.2)+n+i*2)*k+jit(i*3+n)*.12*(j+.12),up=j*(i===2?1.5:1.0),G=[x+w(0,.1),b+up+w(1,.1),z+.2+.7*j+w(2,.1)];
      arm(S,[[S[0]*1.2+x*.55,S[1]+.18+w(3,.05),S[2]*.8+z],[x*1.18+w(4,.08),(S[1]+G[1])/2+.05,z-.15+.4*j],[x*.86,G[1]+.32,z+.2+.45*j]],G,.036);d(hand,mat(H,M4.tr(...G),M4.rz(3.14+w(5,.3)),M4.rx(-.5-1.6*j)))})};
  return{draw,maw,MOUTH,ball,socket}})();
// world placement: head centre 1.95 up, so his eyes are just over yours
const mild=a=>a.st==='melt'||a.st==='calm'||a.st==='lead'||a.st==='gone';
const alienM=()=>{const a=maze.al,p=game.p,t=frame.T,q=a.p;const y=a.face??Math.atan2(p[0]-q[0],p[2]-q[1]),bob=state.calm||state.eat?0:Math.sin(t*1.2)*.07;return mat(M4.tr(q[0],1.98+bob+(a.y||0),q[1]),M4.ry(y),M4.rx(a.tilt||0),M4.sc(1.14,1.14,1.14))};
function drawAlien(d,cam){const a=maze.al;if(a.st==='gone')return;if(a.st==='melt'){drawMelt(d,a);return}if(Math.hypot(a.p[0]-cam[0],a.p[1]-cam[2])>17)return;ALIEN.draw(d,alienM(),a.open||0,a.mad||0,mild(a)?1:0,frame.T,mild(a));if(gape()>.08){const r=gape();d(ALIEN.maw,mat(throat.F,M4.sc(r,r,.9)))}}
// The mouth is a hole into another place: the far side is the top of a shaft. He can open it wider than his head
const gape=()=>{const a=maze.al,o=a.open||0;return mild(a)?0:o<.05?0:.10+1.14*o*o*(3-2*o)};
const throat=hole(maze),gorge=hole(null);
function setThroat(){const a=maze.al,p=game.p,r=Math.max(gape(),.001),y=a.eatYaw??a.face??Math.atan2(p[0]-a.p[0],p[2]-a.p[1]),m=ALIEN.MOUTH,o=(a.open||0),f=[Math.sin(y),Math.cos(y)],Z=m[2]*1.14+.10+.5*o,X=m[0]*1.14*(1-o),Y=1.98+m[1]*1.14*(1-o)-.46*o;
  reframe(throat,mat(M4.tr(a.p[0]+f[0]*Z+f[1]*X,Y,a.p[1]+f[1]*Z-f[0]*X),M4.ry(y)),y);throat.S=gorge.S=M4.sc(r*.97,r*.97,1);link(throat,gorge);link(gorge,throat)}
// He is wax. Hold a flame to him and he goes the way wax goes: down, slowly, over the thing he was keeping
function ignite(a){const sp=maze.at==='spiral'&&a.at!=='out';if(a.st!=='chase')a.j=sp?maze.NL-1:0;if(!sp)a.at='out';a.face=Math.atan2(game.p[0]-a.p[0],game.p[2]-a.p[1]);Object.assign(a,{st:'melt',t:0,open:0,mad:1,cell:a.cell||maze.cur});state.burnt=state.calmed=true;maze.next=1e9;for(const t of maze.reaches)t.go=0;sfx.melt();sfx.fire(1)}
function melting(a,dt){const w=maze;if(!a.at&&w.at==='spiral'){a.at=w.cur;a.j=w.NL-1;const f=w.legF(w.cur,w.NL-1);a.p=[f.x+DIR[f.h][0]*2.75,f.z+DIR[f.h][1]*2.75];a.face=(f.h+2)*Math.PI/2}
  if(!a.at)return;a.mad=Math.max(0,1-a.t/3.4);if(a.t<6&&Math.random()<dt*9)burst(maze,[a.p[0],1.9-a.t*.25,a.p[1]],'ember',1,.5);if(a.t<6&&Math.random()<dt*3)sfx.drip();
  if(a.t>5&&!w.leaf&&!journal.has[2]){const f=a.face||0;w.leaf={at:a.at==='out'?'cell':'spiral',cell:a.at==='out'?a.cell:w.cur,j:a.j,p:[a.p[0]+Math.sin(f)*.95,a.p[1]+Math.cos(f)*.95]};sfx.leaf()}}
const waxM=prop(p=>{const N=16,q=(i,r,y)=>{const k=r*(1+.22*Math.sin(i/N*6.283*3+1)+.12*Math.sin(i/N*6.283*5));return[Math.cos(i/N*6.283)*k,y,Math.sin(i/N*6.283)*k]};for(const[a,b,y,z]of[[0,.35,.34,.26],[.35,.72,.26,.10],[.72,1.15,.10,.0]])for(let i=0;i<N;i++)quad(p,q(i,a,y),q(i+1,a,y),q(i+1,b,z),q(i,b,z),{t:'pale',c:0xf0d8e4},[Math.cos(i/N*6.283)*.5,1,Math.sin(i/N*6.283)*.5])},[.72,.66,.78],[.5,.46,.4],[.3,.9,.4]);
function drawMelt(d,a){const T=frame.T,u=E3_(a.t/5.2),f=a.face||0,P=M4.tr(a.p[0],0,a.p[1]),v=E3_((a.t-1.2)/4.2);
  if(v>.01)d(waxM,mat(P,M4.sc(.25+.95*v,.4+.6*v,.25+.95*v)));
  if(u<.985){const k=1-u;ALIEN.draw(d,mat(M4.tr(a.p[0],.12+1.86*k,a.p[1]),M4.ry(f),M4.rz(.5*u),M4.sc(1.14*(1+.35*u),1.14*Math.max(.05,k),1.14*(1+.35*u))),0,a.mad*.6,u>.4?1:0,T*(1-u*.8),false)}
  else{for(const[x,y,z,r]of[[-.22,.33,.30,.20],[.24,.27,.36,.13],[.03,.35,-.1,.08]]){const e=M4.pt(mat(P,M4.ry(f)),[x,y,z]),n=norm(sub(eyePos(),e)),X=norm(cross([0,1,.01],n)),U=cross(n,X);d(ALIEN.ball,new Float32Array([...X.map(v=>v*r),0,...U.map(v=>v*r),0,...n.map(v=>v*r),0,...e,1]))}   // the eyes do not burn
    TOY.draw(d,mat(P,M4.ry(f),M4.tr(-.55,.02,.15),M4.rx(-1.2),M4.rz(.3)),0,0,false)}
  const b=clamp(a.t*2,0,1)*(1-E3_((a.t-4.6)/1.6));if(b>.02)for(let i=0;i<7;i++){const q=i*2.4,r=.42*(i?1:0)*(1+u);d(blaze[(Math.floor(T*10)+i)%3],mat(M4.tr(a.p[0]+Math.cos(q)*r,(.9+rnd(i,5)*1.2)*(1-u)+.1,a.p[1]+Math.sin(q)*r),M4.ry(q),M4.sc(.95*b,(.9+.25*Math.sin(T*9+i))*b,.95*b)))}}
const ease1=(v,t,k)=>v+(t-v)*k;
function alienTick(dt){
  const w=maze,a=w.al,p=game.p,k=Math.min(1,dt*5);a.t+=dt;
  if(a.st==='gone')return;if(a.st==='melt'){melting(a,dt);return}if(a.st==='lead'){leading(a,dt);return}
  if(a.st==='hunt'&&(w.at!=='cell'||(!w.cells().has(a.cell)&&a.cell!==w.cur)))a.st='wait';
  if(a.st==='hunt')a.at='out';
  else if(w.at==='spiral'&&a.at!==w.cur&&a.st!=='chase'){a.at=w.cur;const f=w.legF(w.cur,w.NL-1);a.p=[f.x+DIR[f.h][0]*2.75,f.z+DIR[f.h][1]*2.75];a.face=(f.h+2)*Math.PI/2}   // he is there long before the last corner
  if(w.at!=='spiral'&&a.at!=='out'&&a.st!=='chase'){a.at=null;return}
  const D=Math.hypot(p[0]-a.p[0],p[2]-a.p[1]),hunting=a.st==='hunt',at8=hunting?D<13&&(Math.abs(p[0]-a.p[0])<2||Math.abs(p[2]-a.p[1])<2):w.at==='spiral'&&w.j===w.NL-1&&w.legPos(w.cur,w.NL-2,p)>w.LL[w.NL-2]-1.15;
  if(a.st==='calm'){a.go=(a.go||0)+(at8||a.at==='out'?dt:0);if(a.go>1.5)letGo(a);if(a.go>4.2)leadOff(a);return}
  if(a.st==='wait'||hunting){a.mad=ease1(a.mad||0,0,k);a.open=ease1(a.open||0,0,k);
    if(at8&&state.head==='held'){a.tilt=.12}else if(at8){a.st='stare';a.t=0;sfx.sting()}}
  else if(a.st==='stare'){a.tilt=Math.sin(Math.min(a.t,1.6)*1.9)*.1;if(state.head==='held'){a.st=a.at==='out'?'hunt':'wait';return}if(a.t>(a.at==='out'?.25:.7)){a.st='rage';a.t=0;a.hist=[];state.stage=Math.max(state.stage,1);sfx.scream();w.crumbs=[];a.face=undefined}}
  else if(a.st==='rage'){a.tilt=0;a.mad=ease1(a.mad,1,k);a.open=ease1(a.open,.4+.2*Math.sin(a.t*22),k);state.shake=Math.max(state.shake,.4);if(a.t>.85){a.st='chase';a.t=0;a.sp=3.4;a.j=w.at==='spiral'?w.NL-1:0}}
  else if(a.st==='chase'){a.mad=1;a.open=.44+.14*Math.sin(a.t*13);a.sp=Math.min(6.1,a.sp+dt*.6);if((a.n=(a.n||0)-dt)<0){a.n=1.7+Math.random();sfx.scream(.6)}
    if(a.reel>0){a.reel-=dt;a.open=.2;a.tilt=-.35*Math.sin(Math.min(1,a.reel)*3);let bk=dt*4.2;const h=a.hist||[];while(bk>0&&h.length){const q=h[h.length-1],x=q[0]-a.p[0],z=q[1]-a.p[1],l=Math.hypot(x,z);if(l<=bk+.02){h.pop();w.crumbs.unshift([a.p[0],a.p[1],a.j]);a.p=[q[0],q[1]];a.j=q[2];bk-=l+.001}else{a.p[0]+=x/l*bk;a.p[1]+=z/l*bk;bk=0}}if(a.reel<=0){a.sp=2.4;a.tilt=0}return}
    {const h=a.hist=a.hist||[],l=h[h.length-1];if(!l||Math.hypot(l[0]-a.p[0],l[1]-a.p[1])>.4)h.push([a.p[0],a.p[1],a.j])}
    let go=a.sp*dt;while(go>0){const q=w.crumbs[0]||[p[0],p[2],w.at==='spiral'?w.j:0],x=q[0]-a.p[0],z=q[1]-a.p[1],l=Math.hypot(x,z);if(l<=go+.02){if(!w.crumbs.length)break;a.j=w.crumbs.shift()[2];go-=l}else{a.p[0]+=x/l*go;a.p[1]+=z/l*go;go=0}}}
  if(a.st==='rage'||a.st==='chase'){const c=w.crumbs,l=c[c.length-1];if(!l||Math.hypot(l[0]-p[0],l[1]-p[2])>.35)c.push([p[0],p[2],w.at==='spiral'?w.j:0]);
    if(a.st==='chase'&&!(a.reel>0)&&D<1.7&&p[1]<1.2&&Math.abs(a.j-(w.at==='spiral'?w.j:0))<2){state.eat={t:0};a.eatYaw=Math.atan2(p[0]-a.p[0],p[2]-a.p[1]);a.face=undefined;state.read=null;state.sip=0;sfx.gulp();if(oars.where==='held')oars.where='wall'}}}
maze.inter.push({get b(){const q=maze.al.p;return[q[0]-1.1,.2,q[1]-1.1,q[0]+1.1,3.1,q[1]+1.1]},slot:'head',draw:d=>drawAlien(d,eyePos()),on:()=>!mild(maze.al)&&(maze.al.at==='out'||(maze.at==='spiral'&&maze.j===maze.NL-1)),
  act(){state.head='given';state.calmed=true;state.stage=3;Object.assign(maze.al,{st:'calm',go:0,open:0,mad:0,tilt:.18});sfx.soothe()}});

maze.inter.push({get b(){const q=maze.al.p;return[q[0]-1,.2,q[1]-1,q[0]+1,3.1,q[1]+1]},draw:d=>drawAlien(d,eyePos()),on:()=>{const a=maze.al;return maze.at==='spiral'&&a.at===maze.cur&&!mild(a)&&maze.j===maze.NL-1||a.st==='chase'||a.at==='out'},
  whack(lit){const a=maze.al;if(lit){ignite(a);return}if(a.st!=='chase'){a.st='rage';a.t=0;a.hist=[];state.stage=Math.max(state.stage,1);maze.crumbs=[];a.face=undefined;sfx.scream();return}a.reel=lit?2.4:1.25;sfx.yelp()}});

// ---------- down the throat: one long shaft, no repeats, with the farm at the bottom of it
const gullet=World('gullet',{fog:.016,surface:'grass',sky:{top:[.10,0,.03],mid:[.10,0,.03],hor:[.10,0,.03],low:[.10,0,.03],sun:[0,1,0],sunCol:[0,0,0]}});
const DEEP=170,shaftC=y=>{const u=clamp(-y/DEEP,0,1),k=Math.sin(Math.PI*u)**.7*Math.min(1,-y/14*(y<0?1:0));return[Math.sin(y*.055)*7*k,Math.cos(y*.043+1)*6*k]},shaftR=y=>{const v=-y;return v<9?1.24+(2.5-1.24)*E3_(v/9):v>DEEP-14?2.5-.5*E3_((v-DEEP+14)/14):2.5+.35*Math.sin(v*.21)};
function E3_(t){t=clamp(t,0,1);return t*t*(3-2*t)}
const skyhole=hole(field),pit=hole(gullet);gorge.world=gullet;
(()=>{const w=gullet,N=20,H=.62,M=Math.round(DEEP/H);
  reframe(gorge,M4.rx(Math.PI/2),0);reframe(pit,mat(M4.tr(0,-DEEP,0),M4.rx(-Math.PI/2)),0);pit.S=M4.sc(2,2,1);reframe(skyhole,mat(M4.tr(4.5,74,17),M4.rx(Math.PI/2)),0);skyhole.S=M4.sc(2,2,1);link(pit,skyhole);link(skyhole,pit);
  throat.on=()=>gape()>.08&&(maze.al.st!=='wait')&&(game.w===maze||!!state.eat);gorge.on=()=>!!state.eat&&gape()>.08;skyhole.on=()=>state.sky>0;
  const wall=(i,j)=>{const y=-j*DEEP/M,c=shaftC(y),a=i/N*6.283,v=-y,band=v<45?0:v<95?1:v<135?2:3,q=j===0||j===M?0:1;
    const r=shaftR(y)*(1+q*([.05*Math.sin(a*3+v*.5)+.07*Math.cos(v*2.1),.13*Math.max(0,Math.cos(v*1.55))**4+.03*Math.sin(a*7),.06*Math.sin(a*2-v*.8)+.05*Math.sin(a*9+v),.04*Math.sin(v*1.2+a)][band]));return[c[0]+Math.cos(a)*r,y,c[1]+Math.sin(a)*r]};
  w.shaft=prop(p=>{for(let j=0;j<M;j++)for(let i=0;i<N;i++){const v=(j+.5)*DEEP/M,band=v<45?0:v<95?1:v<135?2:3,rib=band===1&&Math.cos(v*1.55)>.72,c=band===0?0xffffff:band===1?(rib?0xfff0dc:0xd890a8):band===2?0xb088ff:0xffc0c8,g=[.62+.3*Math.cos(v*2.1),rib?1:.5,.55+.15*Math.sin(v+i),.8][band]*(j<2?.8:1);quad(p,wall(i,j),wall(i+1,j),wall(i+1,j+1),wall(i,j+1),{t:rib?'fluff':'flesh',c,glow:g,uv:[i*.45,j*.31]})}
    const tooth=(y,n,L,k)=>{const c=shaftC(y);for(let i=0;i<n;i++){const a=(i+.5)/n*6.283+y,C=Math.cos(a),S=Math.sin(a),r=shaftR(y)*.99,l=L*(.6+rnd(i,y|0)*.6),b=r*Math.PI/n*.8,T=[c[0]+C*(r-l),y-.35*l,c[1]+S*(r-l)];for(const e of[-1,1])quad(p,[c[0]+C*r-S*b*e,y,c[1]+S*r+C*b*e],[c[0]+C*r,y+.18,c[1]+S*r],k?[T[0],T[1]+.12,T[2]]:T,k?[T[0]-S*b*.8*e,T[1],T[2]+C*b*.8*e]:T,{t:'white',c:rnd(i,3)>.7?0xe0c890:0xfff0d8,glow:.9-.22*(e>0)},[-C,1,-S])}};
    tooth(-.7,20,.3,1);tooth(-2.2,18,.36,1);for(let y=5;y<44;y+=6.5)tooth(-y,16+(y|0)%5,.6+rnd(y|0,8)*.4,y%13<6);tooth(-99,15,.9);tooth(-128,18,.7,1);
    for(let i=0;i<60;i++){const y=-98-rnd(i,91)*34,c=shaftC(y),a=rnd(i,92)*6.28,r=shaftR(y),l=.5+rnd(i,93)*1;quad(p,[c[0]+Math.cos(a)*r,y,c[1]+Math.sin(a)*r],[c[0]+Math.cos(a)*r,y-.12,c[1]+Math.sin(a)*r],[c[0]+Math.cos(a+.2)*(r-l),y-.9,c[1]+Math.sin(a+.2)*(r-l)],[c[0]+Math.cos(a+.2)*(r-l),y-.86,c[1]+Math.sin(a+.2)*(r-l)],{t:'tent',glow:.7},[0,1,0])}});
  w.cap=prop(p=>{for(let i=0;i<N;i++)quad(p,[0,.05,0],[Math.cos(i/N*6.283)*1.5,.05,Math.sin(i/N*6.283)*1.5],[Math.cos((i+1)/N*6.283)*1.5,.05,Math.sin((i+1)/N*6.283)*1.5],[0,.05,0],{t:'flesh',glow:.5},[0,-1,0])});
  // eyes in the walls that follow you down, and toys that did not get out
  const eyes=[],dolls=[];for(let i=0;i<13;i++){const y=-48-i*3.6,a=i*2.4;for(const[da,dy,r]of[[0,0,.42],[.24,.62,.25],[-.14,.95,.14]])eyes.push({y:y+dy,a:a+da,r})}for(let i=0;i<9;i++)dolls.push({y:-101-i*4.1,a:i*2.1+1});
  const on=(y,a,o)=>{const c=shaftC(y),r=shaftR(y)-o;return[c[0]+Math.cos(a)*r,y,c[1]+Math.sin(a)*r]};
  w.draw=(d,cam)=>{d(w.shaft);d(w.cap);
    for(const e of eyes){if(Math.abs(e.y-cam[1])>45)continue;const p=on(e.y,e.a,.02),n=norm(sub(cam,p)),x=norm(cross([0,1,.01],n)),u=cross(n,x),B=new Float32Array([...x.map(v=>v*e.r),0,...u.map(v=>v*e.r),0,...n.map(v=>v*e.r),0,...p,1]);d(ALIEN.socket,mat(M4.tr(...p),M4.ry(-e.a-1.5708),M4.sc(e.r,e.r,e.r)));d(ALIEN.ball,B)}
    for(const e of dolls){if(Math.abs(e.y-cam[1])>40)continue;const p=on(e.y,e.a,.25);TOY.draw(d,mat(M4.tr(...p),M4.ry(-e.a-1.5708),M4.rx(-.5),M4.sc(1.3,1.3,1.3)),frame.T*.5+e.a,.8,false)}}})();
// being eaten: he opens, you go in at the mouth, and from there on you are simply falling
function scene(dt){
  const g=game,e=state.eat;if(!e)return false;e.t+=dt;const t=e.t,a=maze.al;
  if(!e.fall){
    a.open=Math.min(1,a.open+dt*1.9);a.mad=1;g.bob=0;g.v=[0,0,0];state.shake*=Math.exp(-dt*9);setThroat();
    const o=eyePos(),C=throat.p,n=throat.n,al=dot(sub(o,C),n),L=sub(sub(o,C),n.map(v=>v*al)),k=Math.min(1,dt*9),want=throat.yaw,dy=Math.atan2(Math.sin(want-g.yaw),Math.cos(want-g.yaw));g.yaw+=dy*k;g.pitch+=(0-g.pitch)*k;
    let z=al-dt*(.5+t*3.4);if(t<.75)z=Math.max(z,.35);const m=Math.exp(-dt*7);
    if(z>0){const q=[0,1,2].map(i=>C[i]+n[i]*z+L[i]*m);for(let i=0;i<3;i++)g.p[i]+=q[i]-o[i]}
    else{ // through. Straight ahead becomes straight down, with the picture unbroken
      const q=M4.pt(throat.M,[0,1,2].map(i=>C[i]+n[i]*z+L[i]*m));Object.assign(e,{fall:1,t:0});state.shake=0;g.w=gullet;g.eye=0;g.bob=0;g.p=q;g.yaw=Math.PI;g.pitch=-Math.PI/2;g.v=[0,-(.5+t*3.4),0];if(state.head==='held')state.head='pike';state.ashore=false;sfx.whoosh(8)}}
  else{if(e.t<1.6)a.open=Math.max(0,1-Math.max(0,e.t-.35)/1.1);else if(!e.shut){e.shut=true;maze.reset()}
    if(!e.shut)setThroat();
    g.v[1]=Math.max(-27,g.v[1]-9.5*dt);g.p[1]+=g.v[1]*dt;const c=shaftC(g.p[1]),k=Math.min(1,dt*9);g.p[0]+=(c[0]-g.p[0])*k;g.p[2]+=(c[1]-g.p[2])*k;
    if(g.p[1]<=-DEEP){const q=M4.pt(pit.M,g.p);g.w=field;g.p=[q[0],q[1]-EYE,q[2]];g.eye=EYE;g.yaw+=Math.PI;g.pitch=clamp(g.pitch,-Math.PI/2,1.5);g.v=[0,g.v[1],0];g.air=true;state.land=1;state.sky=6;state.eat=null}}
  world(dt);return true}
frame.maw=()=>{};
function flash(){return[0,0,0,0]}

// ---------- the farm: something is skipping round the house
const toy={s:0,ph:0,park:false,dead:false,poof:0,sp:2.1,wind:null,min:0,th:0};
(()=>{
  // path, counter-clockwise from above: front, east, back, west
  const pts=[],X0=-3.85,X1=3.85,Z0=-.35,Z1=5.75,c=1;const arc=(x,z,a)=>{for(let i=0;i<=5;i++){const t=a-i/5*1.5708;pts.push([x+Math.sin(t)*c,z+Math.cos(t)*c])}};
  pts.push([0,Z1]);{const cor=[[X1-c,Z1-c,0],[X1-c,Z0+c,1.5708],[X0+c,Z0+c,3.1416],[X0+c,Z1-c,4.7124]];for(const[x,z,a]of cor)for(let i=0;i<=5;i++){const t=a+i/5*1.5708;pts.push([x+Math.sin(t)*c,z+Math.cos(t)*c])}}pts.push([0,Z1]);
  const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const N=len[len.length-1];
  const at=s=>{s=(s%N+N)%N;let i=1;while(len[i]<s)i++;const f=(s-len[i-1])/(len[i]-len[i-1]||1),a=pts[i-1],b=pts[i];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[0]-a[0],b[1]-a[1])]};
  // can the player see a spot? Only the house can hide things; haze hides what is over 30 m off
  const blocked=(ex,ez,x,z)=>{let t0=0,t1=1;for(const[e,d,a,b]of[[ex,x-ex,-2.42,2.42],[ez,z-ez,1.08,4.12]]){if(Math.abs(d)<1e-6){if(e<a||e>b)return false;continue}let u=(a-e)/d,v=(b-e)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}return t0<t1};
  const vis=(x,z,m=.45)=>{const p=game.p;if(game.w===house)return z>4||(p[1]>2.6&&x>2.3);if(game.w!==field)return false;if(Math.hypot(x-p[0],z-p[2])>30.5)return false;if(p[1]>2)return true;
    for(const a of[-m,0,m])for(const b of[-m,0,m]){if(!blocked(p[0],p[2],x+a,z+b))return true;if(!blocked(p[0]+a*1.2,p[2]+b*1.2,x,z))return true}return false};
  const PK=[1.15,.42];   // close behind the wall, so it cannot be seen until you are right round the corner
  const pike=()=>toy.dead&&state.head==='pike',pikeSeen=()=>vis(PK[0],PK[1],.3);toy.at=at;toy.N=N;toy.vis=vis;Object.defineProperty(toy,'pike',{get:pike});
  const tab=Array.from({length:96},(_,i)=>{const s=i/96*N,q=at(s);return[s,Math.atan2(q[0],q[1]-2.6)]}),sOf=a=>{let b=0,m=9;for(const[s,t]of tab){const d=Math.abs(Math.atan2(Math.sin(a-t),Math.cos(a-t)));if(d<m){m=d;b=s}}return b};
  const hide=()=>{for(const s of[0,1.2,-1.2,2.4,-2.4,N/2,N/2+2,N/2-2]){const f=at(s);if(!vis(f[0],f[1])){toy.s=(s+N)%N;toy.park=true;return true}}return false};
  field.tick=dt=>{
    if(game.w!==field&&game.w!==house)return;const p=game.p,out=game.w===field,q=at(toy.s),drawn=!toy.dead&&!toy.park,seen=drawn&&vis(q[0],q[1]),D=out?Math.hypot(q[0]-p[0],q[1]-p[2]):99;
    // how far round the house you have gone since you stood before the door. Clockwise from above is negative
    const R_=Math.hypot(p[0],p[2]-2.6),th=Math.atan2(p[0],p[2]-2.6);
    const front=p[2]>5&&Math.abs(p[0])<4,dth=Math.atan2(Math.sin(th-toy.th),Math.cos(th-toy.th));toy.th=th;
    if(!out||R_>17){toy.wind=null;toy.min=0}else if(toy.wind===null){if(front)toy.min=toy.wind=Math.min(0,th)}else{const o=toy.min;toy.wind+=dth;toy.min=Math.min(o,toy.wind);if(Math.floor(-toy.min/6.283)>Math.floor(-o/6.283)&&toy.min<-6)sfx.round();if(toy.wind>toy.min+1.3||toy.wind>.9){toy.wind=null;toy.min=0}}
    const cw=toy.wind!==null&&toy.min<-.35;   // against it, without turning back
    if(toy.poof>0){toy.poof-=dt;if(toy.poof<=0&&!hide())toy.poof=.3;if(!toy.dead)return}
    if(toy.dead){ // it comes back only if you walk away from the head, and only while pike and toy are both out of sight
      if(state.head==='pike'&&(!out||R_>17)&&!pikeSeen()&&hide()){toy.dead=false}return}
    if(state.head!=='pike'){if(!seen)toy.dead=true;return}
    if(cw){ // it keeps to the place opposite yours, as a reflection would. Two whole rounds of that, and it is not there any more
      const sm=sOf(-th);toy.re=true;
      if(toy.min<-10.7&&!seen&&!pikeSeen()){toy.dead=true;toy.park=true;return}
      if(toy.park){const f=at(sm);if(vis(f[0],f[1]))return;toy.s=sm;toy.park=false}
      const lag=((sm-toy.s)%N+N)%N;toy.sp+=((lag>N*.62?0:clamp(lag*2.6,0,9.5))-toy.sp)*Math.min(1,dt*7)}
    else{
      let backSeen=false;for(let i=-3;i<=3;i++)if(vis(i,Z0,.1))backSeen=true;
      const looking=out&&R_<31&&(backSeen||(p[2]<4.6&&Math.abs(p[0])>2.4));   // you are round the side or the back
      if(toy.re&&!seen){if(!hide())return;toy.re=false}   // in plain sight it just skips on
      if(toy.park){const f=at(toy.s),front=toy.s<=4||toy.s>=N-4;if(!front){if(looking){hide();return}if(vis(f[0],f[1])){toy.re=true;return}}else if(looking&&!vis(f[0],f[1]))return;toy.park=false}
      else if(looking&&!seen){hide();return}
      const pv=Math.hypot(game.v[0],game.v[2]);toy.sp+=((D<7.5?Math.max(3.8,pv*1.7+(7.5-D)*.35):2.1)-toy.sp)*Math.min(1,dt*5)}   // always onward, always the same way, and never caught
    const o=toy.ph;toy.ph+=dt*(1.35+toy.sp*.16);if(Math.floor(o*2)!==Math.floor(toy.ph*2)&&D<26)sfx.hop(Math.floor(toy.ph*2),1-D/26);
    toy.s=(toy.s+toy.sp*dt)%N};
  const toyM=()=>{const q=at(toy.s);return mat(M4.tr(q[0],Math.abs(Math.sin(toy.ph*Math.PI*2))*.42+.02,q[1]),M4.ry(q[2]),M4.rz(Math.sin(toy.ph*Math.PI*2)*.16),M4.sc(1.35,1.35,1.35))};
  toy.shown=()=>!toy.dead&&!toy.park&&!(toy.poof>0);
  field.inter.push({get b(){const q=at(toy.s);return[q[0]-.5,0,q[1]-.5,q[0]+.5,1.5,q[1]+.5]},on:()=>toy.shown(),draw:d=>TOY.draw(d,toyM(),toy.ph,1,false),whack(lit){const q=at(toy.s);burst(field,[q[0],.7,q[1]],'fluff',16);toy.poof=lit?45:14;toy.park=true;sfx.poof()}});
  const pole=prop(p=>{const R=(y,r,r2,h,t)=>{for(let i=0;i<6;i++){const q=(i,r,y)=>[Math.cos(i/6*6.283)*r,y,Math.sin(i/6*6.283)*r];quad(p,q(i,r,y),q(i+1,r,y),q(i+1,r2,h),q(i,r2,h),{t},[Math.cos((i+.5)/6*6.283),0,Math.sin((i+.5)/6*6.283)])}};R(0,.05,.045,.85,'beam');R(.85,.047,.04,1.5,'blood');R(1.5,.04,.005,1.86,'blood');
    for(let i=0;i<9;i++){const a=rnd(i,1)*6.28,r=.12+rnd(i,2)*.45,s=.05+rnd(i,3)*.16;grid(p,[Math.cos(a)*r-s,.022+i*.0015,Math.sin(a)*r+s],[2*s,0,0],[0,0,-2*s],[0,0],[s,0],[0,s],{t:'blood',seg:2})}
    for(let i=0;i<5;i++){const a=i*1.3;box(p,Math.cos(a)*.045-.012,.55+rnd(i,4)*.25,Math.sin(a)*.045-.012,Math.cos(a)*.045+.012,.9,Math.sin(a)*.045+.012,{t:'blood',noOcc:1})}});
  field.extra=(d,cam,fade)=>{if(state.sky>0){const r=2*E3_(state.sky/1.6);skyhole.S=M4.sc(r*.97,r*.97,1);d(ALIEN.maw,mat(skyhole.F,M4.sc(r,r,1.6)))}const hz=(x,z)=>clamp((Math.hypot(x-cam[0],z-cam[2])-22)/8,0,1);
    if(toy.shown()){const q=at(toy.s),h=hz(q[0],q[1]);if(h<1){fade(h);TOY.draw(d,toyM(),toy.ph,1,false)}}
    if(toy.dead&&state.head!=='given'){const h=hz(...PK);if(h<1){fade(h);d(pole,M4.tr(PK[0],0,PK[1]));if(state.head==='pike')d(TOY.head,mat(M4.tr(PK[0],1.5,PK[1]),M4.ry(-1.9),M4.rz(.14),M4.sc(1.35,1.35,1.35)))}}fade(0)};
  field.inter.push({b:[PK[0]-.35,1.35,PK[1]-.35,PK[0]+.35,2.3,PK[1]+.35],draw:d=>d(TOY.head,mat(M4.tr(PK[0],1.5,PK[1]),M4.ry(-1.9),M4.rz(.14),M4.sc(1.35,1.35,1.35))),far:6,on:()=>pike(),act(){state.head='held';state.stage=2;sfx.squelch()}});
})();
const attend=()=>{};
