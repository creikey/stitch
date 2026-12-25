'use strict';
// ================= THE FOREST: an endless four-way maze, bigger than the island it is on =================
// Only the crossing you stand in and its neighbours exist. The mist closes completely at 16 m, one crossing away, so
// whatever is swapped further off, or round a corner, is swapped unseen.
const MC=16,HW=2.2,DIR=[[0,1],[1,0],[0,-1],[-1,0]];
const maze=World('maze',{fog:0,surface:'grass',sky:{top:hex(0xb4ecd0),mid:hex(0x74c8b8),hor:hex(0x5cb4b0),low:hex(0x2c6c80),sun:[0,1,0],sunCol:[0,0,0]}});
const GZ=19,left=h=>(h+1)%4;
(()=>{
  const w=maze,H=17;w.vol={x:0,z:0,R:1000,top:999,E:16,fy:2.4,dark:0};
  const ring=(m,x,z,rs,k,sides=7,bend=.5)=>{const s=x*13+z*7|0,l=[rnd(s,1)-.5,rnd(s,2)-.5];for(let j=0;j<rs.length-1;j++)for(let i=0;i<sides;i++){const q=(t,[y,r])=>{const n=1+.24*(rnd(t%sides,s)-.5);return[x+Math.cos(t/sides*6.283)*r*n+l[0]*bend*y*.1,y,z+Math.sin(t/sides*6.283)*r*n+l[1]*bend*y*.1]},a=(i+.5)/sides*6.283;
    quad(m,q(i,rs[j]),q(i+1,rs[j]),q(i+1,rs[j+1]),q(i,rs[j+1]),{...k,uv:[i*.35,rs[j][0]*.5]},[Math.cos(a),0,Math.sin(a)])}};
  const tree=(m,x,z,r,c=0xffffff)=>{ring(m,x,z,[[0,r*1.12],[.5,r*.98],[2.6,r*.86],[7,r*.74],[H,r*.6]],{t:'bark',c});m.occ.push([x-r*.75,0,z-r*.75,x+r*.75,H,z+r*.75])};
  const card=(m,x,y,z,W,Ht,a,t,c=0xffffff,n)=>{const dx=Math.cos(a)*W/2,dz=Math.sin(a)*W/2;grid(m,[x-dx,y,z-dz],[dx*2,0,dz*2],[0,Ht,0],[0,0],[1,0],[0,1],{t,c,seg:4});m.grids[m.grids.length-1].n=[0,1,0]};
  const tint=[0xffffff,0xe8d0ff,0xc8dcff,0xffd0e4];
  // a wall of trees along local x=HW, from z0 to z1, thick toward +x
  const row=(m,put,z0,z1,sd)=>{let z=z0,i=0;while(z<z1-.3){const r=.62+rnd(i,sd,1)*.3,s=Math.min(r,(z1-z)/1.7);put(HW+.12+s,z+s*.9,(x,q)=>{tree(m,x,q,s,tint[(i+sd)%4])});
      const f=rnd(i,sd,2);put(HW-.32,z+s*1.75,(x,q)=>{if(f>.25)card(m,x,-.05,q,1.1+f*.5,.8+f*.5,f*9,'fern')});if(f>.6)put(HW+.3,z+s*1.8,(x,q)=>card(m,x,2.6+f*1.6,q,1.3,2.6,f*7,'vine'));z+=s*1.72;i++}
  };
  const back=(m,a,b)=>quad(m,[a[0],0,a[1]],[b[0],0,b[1]],[b[0],H,b[1]],[a[0],H,a[1]],{t:'dleaf',c:0x8890d8},[0,0,0]);
  const floor=(m,x0,z0,x1,z1,t)=>grid(m,[x0,0,z1],[x1-x0,0,0],[0,0,z0-z1],[x0*.5,-z1*.5],[(x1-x0)*.5,0],[0,(z1-z0)*.5],{t,seg:1});
  const B={amb:n=>n[1]>.5?[.86,.98,.98]:n[1]<-.5?[.5,.5,.72]:[.72,.76,.92],ao:3.2};
  w.corner=[0,1,2].map(v=>{const m=World('corner');
    row(m,(x,z,f)=>f(x,z),HW+1.5,MC/2,v*7+1);row(m,(x,z,f)=>f(z,x),HW+1.5,MC/2,v*7+4);tree(m,HW+.98,HW+.98,.86,tint[v]);
    back(m,[HW+1.1,HW+1.1],[HW+1.1,MC/2]);back(m,[HW+1.1,HW+1.1],[MC/2,HW+1.1]);
    floor(m,0,0,1.25,MC/2,'trail');floor(m,1.25,0,MC/2,1.25,'trail');floor(m,1.25,1.25,HW+1.2,MC/2,'moss');floor(m,HW+1.2,1.25,MC/2,HW+1.2,'moss');
    return bake(m,B)});
  // plug: a closed way (+z side)
  w.plug=[0,1].map(v=>{const m=World('plug');[-1.55,-.05,1.5].forEach((x,i)=>tree(m,x,HW+.98+(i%2)*.1,.84,tint[(i+v)%4]));back(m,[-HW-1,HW+1.2],[HW+1,HW+1.2]);
    for(const x of[-.8,.75,-2,2])card(m,x,-.05,HW-.3,1.5,1.2,x,'fern');card(m,.4,3.0,HW+.2,1.6,2.8,.2,'vine');return bake(m,B)});
  // what is behind you (+z side): two walls of trees, and a stair
  {const m=World('stub');row(m,(x,z,f)=>f(x,z),MC/2,17,31);row(m,(x,z,f)=>f(-x,z),MC/2,17,35);back(m,[HW+1.1,MC/2],[HW+1.1,18]);back(m,[-HW-1.1,MC/2],[-HW-1.1,18]);floor(m,-1.25,MC/2,1.25,18,'trail');floor(m,1.25,MC/2,HW+1.2,18,'moss');floor(m,-HW-1.2,MC/2,-1.25,18,'moss');for(const g of m.grids.slice(-3))g.o[1]=.003;w.stub=bake(m,B)}
  {const m=World('stair'),k={t:{all:'beam',Y:'floor'},rot:1,seg:.45};
    for(let i=0;i<16;i++)box(m,-.95,0,11+i*.28,.95,.2*(i+1),11+(i+1)*.28,{...k,faces:'zYxX'});box(m,-.95,0,15.48,.95,3.2,16.5,{...k,faces:'zYxX'});
    for(const s of[-1,1]){for(const z of[11.1,12.7,14.3,15.6])box(m,s*.95-.05,0,z,s*.95+.05,clamp((z-11)/1.4,.2,3.2)+1,z+.1,{t:'trim',c:0xffd070,noOcc:1});
      quad(m,[s*.95,.95,11.1],[s*.95,4.1,15.6],[s*.95,4.22,15.6],[s*.95,1.07,11.1],{t:'trim',c:0xffd070},[s,0,0]);
      for(const z of[11.6,13.1,14.7,16.2])tree(m,s*1.72,z,.62,tint[z*3&3]);card(m,s*1.05,-.05,10.9,1.2,1.1,.3,'fern')}
    const f={t:'trim',c:0xffd070,seg:.3};box(m,-.64,3.2,16.1,-.5,5.45,16.35,f);box(m,.5,3.2,16.1,.64,5.45,16.35,f);box(m,-.7,5.3,16.08,.7,5.5,16.37,f);
    for(const x of[-1.2,0,1.2])tree(m,x,17.3,.8);for(const s of[-1,1])box(m,s>0?.62:-2.2,3.2,16.25,s>0?2.2:-.62,9,16.4,{t:'dleaf',c:0x9098d8,seg:1,faces:'z'});box(m,-.62,5.48,16.25,.62,9,16.4,{t:'dleaf',c:0x9098d8,seg:1,faces:'z'});
    w.stair=bake(m,{...B,pts:[{p:[0,4.4,15.6],c:[3.0,1.7,.6],r:8,skin:.3}]})}
  // ---- the grove again, this time with the maze all round it instead of a beach (centre 0,0 here; way out toward -z)
  {const m=World('ring');for(let i=0;i<44;i++){const a=i/44*6.28318,x=Math.sin(a)*11.75,z=Math.cos(a)*11.75;if(z<0&&Math.abs(x)<HW+.75)continue;tree(m,x,z,.92,tint[i%4]);if(i%2)card(m,Math.sin(a)*10.7,-.05,Math.cos(a)*10.7,1.4,1.1,a,'fern')}
    for(let i=0;i<40;i++){const a=i/40*6.28318,b=(i+1)/40*6.28318;if(Math.cos((a+b)/2)<0&&Math.abs(Math.sin((a+b)/2))*12.6<HW+1)continue;back(m,[Math.sin(a)*12.6,Math.cos(a)*12.6],[Math.sin(b)*12.6,Math.cos(b)*12.6])}
    for(let i=0;i<40;i++){const a=i/40*6.28318,b=(i+1)/40*6.28318,q=(t,R)=>[Math.sin(t)*R,-.005,Math.cos(t)*R],p=[q(a,10.3),q(a,13),q(b,13),q(b,10.3)];m.grids.push({q:p,uv:p.map(v=>[v[0]*.5,v[2]*.5]),n:[0,1,0],k:{t:'moss'}})}
    for(let i=0;i<5;i++)quad(m,[-1.25+rnd(i,7)*.3,.012,-7-i],[1.25-rnd(i,8)*.3,.012,-7-i],[1.25-rnd(i+1,8)*.3,.012,-8-i],[-1.25+rnd(i+1,7)*.3,.012,-8-i],{t:'trail'},[0,1,0]);
    w.ring=bake(m,B)}

  // ---- the left-hand spiral: corridors that turn left for ever, each shorter than the last, round a block that shrinks to one trunk
  const LL=[15,11.5,8.8,6.8,5.1,3.7,3.7,3.7,4.6],LW=[4.4,4.1,3.7,3.2,2.8,2.4,2.4,2.4,2.5],NL=LL.length;
  const legW=i=>LW[clamp(i,0,NL-1)],end=i=>i===NL-1?LL[i]:LL[i]+legW(i+1)/2;   // leg i starts at 0,0 and runs toward -z; its corner is at -LL[i]
  const z0=i=>i?-legW(i-1)/2:-8,inner=i=>i===NL-1?-LL[i]:-(LL[i]-legW(i+1)/2),thick=i=>i<NL-2?LL[i+1]-legW(i)/2-legW(i+2)/2:1.25;   // from leg 5 on, it is one and the same trunk
  w.legs=LL.map((L,i)=>{let m=World('leg');const out={},cut=n=>{out[n]=bake(m,B);m=World('leg')},W=legW(i)/2,r0=(p,za,zb,T,sd)=>{const n=Math.max(1,Math.round((zb-za)/Math.min(1.55,T*1.3))),st=(zb-za)/n;for(let k=0;k<n;k++){const r=Math.min(st*.56,T*.5,.9)*(.92+.12*rnd(k,sd));p(r,za+st*(k+.5),k)}};
    r0((r,z,k)=>{tree(m,W+.1+r,-z,r,tint[(k+i)%4]);if(rnd(k,i,3)>.45&&i<6)card(m,W+.02,-.05,-z-r*.8,1,.8,k,'fern')},-z0(i),end(i)+1.2,2,i+1);back(m,[W+1.2,z0(i)],[W+1.2,-end(i)-1.2]);cut('R');
    r0((r,x,k)=>tree(m,x,-end(i)-.1-r,r,tint[(k+i+1)%4]),-W-.6,W+.9,2,i+20);back(m,[-W-1.2,-end(i)-1.1],[W+1.3,-end(i)-1.1]);cut('E');
    if(i===4)tree(m,-W-.45,-2.1,.33);else if(i<5||i===NL-1)r0((r,z,k)=>{tree(m,-W-.1-r,-z,r,tint[(k+i+2)%4]);if(rnd(k,i,5)>.5&&i<5)card(m,-W-.02,-.05,-z-r*.8,1,.8,k,'fern')},i<5?-z0(i):2.55,-inner(i),thick(i),i+40);
    if(thick(i)>1.6)back(m,[-W-1.0,z0(i)],[-W-1.0,inner(i)]);cut('I');
    const f=(a,b,t)=>floor(m,a,-end(i)-(t==='moss'?.8:0),b,z0(i),t);floor(m,-W-2.6,-end(i)-2.4,W+2.6,z0(i),'moss');for(const g of m.grids.slice(-1))g.o[1]=-.02;const e=i===NL-1?0:Math.min(W*.57,1.25);f(-W-.8,e?-e:0,'moss');f(e||0,W+.8,'moss');if(e)f(-e,e,'trail');for(const g of m.grids)g.o[1]+=(i+1)*.004;cut('F');return out});
  {const m=World('column');tree(m,0,0,.56,0xffe0f0);for(let k=0;k<5;k++)card(m,Math.cos(k*1.26)*.62,-.05,Math.sin(k*1.26)*.62,.55,.45,k*1.26+1.57,'fern');w.column=bake(m,B)}
  const legF=(c,i)=>{let h=left((c.b+2)%4),x=c.x*MC,z=c.z*MC;for(let k=0;k<i;k++){x+=DIR[h][0]*LL[k];z+=DIR[h][1]*LL[k];h=left(h)}return{x,z,h}};
  const legM=f=>M4.mul(M4.tr(f.x,0,f.z),M4.ry((f.h+2)*Math.PI/2));
  const legCols=(c,i)=>{const f=legF(c,i),W=legW(i)/2,g=(x0,a,x1,b)=>{const[u,v]=DIR[(f.h+2)%4],q=(x,z)=>[f.x+u*z+v*x,f.z+v*z-u*x],A=q(x0,a),C=q(x1,b);return{b:[Math.min(A[0],C[0]),0,Math.min(A[1],C[1]),Math.max(A[0],C[0]),40,Math.max(A[1],C[1])]}};
    return[g(W,-end(i)-1.5,W+1.5,z0(i)),g(-W-(i<NL-1?0:1.5),-end(i)-1.5,W+1.5,-end(i)),g(-W-Math.max(thick(i),.6),inner(i),-W,z0(i))]};
  const legPos=(c,i,p)=>{const f=legF(c,i);return(p[0]-f.x)*DIR[f.h][0]+(p[2]-f.z)*DIR[f.h][1]};

  // ---- crossings. k[d] is a crossing, 'stair', 'grove' or 'spiral'
  const cell=(x,z,b)=>{const L=left((b+2)%4),o=[1,2,3].map(i=>(b+i)%4).filter(d=>d===L||Math.random()>.25);if(o.length<2)o.push([1,2,3].map(i=>(b+i)%4).find(d=>d!==L));return{x,z,b,o,k:{},s:Math.random()*64|0}};
  const turn=(c,d,b,e)=>{const[u,v]=DIR[d],q=(x,z)=>[c.x*MC+u*z+v*x,c.z*MC+v*z-u*x],A=q(b[0],b[2]),C=q(b[3],b[5]);return Object.assign({b:[Math.min(A[0],C[0]),b[1],Math.min(A[1],C[1]),Math.max(A[0],C[0]),b[4],Math.max(A[1],C[1])]},e)};
  const cols=c=>{const X=c.x*MC,Z=c.z*MC,o=[];for(const a of[-1,1])for(const b of[-1,1])o.push({b:[X+(a>0?HW:-MC/2),0,Z+(b>0?HW:-MC/2),X+(a>0?MC/2:-HW),40,Z+(b>0?MC/2:-HW)]});
    for(let d=0;d<4;d++)if(d!==c.b&&!c.o.includes(d))o.push(turn(c,d,[-HW,0,HW,HW,40,MC/2]));return o};
  const stairCols=(F,o)=>{const t=(b,e)=>o.push(turn({x:F.x/MC,z:F.z/MC},F.b,b,e));for(let i=0;i<16;i++)t([-.95,0,11+i*.28,.95,.2*(i+1),11+(i+1)*.28+.01],{stair:1});t([-.95,0,15.48,.95,3.2,17],{stair:1});
    t([HW,0,MC/2,HW+2,40,18]);t([-HW-2,0,MC/2,-HW,40,18]);t([.95,0,11,HW,40,18]);t([-HW,0,11,-.95,40,18]);t([.5,3.2,16.05,1,40,18]);t([-1,3.2,16.05,-.5,40,18]);t([-1,0,17,1,40,18])};
  // The stair. It stands in the corridor you are walking down, a few steps behind you, and keeps up with you whenever
  // your back is turned. lane: corridor from crossing o toward d; everything before K metres along it is stair.
  const laneF=l=>({x:l.o.x*MC+DIR[l.d][0]*(l.K+MC/2),z:l.o.z*MC+DIR[l.d][1]*(l.K+MC/2),b:(l.d+2)%4});
  const inLane=(o,d,p)=>(p[0]-o.x*MC)*DIR[d][0]+(p[2]-o.z*MC)*DIR[d][1];
  const laneNear=()=>{const l=w.lane,c=w.cur;if(!l||w.at==='grove')return false;if(l.to==='spiral')return w.at==='cell'?c===l.o:w.j<4;if(w.at==='spiral')return l.to===c&&w.j<4;return c===l.o||c===l.to||Object.values(c.k).includes(l.to)};
  const cells=()=>{ // which crossings are there to be seen
    const c=w.cur,l=laneNear()?w.lane:null,o=new Set();if(w.at==='spiral'){if(w.j<4)o.add(c)}else if(l&&c===l.o){o.add(c);if(l.to!=='spiral')o.add(l.to)}
    else{o.add(c);for(const d in c.k)if(typeof c.k[d]==='object')o.add(c.k[d])}
    if(l){if(l.K<9)o.add(l.o);else o.delete(l.o);if(l.to==='spiral'&&l.K>9)o.delete(l.o)}return o};
  const refresh=()=>{const c=w.cur,l=laneNear()?w.lane:null;let o=[];for(const k of cells())o=o.concat(cols(k));
    if(w.at==='spiral'){o.push(...legCols(c,w.j-1));if(w.j<NL)o.push(...legCols(c,w.j))}else if(Object.values(c.k).includes('spiral'))o.push(...legCols(c,0));
    if(l){const F=laneF(l);stairCols(F,o);if(w.door){const a=F.b*Math.PI/2;reframe(w.door,M4.mul(M4.mul(M4.tr(F.x,0,F.z),M4.ry(a)),M4.mul(M4.tr(0,3.2,16.2),M4.ry(Math.PI))),a+Math.PI);link(w.door,w.door.to);link(w.door.to,w.door)}}
    w.fixed=o};
  w.laneNear=laneNear;
  const follow=()=>{ // only while no part of what changes can be in view
    if(game.p[1]>.15)return;   // nor while you are standing on it
    const c=w.cur,p=game.p,asp=R.w/R.h||1.8,hf=Math.atan(Math.tan(frame.fov/2||.65)*asp),f=[-Math.sin(game.yaw),-Math.cos(game.yaw)];
    const away=d=>Math.abs(game.pitch)<.55&&f[0]*DIR[d][0]+f[1]*DIR[d][1]>Math.cos(clamp(110/57.3-hf-.16-Math.abs(game.pitch)*.35,.12,1));
    let o,d,to,max=MC-HW-.4;
    if(w.at==='spiral'){if(w.j!==1||legPos(c,0,p)<8)return;o=c;d=left((c.b+2)%4);to='spiral';max=LL[0]-LW[1]/2-.4}
    else{const X=p[0]-c.x*MC,Z=p[2]-c.z*MC;d=[0,1,2,3].find(q=>X*DIR[q][0]+Z*DIR[q][1]>4.1);
      if(d===undefined||d===c.b){const q=c.k[c.b];if(typeof q!=='object')return;o=q;d=(c.b+2)%4;to=c}   // still coming in, or standing in the crossing
      else{if(!c.o.includes(d))return;o=c;to=c.k[d];if(to!=='spiral'&&typeof to!=='object')return}}
    if(o.k&&o.k[o.b]==='grove'&&!w.lane&&inLane(o,d,p)<4.1)return;
    const l=w.lane,t=inLane(o,d,p);let K=Math.min(max,t-1.5);const same=l&&l.o===o&&l.d===d;if(K<HW+.3||(same&&K<l.K+.12)||!away(d))return;
    if(!same&&Math.hypot(...[X_(p,o,d)])>HW)return;
    w.lane={o,d,to,K};if(o.k[o.b]==='grove')o.k[o.b]='gone';refresh()};
  const X_=(p,o,d)=>(p[0]-o.x*MC)*DIR[d][1]-(p[2]-o.z*MC)*DIR[d][0];
  w.enter=(c,from)=>{
    if(from&&c.k[c.b]===from)c.n=c.b===(left((from.b+2)%4)+2)%4?(from.n||0)+1:0;
    w.cur=c;w.at='cell';const L=left((c.b+2)%4);for(const d of c.o)if(!c.k[d]){if(d===L&&c.n>=3)c.k[d]='spiral';else{const k=c.k[d]=cell(c.x+DIR[d][0],c.z+DIR[d][1],(d+2)%4);k.k[k.b]=c}}refresh();
    if(from&&w.al&&w.al.st==='wait'&&typeof state!=='undefined'&&state.stage>0&&!state.calmed&&--w.hunt<=0){const h=(c.b+2)%4,ds=c.o.filter(d=>typeof c.k[d]==='object');if(ds.length){const d=ds.includes(h)?h:ds[0],k=c.k[d];w.hunt=3+Math.random()*3;Object.assign(w.al,{st:'hunt',at:'out',cell:k,p:[k.x*MC,k.z*MC],face:undefined,j:0,open:0,mad:0,tilt:0})}}};   // out there ahead of you, still inside the mist
  w.reset=()=>{const c=cell(0,0,0);c.o=[1,2,3];c.n=0;c.k[0]='grove';w.lane=null;w.at='cell';w.hunt=2;w.enter(c);w.at='grove';if(typeof sendHome!=='undefined')for(const k in loose)if(loose[k].w===w)sendHome(k);for(const t of reaches)t.e=0,t.on=false;w.next=4;w.crumbs=[];w.leaf=null;if(state.burnt)w.next=1e9;w.al={st:state.burnt?'melt':state.calmed?(typeof journal!=='undefined'&&journal.has[2]?'gone':'calm'):'wait',t:state.burnt?99:0,open:0,mad:0,p:[0,0],y:0}};

  // ---- what lives above the mist. You never see it, only what it lets down
  const reaches=[0,1,2,3].map(i=>({i,on:false,x:0,z:0,e:0,go:0,t:0,full:1}));w.reaches=reaches;
  const spots=p=>{const c=w.cur,o=[];if(w.at!=='cell')return o;for(const d of c.o)if(c.k[d]!=='spiral')for(const r of[4.4,6.5,9,12,15])o.push([c.x*MC+DIR[d][0]*r,c.z*MC+DIR[d][1]*r]);return o.filter(q=>{const D=Math.hypot(q[0]-p[0],q[1]-p[2]);if(w.lane&&inLane(w.lane.o,w.lane.d,[q[0],0,q[1]])<w.lane.K+2)return false;return D>5.2&&D<14&&!reaches.some(t=>t.on&&Math.hypot(t.x-q[0],t.z-q[1])<6)})};
  const TOP=12;
  const mapIn=(p,out)=>{const al=w.al0;if(out)carry(true); // island middle <-> maze grove, turned so that you always walk away from where you came in
    const a=w.al0,g=game;if(!out){const q=toIsl(p);w.al0=Math.atan2(q[0],q[1]);const t=boat.h-w.al0,c=Math.cos(w.al0),s=Math.sin(w.al0);g.p=[q[0]*c-q[1]*s,p[1]-.72,q[0]*s+q[1]*c+GZ];g.yaw+=t;g.v=M4.dir(M4.ry(t),g.v);g.w=maze;w.at='grove';w.vol.E=MIST;w.r0=SWAP;carry(false)}
    else{const x=p[0],z=p[2]-GZ,c=Math.cos(a),s=Math.sin(a),b=fromIsl(x*c+z*s,z*c-x*s),t=a-boat.h;g.p=[b[0],p[1]+.72,b[1]];g.yaw+=t;g.v=M4.dir(M4.ry(t),g.v);g.w=ocean}};
  // things left lying among the trees cross over with you
  const carry=out=>{const c=Math.cos(w.al0),s=Math.sin(w.al0);for(const k in loose){const L=loose[k];if(!isLoose(k))continue;
    if(!out&&L.w===ocean&&L.isl&&Math.hypot(L.p[0],L.p[2])<10.3)Object.assign(L,{w:maze,at:'grove',isl:false,cell:w.cur,p:[L.p[0]*c-L.p[2]*s,L.p[1]-.72,L.p[0]*s+L.p[2]*c+GZ],yaw:L.yaw-w.al0});
    else if(out&&L.w===maze&&L.at==='grove'){const x=L.p[0],z=L.p[2]-GZ;Object.assign(L,{w:ocean,isl:true,p:[x*c+z*s,L.p[1]+.72,z*c-x*s],yaw:L.yaw+w.al0})}}};
  w.cells=cells;w.inLane=inLane;
  w.al0=0;w.mapIn=mapIn;
  w.bound=p=>{if(w.at!=='grove')return;const q=[p[0],p[2]-GZ];{const c=Math.cos(w.al0),s=Math.sin(w.al0),i=[q[0]*c+q[1]*s,q[1]*c-q[0]*s];pushTrees(i);q[0]=i[0]*c-i[1]*s;q[1]=i[0]*s+i[1]*c}
    const r=Math.hypot(...q);if(r>10.3){if(q[1]<0&&Math.abs(q[0])<HW)q[0]=clamp(q[0],-HW+.25,HW-.25);else{q[0]*=10.3/r;q[1]*=10.3/r}}p[0]=q[0];p[2]=q[1]+GZ};
  w.tick=dt=>{
    if(game.w!==w)return;const p=game.p,c=w.cur;
    if(w.at==='grove'){const x=p[0],z=p[2]-GZ,r=Math.hypot(x,z);w.vol.E=clamp(MIST+Math.max(0,r-SWAP-.1)*1.9,MIST,16);if(r>SWAP+.1&&w.r0<=SWAP+.1&&z>0){w.r0=9;mapIn(p,true);ocean.pre();return}w.r0=r;if(p[2]<MC/2){w.at='cell';refresh()}}
    else if(w.at==='cell'){w.vol.E=16;const dx=p[0]-c.x*MC,dz=p[2]-c.z*MC;for(const d in c.k)if(dx*DIR[d][0]+dz*DIR[d][1]>MC/2){const k=c.k[d];if(k==='grove'){w.at='grove';w.r0=9}else if(k==='spiral'){w.at='spiral';w.j=1;refresh()}else if(typeof k==='object')w.enter(k,c);break}}
    else{ // on the spiral you are always near some corner j, with leg j-1 behind it and leg j ahead
      if(w.j<NL&&legPos(c,w.j,p)>LL[w.j]/2&&w.j<NL-1){w.j++;refresh()}
      else if(w.j===1){if(legPos(c,0,p)<MC/2){w.at='cell';refresh()}}else if(legPos(c,w.j-1,p)<LL[w.j-1]/2){w.j--;refresh()}}
    follow();if(typeof keepLoose!=='undefined')keepLoose();
    // reaching down
    w.next-=dt;if(w.next<0){const o=spots(p),t=reaches.find(t=>!t.on);w.next=.8;if(o.length&&t){const f=[-Math.sin(game.yaw),-Math.cos(game.yaw)];o.sort((a,b)=>((b[0]-p[0])*f[0]+(b[1]-p[2])*f[1])-((a[0]-p[0])*f[0]+(a[1]-p[2])*f[1])+(Math.random()-.5)*7);
      Object.assign(t,{on:true,hurt:0,x:o[0][0],z:o[0][1],e:0,go:1,t:3.5+Math.random()*3.5,full:Math.random()<.62?1:.45+Math.random()*.2,s:Math.random()*99});w.next=3+Math.random()*5;sfx.groan(.6)}}
    {const h=holding(),L=isLeg(h)&&loose[h];if(L&&L.lit>0)for(const t of reaches)if(t.on&&t.go&&Math.hypot(t.x-p[0],t.z-p[2])<9){t.go=0;t.hurt=1;sfx.yelp(.35)}}   // they do not like fire
    for(const t of reaches)if(t.on){const D=Math.hypot(t.x-p[0],t.z-p[2]);if(t.go&&D<3&&t.e<.93)t.go=0;   // it shies off rather than land on you
      const was=t.e;if(t.go)t.e=Math.min(t.full,t.e+dt*(t.e<.6?.42:.6));else t.e-=dt*(t.hurt?2.2:.5);if(t.e>=t.full){t.t-=dt;if(t.t<0)t.go=0}
      if(was<.8&&t.e>=.8){sfx.slap(Math.max(0,1-D/20));state.shake=Math.max(state.shake,.35*(1-D/16))}if(t.e<=0)t.on=false}
    w.cols=w.fixed.concat(reaches.filter(t=>t.on&&t.e>.7).map(t=>({b:[t.x-1.95,0,t.z-1.95,t.x+1.95,30,t.z+1.95],foot:1})));
    alienTick(dt);
  };
  const LA=[.66,.6,.8],LS=[.5,.5,.46],LD=[.1,1,.3];
  const tube=prop(m=>{const S=7;for(let i=0;i<S;i++){const q=(a,t)=>[Math.cos(a/S*6.283),t,Math.sin(a/S*6.283)],a=(i+.5)/S*6.283;quad(m,q(i,0),q(i+1,0),q(i+1,1.06),q(i,1.06),{t:'tent',uv:[i*.29,0]},[Math.cos(a),0,Math.sin(a)])}for(const g of m.grids)g.uv=g.uv.map((u,i)=>[u[0],i>1?.75:0])},LA,LS,LD);
  const bead=prop(m=>blob(m,0,0,0,1,1,1,{t:'tent',lump:.15},7,5),LA,LS,LD);
  w.drawReach=(t,d)=>{const T=T0();for(let k=0;k<4;k++){
      const len=t.e*16.5-k*.5,N=20,pts=[],ph=k*1.62+t.s,R=[.74,.5,.42,.32][k];if(len<3)continue;
      for(let i=0;i<=N;i++){const a=2.5+(len-2.5)*Math.pow(i/N,.8),f=i/N,rad=R*(1-f*.86)+.03;if(a<TOP-.2){const y=TOP-a,s=Math.min(1,a/9);pts.push([t.x+(Math.sin(T*.9+a*.55+ph)*.42+Math.cos(ph)*.55*(1-a/TOP))*s,y,t.z+(Math.cos(T*.75+a*.5+ph)*.42+Math.sin(ph)*.55*(1-a/TOP))*s,rad])}
        else{const g=a-TOP+.2,q=ph+g*1.15+Math.sin(T*1.3+g+ph)*.28,o=Math.min(1.75,.35+g*.42),b=Math.min(1,g/1.2),l=pts.l=pts.l||pts[pts.length-1].slice();pts.push([l[0]*(1-b)+(t.x+Math.cos(q)*o)*b,rad*.8+Math.max(0,Math.sin(T*2.1+g*2.2+ph))*.42*Math.max(0,g-1.4)*.4+Math.max(0,.2-g*.3),l[2]*(1-b)+(t.z+Math.sin(q)*o)*b,rad])}}
      for(let i=0;i<N;i++){const a=pts[i],b=pts[i+1];d(tube,span(a,b,(a[3]+b[3])/2));if(i&&i%2===0)d(bead,mat(M4.tr(a[0],a[1],a[2]),M4.sc(a[3]*1.12,a[3]*1.12,a[3]*1.12)))}}};
  w.draw=(d,cam,see,_,fade,hull,clip)=>{
    const c=w.cur,one=c=>{const M=(q,m)=>d(m,M4.mul(M4.tr(c.x*MC,0,c.z*MC),M4.ry(q*Math.PI/2)));for(let q=0;q<4;q++)M(q,w.corner[(c.s>>q*2&3)%3]);for(let q=0;q<4;q++)if(q!==c.b&&!c.o.includes(q))M(q,w.plug[c.s>>q&1])},leg=(i,k='REIF')=>{if(i>=0&&i<NL)for(const q of k)d(w.legs[i][q],legM(legF(c,i)))};
    const ln=laneNear()?w.lane:null,lp=(q,k)=>{const D=DIR[ln.d];return[D[0]*q,0,D[1]*q,-(D[0]*ln.o.x*MC+D[1]*ln.o.z*MC+k)*q]},cs=cells(),mine=k=>ln&&(k===ln.o||k===ln.to);
    const stairs=side=>{if(!ln)return;const F=laneF(ln),S=M4.mul(M4.tr(F.x,0,F.z),M4.ry(F.b*Math.PI/2));clip(lp(-1,ln.K),side);d(w.stub,S);d(w.stair,S);clip(null)};
    if(w.at==='spiral'){// corridors two apart can lie across each other. A ray that passes the middle block on one side never meets one that
      // passes it on the other, so each is shown only on its own side of the line from the eye through the block
      const j=w.j,f=legF(c,j),b=legF(c,j-1),u=DIR[f.h],v=DIR[b.h],D=Math.min(LL[j-1],LL[j+1]||LL[j-1])/2,C=[f.x+u[0]*LL[j]/2-v[0]*D,f.z+u[1]*LL[j]/2-v[1]*D],n=[C[1]-cam[2],cam[0]-C[0]],s=n[0]*(u[0]+v[0])+n[1]*(u[1]+v[1])>0?-1:1,P=q=>[n[0]*q,0,n[1]*q,-(n[0]*cam[0]+n[1]*cam[2])*q];
      w.sideB=P(s);w.side=P(-s);const q=[u[0],0,u[1],-(u[0]*f.x+u[1]*f.z)-LL[j]/2],q2=[-v[0],0,-v[1],v[0]*f.x+v[1]*f.z-LL[j-1]/2];w.fore=q;w.back2=j>2?q2:null;
      const l0=ln&&ln.to==='spiral'?lp(1,ln.K-1):null,S=i=>i<j-1?clip(P(s),i<j-2&&i>=0?q2:i===0?l0:null):i===0?clip(l0):i>j?clip(w.side,q):clip(null);for(let i=j-3;i<=j+2;i++){S(i);leg(i,'F')}   // floors in one fixed order
      clip(null);if(j>1)leg(j-2,'E');for(let i=j-3;i<=j+2;i++){S(i);leg(i,i===j-3?(j>5?'RE':'E'):i===j+2?(j>5?'RE':'R'):'REI')}if(j<4)for(const k of cs){clip(j>1?P(s):null,mine(k)?lp(1,ln.K-1):null);one(k)}if(j<4)stairs(j>1?P(s):null);clip(null);if(j>3){const f=legF(c,5),a=DIR[f.h],b=DIR[left(f.h)];d(w.column,M4.tr(f.x+(a[0]+b[0])*1.85,0,f.z+(a[1]+b[1])*1.85))}}
    else{for(const k of cs){if(mine(k))clip(lp(1,ln.K-1));one(k);clip(null)}stairs(null);for(const e in c.k){const k=c.k[e];if(k==='grove'){d(w.ring,M4.tr(0,0,GZ));d(ocean.grove,M4.mul(M4.tr(0,0,GZ),M4.ry(-w.al0)))}else if(k==='spiral'&&(!ln||c!==ln.o||ln.to==='spiral')){if(ln&&ln.to==='spiral')clip(lp(1,ln.K-1));leg(0);leg(1);clip(null)}}}
    drawLoose(w,d);
    for(const t of reaches)if(t.on&&Math.hypot(t.x-cam[0],t.z-cam[2])<17)w.drawReach(t,d);
    {const l=w.leaf;if(l){if(l.at==='spiral'&&w.at==='spiral'&&l.cell===c){const e=l.j-w.j;if(e>=-3&&e<=1){if(e===-3)clip(w.sideB,w.back2);else if(e===-2)clip(w.sideB);else if(e===1)clip(w.side,w.fore);d(pageM,leafMat());clip(null)}}else if(l.at==='cell'&&cs.has(l.cell)&&(w.at==='cell'||w.at==='spiral'&&w.j<4)){clip(w.at==='spiral'&&w.j>1?w.sideB:null);d(pageM,leafMat());clip(null)}}}
    {const a=w.al;if(w.at==='spiral'&&a.at===c||a.st==='chase'||a.at==='out'){const ld=a.st==='lead'||a.st==='melt',aj=ld||a.st==='chase'||a.at==='out'?a.j:NL-1,k=w.at==='spiral'?w.j:0;if(aj>=k-(ld?3:2)&&aj<=k+1){if(aj===k+1&&k)clip(w.side,w.fore);else if(ld&&k&&aj===k-3)clip(w.sideB,w.back2);else if(ld&&k&&aj===k-2)clip(w.sideB);drawAlien(d,cam);clip(null)}}}};

  // ---- the one at the middle
  w.legF=legF;w.legPos=legPos;w.NL=NL;w.LL=LL;
  w.al={st:'wait'};w.r0=9;w.at='grove';w.reset();
})();

// ---------- how the places are sewn together ----------
portalPair(ocean,[0,-2.6,2.9],Math.PI,house,[0,0,-.9],0,[DOOR],DOOR);
{const low=c=>c[1]<3.4||state.hatch>.05;
 portalPair(house,[0,0,4.1],Math.PI,field,[0,0,4.1],0,[DOOR,...WINF],DOOR)[0].on=low;
 portalPair(house,[0,0,-4.1],0,deep,[0,0,-4.1],Math.PI,WINB,null)[0].on=low;portals.find(p=>p.world===house&&p.to.world===ocean).on=low;
 oneWay(house,[5.5,3.2,0],-Math.PI/2,field,[2.95,3.2,2.6],Math.PI/2,[[-.75,1,.75,2.15]],null)[0].on=c=>c[1]>3||state.hatch>.05}
// The doors into the attic close behind you, but never while you are looking: until then the way back is a real opening
const linger={o:null};
function wayIn(a,p,y){const[A,B]=portalPair(a,p,y,house,[-5.42,3.2,0],Math.PI/2,[[-.5,0,.5,2.1]],[-.5,0,.5,2.1]);B.on=()=>linger.o===B;return A}
function seam(po,from){if(po===linger.o){linger.o=null;return}if((from===maze||inPit(from))&&game.w===house){if(linger.o)shutIt();linger.o=po.to}}
function shutIt(){const w=linger.o.to.world;linger.o=null;state.ashore=false;if(w===maze)maze.reset()}
function lingerTick(){const o=linger.o;if(!o)return;const p=game.p,by=p[1]>3&&Math.hypot(p[0]-o.p[0],p[2]-o.p[2])<1.5;if(game.w!==house||(!by&&!inView([o.p[0],o.p[1]+1.05,o.p[2]],1.7)))shutIt()}
maze.door=wayIn(maze,[0,3.2,16.2],Math.PI);
maze.door.on=()=>maze.laneNear()&&(maze.at==='cell'||maze.j<3);maze.door.to.dimCol=[.36,.66,.64];maze.door.dimCol=[.36,.66,.64];
maze.door.dim=z=>{const u=clamp((z-5.6)/10.4,0,1);return Math.max(1-Math.exp(-Math.pow(z*.7/16,1.6)),u*u*(3-2*u))};
maze.reset();ocean.pre([0,0,0]);
