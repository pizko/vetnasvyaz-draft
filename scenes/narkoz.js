// Наркоз и анестезия: оба спят. У собаки слюна тянется ниже края блока, у кошки из носа надувается пузырь, лопается, она на секунду открывает глаз и снова засыпает.
vetScene({
  T: 14,
  glsl: `vec3 bubble(vec3 col,vec2 p,vec2 c,float r){vec2 d=(p-c)/r;float l=length(d);if(r<2.||l>1.06)return col;
  vec3 o=texture2D(img,(c+d*r*(.80+.20*l*l))/S).rgb;float rim=smoothstep(.62,1.,l),an=atan(d.y,d.x);
  o=mix(o,vec3(.80,.94,1.),.20+.30*rim);o=mix(o,vec3(.36,.66,.86),smoothstep(.86,.98,l)*.62);
  o+=vec3(.10,.03,.12)*rim*sin(an*2.+l*7.)+vec3(-.06,.06,.03)*rim*cos(an*3.);
  vec2 h=turn(d-vec2(-.42,-.50),vec2(0.),.75)/vec2(.26,.12);o=mix(o,vec3(1.),.95*exp(-dot(h,h)*1.3));
  h=(d-vec2(.46,.52))/vec2(.16,.10);o=mix(o,vec3(1.),.45*exp(-dot(h,h)*1.3));
  return mix(col,o,1.-smoothstep(1.-1.6/r,1.+.6/r,l));}
vec3 splash(vec3 col,vec2 p,vec2 c,float t){if(t<=0.||t>.55)return col;float e=1.-exp(-t*9.),f=1.-smoothstep(.2,.55,t);
  for(int i=0;i<11;i++){float k=float(i),a=k*.571+.3*sin(k*5.),r=(66.+54.*e*(.7+.3*sin(k*3.7)));vec2 o=c+vec2(cos(a),sin(a))*r+vec2(0.,190.*t*t);
    vec2 d=turn(p-o,vec2(0.),a);float l=length(d/vec2(1.+1.6*(1.-e),1.))/(4.6+2.2*sin(k*2.3));
    vec3 w=mix(vec3(.93,.99,1.),vec3(.36,.66,.86),smoothstep(.45,.95,l));col=mix(col,w,(1.-smoothstep(.9,1.1,l))*f);}
  return col;}`,
  warp: `q+=spin(p,vec2(395.,540.),rot.x)*a.r;q+=spin(p,vec2(1172.,430.),rot.y)*a.g;q.y+=breath.x*a.b;
q+=spin(p,vec2(1272.,680.),rot.z*smoothstep(8.,130.,distance(p,vec2(1272.,680.))))*b.r;q.y+=breath.y*b.g;
q.y+=puff*b.b*sin(p.x*.05);`,
  paint: `vec2 e=q-vec2(1166.,351.);if(open>.01&&dot(e,e)<1600.){vec2 n=vec2(.70,.71),s=vec2(.71,-.70);float ds=dot(e,s),dn=dot(e,n);
float m=1.-smoothstep(.82,1.12,length(vec2(ds/27.,dn/(26.*open+.01))));
vec3 o=texture2D(m3,(q-look*(1.-smoothstep(5.,14.,length(e)))-vec2(1126.,310.))/80.).rgb;col=mix(col,o,m);}
col=bubble(col,p,bub.xy,bub.z);col=splash(col,p,pop.xy,pop.z);`,
  frame: (c, { w, key, pulse, ease }) => {
    const POP = 7.4, R = [[0, 15], [1.5, 46], [2.7, 24], [4.3, 62], [5.4, 40], [POP, 88]], R2 = [[10.7, 0], [12.2, 33], [14, 15]];
    const r = c < POP ? key(c, R) : c < 10.7 ? 0 : key(c, R2), age = c - POP;
    const wake = pulse(c, POP + 0.1, 0.13, 1.75, 0.75), jolt = age > 0 ? Math.exp(-age * 5) * Math.sin(age * 26) : 0;
    const nod = 0.03 * ease(9.2, 10.6, c) * (1 - ease(12.4, 14, c)), a = 0.014 * w(c, 3) - 0.045 * wake + 0.03 * jolt + nod;
    const at = (x, y) => { const dx = x - 1172, dy = y - 430, k = Math.cos(a), s = Math.sin(a); return [k * dx - s * dy + 1172, s * dx + k * dy + 430]; };
    const nose = at(1153, 391), big = at(1153, 391), d = [0.80, 0.60];
    return {
      rot: [0.009 * w(c, 3), a, 0.05 * w(c, 2) + 0.03 * w(c, 5) + 0.12 * wake * w(c, 14)],
      breath: [7 * (0.5 + 0.5 * w(c, 3)), 3 * w(c, 3) + 3 * jolt],
      puff: [2.4 * w(c, 42) * Math.max(0, w(c, 3, 0.25))],
      open: [wake],
      look: [4 * (pulse(c, POP + 0.75, 0.15, 0.4, 0.15) - pulse(c, POP + 1.3, 0.15, 0.4, 0.2)), 0],
      bub: [nose[0] + d[0] * r * 0.96, nose[1] + d[1] * r * 0.96, r * (1 + 0.012 * w(c, 28))],
      pop: [big[0] + d[0] * 84, big[1] + d[1] * 84, age],
    };
  },
  // слюна отдельным слоем поверх блока: тянется, капля срывается ниже края, хвостик пружинит обратно
  over: (box) => {
    box.insertAdjacentHTML("beforeend", '<svg class="drool" viewBox="0 0 1536 1024" aria-hidden="true"><defs><linearGradient id="dr" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#9fd0ea" stop-opacity=".85"/><stop offset=".35" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#d3eefb" stop-opacity=".8"/><stop offset="1" stop-color="#7fb9da" stop-opacity=".9"/></linearGradient></defs><g fill="url(#dr)" stroke="#5fa3c9" stroke-width="2.2" stroke-opacity=".75"><path/><path/></g><g fill="#fff"><ellipse rx="4" ry="7"/><ellipse rx="3.4" ry="6"/></g></svg>');
    const s = box.lastElementChild, [a, b] = s.querySelectorAll("path"), [ha, hb] = s.querySelectorAll("ellipse");
    const tear = (x, y, r) => `M${x} ${y - r * 2.3}C${x + r * 0.35} ${y - r * 1.3} ${x + r} ${y - r * 0.8} ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}C${x - r} ${y - r * 0.8} ${x - r * 0.35} ${y - r * 1.3} ${x} ${y - r * 2.3}Z`;
    return (c, { w, key, ease }) => {
      const DROP = 9.2, u = c - DROP, L = u < 0 ? key(c, [[0, 1092], [3.2, 1128], [4.6, 1118], [DROP, 1196]]) : 1092 - 74 * Math.exp(-u * 1.5) * Math.cos(u * 7.5) * ease(0, 0.12, u) + 104 * (1 - ease(0, 0.12, u)), low = box.clientWidth < 500 ? 0.62 : 1;  // на телефоне короче, чтобы не лезла на заголовок
      const x0 = 220, y0 = 652, sw = 7 * w(c, 3, 0.1) + 3 * w(c, 5), x1 = x0 + sw, r = u < 0 ? 14 + 5 * ease(4.6, DROP, c) : 9 + 4 * ease(0.4, 4.5, u), thin = u < 0 ? 4.6 - 1.9 * ease(5, DROP, c) : 4.6 - 1.2 * Math.exp(-u * 2);
      // профиль нити: широкая у губы, тонкая в середине, по ней сползает бусина, внизу капля
      const yb = 1024 + (L - 1024) * low - r, H = yb - y0, n = 34, bead = (((c / 14) * 3) % 1) * 1.1 - 0.05, l = [], q = [];
      for (let i = 0; i <= n; i++) {
        const v = i / n, X = x0 + sw * v * v + 2.2 * Math.sin(v * 9 + 6.283 * c / 7) * v * (1 - v), h = thin + 11 * Math.exp(-v * 16) + 4.2 * Math.exp(-(((v - bead) / 0.035) ** 2)) * ease(0, 0.12, bead) * (1 - ease(0.8, 1, bead)) + (r * 0.55 - thin * 0.4) * Math.exp(-(1 - v) * 24);
        l.push(`${(X - h).toFixed(1)} ${(y0 + H * v).toFixed(1)}`); q.unshift(`${(X + h).toFixed(1)} ${(y0 + H * v).toFixed(1)}`);
      }
      a.setAttribute("d", `M${l.join("L")}C${x1 - r} ${yb + r * 0.25} ${x1 - r} ${yb + r * 0.5} ${x1 - r} ${yb + r * 0.8}A${r} ${r} 0 0 0 ${x1 + r} ${yb + r * 0.8}C${x1 + r} ${yb + r * 0.5} ${x1 + r} ${yb + r * 0.25} ${q[0]}L${q.join("L")}Z`);
      ha.setAttribute("cx", x1 - r * 0.38); ha.setAttribute("cy", yb + r * 0.7);
      const on = u > 0 && u < 0.62, y = 1024 + 158 * low + 420 * low * u * u; b.style.opacity = hb.style.opacity = on ? 1 - ease(0.3, 0.62, u) : 0;
      if (on) { b.setAttribute("d", tear(x1, y, 14)); hb.setAttribute("cx", x1 - 5); hb.setAttribute("cy", y - 2); }
    };
  },
});
