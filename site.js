(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Меню: без JS кнопка ведёт к списку разделов в подвале
  const burger = $(".burger");
  if (burger && window.HTMLDialogElement) {
    const d = document.createElement("dialog");
    d.className = "menu";
    d.setAttribute("aria-label", "Меню");
    d.innerHTML = '<button class="menu-x" type="button" aria-label="Закрыть меню">×</button>';
    d.append($("#menu nav ul").cloneNode(true));
    const p = document.createElement("p");
    p.append($(".foot-tel").cloneNode(true));
    d.append(p);
    document.body.append(d);
    burger.setAttribute("role", "button");
    const open = (e) => { e.preventDefault(); d.showModal(); document.body.classList.add("locked"); burger.setAttribute("aria-expanded", "true"); };
    burger.addEventListener("click", open);
    burger.addEventListener("keydown", (e) => { if (e.key === " ") open(e); });
    d.addEventListener("click", (e) => { if (e.target.closest("a,.menu-x")) d.close(); });
    d.addEventListener("close", () => { document.body.classList.remove("locked"); burger.setAttribute("aria-expanded", "false"); burger.focus({ preventScroll: true }); });
  }

  // На сенсорном экране :active у плиток срабатывает сразу, без второго касания
  document.addEventListener("touchstart", () => {}, { passive: true });

  // Оживающий логотип играет, только пока он на экране
  const al = $(".alive");
  let seen = !window.IntersectionObserver;
  const wakes = [], wake = () => wakes.forEach((f) => f());
  if (al && window.IntersectionObserver) {
    al.classList.add("wait");
    new IntersectionObserver((e) => {
      seen = e[0].intersectionRatio >= (al.dataset.on ? 0.05 : 0.6);
      if (seen) { al.dataset.on = "1"; wake(); }
      al.classList.toggle("wait", !seen);
    }, { threshold: [0, 0.05, 0.6] }).observe(al);
  }

  // Хвосты: основание неподвижно, сам хвост гнётся вдоль осевой линии. Без WebGL остаётся обычная картинка.
  const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const bend = (tw, { W, H, MX, MY, key, X, Y, along, angle }) => {
    if (!tw || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const img = $("img", tw);
    const start = () => {
      const FW = 1 + 2 * MX, FH = 1 + 2 * MY, cv = document.createElement("canvas"), dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.min(W * FW, Math.round(tw.clientWidth * FW * dpr)); cv.height = Math.round(cv.width * H * FH / (W * FW));
      cv.style.cssText = `left:${-MX * 100}%;top:${-MY * 100}%;width:${FW * 100}%;height:${FH * 100}%`;
      cv.setAttribute("aria-hidden", "true");
      const gl = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false });
      if (!gl) return;
      const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p,q;varying vec2 v;void main(){v=q;gl_Position=vec4(p,0.,1.);}"));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}"));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
      gl.useProgram(pr);
      const ax = [];
      key.forEach((a, k) => { const b = key[k + 1]; if (b) for (let i = 0; i < 4; i++) ax.push([a[0] + (b[0] - a[0]) * i / 4, a[1] + (b[1] - a[1]) * i / 4]); });
      ax.push(key[key.length - 1]);
      const N = ax.length, pts = [], uv = [], idx = [];
      for (let y = 0; y <= Y; y++) for (let x = 0; x <= X; x++) {
        const px = W * x / X, py = H * y / Y;
        let a = 0, b = 0;
        ax.forEach((m, k) => { const w = Math.exp(-((px - m[0]) ** 2 + (py - m[1]) ** 2) / 900) + 1e-9; a += w * k; b += w; });
        pts.push([px, py, along ? along(px) * (N - 1) : a / b]); uv.push(x / X, y / Y);
        if (x < X && y < Y) { const n = y * (X + 1) + x; idx.push(n, n + 1, n + X + 1, n + 1, n + X + 2, n + X + 1); }
      }
      const buf = (name, data, mode) => { const l = gl.getAttribLocation(pr, name), o = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, data, mode); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); return o; };
      buf("q", new Float32Array(uv), gl.STATIC_DRAW);
      const out = new Float32Array(pts.length * 2);
      buf("p", out, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      const draw = (t) => {
        const ang = [], pos = [[ax[0][0], ax[0][1]]];
        for (let k = 0; k < N; k++) { const s = k / (N - 1); ang.push(angle(t, s)); }
        for (let k = 1; k < N; k++) { const dx = ax[k][0] - ax[k - 1][0], dy = ax[k][1] - ax[k - 1][1], a = ang[k], q = pos[k - 1]; pos.push([q[0] + dx * Math.cos(a) - dy * Math.sin(a), q[1] + dx * Math.sin(a) + dy * Math.cos(a)]); }
        const mix = (A, f, d) => { const i = Math.min(N - 2, Math.floor(f)), r = f - i; return d === undefined ? A[i] + (A[i + 1] - A[i]) * r : A[i][d] + (A[i + 1][d] - A[i][d]) * r; };
        pts.forEach(([x, y, f], n) => {
          const a = mix(ang, f), dx = x - mix(ax, f, 0), dy = y - mix(ax, f, 1);
          const nx = mix(pos, f, 0) + dx * Math.cos(a) - dy * Math.sin(a), ny = mix(pos, f, 1) + dx * Math.sin(a) + dy * Math.cos(a);
          out[n * 2] = (nx / W + MX) / FW * 2 - 1; out[n * 2 + 1] = 1 - (ny / H + MY) / FH * 2;
        });
        gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, out);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      };
      let clock = 0, last = 0, run = false;
      const tick = (now) => { if (!seen || gl.isContextLost()) { run = false; return; } clock += Math.min(0.05, (now - last) / 1000); last = now; draw(Math.max(0, clock)); requestAnimationFrame(tick); };
      const go = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); } };
      cv.addEventListener("webglcontextlost", () => { cv.remove(); img.style.visibility = ""; });
      draw(0); tw.append(cv); img.style.visibility = "hidden"; tw.seek = draw;
      wakes.push(go);
      if (seen) go();
    };
    if (img.complete && img.naturalWidth) start(); else img.addEventListener("load", start, { once: true });
  };
  // собака: дружелюбное виляние приступами по 5 секунд, между ними хвост едва покачивается
  bend($(".al-tw"), {
    W: 210, H: 330, MX: 0.3, MY: 0.3, X: 14, Y: 22,
    key: [[28, 268], [60, 262], [92, 247], [120, 217], [138, 183], [146, 147], [143, 112], [130, 78], [106, 50], [74, 36], [38, 32]],
    angle: (t, s) => { const c = t % 9.5, on = ease(t / 1.2) * (0.16 + 0.84 * ease(c / 1.1) * (1 - ease((c - 4.6) / 1.8))); return on * 0.25 * Math.pow(s, 0.85) * Math.sin(t * 6.1 - s * 1.7); },
  });
  // кот: хвост лежит, кончик лениво приподнимается и загибается, подёргивается и мягко ложится обратно
  bend($(".al-cw"), {
    W: 285, H: 70, MX: 0.05, MY: 1.3, X: 57, Y: 8,
    key: [[10, 37], [55, 37], [100, 37], [145, 37], [190, 36], [235, 36], [272, 39]],
    along: (x) => Math.max(0, Math.min(1, (x - 10) / 262)),
    angle: (t, s) => {
      const c = t % 11, k = Math.max(0, (s - 0.46) / 0.54);
      const wave = (a, b, d, e) => ease((c - a - k * 0.35) / (b - a)) * (1 - ease((c - d - k * 0.5) / (e - d)));
      const twitch = Math.exp(-(((c - 3.9) / 0.16) ** 2)) + 0.8 * Math.exp(-(((c - 4.45) / 0.16) ** 2));
      return -(0.95 * Math.pow(k, 1.25) * wave(1, 2.9, 5.2, 7.2) + 0.42 * Math.pow(k, 1.6) * wave(7.9, 8.8, 9.1, 10.2) + 0.28 * k * k * twitch);
    },
  });

  // Отзывы: крупно по одному, без JS видны все
  const rm = $(".rev-m");
  if (rm) {
    const it = $$(".rev-i", rm), nav = $(".rev-n"), [a, b] = $$("button", nav);
    let i = 0;
    const show = (k) => { i = (k + it.length) % it.length; it.forEach((x, j) => { x.hidden = j !== i; }); $("span", nav).textContent = i + 1 + " из " + it.length; };
    a.addEventListener("click", () => show(i - 1)); b.addEventListener("click", () => show(i + 1));
    rm.setAttribute("aria-live", "polite"); nav.hidden = false; show(0);
  }

  // Карта видна без нажатия. Скрипт Яндекса грузится, когда до карты остаётся около экрана, и не задерживает страницу
  const mp = $("[data-map]");
  if (mp) {
    const HERE = [55.572546, 38.233434], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = document.createElement("div");
    box.className = "map";
    const widget = () => { box.textContent = ""; const f = document.createElement("iframe"); f.src = mp.dataset.map; f.title = "Клиника на карте"; box.append(f); box.classList.add("on"); };
    const build = (ym) => {
      const map = new ym.Map(box, { center: HERE, zoom: calm ? 16 : 13, controls: [] }, { suppressMapOpenBlock: true });
      map.behaviors.disable("scrollZoom"); // колесо прокручивает страницу
      if (matchMedia("(pointer: coarse)").matches) map.behaviors.disable("drag"); // на телефоне карту двигают двумя пальцами
      map.controls.add("zoomControl", { size: "small", position: { right: 14, top: 14 } });
      const paw = '<svg class="paw" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><ellipse cx="4.6" cy="11" rx="2.1" ry="2.8" transform="rotate(-24 4.6 11)"/><ellipse cx="9" cy="5.8" rx="2.2" ry="3.1" transform="rotate(-7 9 5.8)"/><ellipse cx="15" cy="5.8" rx="2.2" ry="3.1" transform="rotate(7 15 5.8)"/><ellipse cx="19.4" cy="11" rx="2.1" ry="2.8" transform="rotate(24 19.4 11)"/><path d="M12 11.2c-3 0-6.3 3.7-6.3 6.6 0 2 1.400 3.200 3.100 3.200 1.300 0 2-.6 3.200-.6s1.900.6 3.200.6c1.700 0 3.100-1.200 3.100-3.200 0-2.900-3.300-6.600-6.300-6.600Z"/></svg>', // своя копия: на внутренних страницах лапки в тексте нет
        L = ym.templateLayoutFactory.createClass('<div class="mk"><i></i><i></i><b>' + paw + "</b><span><strong>Ветеринар на связи</strong>Красноармейская, 13Б</span></div>");
      map.geoObjects.add(new ym.Placemark(HERE, { hintContent: "Раменское, ул. Красноармейская, 13Б" }, { iconLayout: L, iconShape: { type: "Circle", coordinates: [0, 0], radius: 26 } }));
      box.classList.add("on");
      if (!calm) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(() => map.setZoom(16, { duration: 1400 }), 250); } }, { threshold: 0.4 }).observe(mp);
    };
    const load = () => {
      mp.append(box);
      let done = false;
      const fail = () => { if (!done) { done = true; widget(); } };
      const s = document.createElement("script");
      s.src = "https://api-maps.yandex.ru/2.1/?lang=ru_RU"; s.async = true;
      s.onload = () => (window.ymaps ? ymaps.ready(() => { if (!done) { done = true; try { build(ymaps); } catch (x) { widget(); } } }, fail) : fail());
      s.onerror = fail; setTimeout(fail, 9000);
      document.head.append(s);
    };
    if (window.IntersectionObserver) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: "700px 0px" }).observe(mp); else load();
  }

  // Поиск по прайсу
  const find = $("form[data-find]");
  if (find) {
    const q = $("#q"), found = $(".found"), nores = $(".nores"), groups = $$(".grp");
    const norm = (s) => s.toLowerCase().replace(/ё/g, "е").replace(/[^a-zа-я0-9]+/g, " ").trim();
    const syn = [[/^стерилиз/, "овгэ"], [/^прививк/, "вакцинац"], [/^чип$/, "чип"], [/^ультразвук/, "узи"]];
    const rows = groups.map((g) => ({ g, name: norm($("summary span", g).textContent), li: $$(".prices li", g).map((el) => ({ el, t: norm($("span", el).textContent) })) }));
    const stem = (w) => (w.length > 5 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w);
    const run = (push) => {
      const words = norm(q.value).split(" ").filter(Boolean);
      const alts = words.map((w) => [stem(w), ...syn.filter(([r]) => r.test(w)).map((x) => x[1])]);
      const has = (t, a) => a.some((x) => (" " + t).includes(" " + x));
      let n = 0;
      rows.forEach(({ g, name, li }) => {
        let k = 0;
        li.forEach(({ el, t }) => { const ok = !words.length || alts.every((a) => has(t, a) || (has(name, a) && words.length > 1) ); el.hidden = !ok; if (ok) k++; });
        if (words.length && !k && alts.every((a) => has(name, a))) { li.forEach(({ el }) => { el.hidden = false; }); k = li.length; }
        g.hidden = !k; g.open = !!words.length && !!k; n += k;
      });
      found.textContent = words.length && n ? "Найдено: " + n : "";
      nores.hidden = !words.length || !!n;
      if (push) history.replaceState(null, "", q.value.trim() ? "?q=" + encodeURIComponent(q.value.trim()) : location.pathname);
    };
    q.addEventListener("input", () => run(true));
    find.addEventListener("submit", (e) => { e.preventDefault(); run(true); });
    $$("[data-q]").forEach((b) => b.addEventListener("click", () => { q.value = b.dataset.q; run(true); }));
    q.value = new URLSearchParams(location.search).get("q") || "";
    if (q.value) {  // пришли с готовым запросом: сразу к результатам, а не к шапке
      run(false);
      if (!location.hash) requestAnimationFrame(() => find.scrollIntoView({ block: "start", behavior: "instant" }));
    }
  }

  // Просьба о звонке. Контракт действующего сайта: POST /send.php, JSON {name, phone, message, website}
  $$("form[data-form]").forEach((f) => {
    const say = $(".say", f), btn = $("[type=submit]", f), test = f.hasAttribute("data-test");
    const err = (el, m) => { $("#" + el.getAttribute("aria-describedby")).textContent = m; m ? el.setAttribute("aria-invalid", "true") : el.removeAttribute("aria-invalid"); return !m; };
    const check = () => [
      err(f.elements.name, f.elements.name.value.trim() ? "" : "Напишите имя"),
      err(f.elements.phone, f.elements.phone.value.replace(/\D/g, "").length >= 10 ? "" : "Проверьте номер: нужно не меньше 10 цифр"),
      err(f.elements.consent, f.elements.consent.checked ? "" : "Без согласия мы не можем принять номер"),
    ].every(Boolean);
    f.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid")) check(); });
    f.addEventListener("focusin", (e) => { if (e.target.matches("input:not([type=checkbox]),textarea")) document.body.classList.add("typing"); });
    f.addEventListener("focusout", () => document.body.classList.remove("typing"));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (btn.disabled || f.elements.website.value) return;
      say.textContent = "";
      if (!check()) { $("[aria-invalid]", f).focus(); return; }
      const label = btn.textContent;
      btn.disabled = true; btn.textContent = "Отправляем…";
      let ok = false;
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
      try {
        if (test) { await new Promise((r) => setTimeout(r, 500)); ok = !/ошибка/i.test(f.elements.message.value); }
        else {
          const r = await fetch("/send.php", { method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: f.elements.name.value.trim(), phone: f.elements.phone.value.trim(), message: f.elements.message.value.trim(), website: "" }) });
          if (r.ok) {
            const a = /json/i.test(r.headers.get("content-type") || "") ? await r.json() : await r.text();
            ok = typeof a === "string" ? /^(ok|success|1)$/i.test(a.trim()) : a.ok === true || a.success === true;
          }
        }
      } catch (x) { ok = false; }
      clearTimeout(timer);
      btn.disabled = false; btn.textContent = label;
      if (ok) { f.reset(); say.textContent = test ? "Тест пройден: форма работает, но заявка никуда не отправлена." : "Запрос получен. Администратор перезвонит, чтобы согласовать время."; }
      else say.textContent = "Не удалось отправить, данные остались в форме. Попробуйте ещё раз или позвоните: +7 (495) 144-48-03";
    });
  });
})();
