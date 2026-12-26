// Орнитология: оба расправляют крылья, взлетают и улетают за край логотипа; кружатся перья, потом оба приземляются обратно.
(() => {
  const T = 16, DOG = { x: 487, y: 878, up: 2.3, down: 11.1, side: -30, tilt: -0.05, hz: 2.3 }, CAT = { x: 1042, y: 874, up: 3.0, down: 11.9, side: 20, tilt: 0.05, hz: 2.7 };
  // положение: высота (доля пути), мах крыльев −1…1, приседание
  const state = (c, A, { ease, pulse, w }) => {
    const t = c - A.up, d = c - A.down, air = t > 0 && c < A.down + 1.9, up = t > 0 && c < 8 ? Math.min(1, t / 2.3) : 0;
    const h = c < 8 ? up * up * (0.55 + 0.45 * up) : c < A.down ? 1 : (1 - ease(0, 1.9, d)) ** 1.15;
    const crouch = pulse(c, A.up - 0.75, 0.4, 0.12, 0.2) + 0.8 * pulse(c, A.down + 1.82, 0.12, 0.05, 0.4);
    const warm = pulse(c, A.up - 1.7, 0.3, 0.5, 0.2), power = Math.max(ease(A.up - 0.12, A.up + 0.1, c) * (1 - ease(A.down + 1.75, A.down + 2.3, c)), 0.45 * warm);
    const ph = (c - A.up) * A.hz * 6.2832, flap = power * Math.sin(ph) + (1 - power) * 0.10 * w(c, 4, A.x / 2000);
    return { h, crouch, flap, power, air, bob: air ? -Math.cos(ph) * power * Math.min(1, h * 8) : 0, sway: air ? Math.sin((c - A.up) * 2.1) : 0 };
  };
  vetScene({
    T,
    glsl: `vec3 shade(vec3 col,vec2 p,vec3 s){vec2 d=(p-s.xy)/vec2(100.+90.*(1.-s.z),13.+6.*(1.-s.z));return mix(col,col*.45,.62*s.z*exp(-dot(d,d)*1.4)*step(col.r,.25));}
vec3 plume(vec3 col,vec2 p,vec4 f,vec3 ink){if(f.w<.01)return col;vec2 d=turn(p-f.xy,vec2(0.),f.z);d.y+=d.x*d.x*.006;float u=d.x/34.;if(abs(u)>1.05)return col;
  float w=11.*sqrt(max(0.,1.-u*u))*(.72-.28*u),o=abs(d.y)-w;vec3 c=mix(ink,vec3(1.),.25+.25*sin(d.x*.9+abs(d.y)*1.3)*.5+.2*(d.y<0.?1.:0.));c=mix(c,ink*.62,1.-smoothstep(.5,1.5,abs(d.y)));c=mix(c,ink*.7,smoothstep(-2.2,-.2,o)*.7);
  return mix(col,c,(1.-smoothstep(-.8,.8,o))*f.w);}`,
    warp: ``,
    paint: `col=a;col=shade(col,p,sd);col=shade(col,p,sc);
const vec3 G=vec3(.93,.77,.50),R=vec3(.66,.67,.71);col=plume(col,p,f1,G);col=plume(col,p,f2,R);col=plume(col,p,f3,G);col=plume(col,p,f4,R);col=plume(col,p,f5,G);`,
    frame: (c, k) => {
      const { ease } = k, a = state(c, DOG, k), b = state(c, CAT, k);
      const fall = (t0, x, v, s) => { const t = c - t0; return [x + 46 * Math.sin(t * 1.7 + s) + 10 * t, 250 + v * t, 0.75 * Math.cos(t * 1.7 + s) + s, t > 0 ? ease(0, 0.35, t) * (1 - ease(600 / v - 0.7, 600 / v, t)) : 0]; };
      return { sd: [DOG.x, DOG.y - 2, 1 - Math.min(1, a.h * 2.6)], sc: [CAT.x - 4, CAT.y - 3, 1 - Math.min(1, b.h * 2.6)], f1: fall(3.5, 430, 92, 0.3), f2: fall(4.2, 1080, 84, 2.1), f3: fall(4.6, 640, 104, 4), f4: fall(5.3, 900, 98, 1.2), f5: fall(12.3, 560, 150, 5.2) };
    },
    over: (box) => {
      const pc = (v, n) => (v / n * 100).toFixed(3) + "%";
      const im = (m, x, y, w, px, py) => `<img alt="" src="${box.dataset[m]}" style="left:${pc(x, 1536)};top:${pc(y, 1024)};width:${pc(w, 1536)};transform-origin:${px}px ${py}px" data-o="${px},${py},${w}">`;
      // веко: кусочек лба, который опускается на глаз
      const lid = (m, x, y, w, h, X, Y, rx, ry, up) => `<i data-b="${w},${h},${X - rx - x},${Y - ry - up - y}" style="left:${pc(X - rx, 1536)};top:${pc(Y - ry, 1024)};width:${pc(rx * 2, 1536)};height:${pc(ry * 2, 1024)};background-image:url(${box.dataset[m]})"></i>`;
      box.insertAdjacentHTML("beforeend", `<span class="fly" aria-hidden="true"><div>${im("m6", 785, 320, 255, 208, 176)}${im("m7", 1040, 320, 280, 56, 176)}${im("m5", 880, 330, 320, 0, 0)}${lid("m5", 880, 330, 320, 565, 1019.5, 419.5, 11.5, 10.5, 21)}${lid("m5", 880, 330, 320, 565, 1066, 419.5, 11.5, 10.5, 21)}</div><div>${im("m3", 195, 300, 290, 222, 180)}${im("m4", 480, 270, 305, 66, 208)}${im("m2", 300, 290, 370, 0, 0)}${lid("m2", 300, 290, 370, 610, 458.6, 356, 9.8, 9.6, 21)}${lid("m2", 300, 290, 370, 610, 513, 356, 9.8, 9.6, 21)}</div></span>`);
      const sets = [...box.lastElementChild.children].map((g) => ({ g, m: g.querySelectorAll("img"), i: g.querySelectorAll("i") }));
      let W = 0;
      const fit = () => { W = box.clientWidth; const k = W / 1536; sets.forEach((s) => { s.m.forEach((x) => { const [a, b] = x.dataset.o.split(","); x.style.transformOrigin = `${a * k}px ${b * k}px`; }); s.i.forEach((x) => { const [w, h, l, t] = x.dataset.b.split(",").map((v) => v * k); x.style.backgroundSize = `${w}px ${h}px`; x.style.backgroundPosition = `${-l}px ${-t}px`; }); }); };
      return (c, k) => {
        if (box.clientWidth !== W) fit();
        const z = W / 1536, small = W < 500;
        [[sets[1], DOG, [0.8, 5.0, 13.6, 14.9]], [sets[0], CAT, [1.4, 5.0, 14.2, 15.3]]].forEach(([s, A, bl]) => {
          const p = state(c, A, k), far = 1160, dy = -far * p.h + 16 * p.bob + 9 * p.crouch, dx = A.side * p.h + 14 * p.sway * Math.min(1, p.h * 5), sc = 1 - 0.12 * p.h, sq = 1 - 0.035 * p.crouch + 0.004 * k.w(c, 4);
          s.g.style.transformOrigin = `${A.x * z}px ${A.y * z}px`;
          s.g.style.transform = `translate3d(${(dx * z).toFixed(2)}px,${(dy * z).toFixed(2)}px,0) rotate(${(A.tilt * Math.min(1, p.h * 4) + 0.035 * p.sway * Math.min(1, p.h * 5)).toFixed(4)}rad) scale(${(sc * (2 - sq)).toFixed(4)},${(sc * sq).toFixed(4)})`;
          // над текстом (телефон) тают раньше
          s.g.style.opacity = (1 - k.ease(small ? 0.5 : 0.66, small ? 0.74 : 0.94, p.h)).toFixed(3);
          s.g.style.visibility = p.h > 0.97 ? "hidden" : "visible";
          const a = p.flap * (p.flap > 0 ? 0.34 : 0.52), f = 1 - 0.16 * Math.abs(p.flap) * p.power;  // мах: поворот в плече и лёгкое сжатие размаха
          s.m[0].style.transform = `rotate(${a.toFixed(4)}rad) scaleX(${f.toFixed(4)})`; s.m[1].style.transform = `rotate(${(-a).toFixed(4)}rad) scaleX(${f.toFixed(4)})`;
          const l = k.blink(c, ...bl); s.i.forEach((x) => { x.style.transform = `scaleY(${l.toFixed(3)})`; });
        });
      };
    },
  });
})();
