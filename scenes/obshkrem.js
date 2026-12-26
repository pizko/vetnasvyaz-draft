// Общая кремация: собака и кошка смотрят в вечернее небо. Звёзды слетаются в отпечатки лап, следы идут по небу и уходят за горизонт.
(() => {
  const T = 24, N = 8, LIFE = 18, W = 1536, H = 1024;
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // отпечаток: подушечка и четыре пальца из звёзд, пальцы смотрят вверх
const PAW = [[0, 0.02], [-0.3, 0.2], [0.3, 0.2], [-0.5, 0.52], [0.5, 0.52], [-0.22, 0.72], [0.22, 0.72], [0, 0.4], [-0.74, -0.2], [-0.72, 0.14], [0.74, -0.2], [0.72, 0.14], [-0.28, -0.32], [-0.26, -0.7], [0.28, -0.32], [0.26, -0.7]];
  const PAD = [[0, 0.36, 0.5, 0.4], [-0.32, 0.52, 0.27, 0.25], [0.32, 0.52, 0.27, 0.25], [-0.74, -0.03, 0.19, 0.28], [0.74, -0.03, 0.19, 0.28], [-0.28, -0.51, 0.2, 0.3], [0.28, -0.51, 0.2, 0.3]];
  const SKY = Array.from({ length: 130 }, () => [110 + rnd() * 1300, 40 + 640 * rnd() ** 1.35, 0.7 + 1.5 * rnd() ** 3, 2 + Math.floor(rnd() * 6), rnd()]);
  const FROM = Array.from({ length: N }, () => PAW.map(() => [(rnd() - 0.5) * 620, (rnd() - 0.5) * 420, rnd()]));
  // путь по небу: слева сверху, над головами, вниз к горизонту справа
  const Q = [[390, 370], [560, 90], [1040, 120], [1215, 735]], bez = (u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * Q[0][k] + 3 * v * v * u * Q[1][k] + 3 * v * u * u * Q[2][k] + u * u * u * Q[3][k]); };
  vetScene({
    T,
    warp: `q+=spin(p,vec2(688.,520.),rot.x)*a.r;q+=spin(p,vec2(832.,545.),rot.y)*a.g;q.y+=breath.x*b.r+breath.y*b.g;
vec2 tc=p.x<700.?vec2(575.,785.):vec2(905.,800.);q+=spin(p,tc,p.x<700.?rot.z:rot.w)*a.b*smoothstep(4.,110.,distance(p,tc));`,
    // тёплый свет у горизонта, когда туда уходят следы
    paint: `vec2 h=(p-vec2(1200.,712.))/vec2(210.,70.);col+=vec3(.30,.20,.08)*glow*exp(-dot(h,h))*texture2D(m3,p/S).r*.9;`,
    glsl: ``,
    frame: (c, { w, pulse }) => {
      const lean = pulse(c, 9, 2, 5, 2.2), g = Math.max(...Array.from({ length: N }, (_, i) => pulse((c - i * T / N + 2 * T) % T, LIFE - 2.4, 1.3, 0.3, 1.8)));
      return { rot: [0.012 * w(c, 2) + 0.045 * lean, 0.012 * w(c, 2, 0.3) - 0.05 * lean + 0.02 * pulse(c, 18, 1, 1, 1), 0.05 * w(c, 5) + 0.02 * w(c, 9), 0.05 * w(c, 4, 0.2) + 0.025 * w(c, 7)], breath: [2.4 * w(c, 6), 2 * w(c, 7, 0.4)], glow: [g] };
    },
    over: (box) => {
      const cv = document.createElement("canvas"), x = cv.getContext("2d"), mask = new Image(), dot = (rgb) => { const d = document.createElement("canvas"); d.width = d.height = 64; const g = d.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(255,255,255,1)`); r.addColorStop(0.13, `rgba(${rgb},.95)`); r.addColorStop(0.3, `rgba(${rgb},.28)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return d; };
      const cold = dot("214,226,255"), gold = dot("255,226,140"); let ok = false;
      cv.className = "fly"; cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "width:100%;height:100%"; mask.onload = () => { ok = true; }; mask.src = box.dataset.m3; box.append(cv);
      const put = (d, X, Y, r, a) => { if (a > 0.01) { x.globalAlpha = Math.min(1, a); x.drawImage(d, X - r, Y - r, r * 2, r * 2); } };
      return (c, { w, ease, pulse }) => {
        const cw = Math.min(W, Math.round(box.clientWidth * Math.min(devicePixelRatio || 1, 2))); if (cv.width !== cw) { cv.width = cw; cv.height = Math.round(cw * H / W); }
        if (!ok) return;
        const k = cw / W, big = box.clientWidth < 500 ? 1.45 : 1;  // на телефоне звёзды чуть крупнее
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, cv.width, cv.height); x.setTransform(k, 0, 0, k, 0, 0);
        for (const [X, Y, r, n, f] of SKY) put(cold, X, Y, r * 4.2 * big, (0.42 + 0.34 * w(c, n * 2, f)) * (1 - ease(430, 690, Y)));
        for (let i = 0; i < N; i++) {
          const t = (c - i * T / N + 2 * T) % T; if (t > LIFE) continue;
          const u = 0.10 + 0.90 * ((t / LIFE) * 0.86 + 0.14 * (t / LIFE) ** 2), P = bez(u), D = bez(u + 0.01), dx = D[0] - P[0], dy = D[1] - P[1], l = Math.hypot(dx, dy) || 1, side = i % 2 ? 1 : -1, z = 80 - 56 * u ** 1.5, ca = -dy / l, sa = dx / l;
          const ox = P[0] - dy / l * side * z * 0.62, oy = P[1] + dx / l * side * z * 0.62, a = 1 - ease(LIFE - 1.2, LIFE - 0.1, t);
          const gl = ease(2.4, 3.8, t) * a; put(gold, ox, oy, z * 2.3, 0.16 * gl);
          if (gl > 0.01) { x.globalAlpha = gl * (0.34 + 0.05 * w(c, 7, i / N)); x.fillStyle = "#ffdf8a"; x.beginPath(); const an = Math.atan2(sa, ca); PAD.forEach(([ex, ey, rx, ry]) => { const X = ox + (ex * ca - ey * sa) * z, Y = oy + (ex * sa + ey * ca) * z; x.moveTo(X + rx * z * ca, Y + rx * z * sa); x.ellipse(X, Y, rx * z, ry * z, an, 0, 6.2832); }); x.fill(); }
          PAW.forEach(([px, py], j) => {
            const [fx, fy, d] = FROM[i][j], g = ease(0.3 + d * 1.1, 2.6 + d * 0.9, t), sw = (1 - g) * 1.4;  // звезда летит на своё место по дуге
            const X = ox + (px * ca - py * sa) * z, Y = oy + (px * sa + py * ca) * z, bx = fx * (1 - g), by = fy * (1 - g), cs = Math.cos(sw), sn = Math.sin(sw), pad = j < 8 ? 1.12 : 1;
            const tw = 0.88 + 0.12 * w(c, 9 + j % 5, d), flash = pulse(t, 3.3, 0.35, 0.1, 0.8);
            put(g > 0.6 ? gold : cold, X + bx * cs - by * sn, Y + bx * sn + by * cs, z * (0.17 + 0.10 * flash) * pad * big ** 0.5 * (0.55 + 0.45 * g), a * tw * ease(0, 0.8, t));
          });
        }
        // одна падающая звезда за цикл
        const m = (c - 20.2) / 1.1; if (m > 0 && m < 1) for (let j = 0; j < 22; j++) { const q = m - j * 0.012; if (q > 0) put(cold, 300 + 330 * q, 150 + 190 * q, (9 - j * 0.33) * big, (1 - j / 22) * Math.sin(Math.PI * m)); }
        x.globalAlpha = 1; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "destination-in"; x.drawImage(mask, 0, 0, cv.width, cv.height);
      };
    },
  });
})();
