// «О клинике»: собака листает журнал пациента, кот смотрит в микроскоп. Один кадр + карта подвижных зон, движение в WebGL.
// Без WebGL или при «меньше движения» остаётся обычная картинка.
(() => {
  const box = document.querySelector(".doctors"), img = box && box.querySelector("img");
  if (!box || (matchMedia("(prefers-reduced-motion: reduce)").matches && !box.dataset.t)) return;
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const ready = img.complete && img.naturalWidth ? Promise.resolve() : new Promise((ok) => img.addEventListener("load", ok, { once: true }));
  Promise.all([load(box.dataset.m1), load(box.dataset.m2), ready]).then(([m1, m2]) => {
    const W = 1536, H = 1024, cv = document.createElement("canvas"), dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.min(W, Math.round(box.clientWidth * dpr)); cv.height = Math.round(cv.width * H / W);
    cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl", { antialias: true });
    if (!gl) return;
    const prog = (v, f) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); });
      gl.linkProgram(p);
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    };
    const PREC = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
    const scene = prog("attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*768.+768.,512.-a.y*512.);gl_Position=vec4(a,0.,1.);}", PREC + `
varying vec2 p;uniform sampler2D img,m1,m2;uniform vec4 rot;uniform vec2 paw,ear,knob;uniform vec2 lid;
const vec2 S=vec2(1536.,1024.);
vec2 turn(vec2 q,vec2 c,float a){vec2 d=q-c;float s=sin(a),k=cos(a);return vec2(k*d.x+s*d.y,k*d.y-s*d.x)+c;}
vec3 eye(vec3 col,vec2 q,vec2 c,vec2 r,float tilt,float up,float k,vec3 line){
  vec2 d=q-c;d.y-=d.x*tilt;float in_=1.-smoothstep(.86,1.08,length(d/r));
  float edge=mix(-r.y*1.1,r.y*.8,k)+(1.-d.x*d.x/(r.x*r.x))*2.*k;
  float shut=(1.-smoothstep(edge-.8,edge+.8,d.y))*in_*step(.01,k);
  vec3 fur=texture2D(img,(q-vec2(0.,up))/S).rgb;
  col=mix(col,fur,shut);
  return mix(col,line,(1.-smoothstep(.7,2.,abs(d.y-edge)))*in_*smoothstep(.0,.3,k)*.8);}
void main(){vec2 uv=p/S;vec3 w=texture2D(m1,uv).rgb;float g=texture2D(m2,uv).r;vec2 q=p;
  q+=(turn(p,vec2(455.,392.),rot.x)-p)*w.r;
  q+=(turn(p,vec2(1105.,470.),rot.y)-p)*w.g;
  q+=(turn(p,vec2(222.,722.),rot.z)-p)*w.b;
  q-=paw*g;
  vec2 e=p-vec2(1038.,300.);q-=ear*exp(-dot(e,e)/700.);
  e=p-vec2(1024.,592.);q-=knob*exp(-dot(e,e)/900.);
  vec3 col=texture2D(img,q/S).rgb;
  col=eye(col,q,vec2(603.5,274.5),vec2(18.,14.),.22,21.,lid.x,vec3(.20,.12,.07));
  col=eye(col,q,vec2(1019.5,385.),vec2(12.,12.5),-.05,21.,lid.y,vec3(.16,.14,.13));
  gl_FragColor=vec4(col,1.);}`);
    const sheet = prog("attribute vec2 a;attribute vec3 b;varying vec2 p;varying vec3 t;void main(){p=a;t=b;gl_Position=vec4(a.x/768.-1.,1.-a.y/512.,0.,1.);}", PREC + `
varying vec2 p;varying vec3 t;uniform sampler2D m2;uniform vec2 paw;uniform float fade;
void main(){vec2 S=vec2(1536.,1024.);float g=texture2D(m2,p/S).r;float hide=texture2D(m2,(p-paw*g)/S).g;
  vec3 c=vec3(.985,.948,.880)*t.z;
  float row=(t.y-.16)/.13,k=floor(row),f=fract(row);float len=k<4.?.86:.6;
  float ln=step(0.,row)*step(k,4.)*(1.-smoothstep(.10,.24,abs(f-.5)))*smoothstep(.14,.2,t.x)*(1.-smoothstep(len-.05,len,t.x));
  c=mix(c,vec3(.70,.67,.64),ln*.42);
  c*=1.-.18*smoothstep(.985,1.,t.x)-.12*smoothstep(.98,1.,t.y);
  gl_FragColor=vec4(c,fade*(1.-hide));}`);
    if (!scene || !sheet) return;
    const tex = (n, i) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); };
    try { tex(0, img); tex(1, m1); tex(2, m2); } catch (e) { return; }
    const U = (p, n) => gl.getUniformLocation(p, n), quad = gl.createBuffer(), mesh = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const X = 28, Y = 10, data = new Float32Array((X + 1) * (Y + 1) * 5), idx = [];
    for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const n = y * (X + 1) + x; idx.push(n, n + 1, n + X + 1, n + 1, n + X + 2, n + X + 1); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.useProgram(scene); gl.uniform1i(U(scene, "img"), 0); gl.uniform1i(U(scene, "m1"), 1); gl.uniform1i(U(scene, "m2"), 2);
    gl.useProgram(sheet); gl.uniform1i(U(sheet, "m2"), 2);
    const us = {}, uh = {};
    ["rot", "paw", "ear", "knob", "lid"].forEach((n) => { us[n] = U(scene, n); });
    ["paw", "fade"].forEach((n) => { uh[n] = U(sheet, n); });
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    const T = 10, ease = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
    const key = (t, K) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return a[1] + (b[1] - a[1]) * ease(a[0], b[0], t); };
    const blink = (t, at) => { const d = t - at; return d < 0 || d > 0.34 ? 0 : d < 0.12 ? ease(0, 0.12, d) : 1 - ease(0.17, 0.34, d); };
    // лист: от корешка вправо (turn 0) до корешка влево (turn 1), в покое повторяет выпуклость страниц
    const page = (e) => {
      const up = Math.sin(Math.PI * e), N = 28;
      for (let j = 0; j <= Y; j++) {
        const v = j / Y, gx = 651 - 5 * v, gy = 599 + 65 * v, w = 142 + 14 * v, sk = 0.55;
        let x = 0, z = 0;
        for (let i = 0; i <= X; i++) {
          const s = i / X, rest = 0.62 * Math.pow(1 - s, 2) - 0.1 * s, a = rest + (Math.PI - 2 * rest) * e + up * 0.9 * (s - 0.55) * (1 - 2 * e) - up * 0.25 * s;
          const n = (j * (X + 1) + i) * 5;
          data[n] = gx + x * w; data[n + 1] = gy - z * w * sk; data[n + 2] = s; data[n + 3] = v;
          data[n + 4] = 1 - 0.2 * Math.exp(-s * 9) - up * 0.1 * (0.5 + 0.5 * Math.cos(a * 1.3)) + up * 0.02;
          x += Math.cos(a) / N; z += Math.sin(a) / N;
        }
      }
    };
    const draw = (t) => {
      const c = t % T, tau = Math.PI * 2;
      const e = ease(1.5, 3.9, c), fade = ease(1.25, 1.5, c) * (1 - ease(3.9, 4.25, c));
      const paw = [key(c, [[0, 0], [1.4, 14], [3.7, -20], [5.2, 0], [T, 0]]), key(c, [[0, 0], [0.7, -7], [1.45, 6], [2.6, -9], [3.8, 5], [4.4, -4], [5.2, 0], [T, 0]])];
      const dog = key(c, [[0, 0], [1.3, -0.026], [3.8, 0.03], [6.2, 0.012], [8.2, 0.03], [T, 0]]);
      const cat = 0.02 * Math.sin(tau * c / T * 2) + key(c, [[0, 0], [5.4, 0], [6.2, 0.022], [7.4, 0.022], [8.4, 0], [T, 0]]);
      const tail = 0.085 * Math.sin(tau * c / T * 6) * (0.45 + 0.55 * Math.sin(Math.PI * c / T) ** 2);
      const tw = Math.max(blink(c, 2.4), blink(c, 2.75), blink(c, 7.9)), kn = Math.sin(tau * c / T * 4) * ease(4.6, 5.4, c) * (1 - ease(8.8, 9.6, c));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.disable(gl.BLEND); gl.useProgram(scene);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0);
      const la = gl.getAttribLocation(scene, "a"); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
      gl.uniform4f(us.rot, dog, cat, tail, 0); gl.uniform2f(us.paw, paw[0], paw[1]); gl.uniform2f(us.ear, 5 * tw, 3 * tw); gl.uniform2f(us.knob, 1.2 * kn, 3.2 * kn);
      gl.uniform2f(us.lid, Math.max(blink(c, 0.55), blink(c, 4.5), blink(c, 7.4)), Math.max(blink(c, 3.3), blink(c, 6.9), blink(c, 7.25)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (fade <= 0) return;
      page(e);
      gl.enable(gl.BLEND); gl.useProgram(sheet); gl.uniform2f(uh.paw, paw[0], paw[1]); gl.uniform1f(uh.fade, fade);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      const pa = gl.getAttribLocation(sheet, "a"), pb = gl.getAttribLocation(sheet, "b");
      gl.enableVertexAttribArray(pa); gl.vertexAttribPointer(pa, 2, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(pb); gl.vertexAttribPointer(pb, 3, gl.FLOAT, false, 20, 8);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      if (pb !== la) gl.disableVertexAttribArray(pb);
    };
    draw(0); box.append(cv);
    if (box.dataset.t) { box.seek = draw; return; }
    let clock = 0, last = 0, run = false, seen = false;
    const tick = (now) => { if (!seen || gl.isContextLost()) { run = false; return; } clock += Math.min(0.05, (now - last) / 1000); last = now; draw(clock); requestAnimationFrame(tick); };
    const wake = () => { if (seen && !run) { run = true; last = performance.now(); requestAnimationFrame(tick); } };
    cv.addEventListener("webglcontextlost", () => cv.remove());
    if (window.IntersectionObserver) new IntersectionObserver((x) => { seen = x[0].isIntersecting; wake(); }, { threshold: 0.1 }).observe(box); else { seen = true; wake(); }
  }).catch(() => {});
})();
