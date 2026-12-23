// «Статьи»: собака и кошка вместе читают газету. Один кадр + карты подвижных зон, движение в WebGL.
// Без WebGL или при «меньше движения» остаётся обычная картинка.
(() => {
  const box = document.querySelector(".paper"), img = box && box.querySelector("img");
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
varying vec2 p;uniform sampler2D img,m1,m2;uniform vec4 rot,look;uniform vec2 lid;uniform float jaw,time,ear;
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
  float off=1.-b.g; // газета закрывает собой всё, что движется за ней
  q+=(turn(p,vec2(592.,378.),rot.x)-p)*a.r*off;
  q+=(turn(p,vec2(985.,415.),rot.y)-p)*a.g*off;
  q+=(turn(p,vec2(322.,692.),rot.z)-p)*a.b;
  q+=(turn(p,vec2(1140.,700.),rot.w*smoothstep(20.,160.,distance(p,vec2(1140.,700.))))-p)*b.b;
  vec2 e=p-vec2(872.,240.);q-=vec2(3.,-4.)*ear*exp(-dot(e,e)/600.);
  // газета: волна по листам, у лап и на сгибе почти неподвижно
  float side=p.x<775.?(p.x-485.)/290.:(1055.-p.x)/280.,hold=smoothstep(0.,.45,side)*(1.-.75*smoothstep(.7,1.,side));
  float wave=sin(p.x*.021-time)+.5*sin(p.x*.034+p.y*.012-time*2.);
  q.y+=b.r*hold*3.4*wave;
  float jx=(1.-smoothstep(14.,34.,abs(q.x-961.)))*off;
  q.y+=jaw*jx*smoothstep(381.,396.,q.y)*(1.-smoothstep(-15.,-2.,q.y-418.-(961.-q.x)*.18));
  vec2 g=q+gaze(q,vec2(616.,231.5),vec2(15.,10.),look.xy)+gaze(q,vec2(697.,221.),vec2(8.,10.5),look.xy*vec2(.55,1.))
    +gaze(q,vec2(919.,330.7),vec2(10.5,10.5),look.zw)+gaze(q,vec2(976.6,323.8),vec2(12.5,11.5),look.zw);
  vec3 col=texture2D(img,g/S).rgb;
  col=eye(col,q,vec2(616.,231.5),vec2(18.,12.),.15,vec2(0.,25.),lid.x*off,vec3(.20,.12,.07));
  col=eye(col,q,vec2(697.,221.),vec2(9.,12.5),.05,vec2(0.,26.),lid.x*off,vec3(.20,.12,.07));
  col=eye(col,q,vec2(976.6,323.8),vec2(14.,13.),.0,vec2(0.,25.),lid.y*off,vec3(.16,.14,.13));
  col=eye(col,q,vec2(919.,330.7),vec2(12.,12.),.0,vec2(0.,25.),lid.y*off,vec3(.16,.14,.13));
  col*=1.+b.g*hold*.035*cos(p.x*.021-time);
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
    const U = {}; ["rot", "lid", "look", "jaw", "time", "ear"].forEach((n) => { U[n] = gl.getUniformLocation(p, n); });
    const T = 12, tau = Math.PI * 2, ease = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
    const key = (t, K) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return a[1] + (b[1] - a[1]) * ease(a[0], b[0], t); };
    const blink = (t, a) => { const d = t - a; return d < 0 || d > 0.34 ? 0 : d < 0.12 ? ease(0, 0.12, d) : 1 - ease(0.17, 0.34, d); };
    const draw = (t) => {
      const c = t % T, w = (n) => Math.sin(tau * c / T * n);
      // читают строку за строкой; с 6 до 8,4 с переглядываются, кошка ахает
      const meet = ease(6, 6.4, c) * (1 - ease(8, 8.4, c)), line = (c % 1.5) / 1.5;
      const scan = (ease(0, 0.12, line) * (ease(0.2, 0.27, line) + ease(0.45, 0.52, line) + ease(0.68, 0.75, line)) / 3) * (1 - ease(0.93, 1, line)) * 2 - 1;
      const start = ease(0, 0.4, c) * (1 - ease(T - 0.3, T, c)), x = scan * start * (1 - meet), down = 0.5 * start * (1 - meet);
      const gasp = key(c, [[0, 0], [0.7, 8], [6.3, 8], [6.6, 0], [7, 5], [7.3, 0], [7.7, 5], [8, 1], [8.7, 8], [11.2, 8], [T, 0]]);
      const dog = 0.012 * x + key(c, [[0, 0], [3, 0.012], [6, 0], [6.6, 0.045], [8, 0.045], [8.8, 0], [T, 0]]);
      const cat = 0.01 * x + key(c, [[0, 0], [2.5, 0.015], [6, 0], [6.6, -0.05], [7, -0.035], [7.4, -0.052], [8, -0.045], [8.8, 0], [T, 0]]);
      const wag = 0.085 * w(15) * (0.3 + 0.7 * ease(6, 6.8, c) * (1 - ease(9.4, 10.6, c)));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform4f(U.rot, dog, cat, wag, 0.075 * w(3) + 0.035 * w(7));
      gl.uniform4f(U.look, 3.6 * x + 3.5 * meet, down - 0.8 * meet, 3 * x - 3.8 * meet, down - 1.4 * meet);
      gl.uniform2f(U.lid, Math.max(blink(c, 2.9), blink(c, 5.85), blink(c, 10.2)), Math.max(blink(c, 1.45), blink(c, 4.4), blink(c, 8.5), blink(c, 8.95)));
      gl.uniform1f(U.jaw, gasp); gl.uniform1f(U.time, tau * c / T * 4); gl.uniform1f(U.ear, Math.max(blink(c, 3.6), blink(c, 3.95), blink(c, 9.8)));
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
