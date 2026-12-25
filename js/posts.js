'use strict';
// ================= THREE POSTS =================
// Three stone posts stand on the island below, and can be pushed. Any two that are about a door's width apart have a tear hanging
// between them, and what is on the far side of a tear is not what is behind it. All the places share one set of coordinates, so
// going through is only ever a change of world, never of position: walk once round a post and you are somewhere else.
//   posts 0+1: the three sheets of the island, one after another and round again
//   post 2 with either: the place he hid
const PR=.5,PC=.45,PTALL=4.8,POST0=[[-1.5,3.15],[.95,4.1],[-3.6,-3.9]],TW=1.0,DEN=[-6.65,-5.45],DENA=Math.atan2(-DEN[0],-DEN[1]);
const posts=POST0.map(p=>({p:[...p],lean:0,mv:0,go:null,hot:0}));
const postM=[0,1,2].map(v=>prop(p=>{const N=12,R=[[-.6,.5],[.12,.5],[.18,.47],[1.3,.468],[1.36,.485],[1.5,.485],[1.56,.465],[3.2,.46],[3.27,.49],[3.45,.49],[3.52,.46],[PTALL-.3,.45],[PTALL,.36]],q=(i,j)=>{const a=i/N*6.283,r=R[j][1]*(1+(j>10?.10*(rnd(i%N,v,771)-.5):0));return[Math.cos(a)*r,R[j][0]+(j===12?(rnd(i%N,v,772)-.5)*.34:0),Math.sin(a)*r]};
  for(let j=0;j<R.length-1;j++)for(let i=0;i<N;i++){const a=(i+.5)/N*6.283;quad(p,q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),{t:'stone',c:j===4||j===8?[0xff9060,0xff9060,0x70a8ff][v]:0xc0a8b0,uv:[i*.26,R[j][0]*.5]},[Math.cos(a),.05,Math.sin(a)])}
  for(let i=0;i<N;i++)quad(p,q(i,12),q(i+1,12),[0,PTALL-.05,0],[0,PTALL-.05,0],{t:'stone',c:0x907c88},[0,1,0]);
  // on the third: how tall two boys were, year after year. One of them stops
  if(v===2)for(const[a,ys,c]of[[.35,[.78,.88,.97,1.06],0xfff0d0],[.75,[.95,1.05,1.14,1.22],0xfff0d0]])for(let k=0;k<ys.length;k++){const n=[Math.sin(a),0,Math.cos(a)],t=[n[2],0,-n[0]],r=.482,w=.055+.02*(k%2);quad(p,[n[0]*r-t[0]*w,ys[k],n[2]*r-t[2]*w],[n[0]*r+t[0]*w,ys[k],n[2]*r+t[2]*w],[n[0]*r+t[0]*w,ys[k]+.018,n[2]*r+t[2]*w],[n[0]*r-t[0]*w,ys[k]+.018,n[2]*r-t[2]*w],{t:'white',c,glow:.9},n)}},[.66,.56,.62],[.62,.40,.30],[-.4,.45,.6]));
const postAt=i=>mat(M4.tr(posts[i].p[0],hB(...posts[i].p),posts[i].p[1]),M4.rz(posts[i].lean*.02));
// ---- the tear. Its sides are hidden in the posts; its top is ragged
const tearH=x=>3.0+1.2*Math.pow(Math.max(0,1-Math.abs(2*x)),.8);
const tearP=(()=>{const n=16,P=[];for(let i=0;i<=n;i++){const x=i/n-.5;P.push([x,tearH(x)+(i&&i<n?(rnd(i,5,773)-.5)*.42:0)])}return P})();
const tearMesh=(()=>{const v=[];for(let i=0;i<tearP.length-1;i++){const[a,h]=tearP[i],[b,k]=tearP[i+1];v.push(a,-1.6,0,b,-1.6,0,b,k,0,a,-1.6,0,b,k,0,a,h,0)}return posMesh(v)})();
const tearRim=prop(p=>{for(let i=0;i<tearP.length-1;i++){const[a,h]=tearP[i],[b,k]=tearP[i+1];quad(p,[a,h-.02,0],[b,k-.02,0],[b,k+.03,0],[a,h+.03,0],{t:'white',c:0xffe8c0,glow:1.7},[0,0,1])}});
const DOORS=[[0,1],[0,2],[1,2]].map((ab,co)=>({ab,co,e:0,gap:9,F:M4.id(),m:[0,0],n:[0,1],yaw:0,faces:[]}));
const trail={last:hell,t:0,side:[0,0,0],was:null};
const mkFace=(D,w,s)=>{const o={world:w,F:M4.id(),Fi:M4.id(),S:M4.id(),M:I4,yaw:0,dyaw:0,n:[0,0,1],p:[0,0,0],rects:[[-.5,-1.6,.5,4.5]],walk:null,mesh:tearMesh,co:D.co,s,to:null,on:()=>D.e>.004};portals.push(o);D.faces.push(o);return o};
for(const D of DOORS)for(const w of D.co?PITS:SHEETS)for(const s of[1,-1])mkFace(D,w,s);
// what lies beyond side s of doorway D in world w
const beyondOf=(co,w,s)=>co===0?(w===hide?null:SHEETS[(SHEETS.indexOf(w)+(s>0?1:2))%3]):w===hide?trail.last:hide;
for(const D of DOORS)for(const o of D.faces)Object.defineProperty(o,'to',{get:()=>{const w=beyondOf(D.co,o.world,o.s);return D.faces.find(q=>q.world===w&&q.s===-o.s)}});
// the third post holds one tear only, with whichever of the others is nearer: two in a row would lead straight back out
let third=1;const thirdK=[1,1,0];
function setDoors(dt=9){const g=i=>{const[a,b]=DOORS[i].ab.map(i=>posts[i].p);return Math.hypot(a[0]-b[0],a[1]-b[1])};if(g(3-third)<g(third)-.3)third=3-third;for(const i of[1,2])thirdK[i]+=clamp((i===third?1:0)-thirdK[i],-dt*2.4,dt*2.4);
  for(const D of DOORS){const[a,b]=D.ab.map(i=>posts[i].p),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,y=Math.atan2(-dz,dx);D.gap=l-2*PC;D.e=(1-E3_((D.gap-1.95)/.95))*E3_(thirdK[D.co]);if(D.gap<.006)D.e=0;D.m=[(a[0]+b[0])/2,(a[1]+b[1])/2];D.yaw=y;D.n=[Math.sin(y),Math.cos(y)];
    const F=mat(M4.tr(D.m[0],hB(...D.m),D.m[1]),M4.ry(y)),S=M4.sc(D.gap+.3,Math.max(D.e,.001),1),G=mat(F,M4.ry(Math.PI));D.S=S;D.F=F;for(const o of D.faces){reframe(o,o.s>0?F:G,o.s>0?y:y+Math.PI);o.S=S}}}
const rel=(D,p)=>{const x=p[0]-D.m[0],z=p[p.length-1]-D.m[1];return{z:x*D.n[0]+z*D.n[1],x:x*D.n[1]-z*D.n[0]}};
const inTear=(D,x,y)=>D.e>0&&Math.abs(x)<D.gap/2+.15&&y<tearH(clamp(x/(D.gap+.3),-.5,.5))*D.e;
setDoors();

// ---- pushing. Lean on a post and it grinds along; a click is one good shove
const PMAX=5.6,hard=(p,i)=>{ // where post i may stand
  const r=Math.hypot(...p);if(r>PMAX){p[0]*=PMAX/r;p[1]*=PMAX/r}for(const[x,z,R]of BCOL){const dx=p[0]-x,dz=p[1]-z,l=Math.hypot(dx,dz)||1e-3,m=R+PR+.02;if(l<m){p[0]=x+dx/l*m;p[1]=z+dz/l*m}}
  posts.forEach((q,j)=>{if(j===i)return;const dx=p[0]-q.p[0],dz=p[1]-q.p[1],l=Math.hypot(dx,dz)||1e-3;if(l<2*PC){p[0]=q.p[0]+dx/l*2*PC;p[1]=q.p[1]+dz/l*2*PC}});return p};
function shift(i,dx,dz){const P=posts[i],a=[...P.p],p=hard(hard([P.p[0]+dx,P.p[1]+dz],i),i),m=Math.hypot(p[0]-a[0],p[1]-a[1]);if(m<1e-6||m>.2)return 0;P.p=p;P.mv+=m;return m}
let grindT=0;
function leanOn(p){const own=p===game.p;for(let i=0;i<3;i++){const P=posts[i],dx=P.p[0]-p[0],dz=P.p[1]-p[2],l=Math.hypot(dx,dz)||1e-3,m=PR+RAD;if(l>=m)continue;
    if(own){const v=Math.hypot(game.v[0],game.v[2])||1e-3,vx=game.v[0]/v,vz=game.v[2]/v,c=(vx*dx+vz*dz)/l;P.press=v>.8&&c>.6?(P.press||0)+1:0;
      if(P.press>14){const o=Math.min((m-l)/c,1.35/120);shift(i,vx*o,vz*o);   // it goes the way you walk, and you stay square behind it
        const ex=P.p[0]-p[0],ez=P.p[1]-p[2],al=ex*vx+ez*vz,la=ex*vz-ez*vx,need=Math.sqrt(Math.max(0,m*m-la*la))-al;if(need>0&&need<.2){p[0]-=vx*need;p[2]-=vz*need}
        const j=clamp(la,-.25/120,.25/120);p[0]+=vz*j;p[2]-=vx*j}}
    const ex=p[0]-P.p[0],ez=p[2]-P.p[1],k=Math.hypot(ex,ez)||1e-3;if(k<m){p[0]=P.p[0]+ex/k*m;p[2]=P.p[1]+ez/k*m}}}
for(const w of PITS)for(let i=0;i<3;i++)w.inter.push({get b(){const p=posts[i].p,y=hB(...p);return[p[0]-PR,y,p[1]-PR,p[0]+PR,y+2.2,p[1]+PR]},low:1.2,draw:d=>d(postM[i],postAt(i)),act(){const P=posts[i],dx=P.p[0]-game.p[0],dz=P.p[1]-game.p[2],l=Math.hypot(dx,dz)||1;P.go={x:dx/l,z:dz/l,t:0};sfx.shove(1);state.shake=Math.max(state.shake,.12)}});

// ---- him. He has a page and does not want to be found with it
const him={};
const seatSide=D=>rel(D,PQ).z>0?1:-1;
const doorOK=()=>{const D=DOORS[0];return D.gap>.5&&D.gap<2.5&&D.e>.62};
function pitReset(){if(state.given)return;posts.forEach((q,i)=>{q.p=[...POST0[i]];q.go=null;q.mv=0;q.lean=0;q.press=0});setDoors();Object.assign(him,{w:0,p:[...PQ],yaw:PDA,st:'sit',t:0,ph:0,run:0,path:[],kneel:0,side:0,stuck:0,look:0});trail.last=hell;trail.t=0}
pitReset();
const farSpot=s=>{const D=DOORS[0],q=[game.p[0],game.p[2]];let best=null,bv=-1e9;for(let i=0;i<24;i++){const a=i/24*6.283,p=[Math.sin(a)*8.6,Math.cos(a)*8.6],r=rel(D,p);if(r.z*s<2.2)continue;const v=Math.min(9,Math.hypot(p[0]-q[0],p[1]-q[1]))-Math.abs(Math.hypot(p[0]-D.m[0],p[1]-D.m[1])-7)*.6-(BCOL.some(([x,z,R])=>Math.hypot(p[0]-x,p[1]-z)<R+.8)?6:0);if(v>bv){bv=v;best=p}}return best||[D.m[0]+D.n[0]*s*6,D.m[1]+D.n[1]*s*6]};
function flee(){ // round the corner of a post, if he has to, then in at the front and out where you are not
  const D=DOORS[0],r=rel(D,him.p),at=(x,z)=>[D.m[0]+D.n[1]*x+D.n[0]*z,D.m[1]-D.n[0]*x+D.n[1]*z],h=D.gap/2;him.path=[];
  // always in from the side you land on and out of the other, so going round a post after him is always one place further
  if(r.z>-.4){const pr=rel(D,game.p),k=Math.abs(pr.x)<.6?(r.x>0?1:-1):pr.x>0&&r.z*pr.z>0?-1:pr.x<0&&r.z*pr.z>0?1:r.x>0?1:-1,X=k*(h+2*PR+.75);him.path.push(at(X,Math.max(.7,r.z*.35)),at(X,-.75))}
  him.path.push(at(clamp(r.x,-h*.3,h*.3)*.4,-1.4),at(0,-.35),at(0,1.2));him.rest=true;him.st='run';him.stuck=0}
function himTick(dt){const h=him,g=game,here=inPit(g.w)&&SHEETS[h.w]===g.w,dx=g.p[0]-h.p[0],dz=g.p[2]-h.p[1],D=Math.hypot(dx,dz);h.t+=dt;
  const face=(x,z,k=8)=>{const y=Math.atan2(x,z);h.yaw+=Math.atan2(Math.sin(y-h.yaw),Math.cos(y-h.yaw))*Math.min(1,dt*k)};
  if(h.st==='sit'){if(!state.given&&here&&!g.air&&!g.v[1]&&(trail.t+=dt)>1.1){sfx.bone(0);doorOK()?flee():bolt()}else return}
  else if(h.st==='wait'){h.run+=(0-h.run)*Math.min(1,dt*7);face(dx,dz,6);
    if(here){if(!doorOK()){if(h.t>.35){sfx.bone(0);bolt()}}else if(D<4.7)flee()}}
  else if(h.st==='run'||h.st==='bolt'||h.st==='home'){
    const q=h.path[0];if(!q){
      if(h.st==='run'){if(h.rest){h.rest=false;const s=rel(DOORS[0],h.p).z>0?1:-1;h.path=[farSpot(s)];return}h.st='wait';h.t=0;return}
      if(h.st==='bolt'){h.st='caught';h.t=0;return}
      h.st='sit';h.p=[...PQ];h.yaw=PDA;h.run=0;state.yes=0;return}
    const x=q[0]-h.p[0],z=q[1]-h.p[1],l=Math.hypot(x,z),sp=h.st==='home'?3.4:6.3,go=Math.min(l,sp*dt*h.run),a=[...h.p];face(x,z,11);h.run+=(1-h.run)*Math.min(1,dt*7);
    if(l<.12){h.path.shift();return}
    const n=[h.p[0]+x/l*go,0,h.p[1]+z/l*go];if(!(h.st==='home'&&h.path.length<2)){const v=[n[0],n[2]];pushBeach(v);n[0]=v[0];n[2]=v[1]}for(const P of posts){const ex=n[0]-P.p[0],ez=n[2]-P.p[1],k=Math.hypot(ex,ez)||1e-3,m=PR+.26;if(k<m){const tx=-ez/k,tz=ex/k,s=tx*x+tz*z>0?1:-1;n[0]=P.p[0]+ex/k*m+tx*s*go*.8;n[2]=P.p[1]+ez/k*m+tz*s*go*.8}}
    h.p=[n[0],n[2]];const st=Math.hypot(h.p[0]-a[0],h.p[1]-a[1]);h.stuck=st<go*.3?h.stuck+dt:Math.max(0,h.stuck-dt);if(h.stuck>.7){h.stuck=0;h.path.shift()}
    const o=Math.floor(h.ph*2);h.ph+=st/1.55;if(Math.floor(h.ph*2)!==o&&inPit(g.w)){const s=place_(h.p);if(!here)s.d+=5;sfx.rattle(s)}
    if(h.st==='run'&&here){if(D<.95){sfx.bone(0);bolt()}else if(!doorOK()&&rel(DOORS[0],h.p).z<.3&&h.path.length>1){sfx.bone(0);bolt()}}}
  else if(h.st==='caught'){h.run+=(0-h.run)*Math.min(1,dt*8);h.kneel=Math.min(1,h.kneel+dt*1.6);if(here)face(dx,dz,5);if(Math.floor(h.t/2.6)!==Math.floor((h.t-dt)/2.6)&&here)sfx.bone(1)}
  if(h.st==='home')h.kneel=Math.max(0,h.kneel-dt*2);
  // did that take him through?
  const R=rel(DOORS[0],h.p),s=R.z>=0?1:-1;if(h.side&&s!==h.side&&inTear(DOORS[0],R.x,1.2)){h.w=(h.w+(h.side>0?1:2))%3;if(inPit(g.w))sfx.rift(1,place_([DOORS[0].m[0],DOORS[0].m[1]]))}h.side=s}
const place_=p=>{const x=p[0]-game.p[0],z=p[1]-game.p[2],d=Math.hypot(x,z)||.1;return{d,pan:clamp((x*Math.cos(game.yaw)-z*Math.sin(game.yaw))/d*Math.min(1,d/2)*.8,-.85,.85)}};
// nowhere left to go: off to the water's edge, and there he stops
function bolt(){const h=him,q=[game.p[0],game.p[2]];let best=null,bv=-1e9;for(let i=0;i<20;i++){const a=i/20*6.283,p=[Math.sin(a)*8.4,Math.cos(a)*8.4],dq=Math.hypot(p[0]-q[0],p[1]-q[1]),dh=Math.hypot(p[0]-h.p[0],p[1]-h.p[1]),v=Math.min(dq,8)-dh*.5-(BCOL.some(([x,z,R])=>Math.hypot(p[0]-x,p[1]-z)<R+1)?8:0);if(v>bv){bv=v;best=p}}h.path=[best];h.st='bolt';h.stuck=0;h.t=0}
const goHome=()=>{him.st='home';him.path=[[PQ[0]*.86,PQ[1]*.86],[...PQ]]};
const himM=()=>mat(M4.tr(him.p[0],hB(...him.p),him.p[1]),M4.ry(him.yaw));
const hold3=(d,M)=>d(pageM,mat(M,M4.sc(1.25,1.25,1.25)));
const himDraw=d=>{const h=him,x=game.p[0]-h.p[0],z=game.p[2]-h.p[1],y=Math.atan2(x,z)-h.yaw,a=clamp(Math.atan2(Math.sin(y),Math.cos(y)),-1.2,1.2);DEAD.up(d,himM(),h.ph,h.run,{kneel:E3_(h.kneel),yaw:SHEETS[h.w]===game.w||h.st==='wait'?a:0,pitch:h.kneel*.35,leaf:state.given?null:hold3})};
for(const w of SHEETS)w.inter.push({get b(){const y=hB(...him.p);return[him.p[0]-.4,y,him.p[1]-.4,him.p[0]+.4,y+1.5,him.p[1]+.4]},far:8,paper:1,on:()=>him.st==='caught'&&him.kneel>.5&&!state.given&&SHEETS[him.w]===w,draw:himDraw,act(){state.given=true;state.yes=0;sfx.bone(1);foundLeaf(3);goHome()}});

// ---- the place he hid: a lean-to of driftwood, a candle end, one shoe, and marks on a board for the days
const denM=prop(p=>{const b={t:'palmb',rot:1,c:0xd8c8c0},pl=(a,q,w=.09,c=b)=>{const d=sub(q,a),l=Math.hypot(...d),y=d.map(v=>v/l),x=norm(cross(y,[.2,.1,1])),z=cross(x,y);for(const[u,v]of[[x,z],[z,x.map(n=>-n)],[x.map(n=>-n),z.map(n=>-n)],[z.map(n=>-n),x]]){const k=(e,s)=>e.map((n,i)=>n+u[i]*w*.45+v[i]*w*s);quad(p,k(a,-1),k(a,1),k(q,1),k(q,-1),c,u)}};
  for(let i=0;i<9;i++){const x=-1.05+i*.26;pl([x,.0,-.95-.05*(i%3)],[x*.96,1.72+.06*(i%2),.34+.07*(i%3)],.115)}pl([-1.1,1.62,.28],[1.1,1.60,.30],.06);pl([-1.02,-.1,.34],[-1.02,1.7,.30],.06);pl([1.02,-.1,.34],[1.02,1.66,.30],.06);
  for(const s of[-1,1])for(let i=0;i<4;i++){const z=-.75+i*.27,h=.35+i*.33;pl([s*1.06,-.05,z],[s*1.04,h,z+.02],.10)}
  const n=norm([0,-.62,.79]);for(let k=0;k<11;k++){const g=Math.floor(k/5),j=k%5,x=-.52+g*.38+(j<4?j*.06:.09),at=(x,u)=>[x,.42+u*.79+.02,-.62+u*.62+.075];if(j<4){quad(p,at(x-.009,.28),at(x+.009,.28),at(x+.009,.52),at(x-.009,.52),{t:'white',c:0xfff4e0,glow:1.0},n)}else quad(p,at(x-.14,.33),at(x-.14,.36),at(x+.13,.48),at(x+.13,.45),{t:'white',c:0xfff4e0,glow:1.0},n)}
  box(p,-.72,-.02,-.2,-.64,.10,-.12,{t:'white',c:0xffe8c0,noOcc:1});blob(p,-.68,.16,-.16,.022,.05,.022,{t:'white',c:0xffc040,glow:2},5,4);
  blob(p,.62,.07,-.05,.075,.06,.15,{t:'white',c:0xd83040,lump:.1},7,5);box(p,.565,-.01,-.19,.675,.03,.09,{t:'white',c:0xfff4e0,noOcc:1})},[.74,.66,.78],[.5,.34,.30],[-.5,.4,-.6]);
const treadM=prop(p=>{for(const s of[-1,1])quad(p,[s*.10-.035,.02,s*.13-.09],[s*.10+.035,.02,s*.13-.09],[s*.10+.04,.02,s*.13+.07],[s*.10-.04,.02,s*.13+.07],{t:'white',c:0x6a5868,glow:.55},[0,1,0])});
const denAt=()=>mat(M4.tr(DEN[0],hB(...DEN)-.03,DEN[1]),M4.ry(DENA));
const isleH=(()=>{const w=World('hide_i'),N=44,rs=[0,2,4,6,8,9.4,10.4,11.2,12.4,14,17],P=(r,a)=>[Math.sin(a)*r,beachH(r)+(r>1&&r<11?(rnd(Math.round(a*25)%157,r*3|0,24)-.5)*.05:0),Math.cos(a)*r];for(let j=0;j<rs.length-1;j++)for(let i=0;i<N;i++){const a=i/N*6.28318,b=(i+1)/N*6.28318,p=[P(rs[j],a),P(rs[j+1],a),P(rs[j+1],b),P(rs[j],b)];w.grids.push({q:p,uv:p.map(v=>[v[0]*.5,v[2]*.5]),n:[0,1,0],k:{t:'shore'}})}return bake(w,{amb:()=>[.62,.52,.74],ao:0,sun:{d:norm([-.5,.12,-.6]),c:[.8,.5,.4]}})})();
const leaf4M=()=>mat(denAt(),M4.tr(.05,.09,.16),M4.ry(.35),M4.sc(1.45,1.45,1.45));
hide.inter.push({get b(){const q=M4.pt(leaf4M(),[0,0,0]);return[q[0]-.35,q[1]-.1,q[2]-.35,q[0]+.35,q[1]+.3,q[2]+.35]},far:9,paper:1,on:()=>!journal.has[4],draw:d=>d(pageM,leaf4M()),act(){foundLeaf(4)}});

// ---- drawing them. He is cut at the tear, so that half of him can be in each place while he goes through
const cutAt=s=>{const D=DOORS[0];return[D.n[0]*s,0,D.n[1]*s,-(D.n[0]*D.m[0]+D.n[1]*D.m[1])*s]};
const overIsle=mat(M4.tr(0,40,0),M4.rx(Math.PI)),sunBall=prop(p=>{blob(p,0,0,0,1,1,1,{t:'sclera',glow:.75},16,12);const N=16;for(const[r,z,c,g]of[[.46,.90,0x5a1040,.8],[.40,.93,0xd84090,.9],[.14,.99,0x060208,.9]])for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1)/N*6.283;quad(p,[0,0,z+.05],[Math.cos(a)*r,Math.sin(a)*r,z],[Math.cos(b)*r,Math.sin(b)*r,z],[0,0,z+.05],{t:'white',c,glow:g},[0,0,1])}});
PITS.forEach((w,k)=>{w.draw=(d,cam,see,_,fade,__,cut)=>{const T=frame.T;
  if(w===hide){d(isleH);d(denM,denAt());for(let i=0;i<15;i++){const u=i/14,x=-1.0+(DEN[0]*.86+1)*u+Math.sin(u*7)*.35,z=.4+(DEN[1]*.86-.4)*u+Math.cos(u*6)*.3;d(treadM,mat(M4.tr(x,hB(x,z)+.02,z),M4.ry(Math.atan2(DEN[0],DEN[1])+Math.sin(i*2)*.18)))}if(!journal.has[4])d(pageM,leaf4M())}
  else{d(isleB);for(let i=0;i<46;i++){const v=(T*(.05+.05*rnd(i,3))+rnd(i,1))%1,a=rnd(i,2)*6.28+v*1.5,r=2+rnd(i,4)*17;d(ember,M4.tr(Math.sin(a)*r,k===2?11-v*11:v*11,Math.cos(a)*r))}
    if(k===1){const e=[cam[0]-38,34,cam[2]-52],n=norm(sub([game.p[0],1.5,game.p[2]],e)),x=norm(cross([0,1,0],n)),u=cross(n,x),s=11;d(sunBall,new Float32Array([...x.map(v=>v*s),0,...u.map(v=>v*s),0,...n.map(v=>v*s),0,...e,1]))}
    if(k===2)d(isleB,overIsle)}
  for(let i=0;i<3;i++){d(postM[i],postAt(i));if(k===2)d(postM[i],mat(overIsle,postAt(i)))}
  for(const D of DOORS)if(D.e>.004&&D.gap>.006&&!(w===hide&&!D.co))d(tearRim,mat(D.F,D.S));
  if(k<3){const h=him,seated=h.st==='sit';if(seated){if(h.w===k)DEAD.draw(d,PQM(),deadLook())}if(!(seated&&h.w===k))DEAD.blade(d,PQM());
    if(!seated){const D=DOORS[0],r=rel(D,h.p),nr=Math.abs(r.z)<.9&&Math.abs(r.x)<D.gap/2+.2&&D.e>.5,s=r.z>0?1:-1,oth=(h.w+(s>0?1:2))%3;if(h.w===k){if(nr)cut(null,cutAt(s));himDraw(d);if(nr)cut(null,null)}else if(nr&&oth===k){cut(null,cutAt(-s));himDraw(d);cut(null,null)}}}
  if(faith.e>.02&&inPit(faith.w)&&homeDoor.world===w){fade(1-E3_(faith.e));d(homeStair,M4.ry(PDA));fade(0)}
  drawLoose(w,d)}});

// ---- each step: the posts, then whether that, or your own feet, took you through
function postsTick(dt){const g=game;posts.forEach((P,i)=>{if(P.go){const G=P.go,o=E3_(clamp(G.t/.5,0,1));G.t+=dt;const u=E3_(clamp(G.t/.5,0,1));if(!shift(i,G.x*(u-o)*.62,G.z*(u-o)*.62)&&G.t>.1&&u<.95){P.go=null}if(G.t>.5)P.go=null}
    P.on=P.mv>1e-5;if(P.on){P.lean+=(Math.sin(frame.T*37)-P.lean)*.3;P.acc=(P.acc||0)+P.mv;if(!P.go&&(P.snd=(P.snd||0)-dt)<0){P.snd=.62;sfx.shove(.7)}if(P.acc>.16&&inPit(g.w)){P.acc=0;burst(g.w,[P.p[0],hB(...P.p)+.1,P.p[1]],'soot',2,.5)}}else{P.lean*=.8;if(P.snd>0)P.snd-=dt}P.mv=0});
  const was=DOORS.map(D=>D.gap);setDoors(dt);if(DOORS.some((D,i)=>D.gap<.03&&was[i]>=.03)){sfx.stop_();state.shake=Math.max(state.shake,.35)}
  if(!inPit(g.w)){trail.was=null;return}if(isHell(g.w))trail.last=g.w;
  for(const D of DOORS){const r=rel(D,g.p),s=r.z>=0?1:-1,o=trail.was?trail.side[D.co]:0;if(o&&s!==o&&inTear(D,r.x,g.p[1]+g.eye-hB(...D.m))){const w=beyondOf(D.co,g.w,o);if(w){sfx.rift(o,null);g.w=w;if(isHell(w))trail.last=w}}
    if(Math.abs(r.z)<6e-4){g.p[0]+=D.n[0]*(s*6e-4-r.z);g.p[2]+=D.n[1]*(s*6e-4-r.z)}trail.side[D.co]=s}
  trail.was=g.w;himTick(dt)}
