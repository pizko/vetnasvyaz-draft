// Стоматология: голливудские улыбки сверкают, собака помахивает щёткой, кошка подмигивает.
vetScene({
  T: 12,
  eyes: [
    { c: [614.6, 178], r: [14.5, 12.5], tilt: -0.1, up: [0, 24], lid: "lid.x", look: "look.xy" },
    { c: [720.7, 156.4], r: [14.5, 12.5], tilt: 0.12, up: [0, 24], lid: "lid.x", look: "look.xy" },
    { c: [971.4, 414], r: [17, 12.5], tilt: 0.1, up: [0, 21], lid: "lid.y", look: "look.zw", cat: 1 },
    { c: [1047.9, 403.3], r: [16, 13], tilt: -0.12, up: [0, 21], lid: "lid.z", look: "look.zw", cat: 1 },
  ],
  warp: `q+=spin(p,vec2(690.,400.),rot.x)*a.r;q+=spin(p,vec2(1015.,515.),rot.y)*a.g;q+=spin(p,vec2(480.,590.),rot.z)*a.b;
q+=spin(p,vec2(440.,800.),rot.w)*b.r;q.y+=2.*breath*b.g;`,
  paint: `float s=star(q,vec2(709.,272.),spark.x,twist)+star(q,vec2(652.,281.),spark.y,-twist)+star(q,vec2(1025.,467.),spark.z,twist)+star(q,vec2(482.,312.),spark.w,-twist);
float glow=spark.x*exp(-dot(q-vec2(700.,275.),q-vec2(700.,275.))/2600.)+spark.z*exp(-dot(q-vec2(1018.,466.),q-vec2(1018.,466.))/1300.);
col=mix(col,vec3(1.),clamp(s+glow*.0045,0.,1.));`,
  frame: (c, { w, key, blink, slow, pulse }) => {
    const wave = pulse(c, 6.4, 0.5, 2, 0.6);
    return {
      rot: [0.02 * w(c, 2) + 0.035 * pulse(c, 1.2, 0.6, 1.4, 0.8), 0.018 * w(c, 2, 0.3) - 0.05 * pulse(c, 3.9, 0.5, 1.3, 0.7), 0.006 * w(c, 3) - 0.045 * wave * (0.5 + 0.5 * w(c, 18)), 0.022 * w(c, 12) * (0.4 + 0.6 * wave)],
      lid: [blink(c, 0.7, 5.6, 10.4), Math.max(blink(c, 2.3, 9.3)), Math.max(blink(c, 2.3, 9.3), slow(c, 4.3))],
      look: [1.5 * pulse(c, 3.9, 0.4, 1.4, 0.5), 0, -1.5 * pulse(c, 1.4, 0.4, 1.2, 0.5), 0],
      spark: [105 * pulse(c, 1.7, 0.35, 0.2, 0.7), 55 * pulse(c, 2.35, 0.3, 0.1, 0.5) + 70 * pulse(c, 9.9, 0.3, 0.1, 0.5), 82 * pulse(c, 4.6, 0.35, 0.2, 0.7) + 55 * pulse(c, 10.5, 0.3, 0.1, 0.5), 60 * pulse(c, 7.4, 0.3, 0.2, 0.6)],
      twist: [0.25 + 0.5 * key(c, [[0, 0], [6, 1], [12, 0]])],
      breath: [w(c, 3)],
    };
  },
});
