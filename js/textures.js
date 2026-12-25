'use strict';
// Every texture is painted here, pixel by pixel. 64x64, y goes up, 32 px = 1 metre.
const S=64,layers=[],L={};
const rnd=(x,y=0,s=0)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,2147483647-91);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const pal=(...h)=>h.map(v=>[v>>16&255,v>>8&255,v&255]);
const pick=(p,i)=>p[clamp(Math.floor(i),0,p.length-1)];
function T(name,f){const d=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const c=f(x,y);const i=(y*S+x)*4;if(!c)continue;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
  // bleed colour under transparent pixels so mips keep their hue
  let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]){r+=d[i];g+=d[i+1];b+=d[i+2];n++}
  if(n<S*S)for(let i=0;i<d.length;i+=4)if(!d[i+3]){d[i]=r/n;d[i+1]=g/n;d[i+2]=b/n}
  L[name]=layers.length;layers.push(d)}
const smooth=(x,y,c,s)=>{const g=S/c,X=x/c,Y=y/c,i=Math.floor(X),j=Math.floor(Y),fx=X-i,fy=Y-j,r=(a,b)=>rnd((a%g+g)%g,(b%g+g)%g,s);return(r(i,j)*(1-fx)+r(i+1,j)*fx)*(1-fy)+(r(i,j+1)*(1-fx)+r(i+1,j+1)*fx)*fy};
const planks=(p,w,s)=>(x,y)=>{const b=Math.floor(x/w),j=Math.floor(rnd(b,1,s)*S);if(x%w===0)return p[0];if(y===j||y===(j+32)%S)return p[0];
  const dy=(y-j+S)%S;if((x%w===2||x%w===w-2)&&(dy===2||dy===62||dy===30||dy===34)&&w>6)return p[1];
  const half=dy<32?0:1,g=rnd(x,Math.floor((y+rnd(x,3,s)*9)/7),s);return pick(p,1.3+rnd(b,half,s+5)*1.7+(g>.72?1:g<.2?-1:0)+(x%w===1?.8:0))};

T('white',(x,y)=>{const v=238+rnd(x>>1,y>>1,1)*17;return[v,v,v]});
T('floor',planks(pal(0x5a2412,0x9c4a1c,0xc4682a,0xe08a3c,0xf4ab54),8,2));
T('boat',planks(pal(0x4a2a3a,0x8f4d3c,0xb96d44,0xd99158,0xf0b878),8,3));
T('beam',planks(pal(0x2e1420,0x54262a,0x6e3630,0x88483a,0xa05c44),16,4));
T('paper',(x,y)=>{const p=pal(0xb8324a,0xcf4355,0xe25b62,0xffd9a0,0xffb35c,0x7e1d3e);const sx=x%16;if(sx===0||sx===1)return p[2];
  const cx=x%16-9,cy=(y+(Math.floor(x/16)%2)*8)%16-8;const r=Math.abs(cx)+Math.abs(cy);
  if(r===0)return p[4];if(r===1)return p[3];if(r===2&&cx*cy!==0)return p[2];if(cx===0&&cy<-1&&cy>-6)return p[5];if(cy===-4&&Math.abs(cx)===1)return p[5];
  return rnd(x,y,7)>.93?p[0]:p[1]});
T('wains',(x,y)=>{const p=pal(0x0d3c4a,0x14596a,0x1b7884,0x279a9c,0x4cc0b4);const m=x%16;if(m===0)return p[0];if(m===1)return p[4];if(m===15)return p[1];return pick(p,2+(rnd(x,y>>3,3)>.8?1:0)-(rnd(x,y>>2,5)>.88?1:0))});
T('plaster',(x,y)=>pick(pal(0xd8b48c,0xeccfa4,0xf8e2bc,0xfff0d2),1+smooth(x,y,8,3)*1.6+(rnd(x,y)>.94?1:0)-(rnd(x,y,3)>.96?1:0)));
T('siding',(x,y)=>{const p=pal(0x8a1a30,0xb82536,0xdc3a3c,0xf25a48,0xff8468);const m=y%8;if(m===0)return p[0];if(m===7)return p[4];if(x===Math.floor(rnd(y>>3,2)*64))return p[1];return pick(p,2+(rnd(x>>2,y,4)>.8?1:0)-(rnd(x>>1,y,6)>.86?1:0))});
T('shingle',(x,y)=>{const p=pal(0x18204a,0x26386e,0x365290,0x4a74b4,0x74a4dc);const r=Math.floor(y/8),X=(x+(r%2)*5)%64;if(y%8===0||X%10===0)return p[0];return pick(p,1+rnd(Math.floor(X/10),r,3)*2+(y%8===1?1:0))});
T('trim',(x,y)=>pick(pal(0xe8c890,0xf8e4b4,0xfff4d4),1+(rnd(x>>2,y,2)>.75?1:0)-(rnd(x,y>>2,3)>.88?1:0)));
T('brick',(x,y)=>{const p=pal(0x4c2438,0x8e2f34,0xb8443a,0xd8603e,0xee8450);const r=Math.floor(y/8),X=(x+(r%2)*8)%64;if(y%8===0||X%16===0)return p[0];return pick(p,1+rnd(Math.floor(X/16),r,3)*2.4+(y%8===7?.8:0)-(rnd(x,y)>.9?1:0))});
T('stone',(x,y)=>{const p=pal(0x3a3560,0x5c5a8c,0x7b7eae,0x9ca4cc,0xc4d0e8);return pick(p,1+smooth(x,y,8,5)*2+smooth(x,y,4,6)*1-(rnd(x,y)>.9?1:0))});
T('ground',(x,y)=>pick(pal(0xa85a14,0xd07c18,0xeb9e1e,0xffbe34,0xffdc64),smooth(x,y,4,8)*2.4+rnd(x,y,2)*2.6));
T('dirt',(x,y)=>{const p=pal(0x8a4a2a,0xb06434,0xcc8040,0xe49c54,0xf4bc74);return pick(p,.8+smooth(x,y,8,9)*2+rnd(x,y,3)*1.3)});
T('sand',(x,y)=>pick(pal(0x7a8a90,0xa0ac9c,0xc4c4a4,0xe2dcb4),.6+smooth(x,y,8,2)*1.6+Math.sin((y+Math.sin(x/64*6.283)*4)/64*6.283*8)*.7+rnd(x,y)*.8));
T('wheat',(()=>{const g=new Map(),p=pal(0xb4620e,0xe08a14,0xffb21e,0xffd24a,0xfff096);
  for(let i=0;i<15;i++){const bx=3+Math.floor(i*4.1+rnd(i,1)*3),h=36+rnd(i,2)*18,ln=(rnd(i,3)-.5)*9;
    for(let y=0;y<h;y++)g.set((Math.round(bx+ln*(y/h)**2)&63)+','+y,p[y<12?0:1+(i%2)]);
    for(let k=0;k<11;k++){const y=Math.floor(h+k-3),x=Math.round(bx+ln*(1+k*.02));const w=k===0||k===10?0:1;for(let d=-w;d<=w;d++)if(y<64)g.set((x+d&63)+','+y,p[(k+d+8)%3+2]);if(k%3===1&&y<62){g.set((x-2&63)+','+(y+1),p[3]);g.set((x+2&63)+','+(y+1),p[3])}}}
  return(x,y)=>g.get(x+','+y)})());
T('kelp',(x,y)=>{const p=pal(0x0c5a50,0x149068,0x3cc46c,0xa8ee78);const c=[14,34,51].findIndex((c,i)=>{const m=c+Math.sin(y/64*6.283*2+i*2)*4;const w=(y+i*5)%12<8?4.5-Math.abs((y+i*5)%12-4)*.7:1;return Math.abs(x-m)<w});if(c<0)return null;return pick(p,c+rnd(x,y>>1)*1.4+(x%3===0?.7:0))});
T('leaf',(x,y)=>pick(pal(0x0e4a4c,0x14704c,0x26a048,0x62cc40,0xb4ec50),smooth(x,y,8,4)*2.4+rnd(x>>1,y>>1,6)*2.4));
T('door',(x,y)=>{const p=pal(0x0c3a5c,0x12608c,0x1c88b4,0x3cb4d4,0x8ce4ea);if(x<2||x>61||y<1||y>62)return p[0];
  for(const[a,b,c,d]of[[9,5,29,27],[35,5,55,27],[9,33,29,57],[35,33,55,57]])if(x>=a&&x<=c&&y>=b&&y<=d){if(x===a||y===d)return p[0];if(x===c||y===b)return p[4];if(x<a+4||x>c-4||y<b+3||y>d-3)return p[1];return p[2]}
  return pick(p,2+(rnd(x,y>>3,2)>.8?1:0)-(rnd(x,y>>2,3)>.9?1:0))});
T('rug',(x,y)=>{const p=pal(0x2a1a5e,0xe83e6c,0xffc83c,0x18a8a0,0xfff0c8);const d=Math.min(x,y,63-x,63-y);if(d<2)return p[4];if(d<5)return p[0];if(d<7)return p[2];if(d<11)return(x+y)%6<3?p[3]:p[0];
  const r=Math.abs(x-31.5)+Math.abs(y-31.5);const k=Math.floor(r/5);return[p[2],p[0],p[1],p[1],p[4],p[1],p[3],p[1],p[0]][k%9]});
T('check',(x,y)=>{const a=(x>>2)%2,b=(y>>2)%2;return pal(0xfff6e0,0xff8c94,0xec3a54)[a+b]});
T('cabinet',(x,y)=>{const p=pal(0x9a5a18,0xd8942c,0xf6bc48,0xffda7c);const X=x%32;if(X<1||y<2||y>61)return p[0];if(X>4&&X<28&&y>7&&y<56){if(X===5||y===55)return p[0];if(X===27||y===8)return p[3];return p[1]}if((X===30||X===2)&&y>30&&y<36)return pal(0x2a1a4e)[0];return p[2]});
T('iron',(x,y)=>pick(pal(0x1c1a38,0x2c2c52,0x40446e,0x5e6890),.7+smooth(x,y,8,3)*1.4+rnd(x,y)*.7));
T('stove',(x,y)=>{const p=pal(0x14122c,0x2a2a50,0x464a78,0xc4d4f0,0xff9a2c);if(x<2||x>61||y<2||y>61)return p[0];if(x>12&&x<51&&y>10&&y<38){if(x===13||x===50||y===11||y===37)return p[3];return y<17&&rnd(x>>1,y>>1)>.4?p[4]:p[0]}if(y>47&&y<54&&x%12>3&&x%12<9)return p[3];if(y===42)return p[3];return pick(p,1+rnd(x>>1,y>>1)*1.2)});
T('books',(x,y)=>{const p=pal(0xe8364e,0x18a0a8,0xffbc34,0x3a4cb8,0xf47a34,0x7c2c8c,0xf4e4c0),d=pal(0x2a1024)[0];const Y=y%32,r=y>>5;if(Y<3)return pal(0x9c4a24)[0];let X=0,i=0;while(X<=x){const w=3+Math.floor(rnd(i,r,8)*4);if(x<X+w){const h=17+rnd(i,r,3)*10;if(Y>h)return d;if(x===X)return d;const c=p[Math.floor(rnd(i,r,4)*7)];return Y===Math.floor(h-4)||Y===7?p[6]:c.map(v=>v*(x===X+w-1?.75:1))}X+=w;i++}});
T('painting',(x,y)=>{if(x<4||x>59||y<4||y>59)return pick(pal(0x8a4a10,0xd8942c,0xffd668),(x+y)%3===0?0:x<2||y>61?2:1);
  const X=x-32,Y=y-24;const w=1-X*X/200;if(Y>0&&Y<5&&w>0&&Math.abs(X)<11+Y)return Y===4?pal(0xffe8b0)[0]:pal(0xe0383c)[0];
  if(y<25+Math.sin(x*.5)*1.4)return pick(pal(0x14307c,0x1868b0,0x28c0c4),rnd(x>>2,y>>1,3)*2.4+(y>20?.7:0));
  if((x-44)**2+(y-42)**2<50)return pal(0xfff0a0)[0];return y>46?pal(0x7a2a94)[0]:y>36?pal(0xf0487c)[0]:pal(0xffb04c)[0]});
for(let f=0;f<3;f++)T('fire'+f,(x,y)=>{const X=(x-32)/26,n=smooth(x,(y-f*21+128)%64,8,3+f)*.5+rnd(x>>2,(y>>2)+f*9,f)*.25;const h=y/64+Math.abs(X)**1.6*.75+n*.55;if(h>.95)return null;return h>.78?[240,62,40]:h>.55?[255,146,30]:h>.36?[255,214,70]:[255,250,196]});
T('cloth',(x,y)=>pick(pal(0x16706c,0x1e948a,0x34b8a4,0x6cdcc0),1+((x+y)%4===0?1:0)+((x-y+64)%8===0?-1:0)+(rnd(x,y)>.9?1:0)));
T('hay',(x,y)=>pick(pal(0xa85c10,0xd88c1c,0xfab83a,0xffdf78),rnd(x>>3,y,2)*2+rnd(x,y>>1,4)*2.2));
T('face',(x,y)=>{const p=pal(0xe8b870,0x3a1a3c,0xf4d090,0xd03c50);const dx=Math.min(Math.abs(x-20),Math.abs(x-44)),e=Math.abs(y-38);if(dx===e&&dx<5||dx<5&&Math.abs(dx-e)<1)return p[1];const m=20+Math.abs(x-32)*.35;if(Math.abs(x-32)<17&&Math.abs(y-m)<1.3)return p[1];if(Math.abs(x-32)<17&&x%6===0&&Math.abs(y-m)<4)return p[1];return rnd(x>>1,y>>1)>.75?p[2]:p[0]});


// ---- forest, leviathans, attic
T('bark',(x,y)=>{const p=pal(0x1a1240,0x2e2060,0x46308a,0x6a48a8,0xa06cc0);const w=x+Math.round(Math.sin(y/64*6.283*2+Math.floor(x/8))*1.6),m=(w+64)%8;if(m===0||(m===1&&rnd(x,y>>3)>.5))return p[0];
  if(rnd(x>>2,y>>2,11)>.955)return[60,210,170];return pick(p,1+(m>4?1.1:0)+(m===4?1.2:0)+rnd(x,y>>2,3)*1.1-(rnd(x>>1,y>>3,5)>.8?1:0))});
T('moss',(x,y)=>{if(rnd(x>>1,y>>1,21)>.975)return[232,70,110];return pick(pal(0x123a4c,0x175458,0x1f7868,0x34a47c,0x74d08c),.4+smooth(x,y,8,14)*2.2+rnd(x,y,2)*1.7)});
T('trail',(x,y)=>{if(rnd(x>>1,y>>1,22)>.96)return[230,96,84];return pick(pal(0x3a2a58,0x54407a,0x74589a,0x9a7cb8),.3+smooth(x,y,8,15)*2+rnd(x,y,3)*1.4)});
T('dleaf',(x,y)=>pick(pal(0x0c2044,0x0f3454,0x125468,0x1d8078),smooth(x,y,8,24)*2+rnd(x>>1,y>>1,26)*2));
T('fern',(()=>{const g=new Map(),p=pal(0x0f4c5c,0x15807a,0x2cbc88,0xa8f08c);for(let i=0;i<9;i++){const a=(i-4)/4*1.15,l=34+rnd(i,3)*24;for(let t=0;t<l;t+=.5){const x=32+Math.sin(a)*t*(.6+t/l*.35),y=Math.cos(a*.8)*t-(t/l)**2*14;const w=(1-t/l)*5;for(let k=-w;k<=w;k++){if(Math.floor(t)%3===2&&k)continue;g.set((Math.round(x+k*Math.cos(a))&63)+','+Math.round(y-Math.abs(k)*.4),p[clamp(Math.floor(t/l*3+(k>0?1:0)),0,3)])}}}return(x,y)=>g.get(x+','+y)})());
T('vine',(x,y)=>{for(const[c,h,s]of[[8,4,1],[21,22,2],[37,10,3],[52,30,4]]){if(y<h)continue;const m=c+Math.sin(y/64*6.283*2+s)*1.6,d=Math.abs(x-m);if(d<1)return[30,70,96];const k=(y+s*5)%7;if(d<4-Math.abs(k-3)&&k<6)return pick(pal(0x125468,0x1d8a78,0x46c488),(x>m?1:0)+rnd(x,y)*1.6)}return null});
T('skin',(x,y)=>{const p=pal(0x140c30,0x221648,0x342466,0x523a8c);const c=(x%16-8)**2+((y+(x>>4)%2*8)%16-8)**2;if(c<3)return[255,110,120];if(c<8)return p[0];return pick(p,.6+smooth(x,y,16,31)*1.8+rnd(x,y>>1,3)*1.2)});
T('board',planks(pal(0x2a1626,0x4a2a34,0x6a3e3e,0x8a5648,0xa8705a),8,33));
T('leaves',(()=>{const g=new Map(),p=pal(0x0f4a4c,0x167350,0x2aa34c,0x68cc44,0xb6ec58);for(let i=0;i<120;i++){const a=rnd(i,1)*6.283,r=Math.sqrt(rnd(i,2))*27,cx=32+Math.cos(a)*r,cy=32+Math.sin(a)*r,t=rnd(i,3)*3.14,l=3+rnd(i,4)*3.2,c=clamp(Math.floor((cy/64)*3+rnd(i,5)*2.2),0,4);
  for(let u=-l;u<=l;u+=.5)for(let v=-1;v<=1;v+=.5){if(Math.abs(v)>1.3*(1-Math.abs(u)/l))continue;const x=Math.round(cx+Math.cos(t)*u-Math.sin(t)*v),y=Math.round(cy+Math.sin(t)*u+Math.cos(t)*v);if(x>0&&y>0&&x<63&&y<63)g.set(x+','+y,p[clamp(c+(v>0?1:0)-(Math.abs(v)<.3?1:0),0,4)])}}return(x,y)=>g.get(x+','+y)})());
T('pale',(x,y)=>{const v=Math.abs(Math.sin((x+Math.sin(y*.22)*5)*.19)+Math.sin((y+Math.sin(x*.17)*6)*.16));if(v<.07)return[176,150,196];return pick(pal(0xc8bcd4,0xe2dae6,0xf2eef0,0xffffff),.7+smooth(x,y,8,51)*2+rnd(x,y)*.8)});
T('flesh',(x,y)=>{const w=Math.sin((y+Math.sin(x/64*6.283*2)*4)/64*6.283*4);return pick(pal(0x3a0618,0x6e0e2a,0xa81c3a,0xdc3c50,0xff7c74),1.2+w*1.3+smooth(x,y,8,52)*1.4+(rnd(x,y)>.95?1:0))});
T('tent',(x,y)=>{const X=(x%32)-16,Y=y%16-8,r=X*X*.7+Y*Y;if(x<32&&r<30)return r<7?[70,16,50]:r<16?[255,150,150]:[214,84,120];return pick(pal(0x1c0a2c,0x3a1244,0x5e1c58,0x8c2c68),.5+smooth(x,y,8,53)*2.1+rnd(x>>1,y,3)*1)});
T('plush',(x,y)=>{if(x%32===8&&y%6<3)return[70,30,60];return pick(pal(0xc84878,0xe86a94,0xf890ac,0xffb8c4),.8+rnd(x,y)*1.5+smooth(x,y,4,54)*1.2-((x+y)%5===0?.6:0))});
T('sclera',(x,y)=>{const v=Math.abs(Math.sin((x+Math.sin(y*.3)*5)*.24)*Math.sin((y+Math.sin(x*.21)*6)*.2));if(v<.045)return[214,60,70];return pick(pal(0xd8c0b0,0xf0e4d4,0xfffaf0),.9+smooth(x,y,8,58)*1.6+rnd(x,y)*.4)});
T('fluff',(x,y)=>pick(pal(0xd8ccd0,0xf0e8e4,0xffffff),smooth(x,y,4,55)*2+rnd(x,y)*1.4));
T('blood',(x,y)=>pick(pal(0x4c0414,0x860a1c,0xc01428),smooth(x,y,8,56)*2.2+rnd(x,y)*.9));

// ---- the beach, and the other beach
T('crop',(x,y)=>{const r=x%8,p=pal(0x8a5210,0xb87818,0xe0a02a,0xf8c848,0xffe684);if(r===0)return p[0];const k=(y+Math.floor(x/8)*3)%6;return pick(p,.9+(r>1&&r<7?1.2:0)+(k<3&&r>2&&r<6?1.1:0)+rnd(x,y,61)*1.2-(r===1?.7:0)+(smooth(x,y,4,62)-.5)*1.1)});
T('shore',(x,y)=>pick(pal(0xd8a860,0xecc47c,0xf8dc9c,0xfff0c0),.7+smooth(x,y,8,63)*1.6+Math.sin((y+Math.sin(x/64*6.283)*5)/64*6.283*7)*.5+rnd(x,y,64)*.9));
T('ash',(x,y)=>{if(rnd(x>>1,y>>1,65)>.985)return[255,110,40];return pick(pal(0x100c14,0x1c1820,0x2c262e,0x443c42),.4+smooth(x,y,8,66)*2+Math.sin((y+Math.sin(x/64*6.283)*5)/64*6.283*7)*.5+rnd(x,y,67)*1)});
T('palmb',(x,y)=>{const k=(y+Math.round(Math.sin(x/64*6.283*2)*1.5)+64)%9;return k===0?[84,48,30]:pick(pal(0x7a4c2c,0xa06c3c,0xc89454,0xe8bc78),.5+(k>5?1:0)+rnd(x>>1,y,68)*1.9)});
T('frond',(x,y)=>{const m=Math.abs(x-32),w=30*Math.sin(Math.min(1,(y+4)/64*1.02)*Math.PI)**.55;if(m<1.6)return[196,220,96];if(m>w||(y+Math.floor(m*.9))%5>2)return null;return pick(pal(0x146048,0x1f8c4c,0x44bc48,0xa4e452),.4+(1-m/32)*1.6+rnd(x>>1,y,69)*1.3)});
T('bone',(x,y)=>pick(pal(0xa89478,0xd0bc98,0xece0c0,0xfffaea),.8+smooth(x,y,8,70)*1.7+rnd(x,y,71)*.9-(rnd(x>>1,y>>2,72)>.93?1.3:0)));
T('chest',(x,y)=>{if(x%32<4||y%32<3)return pick(pal(0x6a4a14,0xc8902c,0xffd45c),.6+rnd(x>>1,y>>1,73)*1.8);const k=y%8;return k===0?[52,24,18]:pick(pal(0x5c2c18,0x84441f,0xa85e2c),.4+rnd(x>>2,y,74)*2)});
T('gold',(x,y)=>pick(pal(0xa86a10,0xe0a024,0xffd048,0xfff2a4),.6+smooth(x,y,4,75)*2+rnd(x,y,76)*1));
T('coat',(x,y)=>rnd(x>>2,y>>2,77)>.95&&y<30?null:pick(pal(0x2c1430,0x4a1c3c,0x7a2440,0xa83c48),.5+smooth(x,y,8,78)*1.7+(y%16===0?-1:0)+rnd(x,y,79)*.8));

