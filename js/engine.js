'use strict';
// ---------- math (column-major mat4) ----------
const M4={
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  id(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])},
  tr(x,y,z){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1])},
  sc(x,y,z){return new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1])},
  rx(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])},
  ry(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])},
  rz(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},
  persp(f,asp,n,fr){const t=1/Math.tan(f/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0])},
  inv(m){const o=new Float32Array(16);for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[c*4+r]=m[r*4+c]; // rigid only
    for(let r=0;r<3;r++)o[12+r]=-(o[r]*m[12]+o[4+r]*m[13]+o[8+r]*m[14]);o[15]=1;return o},
  pt(m,p){return[0,1,2].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r])},
  dir(m,p){return[0,1,2].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2])}
};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];

// ---------- gl ----------
const cv=document.getElementById('c');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'});
function prog(vs,fs){
  const p=gl.createProgram();
  for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;\n'+s);gl.compileShader(h);
    if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h)+s.slice(0,80));
    gl.attachShader(p,h)}
  ['aPos','aUV','aTint','aBaked','aVis','aSway'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){const nm=gl.getActiveUniform(p,i).name;u[nm.replace('[0]','')]=gl.getUniformLocation(p,nm)}
  return{p,u}}

const GLSL_SKY=`
uniform vec3 uTop,uMid,uHor,uLow,uSun,uSunCol;
vec3 skyBase(vec3 d){
  vec3 c=mix(uHor,uMid,smoothstep(0.,.24,d.y));c=mix(c,uTop,smoothstep(.16,.75,d.y));
  c=mix(c,uLow,smoothstep(0.,.6,-d.y));
  float s=max(dot(d,uSun),0.);return c+uSunCol*(pow(s,12.)*.16+pow(s,90.)*.25);}
`;
// mist that fills a cylinder (the island's forest) or a whole world (the maze). Same formula in both, so the two can be swapped unseen.
const GLSL_VOL=`
uniform vec4 uVol,uVolP;   // centre xz, radius, top | reach, vertical squash, darkness, on
vec3 mistCol(vec3 d){return mix(mix(vec3(.28,.60,.60),vec3(.60,.88,.78),smoothstep(-.25,.75,d.y)),vec3(.035,.085,.17),uVolP.z);}
float mist(vec3 c,vec3 d,float l){
  if(uVolP.w<.5)return 0.;
  float t0=0.,t1=l;
  if(uVol.z<500.){vec2 o=c.xz-uVol.xy;float a=max(dot(d.xz,d.xz),1e-6),b=dot(o,d.xz),q=b*b-a*(dot(o,o)-uVol.z*uVol.z);if(q<=0.)return 0.;q=sqrt(q);t0=max(0.,(-b-q)/a);t1=min(l,(-b+q)/a);
    float h=(uVol.w-c.y)/(abs(d.y)<1e-5?1e-5:d.y);if(d.y>0.)t1=min(t1,h);else if(c.y>uVol.w)t0=max(t0,h);}
  float s=max(t1-t0,0.)*length(d*vec3(1,uVolP.y,1)),E=uVolP.x;
  return max(1.-exp(-pow(s*.7/E,1.6)),smoothstep(.35*E,E,s));}
`;
function volU(u,w){const v=w.vol;if(!v){gl.uniform4f(u.uVolP,1,1,0,0);return}gl.uniform4f(u.uVol,v.x,v.z,v.R,v.top);gl.uniform4f(u.uVolP,v.E,v.fy,v.dark,1)}
const GLSL_NOISE=`
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const P={};
P.mesh=prog(`
layout(location=0)in vec3 aPos;layout(location=1)in vec3 aUV;layout(location=2)in vec3 aTint;layout(location=3)in vec3 aBaked;layout(location=4)in vec4 aVis;layout(location=5)in float aSway;
uniform mat4 uVP,uM;uniform vec3 uCam;uniform vec4 uPush;uniform float uT,uShrink;uniform vec3 uL[4];
out vec3 vUV,vW,vC;
void main(){
  vec4 p=uM*vec4(aPos,1.);
  if(aSway>0.){
    float s=aSway*aSway;
    p.x+=(sin(uT*1.3+p.x*.35+p.z*.5)+.5*sin(uT*2.7+p.z*1.3))*.09*s;
    vec2 d=p.xz-uPush.xz;float l=length(d);
    float f=(1.-smoothstep(.25,1.15,l))*uPush.w*aSway;p.xz+=d/max(l,.05)*f*.5;p.y-=f*.45*aSway;
    if(uShrink>0.)p.y=mix(p.y,-.05,smoothstep(uShrink*.7,uShrink,distance(uCam.xz,p.xz)));
  }
  vW=p.xyz;vUV=aUV;
  vC=aTint*(aBaked+aVis.x*uL[0]+aVis.y*uL[1]+aVis.z*uL[2]+aVis.w*uL[3]);
  gl_Position=uVP*p;}`,`
in vec3 vUV,vW,vC;uniform sampler2DArray uTex;uniform vec4 uClip;uniform vec3 uCam;uniform float uFog,uFogY,uFade,uHull;uniform vec4 uClip2;uniform vec3 uTint;out vec4 o;
${GLSL_SKY}${GLSL_VOL}
void main(){
  if(dot(uClip,vec4(vW,1.))<0.)discard;
  if(dot(uClip2,vec4(vW,1.))<0.)discard;
  if(uHull>.5){float z=vW.z,hw=z>0.?1.2*pow(max(1.-pow(z/3.6,2.4),0.),.8):1.2*(1.-.35*z*z/10.24);if(z>-3.2&&z<3.75&&abs(vW.x)<max(hw*.86,z>0.?.72:0.))discard;}  // no beach inside the boat
  vec4 t=texture(uTex,vUV);if(t.a<.4)discard;
  vec3 d=vW-uCam;float l=length(d);
  float f=max(1.-exp(-pow(length(d*vec3(1,uFogY,1))*uFog,1.6)),uFade);
  o=vec4(mix(mix(t.rgb*vC*uTint,skyBase(d/l),f),mistCol(d/l),mist(uCam,d/l,l)),1.);}`);
P.flat=prog(`layout(location=0)in vec3 aPos;uniform mat4 uVP,uM;out vec3 vW;void main(){vec4 p=uM*vec4(aPos,1.);vW=p.xyz;gl_Position=uVP*p;}`,
 `in vec3 vW;uniform vec4 uClip;uniform vec3 uCol;out vec4 o;void main(){if(dot(uClip,vec4(vW,1.))<0.)discard;o=vec4(uCol,1.);}`);
// The same surface, but its depth is worked out per pixel instead of being cut by the near plane. With your eye a hair's
// breadth from an opening this still covers exactly what it should, and nothing has to stand in for the part that is too near
P.near=prog(`layout(location=0)in vec3 aPos;uniform mat4 uVP,uM;out vec3 vW;out vec2 vZ;void main(){vec4 p=uM*vec4(aPos,1.);vW=p.xyz;gl_Position=uVP*p;vZ=gl_Position.zw;gl_Position.z=0.;}`,
 `in vec3 vW;in vec2 vZ;uniform vec4 uClip;uniform vec3 uCol;out vec4 o;void main(){if(dot(uClip,vec4(vW,1.))<0.)discard;gl_FragDepth=clamp(vZ.x/vZ.y*.5+.5,0.,1.);o=vec4(uCol,1.);}`);
const FSQ=`const vec2 q[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 v;void main(){v=q[gl_VertexID];gl_Position=vec4(v,1.,1.);}`;
P.clear=prog(FSQ,`in vec2 v;out vec4 o;void main(){o=vec4(0);}`);
P.sky=prog(FSQ,`in vec2 v;uniform mat4 uIV;uniform vec2 uTan;uniform float uT,uClouds,uYaw;uniform vec3 uCl0,uCl1,uCl2,uCam;uniform mat3 uRk;out vec4 o;
${GLSL_SKY}${GLSL_VOL}${GLSL_NOISE}
float den(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.3+n3(p*4.3+3.)*.15;}
void main(){
  vec3 d=normalize(mat3(uIV)*vec3(v*uTan,-1.));vec3 c=skyBase(d);
  if(uClouds>0.){
    float s=dot(d,uSun);
    c=mix(c,uSunCol*1.15,step(.9945,s));
    float az=(atan(d.x,d.z)+uYaw)*81.4873;az=(floor(az)+.5)/81.4873+uT*.004;   // 512 steps round
    float el=(floor(d.y*110.)+.5)/110.;
    if(el>.012&&el<.8){
      vec3 q=vec3(cos(az)*3.4,el*8.5,sin(az)*3.4);
      float big=n3(vec3(q.x*.55,2.,q.z*.55));
      float thr=.68-uClouds*.34*big+max(el-.05-.22*big,0.)*1.25+max(.05-el,0.)*3.;
      float a=den(q);
      if(a>thr){
        float up=den(q+vec3(0,.33,0))-thr;
        float k=a-thr;
        vec3 cl=up<.0?uCl2:(up<.06?uCl1:uCl0);
        if(k<.012)cl=mix(cl,uCl2,.6);
        c=mix(cl,c,smoothstep(.45,.8,el)*.6);
        c+=uSunCol*pow(max(s,0.),14.)*.08;
      }
    }
  }
  vec3 dw=uRk*d;o=vec4(mix(c,mistCol(dw),mist(uCam,dw,1e4)),1.);}`);
P.sea=prog(`layout(location=0)in vec3 aPos;uniform mat4 uVP,uM;uniform float uT;uniform vec2 uOff,uRot;uniform vec3 uIsl,uIsl2;out vec3 vW,vS;out float vH;
float w(vec2 p){return sin(p.x*.31+uT*.9)*.34+sin(p.y*.43+p.x*.12-uT*1.1)*.28+sin((p.x-p.y)*.83+uT*1.7)*.1+sin((p.x*.7+p.y)*1.35-uT*2.)*.06;}
void main(){vec3 p=aPos;float r=length(p.xz);vec2 s=vec2(uRot.x*p.x+uRot.y*p.z,uRot.x*p.z-uRot.y*p.x)+uOff;float a=.12+.88*smoothstep(3.,24.,r)*smoothstep(uIsl.z,uIsl.z+18.,distance(p.xz,uIsl.xy))*smoothstep(uIsl2.z,uIsl2.z+18.,distance(p.xz,uIsl2.xy));
 vH=w(s);p.y=.17+vH*a-.0*r;vS=vec3(s.x,p.y,s.y);vec4 q=uM*vec4(p,1.);vW=q.xyz;gl_Position=uVP*q;}`,`
in vec3 vW,vS;in float vH;uniform vec4 uClip;uniform vec3 uCam,uIsl,uIsl2;uniform float uT,uBlood;out vec4 o;
${GLSL_SKY}${GLSL_NOISE}${GLSL_VOL}
void main(){
  if(dot(uClip,vec4(vW,1.))<0.)discard;
  float z=vW.z,x=abs(vW.x);                       // carve the hull out of the water
  float hw=z>0.?1.2*pow(max(1.-pow(z/3.6,2.4),0.),.8):1.2*(1.-.35*z*z/10.24);
  if(uBlood<.5&&z>-3.2&&z<3.6&&x<hw*.86)discard;
  vec3 d=vW-uCam;float l=length(d);d/=l;
  float px=l<9.?10.:(l<22.?5.:2.5);
  vec2 q=(floor(vS.xz*px)+.5)/px;
  float a=n2(q*.8+vec2(uT*.22,uT*.1)),b=n2(q*1.7-vec2(uT*.3,-uT*.16)),c=n2(q*3.6+vec2(-uT*.4,uT*.5));
  float web=abs(a*.6+b*.4-.5);
  float near=exp(-l*.028);
  vec3 deep=vec3(.03,.10,.46),mid=vec3(.0,.36,.70),hi=vec3(.06,.76,.80);
  float lev=vH*.75+.42+(b-.5)*.7*near+(a-.5)*.4;
  lev=floor(lev*5.+.5)/5.;
  vec3 col=mix(deep,mid,smoothstep(.0,.5,lev));col=mix(col,hi,smoothstep(.5,1.1,lev));
  bool red=uBlood>.5&&uBlood<1.5;
  if(red){col=mix(vec3(.09,.0,.02),vec3(.36,.005,.03),smoothstep(.0,.55,lev));col=mix(col,vec3(.78,.06,.05),smoothstep(.55,1.1,lev));}
  if(web<.022*near+.004&&c>.42)col=mix(col,vec3(.72,1.,.95),.75*near+.15);
  vec3 n=normalize(vec3((a-.5)*.55+(c-.5)*.35,1.,(b-.5)*.55+(c-.5)*.3));
  float s=pow(max(dot(reflect(d,n),uSun),0.),26.);
  col+=uSunCol*(step(.35,s)*.55+step(.75,s)*.6);
  float si=min(distance(vW.xz,uIsl.xy)-uIsl.z,distance(vW.xz,uIsl2.xy)-uIsl2.z);          // shallows and surf round the island
  col=mix(col,red?vec3(.55,.02,.03):vec3(.10,.86,.74),smoothstep(6.,.0,si)*.65);
  float sw=sin(uT*.8)*.35+(b-.5)*1.4;if(abs(si-.5-sw)<.22||(abs(si-2.4+sw)<.12&&c>.45))col=red?vec3(.95,.42,.36):vec3(.9,1.,.96);
  float fr=pow(1.-max(-d.y,0.),6.);
  col=mix(col,uMid*.85+uHor*.15,fr*.38);
  // foam ring where water meets the hull
  float e=x/max(hw,.05);if(uBlood<.5&&z>-3.3&&z<3.7&&e<1.+.12*b+.03)col=mix(col,vec3(.85,1.,.97),.8);
  if(uBlood>2.5)col=vec3(dot(col,vec3(.3,.45,.25)))*vec3(.62,.66,.60);
  col=mix(col,skyBase(normalize(vec3(d.x,.0,d.z))),smoothstep(70.,420.,l));
  o=vec4(mix(col,mistCol(d),mist(uCam,d,l)),1.);}`);
// cut crystal: flat facets worked out per pixel, sky bent through them and split into colours
P.crystal=prog(`layout(location=0)in vec3 aPos;uniform mat4 uVP,uM;out vec3 vW,vL;void main(){vec4 p=uM*vec4(aPos,1.);vW=p.xyz;vL=aPos;gl_Position=uVP*p;}`,`
in vec3 vW,vL;uniform vec4 uClip;uniform vec3 uCam;uniform float uT,uA,uDark;out vec4 o;
${GLSL_SKY}
void main(){
  if(dot(uClip,vec4(vW,1.))<0.)discard;
  int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);ivec2 i=ivec2(gl_FragCoord.xy);if((float(m[(i.x&3)+(i.y&3)*4])+.5)/16.>uA)discard;
  vec3 n=normalize(cross(dFdx(vW),dFdy(vW))),d=normalize(vW-uCam);if(dot(n,d)>0.)n=-n;
  float ndv=-dot(n,d),fr=.08+.92*pow(1.-ndv,4.);
  vec3 c=vec3(skyBase(refract(d,n,1./1.22)).r,skyBase(refract(d,n,1./1.32)).g,skyBase(refract(d,n,1./1.46)).b);
  vec3 r=reflect(d,n);
  vec3 rb=.5+.5*cos(6.283*(ndv*1.7+dot(vL,vec3(.21,.33,.17))+uT*.07+vec3(0.,.33,.67)));
  c=mix(c*.8,vec3(.42,.72,.92),.38)+rb*rb*.36*(.35+fr);
  c=mix(c,skyBase(r),fr*.7);c*=.62+.38*ndv+.25*max(n.y,0.);
  float vein=abs(sin(dot(vL,vec3(3.1,2.3,4.7))+sin(vL.y*3.)*1.3));c+=step(vein,.05)*.35;
  float s=pow(max(dot(r,uSun),0.),40.);c+=vec3(1.,.96,.9)*s*.55;
  float g=fract(sin(dot(floor(vL*9.),vec3(12.9,78.2,37.7)))*43758.5);c+=step(.985,g)*pow(.5+.5*sin(uT*3.+g*900.),6.)*1.2;
  c=mix(c,vec3(.10,.0,.03)+rb*vec3(.5,.03,.06)*(.3+fr)+vec3(1.,.25,.1)*s,uDark);
  o=vec4(c,1.);}`);
// what you see on the way down
P.trip=prog(FSQ,`in vec2 v;uniform mat4 uIV;uniform vec2 uTan;uniform float uT,uA;out vec4 o;${GLSL_NOISE}
vec3 pal(float t){return .5+.5*cos(6.283*(t+vec3(.0,.38,.62)));}
void main(){
  vec3 d=normalize(mat3(uIV)*vec3(v*uTan,-1.));d=normalize(floor(d*70.+.5)/70.);
  float a=atan(d.x,d.z),e=asin(clamp(d.y,-1.,1.)),t=uT*.35;
  float k=6.;float f=abs(mod(a*k/6.283+e*.6+t*.3,1.)-.5)*2.;
  vec3 q=vec3(f*2.2,e*3.+t*1.6,sin(a*2.+t)*1.2);
  float w=n3(q*1.3+t),w2=n3(q*2.7+vec3(w*3.,t*1.3,w*2.)),w3=n3(q*5.1+w2*4.);
  float b=w*1.3+w2*.9+w3*.35;
  vec3 c=pal(b*1.1+t*.4)*(.30+.9*w2);c=mix(c,vec3(.55,.0,.08),smoothstep(.45,.7,w)*.75);
  float vein=abs(w2-.5);c=mix(c,vec3(.04,.0,.07),smoothstep(.035,.0,vein));
  // eyes, everywhere, opening and closing
  vec2 g=vec2(a*2.55+sin(e*3.+t)*.4,e*3.1-t*.9),id=floor(g),u=fract(g)-.5;float h=h2(id+7.);
  if(h>.42){float o_=.5+.5*sin(uT*(.7+h)+h*40.);float s=.40*(.5+h*.6);vec2 z=u/s;z.y/=max(.08,o_*.75);
    float r=length(z);if(r<1.){vec2 p=u/s-vec2(sin(uT*1.7+h*30.),cos(uT*1.3+h*17.))*.28;float l=length(p);c=l<.13?vec3(.02,.0,.03):l<.42?pal(h*3.+t)*.9:mix(vec3(1.,.95,.88),vec3(.85,.2,.22),smoothstep(.45,1.,r)*.8);}else if(r<1.22)c=vec3(.18,.0,.05);}
  o=vec4(c,uA);}`);
// Past the door. Four states of the same thing, each melting into the next as you walk: blots that keep almost being faces;
// eyes looking out of eyes, wound into one point; a cathedral folded out of itself; and lace, finer the longer you look
P.star=prog(FSQ,`in vec2 v;uniform mat4 uIV;uniform vec2 uTan;uniform float uT,uA,uS,uW,uK;out vec4 o;${GLSL_NOISE}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 oil(float t){return .5+.5*cos(6.28318*(t+vec3(.0,.33,.60)));}
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;w*=.5;}return a;}
// 1. ink on old paper, folded down the middle, always opening
vec3 blot(vec2 u){vec3 c=vec3(0.);float W=0.;
  for(int i=0;i<2;i++){float f=fract(uS*.045+uT*.018+float(i)*.5),k=exp(1.7*(.5-f)),w=1.-abs(2.*f-1.);vec2 p=u*k*1.9;p.x=abs(p.x);float g=floor(uS*.045+uT*.018+float(i)*.5)*7.3+float(i)*3.;
    vec2 q=vec2(fb(p+g+uT*.05),fb(p+g+5.2-uT*.04));float n=fb(p*1.15+2.6*q+g);float body=n+.20*exp(-dot(p*vec2(1.2,.75),p*vec2(1.2,.75))*.55)-.06;
    vec2 e=p-vec2(.42+.06*sin(uT*.6+g),.30+.05*sin(uT*.4));float el=length(e*vec2(1.,1.35+.5*sin(uT*.8+g)));
    float ink=smoothstep(.545,.565,body);float edge=smoothstep(.50,.55,body)*(1.-ink);
    vec3 pa=mix(vec3(.93,.86,.68),vec3(.80,.66,.44),fb(p*3.+g));pa*=.92+.12*n2(p*40.);
    vec3 x=mix(pa,vec3(.09,.035,.09),ink);x=mix(x,vec3(.62,.05,.07),edge*.8);x=mix(x,vec3(.56,.03,.05)*(1.+.5*n),ink*smoothstep(.60,.72,q.x+.12*sin(uT+g)));
    x=mix(x,vec3(.96,.90,.74),smoothstep(.17,.15,el));x=mix(x,vec3(.05,.0,.03),smoothstep(.062,.05,length(e-vec2(.03*sin(uT*.7),.03*cos(uT*.5)))));
    float sc=abs(fract(p.y*7.+fb(vec2(p.x*9.,floor(p.y*7.)+g))*1.3)-.5);x=mix(x,x*.45,(1.-ink)*smoothstep(.06,.02,sc)*step(.45,n2(vec2(p.x*3.+g,floor(p.y*7.)))));
    c+=x*w;W+=w;}return c/W;}
// 2. eyes on a spiral with no first one
vec3 eyes(float a,float l,float r){vec3 c=vec3(0.);float n=9.,m=n/6.28318;a/=6.28318;vec2 p=vec2(a*n+l*m*.5,l*m-a*2.+uS*.13+uT*.10);
  p.x+=.10*sin(p.y*2.1+uT*.7);vec2 id=floor(p),f=fract(p)-.5;f.x+=0.;float cell=id.x*2.+id.y*n,h=h2(vec2(cell,3.)),h1=h2(vec2(cell,19.));id=vec2(h*50.,h1*50.);
  float bl=smoothstep(.0,.16,abs(fract(uT*(.10+.10*h)+h1)-.5)*2.-.06);float open=(.30+.10*sin(uT*.9+h*20.))*bl;
  float lid=abs(f.y)-open*(1.-pow(abs(f.x)*2.05,2.2));vec2 lk=vec2(sin(uT*.5+h*9.),cos(uT*.43+h1*8.))*.09;float d=length(f-lk);
  float fold=fb(f*vec2(6.,14.)+id);vec3 sk=mix(vec3(.34,.03,.16),vec3(.95,.42,.36),fold)*(.55+.7*smoothstep(.02,.2,lid));sk=mix(sk,oil(h+fold*.5+uT*.05)*vec3(.9,.5,.8),.45);
  sk*=.6+.4*sin(lid*70.-uT*2.);
  float ir=smoothstep(.215,.205,d),an=atan(f.y-lk.y,f.x-lk.x);vec3 ii=oil(h*2.+d*2.2-uT*.08)*(.45+.75*n2(vec2(an*9.,d*22.-uT*.6)));vec3 wh=mix(vec3(.98,.93,.84),vec3(.88,.18,.20),smoothstep(.55,.68,fb(vec2(an*3.,d*9.)+id))*.8);
  vec3 ey=mix(wh,ii,ir);ey=mix(ey,vec3(.02,.0,.03),smoothstep(.095,.085,d));ey+=smoothstep(.035,.02,length(f-lk-vec2(-.05,.06)))*.9;
  // and in every pupil, the same again
  float q=d/.09;if(q<1.){float l2=log(max(q,.02));vec2 g=vec2(an*m*1.0+l2*.62,l2*m+uS*.2+uT*.4);vec2 gf=fract(g)-.5;float dd=length(gf*vec2(1.,1.7));ey=mix(ey,oil(h+l2*.3+uT*.2),smoothstep(.40,.36,dd)*q);ey=mix(ey,vec3(.02,0.,.03),smoothstep(.17,.14,dd)*q);}
  c=mix(ey,sk,smoothstep(-.008,.012,lid));c=mix(c,vec3(.05,.0,.05),smoothstep(.035,.0,abs(lid))*.9);return c*(.45+.55*smoothstep(-5.,-1.,l));}
// 3. walking through something folded
vec2 bone(vec3 p){float tr=9.;p.xy=rot(p.z*.10+.35*sin(p.z*.09))*p.xy;float seg=6.28318/6.,an=atan(p.y,p.x);an=abs(mod(an,seg)-seg*.5);float R=length(p.xy);p.xy=vec2(cos(an),sin(an))*R;p.x-=2.35+.25*sin(p.z*.5+uT*.6);p.z=mod(p.z,3.)-1.5;float s=1.;
  for(int k=0;k<4;k++){p=abs(p)-vec3(.50,.62,.55)*(1.-.12*float(k));if(p.x<p.y)p.xy=p.yx;p.xy*=rot(.42+.10*sin(uT*.19));p.xz*=rot(.30+.08*cos(uT*.15));p*=1.42;s*=1.42;tr=min(tr,length(p.xy)+.2*float(k));}
  vec3 b=abs(p)-vec3(.95,.20,.34);return vec2((length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.)-.10)/s*.85,tr);}
vec3 fold(vec3 d){vec3 o=vec3(0.,0.,-uS*.42-uT*.2);float t=.05;vec2 h=vec2(1.);int n=0;for(int i=0;i<44;i++){h=bone(o+d*t);if(h.x<.0016*t+.0008||t>22.)break;t+=h.x;n=i;}
  float ao=1.-float(n)/44.,fg=exp(-t*.13);vec3 p=o+d*t;vec2 e=vec2(.004+.002*t,0.);vec3 m=normalize(vec3(bone(p+e.xyy).x,bone(p+e.yxy).x,bone(p+e.yyx).x)-h.x+1e-5);
  float rim=pow(1.-abs(dot(m,d)),2.5);vec3 c=oil(h.y*.55+p.z*.05+uT*.05)*(.16+.95*max(dot(m,normalize(vec3(.4,.7,.6))),0.))*(.25+.75*ao);c+=oil(p.z*.10+uT*.21+.4)*rim*1.0;c+=vec3(1.,.75,.35)*pow(max(dot(reflect(d,m),vec3(0.,0.,-1.)),0.),9.)*.5;
  float w=abs(fract(p.z*.16+uT*.35)-.5);c+=oil(uT*.13+p.z*.02)*smoothstep(.035,.0,w)*1.4;   // something travelling along it
  return mix(vec3(.10,.01,.09)+oil(uT*.07)*.10,c,fg);}
// 4. the last of it
vec3 lace(vec2 u){vec3 c=vec3(0.);float W=0.;for(int j=0;j<2;j++){float f=fract(uS*.05+uT*.05+float(j)*.5),k=exp(1.9*(.5-f)),w=1.-abs(2.*f-1.);vec2 z=rot(uT*.05+float(j))*u*k*1.25;float s=1.,tr=9.,tx=9.;
    for(int i=0;i<9;i++){z=-1.+2.*fract(.5*z+.5);float r2=max(dot(z,z),.02),q=(1.08+.14*sin(uT*.13))/r2;z*=q;s*=q;tr=min(tr,abs(z.y));tx=min(tx,length(z-vec2(.6)));}
    float e=.25*abs(z.y)/s*k;float line=exp(-e*900.);vec3 x=mix(vec3(.05,.015,.10),oil(log(s)*.09+uT*.06),.55*exp(-tr*1.3));x+=vec3(1.,.86,.52)*line*.9+vec3(1.,.5,.75)*exp(-tx*6.)*.5;c+=x*w;W+=w;}return c/W;}
void main(){vec3 d=normalize(mat3(uIV)*vec3(v*uTan,-1.));d=normalize(floor(d*190.+.5)/190.);
  float r=max(acos(clamp(-d.z,-1.,1.)),.004),a=atan(d.y,d.x),l=log(r);vec2 u=d.xy/max(1.-d.z,.25)*2.2;
  float n=n3(d*3.2+uT*.12)*.7+n3(d*9.+4.)*.3-.5,s=uS+n*20.;   // where one state has already become the next
  u+=.05*vec2(sin(u.y*5.+uT),cos(u.x*4.-uT*.8))*smoothstep(10.,60.,uS);
  float k1=smoothstep(38.,41.,s),k2=smoothstep(74.,77.,s),k3=smoothstep(112.,115.,s);vec3 c;
  if(k3>=1.)c=lace(u);else if(k2>=1.){c=fold(d);if(k3>0.)c=mix(c,lace(u),k3);}else if(k1>=1.){c=eyes(a,l,r);if(k2>0.)c=mix(c,fold(d),k2);}else{c=blot(u);if(k1>0.)c=mix(c,eyes(a,l,r),k1);}
  float b=max(max(exp(-pow((s-39.5)/1.6,2.)),exp(-pow((s-75.5)/1.6,2.))),exp(-pow((s-113.5)/1.6,2.)));c+=oil(n*3.+uT*.2)*b*.8;   // the seam between
  c+=vec3(1.,.95,.82)*(exp(-r*uK)*(.35+1.25*smoothstep(90.,150.,uS)));
  o=vec4(c,uA);}`);
// what was on the screen a moment ago, a little nearer and a little further round the colours
P.echo=prog(FSQ,`in vec2 v;uniform sampler2D uS,uH;uniform vec4 uE;out vec4 o;void main(){vec2 p=v*.5+.5;float c=cos(uE.y),s=sin(uE.y);vec2 q=mat2(c,s,-s,c)*(v*vec2(1.6,1.))*(1.-uE.z);q.x/=1.6;q+=.004*vec2(sin(v.y*9.+uE.w),cos(v.x*8.-uE.w));vec3 a=texture(uS,p).rgb,h=texture(uH,q*.5+.5).rgb;
  float an=.10;vec3 k=vec3(.57735);h=h*cos(an)+cross(k,h)*sin(an)+k*dot(k,h)*(1.-cos(an));h=clamp(h*.985-.004,0.,1.);o=vec4(mix(a,max(a*.55,h),uE.x),1.);}`);
P.post=prog(FSQ,`in vec2 v;uniform sampler2D uS,uB,uMk;uniform vec4 uFl,uFx;uniform float uT,uMkOn;out vec4 o;
void main(){ivec2 i=ivec2(gl_FragCoord.xy);ivec2 sz=textureSize(uS,0);float wob=uFx.x*3.+uFx.y*1.6;ivec2 j=clamp(i+ivec2(round(sin(float(i.y)*.07+uT*2.6)*wob),round(sin(float(i.x)*.05+uT*2.1)*wob*.7)),ivec2(0),sz-1);
 if(uFx.w>.01){float rr=length(v);j=clamp(j+ivec2(round(v*sin(rr*7.-uT*3.)*7.*uFx.w)),ivec2(0),sz-1);}
 vec3 c=texelFetch(uS,j,0).rgb;c+=texture(uB,v*.5+.5).rgb*(.34+uFx.y*.05);
 if(uMkOn>.5){vec2 m=texelFetch(uMk,i,0).rg;float e=0.,h=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ivec2 k=i+ivec2(x,y);if(k.x<0||k.y<0||k.x>=sz.x||k.y>=sz.y)continue;vec3 n=texelFetch(uMk,k,0).rgb;if(n.r>m.r+.001){if(n.g>.5)h=max(h,n.b);else if(abs(x)<2&&abs(y)<2&&m.g<.5)e=max(e,n.b);}}
  float pu=.5+.5*sin(uT*5.);c=mix(c,vec3(1.,.96,.78),e*.8);c=mix(c,mix(vec3(1.,.78,.12),vec3(1.,.97,.6),pu),h);}
 float ed=dot(v,v)*.5;
 c=mix(c,vec3(.0,.17,.30)+c*vec3(.12,.5,.62),uFx.x*(.62+.3*ed));
 c=mix(c,c*vec3(1.12,.66,.38)+vec3(.16,.03,.0),uFx.y*(.5+.5*ed));
 c=mix(c,c*vec3(1.12,.93,.70)+vec3(.05,.018,.0),uFx.z)-uFx.z*ed*vec3(.10,.15,.2);
 float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.14);c=c*(1.-.2*dot(v,v)*.5);
 c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.35);
 if(uFx.w>.01){float an=uT*.8+length(v)*2.2;vec3 k=vec3(.57735);vec3 h_=c*cos(an)+cross(k,c)*sin(an)+k*dot(k,c)*(1.-cos(an));c=mix(c,clamp(h_,0.,1.),uFx.w*.6);}
 c=mix(c,uFl.rgb,uFl.a);
 int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
 float d=(float(m[(i.x&3)+(i.y&3)*4])+.5)/16.-.5;
 o=vec4(floor(clamp(c,0.,1.)*31.+d+.5)/31.,1.);}`);
P.blur=prog(FSQ,`in vec2 v;uniform sampler2D uS;uniform vec2 uD;uniform float uThr;out vec4 o;
vec3 f(vec2 p){vec3 c=texture(uS,p).rgb;return uThr>0.?c*smoothstep(uThr,1.,max(c.r,max(c.g,c.b))-.12*(1.-min(c.r,min(c.g,c.b)))):c;}
void main(){vec2 p=v*.5+.5;vec3 c=f(p)*.227;c+=(f(p+uD*1.38)+f(p-uD*1.38))*.316;c+=(f(p+uD*3.23)+f(p-uD*3.23))*.07;o=vec4(c,1.);}`);
// what can be touched is drawn once more into a small id picture; the last pass draws lines where the ids change
P.mask=prog(`layout(location=0)in vec3 aPos;layout(location=1)in vec3 aUV;uniform mat4 uVP,uM;uniform vec2 uAB;out vec3 vUV;void main(){vUV=aUV;gl_Position=uVP*(uM*vec4(aPos,1.));float w=gl_Position.w*.994;if(w>0.)gl_Position.z=(uAB.y/w-uAB.x)*gl_Position.w;}`,
 `in vec3 vUV;uniform sampler2DArray uTex;uniform vec3 uId;out vec4 o;void main(){if(texture(uTex,vUV).a<.4)discard;o=vec4(uId,1);}`);
P.water=prog(`layout(location=0)in vec3 aPos;uniform mat4 uVP;uniform float uY,uT;out vec3 vW;void main(){vec3 p=aPos;p.y=uY+sin(p.x*1.7+uT*2.3)*.035+sin(p.z*2.1-uT*1.9)*.035;vW=p;gl_Position=uVP*vec4(p,1.);}`,`
in vec3 vW;uniform float uT;out vec4 o;${GLSL_NOISE}
void main(){vec2 q=(floor(vW.xz*10.)+.5)/10.;float a=n2(q*1.6+uT*.5),b=n2(q*3.1-uT*.7);vec3 c=mix(vec3(.02,.22,.44),vec3(.05,.62,.72),floor(a*5.)/4.);if(abs(a*.6+b*.4-.5)<.035)c=vec3(.85,1.,.97);o=vec4(c,.8);}`);
const emptyVAO=gl.createVertexArray();

// vertex = pos3 uv+layer3 tint3 baked3 vis4 sway1
const STRIDE=17;
function makeMesh(v,ix){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  let o=0;[3,3,3,3,4,1].forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,STRIDE*4,o*4);o+=n});
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);
  gl.bindVertexArray(null);return{vao,n:ix.length}}
function posMesh(v){const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return{vao,n:v.length/3}}

// ---------- low-res targets ----------
const R={w:0,h:0,scale:1};
function tex2(w,h,f){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t}
function target(w,h,ds,f){const t=tex2(w,h,f),fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let rb=null;
  if(ds){rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH24_STENCIL8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,rb)}
  return{t,fb,rb,w,h}}
const LINES=360; // target vertical resolution
function resize(){
  const dpr=window.devicePixelRatio||1,W=innerWidth*dpr,H=innerHeight*dpr,s=Math.max(1,Math.round(Math.min(H,W*1.2)/LINES));
  const w=Math.max(8,Math.ceil(W/s)),h=Math.max(8,Math.ceil(H/s));if(w===R.w&&h===R.h)return;
  for(const t of[R.mask,R.main,R.b0,R.b1,R.h0,R.h1])if(t){gl.deleteTexture(t.t);gl.deleteFramebuffer(t.fb);if(t.rb)gl.deleteRenderbuffer(t.rb)}
  Object.assign(R,{w,h,scale:s});cv.width=w;cv.height=h;cv.style.width=w*s/dpr+'px';cv.style.height=h*s/dpr+'px';
  R.main=target(w,h,true,gl.LINEAR);R.mask=target(w,h,false,gl.NEAREST);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,R.main.rb);const a=Math.max(1,w>>2),b=Math.max(1,h>>2);R.b0=target(a,b,false,gl.LINEAR);R.b1=target(a,b,false,gl.LINEAR);R.h0=target(w,h,false,gl.LINEAR);R.h1=target(w,h,false,gl.LINEAR);R.hot=false}

// ---------- portals ----------
// A portal has a frame F (position + yaw); you look into its local -z from local +z.
const portals=[];
function portalPair(a,pa,ya,b,pb,yb,rects,walk){
  const mk=(w,p,y,rs,wk)=>{
    const F=M4.mul(M4.tr(...p),M4.ry(y)),q=[];
    for(const[x0,y0,x1,y1]of rs)q.push(x0,y0,0,x1,y0,0,x1,y1,0,x0,y0,0,x1,y1,0,x0,y1,0);
    let bx=null;if(wk){const[x0,y0,x1,y1]=wk,e=-.1,c=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];const v=[x0,y0,e,x1,y0,e,x1,y1,e,x0,y0,e,x1,y1,e,x0,y1,e];
      for(let i=0;i<4;i++){const s=c[i],t=c[(i+1)%4];v.push(...s,0,...t,0,...t,e,...s,0,...t,e,...s,e)}bx=posMesh(v)}
    const o={world:w,F,Fi:M4.inv(F),yaw:y,n:M4.dir(F,[0,0,1]),p,rects:rs,walk:wk,mesh:posMesh(q),box:bx};portals.push(o);return o};
  const flip=r=>[-r[2],r[1],-r[0],r[3]];
  const A=mk(a,pa,ya,rects,walk),B=mk(b,pb,yb,rects.map(flip),walk&&flip(walk));
  link(A,B);link(B,A);return[A,B]}
function link(f,t){f.to=t;f.M=M4.mul(M4.mul(t.F,M4.ry(Math.PI)),f.Fi);f.dyaw=t.yaw+Math.PI-f.yaw}
// a seam you can only cross one way: B exists as a place to arrive, but is not an opening
function oneWay(...a){const[A,B]=portalPair(...a);portals.splice(portals.indexOf(B),1);return[A,B]}
// a round opening of any tilt; S is its size, so it can open and close
function hole(world){const N=28,c=i=>[Math.cos(i/N*6.28319),Math.sin(i/N*6.28319)],q=[],b=[],e=-.1;for(let i=0;i<N;i++){const p=c(i),r=c(i+1);q.push(0,0,0,...p,0,...r,0);b.push(0,0,e,...p,e,...r,e,...p,0,...r,0,...r,e,...p,0,...r,e,...p,e)}
  const o={world,F:M4.id(),Fi:M4.id(),S:M4.id(),yaw:0,n:[0,0,1],p:[0,0,0],rects:[[-1,-1,1,1]],walk:null,mesh:posMesh(q),box:posMesh(b)};portals.push(o);return o}
function reframe(o,F,yaw){o.F=F;o.Fi=M4.inv(F);o.yaw=yaw;o.n=M4.dir(F,[0,0,1]);o.p=[F[12],F[13],F[14]]}

// ---------- renderer ----------
const MAXDEPTH=4;
let frame={T:0};
function planes(vp){const r=i=>[vp[i],vp[4+i],vp[8+i],vp[12+i]],w=r(3),o=[];for(let i=0;i<3;i++){const a=r(i);if(i<2)o.push(w.map((v,k)=>v+a[k]));o.push(w.map((v,k)=>v-a[k]))}
  return o.map(p=>{const l=Math.hypot(p[0],p[1],p[2]);return p.map(v=>v/l)})}
const seen=(pl,x,y,z,r)=>pl.every(p=>p[0]*x+p[1]*y+p[2]*z+p[3]>-r);
function skyU(u,s){gl.uniform3fv(u.uTop,s.top);gl.uniform3fv(u.uMid,s.mid);gl.uniform3fv(u.uHor,s.hor);gl.uniform3fv(u.uLow,s.low);gl.uniform3fv(u.uSun,s.sun);gl.uniform3fv(u.uSunCol,s.sunCol)}
function portalBounds(po,vp,sc){ // screen-space scissor of the openings
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const m=M4.mul(vp,po.S?M4.mul(po.F,po.S):po.F);
  if(po.rects.every(r=>[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]].every(([x,y])=>m[3]*x+m[7]*y+m[15]<-.3)))return null;
  for(const r of po.rects)for(const[x,y]of[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]){
    const w=m[3]*x+m[7]*y+m[15];if(w<.12)return sc;
    const a=((m[0]*x+m[4]*y+m[12])/w*.5+.5)*R.w,b=((m[1]*x+m[5]*y+m[13])/w*.5+.5)*R.h;x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
  x0=Math.max(sc[0],Math.floor(x0)-1);y0=Math.max(sc[1],Math.floor(y0)-1);x1=Math.min(sc[2],Math.ceil(x1)+1);y1=Math.min(sc[3],Math.ceil(y1)+1);
  return x1>x0&&y1>y0?[x0,y0,x1,y1]:null}
const scis=s=>gl.scissor(s[0],s[1],s[2]-s[0],s[3]-s[1]);
function renderWorld(w,view,cam,clip,depth,sc,via){
  const ref=depth,vp=M4.mul(frame.proj,view),pl=planes(vp),s=w.sky;
  frame.passes++;scis(sc);
  gl.stencilFunc(gl.EQUAL,ref,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.colorMask(true,true,true,true);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
  const rock=w.rock?w.rock():null;if(w.pre)w.pre(cam);
  // sky
  gl.useProgram(P.sky.p);let u=P.sky.u;gl.uniformMatrix4fv(u.uIV,false,M4.inv(rock?M4.mul(view,rock):view));gl.uniform2f(u.uTan,1/frame.proj[0],1/frame.proj[5]);
  gl.uniform1f(u.uT,frame.T);gl.uniform1f(u.uClouds,s.clouds||0);gl.uniform1f(u.uYaw,s.yaw||0);gl.uniform3fv(u.uCam,cam);{const k=rock||I4;gl.uniformMatrix3fv(u.uRk,false,[k[0],k[1],k[2],k[4],k[5],k[6],k[8],k[9],k[10]])}volU(u,w);if(s.clouds){gl.uniform3fv(u.uCl0,s.cl[0]);gl.uniform3fv(u.uCl1,s.cl[1]);gl.uniform3fv(u.uCl2,s.cl[2])}skyU(u,s);
  gl.depthMask(false);gl.bindVertexArray(emptyVAO);gl.drawArrays(gl.TRIANGLES,0,3);
  if(w.trip>.01){gl.useProgram(P.trip.p);const q=P.trip.u;gl.uniformMatrix4fv(q.uIV,false,M4.inv(view));gl.uniform2f(q.uTan,1/frame.proj[0],1/frame.proj[5]);gl.uniform1f(q.uT,state.calm?frame.T*.25:frame.T);gl.uniform1f(q.uA,w.trip);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND)}
  if(w.star>.01){gl.useProgram(P.star.p);const q=P.star.u;gl.uniformMatrix4fv(q.uIV,false,M4.inv(view));gl.uniform2f(q.uTan,1/frame.proj[0],1/frame.proj[5]);gl.uniform1f(q.uT,state.calm?frame.T*.3:frame.T);gl.uniform1f(q.uA,Math.min(1,w.star));gl.uniform1f(q.uS,w.zoomS);gl.uniform1f(q.uW,w.wind);gl.uniform1f(q.uK,w.core);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND)}
  gl.depthMask(true);
  if(w.sea){gl.useProgram(P.sea.p);u=P.sea.u;gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uM,false,rock||I4);gl.uniform1f(u.uT,frame.T);gl.uniform2f(u.uOff,...w.off);gl.uniform2f(u.uRot,...w.rot);gl.uniform3f(u.uIsl,...w.isle);gl.uniform3f(u.uIsl2,...(w.isle2||[9999,9999,1]));gl.uniform1f(u.uBlood,w.blood||0);volU(u,w);gl.uniform4fv(u.uClip,clip);gl.uniform3fv(u.uCam,cam);skyU(u,s);
    gl.bindVertexArray(w.sea.vao);gl.drawElements(gl.TRIANGLES,w.sea.n,gl.UNSIGNED_INT,0)}
  // meshes
  gl.useProgram(P.mesh.p);u=P.mesh.u;gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniform3fv(u.uCam,cam);gl.uniform4fv(u.uClip,clip);gl.uniform1f(u.uT,frame.T);gl.uniform1f(u.uFog,w.fog);gl.uniform1f(u.uFogY,w.fogY||1);gl.uniform1f(u.uFade,0);gl.uniform1f(u.uHull,0);gl.uniform4f(u.uClip2,0,0,0,1);gl.uniform3f(u.uTint,...(w.tint||[1,1,1]));volU(u,w);gl.uniform3fv(u.uL,w.light());
  const pp=frame.playerIn(w);gl.uniform4f(u.uPush,pp[0],pp[1],pp[2],pp[3]);gl.uniform1f(u.uShrink,0);skyU(u,s);
  const draw=(m,mat)=>{gl.uniformMatrix4fv(u.uM,false,mat||I4);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)};
  w.draw(draw,cam,(x,y,z,r)=>seen(pl,x,y,z,r),v=>gl.uniform1f(u.uShrink,v),v=>gl.uniform1f(u.uFade,v),v=>gl.uniform1f(u.uHull,v),(v,q)=>{gl.uniform4fv(u.uClip,v||clip);gl.uniform4fv(u.uClip2,q||[0,0,0,1])});
  const gs=w.glass?w.glass(cam):[];if(gs.length){gl.useProgram(P.crystal.p);const q=P.crystal.u;gl.uniformMatrix4fv(q.uVP,false,vp);gl.uniform3fv(q.uCam,cam);gl.uniform4fv(q.uClip,clip);gl.uniform1f(q.uT,frame.T);skyU(q,s);
    for(const g of gs){gl.uniform1f(q.uA,g.a);gl.uniform1f(q.uDark,g.dark||0);gl.uniformMatrix4fv(q.uM,false,g.M);gl.bindVertexArray(g.m.vao);gl.drawElements(gl.TRIANGLES,g.m.n,gl.UNSIGNED_INT,0)}}
  // openings
  for(const po of portals){
    if(po.world!==w||(via!==undefined&&po.co===via)||(po.on&&!po.on(cam)))continue;
    const lc=M4.pt(po.Fi,cam);if(lc[2]<=0)continue;
    const b=portalBounds(po,vp,sc);if(!b)continue;
    const pg_=lc[2]<.6?P.near:P.flat;
    const shape=()=>{gl.bindVertexArray(po.mesh.vao);gl.drawArrays(gl.TRIANGLES,0,po.mesh.n)};
    const flat=()=>{gl.useProgram(pg_.p);const f=pg_.u;gl.uniformMatrix4fv(f.uVP,false,vp);gl.uniformMatrix4fv(f.uM,false,po.S?M4.mul(po.F,po.S):po.F);gl.uniform4fv(f.uClip,clip);gl.uniform3fv(f.uCol,po.to.world.sky.mid)};
    const dim=()=>{const a=po.dim?po.dim(lc[2]):0;if(a<=0)return;flat();gl.uniform3f(pg_.u.uCol,...po.dimCol);gl.enable(gl.BLEND);gl.blendColor(0,0,0,a);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);gl.stencilFunc(gl.EQUAL,ref,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);shape();gl.disable(gl.BLEND)};
    scis(b);flat();gl.stencilFunc(gl.EQUAL,ref,255);gl.depthFunc(gl.LEQUAL);
    if(depth+1>=MAXDEPTH||(po.far&&lc[2]>po.far)){gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);shape();dim();continue}
    gl.colorMask(false,false,false,false);gl.depthMask(false);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);shape();
    gl.useProgram(P.clear.p);gl.depthMask(true);gl.depthFunc(gl.ALWAYS);gl.stencilFunc(gl.EQUAL,ref+1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.bindVertexArray(emptyVAO);gl.drawArrays(gl.TRIANGLES,0,3);
    const t=po.to,n=t.n;
    renderWorld(t.world,M4.mul(view,M4.inv(po.M)),M4.pt(po.M,cam),[n[0],n[1],n[2],-dot(n,t.p)+.0005],depth+1,b,po.co);
    scis(b);flat();gl.colorMask(false,false,false,false);gl.depthMask(true);gl.depthFunc(gl.ALWAYS);gl.stencilFunc(gl.EQUAL,ref+1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.DECR);shape();
    gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);dim()}
  if(w.water>.02){scis(sc);gl.useProgram(P.water.p);u=P.water.u;gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniform1f(u.uY,w.water);gl.uniform1f(u.uT,frame.T);gl.stencilFunc(gl.EQUAL,ref,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(w.waterMesh.vao);gl.drawArrays(gl.TRIANGLES,0,w.waterMesh.n);gl.disable(gl.BLEND);gl.depthMask(true)}
}
const I4=M4.id();
function renderFrame(w,view,cam,fov){
  frame.proj=M4.persp(fov,R.w/R.h,(frame.nearZ||.05)*(frame.near_||.05)/.05,700);frame.passes=0;
  gl.bindFramebuffer(gl.FRAMEBUFFER,R.main.fb);gl.viewport(0,0,R.w,R.h);
  gl.disable(gl.SCISSOR_TEST);gl.colorMask(true,true,true,true);gl.depthMask(true);gl.stencilMask(255);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.STENCIL_TEST);gl.enable(gl.SCISSOR_TEST);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,TEX);
  renderWorld(w,view,cam,[0,0,0,1],0,[0,0,R.w,R.h]);
  scis([0,0,R.w,R.h]);gl.stencilFunc(gl.ALWAYS,0,255);gl.depthMask(true);
  if(frame.held){gl.depthRange(0,.01);gl.useProgram(P.mesh.p);const u=P.mesh.u;gl.uniformMatrix4fv(u.uVP,false,frame.proj);gl.uniform4f(u.uClip,0,0,0,1);gl.uniform1f(u.uFog,0);gl.uniform1f(u.uFade,0);gl.uniform1f(u.uHull,0);gl.uniform4f(u.uClip2,0,0,0,1);gl.uniform3f(u.uTint,1,1,1);gl.uniform4f(u.uVolP,1,1,0,0);
    frame.held((m,mt)=>{gl.uniformMatrix4fv(u.uM,false,mt);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)});gl.depthRange(0,1)}
  const mk=frame.mark||[];
  if(mk.length){gl.bindFramebuffer(gl.FRAMEBUFFER,R.mask.fb);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.depthMask(false);gl.useProgram(P.mask.p);const u=P.mask.u;gl.uniform2f(u.uAB,frame.proj[10],frame.proj[14]);   // drawn as if a hair nearer, the same for every face: a slope-scaled offset lets faces seen edge-on show through walls
    gl.uniformMatrix4fv(u.uVP,false,M4.mul(frame.proj,view));
    const d=(m,mt)=>{gl.uniformMatrix4fv(u.uM,false,mt||I4);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)};
    mk.forEach((k,i)=>{gl.uniform3f(u.uId,(k.hot?200:20+i%150)/255,k.hot?1:0,k.a??1);k.i.draw(d)});gl.depthMask(true)}
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.SCISSOR_TEST);gl.colorMask(true,true,true,true);gl.bindVertexArray(emptyVAO);
  let src=R.main;const ec=frame.echo||0;if(ec>.004){gl.useProgram(P.echo.p);const q=P.echo.u;gl.bindFramebuffer(gl.FRAMEBUFFER,R.h1.fb);gl.uniform1i(q.uS,0);gl.uniform1i(q.uH,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,(R.hot?R.h0:R.main).t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.main.t);gl.uniform4f(q.uE,ec,...(frame.echoM||[.004,.014]),frame.T*.7);gl.drawArrays(gl.TRIANGLES,0,3);[R.h0,R.h1]=[R.h1,R.h0];R.hot=true;src=R.h0}else R.hot=false;
  const u=P.blur.u;gl.useProgram(P.blur.p);gl.viewport(0,0,R.b0.w,R.b0.h);
  const pass=(src,dst,x,y,thr)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst.fb);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform2f(u.uD,x/R.b0.w,y/R.b0.h);gl.uniform1f(u.uThr,thr);gl.drawArrays(gl.TRIANGLES,0,3)};
  pass(src,R.b0,1,0,.8);pass(R.b0,R.b1,0,1,0);pass(R.b1,R.b0,2,0,0);pass(R.b0,R.b1,0,2,0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,R.w,R.h);gl.useProgram(P.post.p);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,R.b1.t);gl.uniform1i(P.post.u.uB,1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform1i(P.post.u.uS,0);gl.uniform1i(P.post.u.uMk,2);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,R.mask.t);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(P.post.u.uMkOn,mk.length?1:0);gl.uniform1f(P.post.u.uT,frame.T);gl.uniform4fv(P.post.u.uFx,frame.fx||[0,0,0,0]);gl.uniform4fv(P.post.u.uFl,frame.flash||[0,0,0,0]);
  gl.drawArrays(gl.TRIANGLES,0,3)}
