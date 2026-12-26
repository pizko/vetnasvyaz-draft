// Травматология: собака в бинтах, как мумия. Кошка дёргает за конец бинта, собака раскручивается волчком, у неё кружится голова, потом бинт сматывается обратно, как йо-йо.
vetScene({
  T: 15,
  eyes: [
    { c: [1047.2, 409], r: [8, 11.2], tilt: 0.1, up: [2, 21], lid: "clid", look: "look*vec2(.7,1.)", cat: 1 },
    { c: [1090, 421], r: [12.6, 10.8], tilt: 0.06, up: [0, 21], lid: "clid", look: "look", cat: 1 },
  ],
  glsl: `vec3 atl(sampler2D m,vec2 q){vec2 t=(q-vec2(360.,285.))/vec2(220.,600.);t=clamp(t,vec2(.004,.002),vec2(.996,.998));return texture2D(m,vec2(t.x,t.y*.5)).rgb;}
float atlA(sampler2D m,vec2 q){vec2 t=(q-vec2(360.,285.))/vec2(220.,600.);if(t.x<.004||t.x>.996||t.y<.002||t.y>.998)return 0.;return texture2D(m,vec2(t.x,.5+t.y*.5)).r;}
vec3 face(vec2 q){vec3 c=atl(m4,q);if(q.y>345.&&q.y<395.){for(int i=0;i<2;i++){vec2 o=i==0?vec2(445.5,373.5):vec2(500.,373.),r=vec2(10.,10.5),d=q-o;float l=length(d/r);if(l<1.5){vec2 g=q+gaze(q,o,r*1.05,dl);c=atl(m4,g);float e=mix(-r.y*1.15,r.y*.8,dlid);
  c=mix(c,atl(m4,q-vec2(0.,19.)),(1.-smoothstep(e-.8,e+.8,d.y))*(1.-smoothstep(1.,1.3,l))*step(.01,dlid));c=mix(c,vec3(.22,.13,.08),(1.-smoothstep(.7,1.9,abs(d.y-e)))*(1.-smoothstep(.85,1.1,l))*smoothstep(0.,.3,dlid)*.8);}}}return c;}
// мумия как цилиндр: по строке берём радиус силуэта и поворачиваем рисунок вокруг оси
vec3 mummy(vec2 q){vec3 rc=texture2D(m6,vec2(.5,(q.y-285.)/600.)).rgb;float R=max(rc.r*127.5,8.),x0=440.+rc.g*63.75,u=clamp((q.x-x0)/R,-1.,1.),as=asin(u);vec3 s=vec3(0.);
  for(int i=0;i<11;i++){float th=as-phi-blur*(float(i)-5.)/11.,x=sin(th)*mix(.95,.88,smoothstep(820.,845.,q.y)*step(.02,abs(sin(phi*.5))));s+=cos(th)>0.?face(vec2(x0+x*R,q.y)):atl(m5,vec2(x0-x*R,q.y));}
  s/=11.;return s*mix(1.,.80+.24*sqrt(1.-u*u),smoothstep(.1,.5,blur));}
vec3 cloth(float v,float s,float hw){vec3 c=mix(vec3(.97,.965,.95),vec3(.86,.85,.84),smoothstep(-.2,1.,v/hw));c-=.012*sin(s*1.1)+.02*sin(s*.11);c-=.05*(1.-smoothstep(.0,1.4,abs(abs(v)-hw*.55)));return mix(c,vec3(.60,.59,.60),smoothstep(hw-2.6,hw-.6,abs(v)));}
vec3 band(vec3 col,vec2 p,vec2 a,vec2 b,float sag,float wv,float hw,float run){if(p.x<a.x||p.x>b.x)return col;float s=(p.x-a.x)/(b.x-a.x),y=mix(a.y,b.y,s)+sag*4.*s*(1.-s)+wv*sin(s*12.57-run*.05)*sin(s*3.1416);
  hw*=1.-.25*abs(sin(s*5.+run*.012))*min(1.,abs(sag)/30.);float v=p.y-y;return mix(col,cloth(v,p.x-run,hw),1.-smoothstep(hw-.8,hw+.8,abs(v)));}
vec3 five(vec3 col,vec2 p,vec3 o,float an){if(o.z<1.)return col;vec2 d=turn(p-o.xy,vec2(0.),an)/o.z;float a=atan(d.x,-d.y),k=6.2832/5.;a=abs(mod(a+k*.5,k)-k*.5);float l=length(d),m=l*(cos(a)+sin(a)*1.05);float e=1.6/o.z;
  col=mix(col,vec3(.86,.55,.02),1.-smoothstep(.98-e,.98+e,m));return mix(col,vec3(1.,.83,.15),1.-smoothstep(.72-e,.72+e,m));}`,
  warp: `q+=spin(p,vec2(1090.,862.),lean*smoothstep(870.,700.,p.y))*a.b;q+=spin(p,vec2(1096.,480.),nod)*a.r;q+=spin(p,vec2(1168.,690.),tail)*a.g*smoothstep(4.,80.,distance(p,vec2(1168.,690.)));
q.x+=pull.x*b.r;q.x+=pull.y*b.g;q.y+=pull.x*.08*b.r-pull.y*.08*b.g;`,
  paint: `vec2 t=(p-vec2(330.,270.))/vec2(280.,640.);if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){vec2 e=min(t,1.-t)*vec2(280.,640.);col=mix(col,texture2D(m3,t).rgb,smoothstep(0.,8.,min(e.x,e.y)));}
vec2 sd=(p-vec2(470.,874.))/vec2(86.+blur*16.,11.);col=mix(col,col*.45,.75*exp(-dot(sd,sd)*1.3)*step(col.r,.25));
col=five(col,p,d1,spinS);col=five(col,p,d2,-spinS);
// свисающий конец и стопка бинта на полу
if(p.y>hy&&p.x>890.&&p.x<990.){float s=(p.y-hy)/(860.-hy),x=hx+hang.x*sin(s*3.1416)-22.*s*s+hang.y*sin(s*9.-run*.03)*s,v=(p.x-x),hw=11.*(1.-.3*abs(sin(s*6.+run*.01)));if(s<hang2)col=mix(col,cloth(v,p.y+run,hw),1.-smoothstep(hw-.8,hw+.8,abs(v)));}
for(int i=0;i<8;i++){float f=float(i),k=smoothstep(f,f+1.,pile);if(k>0.){vec2 o=vec2(908.+7.*sin(f*2.4),868.-f*10.),r=vec2((54.-f*2.6)*k,(15.-f*.5)*k)+.01,d=(p-o)/r;float l=length(d);
  vec2 d2=(p-o-vec2(0.,10.*k))/r;float side=(1.-smoothstep(.97,1.02,length(d2)))*step(o.y,p.y)+(1.-smoothstep(.97,1.02,l));side=min(side,1.);
  vec3 kc=mix(vec3(.80,.79,.79),vec3(.93,.925,.915),.5+.5*sin(d.x*2.2+f));kc=mix(kc,vec3(.55,.54,.56),smoothstep(.93,1.,length(d2))*step(o.y,p.y));col=mix(col,kc,side);
  vec3 top=mix(vec3(.98,.975,.96),vec3(.80,.79,.79),smoothstep(.02,.07,abs(fract(l*2.3+.12)-.5)<.07?1.:0.));top=mix(top,vec3(.62,.61,.62),smoothstep(.92,.99,l));col=mix(col,top,1.-smoothstep(.97,1.02,l));}}
vec2 md=turn(p,vec2(470.,868.),tilt.x)+vec2(0.,tilt.y);col=band(col,p,vec2(470.+84.*cos(tilt.x),558.+84.*tilt.x*.5),hands,sag.x,sag.y,12.,run);
float ma=atlA(m4,md);if(ma>.01)col=mix(col,mummy(md),smoothstep(.1,.9,ma));
// линии вихря
for(int i=0;i<3;i++){float f=float(i);vec2 d=(p-vec2(470.,420.+f*165.))/vec2(118.-f*10.,20.);float l=length(d),an=atan(d.y,d.x),e=abs(l-1.)*length(p-vec2(470.,420.+f*165.))/max(l,.1);col=mix(col,vec3(.40,.64,.85),whirl*(1.-smoothstep(1.4,3.2,e))*smoothstep(-.1,.8,sin(an*1.+c0*(9.+f)+f*2.))*step(-.35,d.y));}
col=five(col,p,d3,spinS);col=five(col,p,d4,-spinS);
`,
  frame: (c, { T, w, blink, slow, pulse, ease }) => {
    const turns = 10 * 6.28318, at = (t) => turns * (ease(1.95, 6.6, t) - ease(9.9, 13.3, t)), phi = at(c), om = at(c + 0.008) - at(c - 0.008), sp = Math.min(1, Math.abs(om) / 0.3);
    const out = ease(1.95, 6.6, c) - ease(9.9, 13.3, c), hand = Math.sin(c * 13), busy = sp * (c < 8 ? 1 : 0), back = sp * (c > 8 ? 1 : 0), yank = pulse(c, 1.75, 0.16, 0.1, 0.4);
    const wind = pulse(c, 1.1, 0.35, 0.25, 0.12), dz = ease(6.3, 6.8, c) * (1 - ease(9.0, 9.6, c)), dt = c - 6.4;
    const orb = [0, 1, 2, 3].map((i) => { const a = dt * 3.4 + i * 1.5708, z = Math.sin(a); return { z, p: [470 + 40 * dz * Math.sin(dt * 2.6) + 122 * Math.cos(a), 300 + 26 * z, (15 + 4 * z) * dz] }; });
    const none = [0, 0, 0], B = orb.map((o) => (o.z < 0 ? o.p : none)), F = orb.map((o) => (o.z >= 0 ? o.p : none)), pick = (L) => L.filter((o) => o[2] > 0).concat([none, none]).slice(0, 2);
    const tug = pulse(c, 9.45, 0.2, 0.15, 0.3);
    const pull = [6 * wind - 12 * yank + 8 * busy * hand - 8 * back * hand + 8 * tug, 5 * wind - 8 * yank - 8 * busy * hand + 8 * back * hand], lean = 0.012 * w(c, 2) - 0.03 * wind + 0.055 * yank + 0.03 * busy - 0.035 * back - 0.03 * tug + 0.008 * hand * (busy + back), dx = 910 - 1090, dy = 498 - 862;
    return {
      phi: [phi], blur: [Math.min(1.5, Math.abs(om) * 1.7)], whirl: [sp * 0.85],
      tilt: [0.035 * sp * Math.sin(phi * 0.5) + 0.075 * dz * Math.sin(dt * 2.6) + 0.02 * yank - 0.008 * w(c, 2) * (1 - sp), 5 * sp * Math.abs(Math.sin(phi)) + 6 * pulse(c, 13.4, 0.1, 0.05, 0.25)],
      dl: [3.6 * dz * Math.cos(dt * 7) + (1 - dz) * (2.6 * pulse(c, 0.5, 0.25, 1.3, 0.1) - 2 * pulse(c, 14, 0.2, 0.4, 0.2)), 3.6 * dz * Math.sin(dt * 7)],
      dlid: [Math.max(blink(c, 0.35, 9.3, 13.9, 14.3), 0.5 * dz * (0.6 + 0.4 * Math.sin(dt * 5)))],
      pull, lean: [lean], hands: [1090 + dx * Math.cos(lean) - dy * Math.sin(lean) - pull[0] + 4, 862 + dx * Math.sin(lean) + dy * Math.cos(lean) - pull[0] * 0.08], hy: [566 - 148 * lean + 0.08 * pull[1]], hx: [942 - pull[1] + 288 * lean], c0: [c],
      nod: [0.012 * w(c, 2, 0.3) + 0.03 * busy * Math.sin(c * 6.5) - 0.05 * pulse(c, 7, 0.4, 1.4, 0.4) + 0.05 * back],
      tail: [0.09 * w(c, 5) + 0.05 * w(c, 9, 0.2)],
      clid: [Math.max(blink(c, 0.9, 4.2, 7.1, 11.5, 14.4), slow(c, 8.4), 0.3 * busy)], look: [-3.2 * pulse(c, 1.2, 0.3, 7, 0.4) - 3.2 * back, 1.6 * back],
      sag: [34 * (1 - Math.max(sp, yank, tug)) * (1 - 0.35 * wind) + 8, 6 * sp + 7 * yank], run: [out * 2600],
      hang: [14 * w(c, 4) + 10 * busy * hand, 8 * sp + 2], hang2: [0.42 + 0.62 * ease(0.02, 0.10, out)], pile: [8.2 * ease(0.06, 1, out) * (out > 0.06 ? 1 : 0)],
      spinS: [dt * 2], d1: pick(B)[0], d2: pick(B)[1], d3: pick(F)[0], d4: pick(F)[1],
    };
  },
});
