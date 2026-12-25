'use strict';
// ================= NINE PICTURES, SIX CARVINGS =================
// The attic holds three strips of three, for the three things nobody would guess: go against the doll / look where the dead
// man looks / shut the posts on him. Everything else (keep left, the chair leg, the ice, the table) is told by the journal.
// Each picture is painted at 128x128 and cut into four tiles.
const HN=192,HT=3;   // drawn at 192x192, kept as nine tiles
const paint=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.lineCap=g.lineJoin='round';f(g);const d=g.getImageData(0,0,n,n).data;return(x,y)=>{const i=((n-1-y)*n+x)*4;return d[i+3]<128?null:[d[i]&248,d[i+1]&248,d[i+2]&248]}};
// Somebody has been at this for years. Ink gone over again and again, dried red, stains, creases, torn edges
const HINTS=(()=>{
  const INK='#1a1418',RED='#a3121a',WET='#5e0a12',COLD='#26405c',RUST='#8a5a2c',PALE='#e8dcc0';
  let q=1;const R=()=>rnd(q++,13,951),J=j=>(R()-.5)*2*j;
  const res=(p,st=5)=>{const o=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/st));for(let k=1;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o};
  // a line is never one line
  const ln=(g,p,c=INK,w=1.1,n=3,j=.8)=>{const m=res(p);for(let k=0;k<n;k++){g.strokeStyle=c;g.globalAlpha=.62+.38*R();g.lineWidth=w*(.6+.8*R());g.beginPath();const ox=J(j*.8),oy=J(j*.8);m.forEach((v,i)=>{const x=v[0]+J(j)+ox,y=v[1]+J(j)+oy;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}g.globalAlpha=1};
  const el=(x,y,a,b=a,w=.05,N=18)=>{const s=R()*9;return Array.from({length:N+1},(_,i)=>{const t=i/N*6.283,k=1+w*Math.sin(t*3+s)+w*.7*Math.sin(t*5+s*2);return[x+Math.cos(t)*a*k,y+Math.sin(t)*b*k]})};
  const clipTo=(g,p,f)=>{g.save();g.beginPath();p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath();g.clip();f();g.restore()};
  const box_=p=>{const X=p.map(v=>v[0]),Y=p.map(v=>v[1]);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
  const hatch=(g,p,c=INK,sp=2.6,a=.9,w=.8,al=.75)=>clipTo(g,p,()=>{const[x0,y0,x1,y1]=box_(p),cx=(x0+x1)/2,cy=(y0+y1)/2,r=Math.hypot(x1-x0,y1-y0)/2+2,C=Math.cos(a),S=Math.sin(a);g.strokeStyle=c;for(let t=-r;t<r;t+=sp*(.6+.8*R())){g.globalAlpha=al*(.6+.4*R());g.lineWidth=w*(.6+.8*R());g.beginPath();g.moveTo(cx+C*-r-S*t+J(1),cy+S*-r+C*t+J(1));g.lineTo(cx+C*r-S*t+J(2),cy+S*r+C*t+J(2));g.stroke()}g.globalAlpha=1});
  const wash=(g,p,c,al=.35)=>clipTo(g,p,()=>{g.globalAlpha=al;g.fillStyle=c;const[x0,y0,x1,y1]=box_(p);g.fillRect(x0,y0,x1-x0,y1-y0);g.globalAlpha=1});
  const clear=(g,p)=>wash(g,p,'#cdb98f',.92);
  const sh=(g,p,o={})=>{if(o.clear!==0)clear(g,p);if(o.wash)wash(g,p,o.wash,o.al);if(o.h)hatch(g,p,o.h,o.sp,o.a,o.w);if(o.h2)hatch(g,p,o.h2,o.sp,(o.a??.9)+1.4,o.w);ln(g,p.concat([p[0]]),o.c||INK,o.lw||1.1,o.n||3,o.j??.7)};
  // black scribble, round and round
  const knot=(g,x,y,r,c=INK,n=26,w=.8)=>{g.strokeStyle=c;g.lineWidth=w;g.globalAlpha=.8;g.beginPath();let a=R()*6;for(let i=0;i<n;i++){a+=1.2+R()*2.9;const d=r*(.3+.7*R()),e=a-.9,h=r*(.5+.6*R());i?g.quadraticCurveTo(x+Math.cos(e)*h,y+Math.sin(e)*h,x+Math.cos(a)*d,y+Math.sin(a)*d):g.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.stroke();g.globalAlpha=1};
  const ring=(g,x,y,a,b=a,n=4,c=RED)=>{for(let k=0;k<n;k++)ln(g,el(x+J(1.5),y+J(1.5),a*(1+J(.08)),b*(1+J(.08)),.05),c,1.3,1,.8)};
  const go=(g,p,c=RED,s=9,n=5)=>{ln(g,p,c,1.9,n,1.3);const b=p[p.length-1],a=p[p.length-2],t=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const e of[2.55,-2.55])ln(g,[b,[b[0]+Math.cos(t+e)*s,b[1]+Math.sin(t+e)*s]],c,1.9,4,.9)};
  const no=(g,x,y,s=8)=>{ln(g,[[x-s,y-s],[x+s,y+s]],INK,2.2,5,1.3);ln(g,[[x+s,y-s],[x-s,y+s]],INK,2.2,5,1.3)};
  const tally=(g,x,y,n,c=RED,h=9)=>{for(let i=0;i<n;i++)ln(g,[[x+i*4.5,y],[x+i*4.5+J(1.2),y+h]],c,1.7,3,.6)};
  // handwriting nobody can read
  const note=(g,x,y,w,k,c=INK)=>{for(let i=0;i<k;i++){const L=w*(.55+.45*R());g.strokeStyle=c;g.lineWidth=.6;g.globalAlpha=.6;g.beginPath();let X=x;g.moveTo(X,y+i*4);while(X<x+L){X+=1.1+R()*.9;if(R()<.13){X+=2;g.moveTo(X,y+i*4+J(1));continue}g.lineTo(X,y+i*4+J(1.5))}g.stroke()}g.globalAlpha=1};
  const page=(g,s)=>{q=s*4001+17;g.setTransform(HN/128,0,0,HN/128,0,0);g.fillStyle=['#cbb68a','#c4ae84','#d0bd94','#bfa87c'][s%4];g.fillRect(0,0,128,128);
    for(let i=0;i<420;i++){g.globalAlpha=.10;g.fillStyle=R()<.5?'#8a6a3c':'#efe2be';const w=1+R()*7;g.fillRect(R()*128,R()*128,w,w*.7)}
    for(let i=0;i<4;i++){const x=R()*128,y=R()*128,r=10+R()*26,G=g.createRadialGradient(x,y,1,x,y,r);G.addColorStop(0,'rgba(84,52,20,.30)');G.addColorStop(.8,'rgba(84,52,20,.18)');G.addColorStop(.9,'rgba(60,34,12,.42)');G.addColorStop(1,'rgba(60,34,12,0)');g.globalAlpha=1;g.fillStyle=G;g.fillRect(0,0,128,128)}
    g.globalAlpha=1;for(const[a,b,c,d]of[[0,64+J(3),128,64+J(3)],[64+J(3),0,64+J(3),128]]){g.strokeStyle='rgba(70,44,20,.45)';g.lineWidth=1.1;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.strokeStyle='rgba(255,244,214,.4)';g.lineWidth=.7;g.beginPath();g.moveTo(a+1,b+1);g.lineTo(c+1,d+1);g.stroke()}
    for(let i=0;i<13;i++){g.save();g.translate(R()*120+4,R()*120+4);g.rotate(R()<.6?J(.25):1.57+J(.3));note(g,-14,-6,20+R()*34,1+(R()*5|0),R()<.22?RED:INK);g.restore()}
    for(let i=0;i<5;i++)knot(g,R()*128,R()*128,2+R()*4,R()<.3?RED:INK,18,.6)};
  const worn=g=>{ // grime toward the rim, blots, then the edge itself is torn away
    const G=g.createRadialGradient(64,64,48,64,64,94);G.addColorStop(0,'rgba(40,22,8,0)');G.addColorStop(1,'rgba(34,18,6,.72)');g.fillStyle=G;g.fillRect(0,0,128,128);
    for(let i=0;i<9;i++){const x=R()*128,y=R()*128,r=.5+R()*1.7;g.fillStyle=R()<.35?WET:INK;g.globalAlpha=.85;g.beginPath();g.arc(x,y,r,0,7);g.fill();if(R()<.4)ln(g,[[x,y],[x+J(2),y+4+R()*8]],g.fillStyle,.7,1,.3)}g.globalAlpha=1;
    g.globalCompositeOperation='destination-out';g.fillStyle='#000';for(let e=0;e<4;e++){g.save();g.translate(64,64);g.rotate(e*Math.PI/2);g.beginPath();g.moveTo(-70,-70);g.lineTo(70,-70);let d=2;for(let x=70;x>=-70;x-=3){d=clamp(d+J(1.5),.6,5);g.lineTo(x,-64+d)}g.closePath();g.fill();if(R()<.55){const c=6+R()*9;g.beginPath();g.moveTo(-70,-70);g.lineTo(-64+c+4,-70);g.lineTo(-64+c*.5+J(2),-64+c*.45);g.lineTo(-70,-64+c+3);g.closePath();g.fill()}g.restore()}g.globalCompositeOperation='source-over'};
  // ---- what keeps being drawn
  const wood=(g,x,y,r)=>{knot(g,x,y,r,INK,34,.9);knot(g,x+1,y,r*.8,'#1c2c24',22,.9);knot(g,x,y,r*.5,INK,14,1)};
  const man=(g,x,y,k=1)=>{sh(g,el(x,y-31*k,4.4*k,5.4*k),{h:INK,sp:1.6});knot(g,x,y-31*k,4.6*k,INK,26,.9);sh(g,[[x-6*k,y-25*k],[x+6*k,y-25*k],[x+7*k,y-9*k],[x-7*k,y-9*k]],{h:RUST,h2:INK,sp:2});for(const s of[-1,1]){ln(g,[[x+s*6*k,y-24*k],[x+s*9*k,y-14*k],[x+s*8*k,y-7*k]],INK,1.4);ln(g,[[x+s*3*k,y-9*k],[x+s*4*k,y]],INK,1.8)}};
  const doll=(g,x,y,k=1)=>{for(const s of[-1,1]){sh(g,[[x+s*4*k,y-7*k],[x+s*14*k,y-12*k],[x+s*15*k,y-7*k],[x+s*5*k,y-2*k]],{h:'#7a3040',sp:1.8,lw:.9});sh(g,[[x+s*1*k,y+6*k],[x+s*6*k,y+5*k],[x+s*8*k,y+17*k],[x+s*3*k,y+18*k]],{h:'#7a3040',sp:1.8,lw:.9})}sh(g,el(x,y,7.5*k,10*k,.05),{wash:'#8c3a4a',al:.4,h:'#7a3040',sp:1.7});for(let i=0;i<8;i++)ln(g,[[x+J(3.5*k),y-9*k],[x+J(6*k),y-13*k-R()*5*k]],RED,1.1,1,.5);knot(g,x,y-10*k,3.6*k,RED,14,1)};
  const head_=(g,x,y,k=1)=>{for(const s of[-1,1])sh(g,el(x+s*4*k,y-13*k,2.5*k,9*k,.06),{h:'#7a3040',sp:1.7,lw:.9});sh(g,el(x,y,8.5*k,8*k,.05),{wash:'#8c3a4a',al:.35,h:'#7a3040',sp:2});for(const s of[-1,1]){knot(g,x+s*3.2*k,y-1*k,1.7*k,INK,12,1)}ln(g,[[x-3*k,y+4*k],[x+3*k,y+4*k]],INK,1);for(let i=0;i<7;i++)ln(g,[[x+J(5*k),y+7*k],[x+J(5*k),y+11*k+R()*7*k]],RED,1.1,1,.4)};
  const him=(g,x,y,k=1)=>{ // the one in the middle
    for(const[p]of[[[[-13,2],[-27,-8],[-33,8],[-29,26]]],[[[-11,10],[-24,14],[-28,30],[-20,38]]],[[[13,0],[28,-12],[34,4],[31,22]]],[[[11,9],[23,16],[24,31],[17,40]]],[[[14,-6],[31,-24],[39,-13],[41,4]]]]){const m=p.map(v=>[x+v[0]*k,y+v[1]*k]);ln(g,m,INK,1.6*k,4,.8);m.slice(1,3).forEach(v=>knot(g,v[0],v[1],2*k,INK,8));const e=m[3];for(let i=0;i<4;i++)ln(g,[e,[e[0]+J(6*k),e[1]+(4+R()*6)*k]],INK,.8,1,.4)}
    for(let i=0;i<9;i++){const a=y+(22+i*2.6)*k;ln(g,[[x-(4-i*.3)*k+Math.sin(i)*2,a],[x+(4-i*.3)*k+Math.sin(i)*2,a]],INK,1,2,.4)}
    const H=[[-10,18],[-15,8],[-18,-6],[-15,-20],[-6,-29],[5,-30],[15,-24],[19,-11],[15,4],[12,14],[6,21],[-3,22]].map(v=>[x+v[0]*k,y+v[1]*k]);sh(g,H,{lw:1.4,n:5,j:1.1});wash(g,H,PALE,.45);hatch(g,H.slice(6),INK,2.2,1.1,.7);hatch(g,H.slice(0,4),INK,2.4,.4,.7);
    for(const[a,b,r]of[[-6,-5,7.2],[8.5,-13,4.6],[1,-22,3]]){const X=x+a*k,Y=y+b*k,q_=r*k;knot(g,X,Y,q_*1.35,INK,26,.8);sh(g,el(X,Y,q_,q_,.06),{lw:1,n:3});for(let i=0;i<7;i++){const t=i*.9;ln(g,[[X+Math.cos(t)*q_*.95,Y+Math.sin(t)*q_*.95],[X+Math.cos(t)*q_*.5,Y+Math.sin(t)*q_*.5]],RED,.6,1,.3)}g.fillStyle='#050305';g.beginPath();g.arc(X,Y,q_*.27+.6,0,7);g.fill()}
    ln(g,[[x+3*k,y-1*k],[x+1*k,y+8*k],[x+2*k,y+17*k]],WET,1.5,3,.6);for(let i=0;i<5;i++)ln(g,[[x-2*k,y+(1+i*3.6)*k],[x+6*k,y+(i*3.6)*k]],INK,.9,1,.4)};
  const roof=(g,x,y,w,h)=>{sh(g,[[x-w,y-h],[x+w,y-h],[x+w,y],[x-w,y]],{h:INK,sp:2.6,a:1.57,lw:1.3});sh(g,[[x-w,y],[x+w,y],[x+w,y+h],[x-w,y+h]],{h:INK,sp:1.7,a:1.5,lw:1.3});sh(g,[[x-5,y+h],[x+5,y+h],[x+5,y+h+7],[x-5,y+h+7]],{lw:1.3});ln(g,[[x-w-3,y-h-4],[x+w+3,y-h-4]],INK,.6,1,.3);for(const e of[-w-3,w+3])ln(g,[[x+e,y-h-7],[x+e,y-h-1]],INK,.6,1,.2)};
  const arc=(x,y,rx,ry,a,b)=>Array.from({length:31},(_,i)=>{const t=a+(b-a)*i/30;return[x+Math.cos(t)*rx,y+Math.sin(t)*ry]});
  const sea=(g,y0,y1,f=()=>0)=>{for(let y=y0;y<y1;y+=4.2){const x0=f(y),p=[];for(let x=x0;x<=126;x+=6)p.push([x,y+Math.sin(x*.21+y)*1.3+J(.8)]);if(p.length>1)ln(g,p,R()<.6?COLD:INK,.8,1+(R()<.4),.5)}};
  const bones=(g,x,y,k=1)=>{ // sat down, one arm along his knee
    const B=(p,w=2.6)=>{const m=p.map(v=>[x+v[0]*k,y+v[1]*k]);ln(g,m,INK,w*k+1.2,2,.4);ln(g,m,PALE,w*k-.5,2,.3);m.forEach(v=>knot(g,v[0],v[1],1.6*k,INK,7,.7))};
    B([[-2,-3],[13,-21],[18,0]]);B([[-3,-3],[9,-5],[24,-1]]);for(let i=0;i<6;i++)ln(g,[[x+(-8+i*.4)*k,y+(-9-i*3)*k],[x+(4+i*.2)*k,y+(-7-i*3)*k]],INK,1.1,2,.5);ln(g,[[x-3*k,y],[x-5*k,y-14*k],[x-2*k,y-28*k]],INK,1.6,3,.5);hatch(g,[[x-12*k,y+1],[x-5*k,y+1],[x-3*k,y-26*k],[x-10*k,y-24*k]],WET,1.7,1.2,1);
    B([[-2,-25],[11,-20],[24,-23]]);const H=[[-9,-33],[-7,-42],[0,-45],[7,-42],[9,-35],[7,-31],[7,-27],[0,-26],[-3,-30]].map(v=>[x+v[0]*k,y+v[1]*k]);sh(g,H,{lw:1.2,n:4});wash(g,H,PALE,.5);knot(g,x+4.5*k,y-36*k,2.5*k,INK,16,1);ln(g,[[x+1*k,y-28*k],[x+7*k,y-28.5*k]],INK,.8);sh(g,[[x-14*k,y-41*k],[x+13*k,y-42*k],[x+6*k,y-51*k],[x-7*k,y-51*k]],{h:INK,h2:INK,sp:1.3,lw:1.3});
    ln(g,[[x+24*k,y-23*k],[x+46*k,y-26*k]],INK,2.4*k,4,.5);ln(g,[[x+26*k,y-28*k],[x+25*k,y-18*k]],INK,1.6,3,.4)};
  const shoreline=[[0,86],[22,86],[40,92],[56,106],[66,128]];
  const eye=(g,x,y,k=1)=>{for(const s of[-1,1])ln(g,[[x-18*k,y],[x-8*k,y+s*8*k],[x+6*k,y+s*8*k],[x+18*k,y]],INK,1.2,4,.7);sh(g,el(x,y,7*k,7*k),{h:COLD,h2:INK,sp:1.5});g.fillStyle='#050305';g.beginPath();g.arc(x,y,2.8*k,0,7);g.fill();for(let i=0;i<8;i++)ln(g,[[x-14*k+i*4*k,y-8*k-R()*2],[x-16*k+i*4.6*k,y-14*k-R()*3]],INK,.7,1,.3)};
  const gate=(g,x,y,k=1)=>{for(let i=0;i<15;i++){const a=Math.PI+i/14*Math.PI,r=26+R()*5;ln(g,[[x+Math.cos(a)*r*k,y-13*k+Math.sin(a)*r*k],[x+Math.cos(a)*(r+7+R()*9)*k,y-13*k+Math.sin(a)*(r+7+R()*9)*k]],RED,1,2,.6)}for(const s of[-1,1])for(const[a,w,h]of[[10,2.6,38],[16,2.4,25],[21,2,15]])sh(g,[[x+s*(a-w)*k,y],[x+s*(a+w)*k,y],[x+s*(a+1)*k,y-h*k]],{h:COLD,sp:2,a:1.4});ln(g,[[x-8*k,y],[x-8*k,y-26*k],[x+8*k,y-26*k],[x+8*k,y]],INK,1.1,3,.6)};
  const club=(g,a,b,w=4)=>{const t=Math.atan2(b[1]-a[1],b[0]-a[0]),n=[-Math.sin(t),Math.cos(t)],p=[[a[0]+n[0]*w*.7,a[1]+n[1]*w*.7],[b[0]+n[0]*w,b[1]+n[1]*w],[b[0]-n[0]*w,b[1]-n[1]*w],[a[0]-n[0]*w*.7,a[1]-n[1]*w*.7]];sh(g,p,{wash:RUST,al:.55,h:INK,sp:2.2,a:t,lw:1.4,n:4})};
  const leaf=(g,x,y,k=1,t=.1)=>{const C=Math.cos(t),S=Math.sin(t),m=(a,b)=>[x+(a*C-b*S)*k,y+(a*S+b*C)*k],p=[m(-9,-12),m(9,-12),m(9,12),m(-9,12)];sh(g,p,{lw:1.3,n:4});wash(g,p,'#f2e8cc',.85);for(let i=0;i<5;i++)ln(g,[m(-6,-8+i*4),m(3+R()*3,-8+i*4)],INK,.8,1,.4);ring(g,x,y,14*k,16*k,4)};
  const track=(g,p,w)=>{g.lineCap='square';g.strokeStyle='#cbb68a';g.globalAlpha=.97;g.lineWidth=w;g.beginPath();p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.stroke();g.globalAlpha=1;g.lineCap='round'};
  const dark=(g,s=9)=>{for(let x=4;x<128;x+=s)for(let y=4;y<128;y+=s)wood(g,x+J(2),y+J(2),s*.72)};
  // tracks: one foot and then the other, each a little deeper than the last. shoe: yours. paw: a stuffed foot, and what it leaks
  const walk=(p,sp)=>{const m=res(p,1),o=[];let a=0;for(let i=1;i<m.length-1;i++){a+=Math.hypot(m[i][0]-m[i-1][0],m[i][1]-m[i-1][1]);if(a>=sp){a=0;const q=m[Math.max(0,i-3)],r=m[Math.min(m.length-1,i+3)];o.push([m[i][0],m[i][1],Math.atan2(r[1]-q[1],r[0]-q[0])])}}return o};
  const tread=(g,p,{sp=8,w=3.4,k=1,c=INK,paw=0}={})=>{const q=walk(p,sp);q.forEach(([x,y,t],i)=>{const s=i%2?1:-1,X=x-Math.sin(t)*w*s,Y=y+Math.cos(t)*w*s,u=i/q.length;g.save();g.translate(X,Y);g.rotate(t+s*.16+J(.10));g.scale(k,k);g.globalAlpha=.62+.38*u;
      if(paw){g.fillStyle=c;g.beginPath();g.ellipse(0,0,4.0,2.9,0,0,7);g.fill();for(const e of[-1.9,0,1.9]){g.beginPath();g.ellipse(4.4,e,1.25,1.05,0,0,7);g.fill()}g.globalAlpha=.8;g.fillStyle=WET;for(let n=0;n<3;n++){g.beginPath();g.arc(J(7),J(7),.4+R()*.9,0,7);g.fill()}}
      else{g.fillStyle=c;g.beginPath();g.ellipse(2.1,0,3.7,2.2,0,0,7);g.fill();g.beginPath();g.ellipse(-3.6,0,1.9,1.7,0,0,7);g.fill();g.strokeStyle='#cbb68a';g.lineWidth=.55;g.globalAlpha=.75;for(const e of[.2,1.7,3.2]){g.beginPath();g.moveTo(e,-1.8);g.lineTo(e,1.8);g.stroke()}}
      g.restore()});g.globalAlpha=1};
  const post=(g,x,y,h,w=8)=>{sh(g,[[x-w,y],[x-w*.88,y-h],[x-w*.3,y-h-4],[x+w*.4,y-h-1],[x+w*.88,y-h+2],[x+w,y]],{h:INK,h2:INK,sp:2.3,a:1.45,lw:1.6,n:5,j:1});for(const e of[.30,.72])ln(g,[[x-w,y-h*e],[x+w,y-h*e]],RUST,1.4,3,.6)};
  const run=(g,x,y,k=1)=>{const B=(p,w=2.4)=>{const m=p.map(v=>[x+v[0]*k,y+v[1]*k]);ln(g,m,INK,w*k+1.2,2,.4);ln(g,m,PALE,w*k-.5,2,.3);m.forEach(v=>knot(g,v[0],v[1],1.4*k,INK,7,.7))};
    B([[-3,-20],[-13,-12],[-22,-17]]);B([[-3,-20],[8,-15],[4,0],[9,0]]);for(let i=0;i<6;i++)ln(g,[[x+(-7+i*1.3)*k,y+(-24-i*2.8)*k],[x+(4+i*1.3)*k,y+(-21-i*2.8)*k]],INK,1.1,2,.5);ln(g,[[x-3*k,y-20*k],[x+5*k,y-40*k]],INK,1.8,3,.5);B([[4,-37],[-7,-31],[-14,-39]]);B([[4,-37],[12,-29],[20,-35]]);
    const H=[[1,-45],[2,-54],[9,-58],[16,-55],[18,-47],[15,-43],[14,-39],[7,-39]].map(v=>[x+v[0]*k,y+v[1]*k]);sh(g,H,{lw:1.2,n:4});wash(g,H,PALE,.5);knot(g,x+12*k,y-49*k,2.2*k,INK,16,1);sh(g,[[x-5*k,y-55*k],[x+21*k,y-58*k],[x+14*k,y-66*k],[x+2*k,y-65*k]],{h:INK,h2:INK,sp:1.3,lw:1.3})};
  const L=[
    // the doll: its tracks always go round the same way
    g=>{roof(g,64,60,20,13);const p=arc(64,62,46,44,1.55,-3.55);tread(g,p,{sp:8.5,w:3.6,k:.92,c:'#7a1420',paw:1});clear(g,el(27,82,17,20));doll(g,27,86,1.0);ring(g,27,82,19,22,3);note(g,84,110,34,3)},
    g=>{roof(g,64,58,19,13);ln(g,[[64,3],[64,38]],INK,1,2,.6);tread(g,arc(64,62,45,43,1.35,-1.05),{sp:8.5,w:3.6,k:.92,c:'#7a1420',paw:1});tread(g,arc(64,62,45,43,1.79,4.2),{sp:9,w:3.6,k:1,c:INK});clear(g,el(94,24,15,17));doll(g,95,27,.86);clear(g,[[24,2],[46,2],[46,40],[24,40]]);man(g,35,40,1.0);ring(g,64,108,17,9,3)},
    g=>{const p=[];for(let i=0;i<=150;i++){const u=i/150,t=1.75+u*12.3,r=57-u*19;p.push([64+Math.cos(t)*r,66+Math.sin(t)*r*.96])}tread(g,p,{sp:7.6,w:2.6,k:.78,c:INK});roof(g,64,64,14,9);clear(g,el(66,97,14,23));ln(g,[[66,122],[66,92]],INK,2.6,5,.6);head_(g,66,88,1.15);ring(g,66,86,17,22,4,RED);clear(g,[[4,4],[27,4],[27,24],[4,24]]);tally(g,11,8,2,RED,12);ring(g,15,14,12,10,3,INK)},
    // him on the sand, and what he is looking at
    g=>{sea(g,88,126,y=>y<92?40:y<106?52:66);ln(g,shoreline,INK,1.4,4,.8);hatch(g,shoreline.concat([[0,128]]),RUST,3,.35,.8);bones(g,27,90,1.2);go(g,[[84,58],[123,53]],RED,10,7);ring(g,29,47,15,13,4);ln(g,[[43,46],[120,40]],RED,.8,2,.6);note(g,64,12,54,4);ln(g,[[60,86],[126,84]],INK,.7,2,.4)},
    g=>{sea(g,88,126,y=>y<92?40:y<106?52:66);ln(g,shoreline,INK,1.4,4,.8);hatch(g,shoreline.concat([[0,128]]),RUST,3,.35,.8);g.save();bones(g,34,91,1.05);g.restore();wash(g,[[14,34],[84,34],[84,92],[14,92]],'#cbb68a',.55);man(g,25,92,1.55);hatch(g,[[30,43],[126,16],[126,66]],RED,5,-.02,.8,.5);ln(g,[[30,43],[126,16]],RED,1,3,.7);ln(g,[[30,43],[126,66]],RED,1,3,.7);go(g,[[33,43],[121,42]],RED,11,7);ln(g,[[60,86],[126,84]],INK,.7,2,.4)},
    g=>{sea(g,66,126);ln(g,[[0,64],[128,63]],INK,1.1,3,.5);gate(g,78,65,1.2);ring(g,78,44,40,34,2);for(let i=0;i<6;i++){const u=i/6,k=1-u*.7,x=78+(i%2?7:-7)*k,y=120-u*48;clear(g,el(x,y,5*k+1,8*k+1));sh(g,el(x,y,3.6*k+.8,6.6*k+.8),{h:INK,sp:1.4,lw:1})}eye(g,25,24,1.15);ln(g,[[44,29],[66,44]],RED,1.7,6,1);go(g,[[56,37],[66,44]],RED,8,4);ln(g,[[8,122],[50,78]],INK,3.4,6,.8);ln(g,[[14,106],[26,118]],INK,2,4,.5)},
    // in between two posts, and not out again
    g=>{for(let i=0;i<5;i++)ln(g,[[0,104+i*5],[128,103+i*5+J(2)]],RUST,.8,1,.8);clear(g,[[50,22],[92,22],[92,104],[50,104]]);wash(g,[[50,22],[92,22],[92,104],[50,104]],'#1a0c22',.86);for(let i=0;i<16;i++){const a=i*.3927;ln(g,[[72+Math.cos(a)*9,46+Math.sin(a)*9],[72+Math.cos(a)*(13+R()*6),46+Math.sin(a)*(13+R()*6)]],PALE,.9,1,.5)}sh(g,el(72,46,8,8),{clear:1,lw:1.2});g.fillStyle='#050305';g.beginPath();g.arc(72,46,3,0,7);g.fill();
      ln(g,[[50,24],[57,15],[63,21],[71,10],[80,20],[87,14],[92,24]],RED,1.8,5,1);tread(g,[[2,112],[30,111],[66,106]],{sp:9,w:2.4,k:.9});g.save();g.beginPath();g.rect(0,0,71,128);g.clip();run(g,57,104,1.0);g.restore();post(g,43,110,92,8);post(g,99,110,92,8);no(g,117,112,7);ring(g,117,112,11,10,2)},
    g=>{for(let i=0;i<5;i++)ln(g,[[0,106+i*5],[128,105+i*5+J(2)]],RUST,.8,1,.8);post(g,62,110,88,9);post(g,81,110,90,9);for(let i=0;i<9;i++)ln(g,[[71.5+J(1),30+i*8],[71.5+J(2),36+i*8]],RED,1.7,3,.8);ring(g,71,66,9,42,3);tread(g,[[2,116],[44,114]],{sp:9.5,w:2.4,k:.95});
      sh(g,el(37,66,5,6),{h:INK,sp:1.5});knot(g,37,65,5,INK,26,.9);sh(g,[[29,74],[39,71],[33,94],[23,93]],{h:RUST,h2:INK,sp:2});for(const y of[76,82])ln(g,[[37,y-1],[45,y],[53,y-3]],INK,1.7,4,.5);ln(g,[[25,93],[17,103],[10,111]],INK,2.2,4,.5);ln(g,[[31,94],[33,103],[28,111]],INK,2.2,4,.5);
      g.save();g.translate(110,113);bones(g,-6,0,.62);g.restore();ring(g,109,99,15,17,4);note(g,6,8,40,5)},
    // not a drawing. The other end of it: somebody small in the water, and a boat with a light in it
    g=>{const c=document.createElement('canvas');c.width=c.height=128;const k=c.getContext('2d',{willReadFrequently:true}),bx=108,by=43,poly=(p,f)=>{k.fillStyle=f;k.beginPath();p.forEach((v,i)=>i?k.lineTo(...v):k.moveTo(...v));k.closePath();k.fill()},cur=(p,w,f)=>{k.strokeStyle=f;k.lineWidth=w;k.lineCap='round';k.beginPath();k.moveTo(p[0],p[1]);k.bezierCurveTo(...p.slice(2));k.stroke()};
      let G=k.createLinearGradient(0,0,0,52);G.addColorStop(0,'#1c0610');G.addColorStop(.5,'#6e0d14');G.addColorStop(1,'#d4481c');k.fillStyle=G;k.fillRect(0,0,128,52);
      G=k.createLinearGradient(0,50,0,128);G.addColorStop(0,'#3a1220');G.addColorStop(.25,'#0c1420');G.addColorStop(1,'#04060c');k.fillStyle=G;k.fillRect(0,49,128,79);
      G=k.createRadialGradient(bx,by,1,bx,by,26);G.addColorStop(0,'rgba(255,226,130,1)');G.addColorStop(.25,'rgba(250,150,40,.6)');G.addColorStop(1,'rgba(250,120,30,0)');k.fillStyle=G;k.fillRect(70,8,58,80);
      // what stands up behind him: himself, as big as it felt
      poly([[0,128],[0,14],[10,3],[26,0],[41,5],[50,17],[53,34],[50,50],[54,68],[57,92],[52,128]],'#0b0509');
      poly([[4,30],[8,14],[22,7],[37,10],[46,22],[48,38],[45,54],[44,74],[37,92],[27,97],[17,90],[10,72],[7,50]],'#4a2a26');poly([[26,8],[37,10],[46,22],[48,38],[45,54],[44,74],[37,92],[31,95],[38,72],[40,50],[37,30]],'#a8573a');poly([[42,18],[46,22],[48,38],[46,52],[43,40]],'#f0a058');
      poly([[8,30],[14,22],[22,25],[25,36],[21,46],[12,45]],'#0a0306');poly([[29,27],[36,22],[43,28],[43,40],[37,46],[30,40]],'#0a0306');
      poly([[26,38],[29,46],[25,50],[22,47]],'#2c1412');poly([[17,58],[24,53],[32,54],[39,60],[40,72],[36,84],[29,91],[21,87],[16,74]],'#240408');poly([[20,62],[25,57],[32,58],[36,64],[36,74],[32,83],[27,86],[22,80],[19,71]],'#060103');
      for(const[x,y]of[[17,37],[36.5,35]]){k.fillStyle='#ffe6b0';k.beginPath();k.arc(x,y,1.5,0,7);k.fill()}
      // the light on the water, coming nearly all the way
      for(let n=0;n<9;n++)poly([[bx-3-n*1.2,52+n*5],[bx+3+n*.8,52+n*5],[bx+1-n*2.2,54+n*5],[bx-5-n*2,54+n*5]],n<3?'#e88a2c':n<6?'#8a3a1c':'#4a1c1c');
      poly([[53,98],[58,92],[68,92],[74,99],[76,119],[51,119]],'#a82228');
      const D=k.getImageData(0,0,128,128).data,way=(x,y)=>{if(y<50&&x>50){return Math.atan2(by-y,bx-x)+.75*Math.sin(Math.hypot(bx-x,by-y)*.16)}if(x<56)return Math.atan2(y-72,x-28)+1.57+.25*Math.sin(y*.2);return .22*Math.sin(x*.12+y*.3)+(y>95?.1:-.08)};
      // laid on with too much paint, then scratched back
      for(const[n,len,w,m]of[[1500,13,5,0],[3200,7,2.8,1],[4600,3.8,1.5,2]])for(let i=0;i<n;i++){const x=R()*128,y=R()*128,o=((y|0)*128+(x|0))*4,fine=x>50&&x<112&&y>50&&y<118||x<48&&y<88;if(m===2&&!fine&&R()<.6)continue;const t=way(x,y)+J(.35),v=J(m===2?16:30),l=len*(.6+.8*R());g.strokeStyle=`rgb(${clamp(D[o]+v+J(8),0,255)|0},${clamp(D[o+1]+v*.8,0,255)|0},${clamp(D[o+2]+v*.8+J(8),0,255)|0})`;g.globalAlpha=.9;g.lineWidth=w*(.6+.7*R());g.beginPath();g.moveTo(x-Math.cos(t)*l/2,y-Math.sin(t)*l/2);g.quadraticCurveTo(x+J(1.5),y+J(1.5),x+Math.cos(t)*l/2,y+Math.sin(t)*l/2);g.stroke()}g.globalAlpha=1;
      // him, from behind, and his arms: far too long, and not long enough
      const bez=(p,n=26)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t,w=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];return[0,1].map(q=>w[0]*p[0][q]+w[1]*p[1][q]+w[2]*p[2][q]+w[3]*p[3][q])}),arm=(p,e)=>{const m=bez(p);ln(g,m,'#3a120c',3.4,3,.5);ln(g,m,'#c89a78',2.2,3,.5);ln(g,m.map(v=>[v[0]+.3,v[1]-.7]),'#ffdca0',.7,2,.3);const h=m[m.length-1];for(let n=-2;n<=2;n++){const t=e+n*.34,x=h[0]+Math.cos(t)*4,y=h[1]+Math.sin(t)*4;ln(g,[h,[x,y],[x+Math.cos(t-.5)*3.4,y+Math.sin(t-.5)*3.4]],'#e8bc90',.9,2,.25)}};
      arm([[56,97],[50,74],[74,82],[90,58]],-.75);arm([[72,98],[84,96],[88,82],[100,64]],-.9);
      for(let i=0;i<34;i++){const x=55+R()*18;ln(g,[[x,95+R()*4],[x+J(2),108+R()*10]],R()<.5?'#c8302c':'#5e0c14',1.2,1,.5)}
      const hd=el(63.5,84,7.6,9,.05);wash(g,hd,'#1c0c0a',1);for(let i=0;i<46;i++){const x=57+R()*13,y=76+R()*5;ln(g,[[x,y],[x+J(3)+(x-63.5)*.3,y+7+R()*7]],R()<.4?'#6a3420':'#120706',1,1,.5)}ln(g,arc(63.5,84,7.4,8.8,-1.5,.5),'#f0964a',.9,3,.4);
      g.fillStyle='#05070e';for(let i=0;i<14;i++){g.globalAlpha=.8;g.beginPath();g.ellipse(48+i*2.3,117+J(1.5),4,1.3,J(.1),0,7);g.fill()}g.globalAlpha=1;for(const o of[0,3.5,8])ln(g,arc(63,117,15+o,3+o*.5,.1,3.0),'#5a3040',.7,1,.5);
      g.fillStyle='#060204';g.beginPath();g.moveTo(bx-9,by+4);g.lineTo(bx+9,by+3);g.lineTo(bx+6,by+8);g.lineTo(bx-6,by+8);g.fill();g.fillRect(bx-3,by-3,3.4,7);g.beginPath();g.arc(bx-1.2,by-4.4,2,0,7);g.fill();g.fillStyle='#fff2b0';g.beginPath();g.arc(bx+4,by,1.7,0,7);g.fill();
      for(let i=0;i<9;i++){const x=88+(i%5)*4.6,y=98+(i>4?13:0);ln(g,[[x,y],[x+J(1.5),y+8]],'#c8b490',.8,2,.4)}ln(g,[[86,105],[109,100]],'#c8b490',.8,2,.4);
      for(let i=0;i<16;i++){const x=R()*50,y=R()*60;ln(g,[[x,y],[x+J(5),y+14+R()*40]],R()<.4?'#7a1014':'#0a0407',.6,1,.7)}}];
  // and under them, sheets of nothing but writing
  const under=[0,1].map(i=>g=>{note(g,14,16,96,24);knot(g,40+i*44,70,12,INK,40,.8);ring(g,40+i*44,70,17,15,3);ln(g,[[12,30+i*40],[110,34+i*40]],INK,1.6,4,1.2)});
  return L.concat(under).map((f,i)=>paint(HN,g=>{page(g,i+1);f(g);worn(g)}))})();
HINTS.forEach((f,i)=>{for(let a=0;a<HT;a++)for(let b=0;b<HT;b++)T('h'+i+'_'+a+b,(x,y)=>f(x+a*64,y+b*64))});
const hintTiles=(i,push)=>{for(let a=0;a<HT;a++)for(let b=0;b<HT;b++)push(a/HT-.5,b/HT-.5,1/HT,'h'+i+'_'+a+b)};
// pinned up: each picture over a sheet of notes, none of them straight, with red thread from pin to pin.
// South: doll. North: dead man. Round the east window: the posts
function hintOn(w,i,X,Z,F,kn,rh,sl){const g=(i/3|0)+1,n=i%3,W=g===3?(n===1?.86:1.2):g?1.56:1.28,tilt=[.04,-.055,.025,-.03,.05,-.045,.05,-.03,-.055][i];
  const spot=(g,n)=>{if(g===3)return[[X-.03,F+(n===1?2.68:1.05),(n-1)*1.5],[0,0,1],[0,1,0],[-1,0,0]];if(!g)return[[-X+.012,F+1.02+(n===1?.14:0),(1-n)*1.44],[0,0,-1],[0,1,0],[1,0,0]];const s=g===1?1:-1;return[[.2+(n-1)*2.4*-s,F+1.04+[.03,-.04,.05][n],s*2.42],[-s,0,0],[0,1,0],[0,0,-s]]};
  const[m,U,V,N]=spot(g,n),sheet=(id,W,t,ox,oy,o,gl)=>{const C=Math.cos(t),S=Math.sin(t),at=(a,b)=>{const x=(a*C-b*S)*W+ox,y=(a*S+b*C)*W+oy,curl=(g?.05:.03)*Math.max(0,Math.abs(a)+Math.abs(b)-.72);return[0,1,2].map(q=>m[q]+U[q]*x+V[q]*y+N[q]*(o+curl))};
    hintTiles(id,(a,b,s,t_)=>w.grids.push({q:[at(a,b),at(a+s,b),at(a+s,b+s),at(a,b+s)],uv:[[0,0],[1,0],[1,1],[0,1]],n:N,k:{t:t_,glow:gl}}));return at};
  sheet(9+i%2,W*.86,-tilt*3.2,W*(i%2?.13:-.12),W*-.10,g?.012:.004,.50);const at=sheet(i,W,tilt,0,0,g?.03:.012,.80);
  if(g!==1&&g!==2);else box(w,m[0]-.02,m[1]+W*.5-.06,m[2]+(g===1?.02:-.04),m[0]+.02,F+kn+rh*(1-2.42/Z)+.1,m[2]+(g===1?.04:-.02),{t:'beam',noOcc:1});
  const P=at(0,.46);blob(w,P[0]+N[0]*.008,P[1],P[2]+N[2]*.02,g?.032:.018,.032,.032,{t:'white',c:0xd01824},6,4);
  if(n<2){const[m2,U2,V2,N2]=spot(g,n+1),W2=g===3?(n===0?.86:1.2):W,e=[0,1,2].map(q=>m2[q]+V2[q]*W2*.46+N2[q]*(g?.05:.02)),a=P.map((v,q)=>v+N[q]*(g?.02:.008)),K=8;let l=a;for(let k=1;k<=K;k++){const u=k/K,p=a.map((v,q)=>v+(e[q]-v)*u);p[1]-=Math.sin(u*3.1416)*.09;for(const o of[[0,.012,0],[N[0]*.012,0,N[2]*.012]])quad(w,l,p,p.map((v,q)=>v+o[q]),l.map((v,q)=>v+o[q]),{t:'white',c:0xb01420,glow:.8},N);l=p}}}

// ---- the mountain
T('snow',(x,y)=>pick(pal(0xb8c8ec,0xd4e2fa,0xeaf4ff,0xffffff),.9+smooth(x,y,8,801)*1.8+rnd(x,y,802)*.7+Math.sin((y+Math.sin(x/64*6.283)*6)/64*6.283*3)*.35));
T('crag',(x,y)=>{const v=smooth(x,y,8,803)*2.2+smooth(x,y*2%64,4,804)*1.2+rnd(x>>1,y,805)*.7;if(smooth(x,y,4,806)>.72&&rnd(x>>1,y>>1,807)>.35)return[222,234,252];return pick(pal(0x1c2038,0x343a58,0x505a7c,0x7480a2,0x9cacca),v)});
T('slate',(x,y)=>{const r=y%32,X=(x+(y>>5)*32)%64;if(r===0||X===0)return[24,30,52];if(r===31||X===1)return[150,172,204];return pick(pal(0x3a4464,0x4c5a7c,0x627296,0x7c8eb0),.8+smooth(x,y,8,808)*2+rnd(x,y,809)*.9-(rnd(x>>2,y>>1,810)>.93?1.2:0))});
const CARVE=[ // where each leaf was: house, three eyes, skull, between two posts, scarecrow, ice
  g=>{g.beginPath();g.moveTo(14,54);g.lineTo(14,30);g.lineTo(32,13);g.lineTo(50,30);g.lineTo(50,54);g.closePath();g.stroke();g.strokeRect(27,38,10,16)},
  g=>{for(const[x,y,r]of[[22,36,11],[44,28,8],[36,50,5]]){g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.beginPath();g.arc(x,y,1.6,0,7);g.fill()}},
  g=>{g.beginPath();g.arc(32,34,14,2.6,.54);g.stroke();g.strokeRect(24,44,16,9);for(const x of[26,38]){g.beginPath();g.arc(x,35,4,0,7);g.fill()}g.beginPath();g.moveTo(10,21);g.lineTo(54,21);g.lineTo(42,9);g.lineTo(22,9);g.closePath();g.fill()},
  g=>{g.fillRect(8,10,11,46);g.fillRect(45,10,11,46);g.beginPath();g.moveTo(20,14);g.lineTo(27,8);g.lineTo(32,14);g.lineTo(38,6);g.lineTo(44,14);g.stroke();g.beginPath();g.arc(32,34,6,0,7);g.stroke();g.beginPath();g.arc(32,34,1.6,0,7);g.fill()},
  g=>{g.beginPath();g.moveTo(32,22);g.lineTo(32,58);g.moveTo(10,33);g.lineTo(54,33);g.stroke();g.beginPath();g.arc(32,20,8,0,7);g.stroke();g.beginPath();g.moveTo(16,13);g.lineTo(48,13);g.moveTo(25,12);g.lineTo(28,4);g.lineTo(36,4);g.lineTo(39,12);g.stroke()},
  g=>{for(let i=0;i<6;i++){const a=i*1.0472,c=Math.cos(a),s=Math.sin(a);g.beginPath();g.moveTo(32,32);g.lineTo(32+c*24,32+s*24);for(const e of[.6,-.6]){g.moveTo(32+c*14,32+s*14);g.lineTo(32+c*14+Math.cos(a+e)*9,32+s*14+Math.sin(a+e)*9)}g.stroke()}}];
CARVE.forEach((f,i)=>{const m=paint(64,g=>{g.fillStyle='#000';g.fillRect(0,0,64,64);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=4;f(g)});T('rune'+i,(x,y)=>{const v=m(x,y)[0];if(v>120)return[250,250,250];if(x<3||y<3||x>60||y>60)return[120,140,176];const s=m(clamp(x+2,0,63),clamp(y-2,0,63))[0]>120;return s?[24,28,50]:pick(pal(0x3a4464,0x4a5678,0x5c6a8e),.4+smooth(x,y,8,820+i)*2)})});
T('checkr',(x,y)=>((x>>4)+(y>>4))%2?pick(pal(0x2a1050,0x3a1868),rnd(x,y,830)*2):pick(pal(0xffe08a,0xfff4d0),rnd(x,y,831)*2));

const TEX=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,TEX);
gl.texStorage3D(gl.TEXTURE_2D_ARRAY,5,gl.RGBA8,S,S,layers.length);
layers.forEach((d,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,S,S,1,gl.RGBA,gl.UNSIGNED_BYTE,d));
gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.NEAREST_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
