// Хирургические манипуляции: у кошки четыре передние лапы, в каждой свой инструмент. По очереди показывает каждый, потом все разом мелькают; собака следит глазами и сглатывает.
vetScene({
  T: 14,
  eyes: [
    { c: [337.7, 400.7], r: [13, 10.5], tilt: 0.05, up: [0, 20], lid: "lid.x", look: "look.xy" },
    { c: [383.6, 388.2], r: [4, 7.6], tilt: 0, up: [-4, 18], lid: "lid.x", look: "look.xy*vec2(.3,.8)" },
    { c: [1059.4, 328], r: [13.3, 10.8], tilt: 0.15, up: [0, 20], lid: "lid.y", look: "look.zw", cat: 1 },
    { c: [1115, 326.4], r: [13.3, 10.8], tilt: -0.15, up: [0, 20], lid: "lid.y", look: "look.zw", cat: 1 },
  ],
  glsl: `vec2 cut(vec2 q){return (q-vec2(690.,50.))/vec2(820.,660.);}
// лапа: поворот в плече s на a и доворот кисти в запястье w на b; возвращает точку исходного рисунка
vec2 limb(vec2 p,vec2 s,vec2 w,float a,float b){vec2 q=turn(p,s,a),v=normalize(w-s);return turn(q,w,b*smoothstep(-26.,14.,dot(q-w,v)));}
vec3 lay(vec3 col,vec2 q,vec2 lo,vec2 hi,vec3 ch){vec2 t=cut(q);if(q.x<lo.x||q.x>hi.x||q.y<lo.y||q.y>hi.y||t.x<0.||t.x>1.||t.y<0.||t.y>1.)return col;
  return mix(col,texture2D(img,q/S).rgb,dot(texture2D(m3,t).rgb,ch));}`,
  warp: `q+=spin(p,vec2(320.,520.),rot.x)*a.r;q+=spin(p,vec2(1087.,425.),rot.y)*a.g;q.y+=breath*b.g;
q+=spin(p,vec2(1185.,748.),rot.z*smoothstep(8.,110.,distance(p,vec2(1185.,748.))))*b.r;`,
  paint: `vec2 t=cut(p);if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){
vec3 body=col;vec2 hd=(p-vec2(1087.,315.))/vec2(118.,100.);
vec3 k=texture2D(m4,t).rgb;k=mix(k,body,1.-smoothstep(.80,1.,length(hd)));
vec2 u1=limb(p,vec2(1030.,440.),vec2(888.,345.),arm.x,wrist.x),u2=limb(p,vec2(1022.,505.),vec2(862.,495.),arm.y,wrist.y),u3=limb(p,vec2(1146.,440.),vec2(1282.,345.),arm.z,wrist.z),u4=limb(p,vec2(1152.,505.),vec2(1300.,495.),arm.w,wrist.w);
k=lay(k,u2,vec2(690.,380.),vec2(1061.,620.),vec3(0.,0.,1.));k=lay(k,u4,vec2(1114.,366.),vec2(1510.,640.),vec3(0.,1.,0.));
k=lay(k,u1,vec2(690.,150.),vec2(1061.,490.),vec3(0.,1.,0.));k=lay(k,u3,vec2(1114.,150.),vec2(1510.,490.),vec3(0.,0.,1.));
k=mix(k,body,texture2D(m3,cut(q)).r);
float yb=p.x<900.?642.:p.x>1195.?600.:690.;col=mix(k,body,smoothstep(yb,yb+14.,p.y));}
col=mix(col,vec3(1.),star(p,g1.xy,g1.z,.35));col=mix(col,vec3(1.),star(p,g2.xy,g2.z,.35));`,
  frame: (c, { w, blink, slow, pulse, ease }) => {
    // показ: скальпель, корнцанг, зажим, пинцет; потом «карусель» 8,2–11
    const S = [[1030, 440], [1022, 505], [1146, 440], [1152, 505]], Wr = [[888, 345], [862, 495], [1282, 345], [1300, 495]], tip = [[807, 208], [720, 438], [1376, 180], [1457, 413]];
    const order = [0, 2, 3, 1], at = [0.7, 2.5, 4.3, 6.1], show = [0, 0, 0, 0]; order.forEach((k, i) => { show[k] = pulse(c, at[i], 0.4, 0.75, 0.45); });
    const spin = ease(8.1, 8.7, c) * (1 - ease(10.7, 11.5, c)), sgn = [1, -1, -1, 1];
    // положительный угол — по часовой; вверх для левых лап = плюс, для правых = минус
    const arm = [0, 1, 2, 3].map((k) => { const up = k === 0 || k === 1 ? 1 : -1; return up * (0.045 * w(c, 3, k * 0.25) * (1 - spin) + 0.13 * show[k] + spin * 0.15 * w(c, 21, k * 0.25)); });
    const wrist = [0, 1, 2, 3].map((k) => sgn[k] * (0.05 * w(c, 4, k * 0.31) * (1 - spin) + 0.20 * show[k] * w(c, 28) + spin * 0.24 * w(c, 35, k * 0.25)));
    const rot = (p, o, a) => { const x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * Math.cos(a) - y * Math.sin(a), o[1] + x * Math.sin(a) + y * Math.cos(a)]; };
    const tips = tip.map((p, k) => rot(rot(p, Wr[k], wrist[k]), S[k], arm[k]));
    let i = 0; while (i < 3 && c > at[i + 1]) i++;
    const cur = tips[order[i]], fl = pulse(c, at[i] + 0.45, 0.16, 0.05, 0.4), fin = pulse(c, 11.3, 0.18, 0.08, 0.45);
    const L = [-3.4, -4, 4, 3.4], U = [-2, 1.2, -2, 1.2], sum = (V) => show.reduce((s, v, k) => s + v * V[k], 0);
    const gulp = pulse(c, 11.7, 0.18, 0.1, 0.3), back = 0.05 * spin;
    return {
      rot: [0.01 * w(c, 2) - back - 0.014 * sum([0, -1, 1, 1]) + 0.05 * gulp, 0.012 * w(c, 2, 0.3) + 0.012 * sum(L), 0.10 * w(c, 4) + 0.05 * w(c, 7)],
      breath: [2.6 * w(c, 4)],
      arm, wrist,
      lid: [Math.max(blink(c, 2.2, 5.6, 11.75, 12.2)), Math.max(blink(c, 1.9, 7.6, 12.9), slow(c, 11.2))],
      look: [spin * 2.6 * w(c, 14) + 0.8 + sum([0, 0, 1.6, 1.6]), -0.6 + sum([-2, 0.8, -2, 0.8]) + spin * 1.4 * w(c, 21), sum(L), sum(U)],
      g1: [cur[0], cur[1], 46 * fl],
      g2: [tips[0][0], tips[0][1], 40 * fin],
    };
  },
});
