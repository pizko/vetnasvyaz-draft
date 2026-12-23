// «Контакты»: кот болтает по телефону, собака запуталась в проводе. Один кадр + карты подвижных зон, движение в WebGL.
// Без WebGL или при «меньше движения» остаётся обычная картинка.
(() => {
  const box = document.querySelector(".phone"), img = box && box.querySelector("img");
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
varying vec2 p;uniform sampler2D img,m1,m2;uniform vec4 rot;uniform vec2 feet,lid,look;uniform float jaw,time;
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
  q+=(turn(p,vec2(468.,378.),rot.x)-p)*a.r;
  q+=(turn(p,vec2(1172.,476.),rot.y)-p)*a.g;
  q+=(turn(p,vec2(216.,702.),rot.z)-p)*a.b;
  q+=(turn(p,vec2(1240.,664.),rot.w*smoothstep(8.,95.,distance(p,vec2(1240.,664.))))-p)*b.b;
  float right=smoothstep(926.,940.,p.x);
  q+=(turn(p,vec2(mix(934.,972.,right),600.),mix(feet.x,feet.y,right))-p)*b.r;
  q.y+=b.g*2.6*sin(p.x*.045-time);
  // челюсть кота: подбородок поднимается к верхней губе
  float jx=1.-smoothstep(17.,40.,abs(q.x-1155.));
  q.y+=jaw*jx*smoothstep(408.,427.,q.y)*(1.-smoothstep(438.,482.,q.y));
  vec2 g=q+gaze(q,vec2(537.5,230.5),vec2(14.5,11.),look)+gaze(q,vec2(605.5,209.5),vec2(8.5,12.),look*.6);
  vec3 col=texture2D(img,g/S).rgb;
  col=eye(col,q,vec2(537.5,230.5),vec2(16.5,12.5),.06,vec2(0.,24.),lid.x,vec3(.20,.12,.07));
  col=eye(col,q,vec2(605.5,209.5),vec2(9.5,13.5),.12,vec2(0.,25.),lid.x,vec3(.20,.12,.07));
  col=eye(col,q,vec2(1183.5,374.5),vec2(14.,10.5),-.05,vec2(0.,19.),lid.y,vec3(.16,.14,.13));
  col=eye(col,q,vec2(1141.2,369.),vec2(8.5,10.),.05,vec2(-15.,15.),lid.y,vec3(.16,.14,.13));
  gl_FragColor=vec4(col,1.);}`]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p);
    try {
      [img, m1, m2].forEach((i, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i);
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
        gl.uniform1i(gl.getUniformLocation(p, ["img", "m1", "m2"][n]), n); });
    } catch (e) { return; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ["rot", "feet", "lid", "look", "jaw", "time"].forEach((n) => { U[n] = gl.getUniformLocation(p, n); });
    const T = 12, tau = Math.PI * 2, ease = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
    const key = (t, K) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return a[1] + (b[1] - a[1]) * ease(a[0], b[0], t); };
    const blink = (t, a) => { const d = t - a; return d < 0 || d > 0.34 ? 0 : d < 0.12 ? ease(0, 0.12, d) : 1 - ease(0.17, 0.34, d); };
    const draw = (t) => {
      const c = t % T, w = (n) => Math.sin(tau * c / T * n), k = (n) => Math.cos(tau * c / T * n);
      // кот говорит, с 4,3 до 6,4 с слушает, потом продолжает
      const talk = 1 - ease(4, 4.3, c) * (1 - ease(6.4, 6.7, c)), open = talk * (0.5 + 0.5 * k(31)) * (0.62 + 0.38 * k(7));
      const cat = 0.018 * w(3) * talk + key(c, [[0, 0], [4.3, 0], [4.9, 0.03], [5.4, 0], [5.9, 0.03], [6.4, 0], [9, -0.02], [T, 0]]);
      const dog = key(c, [[0, 0], [2.2, -0.03], [4.4, -0.03], [5.3, 0.045], [7.2, 0.045], [8.6, -0.015], [10.4, 0.02], [T, 0]]);
      const wag = 0.1 * w(18) * (0.35 + 0.65 * ease(4.6, 5.4, c) * (1 - ease(8.6, 9.8, c)));
      const see = ease(4.5, 4.9, c) * (1 - ease(7.4, 7.8, c));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform4f(U.rot, dog, cat, wag, 0.13 * w(4) + 0.05 * w(9)); gl.uniform2f(U.feet, 0.075 * w(8), 0.075 * Math.sin(tau * c / T * 8 - 1.1));
      gl.uniform2f(U.lid, Math.max(blink(c, 1.6), blink(c, 4.35), blink(c, 7.5), blink(c, 7.95)), Math.max(blink(c, 2.8), blink(c, 5), blink(c, 9.4)));
      gl.uniform2f(U.look, 5.5 * see, 0.6 * see); gl.uniform1f(U.jaw, 14 * (1 - open)); gl.uniform1f(U.time, tau * c / T * 5);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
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
