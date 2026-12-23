// Вакцинация: кошка пускает капли из шприца и спокойно приближается, собака отшатывается, таращит глаза и машет лапой.
vetScene({
  T: 12,
  eyes: [
    { c: [452.8, 242.8], r: [14, 13.5], up: [0, 27], lid: "lid.x", look: "look.xy" },
    { c: [506.7, 227.8], r: [8, 12.5], tilt: 0.25, up: [0, 25], lid: "lid.x", look: "look.xy*vec2(.5,1.)" },
    { c: [1072.8, 298.3], r: [14, 10], tilt: -0.05, up: [0, 19], lid: "lid.y", look: "look.zw", cat: 1 },
    { c: [1022.8, 293.3], r: [8, 10], tilt: 0.15, up: [0, 19], lid: "lid.y", look: "look.zw*vec2(.5,1.)", cat: 1 },
  ],
  glsl: `float drop(vec2 p,vec3 d){return d.z<.5?0.:1.-smoothstep(d.z-1.2,d.z+.4,length((p-d.xy)*vec2(1.,.85)));}`,
  warp: `q+=spin(p,vec2(440.,375.),rot.x)*a.r;q+=spin(p,vec2(1085.,372.),rot.y)*a.g;q+=spin(p,vec2(995.,440.),rot.z)*a.b;
q+=spin(p,vec2(608.,475.),rot.w)*b.r;q+=spin(p,vec2(1192.,628.),tail*smoothstep(10.,170.,distance(p,vec2(1192.,628.))))*b.g;
q.x-=shake*max(b.b,a.r);
vec2 e1=q-vec2(452.8,242.8),e2=q-vec2(506.7,227.8);q-=wide*(e1*(1.-smoothstep(10.,34.,length(e1)))+e2*(1.-smoothstep(8.,26.,length(e2))));`,
  paint: `float dr=max(drop(p,d1),max(drop(p,d2),drop(p,d3)));
col=mix(col,vec3(.13,.56,.86),dr*.95);col=mix(col,vec3(1.),.8*max(drop(p+vec2(1.6,1.6),vec3(d1.xy,d1.z*.35)),drop(p+vec2(1.6,1.6),vec3(d2.xy,d2.z*.35))));
col=mix(col,vec3(1.),star(p,glint.xy,glint.z,.4));`,
  frame: (c, { w, blink, slow, pulse }) => {
    const near = pulse(c, 5.6, 1.4, 1.7, 1.1), fear = pulse(c, 4, 0.25, 4.7, 0.9), a = 0.012 * w(c, 2) - 0.13 * near;
    const tip = [995 - 225.4 * Math.cos(a) + 197.6 * Math.sin(a), 440 - 225.4 * Math.sin(a) - 197.6 * Math.cos(a)];
    const fly = (at, vx, vy, r) => { const t = c - at; return t < 0 || t > 1.5 ? [0, 0, 0] : [tip[0] + vx * t, tip[1] + vy * t + 330 * t * t, r * Math.min(1, t * 9) * (1 - Math.max(0, (t - 1.2) / 0.3))]; };
    return {
      rot: [0.01 * w(c, 2) - 0.07 * near - 0.02 * fear, 0.012 * w(c, 2, 0.3) + 0.03 * pulse(c, 9.3, 0.5, 0.8, 0.7), a, 0.015 * w(c, 3) + 0.16 * w(c, 24) * near],
      tail: [0.12 * w(c, 3) + 0.05 * w(c, 7)],
      shake: [1.7 * w(c, 108) * fear * (0.4 + 0.6 * near)],
      wide: [0.2 * fear + 0.06 * near],
      lid: [blink(c, 1.3, 2.9, 10.3), Math.max(blink(c, 2.1, 5.1), slow(c, 9.6))],
      look: [1.2 * fear + 0.8 * w(c, 60) * near, -0.8 * fear, -1.4 * near, 0],
      d1: fly(3.95, -62, -190, 6.5), d2: fly(4.1, -95, -150, 5), d3: fly(4.25, -40, -165, 4),
      glint: [tip[0], tip[1], 62 * pulse(c, 3.2, 0.35, 0.1, 0.5) + 48 * pulse(c, 7.4, 0.3, 0.1, 0.5)],
    };
  },
});
