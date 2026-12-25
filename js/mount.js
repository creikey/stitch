'use strict';
// ================= BEHIND THE DOOR THAT STANDS ALONE: THE MOUNTAIN =================
// One face of the doorway in the house goes up to the boat. The other goes up here. A stone stair, a shelf with
// something frozen on it, a second stair, a table that reads books, and a door far too big for anybody.
Object.assign(state,{rite:null,peak:0,peakT:0,ice:0,iceT:9,far:0,ot:0,win:null});
const DX=1.6,DY=1.6,MS={z0:-2.4,t:.36,n:40,r:.19},MY1=MS.n*MS.r,MZ1=MS.z0-MS.n*MS.t,MZ2=MZ1-8.5,MZ3=MZ2-MS.n*MS.t,MY2=2*MY1,ALTAR=MZ3-13,GZ_=ALTAR-12,ICE=[2.5,MZ1-4.3];
const mount=World('mount',{fog:.0125,surface:'grass',sky:{top:hex(0x122a6a),mid:hex(0x5a86c8),hor:hex(0xdce8f6),low:hex(0xa8bcdc),sun:norm([.55,.34,-.7]),sunCol:[.7,.66,.55],clouds:1.15,cl:[hex(0xffffff),hex(0xc4d4ee),hex(0x8098c4)]}});
const mStep=z=>z>MS.z0?0:z>MZ1?Math.min(MS.n,Math.floor((MS.z0-z)/MS.t)+1)*MS.r:z>MZ2?MY1:z>MZ3?MY1+Math.min(MS.n,Math.floor((MZ2-z)/MS.t)+1)*MS.r:MY2;
const mRamp=z=>z>MS.z0?0:z>MZ1?(MS.z0-z)/MS.t*MS.r:z>MZ2?MY1:z>MZ3?MY1+(MZ2-z)/MS.t*MS.r:MY2;
const mWide=z=>{const k=(a,b)=>clamp((z-a)/(b-a),0,1),flat=(hi,lo,w)=>w*k(hi+.6,hi-1.2)*k(lo-.6,lo+1.2);return 1.55+flat(MS.z0+3.6,MS.z0,.6)+flat(MZ1,MZ2,3.4)+(z<MZ3?9*k(MZ3+.3,MZ3-3):0)};
mount.height=p=>mStep(p[2]);
const TABS=[-6.4,-4.8,-3.2,3.2,4.8,6.4].map((x,i)=>({x,z:ALTAR-2.2-1.6*(1-Math.abs(x)/7),a:-Math.atan2(x,9)}));
mount.bound=p=>{const w=mWide(p[2])-.28;p[0]=clamp(p[0],-w,w);if(p[2]>-.35&&Math.abs(p[0])>.3)p[0]=clamp(p[0],-.3,.3);
  const c=[[0,ALTAR,.95],...TABS.map(t=>[t.x,t.z,.75])];if(iceUp())c.push([...ICE,1.0]);
  for(const[x,z,r]of c){const dx=p[0]-x,dz=p[2]-z,m=r+RAD,d=dx*dx+dz*dz;if(d<m*m&&d>1e-6){const l=Math.sqrt(d);p[0]=x+dx/l*m;p[2]=z+dz/l*m}}
  if(state.peak<.55)p[2]=Math.max(p[2],GZ_+1.1);else if(p[2]<GZ_+7.6)p[0]=clamp(p[0],-5,5)};
const iceUp=()=>state.ice<3&&!journal.has[6];
(()=>{
  const w=mount,A={amb:n=>n[1]>.35?[.50,.57,.76]:[.36,.40,.60],ao:0,sun:{d:norm([.55,.5,-.45]),c:[.34,.30,.22]}};
  // the rock. Falls away on the left, goes up on the right, and stands straight up behind the door
  const N=(x,z,s)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,r=(a,b)=>rnd(a,b,s);return(r(i,j)*(1-f)+r(i+1,j)*f)*(1-g)+(r(i,j+1)*(1-f)+r(i+1,j+1)*f)*g-.5};
  const H=(x,z)=>{const s=mRamp(z),stair=(z<MS.z0+.3&&z>MZ1-.1)||(z<MZ2+.1&&z>MZ3-.1),d=Math.max(0,Math.abs(x)-mWide(z)),k=Math.min(1,d/2.5);let h=s-(stair&&d<.6?.24:z>MS.z0-.4&&d<.3?.07:0);
    if(d>0){const r=N(x*.23,z*.23,1)*7+N(x*.6,z*.6,2)*2.6;if(x>0){const top=z<MZ3?.35:1;h+=(d*1.25*top+r)*k*(d<30?1:Math.max(.2,1-(d-30)/60))}else h+=(-d*1.55-d*d*.012+r*.9)*k}
    if(z>.2)h=Math.max(h,Math.min(26,(z-.2)*9)+N(x*.4,z*.4,3)*3+(Math.abs(x)<2&&z<3?2:0));
    if(z<GZ_-.4){const b=GZ_-.4-z;h=Math.max(h,MY2+Math.min(58,b*9)*(1-.35*Math.min(1,Math.abs(x)/45))+N(x*.2,z*.2,4)*9*Math.min(1,b/3))}
    return h};
  const xs=[],zs=[];for(const v of[0,.8,1.55,2.4,3.6,5.2,7.2,9.4,11.2,13.6,17,22,29,39,52,70])xs.push(v),v&&xs.unshift(-v);
  for(let z=14;z>-118;)zs.push(z),z-=z>4?3:z>.4?.8:z>GZ_-6?(Math.abs(z-MS.z0)<1.2||Math.abs(z-MZ1)<1.2||Math.abs(z-MZ2)<1.2||Math.abs(z-MZ3)<1.2||z<GZ_+2?.5:1.6):4;
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],c=zs[j],d=zs[j+1];if(c>.05&&d<2.2&&b>-.9&&a<.9&&c<2.6)continue;const q=[[a,H(a,c),c],[b,H(b,c),c],[b,H(b,d),d],[a,H(a,d),d]],n=norm(cross(sub(q[2],q[0]),sub(q[1],q[3]))),u=Math.abs(n[1]);
    w.grids.push({q,uv:q.map(p=>u>.5?[p[0]*.4,p[2]*.4]:[(p[0]+p[2])*.3,p[1]*.3]),n:[0,1,0],k:{t:u>.62?'snow':'crag'}})}
  w.rock_=bake(w,A);
  // the stair, and stones set along it
  const st=World('mst'),sl={t:'slate',seg:1.2,noOcc:1,rot:1};
  for(const[z0,y0]of[[MS.z0,0],[MZ2,MY1]])for(let i=0;i<MS.n;i++){const z=z0-i*MS.t,y=y0+(i+1)*MS.r,j=(rnd(i,z0|0,5)-.5)*.10;box(st,-1.5+j,y-.42,z-MS.t-.06,1.5+j,y,z,{...sl,faces:'xXYZ'});
    if(rnd(i,z0|0,6)>.25){const s=rnd(i,7)>.5?1:-1,l=.5+rnd(i,8)*1.1;blob(st,s*(1.55-l*.4),y-.02,z-MS.t/2,l*.55,.07,.24,{t:'snow',lump:.3,seed:i},7,4)}}
  box(st,-1.5,-.3,MS.z0,1.5,.0,-.02,{...sl,faces:'xXYZ'});
  // rough stone round the way back into the house
  const f={t:'slate',seg:.6,noOcc:1};box(st,-1.35,-.2,-.05,-.54,2.13,.7,f);box(st,.54,-.2,-.05,1.35,2.13,.7,f);box(st,-1.55,2.13,-.12,1.55,2.95,.72,f);box(st,-.62,0,-.09,-.5,2.22,.02,{t:'trim',c:0xffd070,noOcc:1});box(st,.5,0,-.09,.62,2.22,.02,{t:'trim',c:0xffd070,noOcc:1});box(st,-.62,2.1,-.09,.62,2.22,.02,{t:'trim',c:0xffd070,noOcc:1});
  box(st,-1.7,2.5,.12,1.7,30,2.8,{t:'crag',seg:3,noOcc:1});
  // poles with strings of coloured cloth between them, snapping in the wind
  const P=[[-1.9,-3.4],[1.95,-8.5],[-1.95,-13.6],[4.4,MZ1-1.6],[-4.3,MZ1-6.6],[1.95,MZ2-4],[-1.95,MZ2-9],[4.5,MZ3-2.4],[-7.5,MZ3-7]].map(([x,z])=>[x,mRamp(z)-.2,z]);
  for(const p of P){box(st,p[0]-.05,p[1]-.4,p[2]-.05,p[0]+.05,p[1]+3.2,p[2]+.05,{t:'beam',noOcc:1});blob(st,p[0],p[1]+.12,p[2],.42,.34,.42,{t:'crag',lump:.5,seed:p[2]|0},7,5)}
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],M=13,at=u=>[a[0]+(b[0]-a[0])*u,a[1]+3.15+(b[1]-a[1])*u-Math.sin(u*3.14)*.55,a[2]+(b[2]-a[2])*u];
    for(let j=0;j<M;j++){const p=at(j/M),q=at((j+1)/M),m=at((j+.86)/M);quad(st,p,q,[q[0],q[1]+.014,q[2]],[p[0],p[1]+.014,p[2]],{t:'white',c:0x3a3040},[1,0,0]);
      quad(st,[p[0],p[1],p[2]],[m[0],m[1],m[2]],[m[0],m[1]-.42,m[2]],[p[0],p[1]-.42,p[2]],{t:'fluff',c:[0x3a78ff,0xffffff,0xff3848,0x38c860,0xffd020][j%5],sway:1.5},[1,.2,0])}}
  // the frame of the great door
  const G={t:'slate',seg:1.6,noOcc:1};const bx=(p,a,y0,c,d,y1,e,k)=>box(p,a*DX,MY2+(y0-MY2)*DY,c,d*DX,MY2+(y1-MY2)*DY,e,k);for(const s of[-1,1]){bx(st,s>0?4:-6.4,MY2-.5,GZ_-.6,s>0?6.4:-4,MY2+12.2,GZ_+1.7,G);bx(st,s>0?3.7:-6.8,MY2-.5,GZ_-.4,s>0?6.8:-3.7,MY2+1.1,GZ_+2.1,G);bx(st,s>0?6.4:-8.6,MY2-.5,GZ_-.6,s>0?8.6:-6.4,MY2+8.2,GZ_+.9,G)}
  bx(st,-7.4,MY2+11.2,GZ_-.6,7.4,MY2+13.4,GZ_+2.1,G);bx(st,-5.4,MY2+13.4,GZ_-.6,5.4,MY2+14.8,GZ_+1.5,G);bx(st,-3.2,MY2+14.8,GZ_-.6,3.2,MY2+16.2,GZ_+1.1,G);bx(st,-4,MY2-.3,GZ_-.3,4,MY2+.02,GZ_+2.4,G);
  for(const s of[-1,1])for(const[y,h]of[[13.4,.35],[8.2,.3]])blob(st,s*(y>10?6.2:7.5)*DX,MY2+y*DY,GZ_+.8,1.8,h,1.2,{t:'snow',lump:.3},8,4);blob(st,0,MY2+16.2*DY,GZ_+.3,4.8,.5,.8,{t:'snow',lump:.3},9,4);
  // the reading table
  box(st,-.85,MY2-.2,ALTAR-.62,.85,MY2+.22,ALTAR+.62,{t:'slate',seg:.6,noOcc:1});box(st,-.5,MY2+.2,ALTAR-.36,.5,MY2+.86,ALTAR+.36,{t:'slate',seg:.5,noOcc:1});box(st,-.92,MY2+.86,ALTAR-.58,.92,MY2+1.04,ALTAR+.58,{t:'slate',seg:.5,noOcc:1});
  for(const[a,b,c,d]of[[-.62,-.44,-.54,.44],[.54,-.44,.62,.44],[-.62,-.44,.62,-.36],[-.62,.36,.62,.44]])box(st,a,MY2+1.04,ALTAR+b,c,MY2+1.10,ALTAR+d,{t:'gold',noOcc:1});box(st,-.54,MY2+1.04,ALTAR-.36,.54,MY2+1.045,ALTAR+.36,{t:'white',c:0x1c2440,noOcc:1});
  w.stairs=bake(st,A);w.occ=[];
  const A2=[.62,.68,.86],S2=[.4,.36,.28],D2=[.4,.7,.6];
  w.leaf=[-1,1].map(s=>prop(p=>{box(p,s>0?-4:0,0,-.35,s>0?0:4,11.2,.35,{t:'slate',seg:1.4,noOcc:1});
    for(let i=0;i<5;i++)box(p,(s>0?-3.7:.3),.5+i*2.15,.35,(s>0?-.3:3.7),2.3+i*2.15,.52,{t:'crag',c:0xc0d0ff,seg:1.2,noOcc:1});
    for(let i=0;i<9;i++){const a=i/9*1.5708,b=(i+1)/9*1.5708,q=(a,r)=>[-s*Math.sin(a)*r*0-s*(4-Math.sin(1.5708-a)*r),5.6+Math.cos(1.5708-a)*r,.56];for(const f of[1,-1]){const m=v=>[v[0],5.6+(v[1]-5.6)*f,v[2]];quad(p,m(q(a,2.2)),m(q(b,2.2)),m(q(b,2.7)),m(q(a,2.7)),{t:'slate',c:0xe0e8ff},[0,0,1])}}},A2,S2,D2));
  // light that comes up in the cracks
  w.seam=prop(p=>{box(p,-.09,0,.36,.09,11.2,.60,{t:'white',c:0x90f0ff,glow:1.7,noOcc:1});for(let i=0;i<5;i++)for(const s of[-1,1])box(p,s>0?.1:-3.9,2.3+i*2.15,.36,s>0?3.9:-.1,2.4+i*2.15,.58,{t:'white',c:0x70d8ff,glow:1.5,noOcc:1})});
  w.tab=CARVE.map((_,i)=>[0,1,2].map(k=>prop(p=>{const g={t:'slate',seg:.6,noOcc:1};box(p,-.62,0,-.2,.62,2.3,.2,g);box(p,-.42,2.3,-.17,.42,2.55,.17,g);
    grid(p,[-.52,.95,.215],[1.04,0,0],[0,1.04,0],[0,0],[1,0],[0,1],{t:'rune'+i,seg:2,...(k?{glow:k===1?1.25:1.1,c:k===1?0x78ecff:0xff4030}:{})})},A2,S2,D2)));
  // a book lying open, and one page of it standing on its edge
  w.open=prop(p=>{for(const s of[-1,1]){box(p,s>0?0:-.40,0,-.27,s>0?.40:0,.03,.27,{t:'white',c:0xd02848,noOcc:1});for(let i=0;i<4;i++)quad(p,[s*.0,.09,-.25],[s*.0,.09,.25],[s*(.38-i*.004),.045-i*.004,.25],[s*(.38-i*.004),.045-i*.004,-.25],{t:'fluff',c:0xfff0c8},[s*.2,1,0]);for(let i=0;i<7;i++)quad(p,[s*.05,.088,-.19+i*.055],[s*.05,.088,-.182+i*.055],[s*(.22+rnd(i,s,9)*.1),.066,-.182+i*.055],[s*(.22+rnd(i,s,9)*.1),.066,-.19+i*.055],{t:'white',c:0x3a2a5a},[0,1,0])}},[.86,.74,.76],[.5,.42,.32],[.2,.8,.4]);
  w.turn=prop(p=>{for(const s of[1,-1]){quad(p,[0,s*.002,-.25],[0,s*.002,.25],[.37,s*.002,.25],[.37,s*.002,-.25],{t:'fluff',c:0xfff0c8,glow:.95},[0,s,0]);for(let i=0;i<7;i++)quad(p,[.05,s*.005,-.19+i*.055],[.05,s*.005,-.182+i*.055],[.3,s*.005,-.182+i*.055],[.3,s*.005,-.19+i*.055],{t:'white',c:0x3a2a5a},[0,s,0])}});
  const cr=f=>{const g=World('cr');f(g);return bake(g,{amb:()=>[1,1,1]})};
  w.ice=[0,1,2].map(k=>cr(p=>{shardUp(p,0,0,-.3,2.5-k*.35,.95,.1,.05,7);shardUp(p,-.75,.25,-.3,1.3-k*.3,.36,-.2,.1,5);shardUp(p,.8,-.1,-.3,1.6-k*.5,.32,.2,0,5);shardUp(p,.25,.75,-.3,.8,.26,.05,.15,5)}));
  // snow in the air: one box of flakes, laid end to end round you and carried by the wind
  w.flakes=prop(p=>{for(let i=0;i<150;i++){const x=rnd(i,1,811)*12,y=rnd(i,2,811)*9,z=rnd(i,3,811)*12,s=.014+rnd(i,4,811)*.022,l=s*(1.5+rnd(i,5,811)*4);quad(p,[x-l,y+l*.35,z],[x+l,y-l*.35,z],[x+l,y-l*.35+s,z+s],[x-l,y+l*.35+s,z+s],{t:'white',glow:1.05},[0,1,0])}});
  // peaks a long way off, standing out of the cloud
  const pk=World('peaks');for(let i=0;i<15;i++){const a=i/15*6.283+rnd(i,1,812)*.2,R=120+rnd(i,2,812)*60,x=Math.sin(a)*R,z=-35+Math.cos(a)*R,h=38+rnd(i,3,812)*45,b=34+rnd(i,4,812)*22,y0=-45;for(let k=0;k<7;k++)for(let j=0;j<3;j++){const q=(k,j)=>{const t=k%7/7*6.283,u=j/3,r=b*(1-u)*(1+.5*(rnd(k%7,j+i*5,813)-.5));return[x+Math.cos(t)*r,y0+(h-y0)*Math.pow(u,1.25),z+Math.sin(t)*r]};quad(pk,q(k,j),q(k+1,j),q(k+1,j+1),q(k,j+1),{t:j>0?'snow':'crag'},[Math.cos((k+.5)/7*6.283),.7,Math.sin((k+.5)/7*6.283)])}}
  w.peaks=bake(pk,A);
  w.draw=(d,cam)=>{const T=T0(),s=state;d(w.rock_);d(w.stairs);d(w.peaks);drawLoose(w,d);
    const o=E3_(s.peak);for(const i of[0,1])d(w.leaf[i],mat(M4.tr(i?4*DX:-4*DX,MY2,GZ_+.35),M4.ry((i?1:-1)*o*1.72),M4.sc(DX,DY,1.3)));
    const r=s.rite,lit=r&&r.ok?clamp((r.t-r.end)/2.2,0,1):0;if(lit>0&&o<.24)d(w.seam,mat(M4.tr(0,MY2,GZ_+.35),M4.sc(DX*(1-4*o),DY*lit,1.35)));
    TABS.forEach((t,i)=>{const L=r?r.lit[i]:0,u=r?E3_(r.up[i]):0;d(w.tab[i][L===1?1:L===2?2:0],mat(M4.tr(t.x,MY2-1.15+1.15*u,t.z),M4.ry(t.a)))});
    if(loose.journal.where==='altar'&&r&&r.t>.3){const B=mat(M4.tr(0,MY2+1.05,ALTAR),M4.sc(1.2,1.2,1.2));if(!(r.burn>1.5))d(w.open,B);const u=(r.t-1.2)%1;if(r.t>1.2&&r.t<r.end)for(const[a,b]of[[u,.34],[u-.12,.36]])if(a>0&&a<b)d(w.turn,mat(B,M4.tr(0,.09,0),M4.rz(E3_(a/b)*3.0+.07)));
      if(r.burn>0){const k=Math.min(1,r.burn*2,Math.max(0,(3.2-r.burn)*1.2));for(let i=0;i<6;i++)d(blaze[(Math.floor(T*11)+i)%3],mat(M4.tr((i%3-1)*.24,MY2+1.06,ALTAR+(i>2?.14:-.12)),M4.ry(i),M4.sc(.7*k,(.75+.2*Math.sin(T*9+i*2))*k,.7*k)))}}
    if(iceUp())d(pageM,mat(M4.tr(ICE[0]+.02,MY1+1.05,ICE[1]),M4.ry(1.1),M4.rx(1.35),M4.sc(1.9,1.9,1.9)));else if(!journal.has[6])d(pageM,leaf6());
    bitsDraw(w,d);
    const v=[(T*(s.calm?2:8.5))%12,-(T*2.1)%9,(T*(s.calm?.6:2.4))%12];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const g=(c,q,S,n)=>Math.floor((c-q)/S)*S+q+n*S;const X=g(cam[0],v[0],12,i),Y=g(cam[1],v[1],9,j),Z=g(cam[2],v[2],12,k);if(Math.abs(X+6-cam[0])<15&&Math.abs(Z+6-cam[2])<15&&Math.abs(Y+4.5-cam[1])<9)d(w.flakes,M4.tr(X,Y,Z))}};
  w.glass=()=>iceUp()?[{m:w.ice[Math.min(2,state.ice)],a:.80,M:M4.tr(ICE[0]+(state.iceT<.3?Math.sin(state.iceT*70)*.03:0),MY1,ICE[1])}]:[];
})();
const leaf6=()=>mat(M4.tr(ICE[0],MY1+.16,ICE[1]),M4.ry(.7),M4.rx(.55),M4.sc(1.7,1.7,1.7));
mount.inter.push(
  {b:[-.95,MY2+.8,ALTAR-.6,.95,MY2+1.5,ALTAR+.6],slot:'journal',far:12,on:()=>!state.rite,draw:d=>d(mount.open,mat(M4.tr(0,MY2+1.05,ALTAR),M4.sc(1.2,1.2,1.2))),act(){loose.journal.where='altar';state.rite={t:0,lit:[0,0,0,0,0,0],up:[0,0,0,0,0,0],n:0,end:7.6,ok:false,burn:0};sfx.place()}},
  {b:[ICE[0]-.9,MY1,ICE[1]-.8,ICE[0]+.9,MY1+2.2,ICE[1]+.8],on:iceUp,draw:d=>d(mount.ice[Math.min(2,state.ice)],M4.tr(ICE[0],MY1,ICE[1])),whack(lit){state.iceT=0;state.ice+=lit?3:1;const out=state.ice>=3;sfx.ice(out);if(lit)sfx.fire(0);burst(mount,[ICE[0],MY1+1,ICE[1]],'frost',out?30:9);if(out)sfx.leaf()}},
  {b:[ICE[0]-.35,MY1,ICE[1]-.35,ICE[0]+.35,MY1+.3,ICE[1]+.35],far:9,paper:1,on:()=>!iceUp()&&!journal.has[6],draw:d=>d(pageM,leaf6()),act:()=>foundLeaf(6)});
// The table turns the leaves one by one. Each that is there wakes a stone; each that is not wakes it red.
// All six, and the door opens. Fewer, and the book burns, and hangs on its cord again as if nothing had happened
function peakTick(dt){const s=state;s.iceT+=dt;const r=s.rite;
  if(s.peakT&&s.peak<1){const o=s.peak;s.peak=Math.min(1,s.peak+dt/6);if(game.w===mount)s.shake=Math.max(s.shake,.45*(1-s.peak)+.1);if(o<.99&&Math.random()<dt*14)burst(mount,[(Math.random()-.5)*8,MY2+10,GZ_+1.5],'frost',2,.6)}
  if(!r)return;r.t+=dt;
  if(r.n<6&&r.t>1.2+r.n*1.0){if(r.n===0||!r.pg||r.pg<r.n)sfx.page();r.pg=r.n;const k=r.t-1.2-r.n;r.up[r.n]=Math.max(r.up[r.n],clamp(k/.55,0,1));if(k>.42&&!r.lit[r.n]){const ok=journal.has[r.n+1];r.lit[r.n]=ok?1:2;ok?sfx.rune(r.n):sfx.nope();s.shake=Math.max(s.shake,.18)}if(k>.97){r.up[r.n]=1;r.n++;if(r.n<6)sfx.page()}}
  if(r.n===6&&!r.done&&r.t>r.end){r.done=1;r.ok=r.lit.every(v=>v===1);if(r.ok){sfx.rune(5);sfx.beam&&sfx.beam();sfx.grind(3)}else{r.burn=.001;sfx.fire(1)}}
  if(r.done&&r.ok&&!s.peakT&&r.t>r.end+2.4){s.peakT=1;sfx.grind(6.4);sfx.thud(1)}
  if(r.burn>0){r.burn+=dt;if(Math.random()<dt*22)burst(mount,[(Math.random()-.5)*.6,MY2+1.3,ALTAR],'ember',1,.6);if(r.burn>3.2&&loose.journal.where==='altar'){loose.journal.where='hang';sfx.lost()}
    if(r.burn>3.6)for(let i=0;i<6;i++)r.up[i]=Math.max(0,r.up[i]-dt*.7);if(r.burn>5.2)s.rite=null}}
// ---- the way in: the back of the doorway in the house
const peakDoor=portalPair(house,[0,0,-1.0],Math.PI,mount,[0,0,0],Math.PI,[[-.5,0,.5,2.1]],[-.5,0,.5,2.1]);
peakDoor[0].on=c=>c[1]<3.4||state.hatch>.05;
// seen across the snow, the openings lie in the same haze as everything round them
const haze=z=>1-Math.exp(-Math.pow(Math.max(0,z)*mount.fog,1.6));peakDoor[1].dim=haze;peakDoor[1].dimCol=[.80,.86,.94];
