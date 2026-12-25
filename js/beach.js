'use strict';
// ================= THE OTHER ISLAND, WHAT THE DEAD MAN POINTS AT, AND THE PLACE BELOW =================
Object.assign(state,{palmB:null,palmHit:null,float:0,gate:0,gateT:0,sink:null,slide:null,climb:0,yes:9,given:false});
// island frame: centre 0,0. PD is the way he points
const PDA=.6,PD=[Math.sin(PDA),Math.cos(PDA)],PQ=[PD[0]*8.3,PD[1]*8.3],PIER0=27,PIER1=46,
  PALMS=[[PD[0]*7.05,PD[1]*7.05,6.4,PDA+3.4,.9],[3.9,-2.6,7.4,2.2,1.5],[-4.4,3.2,8.4,-1.1,1.4]];
const BCOL=[...PALMS.map(p=>[p[0],p[1],.26]),[PQ[0],PQ[1],.42],[-7.6,-4.3,.75],[1.2,-7.9,.6]];
function pushBeach(q){for(const[x,z,R]of BCOL){const dx=q[0]-x,dz=q[1]-z,m=R+.24,d=dx*dx+dz*dz;if(d<m*m&&d>1e-6){const l=Math.sqrt(d);q[0]=x+dx/l*m;q[1]=z+dz/l*m}}}
// the gate has to be opened before you can go through it
function pierClamp(q){if(faith.e<.25)return;const a=q[0]*PD[0]+q[1]*PD[1],c=q[0]*PD[1]-q[1]*PD[0];if(a<PIER1-3||a>PIER1+3||Math.abs(c)>3.4)return;const m=state.gate>.55?PIER1+.5:PIER1-.4,A=a<=PIER1+.6?Math.min(a,m):Math.max(a,PIER1+1),C=a>PIER1-1?clamp(c,-.85,.85):c;q[0]=PD[0]*A+PD[1]*C;q[1]=PD[1]*A-PD[0]*C}
const hB=(x,z)=>beachH(Math.hypot(x,z));

// ---------- the island itself, built twice: in the sun, and burnt
function beachMesh(hellish){
  const w=World('beach'),sand=hellish?'ash':'shore',N=44,rs=[0,1.6,3.2,4.8,6.4,8,9.4,10.4,11.2,12.4,14,17];
  const P=(r,a)=>[Math.sin(a)*r,beachH(r)+(r>1&&r<11?(rnd(Math.round(a*25)%157,r*3|0,24)-.5)*.07:0),Math.cos(a)*r];
  for(let j=0;j<rs.length-1;j++)for(let i=0;i<N;i++){const a=i/N*6.28318,b=(i+1)/N*6.28318,p=[P(rs[j],a),P(rs[j+1],a),P(rs[j+1],b),P(rs[j],b)];w.grids.push({q:p,uv:p.map(v=>[v[0]*.5,v[2]*.5]),n:[0,1,0],k:{t:sand,c:hellish&&rs[j]>9?0xb08088:0xffffff}})}
  PALMS.forEach(([px,pz,H,la,ln],k)=>{
    const C=y=>{const u=y/H;return[px+Math.sin(la)*ln*u*u,y+hB(px,pz)-.1,pz+Math.cos(la)*ln*u*u]},M=9,S=7;
    for(let j=0;j<M;j++)for(let i=0;i<S;i++){const q=(i,j)=>{const c=C(j/M*H),r=.21-.09*j/M+(j===0?.1:0)+(j%1?0:.018*(j%2)),a=i/S*6.283;return[c[0]+Math.cos(a)*r,c[1],c[2]+Math.sin(a)*r]},a=(i+.5)/S*6.283;quad(w,q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),{t:'palmb',c:hellish?0x4a3038:0xffffff,uv:[i*.2,j*.36]},[Math.cos(a),0,Math.sin(a)])}
    const T=C(H),n=hellish?7:12;for(let f=0;f<n;f++){const a=f/n*6.283+rnd(f,k,31)*.4,l=2.3+rnd(f,k,32)*.8,up=.55+rnd(f,k,33)*.5,Wd=.5;let p0=null;for(let s=0;s<=5;s++){const u=s/5,d=l*u,y=up*Math.sin(u*2.1)*1.1-u*u*(hellish?2.6:1.9),c=[T[0]+Math.sin(a)*d,T[1]+y,T[2]+Math.cos(a)*d],x=[Math.cos(a)*Wd,-.16*u,-Math.sin(a)*Wd],L_=[c[0]-x[0],c[1]+x[1],c[2]-x[2]],R_=[c[0]+x[0],c[1]+x[1],c[2]+x[2]];
      if(p0)w.grids.push({q:[p0[0],p0[1],R_,L_],uv:[[0,(s-1)/5],[1,(s-1)/5],[1,u],[0,u]],n:[0,1,0],fn:norm([Math.sin(a)*.4,1,Math.cos(a)*.4]),k:{t:'frond',c:hellish?0x6a3020:[0xffffff,0xf0ffb0,0xd0ffd0][f%3]}});p0=[L_,R_]}}});
  // rocks, driftwood, shells (below: ribs and embers)
  for(const[x,z,r]of[[-7.6,-4.3,.8],[-8.3,-3.4,.45],[1.2,-7.9,.62],[8.6,-3.2,.4],[7.3,5.4,.3]])blob(w,x,hB(x,z)+r*.2,z,r,r*.75,r,{t:'stone',c:hellish?0x50383e:0xffffff,lump:.5,seed:x*7|0},7,5);
  if(!hellish){for(let i=0;i<22;i++){const a=rnd(i,41)*6.28,r=6+rnd(i,42)*4.6,x=Math.sin(a)*r,z=Math.cos(a)*r;blob(w,x,hB(x,z)+.02,z,.05,.03,.06,{t:'white',c:[0xffc0b0,0xfff0e0,0xffd890,0xd8b0e8][i%4]},5,3)}
    box(w,-1.2,hB(-1,6.8)+.02,6.7,1.3,hB(-1,6.8)+.22,6.95,{t:'palmb',rot:1,noOcc:1,c:0xe8d8c8})}
  else for(let i=0;i<9;i++){const x=1.8+i*.42,h=.9+Math.sin(i/8*3.14)*1.1;for(const s of[-1,1]){const P=j=>{const u=j/6;return[x+(s>0?.11:0),hB(3,-6)-.05+Math.sin(u*2.3)*h,-6.2+s*(1-u*.93)*h*.75]};   // solid bars, side by side where they meet
      for(let j=0;j<6;j++){const a=P(j),b=P(j+1),r=j>4?.032:.045,d=norm(sub(b,a)),n=[0,-d[2],d[1]],k=(c,X,N)=>[c[0]+X,c[1]+n[1]*N,c[2]+n[2]*N],K={t:'bone',c:0xd0a898};quad(w,k(a,-r,r),k(a,r,r),k(b,r,r),k(b,-r,r),K,n);quad(w,k(a,-r,-r),k(a,r,-r),k(b,r,-r),k(b,-r,-r),K,n.map(v=>-v));for(const e of[-1,1])quad(w,k(a,e*r,-r),k(a,e*r,r),k(b,e*r,r),k(b,e*r,-r),K,[e,0,0])}}}
  return bake(w,hellish?{amb:n=>n[1]>.2?[.62,.36,.36]:[.5,.24,.26],ao:0,sun:{d:norm([-.4,.35,.6]),c:[.9,.34,.12]}}:{amb:n=>n[1]>.2?[.86,.7,.84]:[.66,.52,.66],ao:0,sun:{d:norm([.34,.2,1]),c:[1.05,.72,.4]}})}
const chestM=(()=>{const A=[.72,.6,.68],S=[.62,.5,.34],D=[.3,.6,.7];return{
  base:prop(p=>{box(p,-.55,0,-.36,.55,.46,.36,{t:'chest',seg:.5,noOcc:1});box(p,-.47,.40,-.28,.47,.465,.28,{t:'white',c:0x160a10,noOcc:1})},A,S,D),
  lid:prop(p=>{const N=6;for(let i=0;i<N;i++){const q=(i,x)=>[x,Math.sin(i/N*Math.PI)*.26,-Math.cos(i/N*Math.PI)*.36],a=(i+.5)/N*Math.PI;quad(p,q(i,-.535),q(i,.535),q(i+1,.535),q(i+1,-.535),{t:'chest',uv:[0,i*.12]},[0,Math.sin(a),-Math.cos(a)])}for(const x of[-.535,.535])for(let i=0;i<N;i++)quad(p,[x,0,0],[x,Math.sin(i/N*Math.PI)*.26,-Math.cos(i/N*Math.PI)*.36],[x,Math.sin((i+1)/N*Math.PI)*.26,-Math.cos((i+1)/N*Math.PI)*.36],[x,0,0],{t:'chest'},[x,0,0]);
    box(p,-.09,-.13,-.41,.09,.07,-.355,{t:'gold',noOcc:1});box(p,-.02,-.08,-.42,.02,-.02,-.405,{t:'white',c:0x140810,noOcc:1})},A,S,D)}})();
const chestDraw=(d,M,e)=>{d(chestM.base,M);d(chestM.lid,mat(M,M4.tr(0,.46,.36),M4.rx(-e*1.9),M4.tr(0,0,-.36)))};

// ---------- him
const DEAD=(()=>{
  const A=[.70,.62,.70],S=[.62,.52,.38],D=[.3,.8,.5],b={t:'bone'},P=f=>prop(f,A,S,D);
  const skull=P(p=>{blob(p,0,.14,0,.145,.15,.175,{t:'bone'},10,8);box(p,-.085,-.03,.02,.085,.09,.155,{t:'bone',noOcc:1});for(const s of[-1,1])blob(p,s*.062,.125,.135,.044,.046,.05,{t:'white',c:0x160c14},7,5);quad(p,[-.02,.045,.176],[.02,.045,.176],[0,.09,.182],[0,.09,.182],{t:'white',c:0x160c14},[0,0,1]);for(let i=0;i<6;i++)box(p,-.07+i*.024,-.055,.12,-.052+i*.024,-.015,.162,{t:'bone',c:0xfff4d8,noOcc:1})});
  const jaw=P(p=>{box(p,-.075,-.06,-.02,.075,-.02,.14,{t:'bone',noOcc:1});for(let i=0;i<5;i++)box(p,-.056+i*.024,-.025,.115,-.04+i*.024,.008,.145,{t:'bone',c:0xfff4d8,noOcc:1})});
  const eye=P(p=>{blob(p,0,0,0,.042,.042,.042,{t:'sclera',glow:1.1},9,7);blob(p,0,0,.034,.016,.016,.012,{t:'white',c:0x0c0408},6,4)});
  const hat=P(p=>{const N=12,q=(i,r,y)=>[Math.cos(i/N*6.283)*r,y,Math.sin(i/N*6.283)*r],br=i=>.33+.03*Math.cos(i/N*6.283*3),up=i=>.03+.13*Math.pow(.5+.5*Math.cos(i/N*6.283*3+3.14),2);for(let i=0;i<N;i++){const n=[Math.cos((i+.5)/N*6.283),.3,Math.sin((i+.5)/N*6.283)];quad(p,q(i,.15,.0),q(i+1,.15,.0),q(i+1,br(i+1),up(i+1)),q(i,br(i),up(i)),{t:'white',c:0x241828},[0,1,0]);quad(p,q(i,.16,.0),q(i+1,.16,.0),q(i+1,.14,.15),q(i,.14,.15),{t:'white',c:0x2e1e34},n);quad(p,q(i,.14,.15),q(i+1,.14,.15),[0,.18,0],[0,.18,0],{t:'white',c:0x2e1e34},[0,1,0]);quad(p,q(i,br(i)+.004,up(i)-.012),q(i+1,br(i+1)+.004,up(i+1)-.012),q(i+1,br(i+1)+.006,up(i+1)+.016),q(i,br(i)+.006,up(i)+.016),{t:'gold'},n)}});
  const bone=P(p=>{const N=6;for(let j=0;j<4;j++)for(let i=0;i<N;i++){const r=[1.7,.8,.7,.85,1.6],q=(i,j)=>[Math.cos(i/N*6.283)*r[j],j/4,Math.sin(i/N*6.283)*r[j]],a=(i+.5)/N*6.283;quad(p,q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),b,[Math.cos(a),0,Math.sin(a)])}});
  const trunk=P(p=>{for(let i=0;i<8;i++)blob(p,0,.1+i*.075,-.2-i*.028,.04,.036,.04,b,6,4);for(let i=0;i<5;i++){const y=.34+i*.072,z=-.27-i*.028,R=.17-.012*Math.abs(i-2);for(const s of[-1,1]){let l=null;for(let j=0;j<=6;j++){const a=j/6*2.7,q=[s*Math.sin(a)*R,y-.05*Math.sin(a),z+.10-Math.cos(a)*.12];if(l)for(const e of[0,1])quad(p,l,q,[q[0],q[1]+(e?.022:0),q[2]+(e?0:.022)],[l[0],l[1]+(e?.022:0),l[2]+(e?0:.022)],b,[s,.2,.3]);l=q}}}
    blob(p,0,.1,-.2,.17,.08,.11,b,7,4);
    // what is left of a coat, open at the front, and a belt
    for(let i=0;i<10;i++){const a=.55+i/10*5.18,c=.55+(i+1)/10*5.18,q=(a,y,r)=>[Math.sin(a)*r,y,-.31+(-.06*(y-.3))+Math.cos(a)*r*.78];quad(p,q(a,.06,.31),q(c,.06,.31),q(c,.74,.215),q(a,.74,.215),{t:'coat',uv:[i*.3,0]},[Math.sin((a+c)/2),.1,Math.cos((a+c)/2)]);quad(p,q(a,.22,.30),q(c,.22,.30),q(c,.28,.295),q(a,.28,.295),{t:'white',c:0x4a2a1a},[Math.sin((a+c)/2),0,Math.cos((a+c)/2)])}});
  const sword=P(p=>{for(const e of[-1,1]){quad(p,[0,-.022,.1],[e*.008,0,.1],[e*.006,.02,.62],[0,-.01,.6],{t:'white',c:0xd8e8f8},[e,-.3,0]);quad(p,[e*.008,0,.1],[0,.022,.1],[0,.045,.6],[e*.006,.02,.62],{t:'white',c:0xb8c8dc},[e,.3,0]);quad(p,[0,-.01,.6],[e*.006,.02,.62],[0,.075,.9],[0,.075,.9],{t:'white',c:0xe8f4ff},[e,0,0])}box(p,-.012,-.07,.07,.012,.07,.1,{t:'gold',noOcc:1});box(p,-.014,-.014,-.07,.014,.014,.08,{t:'white',c:0x3a2018,noOcc:1});let l=null;for(let i=0;i<=6;i++){const a=i/6*3.14,q=[0,-.05*Math.sin(a)-.015,-.06+.14*(1-Math.cos(a))/2];if(l)quad(p,l,q,[q[0]+.02,q[1],q[2]],[l[0]+.02,l[1],l[2]],{t:'gold'},[0,-1,0]);l=q}});
  const fist=P(p=>{blob(p,0,0,0,.045,.035,.05,b,6,4);for(let i=0;i<4;i++)box(p,-.035+i*.02,-.035,.02,-.021+i*.02,.02,.06,{t:'bone',noOcc:1})});
  const patch=P(p=>{for(let i=0;i<8;i++){const a=i/8*6.283,c=(i+1)/8*6.283;quad(p,[Math.sin(a)*.17,.28,Math.cos(a)*.19],[Math.sin(c)*.17,.28,Math.cos(c)*.19],[Math.sin(c)*.165,.225,Math.cos(c)*.188],[Math.sin(a)*.165,.225,Math.cos(a)*.188],{t:'white',c:0xb02838},[Math.sin((a+c)/2),0,Math.cos((a+c)/2)])}});
  // o: {alive, yaw, pitch (head, relative to the way he faces), nod}
  const draw=(d,M,o={})=>{const br=o.alive?Math.sin(frame.T*1.4)*.006:0;d(trunk,mat(M,M4.sc(1,1+br*2,1)));
    const H=mat(M,M4.tr(0,.80+br,-.43),M4.ry(o.yaw||0),M4.rx(-(o.pitch||0)));d(skull,H);d(patch,H);d(hat,mat(H,M4.tr(0,.265,-.01),M4.rx(-.12)));d(jaw,mat(H,M4.tr(0,0,0),M4.rx(o.alive?.10+.05*Math.sin(frame.T*2.1):.34)));
    if(o.alive)for(const s of[-1,1])d(eye,mat(H,M4.tr(s*.062,.125,.142)));
    const arm=(...q)=>{for(let i=0;i<q.length-1;i++)d(bone,M4.mul(M,span(q[i],q[i+1],.024)))};
    arm([-.12,.13,-.2],[-.17,.62,.24],[-.19,.04,.5]);d(fist,mat(M,M4.tr(-.19,.03,.56),M4.sc(1.1,.8,2)));arm([.12,.12,-.2],[.22,.2,.36],[.3,.05,.88]);d(fist,mat(M,M4.tr(.31,.07,.93),M4.rx(-.9),M4.sc(1.1,.8,2)));
    const w=o.alive?Math.sin(frame.T*.9)*.012:0;arm([-.2,.70,-.42],[-.27,.60,-.06],[-.18,.695,.32]);d(fist,mat(M,M4.tr(-.18,.71+w,.37)));d(sword,mat(M,M4.tr(-.18,.715+w,.40),M4.rx(-.03+w)));
    arm([.2,.70,-.42],[.40,.42,-.34],[.50,.09,-.06]);d(fist,mat(M,M4.tr(.51,.07,-.02),M4.rx(1.2)))};
  // on his feet. ph: where he is in his stride, run 0..1, o.kneel 0..1, o.leaf: what he is holding on to
  const up=(d,M,ph,run,o={})=>{const T=frame.T,k=o.kneel||0,s=Math.sin(ph*6.283),b=Math.abs(Math.cos(ph*6.283))*.07*run,h=.74-.50*k+b,B=mat(M,M4.tr(0,h,.05),M4.rx(.30*run+.42*k),M4.tr(0,0,.18)),sh=k?Math.sin(T*31)*.012*k:0;d(trunk,B);
    const H=mat(B,M4.tr(sh,.80,-.43),M4.ry((o.yaw||0)*(1-run*.0)+s*.10*run),M4.rx(-(o.pitch||0)-.25*run-.3*k),M4.rz(s*.12*run));d(skull,H);d(patch,H);d(hat,mat(H,M4.tr(0,.265+Math.abs(s)*.03*run,-.01),M4.rx(-.12-.25*run)));d(jaw,mat(H,M4.rx(.12+.22*run*Math.abs(Math.sin(ph*12.57))+.10*k)));for(const e of[-1,1])d(eye,mat(H,M4.tr(e*.062,.125,.142)));
    const seg=(...q)=>{for(let i=0;i<q.length-1;i++)d(bone,M4.mul(M,span(q[i],q[i+1],.026)))};
    for(const e of[-1,1]){const w=s*e*run,l=Math.max(0,-Math.cos(ph*6.283)*e)*run,hip=[e*.12,h+.08,.0],kn=k>.5?[e*.17,.10,.34]:[e*.14,h*.5+.05+.12*l,.16+w*.30],ft=k>.5?[e*.17,.05,-.16]:[e*.14,.05+.30*l,-.02+w*.52-.16*l];seg(hip,kn,ft);d(fist,mat(M,M4.tr(ft[0],ft[1],ft[2]+.06),M4.sc(1,.8,2)))}
    const S=M4.pt(M4.mul(M4.inv(M),mat(B)),[0,0,0]);void S;const at=p=>{const q=M4.pt(mat(M4.tr(0,h,.05),M4.rx(.30*run+.42*k),M4.tr(0,0,.18)),p);return q};
    for(const e of[-1,1]){const w=-s*e*run,A=at([e*.2,.70,-.42]);let el,ha;if(k>.02&&e<0||o.leaf&&e<0){const f=k;el=[-.26,A[1]-.22,A[2]+.20+.1*f];ha=[-.10,A[1]-.10-.12*f,A[2]+.42+.16*f]}else{el=[e*.30,A[1]-.27,A[2]-.10+w*.24];ha=[e*.24,A[1]-.36+.16*run,A[2]+.12+w*.42]}seg(A,el,ha);d(fist,mat(M,M4.tr(...ha)));if(o.leaf&&e<0)o.leaf(d,mat(M,M4.tr(ha[0],ha[1]+.06,ha[2]+.10),M4.rx(1.15-.5*k),M4.rz(Math.sin(T*9)*.08)))}};
  const blade=(d,M)=>d(sword,mat(M,M4.tr(-.18,.50,.10),M4.rx(-.02),M4.sc(1.15,1.15,1.15)));
  return{draw,up,blade}})();
const PQM=()=>mat(M4.tr(PQ[0],hB(...PQ)-.02,PQ[1]),M4.ry(PDA));

// ---------- crystal: the pier, the gate, its doors, the stair
const cry=f=>{const g=World('cry');f(g);return bake(g,{amb:()=>[1,1,1]})};
const shardUp=(p,x,z,y0,h,r,lx=0,lz=0,n=6)=>{const q=(i,r,y,k)=>[x+Math.cos(i/n*6.283+x)*r+lx*k,y,z+Math.sin(i/n*6.283+x)*r+lz*k];for(let i=0;i<n;i++){quad(p,q(i,r,y0,0),q(i+1,r,y0,0),q(i+1,r*.82,y0+h*.72,.72),q(i,r*.82,y0+h*.72,.72),{t:'white'},[1,0,0]);quad(p,q(i,r*.82,y0+h*.72,.72),q(i+1,r*.82,y0+h*.72,.72),[x+lx,y0+h,z+lz],[x+lx,y0+h,z+lz],{t:'white'},[1,0,0])}};
const PIER=cry(p=>{ // along +z from PIER0 to PIER1. Its near end is broken off
  for(let i=0;i<13;i++){const z=PIER0+i*1.46,w=i===0?.75:1.18,y=.40+.02*Math.sin(i*2),e=1.40;const c=[[-w,z+.05],[-w*.55,z-.02],[w*.6,z],[w,z+.08],[w*1.02,z+e],[w*.4,z+e-.04],[-w*.5,z+e+.02],[-w*.98,z+e-.03]];
    for(let k=0;k<8;k++){const a=c[k],b=c[(k+1)%8];quad(p,[0,y+.02,z+e/2],[a[0],y,a[1]],[b[0],y,b[1]],[0,y+.02,z+e/2],{t:'white'},[0,1,0]);quad(p,[a[0]*.8,y-1.1-.3*(k%3),a[1]],[b[0]*.8,y-1.1-.3*((k+1)%3),b[1]],[b[0],y,b[1]],[a[0],y,a[1]],{t:'white'},[1,0,0])}
    for(const s of[-1,1]){shardUp(p,s*(w+.12),z+.4,-.5,1.25+.5*rnd(i,s,5),.09,s*.05,0,5);if(i%2)shardUp(p,s*(w+.3),z+1,-.5,.9+.3*rnd(i,s,6),.13,s*.18,.05,5)}}});
const GATE=cry(p=>{for(const s of[-1,1]){shardUp(p,s*1.42,0,-.6,5.6,.30,-s*.18,0);shardUp(p,s*1.95,.15,-.6,4.2,.27,s*.10,.1);shardUp(p,s*2.45,.1,-.6,3.0,.24,s*.28,.1);shardUp(p,s*2.9,-.1,-.6,1.9,.2,s*.35,-.1);shardUp(p,s*1.7,-.55,-.6,2.3,.17,s*.1,-.2);shardUp(p,s*2.25,.6,-.6,2.6,.18,s*.2,.3)}
  for(let i=0;i<9;i++){const a=(i-4)/4*.95,h=i===4?1.9:1.15-.12*Math.abs(i-4),R=1.32,x=Math.sin(a)*R,y=3.0+Math.cos(a)*.95;const n=5;for(let k=0;k<n;k++){const q=(k,r,u)=>[x+Math.sin(a)*h*u+Math.cos(k/n*6.283)*r*Math.cos(a),y+Math.cos(a)*h*u-Math.cos(k/n*6.283)*r*Math.sin(a),Math.sin(k/n*6.283)*r];quad(p,q(k,.2,0),q(k+1,.2,0),q(k+1,.13,.7),q(k,.13,.7),{t:'white'},[0,0,1]);quad(p,q(k,.13,.7),q(k+1,.13,.7),q(k,0,1),q(k,0,1),{t:'white'},[0,0,1])}}
  box(p,-1.5,3.42,-.13,1.5,3.7,.13,{t:'white'});box(p,-1.5,-.3,-.5,1.5,.02,.6,{t:'white'})});
const GLEAF=[-1,1].map(s=>cry(p=>{const X=[0,.36,.74,1.1].map(v=>v*-s),Y=[0,.9,1.9,2.8,3.42];for(let i=0;i<3;i++)for(let j=0;j<4;j++){const a=X[i],b=X[i+1],c=Y[j],d=Y[j+1],m=[(a+b)/2,(c+d)/2,.09],n=[(a+b)/2,(c+d)/2,-.09];for(const[u,v]of[[[a,c],[b,c]],[[b,c],[b,d]],[[b,d],[a,d]],[[a,d],[a,c]]]){quad(p,[...u,.03],[...v,.03],m,m,{t:'white'},[0,0,1]);quad(p,[...u,-.03],[...v,-.03],n,n,{t:'white'},[0,0,-1])}}}));
const STEP=cry(p=>{box(p,-1.35,-.17,-.33,1.35,0,.33,{t:'white'});for(const s of[-1,1])shardUp(p,s*1.42,0,-.3,.95,.075,0,0,5)}),CHUTE=cry(p=>{for(const s of[-1,1]){quad(p,[s*1.3,-.02,-.36],[s*1.3,-.02,.36],[s*1.75,.42,.36],[s*1.75,.42,-.36],{t:'white'},[-s,1,0]);quad(p,[s*1.75,.42,-.36],[s*1.75,.42,.36],[s*1.86,.9,.36],[s*1.86,.9,-.36],{t:'white'},[-s,.3,0])}quad(p,[-1.35,.012,-.36],[1.35,.012,-.36],[1.35,.012,.36],[-1.35,.012,.36],{t:'white'},[0,1,0])});

// ---------- seeing it. Stand where he sits, look where he looks, and go on looking
const faith={seen:false,t:0,hold:0,e:0,w:null};
const isleLocal=()=>{const g=game;if(g.w===ocean&&state.ashore){const q=toW(g.p);return{x:q[0]-ISLES[1].x,z:q[1]-ISLES[1].z,yaw:g.yaw+boat.h}}if(inPit(g.w))return{x:g.p[0],z:g.p[2],yaw:g.yaw};return null};
const along=L=>L.x*PD[0]+L.z*PD[1],across=L=>L.x*PD[1]-L.z*PD[0];
const onPier=L=>{const a=along(L);return a>PIER0-.2&&a<PIER1+1.5&&Math.abs(across(L))<1.45};
// these openings grow and shrink with what holds them open
function openings(){const k=v=>{const e=Math.max(.001,E3_(v));return M4.mul(M4.tr(0,1.0*(1-e),0),M4.sc(e,e,1))};homeDoor.S=k((faith.e-.02)/.9);if(faith.e>=.92)homeDoor.S=null;gateP[0].S=faith.e>=.97?null:k((faith.e-.05)/.9);const s=state.slide;gateP[1].S=s?k(1-s.t/2.4):null}
function believe(dt){
  openings();if(linger.o===homeDoor.to){faith.w=homeDoor.world;faith.hold=1.4;return}
  if(inPit(game.w)&&faith.e<=.02)homeDoor.world=game.w;
  const L=isleLocal(),f=faith;if(f.w!==game.w){if(game.w!==heaven){f.seen=false;f.t=0;if(!(inPit(f.w)&&inPit(game.w)))f.e=0}f.w=game.w}
  if(!L||(inPit(game.w)&&(game.p[1]>8||homeDoor.world!==game.w))){if(game.w!==heaven){f.seen=false;f.e=Math.max(0,f.e-dt)}return}
  const T=[PD[0]*PIER1-L.x,PD[1]*PIER1-L.z],D=Math.hypot(...T),v=[-Math.sin(L.yaw),-Math.cos(L.yaw)],off=Math.acos(clamp((v[0]*T[0]+v[1]*T[1])/D,-1,1)),near=Math.hypot(L.x-PQ[0]+PD[0]*.3,L.z-PQ[1]+PD[1]*.3)<1.75,lev=Math.abs(game.pitch)<.6;
  if(!f.seen){f.t=near&&off<.16&&lev?f.t+dt:Math.max(0,f.t-dt*2);if(f.t>.9){f.seen=true;f.hold=1.4;f.t=0;sfx.heaven(inPit(game.w))}}
  else if(onPier(L))f.hold=1.4;
  else{f.hold=off<.40&&lev?1.1:f.hold-dt;if(f.hold<=0){f.seen=false;sfx.lost()}}
  f.e=clamp(f.e+(f.seen?dt*.55:-dt*1.1),0,1);
  // nothing under you any more
  if(!f.seen&&!state.float&&!state.sink&&f.e<.5&&Math.hypot(L.x,L.z)>12.7&&(inPit(game.w)||nearIsle(game.p)===1))sinkBack(1)}
// the sea lets you down, and brings you back to the sand
function sinkBack(i){if(state.sink||state.hop)return;   // stepping over to the boat is not falling in
  const hellish=inPit(game.w),q=hellish?[game.p[0],game.p[2]]:(()=>{const w=toW(game.p);return[w[0]-ISLES[i].x,w[1]-ISLES[i].z]})(),r=Math.hypot(...q)||1,R=hellish?10.6:ISLES[i].R-.4;state.sink={t:0,i,hell:hellish,a:q,b:[q[0]/r*R,q[1]/r*R],y:game.p[1]};sfx.splash()}
function sinking(dt){const s=state.sink,g=game,H=s.hell?r=>beachH(r):ISLES[s.i].h;s.t+=dt;const t=s.t,u=E3_((t-.55)/1.6),x=s.a[0]+(s.b[0]-s.a[0])*u,z=s.a[1]+(s.b[1]-s.a[1])*u,top=H(Math.hypot(...s.b)),y=t<.55?s.y+(-2.3-s.y)*E3_(t/.55):t<2.15?-2.3+.25*Math.sin(t*3):-2.3+(top+2.3)*E3_((t-2.15)/.85);
  const p=s.hell?[x,z]:fromW(x+ISLES[s.i].x,z+ISLES[s.i].z);g.p=[p[0],y,p[1]];g.v=[0,0,0];g.bob*=.9;g.air=false;if(Math.random()<dt*4)sfx.bubble();if(t>3){state.sink=null;state.isleBack=1}return true}

// ================= HEAVEN, FOR A WHILE =================
const HV={top:hex(0x2c78e0),mid:hex(0x7cc0f4),hor:hex(0xf8d8b8),low:hex(0x9cb8ec),sunCol:[.8,.66,.42],cl:[hex(0xfff4e4),hex(0xf8c8d4),hex(0x98a8e4)]},ST={top:hex(0x07040f),mid:hex(0x1c1030),hor:hex(0x4a1830),low:hex(0x0a0410),sunCol:[.3,.1,.2],cl:[hex(0x6a5a80),hex(0x2c2040),hex(0x0c0818)]};
const heaven=World('heaven',{fog:.004,surface:'wood',trip:0,sky:Object.assign({sun:norm([.12,.42,-1]),clouds:1.15},HV)});
const DS=.62,SL_=235,UP=.576,TREAD=.62*Math.cos(UP),RISE=.62*Math.sin(UP);   // steps climb at 33 degrees
const flightY=z=>z>-3?0:Math.floor((-3-z)/TREAD+1)*RISE,S0=17;
heaven.height=p=>state.slide?null:Math.max(0,flightY(p[2]));
heaven.bound=p=>{p[0]=clamp(p[0],-1.05,1.05);if(p[2]>0)p[2]=Math.min(p[2],.2)};
const cloudP=prop(p=>{blob(p,.75,-.08,.2,.62,.4,.6,{t:'white',c:0xffe8ee,lump:.4,seed:7},7,5);blob(p,-.7,-.1,-.1,.66,.38,.6,{t:'white',c:0xffe8ee,lump:.4,seed:9},7,5);blob(p,0,0,0,1,.55,.8,{t:'white',c:0xffeef0,lump:.42,seed:4},9,6)},[.74,.74,.9],[.34,.28,.16],[.1,1,-.4]);
// The flight is a chain of steps with a pitch and a heading each. Bending changes the angles; the chain always hangs
// from the step under your feet, so what is under you never jumps
const sl=()=>state.slide,bendW=(s,b)=>E3_(b*1.9-.9*clamp((sl().s0+36-s)/36,0,1));
const pitchAt=(s,b,sh)=>{const q=sl().s0-1.5,u=s-q,L=SL_-u;let t=u<0?UP:u<11?UP+(-.72-UP)*E3_(u/11):-.72-.24*Math.sin((u-11)*.105);if(L<24)t+=(-Math.PI/2-t)*E3_((24-L)/17);return UP+(t-UP)*bendW(s,b)+Math.sin(s*2.3+frame.T*17)*.055*sh};
const headAt=(s,b,sh)=>{const u=Math.max(0,s-sl().s0),L=SL_-u,k=E3_(u/16)*E3_((L-20)/22);return(.95*Math.sin(u*.052)+.5*Math.sin(u*.13+.6)-.28)*k*bendW(s,b)+Math.sin(s*1.7+frame.T*13)*.04*sh};
const dirOf=(h,p)=>[-Math.sin(h)*Math.cos(p),Math.sin(p),-Math.cos(h)*Math.cos(p)];
function chain(){ // nodes near the player: {s,p,h,a}
  const S=sl(),out=[],i0=Math.floor(S.s/DS),P=S.p,at=s=>[headAt(s,S.b,S.sh),pitchAt(s,S.b,S.sh)];let[h,a]=at(i0*DS+DS/2),d=dirOf(h,a),f=S.s-i0*DS,q=[0,1,2].map(i=>P[i]-d[i]*f);const start=q;
  for(let i=i0;i<i0+92&&i*DS<S.s0+SL_;i++){[h,a]=at(i*DS+DS/2);d=dirOf(h,a);out.push({s:i*DS,p:q,h,a});q=q.map((v,k)=>v+d[k]*DS);S.end={p:q,h,a,s:(i+1)*DS}}
  q=start;for(let i=i0-1;i>i0-22;i--){[h,a]=at(i*DS+DS/2);d=dirOf(h,a);q=q.map((v,k)=>v-d[k]*DS);out.unshift({s:i*DS,p:q,h,a})}S.nodes=out;return out}
const pitS=hole(heaven),skyH=hole(null);
function climbing(dt){ // once the storm has you
  const S=sl(),g=game;S.t+=dt;const t=S.t,calm=state.calm?.35:1;S.b=E3_((t-1.6)/5.2);S.sh=calm*(t<8?Math.min(1,t/1.2):Math.max(.12,1-(t-8)*.3));state.shake=Math.max(state.shake,.35*S.sh);
  const[h0,a0]=[headAt(S.s,S.b,S.sh*.2),pitchAt(S.s,S.b,0)];
  let mz=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+stick.y;
  if(a0>-.12&&S.b<.95)S.v+=(clamp(mz,-1,1)*Math.cos(g.yaw-h0)*1.5*(1-S.b)-S.v)*Math.min(1,dt*5);else S.v=Math.min(25,S.v+(Math.max(1.2,-Math.sin(a0)*9.8)-S.v*.12)*dt);
  S.s=Math.max(S.s+S.v*dt,S.s0-9);const d=S.fall?[0,-1,0]:dirOf(headAt(S.s,S.b,S.sh),pitchAt(S.s,S.b,S.sh));S.p=S.p.map((v,i)=>v+d[i]*S.v*dt);
  // you are carried round with it; your own look is added on top
  if(S.ph!==undefined){g.yaw+=h0-S.ph;g.pitch=clamp(g.pitch+(a0-S.pa)*(a0<-1?1:.85),-1.5,1.4)}S.ph=h0;S.pa=a0;
  if(S.v>4){const k=Math.min(1,dt*(a0<-1?2.6:.8));g.yaw+=(h0-g.yaw)*k;g.pitch+=(clamp(a0*.94,-1.5,1)-g.pitch)*k}
  frame.roll+=(clamp(-(headAt(S.s+3,S.b,0)-headAt(S.s-3,S.b,0))*1.1,-.5,.5)*(S.v>4?1:0)*calm-frame.roll)*Math.min(1,dt*2.5);
  if(!S.fall){const hh=headAt(S.s,S.b,0),aa=pitchAt(S.s,S.b,0);S.n=[Math.sin(hh)*Math.sin(aa),Math.cos(aa),Math.cos(hh)*Math.sin(aa)]}   // your head stays off the slope, whichever way the slope faces
  g.p=[S.p[0]+S.n[0]*g.eye,S.p[1]+.02+(S.n[1]-1)*g.eye,S.p[2]+S.n[2]*g.eye];g.v=[0,0,0];g.bob*=.9;g.eye+=((S.v>3?1.0:EYE)-g.eye)*Math.min(1,dt*3);g.air=false;
  // thunder, at most about one stroke a second
  S.next-=dt;if(S.next<0&&t<11){S.next=1.1+Math.random()*1.3;S.fl=1;S.lx=(Math.random()-.5)*50;S.ls=Math.random()*99;sfx.thunder()}S.fl=Math.max(0,S.fl-dt*1.9);
  heaven.trip=clamp((t-6.5)/7,0,1)*.96*clamp((S.s0+SL_-S.s-1)/12,0,1);const u=E3_(t/3.2);for(const k in HV)heaven.sky[k]=mixS(HV[k],ST[k],u);
  if(S.v>5&&(S.w=(S.w||0)-dt)<0){S.w=1.6+Math.random()*1.6;sfx.horror()}
  if(S.s0+SL_-S.s>.9)chain();else{S.fall=1;}const E=S.end,left=S.s0+SL_-S.s;
  if(left<54){reframe(pitS,mat(M4.tr(...E.p),M4.rx(-Math.PI/2)),0);pitS.S=skyH.S=M4.sc(2.5,2.5,1);link(pitS,skyH);link(skyH,pitS)}
  if(S.fall&&g.p[1]+g.eye<E.p[1]){const q=M4.pt(pitS.M,g.p);pitReset();g.w=hell;g.yaw+=Math.PI;g.p=q;g.v=[0,-Math.max(9,S.v),0];g.air=true;state.land=1;state.slide=null;state.ashore=false;heaven.trip=0;frame.after=1;for(const k in HV)heaven.sky[k]=HV[k];sfx.whoosh(2)}
  return true}
const mixS=(a,b,t)=>Array.isArray(a[0])?a.map((x,i)=>mixS(x,b[i],t)):a.map((x,i)=>x+(b[i]-x)*t);
const stepM=(n,flat)=>{const p=n.p,d=dirOf(n.h,n.a),c=[0,1,2].map(i=>p[i]+d[i]*DS/2);return mat(M4.tr(...c),M4.ry(n.h),M4.rx(n.a*flat))};
heaven.glass=()=>{const S=sl(),o=[];if(!S){for(let i=-1;i<62;i++)o.push({m:STEP,a:1,M:M4.tr(0,i<0?0:(i+1)*RISE,i<0?-2.6:-3-(i+.5)*TREAD)});for(const z of[-.35,-1,-1.65,-2.2])o.push({m:STEP,a:1,M:M4.tr(0,0,z)});return o}
  const f=E3_((S.b-.15)/.7);for(const n of S.nodes||chain()){o.push({m:STEP,a:1,dark:heaven.trip*.8,M:stepM(n,f)});if(f>.05)o.push({m:CHUTE,a:1,dark:heaven.trip*.8,M:mat(stepM(n,f),M4.sc(1,f,1.03))})}return o};
// what lives along the slide: at metres past the brink
const HORRORS=[[34,'alien',-6,2,3.2],[46,'maw',0,1,3.4],[60,'toy',5,1,5],[70,'eyes',0,0,1],[84,'dead',-6,-1,6],[96,'maw',0,1,3.2],[108,'alien',6,3,4.2],[122,'hands',0,0,1],[134,'eyes',0,0,1.5],[146,'maw',0,1,3.0],[156,'toy',-5,2,6],[168,'alien',0,6,5],[182,'eyes',0,0,1.3],[194,'maw',0,.8,3.0]];
heaven.draw=(d,cam)=>{const S=sl();
  if(!S||S.t<5){const k=S?1-clamp((S.t-2)/3,0,1):1;for(let i=0;i<34;i++){const y=-7+rnd(i,3)*34,side=i%2?1:-1;d(cloudP,mat(M4.tr(side*(7.5+rnd(i,2)*20)+Math.sin(frame.T*.05+i)*1.2,y,6-rnd(i,1)*52),M4.sc((2.5+rnd(i,4)*4)*k,(1.6+rnd(i,5)*2)*k,(2.5+rnd(i,6)*3)*k)))}}
  if(!S)return;
  if(S.fl>.25){let p=[S.lx,40,S.p[2]-34];for(let i=0;i<9;i++){const q=[p[0]+(rnd(i,S.ls|0)-.5)*9,p[1]-7,p[2]+(rnd(i,S.ls|0,2)-.5)*5];d(boltP,span(p,q,.22*S.fl));if(i%3===1)d(boltP,span(q,[q[0]+(rnd(i,S.ls|0,3)-.5)*16,q[1]-6,q[2]],.1*S.fl));p=q}}
  const N=S.nodes||[];for(const[u,k,x,y,z]of HORRORS){const s=S.s0+u,n=N.find(n=>n.s<=s&&n.s+DS>s);if(!n||S.b<.9)continue;const B=mat(M4.tr(...n.p),M4.ry(n.h),M4.rx(n.a)),T=frame.T;
    if(k==='alien')ALIEN.draw(d,mat(B,M4.tr(x,y,0),M4.ry(-Math.atan2(x,8)*.8),M4.sc(z,z,z)),0,.8,0,T,false);
    else if(k==='maw')d(ALIEN.maw,mat(B,M4.tr(0,y,0),M4.rz(T*.7+u),M4.sc(z,z,2.4)));
    else if(k==='toy')d(TOY.head,mat(B,M4.tr(x,y-1,0),M4.ry(-Math.atan2(x,6)),M4.rz(Math.sin(T*1.3)*.4),M4.sc(z*1.6,z*1.6,z*1.6)));
    else if(k==='dead')DEAD.draw(d,mat(B,M4.tr(x,y-2,0),M4.ry(1.0),M4.sc(z,z,z)),{alive:1,yaw:.4*Math.sin(T)});
    else if(k==='eyes')for(let i=0;i<9;i++){const a=i/9*6.283+T*.25,r=(3.2+rnd(i,u)*2.6)*z,e=(.4+rnd(i,u,2)*.7)*z,P=M4.pt(B,[Math.cos(a)*r,Math.sin(a)*r+.8,(rnd(i,u,3)-.5)*7]),nn=norm(sub(cam,P)),X=norm(cross([0,1,.01],nn)),U=cross(nn,X);d(ALIEN.ball,new Float32Array([...X.map(v=>v*e),0,...U.map(v=>v*e),0,...nn.map(v=>v*e),0,...P,1]))}
    else for(let i=0;i<11;i++){const a=i/11*6.283+.3*Math.sin(T+i),r=3.4,P=[Math.cos(a)*r,Math.sin(a)*r+.6,(i%4)*1.3],Q=[Math.cos(a+.3*Math.sin(T*1.7+i))*1.75,Math.sin(a+.3*Math.sin(T*1.7+i))*1.75+.9,(i%4)*1.3+.5];d(tubeP,mat(B,span(P,[(P[0]+Q[0])/2+Math.sin(T*2+i)*.3,(P[1]+Q[1])/2,P[2]],.3)));d(tubeP,mat(B,span([(P[0]+Q[0])/2+Math.sin(T*2+i)*.3,(P[1]+Q[1])/2,P[2]],Q,.19)))}}};
const boltP=prop(p=>{for(let i=0;i<4;i++){const q=(i,y)=>[Math.cos(i/4*6.283),y,Math.sin(i/4*6.283)];quad(p,q(i,0),q(i+1,0),q(i+1,1),q(i,1),{t:'white',c:0xe8f0ff,glow:2.2},[1,0,0])}});
const tubeP=prop(p=>{for(let i=0;i<7;i++){const q=(i,y)=>[Math.cos(i/7*6.283),y,Math.sin(i/7*6.283)],a=(i+.5)/7*6.283;quad(p,q(i,0),q(i+1,0),q(i+1,1.05),q(i,1.05),{t:'tent',uv:[i*.3,0],glow:.8},[Math.cos(a),0,Math.sin(a)])}});

// ================= THE PLACE BELOW, AND ITS REFLECTION =================
const hellSky={top:hex(0x0c0308),mid:hex(0x4c0a12),hor:hex(0xff6a24),low:hex(0x14040a),sun:norm([-.4,.12,.6]),sunCol:[1,.3,.08],clouds:1.1,cl:[hex(0xb03a24),hex(0x4a121a),hex(0x12060c)]};
const hell=World('hell',{fog:.004,surface:'grass',blood:1,rot:[1,0],off:[0,0],isle:[0,0,11],sky:hellSky,tint:[1,.80,.76],sea:null});
// Three sheets of the same island, one behind the other, and a fourth place. See posts.js
const hellB=World('hellB',{fog:.007,surface:'grass',blood:1,rot:[1,0],off:[0,0],isle:[0,0,11],sky:Object.assign({},hellSky,{sun:norm([.4,.12,.6]),top:hex(0x07020f),mid:hex(0x2a0a40),hor:hex(0xe0409c),low:hex(0x10041a),sunCol:[.7,.12,.5],cl:[hex(0x9a3a84),hex(0x3a1250),hex(0x0e0616)]}),tint:[.86,.70,1.06],sea:null});
const hellC=World('hellC',{fog:.010,surface:'grass',blood:3,rot:[1,0],off:[0,0],isle:[0,0,11],sky:Object.assign({},hellSky,{sun:norm([-.1,.5,-.6]),top:hex(0x8a8a78),mid:hex(0xb4b098),hor:hex(0xe8e2c4),low:hex(0x4a4a40),sunCol:[-.9,-.9,-.8],cl:[hex(0x6a6858),hex(0x3c3a34),hex(0x161614)]}),tint:[.86,1.02,.92],sea:null});
const hide=World('hide',{fog:.006,surface:'grass',blood:2,rot:[1,0],off:[0,0],isle:[0,0,11],sky:{top:hex(0x0a1030),mid:hex(0x2c2a6a),hor:hex(0xf0909a),low:hex(0x141a3c),sun:norm([-.5,.06,-.6]),sunCol:[.8,.42,.4],clouds:.9,cl:[hex(0xe8a0b8),hex(0x7a5a98),hex(0x2a2450)]},tint:[.82,.82,1.05],sea:null});
const SHEETS=[hell,hellB,hellC],PITS=[...SHEETS,hide],isHell=w=>SHEETS.includes(w),inPit=w=>PITS.includes(w);
for(const w of PITS)w.sea=ocean.sea;
skyH.world=hell;reframe(skyH,mat(M4.tr(.6,48,-1.2),M4.rx(Math.PI/2)),0);skyH.S=M4.sc(2.5,2.5,1);
pitS.on=()=>!!state.slide&&state.slide.s0+SL_-state.slide.s<53;skyH.on=()=>false;
const isleA=beachMesh(false),isleB=beachMesh(true);
// stair home, at the end of a black pier
const HOMEZ=40,homeY=a=>a<HOMEZ?.42:.42+Math.min(12,Math.floor((a-HOMEZ)/.42)+1)*.215;
const homeStair=prop(p=>{const k={t:{all:'beam',Y:'floor'},rot:1,seg:.5,noOcc:1};for(let i=0;i<12;i++)box(p,-.95,-.4,HOMEZ+i*.42,.95,.42+(i+1)*.215,HOMEZ+(i+1)*.42,k);box(p,-.95,-.4,HOMEZ+5.04,.95,3.0,PIER1+.35,k);const f={t:'trim',c:0xffd070,seg:.4,noOcc:1},z=PIER1;box(p,-.64,3,z-.05,-.5,5.24,z+.2,f);box(p,.5,3,z-.05,.64,5.24,z+.2,f);box(p,-.7,5.1,z-.07,.7,5.3,z+.22,f);
  for(const s of[-1,1])for(const u of[0,.33,.66,1])box(p,s*.95-.05,.4+2.58*u,HOMEZ+5*u,s*.95+.05,1.4+2.58*u,HOMEZ+.1+5*u,f)},[.7,.5,.5],[.6,.42,.3],[-.2,.8,-.5]);
function pierH(L){const a=along(L),c=Math.abs(across(L));return faith.e>.25&&a>PIER0&&a<PIER1+1&&c<1.3?1:0}
hell.height=p=>{const r=Math.hypot(p[0],p[2]);let h=beachH(r);if(pierH({x:p[0],z:p[2]}))h=Math.max(h,homeY(along({x:p[0],z:p[2]})));if(faith.seen||state.float)h=Math.max(h,SEAY-.02);return h};
hell.bound=p=>{leanOn(p);const q=[p[0],p[2]],r=Math.hypot(...q)||1;if(!faith.seen&&!state.float&&!state.sink&&!game.air&&r>12.4){if(r>13.1)return;q[0]*=12.4/r;q[1]*=12.4/r}if(r>60){q[0]*=60/r;q[1]*=60/r}
  const L={x:q[0],z:q[1]};if(pierH(L)&&along(L)>HOMEZ){const c=across(L),k=clamp(c,-.7,.7)-c;q[0]+=PD[1]*k;q[1]-=PD[0]*k}if(game.w!==hide)pushBeach(q);else{const dx=q[0]-DEN[0]*1.08,dz=q[1]-DEN[1]*1.08,l=Math.hypot(dx,dz);if(l<1.0&&l>1e-4){q[0]+=dx/l*(1-l);q[1]+=dz/l*(1-l)}}p[0]=q[0];p[2]=q[1]};
for(const w of PITS){w.height=hell.height;w.bound=hell.bound}
const homeDoor=wayIn(hell,[0,3,0],0);
reframe(homeDoor,mat(M4.tr(PD[0]*PIER1,3,PD[1]*PIER1),M4.ry(PDA+Math.PI)),PDA+Math.PI);link(homeDoor,homeDoor.to);link(homeDoor.to,homeDoor);homeDoor.on=()=>faith.e>.02;
const gateP=portalPair(ocean,[0,.42,0],0,heaven,[0,0,0],Math.PI,[[-1.1,0,1.1,3.42]],[-1.1,0,1.1,3.42]);gateP[0].on=()=>faith.e>.05&&state.gate>.002;gateP[1].on=()=>!state.slide||state.slide.t<2.5;

// --- drawing them
const ember=prop(p=>box(p,-.018,-.018,-.018,.018,.018,.018,{t:'white',c:0xff9030,glow:1.7,noOcc:1}));
const deadLook=()=>{const p=game.p,x=p[0]-PQ[0],z=p[2]-PQ[1],y=Math.atan2(x,z)-PDA,a=clamp(Math.atan2(Math.sin(y),Math.cos(y)),-1.45,1.45),k=state.yes;return{alive:1,yaw:a,pitch:clamp((p[1]+EYE-1.6)/Math.max(1,Math.hypot(x,z)),-.5,.6)+(k<1.6?Math.sin(k*9)*.3*(1-k/1.6)-.1:0)}};
ocean.beach=d0=>{const M=ocean.isl2M,d=(m,x)=>d0(m,M4.mul(M,x||I4));d(isleA);DEAD.draw(d,PQM(),{pitch:.02});if(typeof isleItems!=='undefined')isleItems(d)};
for(const w of PITS){w.light=()=>ZERO4;w.glass=()=>faith.e>.02&&inPit(faith.w)&&homeDoor.world===w?[{m:PIER,a:E3_(faith.e),dark:1,M:M4.ry(PDA)}]:[]}
ocean.glass=()=>{const e=faith.w===ocean||game.w===heaven?faith.e:0;if(e<=.02)return[];const A=M4.mul(ocean.isl2M,M4.ry(PDA)),a=E3_(e),k=E3_(state.gate),G=mat(A,M4.tr(0,.42,PIER1),M4.ry(Math.PI));return[{m:PIER,a,M:A},{m:GATE,a,M:G},...[-1,1].map((s,i)=>({m:GLEAF[i],a,M:mat(G,M4.tr(s*1.1,0,0),M4.ry(-s*k*1.75))}))]};
ocean.pier=p=>{const q=toW(p),L={x:q[0]-ISLES[1].x,z:q[1]-ISLES[1].z};return pierH(L)?.42:-9};
ocean.pre2=()=>{const q=fromW(ISLES[1].x+PD[0]*PIER1,ISLES[1].z+PD[1]*PIER1),y=PDA+Math.PI-boat.h;reframe(gateP[0],mat(M4.tr(q[0],.42,q[1]),M4.ry(y)),y);link(gateP[0],gateP[1]);link(gateP[1],gateP[0])};
// each step, whatever world you are in
function beyond(dt){believe(dt);postsTick(dt);const s=state,g=game;s.yes+=dt;
  for(const k of['gate'])s[k]+=clamp(s[k+'T']-s[k],-dt*.6,dt*.6);
  if(!s.slide)frame.roll*=Math.exp(-dt*4);
  if(g.w===heaven&&!s.slide&&g.p[2]<-3-S0*Math.cos(UP)){const y=(-3-g.p[2])*Math.tan(UP);s.slide={t:0,s:S0,s0:S0,b:0,sh:0,v:1,p:[0,y,g.p[2]],next:.05,fl:0,lx:0,ls:1};g.eye+=g.p[1]-y;sfx.storm()}
  if(g.w===ocean&&faith.w===heaven){faith.w=ocean;faith.seen=true;faith.hold=1.4;faith.e=1}}
frame.roll=0;
