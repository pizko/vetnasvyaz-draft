// Лаборатория: оба невозмутимо смотрят в камеру, а сзади по очереди взрываются колбы и пробирки; потом стекло выскакивает на стол заново.
vetScene({
  T: 12,
  eyes: [
    { c: [559.7, 293], r: [13, 11.5], tilt: 0.06, up: [0, 23], lid: "lid.x", look: "look.xy" },
    { c: [647.3, 284.7], r: [12.5, 12], tilt: -0.05, up: [0, 23], lid: "lid.x", look: "look.xy" },
    { c: [958.4, 412], r: [12.8, 11.5], tilt: 0.12, up: [0, 22], lid: "lid.y", look: "look.zw", cat: 1 },
    { c: [1021, 407.7], r: [12.8, 11.8], tilt: -0.12, up: [0, 22], lid: "lid.y", look: "look.zw", cat: 1 },
  ],
  glsl: `float h1(float n){return fract(sin(n*91.7)*4375.85);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(h1(n),h1(n+1.),f.x),mix(h1(n+57.),h1(n+58.),f.x),f.y);}
vec3 glass(vec3 col,vec2 p,vec4 b,float s){if(p.x<b.x||p.x>b.y||p.y<b.z||p.y>549.||s>.999||(p.y<b.z+40.&&abs(p.x-(b.x+b.y)*.5)>26.))return col;
  vec3 bg=p.y<542.?texture2D(img,vec2(clamp(p.x,186.,1322.),b.z-3.)/S).rgb:texture2D(img,vec2(b.w,p.y)/S).rgb;
  if(s<.02)return bg;vec2 o=vec2((b.x+b.y)*.5,547.),r=o+(p-o)/s;
  return r.x<b.x||r.x>b.y||r.y<b.z?bg:texture2D(img,r/S).rgb;}
vec3 boom(vec3 col,vec2 p,vec2 c,float t,vec3 ink,float seed){
  if(t<=0.||t>3.2||abs(p.x-c.x)>300.)return col;
  float e=1.-exp(-t*3.2),n=vn(p*.035+vec2(seed,t*1.3))*.6+vn(p*.09-vec2(t*.8,seed))*.4,m=0.,li=0.,sw=.0001;
  for(int i=0;i<9;i++){float k=float(i),a=h1(k+seed)*6.283,r=(26.+36.*h1(k*3.+seed))*(.35+e*1.2);
    vec2 o=c+vec2(cos(a)*88.*e*(.3+.7*h1(k*5.+seed)),sin(a)*30.*e-(10.+135.*h1(k*7.+seed))*e-t*26.),d=p-o;float w=1.-length(d)/(r*(.72+.62*n));
    m=max(m,w);float g=max(0.,w+.12);g*=g*g;li+=g*(.5-.55*d.y/r-.35*d.x/r);sw+=g;}li/=sw;
  float al=smoothstep(0.,.22,m)*(1.-smoothstep(1.5,3.2,t+n*.6));
  vec3 sm=mix(ink,vec3(1.),clamp(.06+li*.52+(n-.5)*.35+t*.07,0.,.82));col=mix(col,sm,al*.94);
  for(int i=0;i<12;i++){float k=float(i),a=-1.57+(h1(k*2.3+seed)-.5)*2.8,v=210.+260.*h1(k*4.1+seed);vec2 o=c+vec2(cos(a),sin(a))*v*t+vec2(0.,330.*t*t);
    if(o.y<552.){vec2 d=p-o;float r=4.+6.*h1(k*6.7+seed);
      if(h1(k*8.9+seed)<.4){d=turn(d,vec2(0.),t*9.+k);float g=step(abs(d.x)+abs(d.y)*.5,r*1.1);col=mix(col,vec3(.90,.97,1.),g*.95);col=mix(col,vec3(.45,.66,.80),g*step(r*.6,abs(d.x)+abs(d.y)*.5));}
      else{float l=length(d);col=mix(col,ink,1.-smoothstep(r-1.,r+.6,l));col=mix(col,vec3(1.),.8*(1.-smoothstep(r*.2,r*.4,length(d+r*.32))));}}}
  float fl=exp(-t*9.);vec2 d=p-c;col=mix(col,vec3(1.,.97,.80),clamp(fl*1.5*exp(-dot(d,d)/16000.),0.,1.));
  return mix(col,vec3(1.),star(p,c,240.*fl*step(.04,fl),.5+seed));}`,
  warp: `q+=spin(p,vec2(605.,435.),rot.x)*a.r;q+=spin(p,vec2(988.,480.),rot.y)*a.g;
q+=spin(p,vec2(402.,850.),rot.z*smoothstep(8.,140.,distance(p,vec2(402.,850.))))*a.b;q+=spin(p,vec2(1096.,866.),rot.w*smoothstep(8.,110.,distance(p,vec2(1096.,866.))))*b.r;
q.y+=2.*breath*b.g;q.y+=hop*(a.r+a.g)*.5;`,
  paint: `if(p.y<560.){float fg=texture2D(m2,q/S).b;if(fg<.99){vec3 k=texture2D(img,uv).rgb;
k=glass(k,p,vec4(165.,261.,404.,262.),jar.x);k=glass(k,p,vec4(719.,786.,438.,714.),jar.y);k=glass(k,p,vec4(1086.,1168.,416.,1172.),jar.z);k=glass(k,p,vec4(1273.,1342.,419.,1352.),jar.w);
k=boom(k,p,vec2(213.,490.),age.x,vec3(.05,.45,.90),1.3);k=boom(k,p,vec2(752.,500.),age.y,vec3(.16,.74,.10),4.1);
k=boom(k,p,vec2(1127.,490.),age.z,vec3(.05,.45,.90),7.7);k=boom(k,p,vec2(1307.,490.),age.w,vec3(1.,.74,.04),2.9);
col=mix(k,col,fg);}}`,
  frame: (c, { w, blink, slow, pulse, ease }) => {
    const at = [1.5, 3.9, 6.1, 7.2], back = [9.7, 9.95, 10.2, 10.45], age = at.map((x) => c - x);
    const pop = (i) => { if (age[i] < 0.05) return 1; const t = (c - back[i]) / 0.55; return t <= 0 ? 0 : t >= 1 ? 1 : ease(0, 0.55, t) * (1 + 0.16 * Math.sin(Math.PI * Math.min(1, t))); };
    const jolt = age.reduce((s, t) => s + (t > 0 && t < 0.7 ? Math.exp(-t * 7) * Math.sin(t * 34) : 0), 0), side = pulse(c, 8.3, 0.35, 0.8, 0.4);
    return {
      rot: [0.01 * w(c, 2) + 0.012 * jolt + 0.025 * side, 0.01 * w(c, 2, 0.35) - 0.014 * jolt - 0.03 * side, 0.03 * w(c, 3), 0.06 * w(c, 3) + 0.03 * w(c, 5)],
      hop: [7 * jolt],
      breath: [w(c, 3)],
      lid: [Math.max(blink(c, 0.6, 1.53, 3.93, 6.13, 7.23), slow(c, 10.9)), Math.max(blink(c, 2.8, 3.97, 6.17, 7.27), slow(c, 5.0))],
      look: [5 * side, 0.6 * side, -5 * side, -0.6 * side],
      age, jar: [0, 1, 2, 3].map(pop),
    };
  },
});
