'use strict';
// ================= THE ISLAND + ROWING =================
// The boat is always the origin of the ocean world: rowing moves the sea, the sky and the island round it.
const ISL={x:-24,z:46,R:13.2,walk:14.5,mist:10};
const islH=r=>r<10.4?.72:r<13.2?.72-.55*((r-10.4)/2.8):r<16?.17-.35*(r-13.2):-.8-(r-16)*.6;
ocean.rot=[1,0];ocean.isle=[ISL.x,ISL.z,ISL.R];ocean.off=[0,0];
// The grove: one mesh of real trees, used twice. It stands on the island and again in the maze. Inside SWAP metres of its
// middle the mist hides everything that differs between the two, which is where you pass from one to the other.
const SWAP=4.5,MIST=5.5,GROVE=[];
(()=>{
  for(let i=0;i<2600&&GROVE.length<110;i++){const a=rnd(i,91)*6.28318,r=Math.sqrt(rnd(i,92))*10.3,x=Math.sin(a)*r,z=Math.cos(a)*r,R=.24+rnd(i,93)*.26+(r<7?.08:0);if(GROVE.every(t=>Math.hypot(t[0]-x,t[1]-z)>1.18+t[2]+R*.4))GROVE.push([x,z,R,i])}
  const g=World('grove'),sun=norm([.34,.2,1]);
  for(const[x,z,R,s]of GROVE){
    const H=7.4+rnd(s,1)*2.6-Math.hypot(x,z)*.14,lx=(rnd(s,2)-.5)*1.1,lz=(rnd(s,3)-.5)*1.1,c=[0xffd8e0,0xe8d0ff,0xffe8d0][s%3],C=y=>[x+lx*(y/H)**2+Math.sin(y*.9+s)*.07,z+lz*(y/H)**2+Math.cos(y*.8+s)*.07];
    const ys=[[-.1,1.75],[.35,1.22],[1.6,1],[4,.82],[H,.45]],N=7;
    for(let j=0;j<4;j++)for(let i=0;i<N;i++){const q=(t,[y,k])=>{const[cx,cz]=C(Math.max(y,0)),n=k*R*(1+.3*(rnd(t%N,s,4)-.5)*(y<1?1.6:1)),a=t/N*6.283;return[cx+Math.cos(a)*n,y,cz+Math.sin(a)*n]},a=(i+.5)/N*6.283;quad(g,q(i,ys[j]),q(i+1,ys[j]),q(i+1,ys[j+1]),q(i,ys[j+1]),{t:'bark',c,uv:[i*.3,ys[j][0]*.5]},[Math.cos(a),0,Math.sin(a)])}
    for(let b=0;b<4;b++){const y=2.7+b*1.05+rnd(s,b,5)*.8,a=rnd(s,b,6)*6.283,l=1+rnd(s,b,7)*.9,[cx,cz]=C(y),E=[cx+Math.cos(a)*l,y+.7,cz+Math.sin(a)*l];
      quad(g,[cx,y-.09,cz],[cx,y+.09,cz],[E[0],E[1]+.03,E[2]],[E[0],E[1]-.03,E[2]],{t:'bark',c},[Math.sin(a),0,-Math.cos(a)]);quad(g,[cx-Math.sin(a)*.09,y,cz+Math.cos(a)*.09],[cx+Math.sin(a)*.09,y,cz-Math.cos(a)*.09],E,[E[0],E[1],E[2]+.02],{t:'bark',c},[0,1,0])}
    // foliage: overlapping cards of leaves, lit as if they sat on one round crown
    const rim=Math.hypot(x,z)>7,m=rim?26:15,[tx,tz]=C(H),R2=1.75+rnd(s,8)*.5;
    for(let k=0;k<m;k++){const u=rnd(s,k,9)*2-1,a=k*2.4+s,q=Math.sqrt(1-u*u),n=[q*Math.cos(a),u,q*Math.sin(a)],low=rim&&k<9,y=low?2.9+rnd(s,k,10)*2:H-.7,p=[tx+n[0]*R2*(low?.75:1),y+n[1]*1.35,tz+n[2]*R2*(low?.75:1)];
      const w=.95+rnd(s,k,11)*.5,t=norm(cross([.2,1,.1],n)),b=cross(n,t),e=rnd(s,k,12)*6.28,ca=Math.cos(e)*w,sa=Math.sin(e)*w,X=[0,1,2].map(i=>t[i]*ca+b[i]*sa),Y=[0,1,2].map(i=>b[i]*ca-t[i]*sa);
      const v=(i,j)=>[0,1,2].map(o=>p[o]+X[o]*i+Y[o]*j);g.grids.push({q:[v(-1,-1),v(1,-1),v(1,1),v(-1,1)],uv:[[0,0],[1,0],[1,1],[0,1]],n:norm([n[0],n[1]+.35,n[2]]),fn:norm([n[0],n[1]*.8+.15,n[2]]),k:{t:'leaves',c:[0xffffff,0xe4ffc0,0xfff0b8,0xc8fff0][(s+k)%4]}})}
  }
  // undergrowth and a floor that turns from sand to moss as you go in
  const card=(x,y,z,W,Ht,a,t,c)=>{const dx=Math.cos(a)*W/2,dz=Math.sin(a)*W/2;g.grids.push({q:[[x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+Ht,z+dz],[x-dx,y+Ht,z-dz]],uv:[[0,0],[1,0],[1,1],[0,1]],n:[0,1,0],fn:[0,1,0],k:{t,c}})};
  for(let i=0;i<150;i++){const a=rnd(i,71)*6.283,r=Math.sqrt(rnd(i,72))*10.4,x=Math.sin(a)*r,z=Math.cos(a)*r,w=.8+rnd(i,73)*.8;card(x,-.04,z,w,w*.8,rnd(i,74)*3,'fern',0xffffff);card(x,-.04,z,w,w*.8,rnd(i,74)*3+1.57,'fern',0xffffff)}
  const P=(r,a)=>[Math.sin(a)*r,0,Math.cos(a)*r],N=40,rs=[0,2.5,5,7.5,9.5,10.4];for(let j=0;j<rs.length-1;j++)for(let i=0;i<N;i++){const a=i/N*6.28318,b=(i+1)/N*6.28318,p=[P(rs[j],a),P(rs[j+1],a),P(rs[j+1],b),P(rs[j],b)];g.grids.push({q:p,uv:p.map(v=>[v[0]*.5,v[2]*.5]),n:[0,1,0],fn:[0,1,0],k:{t:'moss'}})}
  ocean.grove=bake(g,{amb:n=>n[1]>.2?[.78,.76,.84]:[.6,.54,.74],ao:0,sun:{d:sun,c:[.9,.62,.36]}});
  const w=World('isle'),Q=(r,a)=>[Math.sin(a)*r,islH(r)+(r>10.5&&r<14?(rnd(Math.round(a*20)%126,r*3|0,4)-.5)*.07:0),Math.cos(a)*r],r2=[10.4,11.2,12.2,13.2,14.4,16,19];
  for(let j=0;j<r2.length-1;j++)for(let i=0;i<N;i++){const a=i/N*6.28318,b=(i+1)/N*6.28318,p=[Q(r2[j],a),Q(r2[j+1],a),Q(r2[j+1],b),Q(r2[j],b)];w.grids.push({q:p,uv:p.map(v=>[v[0]*.5,v[2]*.5]),n:[0,1,0],k:{t:'sand',c:0xfff0c8}})}
  for(let i=0;i<70;i++){const a=rnd(i,81)*6.283,r=10.1+rnd(i,82)*1.1,W=.6+rnd(i,83)*.6,x=Math.sin(a)*r,z=Math.cos(a)*r;for(let c=0;c<2;c++){const e=rnd(i,84)*3+c*1.57,dx=Math.cos(e)*W/2,dz=Math.sin(e)*W/2,y=islH(r)-.05;w.grids.push({q:[[x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+W*.8,z+dz],[x-dx,y+W*.8,z-dz]],uv:[[0,0],[1,0],[1,1],[0,1]],n:[0,1,0],k:{t:'fern',c:0xe8ffb0}})}}
  for(const[a,r,s]of[[.4,12.2,.5],[1.9,12.8,.8],[3.6,12,.45],[5.0,12.9,.6],[2.6,12.6,.35]])blob(w,Math.sin(a)*r,.25,Math.cos(a)*r,s,s*.8,s,{t:'stone',lump:.5,seed:a*9|0},7,5);
  ocean.islMesh=bake(w,{amb:n=>n[1]>.2?[.8,.64,.82]:[.62,.46,.68],ao:0,sun:{d:sun,c:[1.05,.72,.4]}});
})();
function pushTrees(q,skip){for(const[x,z,R]of GROVE){if(skip&&skip([x,z]))continue;const dx=q[0]-x,dz=q[1]-z,m=R*1.06+.22,d=dx*dx+dz*dz;if(d<m*m&&d>1e-6){const l=Math.sqrt(d);q[0]=x+dx/l*m;q[1]=z+dz/l*m}}}

// boat pose -> matrices, refreshed before the ocean is drawn or walked on
const SUN0=norm([.34,.2,1]);
const toIsl=p=>{const c=Math.cos(boat.h),s=Math.sin(boat.h);return[c*p[0]+s*p[2]+boat.x-ISL.x,-s*p[0]+c*p[2]+boat.z-ISL.z]};   // boat frame -> island frame
const fromIsl=(x,z)=>{const c=Math.cos(boat.h),s=Math.sin(boat.h),X=x+ISL.x-boat.x,Z=z+ISL.z-boat.z;return[c*X-s*Z,s*X+c*Z]};
ocean.rock=()=>{const k=state.calm?0:boat.k,t=T0();return mat(M4.tr(0,Math.sin(t*.9)*.03*k,0),M4.rz(Math.sin(t*.7)*.022*k),M4.rx(Math.sin(t*.53+1)*.016*k))};
const SL=new Float32Array(12);
ocean.light=()=>{const s=ocean.sky.sun,l=Math.hypot(s[0],s[2]);[[1,0],[-1,0],[0,1],[0,-1]].forEach((a,i)=>{const k=Math.max(0,(a[0]*s[0]+a[1]*s[2])/l)**2;SL.set([1.05*k,.75*k,.42*k],i*3)});return SL};
ocean.pre=(cam=typeof game!=='undefined'?game.p:[0,0,0])=>{
  const c=Math.cos(boat.h),s=Math.sin(boat.h),[ix,iz]=fromIsl(0,0);
  ocean.rot=[c,s];ocean.isle=[ix,iz,ISL.R];{const q=fromW(ISLES[1].x,ISLES[1].z);ocean.isle2=[q[0],q[1],ISLES[1].R];ocean.isl2M=M4.mul(ocean.rock(),M4.mul(M4.tr(q[0],0,q[1]),M4.ry(-boat.h)));if(ocean.pre2)ocean.pre2()}ocean.sky.yaw=boat.h;ocean.sky.sun=[c*SUN0[0]-s*SUN0[2],SUN0[1],s*SUN0[0]+c*SUN0[2]];
  ocean.islM=M4.mul(ocean.rock(),M4.mul(M4.tr(ix,0,iz),M4.ry(-boat.h)));
  const r=Math.hypot(cam[0]-ix,cam[2]-iz),k=clamp((11-r)/5,0,1),e=k*k*(3-2*k);   // from outside a dark wood, from inside a pale one
  ocean.vol={x:ix,z:iz,R:ISL.mist,top:5.6+e*60,E:MIST,fy:1+1.4*e,dark:.92*(1-e)}};
ocean.drawIsland=d=>{if(ocean.beach)ocean.beach(d);d(ocean.islMesh,ocean.islM);d(ocean.grove,M4.mul(ocean.islM,M4.tr(0,.72,0)))};

// the sea holds two islands. Both are fixed in the world; the boat is what moves
const ISLES=[{x:ISL.x,z:ISL.z,R:ISL.R,walk:ISL.walk,h:r=>islH(r)},{x:28,z:45,R:11,walk:12.4,h:r=>beachH(r)}],MID=[2,45];
const beachH=r=>r<8?1-.35*(r/8)**2:r<11?.65-.48*((r-8)/3):.17-.33*(r-11);
const toW=p=>{const q=toIsl(p);return[q[0]+ISL.x,q[1]+ISL.z]},fromW=(x,z)=>fromIsl(x-ISL.x,z-ISL.z),SEAY=.17;
const rOf=(i,p)=>{const q=toW(p);return Math.hypot(q[0]-ISLES[i].x,q[1]-ISLES[i].z)},nearIsle=p=>rOf(0,p)-ISLES[0].walk<rOf(1,p)-ISLES[1].walk?0:1;
const landH=p=>Math.max(...ISLES.map((I,i)=>I.h(rOf(i,p)))),afloat=()=>state.float||(typeof faith!=='undefined'&&faith.seen);
const inHull=(p,e)=>p[2]>-3.2-e&&p[2]<3.6+e&&Math.abs(p[0])<ocean.half(clamp(p[2],-3.2,3.59))+e;
const hullClamp=p=>{const z=clamp(p[2],-2.45,2.5),m=Math.max(ocean.half(z)*.86-.2,.05);return[clamp(p[0],-m,m),0,z]};
const islR=p=>Math.hypot(...toIsl(p));
const hop=b=>{state.hop={a:[...game.p],b,t:0};state.seat=false;boat.v=boat.w=0};
ocean.height=p=>{if(!state.ashore)return null;const h=landH(p),b=ocean.pier?ocean.pier(p):-9;return Math.max(h,b,afloat()?SEAY-.02:-9)};
ocean.bound=p=>{
  const v=game.v,l=Math.hypot(v[0],v[2]),d=l>.6?[v[0]/l,v[2]/l]:null;
  if(!state.ashore){
    if(p[1]<=-.12)return;const q=hullClamp(p),out=Math.hypot(p[0]-q[0],p[2]-q[2])>.002;
    if(out&&d&&!(state.rest>0))for(let s=.5;s<2.9;s+=.15){const t=[p[0]+d[0]*s,0,p[2]+d[1]*s];const h=landH(t);if(!inHull(t,.15)&&(h>-.27||state.float)){t[1]=state.float?Math.max(h,SEAY-.02):h;hop(t);sfx.wood();break}}
    p[0]=q[0];p[2]=q[2]}
  else{
    if(d&&!(state.rest>0))for(let s=.2;s<1.7;s+=.15){const t=[p[0]+d[0]*s,0,p[2]+d[1]*s];if(inHull(t,-.12)){hop(hullClamp(t));sfx.wood();return}}
    let[x,z]=toW(p);const i=nearIsle(p),I=ISLES[i];let X=x-I.x,Z=z-I.z,r=Math.hypot(X,Z)||1;
    if(afloat()||state.sink){const D=Math.hypot(x-MID[0],z-MID[1]);if(D>115){x=MID[0]+(x-MID[0])*115/D;z=MID[1]+(z-MID[1])*115/D;X=x-I.x;Z=z-I.z}}
    else if(r>I.walk){ // the edge of the sand; further out than that and the sea takes you back
      if(r>I.walk+.7){sinkBack(i);return}X*=I.walk/r;Z*=I.walk/r}
    const q=[X,Z];if(i===0)pushTrees(q);else{pushBeach(q);pierClamp(q)}
    const b=fromW(q[0]+I.x,q[1]+I.z);p[0]=b[0];p[2]=b[1]}};

function row(dt,mx,mz){
  const on=state.seat&&oars.where==='boat',use=on&&Math.hypot(mx,mz)>.1;if(!on)mx=mz=0;
  boat.k+=((state.ashore?0:1)-boat.k)*Math.min(1,dt*2.5);
  for(let i=0;i<2;i++){const t=clamp(mz+(i?-1:1)*mx,-1,1);boat.e[i]+=(t-boat.e[i])*Math.min(1,dt*6)}
  if(use){const o=boat.ph;boat.ph=(boat.ph+dt/1.45)%1;if(boat.ph<o)sfx.oar();const f=.45+1.5*Math.max(0,Math.sin(boat.ph*6.28318));boat.v+=mz*f*1.75*dt;boat.w-=mx*f*.62*dt}
  boat.v*=Math.exp(-dt*.5);boat.w*=Math.exp(-dt*1.1);
  if(Math.abs(boat.v)+Math.abs(boat.w)>1e-4){
    const o=[boat.x,boat.z,boat.h],pen=()=>Math.min(...[[0,3.6],[.75,2.4],[-.75,2.4],[1.2,0],[-1.2,0],[1.1,-1.8],[-1.1,-1.8],[.8,-3.2],[-.8,-3.2]].map(([x,z])=>Math.min(...ISLES.map((I,i)=>rOf(i,[x,0,z])-I.walk)))),a=pen();
    boat.h+=boat.w*dt;const dx=Math.sin(boat.h)*boat.v*dt,dz=Math.cos(boat.h)*boat.v*dt;boat.x+=dx;boat.z+=dz;const b=pen();
    if(b<0&&b<a){[boat.x,boat.z,boat.h]=o;if(Math.abs(boat.v)>.6){sfx.thud(.25);state.shake=.25}boat.v*=-.1;boat.w*=-.2}
    else{ocean.off[0]+=dx;ocean.off[1]+=dz;
      const X=boat.x-MID[0],Z=boat.z-MID[1],D=Math.hypot(X,Z);if(D>110){boat.x=MID[0]+X*110/D;boat.z=MID[1]+Z*110/D}}}   // the island never gets further away than this
}
ocean.inter.length=0;
ocean.inter.push(
  {b:[-1.5,.45,-1.45,1.5,1.35,-.55],slot:'oars',act(){oars.where='boat';sfx.wood()},on:()=>!state.ashore&&game.p[1]>-.3,draw:d=>ocean.oarsIn(d,I4)},
  {b:[-1.5,.45,-1.45,1.5,1.35,-.55],low:.3,draw:d=>ocean.oarsIn(d,I4),act(){state.seat=true;sfx.wood()},on:()=>oars.where==='boat'&&!state.ashore&&!state.seat&&game.p[1]>-.3});
