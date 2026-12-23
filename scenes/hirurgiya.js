// Хирургия: собака спокойно спит и ровно дышит, кошка следит и поглаживает, на мониторе ровный пульс и сердечко в такт.
vetScene({
  T: 12,
  eyes: [
    { c: [703, 247.4], r: [14.5, 11.5], tilt: -0.15, up: [0, 20], lid: "lid", look: "look.xy", cat: 1 },
    { c: [640, 261], r: [12, 9.5], tilt: 0.2, up: [0, 19], lid: "lid", look: "look.xy", cat: 1 },
  ],
  glsl: `float ecg(float x){float g=0.;g+=.10*exp(-pow((x-.22)/.030,2.));g-=.13*exp(-pow((x-.325)/.010,2.));g+=1.*exp(-pow((x-.36)/.013,2.));g-=.26*exp(-pow((x-.40)/.012,2.));g+=.20*exp(-pow((x-.58)/.045,2.));return g;}
vec2 pt(float x){return vec2(x*.88*1.25,.60-ecg(fract(x*3.))*.36);}
float heart(vec2 p,float r){p=vec2(p.x,-p.y)/r;float a=atan(p.x,p.y)/3.14159,h=abs(a),d=(13.*h-22.*h*h+10.*h*h*h)/(6.-5.*h);return 1.-smoothstep(d-.06,d+.04,length(p+vec2(0.,.35)));}`,
  warp: `q+=spin(p,vec2(735.,320.),rot.x)*a.r;
q+=spin(p,vec2(805.,470.),rot.y)*a.g;
q.y+=breath*a.b;q+=spin(p,vec2(470.,560.),rot.z)*b.r;
q+=spin(p,vec2(1070.,560.),rot.w*smoothstep(10.,130.,distance(p,vec2(1070.,560.))))*b.g;`,
  paint: `float v=(p.y-299.)/160.,xl=mix(1041.5,1037.5,v),xr=mix(1242.,1238.5,v),u=(p.x-xl)/(xr-xl);
float yt=mix(299.8,298.2,u),yb=mix(459.8,461.6,u);v=(p.y-yt)/(yb-yt);
float in_=smoothstep(.02,.05,u)*(1.-smoothstep(.95,.98,u))*step(.03,v)*step(v,.97);
float asp=1.25;vec3 scr=vec3(0.);
float grid=max(1.-smoothstep(.0,.012,abs(fract(u*8.)-.5)*.125),1.-smoothstep(.0,.012,abs(fract(v*6.4)-.5)*.156));
scr+=vec3(.10,.24,.42)*grid*.35;
float u2=(u-.06)/.88,hd=beat.x,dist=1.;vec2 m=vec2(u2*.88*asp,v),o=pt(u2-.036);
for(int i=1;i<=18;i++){vec2 n=pt(u2-.036+.004*float(i)),e=n-o;dist=min(dist,length(m-o-e*clamp(dot(m-o,e)/dot(e,e),0.,1.)));o=n;}
float beh=hd-u2;beh+=step(beh,0.);
float vis=smoothstep(0.,.02,beh)*(1.-smoothstep(.72,.97,beh));float on=step(0.,u2)*step(u2,1.);
scr+=vec3(.30,1.,.62)*on*vis*((1.-smoothstep(.008,.018,dist))+.35*exp(-dist*22.));
vec2 hp=vec2((u2-hd)*.88*asp,v-(.60-ecg(fract(hd*3.))*.36));scr+=vec3(.75,1.,.88)*exp(-dot(hp,hp)*1700.)*step(.0,u);
float ht=heart(vec2((u-.86)*asp,v-.17),.085*(1.+.28*beat.y));scr=mix(scr,vec3(1.,.42,.46),ht*(.62+.38*beat.y));
float br=.86+.025*sin(u2*6.2832*2.-beat.z);scr+=vec3(.35,.72,1.)*on*(1.-smoothstep(.007,.016,abs(v-br)))*.75;
col=mix(col,col+scr,in_);
vec2 f=(q-vec2(352.,575.))/vec2(36.,27.);col=mix(col,vec3(.93,.98,1.),fog*.55*exp(-dot(f,f)*1.4));`,
  frame: (c, { T, w, blink, slow, pulse }) => {
    // 12 ударов за 12 с; развёртка монитора — 3 удара, поэтому вспышка сердечка совпадает с зубцом
    const b = c % 1, thump = Math.exp(-(((b - 0.38) / 0.09) ** 2)), br = w(c, 3), pat = pulse(c, 5.4, 0.5, 2.2, 0.6), peek = pulse(c, 8.9, 0.5, 1.2, 0.6);
    return {
      rot: [0.012 * w(c, 2) - 0.012 + 0.045 * peek, 0.05 * pat * Math.max(0, w(c, 18)), 0.008 * br, 0.05 * w(c, 2) + 0.04 * w(c, 5)],
      breath: [4.5 * (0.5 + 0.5 * br)],
      lid: [Math.max(blink(c, 1.4, 4.7), slow(c, 7.6), blink(c, 11))],
      look: [3.4 * peek + 0.6 * w(c, 2) * (1 - peek), 0.8 * (1 - peek)],
      beat: [(c / 3) % 1, thump, Math.PI * 2 * c / T * 3],
      fog: [Math.max(0, w(c, 3, 0.35))],
    };
  },
});
