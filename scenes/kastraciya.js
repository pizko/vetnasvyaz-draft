// Кастрация и стерилизация: оба ошалело смотрят в камеру, синхронно моргают, косятся друг на друга и снова замирают.
vetScene({
  T: 12,
  eyes: [
    { c: [567.5, 191.5], r: [19, 19.5], up: [0, 37], lid: "lid", look: "look.xy" },
    { c: [673, 190.5], r: [19, 19.5], up: [0, 37], lid: "lid", look: "look.xy" },
    { c: [951.7, 367], r: [17.5, 17.5], up: [0, 32], lid: "lid", look: "look.zw", cat: 1 },
    { c: [1030.7, 365.7], r: [17.5, 17.5], up: [0, 32], lid: "lid", look: "look.zw", cat: 1 },
  ],
  warp: `q+=spin(p,vec2(622.,400.),rot.x)*a.r;q+=spin(p,vec2(992.,465.),rot.y)*a.g;
q+=spin(p,vec2(440.,820.),rot.z*smoothstep(10.,190.,distance(p,vec2(440.,820.))))*a.b;q+=spin(p,vec2(1070.,820.),rot.w*smoothstep(10.,150.,distance(p,vec2(1070.,820.))))*b.r;
q.x-=shake*(a.r+a.g+b.g);q.y+=2.2*breath*b.g;
vec2 e1=q-vec2(567.5,191.5),e2=q-vec2(673.,190.5),e3=q-vec2(951.7,367.),e4=q-vec2(1030.7,365.7);
q-=wide*(e1*(1.-smoothstep(14.,46.,length(e1)))+e2*(1.-smoothstep(14.,46.,length(e2)))+e3*(1.-smoothstep(13.,36.,length(e3)))+e4*(1.-smoothstep(13.,36.,length(e4))));`,
  frame: (c, { w, blink, pulse }) => {
    const side = pulse(c, 4.4, 0.7, 1.6, 0.35), jolt = pulse(c, 7.2, 0.18, 2.4, 1.2);
    return {
      rot: [0.006 * w(c, 2) + 0.035 * side, 0.006 * w(c, 2, 0.4) - 0.045 * side, 0.03 * w(c, 2), 0.05 * w(c, 3) + 0.03 * w(c, 5)],
      lid: [blink(c, 1.6, 3.4, 3.75, 10.9)],
      look: [7.5 * side, 1.5 * side, -7 * side, -1.5 * side],
      wide: [0.05 + 0.17 * jolt],
      shake: [1.3 * w(c, 120) * jolt],
      breath: [w(c, 3) + 0.8 * jolt * w(c, 9)],
    };
  },
});
