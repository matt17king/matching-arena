// The light: one WebGL2 canvas behind the page, made like a long exposure.
//  ground   - the section's colour, crossed by silk ribbons of light. Changing section overexposes: the brightest light turns first.
//  portrait - Matt's cut-out, lit by that light: it catches the edge of him, and follows the pointer.
//  photos   - each one breaks into streaks of its own colour down one side, and smears with speed.
//  words    - headlines arrive as motion blur and stop dead. The real text takes over once they are sharp.
const V = `#version 300 es
in vec2 a; out vec2 v; uniform vec4 uR; void main(){ v=a*.5+.5; gl_Position=vec4((uR.xy+v*uR.zw)*2.-1.,0.,1.); gl_Position.y*=-1.; }`;
const H = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
const SCENE = H + `
uniform vec2 uRes; uniform float uT,uS,uV,uM,uFront,uSeed,uBright; uniform vec3 uG0,uG1; uniform vec4 uP,uQ; uniform vec3 uMouse; uniform int uN; uniform vec4 uBox; uniform vec2 uInk;
const vec3 EMB=vec3(.30,.02,.035),RED=vec3(.92,.05,.12),BRZ=vec3(.83,.52,.24),IVO=vec3(1.,.93,.82);
// one ribbon: a sheet of fine threads that twists, and is brightest where it folds
vec4 ribbon(vec2 p,float k){
  float s=k*7.31, x=p.x+uS*.55+uT*.018, dir=mod(k,2.)*2.-1.;
  float c=uP.x+uP.y*p.x+uP.z*(sin(x*(1.15+.3*h1(s))+s)*.62+sin(x*(2.1+h1(s+1.))-s*1.7+uT*.05*dir)*.3)+(k-float(uN)*.5+.5)*uQ.x;
  float mx=exp(-pow((p.x-uMouse.x)*1.9,2.)); c+=(uMouse.y-c)*mx*.3*uMouse.z;
  float tw=sin(x*(1.5+.7*h1(s+2.))+s*2.3+uT*.06*dir), w=uP.w*sqrt(tw*tw+.034)*(.55+.9*h1(s+3.));
  float d=(p.y-c)/w, e=smoothstep(1.,.55,abs(d));
  float u=asin(clamp(d,-.999,.999))*.6366+.12*n2(vec2(x*2.,s+d));           // threads crowd toward the edges, as on a turned sheet
  // each thread is one lamp: its own place in the sheet, its own brightness, and it comes and goes along its path
  float t=0.; for(int o=0;o<2;o++){ float f=u*(o==0?15.:43.)+float(o)*9.1, a=fwidth(f), id=floor(f), q=h1(id+s*3.7+float(o)*50.), at=fract(f)-.2-.6*h1(id*1.7+s);
    float hot=pow(q,4.), wd=(o==0?.035+.10*hot:.07)+a*.9, on=smoothstep(.12,.6,n1(x*(.7+q)+id*7.7+s))*(o==0?.12+3.4*hot:.14+.5*q);
    t+=exp(-at*at/(wd*wd))*on*min(1.,(o==0?.06:.1)/max(a,.02)+.25); t+=o==0?exp(-abs(at)*7.)*on*.10:0.; }
  float g=u*7.+x*.4, sheen=.35+.95*pow(.5+.5*sin(g+s),3.);
  float den=e*(.10+1.5*t)*sheen*(.055/(w+.045)+.25);
  float hal=exp(-abs(p.y-c)/(w*.9+.045))*(.05+.05/(w*4.+.25));
  float hue=.5+.5*sin(x*.9+s*1.9+d*.8); hue=mix(hue,uQ.z,abs(uQ.w));
  vec3 col=mix(RED,BRZ,smoothstep(.3,.72,hue)); float L=den+hal;
  vec3 q=mix(EMB,col,smoothstep(0.,.45,L)); q=mix(q,IVO,smoothstep(.55,1.7,den));
  return vec4(q*L,L);
}
vec3 ground(vec3 g,vec4 l,vec2 p){
  float lum=dot(g,vec3(.3,.5,.2));
  if(lum>.6){ float k=1.-exp(-l.a*1.15); vec3 ink=l.a>0.?l.rgb/max(l.a,.001):vec3(1); ink/=max(max(ink.r,ink.g),max(ink.b,.05)); ink=mix(vec3(1.,.80,.60),ink,smoothstep(.12,.9,l.a)); return g*(1.-.04*length(p))*mix(vec3(1),ink,k*uInk.x); }
  if(g.r>.5){ vec3 c=g*(1.-.42*smoothstep(.1,1.2,length(p*vec2(.6,.9)))); return c+vec3(1.,.55,.42)*(1.-exp(-l.a*.95))*.62; }
  vec3 c=g+vec3(.055,.022,.012)*exp(-dot(p-vec2(.35,.0),p-vec2(.35,.0))*1.4); c+=l.rgb*uBright; return 1.-exp(-c*1.25)*(1.-.0);
}
void main(){
  vec2 p=(v-.5)*vec2(uRes.x/uRes.y,-1.); vec4 l=vec4(0);
  if(uFront>.5){ l=ribbon(p,float(uN)+2.); float k=uQ.y; o=vec4((1.-exp(-l.rgb*1.2))*k,0.); return; }
  for(int i=0;i<uN;i++) l+=ribbon(p,float(i)); l*=uQ.y;
  { vec2 b=abs(v-uBox.xy)-uBox.zw; float sh=1.-smoothstep(-.02,.24,length(max(b,0.))); l*=1.-uInk.y*sh; } // the light stays down where there are words to read
  vec3 c;
  if(uM<=0.) c=ground(uG0,l,p); else if(uM>=1.) c=ground(uG1,l,p);
  else { float up=dot(uG1,vec3(1))>dot(uG0,vec3(1))?1.:0., br=clamp(1.-exp(-l.a*1.3)+.3*n2(vec2(p.x*1.4,p.y*16.)),0.,1.), r=mix(br,1.-br,up); r=r*.55;
    float k=smoothstep(r,r+.45,uM); vec3 b=ground(uG1,l,p); c=mix(ground(uG0,l,p),b,k); c+=vec3(1.,.55,.25)*k*(1.-k)*.9*up; }
  c+=(h2(gl_FragCoord.xy+uSeed)-.5)*.028; o=vec4(c,1.);
}`;
// photos and the portrait
const PIC = H + `
uniform sampler2D uX; uniform vec4 uC; uniform vec2 uZ; uniform float uMul,uB,uL,uA,uSeed,uMode,uRad,uPl,uPr,uT,uDk,uRise; uniform vec2 uLight; uniform vec3 uTint;
vec4 tx(vec2 q){ return texture(uX,uC.xy+clamp(q,0.,1.)*uC.zw); }
void main(){
  float x=v.x*(1.+uPl+uPr)-uPl, y=v.y, j=h2(gl_FragCoord.xy+uSeed)-.5;
  if(uMode>.5){ // the portrait
    vec4 c=vec4(0); float n=0.; for(int i=0;i<20;i++){ float q=(float(i)+j+.5)/20.; float sx=x+q*uB; float w=1.-.55*q; vec4 s=(sx<0.||sx>1.)?vec4(0):tx(vec2(sx,y)); s.rgb*=s.a; c+=s*w; n+=w; } c/=n;
    c*=smoothstep(0.,.07,y+.02*j); float al=c.a; vec3 g=al>.001?c.rgb/al:vec3(0); float l=dot(g,vec3(.33));
    vec2 L=uLight-vec2(x,y); float dl=length(L); vec2 D=L/max(dl,.001); float e=.0035;
    float sl=dot(vec2(tx(vec2(x+e*3.,y)).g-tx(vec2(x-e*3.,y)).g,tx(vec2(x,y+e*3.)).g-tx(vec2(x,y-e*3.)).g),D);
    float near=exp(-dl*dl*1.6), lit=clamp(.62+near*.75+sl*1.1*near,0.,1.9);
    vec3 col=mix(vec3(.055,.022,.018),vec3(1.02,.965,.9),pow(l,1.12))*lit; col=mix(col,col*vec3(1.12,.86,.66),near*.35);
    float rim=0.; for(int i=0;i<14;i++){ float q=(float(i)+j+.5)/14.; rim+=(1.-tx(vec2(x,y)+D*q*.07).a)*exp(-q*3.4); } rim*=.2; rim=rim*rim*1.6*(.12+.88*near)*(.35+1.3*l); col+=uTint*rim*1.25*(1.-smoothstep(.0,.3,uB)*.6);
    float bot=1.-smoothstep(uDk,1.,y); o=vec4(col*al,al)*uA*mix(1.,bot,step(.001,1.-uDk)); return;
  }
  // a photo. Down its leaking side the picture is pulled out into threads of its own colour.
  float th=n1(y*uZ.y*.085+3.)*.6+n1(y*uZ.y*.36)*.4, side=x;
  float edge=uL*(.12+.42*th); vec3 c=vec3(0); float n=0.;
  float bl=uB; for(int i=0;i<14;i++){ float q=((float(i)+j+.5)/14.-.5)*bl; float sx=x+q; float w=(sx<0.||sx>1.)?0.:1.; c+=tx(vec2(sx,y)).rgb*w; n+=w; }
  float cov=n/14.; c/=max(n,1.);
  if(uL>0.&&x<edge){
    vec3 s=vec3(0); for(int i=0;i<10;i++) s+=tx(vec2(edge*.75+(float(i)+j)*.022,y+(th-.5)*.012)).rgb; s/=10.;
    float t=clamp((edge-x)/(uPl+edge),0.,1.), fil=.35+1.25*pow(n1(y*uZ.y*.5+11.),2.2), fall=pow(1.-t,1.6+2.2*n1(y*uZ.y*.13+5.));
    vec3 lt=s*(.55+.9*fil)*mix(vec3(1),vec3(1.25,.92,.7),t); float m=smoothstep(0.,.22,edge-x); c=mix(cov>0.?c:lt,lt,m); cov=mix(cov,fall*min(1.,.3+fil*.75),m); if(x<0.) cov=fall*min(1.,.3+fil*.75);
  }
  vec2 px=vec2((x-.5),(y-.5))*uZ, hp=uZ*.5; vec2 dd=abs(px)-hp+uRad; float rr=clamp(.5-(length(max(dd,0.))+min(max(dd.x,dd.y),0.)-uRad),0.,1.);
  float keep=clamp(uB*12.,0.,1.); if(uL>0.&&x<uRad/uZ.x+edge) keep=1.; cov*=mix(rr,step(0.,y)*step(y,1.),keep);
  c*=uMul; cov*=mix(1.,smoothstep(1.,.62,y),min(uDk,1.))*mix(1.,smoothstep(0.,.3,y),max(uDk-1.,0.)); c+=uRise*vec3(1.,.72,.45); c+=(h2(gl_FragCoord.xy*1.3+uSeed)-.5)*.03; o=vec4(c*cov,cov)*uA;
}`;
const WORD = H + `
uniform sampler2D uX; uniform float uB,uA,uSeed,uPl; uniform vec3 uTint,uHot;
void main(){ float x=v.x*(1.+uPl*2.)-uPl, j=h2(gl_FragCoord.xy+uSeed), a=0.,n=0.; for(int i=0;i<26;i++){ float q=(float(i)+j)/26., sx=x-(q-.3)*uB, w=1.-.6*q; a+=(sx<0.||sx>1.?0.:texture(uX,vec2(sx,v.y)).a)*w; n+=w; } a/=n; float g=1.+uB*1.6; a=min(1.,a*g); o=vec4(mix(uTint,uHot,min(1.,uB*1.5)),1.)*a*uA; }`;

export function createLight(cv, { reduced }) {
  const g = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!g) return null;
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); return x; };
  const prog = f => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, V)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); const u = {}; for (let i = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i--;) { const n = g.getActiveUniform(p, i).name; u[n] = g.getUniformLocation(p, n); } return { p, u }; };
  let S, P, T; try { S = prog(SCENE); P = prog(PIC); T = prog(WORD); } catch (e) { console.warn('[light]', e.message); return null; }
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  let W = 1, Hh = 1, D = 1, cap = 1.75, seed = 0, sT = 0, slow = 0, seen = 0;
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, cap, Math.max(.75, Math.sqrt(2.3e6 / (w * h)))); if (w === W && h === Hh && d === D) return; W = w; Hh = h; D = d; cv.width = w * d; cv.height = h * d; };
  const tex = src => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.generateMipmap(g.TEXTURE_2D); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
  const rect = (u, x, y, w, h) => g.uniform4f(u.uR, x / W, y / Hh, w / W, h / Hh);
  const draw = () => g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  return {
    tex, drop: t => g.deleteTexture(t), lost: f => cv.addEventListener('webglcontextlost', e => { e.preventDefault(); f(); }), get W() { return W; }, get H() { return Hh; }, get D() { return D; }, size,
    begin(s) { size(); g.viewport(0, 0, cv.width, cv.height); sT += s.dt; if (!reduced && sT > .07) { sT = 0; seed = Math.random() * 91; } if (seen < 150) { seen++; if (seen > 25 && s.dt > .03) slow++; if (seen === 150 && slow > 60) cap = 1; }
      this.s = s; this.scene(0); },
    scene(front) { const s = this.s, u = S.u; g.useProgram(S.p); if (front) { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); } else g.disable(g.BLEND);
      g.uniform4f(u.uR, 0, 0, 1, 1); g.uniform2f(u.uRes, W, Hh); g.uniform1f(u.uT, s.t); g.uniform1f(u.uS, s.shift); g.uniform1f(u.uV, s.v); g.uniform1f(u.uM, s.m); g.uniform1f(u.uFront, front); g.uniform1f(u.uSeed, seed); g.uniform1f(u.uBright, 1); g.uniform3fv(u.uG0, s.g0); g.uniform3fv(u.uG1, s.g1); g.uniform4fv(u.uP, s.p); g.uniform4fv(u.uQ, s.q); g.uniform3fv(u.uMouse, s.mouse); g.uniform1i(u.uN, s.n); g.uniform2f(u.uInk, s.ink, s.dim); g.uniform4fv(u.uBox, s.box); draw(); },
    // r: {x,y,w,h} in css px; ar: picture ratio; pos: 0..1 focus
    pic(t, r, o) { const u = P.u, a = r.w / r.h, k = a / o.ar, cw = Math.min(1, k), ch = Math.min(1, 1 / k), pl = (o.pl || 0) + (o.b || 0) * .5, pr = (o.b || 0) * .5, x = r.x - r.w * pl, w = r.w * (1 + pl + pr); if (x > W || x + w < 0 || r.y > Hh || r.y + r.h < 0) return;
      g.useProgram(P.p); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.bindTexture(g.TEXTURE_2D, t); rect(u, x, r.y, w, r.h); const [fx, fy] = o.pos || [.5, .5], z = o.zoom || 1;
      g.uniform4f(u.uC, (1 - cw / z) * fx, (1 - ch / z) * fy, cw / z, ch / z); g.uniform2f(u.uZ, r.w, r.h); g.uniform1f(u.uB, o.b || 0); g.uniform1f(u.uL, o.leak || 0); g.uniform1f(u.uA, o.a ?? 1); g.uniform1f(u.uSeed, seed); g.uniform1f(u.uMode, o.portrait ? 1 : 0); g.uniform1f(u.uRad, o.rad || 0); g.uniform1f(u.uPl, pl); g.uniform1f(u.uPr, pr); g.uniform1f(u.uDk, o.dk ?? (o.portrait ? 1 : 0)); g.uniform1f(u.uRise, o.rise || 0); g.uniform1f(u.uMul, o.mul ?? 1); if (o.light) g.uniform2fv(u.uLight, o.light); g.uniform3fv(u.uTint, o.tint || [1, .6, .3]); draw(); },
    word(t, r, b, a, tint, hot) { const u = T.u, pl = b * .8 + .01; g.useProgram(T.p); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.bindTexture(g.TEXTURE_2D, t); rect(u, r.x - r.w * pl, r.y, r.w * (1 + 2 * pl), r.h); g.uniform1f(u.uB, b); g.uniform1f(u.uA, a); g.uniform1f(u.uSeed, seed); g.uniform1f(u.uPl, pl); g.uniform3fv(u.uTint, tint); g.uniform3fv(u.uHot, hot); draw(); },
  };
}
