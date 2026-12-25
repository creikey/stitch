'use strict';
// ---------- level builder: boxes and grids, light baked into vertices ----------
function World(name,o){return Object.assign({name,grids:[],occ:[],cols:[],inter:[],floor:0,fog:0,rock:null,off:[0,0],light:()=>ZERO4,draw(){}},o)}
const ZERO4=new Float32Array(12);
// grid: origin o, edges U,V. uv = uv0 + s*du + t*dv
function grid(w,o,U,V,uv0,du,dv,k){w.grids.push({o,U,V,uv0,du,dv,k})}
function box(w,x0,y0,z0,x1,y1,z1,k){
  k=Object.assign({t:'white',c:0xffffff,seg:.6},k);const s=.5,F=k.faces||'xXyYzZ',tx=f=>typeof k.t==='string'?k.t:(k.t[f]||k.t.all);
  const dx=x1-x0,dy=y1-y0,dz=z1-z0;
  const g=(f,o,U,V,a,b,la,lb)=>{if(!F.includes(f))return;const q=Object.assign({},k,{t:tx(f)});
    if(k.fit&&(k.fit===true||k.fit.includes(f)))grid(w,o,U,V,[0,0],[1,0],[0,1],q);
    else if(k.rot)grid(w,o,U,V,[b*s,a*s],[0,la*s],[lb*s,0],q);else grid(w,o,U,V,[a*s,b*s],[la*s,0],[0,lb*s],q)};
  g('X',[x1,y0,z1],[0,0,-dz],[0,dy,0],-z1,y0,dz,dy);g('x',[x0,y0,z0],[0,0,dz],[0,dy,0],z0,y0,dz,dy);
  g('Z',[x0,y0,z1],[dx,0,0],[0,dy,0],x0,y0,dx,dy);g('z',[x1,y0,z0],[-dx,0,0],[0,dy,0],-x1,y0,dx,dy);
  g('Y',[x0,y1,z1],[dx,0,0],[0,0,-dz],x0,-z1,dx,dz);g('y',[x0,y0,z0],[dx,0,0],[0,0,dz],x0,z0,dx,dz);
  if(!k.noOcc)w.occ.push([x0,y0,z0,x1,y1,z1]);
  if(k.col)w.cols.push({b:[x0,y0,z0,x1,y1,z1],skip:k.skip})}
const solid=(w,x0,y0,z0,x1,y1,z1,skip)=>w.cols.push({b:[x0,y0,z0,x1,y1,z1],skip});
// wall in the XY plane with rectangular holes, split into boxes
function wall(w,z0,z1,x0,x1,y0,y1,holes,k){
  const xs=[...new Set([x0,x1,...holes.flatMap(h=>[h[0],h[2]])])].sort((a,b)=>a-b);
  for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],h=holes.find(h=>h[0]<=a+1e-6&&h[2]>=b-1e-6);
    if(!h)box(w,a,y0,z0,b,y1,z1,k);else{if(h[1]>y0)box(w,a,y0,z0,b,h[1],z1,k);if(h[3]<y1)box(w,a,h[3],z0,b,y1,z1,k)}}}
function blob(w,x,y,z,rx,ry,rz,k,nu=8,nv=6){ // faceted ellipsoid
  const P=(i,j)=>{const a=i/nu*6.2832,b=j/nv*Math.PI,r=1+(k.lump||0)*(rnd(i%nu,j,k.seed||1)-.5);return[x+Math.sin(b)*Math.cos(a)*rx*r,y-Math.cos(b)*ry*r,z+Math.sin(b)*Math.sin(a)*rz*r]};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)quad(w,P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j),k,norm(sub(P(i+.5,j+.5),[x,y,z])))}
function quad(w,a,b,c,d,k,n){k=Object.assign({t:'white',c:0xffffff},k);const l=(p,q)=>Math.hypot(...sub(p,q))*.5;const W=Math.max(l(a,b),l(c,d)),H=Math.max(l(b,c),l(a,d)),u=k.uv||[0,0];
  w.grids.push({q:[a,b,c,d],uv:[[u[0],u[1]],[u[0]+W,u[1]],[u[0]+W,u[1]+H],[u[0],u[1]+H]],n,k})}
const RAYS=(()=>{const o=[];for(let i=0;i<18;i++){const u=(i+.5)/18,a=i*2.39996,r=Math.sqrt(u);o.push([r*Math.cos(a),r*Math.sin(a),Math.sqrt(1-u)])}return o})();
function hit(occ,p,d,max){const ix=1/d[0],iy=1/d[1],iz=1/d[2];for(let i=0;i<occ.length;i++){const b=occ[i];let t0=0,t1=max,a,c,t;
  a=(b[0]-p[0])*ix;c=(b[3]-p[0])*ix;if(a>c){t=a;a=c;c=t}if(a>t0)t0=a;if(c<t1)t1=c;if(t1<=t0+1e-4)continue;
  a=(b[1]-p[1])*iy;c=(b[4]-p[1])*iy;if(a>c){t=a;a=c;c=t}if(a>t0)t0=a;if(c<t1)t1=c;if(t1<=t0+1e-4)continue;
  a=(b[2]-p[2])*iz;c=(b[5]-p[2])*iz;if(a>c){t=a;a=c;c=t}if(a>t0)t0=a;if(c<t1)t1=c;if(t1<=t0+1e-4)continue;return true}return false}
// take what fn builds out of the room's own mesh, so it can move and be outlined
const cut=(w,name,fn)=>{const n=w.grids.length;fn();(w.parts=w.parts||{})[name]=w.grids.splice(n)};
function bake(w,B){w.B=B; // B:{amb(n),ao,sun:{d,c},pts:[],slots:[]}
  const v=[],ix=[];
  const light=(p,n,k)=>{
    const o=[0,0,0],vis=[0,0,0,0];if(k.glow){return[[k.glow,k.glow,k.glow],vis]}
    const q=[p[0]+n[0]*.015,p[1]+n[1]*.015,p[2]+n[2]*.015];
    const t=Math.abs(n[1])>.9?[1,0,0]:[0,1,0],a=norm(cross(t,n)),b=cross(n,a);let open=0;
    if(B.ao)for(const r of RAYS){const d=[0,1,2].map(i=>a[i]*r[0]+b[i]*r[1]+n[i]*r[2]+1e-6);if(!hit(w.occ,q,d,B.ao))open++}
    const ao=B.ao?open/RAYS.length:1,am=B.amb(n);for(let i=0;i<3;i++)o[i]=am[i]*(ao*.88+.12);
    if(B.sun){const nl=dot(n,B.sun.d);if(nl>0&&!hit(w.occ,q,B.sun.d,200))for(let i=0;i<3;i++)o[i]+=B.sun.c[i]*nl}
    const pt=l=>{const d=sub(l.p,q),D=Math.hypot(...d);if(D>l.r)return 0;const e=d.map(x=>x/D+1e-6),nl=dot(n,e);if(nl<=-.2)return 0;if(hit(w.occ,q,e,D-(l.skin||.12)))return 0;return(1-D/l.r)**2*(.3+.7*Math.max(nl,0))};
    for(const l of B.pts||[]){const s=pt(l);for(let i=0;i<3;i++)o[i]+=l.c[i]*s}
    (B.slots||[]).forEach((l,i)=>{if(l.p)vis[i]=pt(l);else{const nl=dot(n,l.d);if(nl>0&&l.ok(q)&&!hit(w.occ,q,l.d,200))vis[i]=nl}});
    return[o,vis]};
  for(const g of w.grids){const k=g.k,c=hex(k.c??0xffffff),lay=L[k.t],base=v.length/STRIDE;
    if(g.q){let n=norm(cross(sub(g.q[1],g.q[0]),sub(g.q[2],g.q[0])));if(!isFinite(n[0])||Math.hypot(...n)<.5)n=norm(cross(sub(g.q[2],g.q[0]),sub(g.q[3],g.q[0])));if(g.n&&dot(n,g.n)<0)n=n.map(x=>-x);if(g.fn)n=g.fn;
      const m=[0,1,2].map(i=>g.q.reduce((s,p)=>s+p[i],0)/4);
      g.q.forEach((p,i)=>{const[o,vis]=light(p.map((x,j)=>x+(m[j]-x)*.06),n,k);v.push(...p,...g.uv[i],lay,...c,...o,...vis,k.sway?k.sway*i>1:0)});ix.push(base,base+1,base+2,base,base+2,base+3);continue}
    const lu=Math.hypot(...g.U),lv=Math.hypot(...g.V),nu=Math.max(1,Math.ceil(lu/k.seg-.01)),nv=Math.max(1,Math.ceil(lv/k.seg-.01)),n=norm(cross(g.U,g.V));
    const e=Math.min(.02,lu*.2),f=Math.min(.02,lv*.2);
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const s=i/nu,t=j/nv,S1=clamp(s,e/lu,1-e/lu),T1=clamp(t,f/lv,1-f/lv);
      const p=[0,1,2].map(a=>g.o[a]+g.U[a]*s+g.V[a]*t),q=[0,1,2].map(a=>g.o[a]+g.U[a]*S1+g.V[a]*T1),[o,vis]=light(q,n,k);
      v.push(...p,g.uv0[0]+g.du[0]*s+g.dv[0]*t,g.uv0[1]+g.du[1]*s+g.dv[1]*t,lay,...c,...o,...vis,0);
      if(i<nu&&j<nv){const a=base+j*(nu+1)+i;ix.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}}}
  w.grids=[];return makeMesh(v,ix)}
// small moving things get simple directional shading
const prop=(f,amb=[.62,.56,.66],sun=[.7,.6,.42],d=[.3,.7,.6])=>{const w=World('prop');f(w);const n=norm(d);return bake(w,{amb:()=>amb,sun:{d:n,c:sun}})};
const mat=(...m)=>m.reduce(M4.mul);
// stretch a unit tube between two points
const span=(P,Q,r=1)=>{const d=sub(Q.slice(0,3),P.slice(0,3)),l=Math.hypot(...d)||1e-4,y=d.map(v=>v/l),x=norm(cross(Math.abs(y[1])>.95?[0,0,1]:[0,1,0],y)),z=cross(x,y);return new Float32Array([...x.map(v=>v*r),0,...d,0,...z.map(v=>v*r),0,P[0],P[1],P[2],1])};

// ---------- shared state the world reads ----------
const oars={where:'wall',w:null,p:[0,0,0],yaw:0};   // wall | held | floor | boat
const boat={x:0,z:0,h:0,v:0,w:0,ph:0,e:[0,0],k:1};
const state={och:0,ochT:0,ashore:false,seat:false,hop:null,hatch:0,hatchT:0,shake:0,bh:0,bhT:0,hand:0,night:0,nightT:0,burn:0,coffee:0,push:[0,0],door:0,doorT:0,lamp:1,lampT:1,fire:1,fireT:1,calm:matchMedia('(prefers-reduced-motion:reduce)').matches};
const T0=()=>frame.T;
// they come up out of the chest by themselves when it opens, far too long to have been in there
const OCH=[1.42,3.42],oarsUp=d=>{const e=state.och*state.och*(3-2*state.och),b=state.calm?0:Math.sin(T0()*1.6)*.03;for(const q of[1,-1])d(ocean.oar,mat(M4.tr(OCH[0]+q*.16,-1.75+e*(2.36+b),OCH[1]-.02),M4.rz(1.5708-q*.20),M4.rx(1.5708)))},
  ochDraw=d=>chestDraw(d,mat(M4.tr(OCH[0],0,OCH[1]),M4.sc(1.3,1.5,1.3)),state.och*state.och*(3-2*state.och));
const leafM=()=>mat(M4.tr(-.5,0,4.065),M4.ry(state.door*1.75));

// ================= OCEAN + ROWBOAT =================
const ocean=World('ocean',{floor:-2.6,fog:.0018,sky:{top:hex(0x3a1c9c),mid:hex(0xf2407e),hor:hex(0xffb648),low:hex(0x1c50a8),sun:norm([.34,.2,1]),sunCol:[1,.86,.5],clouds:1,cl:[hex(0xffe2a0),hex(0xff8c8c),hex(0xb83c9c)]}});
(()=>{
  const w=ocean,hw=z=>z>0?1.2*Math.pow(Math.max(1-Math.pow(z/3.6,2.4),0),.8):1.2*(1-.35*z*z/10.24);
  const gy=z=>.6+(z>0?.42*(z/3.6)**2:.16*(z/3.2)**2);w.half=hw;
  const zs=[];for(let i=0;i<=22;i++)zs.push(-3.2+6.78*i/22);
  const H={x0:-.5,x1:.5,z0:-.9,z1:1.3};
  // sections: outer keel, outer chine, gunwale, inner
  for(let i=0;i<22;i++){const a=zs[i],b=zs[i+1],A=hw(a),B=hw(b);
    for(const s of[-1,1]){const n=[s,.2,0],m=[-s,.2,0];
      const yA=gy(a),yB=gy(b),q=(f,ya,g,yb,k,nn)=>quad(w,[s*A*f,ya(yA),a],[s*B*f,ya(yB),b],[s*B*g,yb(yB),b],[s*A*g,yb(yA),a],k,nn);
      const keel=()=>a>1.6?-.05:-.4,mix=t=>Y=>-.02+(Y+.02)*t;
      q(.7,keel,.84,mix(.1),{t:'boat',c:0x3c2c8c},n);q(.84,mix(.1),.95,mix(.62),{t:'boat',c:0xff4a48},n);q(.95,mix(.62),1.0,Y=>Y,{t:'trim',c:0xffffff},n);
      quad(w,[s*A*1.05,yA,a],[s*B*1.05,yB,b],[s*B*.9,yB,b],[s*A*.9,yA,a],{t:'beam',c:0xffd8b0},[0,1,0]);
      quad(w,[s*A*1.05,yA-.07,a],[s*B*1.05,yB-.07,b],[s*B*1.05,yB,b],[s*A*1.05,yA,a],{t:'beam',c:0xffd8b0},n);
      quad(w,[s*A*.9,yA-.07,a],[s*B*.9,yB-.07,b],[s*B*.9,yB,b],[s*A*.9,yA,a],{t:'beam',c:0xffd8b0},m);
      q(.8,()=>0,.86,mix(.5),{t:'boat',c:0xffe0c0,uv:[a*.5,0]},m);q(.86,mix(.5),.92,Y=>Y,{t:'boat',c:0xfff0d8,uv:[a*.5,.25]},m)}}
  for(let i=1;i<22;i+=3){const z=zs[i]+.1,A=hw(z);if(A<.3)continue;for(const s of[-1,1])quad(w,[s*A*.78,0,z],[s*A*.78,0,z+.09],[s*A*.9,gy(z)-.04,z+.09],[s*A*.9,gy(z)-.04,z],{t:'beam'},[-s,.3,0])}
  // transom
  {const z=-3.2,A=hw(z),Y=gy(z);quad(w,[-A*.7,-.4,z],[A*.7,-.4,z],[A,Y,z],[-A,Y,z],{t:'boat',c:0xff4a48},[0,0,-1]);quad(w,[-A*.8,0,z+.07],[A*.8,0,z+.07],[A*.95,Y,z+.07],[-A*.95,Y,z+.07],{t:'boat',c:0xffe8c8},[0,0,1]);box(w,-A*1.03,Y-.05,z-.03,A*1.03,Y+.03,z+.1,{t:'beam',c:0xffd8b0,noOcc:1})}
  const hullOnly=w.grids.slice();
  // floor boards round the opening
  const fl=(x0,x1,z0,z1)=>{if(x1-x0>.02)grid(w,[x0,0,z1],[x1-x0,0,0],[0,0,z0-z1],[x0*.5,-z1*.5],[(x1-x0)*.5,0],[0,(z1-z0)*.5],{t:'boat',seg:.3})};
  for(let i=0;i<34;i++){const a=-3.2+i*.2,b=a+.2,A=Math.min(hw(a),hw(b))*.86,cut=a>H.z0-.01&&b<H.z1+.01;if(cut){fl(-A,H.x0,a,b);fl(H.x1,A,a,b)}else fl(-A,A,a,b)}
  // stem post
  box(w,-.07,-.05,3.42,.07,1.12,3.62,{t:'beam',c:0xffd8b0,seg:.3,noOcc:1});
  // benches
  box(w,-.96,.34,-3.12,.96,.4,-2.72,{t:'beam',c:0xffe0b0,rot:1,seg:.3});box(w,-.3,.42,2.55,.3,.5,2.95,{t:'beam',c:0xffe0b0,seg:.3});
  // coaming
  const cm={t:'trim',c:0xffd070,seg:.3};box(w,-.56,.004,-.9,-.5,.05,1.36,cm);box(w,.5,.004,-.9,.56,.05,1.36,cm);box(w,-.5,.004,1.3,.5,.05,1.357,cm);
  // the shaft that should not fit
  const sw={t:'paper',seg:.3};box(w,-.7,-2.9,-.9,-.5,-.02,3.7,{...sw,faces:'X'});box(w,.5,-2.9,-.9,.7,-.02,3.7,{...sw,faces:'x'});
  box(w,-.7,-2.9,-1.1,.7,-.02,-.9,{...sw,faces:'Z'});box(w,-.5,-.1,1.3,.5,-.02,3.7,{t:'beam',seg:.3,faces:'yz'});
  for(const s of[-1,1])for(let i=0;i<13;i++){const y=-.2*(i+1),z=-.9+.22*i;box(w,s>0?.46:-.5,y,z,s>0?.5:-.46,y+.3,z+.23,{t:'wains',seg:.3,noOcc:1,faces:s>0?'xYz':'XYz'})}
  for(let i=0;i<13;i++){const y=-.2*(i+1),z=-.9+.22*i;box(w,-.5,y-.3,z,.5,y,z+.23,{t:{all:'floor',Y:'floor',z:'trim',Z:'trim'},rot:1,seg:.25,faces:'YZ'});solid(w,-.5,-3,z,.5,y,z+.22);w.cols[w.cols.length-1].stair=1}
  for(let i=0;i<13;i++){const y=-.2*(i+1),z=-.9+.22*i;grid(w,[-.17,y+.006,z+.22],[.34,0,0],[0,0,-.22],[.4,i*.11],[.2,0],[0,.11],{t:'rug',seg:.4});}
  box(w,-.5,-2.9,1.9,.5,-2.6,3.7,{t:'floor',seg:.3,faces:'Y'});solid(w,-.5,-3,1.9,.5,-2.6,3.7);
  box(w,-.5,-.52,2.8,.5,-.1,2.9,{t:'trim',seg:.3,noOcc:1});
  solid(w,-.7,-3,-1.1,-.5,-.02,3.7);solid(w,.5,-3,-1.1,.7,-.02,3.7);solid(w,-.7,-3,-1.1,.7,-.02,-.9);w.cols[w.cols.length-1].stair=1;
  solid(w,-3,-.1,-4,-.5,0,4);solid(w,.5,-.1,-4,3,0,4);solid(w,-.5,-.1,-4,.5,0,-.9);w.cols[w.cols.length-1].stair=1;solid(w,-.5,-.1,1.3,.5,0,4);
  // small lamp on the shaft wall
  box(w,-.5,-1.0,1.55,-.42,-.75,1.68,{t:'white',glow:1.5,c:0xffe09a,noOcc:1});
  // a coil of rope, a bucket
  cut(w,'coil',()=>{for(let i=0;i<10;i++){const a=i/10*6.283,b=(i+1)/10*6.283;for(let j=0;j<3;j++){const r=.2-j*.03,y=.06+j*.055;quad(w,[.12+Math.cos(a)*r,y-.05,2.1+Math.sin(a)*r],[.12+Math.cos(b)*r,y-.05,2.1+Math.sin(b)*r],[.12+Math.cos(b)*r*.8,y,2.1+Math.sin(b)*r*.8],[.12+Math.cos(a)*r*.8,y,2.1+Math.sin(a)*r*.8],{t:'hay',c:0xffe8c0},[Math.cos(a),.6,Math.sin(a)])}}});
  w.mesh=bake(w,{amb:n=>n[1]>.2?[.78,.6,.78]:[.66,.46,.62],ao:9,slots:[[1,0],[-1,0],[0,1],[0,-1]].map(a=>({d:norm([a[0],.28,a[1]]),ok:()=>true})),pts:[{p:[0,-1.2,2.5],c:[1.6,1.0,.5],r:3.6},{p:[-.38,-.88,1.6],c:[1.1,.7,.3],r:2.2,skin:.2}]});
  {const h=World('hull');h.grids=hullOnly;w.hull=bake(h,{amb:n=>[.3,.42,.6],sun:{d:norm([.2,1,.3]),c:[.3,.4,.3]}})}
  // water: rings that get wider toward the horizon
  {const v=[],ix=[],N=72,rs=[0];let r=.7;while(r<620){rs.push(r);r*=1.105;if(r<26)r+=.12}
    rs.forEach((r,j)=>{for(let i=0;i<=N;i++){const a=i/N*6.28319;v.push(Math.cos(a)*r,0,Math.sin(a)*r,0,0,0,1,1,1,1,1,1,0,0,0,0,0);if(j&&i<N){const p=(j-1)*(N+1)+i,q=p+N+1;ix.push(p,p+1,q+1,p,q+1,q)}}});w.sea=makeMesh(v,ix)}
  const oar=prop(p=>{box(p,-.7,-.036,-.036,1.9,.036,.036,{t:'trim',c:0xffa850,rot:1});box(p,-.72,-.04,-.04,-.42,.04,.04,{t:'cloth'});box(p,1.75,-.025,-.12,2.35,.025,.12,{t:'trim',c:0xffffff});box(p,2.0,-.03,-.125,2.2,.03,.125,{t:'white',c:0xff4a48})});
  const lock=prop(p=>{box(p,-.03,-.1,-.06,.03,.05,-.035,{t:'iron',c:0xc0c8ff});box(p,-.03,-.1,.035,.03,.05,.06,{t:'iron',c:0xc0c8ff})});
  w.oar=oar;w.lock=lock;
  w.oarsIn=(d,base)=>{for(const q of[1,-1]){const e=boat.e[q>0?0:1],m=Math.min(1,Math.abs(e)),s=e<0?1-boat.ph:boat.ph,a=s*6.28318,
      sw=-Math.cos(a)*.62*m+(1-m)*.25,lift=(Math.sin(a)>0?-.13:-.24)*Math.sin(a)*m+(1-m)*(.06+(state.calm?0:Math.sin(T0()*.9+q)*.015));
    d(oar,mat(base,M4.tr(q*1.13,.78,-1),M4.ry(q>0?sw:Math.PI-sw),M4.rz(-.17+lift)))}};
  w.draw=(d,_c,_s,_k,_f,hull)=>{d(w.mesh);for(const q of[1,-1])d(lock,M4.tr(q*1.13,.73,-1));if(oars.where==='boat')w.oarsIn(d,I4);hull(1);w.drawIsland(d);hull(0);drawLoose(w,d)};
  w.surface='wood';
})();

// ---------- the attic over the farmhouse: everything anyone has worked out about the forest ----------
function attic(w,X,Z,F){
  const kn=.9,rh=2.5,pl={t:'board',seg:.5},sl=Math.hypot(rh,Z);
  for(const s of[1,-1]){grid(w,[s*X,F,s*Z],[-s*2*X,0,0],[0,kn,0],[0,0],[X,0],[0,kn*.5],pl);
    grid(w,[s*X,F+kn,s*Z],[-s*2*X,0,0],[0,rh,-s*Z],[0,0],[0,X],[sl*.5,0],pl);
    solid(w,-X,F,s>0?2.7:-Z,X,F+4,s>0?Z:-2.7);solid(w,s>0?X:-X-.3,F,-Z,s>0?X+.3:-X,F+4,Z,s>0?undefined:p=>!!linger.o&&Math.abs(p[2])<.34)}
  w.occ.push([-X,F+.1,Z,X,F+4,Z+.2],[-X,F+.1,-Z-.2,X,F+4,-Z],[-X,F+kn+rh+.02,-Z,X,F+4,Z]);
  for(let i=0;i<5;i++){const a=i/5*Z;for(const s of[1,-1]){const y=F+kn+rh*(1-a/Z);w.occ.push([-X,y+.02,Math.min(s*a,s*(a+.8)),X,y+.4,Math.max(s*a,s*(a+.8))])}}
  box(w,-X,F+kn+rh-.22,-.1,X,F+kn+rh,.1,{t:'beam',seg:.5,noOcc:1,rot:1});
  for(const x of[-3.4,-1,1.4,3.8]){box(w,x-.055,F+2.35,-1.7,x+.055,F+2.5,1.7,{t:'beam',seg:.5,noOcc:1});
    for(const s of[1,-1]){const e=.09,P=(q,o)=>[x+q*.07,F+kn+rh*o-e*.85,s*Z*(1-o)-s*e*.53];quad(w,P(-1,0),P(1,0),P(1,1),P(-1,1),{t:'beam'},[0,-.85,-s*.53]);for(const q of[-1,1]){const a=P(q,0),b=P(q,1);quad(w,a,b,[b[0],b[1]+e,b[2]+s*e],[a[0],a[1]+e,a[2]+s*e],{t:'beam'},[q,0,0])}}}
  // west gable is where the forest lets you out. From this side it is only a wall
  const gb=(x0,z0,y0,z1,y1,f)=>box(w,x0,y0,z0,x0+.2,y1,z1,{t:'board',seg:.4,faces:f+'yYzZ'});
  gb(-X-.2,-Z,F,Z,F+kn+rh,'X');gb(X,-Z,F,-.75,F+kn+rh,'x');gb(X,.75,F,Z,F+kn+rh,'x');gb(X,-.75,F,.75,F+1,'x');gb(X,-.75,F+2.15,.75,F+kn+rh,'x');
  for(const[a,b,c,d]of[[-.85,.9,-.75,2.25],[.75,.9,.85,2.25],[-.75,.9,.75,1],[-.75,2.15,.75,2.25],[-.02,1,.02,2.15],[-.75,1.56,.75,1.6]])box(w,X-.05,F+b,a,X+.04,F+d,c,{t:'trim',noOcc:1});
  const fr={t:'trim',c:0xffd070,noOcc:1};box(w,-X,F,-.62,-X+.012,F+2.22,-.5,fr);box(w,-X,F,.5,-X+.012,F+2.22,.62,fr);box(w,-X,F+2.1,-.5,-X+.012,F+2.22,.5,fr);
  // ---- twelve pictures: three on turning left in the forest, three on the doll, three on the dead man, three on the chair leg
  for(let i=0;i<9;i++)cut(w,'hint'+i,()=>hintOn(w,i,X,Z,F,kn,rh,sl));
  // one bulb on a wire
  box(w,-1.01,F+1.5,-1.81,-.99,F+2.25,-1.79,{t:'iron',noOcc:1});cut(w,'bulb',()=>blob(w,-1,F+1.45,-1.8,.12,.13,.12,{t:'white',c:0xffe49a,glow:2},7,5));
  cut(w,'crate',()=>{box(w,-4.0,F,1.7,-3.3,F+.55,2.4,{t:'beam',c:0xffd0a0,seg:.4,col:1})})
}
const looseDraw={oars:(d,p,y)=>{for(const q of[1,-1])d(ocean.oar,mat(M4.tr(p[0],p[1]+.07,p[2]),M4.ry(y+q*.06),M4.tr(-.8,0,q*.11),M4.rx(1.5)))},head:(d,p,y)=>d(TOY.head,mat(M4.tr(p[0],p[1]+.04,p[2]),M4.ry(y+2.6),M4.rz(.35),M4.sc(1.35,1.35,1.35)))};
const drawLoose=(w,d)=>{for(const k in loose)if(isLoose(k,w))looseDraw[k](d,loosePos(k),looseYaw(k))};

// ================= FARMHOUSE (inside is wider than outside) =================
const DOOR=[-.5,0,.5,2.1],WINF=[[-2.15,.95,-1.05,2.05],[1.05,.95,2.15,2.05]],WINB=[[-3.9,.85,-2.3,2.15],[-.8,.85,.8,2.15],[2.3,.85,3.9,2.15]];
const SUN=norm([-.42,.5,.8]);
const house=World('house',{fog:0,surface:'wood',sky:{top:hex(0x201030),mid:hex(0xd07040),hor:hex(0xe09050),low:hex(0x201030),sun:[0,1,0],sunCol:[0,0,0]}});
const doorAct=()=>{const p=game.p;if(state.doorT&&Math.abs(p[2]-4.1)<.55&&Math.abs(p[0])<.8)return;state.doorT=state.doorT?0:1;sfx.door(state.doorT)};
(()=>{
  const w=house,X=5.5,Z=4,C=3;
  box(w,-X,-.2,-Z-.1,X,0,Z+.1,{t:'floor',seg:.28,faces:'Y'});
  const HA=[2.1,-2.75,4.15,-1.75],ce={t:{all:'trim',y:'plaster',Y:'board'},seg:.5,faces:'yY',col:1};
  box(w,-X,C,-Z,HA[0],C+.2,Z,ce);box(w,HA[2],C,-Z,X,C+.2,Z,ce);box(w,HA[0],C,-Z,HA[2],C+.2,HA[1],ce);box(w,HA[0],C,HA[3],HA[2],C+.2,Z,ce);
  {const k={t:'trim',c:0xffd070,seg:.4,noOcc:1};box(w,HA[0]-.08,C-.03,HA[1]-.08,HA[0],C+.24,HA[3]+.08,k);box(w,HA[2],C-.03,HA[1]-.08,HA[2]+.08,C+.24,HA[3]+.08,k);box(w,HA[0],C-.03,HA[1]-.08,HA[2],C+.24,HA[1],k);box(w,HA[0],C-.03,HA[3],HA[2],C+.24,HA[3]+.08,k)}
  attic(w,X,Z,C+.2);
  const paper={t:'paper',seg:.36,faces:'zZxXyY'};
  for(const[z0,z1,f,h]of[[Z,Z+.1,'zxXyY',[DOOR,...WINF]],[-Z-.1,-Z,'ZxXyY',WINB]]){wall(w,z0,z1,-X,X,0,C,h,{...paper,faces:f})}
  box(w,-X-.2,0,-Z,-X,C,Z,{...paper,faces:'X'});box(w,X,0,-Z,X+.2,C,Z,{...paper,faces:'x'});
  // wainscot + rail + skirting
  const wn={t:'wains',seg:.4,noOcc:1},rl={t:'trim',seg:.5,noOcc:1};
  const run=(z,s,a,b)=>{const q=(d)=>s>0?[z,z+d]:[z-d,z];let[c,d]=q(.03);box(w,a,0,c,b,.85,d,wn);[c,d]=q(.06);box(w,a,.85,c,b,.91,d,rl);box(w,a,0,c,b,.12,d,rl)};
  run(-Z,1,-X,X);run(Z,-1,-X,-.6);run(Z,-1,.6,X);
  for(const s of[-1,1]){const q=d=>s<0?[-X,-X+d]:[X-d,X];let[a,b]=q(.03);box(w,a,0,-Z,b,.85,Z,wn);[a,b]=q(.06);box(w,a,.85,-Z,b,.91,Z,rl);box(w,a,0,-Z,b,.12,Z,rl);box(w,a,C-.12,-Z,b,C,Z,rl)}
  box(w,-X,C-.12,-Z,X,C,-Z+.06,rl);box(w,-X,C-.12,Z-.06,X,C,Z,rl);
  for(const x of[-3.7,-1.25,1.25])box(w,x-.1,C-.2,-Z,x+.1,C,Z,{t:'beam',seg:.5});box(w,3.6,C-.2,-1.6,3.8,C,Z,{t:'beam',seg:.5});
  solid(w,OCH[0]-.74,0,OCH[1]-.48,OCH[0]+.74,.9,OCH[1]+.5);
  // window + door casings
  const cas=(r,z0,z1,win)=>{const k={t:'trim',seg:.5,noOcc:1},e=.09;box(w,r[0]-e,r[1]-(win?e:0),z0,r[0],r[3]+e,z1,k);box(w,r[2],r[1]-(win?e:0),z0,r[2]+e,r[3]+e,z1,k);box(w,r[0],r[3],z0,r[2],r[3]+e,z1,k);if(win){box(w,r[0]-.14,r[1]-.07,z0-(z0>0?.09:0),r[2]+.14,r[1],z1+(z0<0?.09:0),k)}};
  for(const r of WINF){cas(r,Z-.05,Z,1);const m=(r[0]+r[2])/2,y=(r[1]+r[3])/2;box(w,m-.02,r[1],Z+.04,m+.02,r[3],Z+.08,{t:'trim'});box(w,r[0],y-.02,Z+.04,r[2],y+.02,Z+.08,{t:'trim'})}
  WINB.forEach((r,q)=>cut(w,'win'+q,()=>{cas(r,-Z,-Z+.05,1);for(const f of[1/3,2/3]){const m=r[0]+(r[2]-r[0])*f;box(w,m-.025,r[1],-Z-.08,m+.025,r[3],-Z-.03,{t:'iron',c:0xd0d8ff})}}));
  cas(DOOR,Z-.05,Z);
  // curtains
  WINF.forEach((r,q)=>{for(const s of[0,1])cut(w,'curt'+q+s,()=>{const x=s?r[2]-.02:r[0]-.2;for(let i=0;i<4;i++)box(w,x+i*.055,.7,Z-.165+(i%2)*.035,x+i*.055+.055,2.2,Z-.115+(i%2)*.035,{t:'check',c:0xffffff,noOcc:1})})});
  // ---- the doorway that stands alone: front leads up to the boat, back is just boards
  const fp=p=>p[2]>-.95&&Math.abs(p[0])<.5;
  box(w,-.68,0,-1.04,-.5,2.3,-.84,{t:'trim',c:0xffd070,seg:.3,col:1});box(w,.5,0,-1.04,.68,2.3,-.84,{t:'trim',c:0xffd070,seg:.3,col:1});box(w,-.76,2.1,-1.06,.76,2.32,-.82,{t:'trim',c:0xffd070,seg:.3});
  void fp;
  // the other side of it is a mountain. Some of that has blown in
  for(let i=0;i<16;i++){const a=rnd(i,301)*3.14,r=.15+rnd(i,302)*1.25,s=.10+rnd(i,303)*.24;blob(w,Math.cos(a)*r*.75,-.02,-1.12-Math.sin(a)*r,s,.035+.03*rnd(i,304),s,{t:'snow',lump:.4,seed:i,glow:.8},7,4)}
  // ---- hearth
  box(w,-5.5,0,-1.1,-4.95,C,-.62,{t:'brick',seg:.3,col:1});box(w,-5.5,0,.62,-4.95,C,1.1,{t:'brick',seg:.3,col:1});box(w,-5.5,1.15,-.62,-4.95,C,.62,{t:'brick',seg:.3});
  box(w,-5.48,0,-.62,-5.4,1.15,.62,{t:'iron',seg:.3});box(w,-5.4,0,-1.2,-4.6,.08,1.2,{t:'stone',seg:.3});solid(w,-5.5,0,-.62,-4.95,1.15,.62);
  box(w,-5.5,1.28,-1.22,-4.64,1.4,1.22,{t:'beam',c:0xffe0c0,rot:1,seg:.3});
  cut(w,'logs',()=>{box(w,-5.25,.08,-.35,-5.1,.2,.35,{t:'beam',noOcc:1});box(w,-5.12,.08,-.3,-4.98,.19,.3,{t:'beam',noOcc:1});});
  cut(w,'hole',()=>{box(w,-4.95,1.72,-.5,-4.945,2.44,.5,{t:'white',c:0x0a0414,noOcc:1});});cut(w,'painting',()=>{box(w,-4.94,1.6,-.62,-4.9,2.55,.62,{t:'painting',fit:'X',seg:.4,noOcc:1});});
  cut(w,'vase0',()=>{blob(w,-4.80,1.52,-.9,.1,.13,.1,{t:'white',c:0x2ec4c4},7,5);box(w,-4.84,1.6,-.94,-4.76,1.76,-.86,{t:'white',c:0x2ec4c4})});cut(w,'vase1',()=>{blob(w,-4.80,1.5,.72,.09,.11,.09,{t:'white',c:0xffc83c},7,5);box(w,-4.83,1.57,.69,-4.77,1.68,.75,{t:'white',c:0xffc83c})});cut(w,'vase2',()=>{blob(w,-4.80,1.54,.98,.08,.15,.08,{t:'white',c:0xe83e6c},7,5);box(w,-4.83,1.64,.95,-4.77,1.84,1.01,{t:'white',c:0xe83e6c})});
  // rug, armchair, side table
  cut(w,'rug',()=>{grid(w,[-4.3,.012,1.35],[2.6,0,0],[0,0,-2.6],[0,0],[1,0],[0,1],{t:'rug',seg:.3});});
  cut(w,'armchair',()=>{const ch={t:'cloth',seg:.25};box(w,-2.75,.14,.35,-1.95,.46,1.15,ch);box(w,-2.12,.14,.35,-1.9,1.15,1.15,ch);box(w,-2.78,.14,.2,-1.9,.68,.38,ch);box(w,-2.78,.14,1.12,-1.9,.68,1.3,ch);box(w,-2.7,.46,.4,-2.14,.54,1.1,{t:'cloth',c:0xffe0a0,seg:.25});
  solid(w,-2.78,0,.2,-1.9,1.1,1.3);for(const[a,b]of[[-2.72,.26],[-2.0,.26],[-2.72,1.2],[-2.0,1.2]])box(w,a,0,b,a+.07,.14,b+.07,{t:'beam'});});
  // bookshelf + clock on the back-left
  cut(w,'shelf',()=>{box(w,-5.46,0,-3.96,-4.2,2.2,-3.62,{t:{all:'beam',Z:'books'},fit:'Z',seg:.35,col:1});});
  cut(w,'clock',()=>{box(w,-5.46,0,-2.7,-5.06,2.15,-2.2,{t:'beam',c:0xffd0b0,seg:.3,col:1});box(w,-5.06,1.55,-2.66,-5.02,1.95,-2.24,{t:'trim',noOcc:1});box(w,-5.06,.4,-2.6,-5.03,1.4,-2.3,{t:'white',c:0x2a1a4e,noOcc:1});});
  // ---- kitchen
  box(w,4.85,0,-3.9,5.47,.92,-1.5,{t:'cabinet',seg:.35,col:1});box(w,4.8,.92,-3.95,5.47,.98,-1.45,{t:'trim',c:0xd8f4ff,seg:.3});box(w,5.14,1.6,-3.5,5.47,2.4,-1.5,{t:'cabinet',seg:.35});box(w,5.13,1.64,-3.46,5.14,2.36,-1.54,{t:'white',c:0x0a0414,noOcc:1});cut(w,'cabL',()=>box(w,5.09,1.6,-3.5,5.13,2.4,-2.505,{t:'cabinet',fit:'x',seg:.35,noOcc:1}));cut(w,'cabR',()=>box(w,5.09,1.6,-2.495,5.13,2.4,-1.5,{t:'cabinet',fit:'x',seg:.35,noOcc:1}));cut(w,'eyes',()=>{for(const[y,z,r]of[[1.98,-2.66,.085],[2.1,-2.34,.052],[2.2,-2.5,.03]]){blob(w,5.125,y,z,.02,r,r,{t:'sclera',glow:1.05},9,7);blob(w,5.106,y-.01,z+.012,.004,r*.16,r*.16,{t:'white',c:0x060208,glow:1},5,4)}});
  cut(w,'stove',()=>box(w,4.8,0,-1.35,5.47,.96,-.45,{t:{all:'stove',Y:'iron'},fit:'x',seg:.35,col:1}));box(w,4.95,.96,-1.2,5.25,1.0,-.95,{t:'iron',c:0x9090c0});box(w,5.15,.96,-1.05,5.35,3,-.8,{t:'iron',c:0xb0b8f0,noOcc:1});
  cut(w,'kettle',()=>{blob(w,5.1,1.1,-.72,.13,.12,.13,{t:'white',c:0xe83e4c});box(w,5.07,1.2,-.75,5.13,1.27,-.69,{t:'white',c:0x2a1a4e,noOcc:1});});
  box(w,5.0,.98,-2.6,5.3,1.0,-2.1,{t:'white',c:0x90c8e8,noOcc:1});cut(w,'fruit0',()=>blob(w,5.05,1.05,-3.4,.09,.08,.09,{t:'white',c:0xff5a3c}));cut(w,'fruit1',()=>blob(w,5.2,1.05,-3.2,.09,.08,.09,{t:'white',c:0x9ad83c}));cut(w,'fruit2',()=>blob(w,5.02,1.05,-3.02,.09,.08,.09,{t:'white',c:0xffb41e}));
  // table + chairs
  box(w,2.3,.72,.8,4.1,.78,2.1,{t:'check',seg:.25});for(const s of[0,1]){box(w,2.28,.56,s?2.1:.78,4.12,.785,s?2.12:.8,{t:'check',noOcc:1});box(w,s?4.1:2.28,.56,.78,s?4.12:2.3,.785,2.12,{t:'check',noOcc:1})}
  for(const x of[2.42,3.9])for(const z of[.9,1.92])box(w,x,0,z,x+.08,.72,z+.08,{t:'beam'});solid(w,2.28,0,.78,4.12,.8,2.12);
  const chair=(x,z,s)=>{box(w,x-.2,.42,z-.2,x+.2,.47,z+.2,{t:'beam',c:0xffd0a0});for(const a of[-.19,.14])for(const b of[-.19,.14])box(w,x+a,0,z+b,x+a+.05,.42,z+b+.05,{t:'beam',noOcc:1});for(const y of[.62,.8,.98])box(w,x-.2,y,z+s*.18-.02,x+.2,y+.1,z+s*.18+.02,{t:'beam',c:0xffd0a0});for(const a of[-.2,.15])box(w,x+a,.42,z+s*.18-.025,x+a+.05,1.1,z+s*.18+.025,{t:'beam'});solid(w,x-.2,0,z-.2,x+.2,1,z+.2)};
  cut(w,'seat0',()=>chair(2.8,.5,-1));cut(w,'seat1',()=>chair(3.6,2.45,1));cut(w,'seat2',()=>chair(3.7,.45,-1));
  blob(w,3.2,.86,1.45,.24,.08,.24,{t:'white',c:0x38b4d4},9,4);
  box(w,2.6,.78,1.7,2.68,.9,1.78,{t:'white',c:0xfff0d0});
  // hanging lamp cord
  box(w,3.19,2.1,1.44,3.21,C,1.46,{t:'iron',noOcc:1});
  w.mesh=bake(w,{amb:n=>n[1]>.5?[.44,.36,.5]:n[1]<-.5?[.5,.36,.36]:[.46,.36,.44],ao:1.7,
    pts:[...[-3.1,0,3.1].map(x=>({p:[x,1.55,-3.5],c:[.12,1.0,1.15],r:3.1})),{p:[0,1.6,-.55],c:[.95,.4,.65],r:2.0},{p:[0,1.5,-1.5],c:[.7,1.0,1.5],r:3.0},{p:[-1,4.6,-1.5],c:[2.3,1.5,.7],r:7.5},{p:[1.2,5.5,0],c:[.95,.6,.42],r:6},{p:[-3.6,5.1,.3],c:[1.25,.95,.6],r:4},{p:[5.0,5.0,0],c:[1.0,.95,.6],r:4}],
    slots:[{p:[3.2,1.85,1.45],r:5.4},{p:[-4.75,.55,0],r:6.2},
      {d:SUN,ok:q=>{const t=(4.05-q[2])/SUN[2];return t>0&&Math.abs(q[0]+SUN[0]*t)>.5}},{d:SUN,ok:q=>{const t=(4.05-q[2])/SUN[2];return t>0&&Math.abs(q[0]+SUN[0]*t)<=.5}}]});
  const lad=prop(p=>{for(const z of[-.36,.3])box(p,-3.88,-.04,z,0,.05,z+.06,{t:'beam',c:0xffd8a0,rot:1,seg:1});for(let i=1;i<=10;i++){const x=-.38*i+.12;quad(p,[x-.07,.05,-.32],[x-.07,.05,.32],[x+.05,-.05,.32],[x+.05,-.05,-.32],{t:'trim',c:0xffd070},[-.6,.8,0]);quad(p,[x-.07,.03,-.32],[x-.07,.03,.32],[x+.05,-.07,.32],[x+.05,-.07,-.32],{t:'trim',c:0xd0a050},[.6,-.8,0])}});
  const lid=prop(p=>{box(p,-2.03,-.1,-.48,0,-.045,.48,{t:'floor',rot:1,seg:.5});for(const x of[-1.7,-.4])box(p,x-.08,-.13,-.46,x+.08,-.1,.46,{t:'beam',noOcc:1});box(p,-1.95,-.045,-.1,-1.88,.03,.1,{t:'iron',c:0xffd040})});
  const leaf=prop(p=>{box(p,0,0,-.025,1,2.1,.025,{t:'door',fit:'zZ'});box(p,.86,.98,-.08,.93,1.06,.08,{t:'white',c:0xffd23e})},[.7,.62,.7],[.62,.52,.3],[.1,.3,1]);
  w.leaf=leaf;w.lid=lid;w.lad=lad;
  const shade=prop(p=>{const n=8;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,q=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r];quad(p,q(a,.27,0),q(b,.27,0),q(b,.09,.2),q(a,.09,.2),{t:'white',c:0x18b0a8},[Math.cos(a),.5,Math.sin(a)])}});
  w.shade=shade;
  const bulb=[.35,2.4].map(g=>prop(p=>blob(p,0,.03,0,.075,.085,.075,{t:'white',c:0xffe49a,glow:g},7,5)));
  const flames=[0,1,2].map(i=>prop(p=>{for(const[z,x]of[[0,-5.2],[.03,-5.05]])quad(p,[x,.12,-.42+z],[x,.12,.42+z],[x,.95-(x>-5.1?.22:0),.42+z],[x,.95-(x>-5.1?.22:0),-.42+z],{t:'fire'+i,glow:1.35})}));
  flames.forEach(()=>0);
  const embers=prop(p=>box(p,-5.24,.2,-.34,-5,.215,.34,{t:'white',c:0xff5a20,glow:1.3}));
  const LB=new Float32Array(12),pend=prop(p=>{box(p,-.008,-.55,-.05,.008,0,-.042,{t:'white',c:0xffd23e});box(p,-.01,-.68,-.11,.01,-.55,.02,{t:'white',c:0xffd23e})}),hand=prop(p=>box(p,0,-.01,-.008,.004,.15,.008,{t:'white',c:0x2a1a4e}));
  w.light=()=>{const t=T0(),f=state.fire*(1+.12*Math.sin(t*11)+.09*Math.sin(t*17.3)+.06*Math.sin(t*29)),l=state.lamp,d=state.door;
    const nt=state.night,sh=1-.88*(state.shade||0),s0=(1.5-1.2*nt)*sh,s1=(1.12-.72*nt)*sh,s2=(.55+.25*nt)*sh,b=1+state.burn*.28;LB.set([2.0*l,1.45*l,.72*l,2.3*f*b,.95*f*b,.28*f*b,s0,s1,s2,s0*d,s1*d,s2*d]);return LB};
  w.draw=d=>{const t=T0();d(w.mesh);d(leaf,mat(M4.tr(-.5,0,4.065),M4.ry(state.door*1.75)));
    {const h=state.hatch,e=h*h*(3-2*h),P=M4.tr(4.13,C+.2,-2.25);d(lid,mat(P,M4.rz(e*1.06)));d(lad,mat(P,M4.rz(e*.968),M4.sc(.5+.5*clamp(h*2-1,0,1),1,1),M4.tr(0,.02,0)))}
    ochDraw(d);if(oars.where==='wall'&&state.och>.03)oarsUp(d);drawLoose(w,d);
    const sway=w.sway=mat(M4.tr(3.2,C,1.45),M4.rz(Math.sin(t*1.1)*.012*(state.calm?0:1)),M4.tr(0,-1,0));d(shade,sway);d(bulb[state.lamp>.5?1:0],sway);
    if(state.fire>.05)d(flames[Math.floor(t*9)%3],mat(M4.tr(0,.12*(1-state.fire),0),M4.sc(1,state.fire,1)));if(state.fire>.02)d(embers);
    d(pend,mat(M4.tr(-5.02,1.38,-2.41),M4.rx(Math.sin(t*3.14)*.16)));d(hand,mat(M4.tr(-5.015,1.75,-2.45),M4.rx(t*.1+state.hand)));d(hand,mat(M4.tr(-5.01,1.75,-2.45),M4.sc(1,.65,1),M4.rx((t*.1+state.hand)/12+2)))};
  w.inter.push({b:[-.55,0,3.95,.55,2.1,4.15],act:doorAct,draw:d=>d(house.leaf,leafM()),on:()=>state.doorT===0},{b:[-.7,0,3.0,-.3,2.1,4.15],act:doorAct,draw:d=>d(house.leaf,leafM()),on:()=>state.doorT===1},
    {b:[2.85,1.7,1.1,3.55,2.5,1.8],act(){state.lampT=1-state.lampT;sfx.click()},draw:d=>d(house.shade,house.sway||I4)});
  // ladder: steep steps that exist only once it is down
  for(let i=0;i<10;i++)w.cols.push({b:[1.93+i*.222,0,-2.6,1.93+(i+1)*.222+.02,.32*(i+1),-1.9],stair:1,skip:()=>state.hatch<.95});
  w.cols.push({b:[HA[0],C,HA[1],HA[2],C+.2,HA[3]],stair:1,skip:()=>state.hatch>.12});
  w.inter.push({b:[HA[0]-.1,C+.1,HA[1]-.1,HA[2]+.1,C+.5,HA[3]+.1],act(){state.hatchT=1;sfx.ladder()},draw:d=>{const P=M4.tr(4.13,3.2,-2.25);d(house.lid,P);d(house.lad,mat(P,M4.sc(.5,1,1),M4.tr(0,.02,0)))},on:()=>!state.hatchT&&game.p[1]>3});
  {const b=[OCH[0]-.74,0,OCH[1]-.48,OCH[0]+.74,.95,OCH[1]+.48],c=[OCH[0]-.75,.5,OCH[1]-.45,OCH[0]+.75,2.6,OCH[1]+.45];
  w.inter.push({b,far:9,on:()=>!state.ochT,draw:ochDraw,act(){state.ochT=1;sfx.creak();sfx.find()}},{b:c,far:9,on:()=>state.och>.5&&oars.where==='wall',draw:oarsUp,act(){oars.where='held';sfx.wood()}},{b:c,slot:'oars',act(){oars.where='wall';sfx.wood()},draw:oarsUp})}
  solid(w,-X-.2,0,-Z-.1,-X,C,Z+.1);solid(w,X,0,-Z-.1,X+.2,C,Z+.1);solid(w,-X,0,-Z-.2,X,C,-Z);
  solid(w,-X,0,Z,-.5,C,Z+.3);solid(w,.5,0,Z,X,C,Z+.3);w.cols.push({b:[-.5,0,Z+.02,.5,2.1,Z+.08],skip:()=>state.door>.35});
})();

// ================= WHEAT (wraps round on itself every 64 m) =================
const CELL=64;
const field=World('field',{fog:.0085,surface:'grass',wrap:CELL,sky:{top:hex(0x0a48c8),mid:hex(0x28b0f0),hor:hex(0xffd68a),low:hex(0xe89a28),sun:SUN,sunCol:[1,.88,.5],clouds:1.05,cl:[hex(0xfff6e0),hex(0xffc8b4),hex(0x8c9cec)]}});
(()=>{
  const w=field,Zf=4.1,side={t:'siding',seg:.4};
  wall(w,Zf,Zf+.1,-2.5,2.5,0,2.6,[DOOR,...WINF],side);
  box(w,-2.5,0,1,-2.4,2.6,Zf,side);box(w,2.4,0,1,2.5,2.6,Zf,side);box(w,-2.5,0,1,2.5,2.6,1.1,side);
  // what distant copies of the house show in their openings
  box(w,-2.4,0,3.9,2.4,2.6,3.94,{t:'white',c:0xa04030,faces:'Z',seg:3});box(w,-.5,0,3.95,.5,2.1,3.96,{t:'door',fit:'Z',faces:'Z',noOcc:1});
  // roof
  const rz=2.6,yr=3.95,e=.35;for(const s of[-1,1]){const z=s>0?Zf+.1+e:1-e,y=2.6-e*.55;quad(w,[-2.85,y,z],[2.85,y,z],[2.85,yr,rz],[-2.85,yr,rz],{t:'shingle'},[0,1,s]);quad(w,[-2.85,y-.1,z],[2.85,y-.1,z],[2.85,yr-.1,rz],[-2.85,yr-.1,rz],{t:'beam'},[0,-1,-s]);
    box(w,-2.85,y-.12,z-.03,2.85,y+.02,z+.03,{t:'trim',noOcc:1});for(const x of[-2.86,2.86])quad(w,[x,y-.12,z],[x,yr-.12,rz],[x,yr+.03,rz],[x,y+.03,z],{t:'trim'},[x,0,0])}
  w.occ.push([-2.8,2.6,1.2,2.8,3.1,4.1],[-2.8,3.1,1.8,2.8,3.7,3.4]);
  for(const x of[-2.5,2.5])quad(w,[x,2.6,1],[x,2.6,4.2],[x,yr-.08,rz],[x,yr-.08,rz],{t:'siding'},[x,0,0]);
  box(w,1.3,3,1.7,1.85,4.6,2.2,{t:'brick',seg:.4});box(w,1.24,4.6,1.64,1.91,4.72,2.26,{t:'stone'});
  const k={t:'trim',seg:.5,noOcc:1};for(const r of[DOOR,...WINF]){const win=r[1]>0;box(w,r[0]-.12,r[1]-(win?.1:0),Zf+.1,r[0],r[3]+.12,Zf+.16,k);box(w,r[2],r[1]-(win?.1:0),Zf+.1,r[2]+.12,r[3]+.12,Zf+.16,k);box(w,r[0],r[3],Zf+.1,r[2],r[3]+.12,Zf+.16,k);if(win)box(w,r[0]-.16,r[1]-.1,Zf+.1,r[2]+.16,r[1],Zf+.26,{t:'trim',c:0xffd070})}
  for(const x of[-2.5,2.42])box(w,x-.02,0,Zf+.08,x+.1,2.55,Zf+.14,k);
  const shut=p=>Math.abs(p[0])<.5&&p[2]>3.9;solid(w,-2.5,0,1,2.5,3,3.99,shut);solid(w,-2.5,0,3.9,-.5,3,4.2);solid(w,.5,0,3.9,2.5,3,4.2);w.cols.push({b:[-.5,0,4.02,.5,2.1,4.12],skip:()=>state.door>.35});
  // yard and path
  const gp=(x0,z0,x1,z1,t,y,seg)=>grid(w,[x0,y,z1],[x1-x0,0,0],[0,0,z0-z1],[x0*.5,-z1*.5],[(x1-x0)*.5,0],[0,(z1-z0)*.5],{t,seg});
  gp(-4.9,-3.8,4.9,6.7,'dirt',.012,.45);gp(-.95,6.7,.95,28,'dirt',.012,1);box(w,-.8,0,4.2,.8,.06,4.95,{t:'stone',seg:.4});
  // fence
  for(const s of[-1,1]){for(let i=0;i<6;i++){const x=s*(1.25+i*1.6);box(w,x-.06,0,7.5,x+.06,1.1,7.62,{t:'trim'})}const a=s>0?1.2:-9.3,b=s>0?9.3:-1.2;box(w,a,.4,7.52,b,.52,7.57,{t:'trim',rot:1});box(w,a,.8,7.52,b,.92,7.57,{t:'trim',rot:1});solid(w,a,0,7.45,b,1.1,7.65)}
  // mailbox
  cut(w,'mail',()=>{box(w,1.5,0,8.4,1.6,1.05,8.5,{t:'beam'});box(w,1.38,1.05,8.2,1.72,1.35,8.7,{t:'white',c:0x2a88e0});box(w,1.72,1.2,8.5,1.75,1.55,8.56,{t:'white',c:0xff3c48});solid(w,1.4,0,8.2,1.7,1.3,8.7);});
  // tree
  const tx=-13,tz=-7;for(let i=0;i<6;i++){const a=i/6*6.283,b=(i+1)/6*6.283,q=(t,r,y)=>[tx+Math.cos(t)*r+y*.08,y,tz+Math.sin(t)*r];quad(w,q(a,.55,0),q(b,.55,0),q(b,.3,3.4),q(a,.3,3.4),{t:'beam',c:0xffc0a0},[Math.cos(a+.5),0,Math.sin(a+.5)])}
  cut(w,'crown',()=>{[[0,5.4,0,2.6,2.2,2.6],[1.9,4.6,.8,1.8,1.5,1.7],[-1.9,4.4,-.5,1.8,1.4,1.8],[.2,4.3,2,1.6,1.3,1.6],[.5,6.8,-.4,1.6,1.3,1.6]].forEach((b,i)=>{blob(w,tx+b[0],b[1],tz+b[2],b[3],b[4],b[5],{t:'leaf',lump:.28,seed:i+2},9,6);w.occ.push([tx+b[0]-b[3]*.6,b[1]-b[4]*.5,tz+b[2]-b[5]*.6,tx+b[0]+b[3]*.6,b[1]+b[4]*.6,tz+b[2]+b[5]*.6])});});solid(w,tx-.45,0,tz-.45,tx+.45,4,tz+.45);
  // scarecrow
  const sx=9,sz=17;cut(w,'scare',()=>{box(w,sx-.05,0,sz-.05,sx+.05,2.1,sz+.05,{t:'beam'});box(w,sx-.95,1.5,sz-.04,sx+.95,1.6,sz+.04,{t:'beam',rot:1});box(w,sx-.28,.85,sz-.16,sx+.28,1.68,sz+.16,{t:'cloth',seg:.4});box(w,sx-.78,1.42,sz-.1,sx+.78,1.66,sz+.1,{t:'cloth',seg:.4});box(w,sx-.2,1.7,sz-.2,sx+.2,2.12,sz+.2,{t:{all:'hay',z:'face',Z:'face'},fit:'zZ'});box(w,sx-.36,2.1,sz-.36,sx+.36,2.15,sz+.36,{t:'beam'});box(w,sx-.2,2.15,sz-.2,sx+.2,2.42,sz+.2,{t:'beam'});solid(w,sx-.2,0,sz-.2,sx+.2,2,sz+.2);});
  // bales
  for(const[x,z]of[[-6,18],[-7.4,18.6],[17,-10],[14,2]]){cut(w,'bale'+w.cols.length,()=>box(w,x-.6,0,z-.42,x+.6,.75,z+.42,{t:'hay',seg:.4,col:1}))}
  w.mesh=bake(w,{amb:n=>n[1]>.2?[.62,.62,.78]:[.56,.48,.56],ao:3,sun:{d:SUN,c:[.72,.58,.34]}});
  const ground=prop(p=>grid(p,[-128,0,128],[256,0,0],[0,0,-256],[0,0],[128,0],[0,128],{t:'ground',seg:32}),[.62,.6,.6],[.46,.38,.24],SUN);
  // wheat, in 16 m patches
  const patches=[],G=.6;for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=[],ix=[],ox=-32+a*16,oz=-32+b*16;
    for(let i=0;i<Math.floor(16/G);i++)for(let j=0;j<Math.floor(16/G);j++){const r=(k)=>rnd(i+a*40,j+b*40,k),x=ox+(i+r(1))*G,z=oz+(j+r(2))*G;
      if(Math.abs(x)<5.1&&z>-4&&z<6.9)continue;if(Math.abs(x)<1.25&&z>0&&z<28.4)continue;if(Math.abs(z-7.55)<.35&&Math.abs(x)<9.6)continue;if(Math.hypot(x+13,z+7)<1.5)continue;
      const h=.95+r(3)*.35+.12*Math.sin(x*.4)*Math.cos(z*.3),an=r(4)*3.14,big=.9+.18*Math.sin(x*.21+1)*Math.sin(z*.17),q=.5+.0*h;
      for(let c=0;c<2;c++){const A=an+c*1.57,dx=Math.cos(A)*q,dz=Math.sin(A)*q,B=v.length/STRIDE,u=r(5+c);
        for(const[s,t]of[[-1,0],[1,0],[1,1],[-1,1]]){const l=t?.9*big:.4;v.push(x+dx*s,t*h,z+dz*s,u+(s+1)*.5*q,t*.985+.005,L.wheat,1,.97,.92,l*1.02,l*.98,l*.95,0,0,0,0,t)}ix.push(B,B+1,B+2,B,B+2,B+3)}}
    patches.push({m:makeMesh(v,ix),x:ox+8,z:oz+8})}
  const wrap=(c,x)=>x+CELL*Math.round((c-x)/CELL);
  // from the air you see the top of the crop, not its stalks: rows, strips sown at different times, wind lying across it
  {const v=[],ix=[],N=64,bare=(x,z)=>(Math.abs(x)<4.9&&z>-3.9&&z<6.8)||(Math.abs(x)<1.1&&z>0&&z<28.4)||(Math.abs(z-7.55)<.3&&Math.abs(x)<9.6)||Math.hypot(x+13,z+7)<1.3;
    const strip=[[1,.93,.78],[.86,.80,.66],[1.06,1.02,.9],[.92,.94,.62],[1.02,.86,.62]];
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=-32+i,z=-32+j;if(bare(x+.5,z+.5))continue;const wob=Math.round(Math.sin(j*.098*2)*1.4),B=v.length/STRIDE,fz=j<19?0:j<44?1:2,cut_=[[23,45],[14,38,52],[31,50]][fz],fx=cut_.filter(q=>i+wob>=q).length,turn=(fx+fz)%2===0,c=strip[(fx*2+fz*3)%5],edge=fz===1&&cut_.includes(i+wob)||j===44;
      for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){const X=x+a,Z=z+b,k=(.9+.13*Math.sin(X*.196)*Math.cos(Z*.294)+.09*Math.sin((X+Z)*.294+1))*(edge?.78:1);v.push(X,.86+.05*Math.sin(X*.9+Z*.6),-0+Z,(turn?Z:X)*.5,(turn?X:Z)*.5,L.crop,...c.map(q=>q*k),1,.98,.94,0,0,0,0,0)}ix.push(B,B+1,B+2,B,B+2,B+3)}
    w.canopy=makeMesh(v,ix)}
  w.pre=cam=>{const k=clamp((cam[1]-6)/40,0,1);w.fog=.0085*(1-k)+.0022*k};
  w.draw=(d,cam,see,shrink,fade)=>{const up=clamp((cam[1]-3.2)/7,0,1);const cx=CELL*Math.round(cam[0]/CELL),cz=CELL*Math.round(cam[2]/CELL);
    d(ground,M4.tr(Math.round(cam[0]/32)*32,-.004,Math.round(cam[2]/32)*32));
    if(up>0)for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const x=cx+i*CELL,z=cz+j*CELL;if(see(x,0,z,47))d(w.canopy,M4.tr(x,-1.1*(1-up)*(1-up),z))}
    const C_=up>0?4:2;for(let i=-C_;i<=C_;i++)for(let j=-C_;j<=C_;j++){const x=cx+i*CELL,z=cz+j*CELL;if(see(x-2,3,z+6,24)){d(w.mesh,M4.tr(x,0,z));if(i||j)d(w.rest,M4.tr(x,0,z))}}
    const far=36;shrink(far);for(const p of patches){const x=wrap(cam[0],p.x),z=wrap(cam[2],p.z);
      for(const ax of[x,x+(x>cam[0]?-CELL:CELL)])for(const az of[z,z+(z>cam[2]?-CELL:CELL)]){const D=Math.hypot(Math.max(Math.abs(ax-cam[0])-8,0),Math.max(Math.abs(az-cam[2])-8,0));if(D<far&&see(ax,.5,az,11.6))d(p.m,M4.tr(ax-p.x,0,az-p.z))}}
    shrink(0);drawLoose(w,d);if(w.extra)w.extra(d,cam,fade)};
  w.inter.push({b:[-.55,0,4.0,.55,2.1,4.2],act:doorAct,draw:d=>d(house.leaf,leafM()),on:()=>state.doorT===0},{b:[-.6,0,3.2,-.4,2.1,4.15],act:doorAct,draw:d=>d(house.leaf,leafM()),on:()=>state.doorT===1});
})();

// ================= UNDER THE BOAT (seen from the back windows) =================
const deep=World('deep',{fog:.05,sky:{top:hex(0x8cffe0),mid:hex(0x18b4c4),hor:hex(0x0c6cac),low:hex(0x0a3c84),sun:norm([-.1,1,-.35]),sunCol:[.5,.9,.7]}});
(()=>{
  const w=deep;
  for(let i=0;i<22;i++)for(let j=0;j<16;j++){const x=-22+i*2,z=-4.1-j*2,h=(a,b)=>-.5+Math.sin(a*.5)*.22+Math.sin(b*.7+a*.2)*.28-(b<-14?0:0);quad(w,[x,h(x,z),z],[x+2,h(x+2,z),z],[x+2,h(x+2,z-2),z-2],[x,h(x,z-2),z-2],{t:'sand',uv:[0,0]},[0,1,0])}
  [[-6,-9,1.4,1.2],[-4.6,-10,.8,.6],[3.4,-8,.9,.7],[7,-12,2.2,2.4],[-1.4,-13,1.3,.9],[1.2,-6.3,.35,.28]].forEach(([x,z,r,h],i)=>{blob(w,x,-.3,z,r,h,r*.9,{t:'stone',lump:.5,seed:i+3},8,6)});
  [[2.6,-7.4,0xff4a7c],[-3.3,-6.4,0xff9a2c],[-5.2,-8.2,0xc048ff],[4.5,-9,0xffd23e]].forEach(([x,z,c],i)=>{for(let k=0;k<6;k++){const a=k*1.05+i,l=.35+rnd(k,i)*.45;blob(w,x+Math.cos(a)*.22,-.35+l*.6,z+Math.sin(a)*.22,.09,l*.6,.09,{t:'white',c},5,4)}});
  w.mesh=bake(w,{amb:n=>[.4,.66,.74],sun:{d:norm([-.1,1,-.35]),c:[.42,.6,.42]}});
  {const v=[],ix=[];for(let i=0;i<130;i++){const x=-16+rnd(i,1)*32,z=-6-rnd(i,2)*17,n=1+Math.floor(rnd(i,3)*3);if(Math.abs(x)<1.2&&z>-9)continue;for(let c=0;c<2;c++){const A=rnd(i,4)*3+c*1.57,dx=Math.cos(A)*.6,dz=Math.sin(A)*.6;for(let s=0;s<n;s++){const B=v.length/STRIDE;for(const[p,t]of[[-1,0],[1,0],[1,1],[-1,1]]){const l=.4+(s+t)*.24;v.push(x+dx*p,-.7+(s+t)*1.5,z+dz*p,(p+1)*.5,t,L.kelp,.8,1,.9,l,l*1.15,l,0,0,0,0,(s+t)*.75)}ix.push(B,B+1,B+2,B,B+2,B+3)}}}w.kelp=makeMesh(v,ix)}
  const A=[.55,.75,.8],S=[.5,.6,.4],fish=[0xffb01e,0xff4a6c,0xf4f0ff].map(c=>prop(p=>{const k={t:'white',c},n=[[-.2,0],[0,.1],[.22,0],[0,-.1]];for(const s of[-1,1])for(let i=0;i<4;i++){const a=n[i],b=n[(i+1)%4];quad(p,[a[0],a[1],0],[b[0],b[1],0],[.04,0,s*.045],[.04,0,s*.045],k,[0,.2,s])}quad(p,[-.17,0,0],[-.32,.1,0],[-.27,0,0],[-.32,-.1,0],k,[0,0,1]);for(const s of[-1,1])box(p,.12,.01,s*.03-.012,.15,.04,s*.03+.012,{t:'white',c:0x180c30})},A,S));
  const shaft=prop(p=>{for(let i=0;i<4;i++){const a=i*1.57,b=a+1.57;quad(p,[Math.cos(a)*.1,9,Math.sin(a)*.1],[Math.cos(b)*.1,9,Math.sin(b)*.1],[Math.cos(b)*.12,0,Math.sin(b)*.12],[Math.cos(a)*.12,0,Math.sin(a)*.12],{t:'white',glow:1})}});
  void shaft;
  // the same rowboat, from below
  w.draw=d=>{const t=T0();d(w.mesh);d(w.kelp);
    const B=mat(M4.tr(.2,4.7+Math.sin(t*.9)*.05,-9.6),M4.ry(1.1+boat.h),M4.rz(Math.sin(t*.7)*.05));d(ocean.hull,B);if(oars.where==='boat')ocean.oarsIn(d,B);
    for(let i=0;i<30;i++){const g=i%3,r=3+g*1.6+rnd(i,1)*1.6,a=t*(.22-.04*g)*(g===1?-1:1)+i*.21+g*2,x=[-2,2.5,0][g]+Math.cos(a)*r*1.5,z=-10.5+Math.sin(a)*r*.8,y=1.1+g*.75+rnd(i,2)*.9+Math.sin(t+i)*.1;
      d(fish[g],mat(M4.tr(x,y,z),M4.ry((g===1?-1:1)*-a-(g===1?-1.57:1.57)+Math.sin(t*9+i)*.14+(g===1?Math.PI:0)*0)))}};
})();

