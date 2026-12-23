// Лечебные процедуры: кошка строчка за строчкой читает назначение и поглядывает на собаку; та сразу притворяется спящей и подглядывает одним глазом.
vetScene({
  T: 12,
  eyes: [
    { c: [429.3, 425.2], r: [13.5, 11], tilt: -0.1, up: [0, 21], lid: "lid.x", look: "look.xy" },
    { c: [493, 402], r: [7, 11], tilt: 0.1, up: [0, 21], lid: "lid.y", look: "look.xy*vec2(.5,1.)" },
    { c: [1117.7, 330], r: [12.5, 9.5], tilt: -0.15, up: [0, 18], lid: "lid.z", look: "look.zw", cat: 1 },
    { c: [1065.7, 337.3], r: [9.5, 8.5], tilt: 0.2, up: [0, 17], lid: "lid.z", look: "look.zw*vec2(.7,1.)", cat: 1 },
  ],
  warp: `q+=spin(p,vec2(400.,545.),rot.x)*a.r;q+=spin(p,vec2(1145.,410.),rot.y)*a.g;q+=spin(p,vec2(1160.,552.),rot.z)*a.b;
q+=spin(p,vec2(1272.,655.),rot.w*smoothstep(8.,150.,distance(p,vec2(1272.,655.))))*b.r;
q.y+=breath*b.g;q+=spin(p,vec2(555.,575.),tap)*b.b;`,
  paint: `for(int i=0;i<4;i++){float k=float(i),x=(q.x-(994.3+7.47*k))/70.,y=q.y-(448.-x+12.9*k);
float ink=(1.-smoothstep(2.4,3.8,abs(y)))*step(0.,x)*(1.-smoothstep(-.03,.03,x-(line.x-k)))*step(x,1.02);
col=mix(col,vec3(.05,.45,.88),ink*line.y*.85);}`,
  frame: (c, { w, key, blink, slow, pulse, ease }) => {
    // чтение: 4 строки по 1,35 с, глаз бежит слева направо и быстро возвращается
    const r = Math.max(0, Math.min(3.999, (c - 0.5) / 1.35)), n = Math.floor(r), f = r - n, sweep = f < 0.84 ? f / 0.84 : 1 - (f - 0.84) / 0.16;
    const reading = ease(0.1, 0.5, c) * (1 - ease(5.9, 6.2, c)), up = pulse(c, 6.3, 0.45, 2.6, 0.6), sham = pulse(c, 6.65, 0.2, 3.1, 0.35), peek = pulse(c, 8.2, 0.25, 0.55, 0.2);
    return {
      rot: [0.01 * w(c, 2) + 0.05 * sham, 0.008 * w(c, 2, 0.3) + reading * 0.018 * (sweep - 0.5) - 0.05 * up, 0.008 * w(c, 2) - 0.012 * up, 0.09 * w(c, 3) + 0.04 * w(c, 7)],
      breath: [2.6 * w(c, 4) + 1.6 * sham * w(c, 4)],
      tap: [0.045 * Math.max(0, w(c, 36)) * (1 - sham) * pulse(c, 2.2, 0.3, 1.6, 0.3)],
      lid: [Math.max(blink(c, 1.4, 4.2, 11.2), sham * (1 - 0.72 * peek)), Math.max(blink(c, 1.4, 4.2, 11.2), sham), Math.max(blink(c, 1.75, 5.85, 10.6), slow(c, 7.4))],
      look: [1.8 * (1 - sham) + 0.7 * w(c, 3) * (1 - sham) + 2.4 * peek, 0.3 * w(c, 2), reading * (4.4 * sweep - 2.6) - 3.4 * up, reading * (0.5 + 0.55 * n) - 0.4 * up],
      line: [Math.min(4, Math.max(0, n + Math.min(1, f / 0.84))), ease(0.45, 0.6, c) * (1 - ease(10.6, 11.6, c))],
    };
  },
});
