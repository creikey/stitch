'use strict';
// ================= THE JOURNAL =================
// Six leaves, all torn out. Each leans toward how the next is come by, but only as something he remembers, never as an instruction
// (the user found an earlier set too on the nose): left, and the rabbit at home / looking long enough / the third post / the chair
// and the scarecrow / the door with a cold side / leave something out and it burns.
const LEAVES={
  1:["I left my brother","on the island.","","He was six. He'd only","hold my left hand, so","that's the way we","always went.","","He cried because his","rabbit was at home. I","said we'd go back for it.","","I came home alone."],
  2:["We played hide and seek.","I counted to ten and","got in the boat.","","Dad sat on the beach","for weeks, staring at","the place I'd told him.","After a while you'd","swear you saw it too.","","It was the wrong island.","He was still alive then."],
  3:["He had a way of going","behind things and not","being there.","","I said I'd blocked up","where he got out.","He said I'd blocked one.","","Three posts. Two of us.","He thought that was","so funny.","","I knew where he was."],
  4:["They looked for nine","days.","","The night they stopped,","Dad broke a chair and","went out to the field","with what was left of it.","","There was straw all over","the yard. He never hit","it hard enough to find","what I'd put there."],
  5:["We have a door with no","wall. He used to run","round and round it.","He said it was colder","on one side.","","I put the worst page","where it would keep.","","Cold things don't rot.","They just stay how","you left them."],
  6:["He waited for me.","That is how he died.","He was good at hiding","and he waited.","","I've told this before and","left things out. It never","lasts. It's ash by the","time I look up.","","So this is all of it.","I did it. I was nine.","Both of those are true."]};
const LASTLEAF=6,journal={has:{}},JKEY='stitch.pages';
try{journal.has=JSON.parse(localStorage.getItem(JKEY)||'{}')||{};localStorage.removeItem('stitch.journal')}catch(e){}
const keepLeaf=n=>{journal.has[n]=1;try{localStorage.setItem(JKEY,JSON.stringify(journal.has))}catch(e){}};
const F1=[.62,1.35];
const PW=236,PH=312,pg=document.createElement('canvas'),px2=pg.getContext('2d'),said=document.createElement('div');pg.width=PW;pg.height=PH;pg.id='page';said.id='said';said.setAttribute('aria-live','polite');
{const s=document.createElement('style');s.textContent=`@font-face{font-family:Hand;src:url(${HAND}) format('woff2');font-weight:700}
#page{position:fixed;left:50%;top:50%;height:min(88vh,122vw);width:auto;image-rendering:pixelated;pointer-events:none;visibility:hidden;transform:translate(-50%,60%) rotate(5deg);opacity:0;transition:transform .42s cubic-bezier(.2,.9,.3,1),opacity .2s,visibility 0s .3s;filter:drop-shadow(0 10px 0 rgba(0,0,0,.35))}
#page.on{visibility:visible;opacity:1;transform:translate(-50%,-50%) rotate(-.6deg);transition:transform .42s cubic-bezier(.2,.9,.3,1),opacity .2s}
#page.turn{transform:translate(-74%,-50%) rotate(-7deg) scaleX(.25);opacity:.2;transition:transform .16s ease-in,opacity .16s}
#page.back{transform:translate(-26%,-50%) rotate(6deg) scaleX(.25);opacity:.2;transition:transform .16s ease-in,opacity .16s}
#said{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){#page,#page.on,#page.turn,#page.back{transition:none}}`;document.head.appendChild(s);document.body.append(pg,said)}
if(document.fonts)document.fonts.load('700 22px Hand','abc').catch(()=>{});
const jag=(i,s)=>4+rnd(i>>1,s,401)*9+rnd(i>>3,s,402)*13;
const arrows=(c,l,r)=>{for(const[on,x,s]of[[l,24,-1],[r,PW-20,1]])if(on)for(let i=0;i<5;i++){c.fillStyle='#8a2440';c.fillRect(x+s*i*2-1,PH-20-(4-i)*2,2,(4-i)*4+2)}};
function leafDraw(what,k,prev,next){ // what: a leaf number, or 0 for the place where leaves are missing. k: letters written so far
  const c=px2;c.clearRect(0,0,PW,PH);
  const paper=(x0,seed,lift)=>{for(let y=4;y<PH-4;y+=2){const r=PW-6-rnd(y>>2,seed,403)*2;for(let x=x0;x<r;x+=2){const v=rnd(x>>1,y>>1,seed),q=smooth((x>>1)&63,(y>>1)&63,8,seed+7),e=Math.min(1,(r-x)/14,(y-2)/14,(PH-6-y)/14);const g=232+v*10+q*14-lift-(1-e)*46;c.fillStyle=`rgb(${g|0},${g-14|0},${g-52-(1-e)*20|0})`;c.fillRect(x,y,2,2)}}};
  // the board of the book behind
  c.fillStyle='#4a1626';c.fillRect(0,0,PW,PH);c.fillStyle='#2e0c18';c.fillRect(0,0,9,PH);c.fillStyle='#6a2438';c.fillRect(9,2,2,PH-4);
  if(what===0){
    paper(16,21,34);for(let s=0;s<7;s++)for(let y=5+s;y<PH-5;y+=2){const w=9+(6-s)*5+jag(y+s*37,s+30)*.8;const g=236-s*5+rnd(y,s,404)*8;c.fillStyle=`rgb(${g|0},${g-14|0},${g-54|0})`;c.fillRect(12,y,w,2);c.fillStyle='rgba(60,30,30,.5)';c.fillRect(12+w,y,1,2)}
    c.font='700 21px Hand, cursive';c.fillStyle='#3a2a52';const bits=['I l','on','He','ho','th','al','He','ra','I c'];for(let i=0;i<9;i++)c.fillText(bits[i].slice(0,2+i%2),15,44+i*29);arrows(c,prev,next);return}
  paper(12,what+10,0);const miss=[1,2,3,4,5,6].filter(n=>!journal.has[n]).length;
  for(let y=5;y<PH-5;y+=2)for(let s=0;s<Math.min(4,miss);s++){c.fillStyle=s%2?'#cdb891':'#e3d1a8';c.fillRect(11+s*2,y,Math.max(1,jag(y+what*19+s*11,s+what)*.22),2)}
  c.fillStyle='rgba(110,140,190,.28)';{const n=(LEAVES[what]||[]).length,h=Math.min(26,(PH-78)/Math.max(1,n-1)),y0=46+Math.max(0,(9.2-n)*13)+4;for(let y=y0-Math.floor((y0-30)/h)*h;y<PH-14;y+=h)c.fillRect(26,Math.round(y),PW-44,1)}
  c.font=(LEAVES[what]||[]).length>11?'700 20px Hand, "Comic Sans MS", cursive':'700 22px Hand, "Comic Sans MS", cursive';c.textBaseline='alphabetic';let n=k;const L=LEAVES[what]||[];{const wd=Math.max(...L.map(t=>c.measureText(t).width),1);if(wd>PW-56)c.font=`700 ${Math.floor((L.length>11?20:22)*(PW-56)/wd)}px Hand, "Comic Sans MS", cursive`}const lh=Math.min(26,(PH-78)/Math.max(1,L.length-1)),y0=46+Math.max(0,(9.2-L.length)*13);
  L.forEach((t,i)=>{const w=t.slice(0,Math.max(0,n));n-=t.length;if(!w)return;let x=32+(rnd(i,what,405)*5|0);for(let j=0;j<w.length;j++){const ch=w[j];c.fillStyle=rnd(i,j,406)>.8?'#4a3a66':'#2c1c48';c.fillText(ch,x,y0+i*lh+(rnd(j,i,407)-.5)*2.2|0);x+=c.measureText(ch).width}});
  arrows(c,prev,next)}
const leafLen=n=>(LEAVES[n]||[]).join('').length;
// The book as it stands: what has been found, in order, with one torn stub wherever something is missing
const bookSeq=()=>{const q=[];for(let n=1;n<=LASTLEAF;n++)if(journal.has[n])q.push(n);else if(q[q.length-1]!==0)q.push(0);return q};
const reading=()=>!!(state.read&&state.read.seq);
function openLeaves(at,o){const seq=bookSeq();state.read=Object.assign({t:0,seq,j:Math.max(0,seq.indexOf(at)),k:999,sw:0},o);sfx.page()}
const openJournal=()=>{loose.journal.where='held';openLeaves(bookSeq()[0])};   // off its cord and into your hands
const foundLeaf=n=>{keepLeaf(n);openLeaves(n,{k:0});sfx.leaf()};
function closeLeaf(){if(state.read.t<.35)return;state.read=null;sfx.page()}   // not by a click meant for something else
function flip(d){const r=state.read;if(!reading()||r.wait>0||!(r.j+d in r.seq))return;r.j+=d;r.k=999;r.wait=.17;r.dir=d;sfx.page()}
// a hand that writes stops for breath at the end of a thought, and longer before the last line
const breaths=n=>{const L=LEAVES[n]||[],o={};let c=0;L.forEach((t,i)=>{c+=t.length;if(L[i+1]==='')o[c]=.55;if(i===L.length-2)o[c]=1.1});return o};
let leafShown=null;
function leafTick(dt){const r=state.read,on=reading();
  if(!on){if(leafShown!==null){leafShown=null;pg.classList.remove('on','turn','back');said.textContent=''}return}
  // the stick or the keys turn the pages; keep holding and they go on turning
  const x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+(Math.abs(stick.x)>.5?Math.sign(stick.x):0),d=Math.sign(x);
  if(r.was===undefined)r.was=d;   // still walking sideways when it opened: that is not a turn
  if(d!==r.was){r.was=d;r.rep=.55;if(d)flip(d)}else if(d&&r.rep!==undefined&&(r.rep-=dt)<=0){r.rep=.4;flip(d)}
  if(r.wait>0){pg.classList.add(r.dir>0?'turn':'back');r.wait-=dt;if(r.wait>0)return;pg.classList.remove('turn','back')}
  const w=r.seq[r.j],o=Math.floor(r.k);if(r.rest>0)r.rest-=dt;else r.k=Math.min(999,r.k+dt*24);const id=w+':'+r.j+':'+r.seq.length,n=Math.floor(r.k);
  if(n!==o&&n<999&&w){const b=breaths(w)[n];if(b)r.rest=b}
  if(leafShown!==id||(n!==o&&o<=leafLen(w))){if(leafShown!==id)said.textContent=(LEAVES[w]||['the pages here have been torn out']).join(' ');leafShown=id;leafDraw(w,n,r.j>0,r.j<r.seq.length-1);if(n%3===0&&n<leafLen(w)&&w)sfx.scratch()}
  pg.classList.add('on')}
// fingers: a swipe turns, and so does a tap on either edge of the page
const swipe=dx=>{const r=state.read;if(r.swiped)return;r.sw+=dx;if(Math.abs(r.sw)>44){r.swiped=1;flip(r.sw<0?1:-1)}};
const tapPage=(x,y)=>{const b=pg.getBoundingClientRect();if(y>b.top&&y<b.bottom)x<b.left+b.width*.3?flip(-1):x>b.right-b.width*.3&&flip(1)};
let wheelT=0;addEventListener('wheel',e=>{if(!reading()||e.timeStamp-wheelT<260||Math.abs(e.deltaY)+Math.abs(e.deltaX)<4)return;wheelT=e.timeStamp;flip(e.deltaY+e.deltaX>0?1:-1)},{passive:true});
// the book itself, and a loose leaf
const bookM=prop(p=>{box(p,-.19,-.26,-.045,.19,.26,-.025,{t:'white',c:0xd02848,noOcc:1});box(p,-.19,-.26,.025,.19,.26,.045,{t:'white',c:0xd02848,noOcc:1});box(p,-.205,-.262,-.047,-.186,.262,.047,{t:'white',c:0x8a1c34,noOcc:1});box(p,-.18,-.245,-.025,.165,.245,-.008,{t:'fluff',c:0xffeccc,noOcc:1});
  for(let i=0;i<7;i++)box(p,-.18,-.245+i*.07,-.006+i*.003,-.10+rnd(i,9)*.07,-.18+i*.07,-.003+i*.003,{t:'fluff',c:0xffe8c0,noOcc:1});box(p,-.10,-.10,.045,.10,.12,.05,{t:'gold',noOcc:1});box(p,-.07,-.07,.05,.07,.09,.053,{t:'white',c:0x5a1428,noOcc:1})},[.86,.74,.76],[.5,.42,.32],[.2,.6,.8]);
const pageM=prop(p=>{for(const s of[1,-1]){p.grids.push({q:[[-.13,.004*s,-.18],[.13,.012*s,-.17],[.12,.02+.004*s,.18],[-.14,.002+.004*s,.17]],uv:[[0,0],[.5,0],[.5,.7],[0,.7]],n:[0,s,0],fn:[0,1,0],k:{t:'fluff',c:0xfff0c8,glow:1.02}})}for(let i=0;i<5;i++)box(p,-.09,.022,-.12+i*.055,.05+rnd(i,3)*.04,.026,-.112+i*.055,{t:'white',c:0x3a2a5a,noOcc:1})});
const cordM=prop(p=>box(p,-.008,0,-.008,.008,1,.008,{t:'white',c:0xe03050,noOcc:1}));
const BOOKAT=[-1.0,1.5,1.15],bookBase=()=>mat(M4.tr(BOOKAT[0],3,BOOKAT[2]),M4.rz(state.calm?0:Math.sin(frame.T*.8)*.02),M4.tr(0,-3,0));
const bookDraw=(d,f)=>{if(f!==1&&loose.journal.where!=='hang')return;const B=bookBase();d(bookM,mat(B,M4.tr(0,BOOKAT[1],0),M4.ry(Math.PI-.5+(state.calm?0:Math.sin(frame.T*.5)*.3)),M4.sc(1.35,1.35,1.35)))};
{const h1=house.draw;house.draw=(d,...a)=>{h1(d,...a);const B=bookBase();d(cordM,mat(B,M4.tr(0,BOOKAT[1]+.35,0),M4.sc(1,3-BOOKAT[1]-.35,1)));bookDraw(d)}}
house.inter.push({b:[BOOKAT[0]-.24,1.22,BOOKAT[2]-.24,BOOKAT[0]+.24,1.82,BOOKAT[2]+.24],far:9,on:()=>loose.journal.where==='hang',act:openJournal,draw:d=>bookDraw(d)},{b:[BOOKAT[0]-.3,1.1,BOOKAT[2]-.3,BOOKAT[0]+.3,1.95,BOOKAT[2]+.3],slot:'journal',draw:d=>bookDraw(d,1),act(){loose.journal.where='hang';sfx.cloth()}});
looseDraw.journal=(d,p,y)=>d(bookM,mat(M4.tr(p[0],p[1]+.06,p[2]),M4.ry(y),M4.rx(-1.5708),M4.sc(1.35,1.35,1.35)));
// the first leaf, on the boards in front of you as you come up the stairs
{const M=mat(M4.tr(F1[0],.035,F1[1]),M4.ry(.5),M4.sc(1.35,1.35,1.35)),dr=d=>d(pageM,M),h2=house.draw;house.draw=(d,...a)=>{h2(d,...a);if(!journal.has[1])dr(d)};
house.inter.push({b:[F1[0]-.28,0,F1[1]-.28,F1[0]+.28,.2,F1[1]+.28],far:9,paper:1,on:()=>!journal.has[1],draw:dr,act:()=>foundLeaf(1)})}
// Laid down, it stays only as long as you look at it. Out of your sight it is back on its cord
const inView=(q,m=.35)=>{const o=eyePos(),v=sub(q,o),V=mat(M4.rx(-game.pitch),M4.ry(-game.yaw)),c=M4.dir(V,v),t=Math.tan((frame.fov||1.3)/2),z=-c[2];return z>0&&Math.abs(c[1])<t*z+m&&Math.abs(c[0])<t*z*(R.w/R.h||1.8)+m};
function bookWatch(dt){const L=loose.journal;if(L.where!=='floor'){L.lost=0;return}
  let s;if(L.w===game.w){const p=loosePos('journal');s=inView([p[0],p[1]+.1,p[2]])}
  else s=portals.some(o=>o.world===game.w&&o.to&&o.to.world===L.w&&(!o.on||o.on(eyePos()))&&inView([o.p[0],o.p[1]+1,o.p[2]],1.2));
  L.lost=s?0:(L.lost||0)+dt;if(L.lost>.35){L.where='hang';sfx.lost()}}
