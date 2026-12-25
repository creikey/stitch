'use strict';
const EYE=1.55,RAD=.24,TALL=1.6,FOV=74;
const game={w:ocean,p:[0,0,-2.1],v:[0,0,0],yaw:2.92,pitch:-.3,eye:EYE,air:false,bob:0,stride:0,hover:null};
const $=id=>document.getElementById(id),keys={},stick={x:0,y:0};
// where you are, also as seen from the other side of a doorway you are standing in
frame.playerIn=w=>{if(w===game.w)return[game.p[0],game.p[1],game.p[2],1];for(const o of portals)if(o.world===game.w&&o.walk&&o.to&&o.to.world===w&&(!o.on||o.on(eyePos()))){const l=M4.pt(o.Fi,game.p);if(l[2]>0&&l[2]<2.5&&Math.abs(l[0])<2.5){const q=M4.pt(o.M,game.p);return[q[0],q[1],q[2],1]}}return[0,0,0,0]};

// ---------- movement ----------
function ground(w,p){const H=w.height&&w.height(p);if(H!=null)return H;let g=w.floor;for(const c of w.cols){const b=c.b;if(p[0]>b[0]&&p[0]<b[3]&&p[2]>b[2]&&p[2]<b[5]&&b[4]<=p[1]+.36&&b[4]>g&&!(c.skip&&c.skip(p)))g=b[4]}return g}
function push(w,p){for(let k=0;k<3;k++)for(const c of w.cols){const b=c.b;if(c.stair||b[4]<=p[1]+.36||b[1]>=p[1]+TALL)continue;if(c.skip&&c.skip(p))continue;
  const x=clamp(p[0],b[0],b[3]),z=clamp(p[2],b[2],b[5]),dx=p[0]-x,dz=p[2]-z,d=dx*dx+dz*dz;if(d>=RAD*RAD)continue;
  if(d>1e-9){const l=Math.sqrt(d);p[0]=x+dx/l*RAD;p[2]=z+dz/l*RAD}
  else{const e=[p[0]-b[0],b[3]-p[0],p[2]-b[2],b[5]-p[2]],m=e.indexOf(Math.min(...e));if(m===0)p[0]=b[0]-RAD;if(m===1)p[0]=b[3]+RAD;if(m===2)p[2]=b[2]-RAD;if(m===3)p[2]=b[5]+RAD}}}
// the first opening the step from a to b goes through, if any
function cross_(a,b){let best=null,bt=2;const e=eyePos();for(const o of portals){if(o.world!==game.w||!o.walk||!o.to||!o.to.world||(o.on&&!o.on(e)))continue;const A=M4.pt(o.Fi,a),B=M4.pt(o.Fi,b);if(A[2]>-1e-5&&B[2]<=0&&B[2]<A[2]){const t=clamp(A[2]/(A[2]-B[2]),0,1),x=A[0]+(B[0]-A[0])*t,y=A[1]+(B[1]-A[1])*t+.9,r=o.walk;if(t<bt&&x>r[0]&&x<r[2]&&y>r[1]&&y<r[3]){bt=t;best=o}}}return best}
// arrive clear of the far side, never exactly on it
const arrive=o=>{const t=o.to,z=dot(sub(game.p,t.p),t.n);if(z<3e-4)for(let i=0;i<3;i++)game.p[i]+=t.n[i]*(3e-4-z)};
function glide(dt){ // over the side of the boat
  const h=state.hop,g=game;h.t=Math.min(1,h.t+dt/.5);const e=h.t*h.t*(3-2*h.t);for(let i=0;i<3;i++)g.p[i]=h.a[i]+(h.b[i]-h.a[i])*e;g.p[1]+=Math.sin(h.t*Math.PI)*.5;
  if(h.t>=1){state.hop=null;state.ashore=!state.ashore;state.rest=.6;g.v=[0,0,0];g.air=false;sfx.step(state.ashore?'grass':'wood')}}
function step(dt){
  if(state.over)return;
  const g=game,w=g.w;let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stick.x,mz=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+stick.y;
  state.shake*=Math.exp(-dt*4);row(dt,reading()?0:clamp(mx,-1,1),reading()?0:clamp(mz,-1,1));if(state.seat||reading())mx=mz=0;
  const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}const sp=(keys.ShiftLeft||keys.ShiftRight?5.2:3.1)*(w===ocean?.72:1)*(1+.6*clamp(state.coffee/4,0,1))*(state.read?.55:1)*(state.flood?.25:1);
  const s=Math.sin(g.yaw),c=Math.cos(g.yaw),tx=(-s*mz+c*mx)*sp,tz=(-c*mz-s*mx)*sp,k=1-Math.exp(-dt*12);g.v[0]+=(tx-g.v[0])*k;g.v[2]+=(tz-g.v[2])*k;
  if(ritual(dt))return;
  if(scene(dt))return;
  if(state.rest>0)state.rest-=dt;   // a moment to stop walking before you can step across again
  if(state.hop){glide(dt);world(dt);return}
  if(state.seat){const q=[0,0,-2.55];for(let i=0;i<3;i++)g.p[i]+=(q[i]-g.p[i])*Math.min(1,dt*7);g.v=[0,0,0];g.eye+=(1.22-g.eye)*Math.min(1,dt*7);g.bob*=.95;world(dt);return}
  const a=[...g.p],p=g.p;p[0]+=g.v[0]*dt;p[2]+=g.v[2]*dt;p[0]+=state.push[0]*dt;p[2]+=state.push[1]*dt;state.push[0]*=Math.exp(-dt*1.6);state.push[1]*=Math.exp(-dt*1.6);push(w,p);if(w.bound)w.bound(p);
  // height
  const gy=ground(w,p);if(p[1]>gy+.36||g.air){g.v[1]-=14*dt;p[1]+=g.v[1]*dt;g.air=true;if(p[1]<=gy){p[1]=gy;if(g.v[1]<-14&&state.land){state.land=0;sfx.thud(1);state.shake=1.4;g.eye=.35}else if(g.v[1]<-2)sfx.step(w.surface);g.v[1]=0;g.air=false}}else{g.eye+=p[1]-gy;p[1]=gy;g.v[1]=0}
  g.eye=EYE+(g.eye-EYE)*Math.exp(-dt*13);
  const moved=Math.hypot(p[0]-a[0],p[2]-a[2]);g.bob+=(Math.min(moved/dt/3,1.3)-g.bob)*Math.min(1,dt*8);const o=g.stride;g.stride+=moved/.78;if(Math.floor(o)!==Math.floor(g.stride)&&!g.air){if((w===ocean&&state.ashore||inPit(w))&&p[1]<SEAY+.02)sfx.wade();else sfx.step(w===ocean&&state.ashore?'grass':w===field&&Math.abs(p[0])<1&&p[2]>0?'wood':w.surface);if(w===field)sfx.swish()}
  const po=cross_(a,p);
  if(po){const from=g.w;g.p=M4.pt(po.M,p);g.v=M4.dir(po.M,g.v);g.yaw+=po.dyaw;g.w=po.to.world;arrive(po);seam(po,from);if(g.w===ocean&&from===heaven)state.ashore=true}
  if(g.w===ocean&&state.ashore&&islR(g.p)<SWAP)maze.mapIn(g.p);
  if(g.w.wrap){const q=g.w.wrap;for(const i of[0,2])g.p[i]-=q*Math.round(g.p[i]/q)}
  world(dt)}
// things that move by themselves
function world(dt){
  if(state.born>0)state.born-=dt;if(state.sky>0)state.sky-=dt;
  ocean.pre();if(!state.eat)maze.tick(dt);field.tick(dt);attend();
  const ease=(n,r)=>{state[n]+=clamp(state[n+'T']-state[n],-dt*r,dt*r)};ease('door',2.4);ease('lamp',12);ease('fire',2.5);
  ease('hatch',.9);ease('och',1.1);ease('bh',1.1);living(dt);ocean.off[1]+=.16*dt;ocean.off[0]+=.05*dt;
}
// ---------- looking and touching ----------
const fwd=()=>{const c=Math.cos(game.pitch);return[-Math.sin(game.yaw)*c,Math.sin(game.pitch),-Math.cos(game.yaw)*c]};
const eyePos=()=>[game.p[0],game.p[1]+game.eye+(state.calm?0:Math.sin(frame.T*47)*.07*state.shake)+(state.calm?0:Math.abs(Math.sin(game.stride*Math.PI))*.035*game.bob),game.p[2]];
// Everything in a cone ahead that can be used gets a line round it; the one a click would use gets a bright one.
// With something in your hands, only places for that thing count.
const busy=()=>state.seat||state.hop||state.eat||state.sit||state.dead||state.flood||state.sink||state.slide;
function around(reach){
  if(busy())return[];const o=eyePos(),f=fwd(),d=f.map(v=>v+1e-7),hold=holding(),leg=isLeg(hold),w=game.w,out=[];
  for(const i of w.inter){if(leg?!(i.whack||i.slot==='leg'):hold?i.slot!==hold&&!(i.paper&&hold==='journal'):i.slot||!i.act)continue;if(i.on&&!i.on())continue;const b=i.b;
    let t0=0,t1=reach;for(let k=0;k<3;k++){let a=(b[k]-o[k])/d[k],c=(b[k+3]-o[k])/d[k];if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c)}
    const c=[0,1,2].map(k=>(b[k]+b[k+3])/2-o[k]),L=Math.hypot(...c),q=[0,1,2].map(k=>clamp(o[k]+f[k]*L,b[k],b[k+3])-o[k]),D=Math.hypot(...q)||.01,ang=Math.acos(clamp(dot(q,f)/D,-1,1)),hit_=t0<=t1;
    if(D>Math.max(reach,i.far||0)||(!hit_&&ang>.56))continue;
    if(w.occ&&w.occ.length&&w!==maze&&w!==ocean){const n=q.map(v=>v/D+1e-6);let e=0;for(let k=0;k<3;k++)e=Math.max(e,Math.min((b[k]-o[k])/n[k],(b[k+3]-o[k])/n[k]));if(hit(w.occ,o,n,e-.1))continue}
    out.push({i,hit:hit_&&t0>.02,t:t0,ang,D,near:D<=reach})}
  return out}
const REACH=3.3;
function aim(){let best=null,bs=1e9;for(const c of around(REACH)){if(!c.near)continue;const lim=c.i.slot?.24:.56;if(!c.hit&&c.ang>lim)continue;const s=(c.hit?c.t*.1:1+c.ang*3+c.D*.12)+(c.i.low?c.i.low===true?2.4:c.i.low:0);if(s<bs){bs=s;best=c.i}}return best}
const lit=new Map();let litT=0;
const marks=()=>{const h=aim(),dt=clamp(frame.T-litT,0,.1),now=new Set();litT=frame.T;const L=around(REACH).filter(c=>c.i.draw);
  for(const c of L){now.add(c.i);lit.set(c.i,Math.min(1,(lit.get(c.i)||0)+dt*5))}for(const i of[...lit.keys()])if(!now.has(i))lit.delete(i);
  return L.map(c=>({i:c.i,hot:c.i===h,a:lit.get(c.i)}))};
// left click: get up if sitting, use what is lit, or put down what you carry
const act=()=>{if(state.win||state.over)return;if(state.hop||state.eat||state.dead||state.flood||state.sink||state.slide)return;if(state.sit){standUp();return}if(state.seat){state.seat=false;game.p=[0,0,-2.1];sfx.wood();return}
  const h=aim(),k=holding();if(isLeg(k)){if(h&&h.slot==='leg')h.act();else if(!h&&game.pitch<-.85)putDown();else swing();return}   // a chair leg is for hitting; look at the floor to lay it down
  if(h){h.act();return}if(k)putDown()};
const look=(dx,dy,s)=>{if(reading()){if(s>.003)swipe(dx);return}const k=state.dead||(state.eat&&!state.eat.fall)?0:state.flood?.4:1;game.yaw-=dx*s*k;game.pitch=clamp(game.pitch-dy*s*k,game.w===gullet||game.pitch<-1.5?-Math.PI/2:-1.5,1.5);if(state.sit)sitLook()};
frame.hold=d=>{frame.maw(d);hands(d);const b=Math.sin(game.stride*Math.PI)*.012*game.bob;if(state.head==='held')d(TOY.head,mat(M4.tr(.33,-.42+b,-.72),M4.ry(.35),M4.rx(-.25),M4.sc(.85,.85,.85)));if(oars.where!=='held')return;for(const q of[0,1])d(ocean.oar,mat(M4.tr(.42+q*.1,-.42+b-q*.03,-.55),M4.ry(1.72-q*.05),M4.rz(.3+q*.05),M4.rx(.5)))};

// ---------- input: mouse + keys ----------
const go=$('go');let locked=false,playing=false,dragMode=false,drag=null;
const touch=()=>document.body.classList.contains('touch');
function begin(){if(state.over)return;playing=true;go.hidden=true;cv.focus();sfx.start()}
function lock(){if(dragMode||touch())return;try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(noLock)}catch(e){noLock()}}
// never been able to lock: fall back to dragging. Locked before: the browser wants a pause after Esc, so offer play again
function noLock(){if(locked){playing=false;go.hidden=false}else{dragMode=true;playing=true;go.hidden=true}}
go.addEventListener('click',()=>{begin();lock()});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===cv)locked=true;if(document.pointerLockElement!==cv&&!dragMode&&!touch()){playing=false;go.hidden=false;for(const k in keys)keys[k]=0}});
document.addEventListener('pointerlockerror',noLock);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===cv&&Math.abs(e.movementX)<400)look(e.movementX,e.movementY,.0022)});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(playing||e.code.startsWith('Key')){keys[e.code]=1;if(/Arrow|Space/.test(e.code))e.preventDefault()}});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)sfx.pause();else if(playing&&!state.over)sfx.start()});
// Safari may put the page away and bring it back whole without the event above
addEventListener('pagehide',()=>sfx.pause());addEventListener('pageshow',e=>{if(e.persisted&&playing&&!state.over)sfx.start()});
// ---------- input: touch (stick, button, drag anywhere else to look) ----------
const st=$('stick'),nub=st.firstElementChild;let stickId=null,lookId=null,lp=null,lp0=null;
const useTouch=()=>{document.body.classList.add('touch');if(!playing)begin()};
const setStick=e=>{const r=st.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width*.42),y=(e.clientY-r.top-r.height/2)/(r.height*.42);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}stick.x=Math.abs(x)<.12?0:x;stick.y=Math.abs(y)<.12?0:-y;nub.style.transform=`translate(${x*36}px,${y*36}px)`};
addEventListener('pointerdown',e=>{
  if(state.over)return;if(e.pointerType==='touch'){useTouch();sfx.start();const r=st.getBoundingClientRect(),pad=34;
    if(e.target.closest&&e.target.closest('#act')){act();$('act').style.transform='scale(.9)';return}
    if(stickId===null&&e.clientX>r.left-pad&&e.clientX<r.right+pad&&e.clientY>r.top-pad&&e.clientY<r.bottom+pad){stickId=e.pointerId;setStick(e)}
    else if(lookId===null){lookId=e.pointerId;lp=[e.clientX,e.clientY];lp0=lp;if(reading()){state.read.sw=0;state.read.swiped=0}}return}
  if(e.target===cv&&e.button===0){if(document.pointerLockElement===cv)act();else if(dragMode){drag=[e.clientX,e.clientY,0];if(reading()){state.read.sw=0;state.read.swiped=0}}}});
addEventListener('pointermove',e=>{if(e.pointerId===stickId)setStick(e);else if(e.pointerId===lookId){look(e.clientX-lp[0],e.clientY-lp[1],.0062);lp=[e.clientX,e.clientY]}
  else if(drag){const x=e.clientX-drag[0],y=e.clientY-drag[1];look(x,y,.004);drag=[e.clientX,e.clientY,drag[2]+Math.abs(x)+Math.abs(y)]}});
const up=e=>{$('act').style.transform='';if(e.pointerId===stickId){stickId=null;stick.x=stick.y=0;nub.style.transform=''}if(e.pointerId===lookId){if(reading()&&!state.read.swiped&&Math.hypot(e.clientX-lp0[0],e.clientY-lp0[1])<9)tapPage(e.clientX,e.clientY);lookId=null}if(drag&&e.pointerType!=='touch'){if(drag[2]<5)act();drag=null}};
// sound may only begin inside a finished tap on iOS (a finger going down does not count), and may have to begin again after a call or a lock
for(const t of['touchend','pointerup','click','keydown'])addEventListener(t,()=>{if(playing&&!state.over)sfx.start(true)},{capture:true,passive:true});
addEventListener('pointerup',up);addEventListener('pointercancel',up);
for(const t of['touchstart','touchmove','gesturestart'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
if(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches){document.body.classList.add('touch');go.hidden=true;playing=true}

// ---------- loop ----------
function render(){
  resize();const e=eyePos(),asp=R.w/R.h,fov=asp<1?Math.min(1.62,2*Math.atan(Math.tan(FOV*Math.PI/360)*Math.min(1.32,.82/asp))):FOV*Math.PI/180;
  const view=mat(M4.rz(-(frame.roll||0)),M4.rx(-game.pitch),M4.ry(-game.yaw),M4.tr(-e[0],-e[1],-e[2]));
  frame.held=frame.hold;setThroat();frame.flash=flash2(flash());frame.fx=effects();frame.mark=marks();ocean.pre();
  frame.fov=Math.min(2.45,Math.min(2.12,2*Math.atan(Math.tan(fov/2)*(1+.17*state.wideE)))*(state.zoom||1));
  frame.near_=game.w===field&&e[1]>9?.4:.05;   // high up there is nothing close, and far off there is a lot
  renderFrame(game.w,view,e,frame.fov);
  const h=aim();if(h!==game.hover){game.hover=h;$('ret').classList.toggle('on',!!h);$('act').classList.toggle('on',!!h)}}
let last=0,acc=0;
function loop(t){if(state.over)return;const dt=Math.min((t-last)/1000||0,.1);last=t;frame.T+=dt;acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120}sfx.tick(game.w,game.p,dt);render();if(!window.__hold)requestAnimationFrame(loop)}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),300)});
requestAnimationFrame(loop);
