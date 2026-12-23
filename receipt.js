// «Услуги и цены»: кошка печатает бесконечный чек, из бумажной горы торчит голова собаки. Один кадр + карты подвижных зон, движение в WebGL.
// Строчки на ленте — отдельная сетка поверх кадра, за цикл лента проходит целое число повторов, поэтому стыка не видно.
// Без WebGL или при «меньше движения» остаётся обычная картинка.
(() => {
  const box = document.querySelector(".receipt"), img = box && box.querySelector("img");
  if (!box || (matchMedia("(prefers-reduced-motion: reduce)").matches && !box.dataset.t)) return;
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const ready = img.complete && img.naturalWidth ? Promise.resolve() : new Promise((ok) => img.addEventListener("load", ok, { once: true }));
  Promise.all([load(box.dataset.m1), load(box.dataset.m2), ready]).then(([m1, m2]) => {
    const W = 1536, H = 1024, cv = document.createElement("canvas"), dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.min(W, Math.round(box.clientWidth * dpr)); cv.height = Math.round(cv.width * H / W);
    cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl", { antialias: false });
    if (!gl) return;
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*768.+768.,512.-a.y*512.);gl_Position=vec4(a,0.,1.);}"],
    [gl.FRAGMENT_SHADER, "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n" + `
varying vec2 p;uniform sampler2D img,m1,m2;uniform vec4 rot,look;uniform vec2 lid;uniform float time,breath;uniform vec2 tap;
const vec2 S=vec2(1536.,1024.);
vec2 turn(vec2 q,vec2 c,float a){vec2 d=q-c;float s=sin(a),k=cos(a);return vec2(k*d.x+s*d.y,k*d.y-s*d.x)+c;}
vec2 gaze(vec2 q,vec2 c,vec2 r,vec2 by){vec2 d=(q-c)/r;return -by*max(0.,1.-dot(d,d));}
vec3 eye(vec3 col,vec2 q,vec2 c,vec2 r,float tilt,vec2 up,float k,vec3 line){
  vec2 d=q-c;d.y-=d.x*tilt;float l=length(d/r),in_=1.-smoothstep(1.,1.5,l),ln=1.-smoothstep(.85,1.1,l);
  float edge=mix(-r.y*1.1,r.y*.75,k)+(1.-d.x*d.x/(r.x*r.x))*2.*k;
  float shut=(1.-smoothstep(edge-.8,edge+.8,d.y))*in_*step(.01,k);
  col=mix(col,texture2D(img,(q-up)/S).rgb,shut);
  return mix(col,line,(1.-smoothstep(.7,2.,abs(d.y-edge)))*ln*smoothstep(.0,.3,k)*.75);}
void main(){vec2 uv=p/S;vec3 a=texture2D(m1,uv).rgb,b=texture2D(m2,uv).rgb;vec2 q=p;
  q+=(turn(p,vec2(348.,490.),rot.x)-p)*a.r;q.y+=rot.z*a.r;
  q+=(turn(p,vec2(1192.,505.),rot.y)-p)*a.g;
  q+=(turn(p,vec2(1352.,690.),rot.w*smoothstep(10.,130.,distance(p,vec2(1352.,690.))))-p)*a.b;
  q.y-=b.r*2.6*sin(p.x*.012-time); // лента чуть колышется
  q.y+=tap.x*b.g+tap.y*b.b;
  vec2 h=(p-vec2(340.,590.))/vec2(190.,75.);q.y+=breath*exp(-dot(h,h));
  vec2 g=q+gaze(q,vec2(410.,371.3),vec2(12.,9.),look.xy)+gaze(q,vec2(475.,365.),vec2(6.5,9.),look.xy*vec2(.5,1.))
    +gaze(q,vec2(1126.,399.7),vec2(8.,7.5),look.zw)+gaze(q,vec2(1174.4,392.5),vec2(11.,8.5),look.zw);
  vec3 col=texture2D(img,g/S).rgb;
  col=eye(col,q,vec2(409.5,371.3),vec2(14.,10.5),.08,vec2(0.,20.),lid.x,vec3(.20,.12,.07));
  col=eye(col,q,vec2(475.,365.),vec2(7.5,10.5),-.05,vec2(0.,20.),lid.x,vec3(.20,.12,.07));
  col=eye(col,q,vec2(1174.4,392.5),vec2(13.,10.),-.16,vec2(0.,19.),lid.y,vec3(.16,.14,.13));
  col=eye(col,q,vec2(1126.,399.7),vec2(9.5,9.),.22,vec2(0.,18.),lid.y,vec3(.16,.14,.13));
  gl_FragColor=vec4(col,1.);}`]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    // лента: края [наружный x,y, внутренний x,y] от валика машинки до горы, сглажены сплайном
    const K = [[1039, 498, 949, 505], [1036, 466, 940, 462], [1023, 420, 935, 426], [1016, 378, 927, 384], [1006, 335, 917, 338], [983, 268, 902, 286], [952, 210, 882, 245], [905, 159, 853, 206], [853, 131, 817, 180], [796, 122, 763, 165], [738, 128, 722, 175], [683, 149, 688, 198], [627, 201, 662, 232], [595, 252, 644, 270], [578, 304, 634, 307], [568, 352, 626, 348], [560, 400, 618, 400], [547, 452, 607, 454], [525, 497, 583, 508], [502, 519, 545, 549], [476, 530, 497, 555]];
    const rows = [], N = 8;
    for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < N; j++) {
      const f = j / N, [a, b, c, d] = [K[Math.max(0, i - 1)], K[i], K[i + 1], K[Math.min(K.length - 1, i + 2)]];
      rows.push(b.map((_, n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * f * f + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * f * f * f)));
    }
    rows.push(K[K.length - 1]);
    const V = []; let len = 0;
    rows.forEach((o, i) => {
      if (i) { const z = rows[i - 1]; len += Math.hypot((o[0] + o[2] - z[0] - z[2]) / 2, (o[1] + o[3] - z[1] - z[3]) / 2); }
      const w = Math.hypot(o[0] - o[2], o[1] - o[3]);
      for (let k = 0; k <= 4; k++) V.push(o[0] + (o[2] - o[0]) * k / 4, o[1] + (o[3] - o[1]) * k / 4, len, k / 4 - 0.5, w);
    });
    const I = [];
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < 4; k++) { const n = i * 5 + k; I.push(n, n + 1, n + 5, n + 1, n + 6, n + 5); }
    const ink = gl.createProgram();
    [[gl.VERTEX_SHADER, `attribute vec2 a;attribute vec3 b;uniform float time;varying vec3 t;
void main(){t=b;vec2 q=a;q.y+=2.6*(1.-smoothstep(300.,440.,q.y))*sin(q.x*.012-time);gl_Position=vec4(q.x/768.-1.,1.-q.y/512.,0.,1.);}`],
    [gl.FRAGMENT_SHADER, "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n" + `
varying vec3 t;uniform float shift,total,px;
float bar(float x,float a,float b){return smoothstep(a-px,a+px,x)*(1.-smoothstep(b-px,b+px,x));}
float dot_(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(1.-px*.14,1.+px*.14,length((p-c)/r));}
void main(){float x=t.y*84.,r=mod(t.x-shift,180.),k=floor(r/15.),y=mod(r,15.);
  float on=0.;
  if(k<3.){vec2 q=vec2(x,r-22.);on=max(dot_(q,vec2(0.,-5.),vec2(9.,7.)),max(max(dot_(q,vec2(-10.,3.),vec2(3.4,4.6)),dot_(q,vec2(10.,3.),vec2(3.4,4.6))),max(dot_(q,vec2(-4.2,9.),vec2(3.4,4.8)),dot_(q,vec2(4.2,9.),vec2(3.4,4.8)))));}
  else if(k==3.||k==10.)on=bar(y,6.,8.2)*bar(x,-34.,34.)*step(.42,fract(x/7.));
  else if(k<12.){float n=fract(sin(k*12.9)*43.7);on=bar(y,5.,9.)*max(bar(x,4.-16.*n,34.),bar(x,-34.,-20.-6.*n));}
  float fade=smoothstep(4.,16.,t.x)*(1.-smoothstep(total-70.,total-12.,t.x));
  gl_FragColor=vec4(.33,.38,.52,on*fade*.62);}`]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(ink, x); });
    gl.linkProgram(ink);
    if (!gl.getProgramParameter(ink, gl.LINK_STATUS)) return;
    gl.useProgram(p);
    try {
      [img, m1, m2].forEach((i, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i);
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
        gl.uniform1i(gl.getUniformLocation(p, ["img", "m1", "m2"][n]), n); });
    } catch (e) { return; }
    const quad = gl.createBuffer(), mesh = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(p, "a"); ia = gl.getAttribLocation(ink, "a"), ib = gl.getAttribLocation(ink, "b"), IU = {};
    ["time", "shift", "total", "px"].forEach((n) => { IU[n] = gl.getUniformLocation(ink, n); });
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    const U = {}; ["rot", "lid", "look", "time", "breath", "tap"].forEach((n) => { U[n] = gl.getUniformLocation(p, n); });
    const T = 12, tau = Math.PI * 2, ease = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
    const key = (t, K) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return a[1] + (b[1] - a[1]) * ease(a[0], b[0], t); };
    const blink = (t, a) => { const d = t - a; return d < 0 || d > 0.34 ? 0 : d < 0.12 ? ease(0, 0.12, d) : 1 - ease(0.17, 0.34, d); };
    const slow = (t, a) => { const d = t - a; return d < 0 || d > 1.1 ? 0 : d < 0.4 ? ease(0, 0.4, d) : 1 - ease(0.6, 1.1, d); };
    const draw = (t) => {
      const c = t % T, w = (n) => Math.sin(tau * c / T * n);
      // кошка печатает без остановки; с 6 до 8,6 с они переглядываются; собака вздыхает
      const meet = ease(6, 6.6, c) * (1 - ease(8.2, 8.8, c)), sigh = ease(2.6, 3.5, c) * (1 - ease(3.7, 4.9, c));
      const hit = (n, f) => Math.pow(Math.max(0, Math.sin(tau * (c / T * n + f))), 2) * (0.7 + 0.3 * w(5));
      const dog = 0.012 * w(2) + 0.028 * meet, cat = 0.01 * w(24) * (1 - meet) - 0.022 * meet + 0.008 * w(3);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.disable(gl.BLEND); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      gl.uniform4f(U.rot, dog, cat, 4 * sigh, 0.09 * w(3) + 0.04 * w(7));
      gl.uniform4f(U.look, 1.6 * meet - 1 * sigh, 0.5 * sigh, -1.6 * meet + 0.8 * w(4) * (1 - meet), 0.8 * (1 - meet));
      gl.uniform2f(U.lid, Math.max(blink(c, 1.4), slow(c, 3.4), slow(c, 7.5), blink(c, 10.6)), Math.max(blink(c, 2.2), blink(c, 5.1), slow(c, 6.9), blink(c, 10)));
      gl.uniform2f(U.tap, 6 * hit(30, 0), 6 * hit(30, 0.5)); gl.uniform1f(U.breath, 1.6 * w(4) + 2.5 * sigh); gl.uniform1f(U.time, tau * c / T * 3);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND); gl.useProgram(ink); gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
      gl.enableVertexAttribArray(ia); gl.vertexAttribPointer(ia, 2, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(ib); gl.vertexAttribPointer(ib, 3, gl.FLOAT, false, 20, 8);
      gl.uniform1f(IU.time, tau * c / T * 3); gl.uniform1f(IU.shift, 720 * c / T); gl.uniform1f(IU.total, len); gl.uniform1f(IU.px, 768 / cv.width);
      gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(ib); gl.disableVertexAttribArray(ia);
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
