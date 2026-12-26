// Онкология: сверху спускается злая клетка; собака и кошка бьют её по очереди, с каждым ударом она меньше и испуганнее, последний удар вдвоём — и её нет.
vetScene({
  T: 15,
  eyes: [
    { c: [335.5, 354], r: [10.5, 8.5], tilt: 0.05, up: [0, 17], lid: "lid.x", look: "look.xy" },
    { c: [381.5, 354.5], r: [5, 8], tilt: 0, up: [-2, 16], lid: "lid.x", look: "look.xy*vec2(.5,1.)" },
    { c: [1160.3, 407.5], r: [8.4, 9.8], tilt: 0.1, up: [0, 19], lid: "lid.y", look: "look.zw", cat: 1 },
    { c: [1203.5, 404.5], r: [10.8, 9.8], tilt: -0.12, up: [0, 19], lid: "lid.y", look: "look.zw", cat: 1 },
  ],
  glsl: `// рука: перчатка едет целиком, рукав растягивается; e — вылет 0…1 и больше
vec3 arm(vec3 col,sampler2D m,vec2 q,vec2 o,vec2 s,float x0,float xs,float dir,float e){float d=(1.-e)*150.,gx=xs-d*dir,x=(q.x-gx)*dir>0.?q.x+d*dir:x0+(q.x-x0)*(xs-x0)/(gx-x0);
  if((q.x-x0)*dir<0.)return col;vec2 t=(vec2(x,q.y)-o)/s;if(t.x<.004||t.x>.996||t.y<.01||t.y>.99)return col;return mix(col,texture2D(m,vec2(t.x,t.y*.5)).rgb,texture2D(m,vec2(t.x,.5+t.y*.5)).r);}
vec3 plate(vec3 col,sampler2D m,vec2 q,vec2 o,vec2 s,float k){vec2 t=(q-o)/s;if(k<.01||t.x<0.||t.x>1.||t.y<0.||t.y>1.)return col;vec2 e=min(t,1.-t)*s;return mix(col,texture2D(m,t).rgb,k*smoothstep(1.,9.,min(e.x,e.y)));}
// клетка: центр, радиус, поворот; сжатие по x и y; испуг; дрожание оболочки
vec3 blob(vec3 col,vec2 p,vec4 o,vec2 sq,float fear,float ph){if(o.z<2.)return col;vec2 d=turn(p,o.xy,o.w)-o.xy;d/=o.z/195.*sq;float l=length(d);if(l>235.)return col;
  float an=atan(d.y,d.x);d*=1.+.022*sin(an*5.+ph)+.016*sin(an*8.-ph*2.);vec2 t=(d+vec2(220.))/440.;if(t.x<.005||t.x>.995||t.y<.005||t.y>.995)return col;
  vec2 u=vec2(t.x*.5,t.y*.5);float al=mix(texture2D(m7,u+vec2(0.,.5)).r,texture2D(m7,u+vec2(.5,.5)).r,fear);return mix(col,mix(texture2D(m7,u).rgb,texture2D(m7,u+vec2(.5,0.)).rgb,fear),al);}
vec3 bang(vec3 col,vec2 p,vec4 o){if(o.w<.01)return col;vec2 d=p-o.xy;float l=length(d)/o.z,a=atan(d.y,d.x),r=.62+.38*pow(abs(sin(a*4.5+.4)),1.6);
  col=mix(col,vec3(1.,.78,.08),(1.-smoothstep(r-.03,r+.02,l))*o.w);return mix(col,vec3(1.,.98,.82),(1.-smoothstep(r*.62-.03,r*.62+.02,l))*o.w);}
vec3 drops(vec3 col,vec2 p,vec2 c,float t,float r){if(t<=0.||t>=1.)return col;for(int i=0;i<9;i++){float f=float(i),a=f*.698+sin(f*7.)*.3,v=(.7+.5*fract(f*.618))*r;vec2 k=c+vec2(cos(a),sin(a))*v*(1.-(1.-t)*(1.-t))+vec2(0.,170.*t*t);
  float R=(5.+5.*fract(f*.37))*(1.-t*t),l=length(p-k);col=mix(col,mix(vec3(.80,.22,.76),vec3(.52,.06,.50),smoothstep(R*.4,R,l)),1.-smoothstep(R-1.,R+1.,l));}return col;}`,
  warp: `float hd=smoothstep(880.,640.,p.y);vec2 pb=vec2(p.x,max(p.y,440.));q+=spin(pb,vec2(330.,862.),lean.x*hd)*a.r;q+=spin(pb,vec2(1210.,862.),lean.y*hd)*a.g;  // выше плеч наклон не растёт, голова не задевает дугу
q+=spin(p,vec2(330.,455.),nod.x)*b.r;q+=spin(p,vec2(1212.,462.),nod.y)*b.g;q.y+=(hop.x*a.r+hop.y*a.g)*hd;
vec2 tc=p.x<700.?vec2(212.,725.):vec2(1312.,735.);q+=spin(p,tc,p.x<700.?tail.x:tail.y)*a.b*smoothstep(4.,70.,distance(p,tc));`,
  paint: `// дуга неподвижна
vec3 bs=texture2D(img,p/S).rgb;float ya=smoothstep(.60,.70,bs.g)*(1.-smoothstep(.25,.45,bs.b)),yb=smoothstep(.60,.70,col.g)*(1.-smoothstep(.25,.45,col.b)),ar=step(135.,abs(p.x-768.)-(p.y<440.?290.:425.)+135.);col=mix(col,bs,max(ya,yb)*ar);
col=plate(col,m3,q,vec2(352.,400.),vec2(150.,225.),fist.x);col=plate(col,m5,q,vec2(1040.,435.),vec2(140.,190.),fist.y);
vec2 qd=turn(p,vec2(330.,862.),lean.x)+vec2(0.,hop.x),qc=turn(p,vec2(1210.,862.),lean.y)+vec2(0.,hop.y);
vec2 sh=(p-vec2(cell.x,866.))/vec2(cell.z*.95+1.,cell.z*.09+1.);col=mix(col,col*.55,.7*exp(-dot(sh,sh)*1.6)*step(col.r,.25)*smoothstep(-150.,350.,cell.y));
col=blob(col,p,cell,sq,fear,wob);
if(fist.x>.01)col=arm(col,m4,qd,vec2(380.,420.),vec2(320.,130.),397.,552.,1.,ext.x);
if(fist.y>.01)col=arm(col,m6,qc,vec2(805.,440.),vec2(340.,120.),1133.,935.,-1.,ext.y);
col=drops(col,p,spl.xy,spl.z,spl.w);col=bang(col,p,hit);
col=mix(col,vec3(1.,.86,.25),star(p,s1.xy,s1.z,.3));col=mix(col,vec3(1.,.95,.70),star(p,s2.xy,s2.z,.1));col=mix(col,vec3(1.,.86,.25),star(p,s3.xy,s3.z,.5));`,
  frame: (c, { w, blink, slow, pulse, ease }) => {
    const A = [2.7, 3.75, 4.7, 5.5, 6.2, 6.8, 7.3, 7.75], R = [172, 154, 134, 114, 95, 78, 63, 50, 42], END = 8.75, Y = 492;
    const touch = (i) => (i % 2 ? 806 - 0.74 * R[i] : 684 + 0.74 * R[i]);  // где стоит клетка в момент удара i
    // удар: замах, выпад, задержка, возврат
    const jab = (at) => { const d = c - at; return d < -0.09 || d > 0.42 ? 0 : d < 0 ? 0.3 + 0.75 * ease(-0.09, 0, d) : d < 0.12 ? 1.05 : 0.25 + 0.8 * (1 - ease(0.12, 0.36, d)); };
    const mine = (s) => A.filter((_, i) => i % 2 === s), E = [0, 1].map((s) => Math.max(...mine(s).map(jab), 1.06 * jab(END)));
    const wind = (s) => Math.max(...mine(s).map((x) => pulse(c, x - 0.42, 0.24, 0.06, 0.1)), 1.2 * pulse(c, END - 0.6, 0.35, 0.1, 0.12)), go = (s) => Math.max(...mine(s).map((x) => pulse(c, x - 0.09, 0.09, 0.1, 0.35)), 1.15 * pulse(c, END - 0.09, 0.09, 0.14, 0.4));
    let n = 0; while (n < A.length && c >= A[n]) n++;
    let x, y = Y, r, sx = 1, sy = 1, an = 0.05 * w(c, 5);
    if (n === 0) {
      const f = Math.max(0, c - 0.3), d = ease(0, 1.1, f); r = R[0]; x = 768 + (touch(0) - 768) * ease(1.9, 2.6, c); y = -260 + (Y + 260) * d + 26 * Math.exp(-3 * Math.max(0, f - 0.85)) * Math.sin(Math.max(0, f - 0.85) * 9);
      const laugh = pulse(c, 1.45, 0.15, 0.7, 0.25); sy += 0.045 * laugh * Math.sin(c * 34); sx -= 0.03 * laugh * Math.sin(c * 34); y -= 6 * laugh * Math.abs(Math.sin(c * 17));
    } else {
      const t0 = A[n - 1], t1 = n < A.length ? A[n] : END - 0.35, u = Math.min(1, (c - t0) / (t1 - t0)), e = 1 - (1 - u) ** 2.4, d = c - t0;
      r = R[n - 1] + (R[n] - R[n - 1]) * ease(0.02, 0.3, d); const to = n < A.length ? touch(n) : 746;
      x = touch(n - 1) + (to - touch(n - 1)) * e; y = Y - 34 * Math.sin(Math.PI * u) * (n % 2 ? 1 : 0.7);
      const k = Math.exp(-d * 6) * Math.cos(d * 24); sx = 1 - 0.30 * k; sy = 1 + 0.22 * k; an = (n % 2 ? 1 : -1) * 0.5 * Math.exp(-d * 2.4) * Math.sin(d * 9);
      if (n === A.length) x += 3.5 * Math.sin(c * 60) * ease(0.3, 0.5, d);
    }
    if (c > END - 0.02) { const k = ease(END - 0.02, END + 0.07, c); sx = 1 - 0.55 * k; sy = 1 + 0.35 * k; r = c > END + 0.09 ? 0 : 42; }
    const last = A.slice().reverse().find((q) => c >= q) || 0, i = A.indexOf(last), fin = c >= END, ti = fin ? END : last, hx = fin ? 746 : i % 2 ? 806 : 684, sz = fin ? 150 : 88 - i * 4;
    const seen = ease(0.5, 0.9, c) * (1 - ease(END, END + 0.3, c)), at = (X, YY, m) => { const dx = x - X, dy = y - YY, l = Math.hypot(dx, dy) || 1; return [dx / l * m * seen, dy / l * m * seen]; }, l1 = at(345, 354, 3), l2 = at(1190, 406, 3.8);
    const joy = ease(9.4, 9.8, c) * (1 - ease(12.6, 13.1, c)), bounce = (f) => -joy * 20 * Math.abs(Math.sin(c * 6.6 + f)), foot = (1 - joy) * (0.5 + 0.5 * ease(1.6, 2.2, c) * (1 - ease(9, 9.4, c)));
    const hits = (s) => A.filter((q, k) => k % 2 !== s).reduce((m, q) => m + pulse(c, q + 0.04, 0.12, 0.05, 0.3), 0);
    const st = (t0, X, YY, s) => [X, YY, s * pulse(c, t0, 0.18, 0.08, 0.5)];
    return {
      lean: [-0.035 * wind(0) + 0.055 * go(0) - 0.012 * hits(0) + 0.010 * w(c, 9) * foot + 0.02 * joy * Math.sin(c * 6.6), 0.035 * wind(1) - 0.055 * go(1) + 0.012 * hits(1) + 0.010 * w(c, 9, 0.4) * foot - 0.02 * joy * Math.sin(c * 6.6 + 1)],
      nod: [0.012 * w(c, 3) - 0.05 * pulse(c, 0.7, 0.4, 0.7, 0.5) + 0.05 * joy * Math.sin(c * 6.6 + 0.7), 0.012 * w(c, 3, 0.3) + 0.05 * pulse(c, 0.8, 0.4, 0.6, 0.5) + 0.05 * joy * Math.sin(c * 6.6)],
      hop: [(4.5 * Math.abs(w(c, 14)) - 2) * foot - bounce(0) , (4.5 * Math.abs(w(c, 14, 0.2)) - 2) * foot - bounce(1.2)],
      tail: [0.09 * w(c, 9) + 0.10 * joy * Math.sin(c * 14), 0.08 * w(c, 5) + 0.05 * w(c, 9, 0.3)],
      lid: [Math.max(blink(c, 1.75, 4.2, 9.05, 14), 0.97 * pulse(c, 10.1, 0.25, 1.5, 0.3)), Math.max(blink(c, 2.1, 5.1, 9.1, 13.6), 0.97 * pulse(c, 10.4, 0.25, 1.3, 0.3), slow(c, 14.2))],
      look: [l1[0] + 2.6 * pulse(c, 9.1, 0.25, 0.7, 0.3), l1[1], l2[0] - 3.6 * pulse(c, 9.1, 0.25, 0.9, 0.3), l2[1]],
      fist: E.map((e) => ease(0.26, 0.34, e)), ext: E.map((e) => Math.max(0.3, e)),
      cell: [x, y, r, an], sq: [sx, sy], fear: [Math.max(0.25 * pulse(c, A[1], 0.05, 0.25, 0.1), ease(A[2], A[2] + 0.1, c))], wob: [c * 7],
      hit: [hx, Y - 8, sz * (0.6 + 0.4 * ease(0, 0.1, c - ti)), ti ? pulse(c, ti - 0.01, 0.03, fin ? 0.14 : 0.07, 0.14) : 0],
      spl: [hx, Y, ti ? (c - ti) / (fin ? 1.3 : 0.8) : 0, fin ? 230 : 130 - i * 8],
      s1: st(9.0, 640, 400, 46).map((v, k) => (k === 2 && c > 9.9 ? 40 * pulse(c, 10.4, 0.2, 0.1, 0.5) : k < 2 && c > 9.9 ? [700, 330][k] : v)),
      s2: st(9.25, 860, 360, 54).map((v, k) => (k === 2 && c > 10.1 ? 44 * pulse(c, 10.9, 0.2, 0.1, 0.5) : k < 2 && c > 10.1 ? [590, 300][k] : v)),
      s3: st(9.5, 752, 270, 60).map((v, k) => (k === 2 && c > 10.4 ? 44 * pulse(c, 11.4, 0.2, 0.1, 0.5) : k < 2 && c > 10.4 ? [900, 280][k] : v)),
    };
  },
});
