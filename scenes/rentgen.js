// Визуальная диагностика: кошка водит лупой, в линзе огромные нос, глаз и ухо собаки; собака косится и моргает (в линзе тоже).
vetScene({
  T: 12,
  eyes: [
    { c: [536, 252], r: [14.5, 11], tilt: 0.08, up: [0, 21], lid: "lid.x", look: "look.xy" },
    { c: [592, 242], r: [7, 10.5], up: [0, 21], lid: "lid.x", look: "look.xy*vec2(.5,1.)" },
    { c: [1066, 302], r: [13, 10], tilt: -0.08, up: [0, 18], lid: "lid.y", look: "look.zw", cat: 1 },
    { c: [1020, 307], r: [7, 9.5], tilt: 0.1, up: [0, 18], lid: "lid.y", look: "look.zw*vec2(.5,1.)", cat: 1 },
  ],
  warp: `q+=spin(p,vec2(505.,345.),rot.x)*a.r;q+=spin(p,vec2(1095.,385.),rot.y)*a.g;q+=spin(p,vec2(1060.,480.),rot.z)*a.b;
q+=spin(p,vec2(1220.,632.),rot.w*smoothstep(10.,170.,distance(p,vec2(1220.,632.))))*b.g;`,
  paint: `vec2 ld=p-lens.xy;float lr=length(ld)/123.;
if(lr<1.02){vec2 ls=aim.xy+ld/aim.z*(1.-.22*lr*lr);vec3 lc=texture2D(img,(ls+gaze(ls,vec2(536.,252.),vec2(12.,9.),look.xy))/S).rgb;
lc=eye(lc,ls,vec2(536.,252.),vec2(14.5,11.),.08,vec2(0.,21.),lid.x,vec3(.20,.12,.07));
lc=eye(lc,ls,vec2(592.,242.),vec2(7.,10.5),0.,vec2(0.,21.),lid.x,vec3(.20,.12,.07));
lc*=1.-.20*smoothstep(.72,1.,lr);
vec2 hl=(ld-vec2(-52.,-62.))/vec2(46.,20.);hl=turn(hl,vec2(0.),-.75);lc+=vec3(.30)*exp(-dot(hl,hl)*1.3);
col=mix(col,lc,1.-smoothstep(.985,1.,lr));}`,
  frame: (c, { w, key, blink, slow, pulse }) => {
    const an = 0.035 * w(c, 2) + 0.02 * w(c, 3, 0.2), dx = 804 - 1060, dy = 356.6 - 480;
    const X = [[0, 596], [2.6, 596], [3.8, 543], [6.6, 543], [7.8, 470], [9.8, 470], [11.2, 596], [12, 596]], Y = [[0, 300], [2.6, 300], [3.8, 254], [6.6, 254], [7.8, 268], [9.8, 268], [11.2, 300], [12, 300]];
    const eyeing = pulse(c, 3.6, 0.5, 2.6, 0.6);
    return {
      rot: [0.012 * w(c, 2) + 0.03 * pulse(c, 1, 0.4, 0.8, 0.6), 0.012 * w(c, 2, 0.3) - 0.03 * eyeing, an, 0.09 * w(c, 3) + 0.04 * w(c, 7)],
      lens: [1060 + dx * Math.cos(an) - dy * Math.sin(an), 480 + dx * Math.sin(an) + dy * Math.cos(an)],
      aim: [key(c, X) + 3 * w(c, 5), key(c, Y) + 2.5 * w(c, 4, 0.2), 2.5 + 0.7 * eyeing],
      lid: [Math.max(blink(c, 1.8, 4.9, 5.35, 9.2)), Math.max(blink(c, 2.9, 10.3), slow(c, 7.2))],
      look: [2.6 * eyeing + 0.8 * w(c, 3) * (1 - eyeing), 0.6 * eyeing, -1.6 * eyeing, 0.8 * w(c, 2)],
    };
  },
});
