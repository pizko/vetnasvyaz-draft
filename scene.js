// Движок живых логотипов: один кадр + карты подвижных зон (m1, m2), движение в WebGL. Сцены описаны в scenes/<имя>.js.
// Без WebGL или при «меньше движения» остаётся обычная картинка.
window.vetScene = (def) => {
  const box = document.querySelector(".scene[data-m1]"), img = box && box.querySelector("img");
  if (!box || (matchMedia("(prefers-reduced-motion: reduce)").matches && !box.dataset.t)) return;
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const ready = img.complete && img.naturalWidth ? Promise.resolve(img) : new Promise((ok) => img.addEventListener("load", () => ok(img), { once: true }));
  const maps = Object.keys(box.dataset).filter((k) => /^m\d$/.test(k)).sort();
  Promise.all([ready, ...maps.map((k) => load(box.dataset[k]))]).then((pics) => {
    const W = 1536, H = 1024, T = def.T || 12, tau = Math.PI * 2, cv = document.createElement("canvas"), dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.min(W, Math.round(box.clientWidth * dpr)); cv.height = Math.round(cv.width * H / W);
    cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl", { antialias: false });
    if (!gl) return;
    const ease = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
    const pulse = (t, at, up, hold, down) => ease(at, at + up, t) * (1 - ease(at + up + hold, at + up + hold + down, t));
    const h = {
      T, ease, pulse,
      key: (t, K) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return a[1] + (b[1] - a[1]) * ease(a[0], b[0], t); },
      blink: (t, ...at) => Math.max(...at.map((x) => pulse(t, x, 0.12, 0.05, 0.17))),
      slow: (t, ...at) => Math.max(...at.map((x) => pulse(t, x, 0.4, 0.2, 0.5))),
      w: (t, n, f = 0) => Math.sin(tau * (t / T * n + f)),  // целое n: без стыка в цикле
    };
    const first = def.frame(0, h), type = (v) => (v.length > 1 ? "vec" + v.length : "float"), f = (n) => (Number.isInteger(n) ? n + "." : "" + n), v2 = (a) => `vec2(${f(a[0])},${f(a[1])})`;
    const eyes = def.eyes || [];
    const frag = `
varying vec2 p;uniform sampler2D img${maps.map((m) => "," + m).join("")};${Object.keys(first).map((k) => `uniform ${type(first[k])} ${k};`).join("")}
const vec2 S=vec2(1536.,1024.);
vec2 turn(vec2 q,vec2 c,float a){vec2 d=q-c;float s=sin(a),k=cos(a);return vec2(k*d.x+s*d.y,k*d.y-s*d.x)+c;}
vec2 spin(vec2 p,vec2 c,float a){return turn(p,c,a)-p;}
vec2 gaze(vec2 q,vec2 c,vec2 r,vec2 by){vec2 d=(q-c)/r;return -by*max(0.,1.-dot(d,d));}
vec3 eye(vec3 col,vec2 q,vec2 c,vec2 r,float tilt,vec2 up,float k,vec3 line){
  vec2 d=q-c;d.y-=d.x*tilt;float l=length(d/r),in_=1.-smoothstep(1.,1.5,l),ln=1.-smoothstep(.85,1.1,l);
  float edge=mix(-r.y*1.1,r.y*.75,k)+(1.-d.x*d.x/(r.x*r.x))*2.*k;
  col=mix(col,texture2D(img,(q-up)/S).rgb,(1.-smoothstep(edge-.8,edge+.8,d.y))*in_*step(.01,k));
  return mix(col,line,(1.-smoothstep(.7,2.,abs(d.y-edge)))*ln*smoothstep(.0,.3,k)*.75);}
float star(vec2 p,vec2 c,float r,float a){if(r<1.)return 0.;vec2 d=abs(turn(p,c,a)-c);float l=length(d);
  return clamp(max(max(0.,1.-d.x/r)*(1.-smoothstep(.4,1.+r*.09*(1.-d.x/r),d.y)),max(0.,1.-d.y/r)*(1.-smoothstep(.4,1.+r*.09*(1.-d.y/r),d.x)))+.8*exp(-l*l/(r*r*.03)),0.,1.);}
${def.glsl || ""}
void main(){vec2 uv=p/S,q=p;${maps.map((m, i) => `vec3 ${"abcd"[i] || "z" + i}=texture2D(${m},uv).rgb;`).join("")}
${def.warp}
vec2 g=q${eyes.filter((o) => o.look).map((o) => `+gaze(q,${v2(o.c)},${v2(o.r)}*.85,${o.look})`).join("")};
vec3 col=texture2D(img,g/S).rgb;
${eyes.map((o) => `col=eye(col,q,${v2(o.c)},${v2(o.r)},${f(o.tilt || 0)},${v2(o.up || [0, 22])},${o.lid},${o.cat ? "vec3(.16,.14,.13)" : "vec3(.20,.12,.07)"});`).join("\n")}
${def.paint || ""}
gl_FragColor=vec4(col,1.);}`;
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*768.+768.,512.-a.y*512.);gl_Position=vec4(a,0.,1.);}"],
      [gl.FRAGMENT_SHADER, "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n" + frag]].forEach(([t, s]) => {
      const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x);
      if (box.dataset.t && !gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.log("шейдер", gl.getShaderInfoLog(x));
    });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    pics.forEach((i, n) => {
      gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      gl.uniform1i(gl.getUniformLocation(pr, n ? maps[n - 1] : "img"), n);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const U = {}; Object.keys(first).forEach((k) => { U[k] = gl.getUniformLocation(pr, k); });
    gl.viewport(0, 0, cv.width, cv.height);
    const draw = (t) => { const o = def.frame(t % T, h); for (const k in o) gl["uniform" + o[k].length + "fv"](U[k], o[k]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (over) over(t % T, h); };
    let over; draw(0); box.append(cv);
    if (def.over) { over = def.over(box); over(0, h); }  // слой поверх блока, может выходить за его край
    if (box.dataset.t) { box.seek = draw; return; }
    let clock = 0, last = 0, run = false, seen = false;
    const tick = (now) => { if (!seen || gl.isContextLost()) { run = false; return; } clock += Math.min(0.05, (now - last) / 1000); last = now; draw(clock); requestAnimationFrame(tick); };
    const wake = () => { if (seen && !run) { run = true; last = performance.now(); requestAnimationFrame(tick); } };
    cv.addEventListener("webglcontextlost", () => { cv.remove(); box.querySelectorAll("svg,.fly").forEach((x) => x.remove()); });
    if (window.IntersectionObserver) new IntersectionObserver((x) => { seen = x[0].isIntersecting; wake(); }, { threshold: 0.1 }).observe(box); else { seen = true; wake(); }
  }).catch(() => {});
};
