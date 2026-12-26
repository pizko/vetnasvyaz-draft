// Индивидуальная кремация: тихое прощание. Горит свеча, над урной поднимаются светлые отпечатки лап и тают в небе; оба провожают их взглядом.
vetScene({
  T: 18,
  eyes: [
    { c: [625.1, 319.1], r: [16.5, 10], tilt: 0.05, up: [0, 20], lid: "lid.x", look: "look.xy" },
    { c: [701.4, 329.1], r: [8.6, 8.2], tilt: -0.25, up: [0, 18], lid: "lid.x", look: "look.xy*vec2(.6,1.)" },
    { c: [915, 405], r: [13.6, 9.2], tilt: 0.3, up: [0, 18], lid: "lid.y", look: "look.zw", cat: 1 },
    { c: [985.5, 394], r: [14.6, 11.6], tilt: -0.18, up: [0, 20], lid: "lid.y", look: "look.zw", cat: 1 },
  ],
  glsl: `float el(vec2 d,vec2 r){return length(d/r);}
// отпечаток лапы: расстояние, <1 внутри
float paw(vec2 d){float m=el(d-vec2(0.,.34),vec2(.52,.40));m=min(m,el(d-vec2(-.30,.50),vec2(.26,.24)));m=min(m,el(d-vec2(.30,.50),vec2(.26,.24)));
  m=min(m,el(d-vec2(-.72,-.02),vec2(.19,.27)));m=min(m,el(d-vec2(.72,-.02),vec2(.19,.27)));m=min(m,el(d-vec2(-.27,-.48),vec2(.20,.29)));return min(m,el(d-vec2(.27,-.48),vec2(.20,.29)));}
vec3 light(vec3 col,vec2 p,vec4 o,float an){if(o.w<.01)return col;vec2 d=turn(p-o.xy,vec2(0.),an)/o.z;float l=length(d);if(l>3.4)return col;
  col=mix(col,vec3(1.,.99,.90),o.w*.80*exp(-l*l*.75));float m=paw(d);col=mix(col,vec3(1.,.90,.52),o.w*.55*(1.-smoothstep(1.,1.5,m)));
  return mix(col,mix(vec3(1.,.83,.30),vec3(.98,.68,.10),smoothstep(-.6,.8,d.y)),o.w*(1.-smoothstep(1.-2.2/o.z,1.+2.2/o.z,m)));}`,
  warp: `q+=spin(p,vec2(545.,440.),rot.x)*a.r;q+=spin(p,vec2(1050.,470.),rot.y)*a.g;q+=spin(p,vec2(1196.,826.),rot.z)*a.b*smoothstep(4.,80.,distance(p,vec2(1196.,826.)));
q+=spin(p,vec2(190.,800.),rot.w)*b.r*smoothstep(6.,140.,distance(p,vec2(190.,800.)));q.y+=breath*b.g;
if(abs(p.x-875.5)<26.&&p.y>652.&&p.y<724.){float u=(724.-p.y)/44.,k=(1.-smoothstep(16.,26.,abs(p.x-875.5)))*smoothstep(652.,664.,p.y);q.y=mix(p.y,724.-(724.-p.y)/flame.y,k*smoothstep(0.,.25,u));q.x+=(flame.x*u*u+1.6*sin(u*5.-flame.z)*u)*k;}`,
  paint: `vec2 e=p-vec2(875.5,700.);float r2=dot(e,e);col+=vec3(.20,.12,.01)*glow*exp(-r2/9000.);col=mix(col,vec3(1.,.93,.66),.40*glow*exp(-r2/1300.)*(1.-smoothstep(724.,734.,p.y)));
// само пламя: тёплая кромка, светлая сердцевина
float fy=(724.-p.y)/(48.*flame.y),fx=(p.x-875.5+flame.x*fy*fy)/(9.6*pow(max(0.,1.-fy),.62)*smoothstep(-.12,.24,fy)+.01),fa=fy>0.&&fy<1.?1.-smoothstep(.72,1.05,abs(fx)):0.;
vec3 fc=mix(vec3(1.,.96,.68),vec3(1.,.60,.08),smoothstep(.15,.95,abs(fx)*.62+fy*.42));fc=mix(fc,vec3(.55,.62,.80),.55*(1.-smoothstep(.0,.16,fy)));col=mix(col,fc,fa*.93);col=mix(col,vec3(.22,.13,.08),(1.-smoothstep(1.2,2.4,abs(p.x-875.5)))*smoothstep(715.,718.,p.y)*(1.-smoothstep(729.,731.,p.y)));
e=q-vec2(760.2,684.);float au=smoothstep(.12,.35,col.r-col.b)*exp(-dot(e,e)/900.);col+=vec3(.30,.24,.10)*au*(.35*gold+.9*exp(-pow((e.x+e.y*.5-shine)/9.,2.)));
col=mix(col,vec3(1.,.98,.86),.55*halo*exp(-dot((p-vec2(758.,560.))/vec2(120.,70.),(p-vec2(758.,560.))/vec2(120.,70.)))*step(col.r,.90));
col=light(col,p,p1,tw.x);col=light(col,p,p2,tw.y);col=light(col,p,p3,tw.z);col=light(col,p,p4,tw.w);col=light(col,p,p5,-tw.x);
col=mix(col,vec3(1.,.97,.80),star(p,s1.xy,s1.z,.0)*.95);col=mix(col,vec3(1.,.97,.80),star(p,s2.xy,s2.z,.0)*.95);`,
  frame: (c, { T, w, blink, pulse, ease }) => {
    // пять огоньков за цикл, каждый живёт 8,6 с
    const born = [1, 4.6, 8.2, 11.8, 15.4], drift = [-30, 62, 8, 104, -58], life = 8.6;
    const P = born.map((b, i) => { const t = ((c - b + T) % T) / life; if (t >= 1) return [0, 0, 20, 0]; const s = Math.sin(t * 6.283 + i); return [792 + drift[i] * t ** 7 - 34 * (1 - t) ** 2 + 9 * s * t, 566 - 440 * (t * 0.75 + t * t * 0.25), 15 + 11 * ease(0, 0.35, t), ease(0, 0.12, t) * (1 - ease(0.78, 1, t))]; });
    const st = born.map((b, i) => { const t = ((c - b - life * 0.93 + 2 * T) % T); return [792 + drift[i] * 0.6, 146, 40 * pulse(t, 0, 0.35, 0.15, 0.7)]; }).sort((x, y) => y[2] - x[2]);
    const up = Math.max(pulse(c, 5.4, 1.1, 2.2, 1.3), pulse(c, 13, 1.1, 1.8, 1.2)), up2 = Math.max(pulse(c, 5.9, 1.1, 2, 1.3), pulse(c, 13.4, 1.1, 1.7, 1.2)), sigh = pulse(c, 10.6, 0.9, 0.5, 1.1);
    const fl = 0.5 * w(c, 41) + 0.3 * w(c, 67, 0.3) + 0.2 * w(c, 97);
    return {
      rot: [0.009 * w(c, 3) - 0.055 * up + 0.022 * sigh, 0.009 * w(c, 3, 0.3) + 0.055 * up2, 0.05 * w(c, 4) + 0.03 * w(c, 7), 0.02 * w(c, 3)],
      breath: [2.6 * w(c, 4) - 3 * sigh],
      lid: [Math.max(blink(c, 2.2, 9.6, 16.8), 0.96 * sigh), Math.max(blink(c, 3.4, 9.2, 17.2), 0.96 * pulse(c, 11.3, 0.8, 0.6, 0.9))],
      look: [1.6 * up, -3.4 * up, -1.8 * up2, -3 * up2],
      flame: [5 * w(c, 7) + 4 * fl, 1.06 + 0.13 * fl + 0.05 * w(c, 11), c * 6.283 * 42 / 18],
      glow: [0.75 + 0.16 * fl + 0.09 * w(c, 11)], gold: [0.5 + 0.5 * w(c, 5)], shine: [((c * 3 / T) % 1) * 220 - 110],
      halo: [Math.max(...born.map((b) => pulse((c - b + 0.5 + T) % T, 0, 0.5, 0.2, 1.2)))],
      p1: P[0], p2: P[1], p3: P[2], p4: P[3], p5: P[4], tw: [0.22 * w(c, 4), 0.2 * w(c, 5, 0.2), 0.22 * w(c, 4, 0.5), 0.2 * w(c, 5, 0.7)],
      s1: st[0], s2: st[1],
    };
  },
});
