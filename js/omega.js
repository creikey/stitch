'use strict';
// ================= PAST THE DOOR =================
// You walk toward a point. Everything there is stands on rings round the line you walk, and a ring at distance u is drawn
// at Z(1-e^(-u/Z)), e^(-u/Z) times its size: near you nothing is odd, and all of what is endless ends at Z. As you go, Z closes in.
const OEND=150;
const omega=World('omega',{fog:.02,fogY:1,surface:'grass',star:0,zoomS:0,wind:0,core:3,sky:{top:hex(0xdce8f6),mid:hex(0xdce8f6),hor:hex(0xdce8f6),low:hex(0xdce8f6),sun:[0,.3,-.95],sunCol:[.5,.45,.3]}});
const OSK={top:hex(0x5a7cc0),mid:hex(0x86a4d8),hor:hex(0xb4c8ea),low:hex(0x7c98cc)},ONI={top:hex(0x1a0a34),mid:hex(0x34104a),hor:hex(0x5a2060),low:hex(0x100620)};
const oZ=()=>{const s=state.far,w=state.win;return(150*Math.exp(-s/30)+10)*(w?Math.pow(1-clamp(w.t/3.4,0,.985),1.6):1)};
const oTw=()=>.13*E3_((state.far-16)/50);
// where ring u is: place, size, roll
const oAt=u=>{const Z=oZ(),e=Math.exp(-u/Z),s=state.far,T=frame.T,k=E3_((s-18)/45)*(state.calm?.4:1),b=u<0?0:(1-e)*(1-e);return{e,M:mat(M4.tr(k*b*Math.sin(T*.31+s*.05)*Z*.34,1.55+k*b*Math.cos(T*.23+s*.04)*Z*.22,-s-Z*(1-e)),M4.rz(oTw()*u),M4.sc(e,e,e))}};
(()=>{
  const w=omega,A=[.70,.66,.72],S=[.55,.48,.36],D=[.2,.7,.7];
  // floor: first snow, then boards out of every place you have been, narrower and narrower, then nothing to stand on
  const TX=['snow','slate','floor','boat','shore','moss','checkr','rug','ash','checkr','wheat','flesh','checkr'],tile=(t,h=1.35)=>p=>{box(p,-h,-1.67,-.66,h,-1.55,.62,{t,seg:1.35,noOcc:1})};
  w.floor1=TX.map(t=>prop(tile(t==='wheat'?'crop':t),A,S,D));
  // leaves torn out of something
  const leafQ=(p,M,c=0xfff0c8)=>{const q=(x,y,z=0)=>M4.pt(M,[x,y,z]),n=M4.dir(M,[0,0,1]);for(const s of[1,-1])p.grids.push({q:[q(-.15,-.21,.004*s),q(.15,-.2,.012*s),q(.14,.21,.004*s),q(-.16,.2)],uv:[[0,0],[.5,0],[.5,.7],[0,.7]],n:n.map(v=>v*s),k:{t:'fluff',c,glow:1.0}});for(let i=0;i<4;i++)for(const s of[1,-1])quad(p,q(-.1,-.12+i*.08,.014*s),q(.06+rnd(i,s,4)*.05,-.12+i*.08,.014*s),q(.06+rnd(i,s,4)*.05,-.105+i*.08,.014*s),q(-.1,-.105+i*.08,.014*s),{t:'white',c:0x3a2a5a},n.map(v=>v*s))};
  w.pages=[0,1,2].map(v=>prop(p=>{for(let i=0;i<9;i++){const a=rnd(i,v,821)*6.283,r=1.6+rnd(i,v,822)*4.2;leafQ(p,mat(M4.tr(Math.cos(a)*r,Math.sin(a)*r,(rnd(i,v,823)-.5)*1.6),M4.ry(rnd(i,v,824)*6),M4.rx(rnd(i,v,825)*6),M4.sc(1.3,1.3,1.3)))}}));
  w.storm=prop(p=>{for(let i=0;i<46;i++)leafQ(p,mat(M4.tr((rnd(i,1,826)-.5)*16,(rnd(i,2,826)-.5)*11,(rnd(i,3,826)-.5)*16),M4.ry(rnd(i,4,826)*6),M4.rx(rnd(i,5,826)*6)))});
  // openings into everywhere else, hung round the way and turning with it
  const VIEW=()=>[[ocean,[4,2.2,-9],.35],[house,[-1.2,1.6,3.2],.25],[field,[7,2.4,14],.45],[heaven,[0,1.6,.1],0],[hell,[-2,2.6,-10],Math.PI+.2],[mount,[1.5,MY1+2.2,MZ1-7.5],.15],[deep,[1,1.8,-4.3],0]];
  // ragged holes, not windows
  const rag=[0,1,2].map(v=>{const o=[],n=22,q=i=>{const a=i%n/n*6.283,k=.72+.42*rnd(i%n,v,861)*(i%2?1:.55);return[Math.cos(a)*.86*k,Math.sin(a)*1.32*k]};for(let i=0;i<n;i++)o.push(0,0,0,...q(i),0,...q(i+1),0);return posMesh(o)});
  const wins=[0,1,2,3,4].map((_,wi)=>{const[a]=oneWay(omega,[0,0,0],0,ocean,[0,2,0],0,[[-.8,-1.3,.8,1.3]],null);a.S=M4.id();a.k=-1;a.mesh=rag[wi%3];a.dimCol=[.1,.04,.18];a.dim=()=>clamp((a.u-15)/9,0,1);a.on=()=>game.w===omega&&a.u>-1&&a.u<27&&state.far>9;return a});
  const WSTEP=5.4,winAt=i=>{const u=20+i*WSTEP-state.far;return{u,a:i*2.4+.4}};
  w.pre=()=>{w.back();const s=state.far,x=state.win,k=E3_((s-6)/26);for(const n in OSK)w.sky[n]=mixv(OSK[n],ONI[n],k);w.fog=.021*(1-E3_((s-3)/30))+.0035;w.star=E3_((s-12)/26);w.zoomS=s+(x?x.t*x.t*3:0);w.core=Math.max(.35,5.4-s*.022-(x?x.t*1.3:0));
    const i0=Math.max(0,Math.ceil((s-20-2)/WSTEP)),V=VIEW();for(let i=i0;i<i0+5;i++){const p=wins[i%5],{u,a}=winAt(i);p.u=u;if(game.w!==omega)continue;const q=oAt(u),c=[Math.cos(a+oTw()*u)*3.7,Math.sin(a+oTw()*u)*3.0+.4],P=[q.M[12]+c[0]*q.e,q.M[13]+c[1]*q.e,q.M[14]],yaw=-Math.sin(a+oTw()*u)*0-c[0]*.13,F=mat(M4.tr(...P),M4.ry(yaw),M4.rz(oTw()*u*1.5+Math.sin(i)*.4));reframe(p,F,yaw);p.S=M4.sc(q.e,q.e,q.e);
      if(p.k!==i){p.k=i;const[W,pos,y]=V[i%V.length],B={world:W,F:mat(M4.tr(...pos),M4.ry(y)),yaw:y};B.n=M4.dir(B.F,[0,0,1]);B.p=pos;p.B=B;p.B.F=mat(M4.tr(...pos),M4.ry(y+Math.PI));p.B.n=M4.dir(p.B.F,[0,0,1]);p.B.yaw=y+Math.PI}
      const t=p.B;p.to=t;p.M=M4.mul(M4.mul(t.F,M4.ry(Math.PI)),p.Fi);p.dyaw=0}};
  w.back=()=>{const k=1-E3_((state.far-9)/34);omegaDoor[1].S=k>=1?null:M4.mul(M4.tr(0,1.5*(1-k),0),M4.sc(Math.max(k,.001),Math.max(k,.001),1))};
  w.draw=(d,cam)=>{const s=state.far,T=frame.T,x=state.win;
    const each=(st,off,lo,hi,f)=>{for(let i=Math.max(lo,Math.ceil((s-off-3)/st));;i++){const u=off+i*st-s;if(u>hi)break;const q=oAt(u);if(q.e<.004)break;f(i,q,u)}};
    each(1.28,.6,-3,95,(i,q)=>{const t=i<9?0:i<16?1:2+((i-16)/4|0)%(TX.length-2),k=1-E3_((i*1.28-34)/30);if(k>.004)d(w.floor1[t],mat(q.M,M4.tr(0,-1.6*0,0),M4.rz((1-k)*Math.sin(i*1.7)*.8),M4.sc(k,1,1)))});
    each(2.1,7,0,60,(i,q)=>{const k=1-E3_((i*2.1-30)/30);if(k>.01)d(w.pages[i%3],mat(q.M,M4.rz(T*(.35+.1*(i%3))*(i%2?1:-1)+i),M4.sc(k,k,k)))});
    if(s>3&&s<62){const k=E3_((s-3)/9)*(1-E3_((s-40)/20));for(let i=0;i<3;i++)d(w.storm,mat(M4.tr(0,1.8,-s-5),M4.rz(T*(.22+i*.09)*(i%2?-1:1)+i*2),M4.ry(T*.17*(i-1)),M4.sc((.8+i*.35)*k,(.8+i*.35)*k,(.8+i*.35)*k)))}
    if(s<16){const f=mount.flakes,k=1-s/16;for(let i=-1;i<=0;i++)for(let j=-1;j<=0;j++)for(let n=-1;n<=0;n++)d(f,mat(M4.tr(cam[0]+i*12+(T*6)%12*0,cam[1]+j*9+1,cam[2]+n*12),M4.tr((T*5)%6,-(T*2)%3,0),M4.sc(1,1,k)))}};
  w.height=()=>0;
  w.bound=p=>{const s=state.far,m=1.05*(1-E3_((s-100)/45))+.04;p[0]=clamp(p[0],-m,m);if(s>7)p[2]=Math.min(p[2],-s);else if(p[2]>-.2&&Math.abs(p[0])>3)p[0]=0};
})();
const omegaDoor=portalPair(mount,[0,MY2,GZ_-.12],0,omega,[0,0,0],Math.PI,[[-4*DX,0,4*DX,11.2*DY]],[-4*DX,-.3,4*DX,11.2*DY]);
omegaDoor[0].on=()=>state.peak>.004;omegaDoor[0].dim=haze;omegaDoor[0].dimCol=[.80,.86,.94];
// behind you it dwindles to nothing; it does not go out
omegaDoor[1].on=()=>state.far<44;omegaDoor[1].dim=null;

// ---------- walking there. It draws you on by itself, a little more with every step, and there is no going back
function onward(dt){const g=game,s=state;if(g.w!==omega){frame.echo=0;return false}
  {const u=E3_((s.far-14)/50);frame.echo=(s.calm?.35:.80)*u*(s.win?1:1);frame.echoM=[.0035+.012*Math.sin(s.far*.055),.006+.020*u*(1+.5*Math.sin(s.far*.09))]}
  const w=s.win;if(!w){
    s.ot+=dt;const v=.25+2.2*E3_((s.far-4)/60);if(s.far>2)g.p[2]-=v*dt;s.far=Math.max(s.far,-g.p[2]);
    if(s.org===undefined||(s.org-=dt)<=0){if(s.far>5){s.org=2.72;s.orn=(s.orn===undefined?-1:s.orn)+1;sfx.organ(s.orn,.45+.75*clamp(s.far/120,0,1))}}
    // your eyes go where everything goes
    const k=E3_((s.far-10)/60)*1.6*dt;g.yaw-=Math.atan2(Math.sin(g.yaw),Math.cos(g.yaw))*Math.min(1,k);g.pitch-=g.pitch*Math.min(1,k);
    frame.roll=(s.calm?.2:1)*.16*Math.sin(s.far*.09)*E3_((s.far-24)/40);s.zoom=1+.55*E3_((s.far-26)/105);
    if(s.far>=OEND){s.win={t:0};sfx.amen();s.shake=.6}
    return false}
  w.t+=dt;const u=clamp(w.t/3.4,0,1);g.v=[0,0,0];g.bob*=.95;g.p[2]=-s.far;g.p[0]*=Math.exp(-dt*3);g.yaw-=Math.atan2(Math.sin(g.yaw),Math.cos(g.yaw))*Math.min(1,dt*4);g.pitch-=g.pitch*Math.min(1,dt*4);s.zoom=1.55*(1-E3_(u))+.35*E3_(u);frame.roll*=Math.exp(-dt*2);
  if(w.t>3.5&&!w.shown){w.shown=1;victory()}
  return true}
const whiteOut=()=>{const w=state.win;return w?[1,.98,.9,E3_((w.t-1.9)/1.4)]:null};

// ---------- YOU WON
function victory(){
  try{localStorage.removeItem(JKEY)}catch(e){}   // the next one starts with an empty book
  const c=document.createElement('canvas'),x=c.getContext('2d'),dark=document.createElement('div');c.id='won';dark.id='dark';
  c.style.cssText='position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;z-index:8;opacity:0;transition:opacity .5s';dark.style.cssText='position:fixed;inset:0;background:#000;z-index:9;opacity:0;transition:opacity 1.6s;pointer-events:none';document.body.append(c,dark);
  const say=document.createElement('div');say.setAttribute('role','status');say.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';document.body.append(say);say.textContent='You won';
  const F={Y:['10001','10001','01010','00100','00100','00100','00100'],O:['01110','11011','10001','10001','10001','11011','01110'],U:['10001','10001','10001','10001','10001','11011','01110'],W:['10001','10001','10001','10101','10101','11011','10001'],N:['10001','11001','11101','10111','10011','10001','10001'],'!':['1','1','1','1','1','0','1']};
  const calm=state.calm,conf=Array.from({length:90},(_,i)=>({x:Math.random(),y:-Math.random()*1.4,v:.16+Math.random()*.2,s:Math.random(),a:Math.random()*6,k:i%5}));let t0=0,W=0,H=0;sfx.fanfare();
  const draw=now=>{if(!t0)t0=now;const t=(now-t0)/1000,k=Math.max(2,Math.round(Math.min(innerWidth,innerHeight)/190));const w=Math.ceil(innerWidth/k),h=Math.ceil(innerHeight/k);if(w!==W||h!==H){W=c.width=w;H=c.height=h}
    if(t>.02)c.style.opacity=1;const cx=W/2,cy=H*.47,R=Math.hypot(W,H);
    const g=x.createRadialGradient(cx,cy,4,cx,cy,R*.6);g.addColorStop(0,'#fff6b0');g.addColorStop(.35,'#ffb428');g.addColorStop(1,'#e02c5c');x.fillStyle=g;x.fillRect(0,0,W,H);
    const n=16,sp=calm?0:t*.16;for(let i=0;i<n;i++){x.beginPath();x.moveTo(cx,cy);const a=i/n*6.283+sp;x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);x.lineTo(cx+Math.cos(a+.196)*R,cy+Math.sin(a+.196)*R);x.fillStyle=i%2?'rgba(255,255,255,.26)':'rgba(255,240,120,.34)';x.fill()}
    for(let r=0;r<2;r++){const q=(t*.35+r*.5)%1;x.strokeStyle=`rgba(255,255,255,${.5*(1-q)})`;x.lineWidth=5;x.beginPath();x.arc(cx,cy,q*R*.6,0,7);x.stroke()}
    const rows=['YOU','WON!'],cols=s=>[...s].reduce((a,ch)=>a+F[ch][0].length+1,-1),px=Math.max(2,Math.floor(Math.min(W*.86/cols('WON!'),H*.72/15.5))),gap=px*1.6;let id=0;
    rows.forEach((s,ri)=>{let X=Math.round(cx-cols(s)*px/2),Y0=Math.round(cy-(14*px+gap)/2+ri*(7*px+gap));for(const ch of s){const m=F[ch],q=clamp((t-.15-id*.13)/.55,0,1),b=1-Math.pow(1-q,3),bounce=q<1?Math.sin(q*3.14)*px*1.6:0,wv=calm?0:Math.sin(t*3.2+id*.7)*px*.42*(q>=1?1:0),Y=Math.round(Y0-(1-b)*H+bounce*-1+wv);id++;
        const cell=(ox,oy,f)=>m.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1'){x.fillStyle=f(j,i);x.fillRect(X+i*px+ox,Y+j*px+oy,px,px)}})),e=Math.max(2,px*.55|0);
        for(let o=e+2;o>0;o--)cell(o,o,()=>o>e?'#3a0a28':'#a0184c');for(const[ox,oy]of[[-2,0],[2,0],[0,-2],[0,2]])cell(ox,oy,()=>'#3a0a28');cell(0,0,j=>['#fffbe0','#fff08a','#ffe04a','#ffcc28','#ffb01c','#ff9420','#ff7a28'][j]);
        m.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1'&&(j===0||m[j-1][i]!=='1')){x.fillStyle='#fff';x.fillRect(X+i*px,Y+j*px,px,Math.max(1,px>>2))}}));
        const gl_=((t*1.1-id*.12)%2.2);if(!calm&&q>=1&&gl_>0&&gl_<.5){const j=Math.floor(gl_/.5*7);cell(0,0,(jj)=>jj===j?'#ffffff':['#fffbe0','#fff08a','#ffe04a','#ffcc28','#ffb01c','#ff9420','#ff7a28'][jj])}
        X+=(m[0].length+1)*px}});
    for(const p of conf){const y=p.y+t*p.v*(calm?.5:1),yy=((y+.1)%1.25)-.1,X=(p.x+Math.sin(t*1.3+p.a)*.03)*W,Y=yy*H,f=Math.abs(Math.cos(t*(2+p.s*2)+p.a)),a=6+p.s*5;if(y<-.1)continue;if(p.k<3){x.fillStyle='#fff4d4';x.fillRect(X|0,Y|0,Math.max(1,a*f)|0,a*1.35|0);if(f>.5){x.fillStyle='#6a5a90';for(let j=1;j<4;j++)x.fillRect((X+a*f*.2)|0,(Y+j*a*.3)|0,(a*f*.6)|0,1)}}else{x.fillStyle=['#3cd0e8','#ff4f8a'][p.k-3];x.fillRect(X|0,Y|0,Math.max(1,a*.6*f)|0,a*.6|0)}}
    if(t>11){dark.style.opacity=1;dark.style.pointerEvents='auto'}
    if(t>13.2){blackout();return}requestAnimationFrame(draw)};
  requestAnimationFrame(draw)}
// and then nothing, until the page is loaded again
function blackout(){state.over=true;playing=false;sfx.hush();try{document.exitPointerLock()}catch(e){}for(const q of[...document.body.children])if(q.id!=='dark')q.style.display='none';document.body.style.background='#000';const d=$('dark');d.style.transition='none';d.style.opacity=1;d.style.cursor='none'}
