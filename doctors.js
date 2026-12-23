// «О клинике»: собака листает журнал пациента, кот смотрит в микроскоп. Один кадр + карта подвижных зон, движение в WebGL.
// Без WebGL или при «меньше движения» остаётся обычная картинка.
(() => {
  const box = document.querySelector(".doctors"), img = box && box.querySelector("img");
  if (!box || (matchMedia("(prefers-reduced-motion: reduce)").matches && !box.dataset.t)) return;
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const ready = img.complete && img.naturalWidth ? Promise.resolve() : new Promise((ok) => img.addEventListener("load", ok, { once: true }));
  Promise.all([load(box.dataset.m1), load(box.dataset.arm), ready]).then(([m1, armImg]) => {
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
varying vec2 p;uniform sampler2D img,m1;uniform vec4 rot;uniform vec2 ear,knob;uniform vec2 lid;
const vec2 S=vec2(1536.,1024.);
vec2 turn(vec2 q,vec2 c,float a){vec2 d=q-c;float s=sin(a),k=cos(a);return vec2(k*d.x+s*d.y,k*d.y-s*d.x)+c;}
vec3 eye(vec3 col,vec2 q,vec2 c,vec2 r,float tilt,float up,float k,vec3 line){
  vec2 d=q-c;d.y-=d.x*tilt;float in_=1.-smoothstep(.86,1.08,length(d/r));
  float edge=mix(-r.y*1.1,r.y*.8,k)+(1.-d.x*d.x/(r.x*r.x))*2.*k;
  float shut=(1.-smoothstep(edge-.8,edge+.8,d.y))*in_*step(.01,k);
  vec3 fur=texture2D(img,(q-vec2(0.,up))/S).rgb;
  col=mix(col,fur,shut);
  return mix(col,line,(1.-smoothstep(.7,2.,abs(d.y-edge)))*in_*smoothstep(.0,.3,k)*.8);}
void main(){vec2 uv=p/S;vec3 w=texture2D(m1,uv).rgb;vec2 q=p;
  q+=(turn(p,vec2(455.,392.),rot.x)-p)*w.r;
  q+=(turn(p,vec2(1105.,470.),rot.y)-p)*w.g;
  q+=(turn(p,vec2(222.,722.),rot.z)-p)*w.b;
  vec2 e=p-vec2(1038.,300.);q-=ear*exp(-dot(e,e)/700.);
  e=p-vec2(1024.,592.);q-=knob*exp(-dot(e,e)/900.);
  vec3 col=texture2D(img,q/S).rgb;
  col=eye(col,q,vec2(603.5,274.5),vec2(18.,14.),.22,21.,lid.x,vec3(.20,.12,.07));
  col=eye(col,q,vec2(1019.5,385.),vec2(12.,12.5),-.05,21.,lid.y,vec3(.16,.14,.13));
  gl_FragColor=vec4(col,1.);}`);
    // лист: лицевая сторона берётся с ближней страницы, обратная с дальней, поэтому в начале и в конце он сливается с книгой
    const POS = "gl_Position=vec4(a.x/768.-1.,1.-a.y/512.,0.,1.);}";
    const sheet = prog("attribute vec2 a;attribute vec3 b;varying vec3 t;void main(){t=b;" + POS, PREC + `
varying vec3 t;uniform sampler2D img;uniform float up;
void main(){vec2 S=vec2(1536.,1024.);bool top=!gl_FrontFacing;
  vec2 q=top?vec2(mix(517.,496.,t.y)+mix(270.,306.,t.y)*t.x,mix(632.5,674.,t.y)):vec2(mix(517.,539.,t.y)+mix(270.,229.,t.y)*t.x,mix(629.,593.5,t.y));
  vec3 c=texture2D(img,q/S).rgb;
  c*=1.-up*(top?.05:.10*t.z);
  c*=1.-up*.22*smoothstep(.975,1.,t.y)-up*.14*max(smoothstep(.992,1.,t.x),smoothstep(.008,0.,t.x));
  gl_FragColor=vec4(c,1.);}`);
    const limb = prog("attribute vec2 a;attribute vec3 b;uniform vec2 off;varying vec3 t;void main(){t=b;vec2 q=a+off;gl_Position=vec4(q.x/768.-1.,1.-q.y/512.,0.,1.);}", PREC + `
varying vec3 t;uniform sampler2D arm;uniform float shade;
void main(){vec4 c=texture2D(arm,t.xy);gl_FragColor=shade>0.?vec4(.16,.12,.10,c.a*shade*t.z):c;}`);
    if (!scene || !sheet || !limb) return;
    const tex = (n, i) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); };
    try { tex(0, img); tex(1, m1); tex(2, armImg); } catch (e) { return; }
    const U = (p, n) => gl.getUniformLocation(p, n), quad = gl.createBuffer(), mesh = gl.createBuffer(), ib = gl.createBuffer(), amesh = gl.createBuffer(), aib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const grid = (X, Y) => { const o = []; for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const n = y * (X + 1) + x; o.push(n, n + 1, n + X + 1, n + 1, n + X + 2, n + X + 1); } return new Uint16Array(o); };
    const X = 24, Y = 16, data = new Float32Array((X + 1) * (Y + 1) * 5), idx = grid(X, Y), AX = 21, AY = 26, adata = new Float32Array((AX + 1) * (AY + 1) * 5), aidx = grid(AX, AY);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, aib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, aidx, gl.STATIC_DRAW);
    gl.useProgram(scene); gl.uniform1i(U(scene, "img"), 0); gl.uniform1i(U(scene, "m1"), 1);
    gl.useProgram(sheet); gl.uniform1i(U(sheet, "img"), 0);
    gl.useProgram(limb); gl.uniform1i(U(limb, "arm"), 2);
    const us = {}, upAt = U(sheet, "up"), offAt = U(limb, "off"), shadeAt = U(limb, "shade");
    ["rot", "ear", "knob", "lid"].forEach((n) => { us[n] = U(scene, n); });
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    const T = 10, ease = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
    const key = (t, K) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return a[1] + (b[1] - a[1]) * ease(a[0], b[0], t); };
    const blink = (t, at) => { const d = t - at; return d < 0 || d > 0.34 ? 0 : d < 0.12 ? ease(0, 0.12, d) : 1 - ease(0.17, 0.34, d); };
    // точка листа: u вдоль корешка, v от корешка к краю, e — доля переворота. Дальний от лапы угол чуть отстаёт
    const point = (u, v, e) => {
      const th = Math.PI * Math.max(0, Math.min(1, e - 0.10 * Math.max(0, u - 0.36) * Math.sin(Math.PI * e))), s = Math.sin(th), n = 10;
      let k = 0, z = 0;
      for (let i = 0; i < n; i++) { const a = th + 0.75 * s * ((i + 0.5) / n * v - 0.5); k += Math.cos(a) / n * v; z += Math.sin(a) / n * v; }
      const x0 = 517 + 270 * u, near = 496 + 306 * u - x0, far = 539 + 229 * u - x0;
      return [x0 + (k > 0 ? near * k : -far * k), 631 + (k > 0 ? 44 * k : 38 * k) - 112 * z];
    };
    const page = (e) => {
      for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) {
        const n = (j * (X + 1) + i) * 5, q = point(i / X, j / Y, e);
        data[n] = q[0]; data[n + 1] = q[1]; data[n + 2] = i / X; data[n + 3] = j / Y; data[n + 4] = 1 - 0.5 * j / Y;
      }
    };
    // лапа: плечо на месте, предплечье поворачивается, подушечка всегда приходит ровно в точку касания
    const EX = 552, EY = 535, CX = 638, CY = 556;
    const limbTo = (px, py, a) => {
      const c = Math.cos(a), s = Math.sin(a), dx = px - EX - (c * (CX - EX) - s * (CY - EY)), dy = py - EY - (s * (CX - EX) + c * (CY - EY));
      for (let j = 0; j <= AY; j++) for (let i = 0; i <= AX; i++) {
        const x = 496 + 184 * i / AX, y = 384 + 208 * j / AY, n = (j * (AX + 1) + i) * 5;
        const w = ease(455, 515, y) * ease(530, 572, x), el = ease(405, 525, y), rx = x - EX, ry = y - EY;
        adata[n] = x + el * dx + w * (c * rx - s * ry - rx); adata[n + 1] = y + el * dy + w * (s * rx + c * ry - ry);
        adata[n + 2] = i / AX; adata[n + 3] = j / AY; adata[n + 4] = ease(596, 640, adata[n + 1]);
      }
    };
    const draw = (t) => {
      const c = t % T, tau = Math.PI * 2;
      // 0–1,2 лапа лежит на краю листа; 1,2–3,8 переворачивает; 3,8–4,5 прижимает; до 6 возвращается к следующему листу
      const e = ease(1.2, 3.8, c), back = ease(4.5, 6, c), U0 = key(c, [[0, 0.33], [1.2, 0.33], [2.5, 0.4], [3.8, 0.36], [4.5, 0.36], [T, 0.36]]);
      const hit = point(U0, 1, e), home = point(0.33, 1, 0), lift = Math.sin(Math.PI * back), tap = 2.5 * Math.sin(Math.PI * ease(7.6, 8, c)) + 2.5 * Math.sin(Math.PI * ease(8.1, 8.5, c));
      const px = hit[0] + (home[0] - hit[0]) * back + 10 * lift, py = hit[1] + (home[1] - hit[1]) * back - 34 * lift - tap + key(c, [[0, -5], [1.2, -5], [2, 12], [4.5, 12], [6, -5], [T, -5]]);
      const turnA = key(c, [[0, 0.62], [1.2, 0.62], [2.4, 0.02], [3.8, 0.26], [4.5, 0.26], [5.2, 0.12], [6, 0.62], [T, 0.62]]);
      const dog = key(c, [[0, 0], [1.3, -0.026], [3.8, 0.03], [6.2, 0.012], [8.2, 0.03], [T, 0]]);
      const cat = 0.02 * Math.sin(tau * c / T * 2) + key(c, [[0, 0], [5.4, 0], [6.2, 0.022], [7.4, 0.022], [8.4, 0], [T, 0]]);
      const tail = 0.085 * Math.sin(tau * c / T * 6) * (0.45 + 0.55 * Math.sin(Math.PI * c / T) ** 2);
      const tw = Math.max(blink(c, 2.4), blink(c, 2.75), blink(c, 7.9)), kn = Math.sin(tau * c / T * 4) * ease(4.6, 5.4, c) * (1 - ease(8.8, 9.6, c));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.disable(gl.BLEND); gl.useProgram(scene);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0);
      const la = gl.getAttribLocation(scene, "a"); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
      gl.uniform4f(us.rot, dog, cat, tail, 0); gl.uniform2f(us.ear, 5 * tw, 3 * tw); gl.uniform2f(us.knob, 1.2 * kn, 3.2 * kn);
      gl.uniform2f(us.lid, Math.max(blink(c, 0.55), blink(c, 4.5), blink(c, 7.4)), Math.max(blink(c, 3.3), blink(c, 6.9), blink(c, 7.25)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const put = (pr, buf, d, els, count) => {
        gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, els);
        const a = gl.getAttribLocation(pr, "a"), b = gl.getAttribLocation(pr, "b");
        gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(b); gl.vertexAttribPointer(b, 3, gl.FLOAT, false, 20, 8);
        return () => gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      };
      if (e > 0 && e < 1) { page(e); const go = put(sheet, mesh, data, ib, idx.length); gl.uniform1f(upAt, Math.sin(Math.PI * e)); go(); }
      limbTo(px, py, turnA);
      gl.enable(gl.BLEND); const go = put(limb, amesh, adata, aib, aidx.length);
      gl.uniform1f(shadeAt, 0.2); gl.uniform2f(offAt, 3, 5); go();
      gl.uniform1f(shadeAt, 0); gl.uniform2f(offAt, 0, 0); go();
      gl.disableVertexAttribArray(gl.getAttribLocation(limb, "b"));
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
