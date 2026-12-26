// Герпетология: оба в чешуе. Муха садится кошке на макушку, дразнит собаку, та выстреливает языком, как хамелеон, и жуёт.
vetScene({
  T: 15,
  eyes: [
    { c: [535.3, 263.5], r: [12.6, 11], tilt: 0.05, up: [0, 20], lid: "lid.x", look: "look.xy" },
    { c: [600, 251.4], r: [6.2, 11], tilt: 0.1, up: [-2, 20], lid: "lid.y", look: "look2*vec2(.6,1.)" },
    { c: [1024.5, 329.2], r: [14, 11.3], tilt: 0.12, up: [0, 21], lid: "lid.z", look: "look.zw", cat: 1 },
    { c: [1098, 329.2], r: [14, 11.3], tilt: -0.12, up: [0, 21], lid: "lid.z", look: "look.zw", cat: 1 },
  ],
  glsl: `vec3 bug(vec3 col,vec2 p,vec3 f,float fl){if(f.z<.05)return col;vec2 d=(p-f.xy)/f.z;if(dot(d,d)>2500.)return col;float e=1.2/f.z;
  for(int i=0;i<2;i++){float k=float(i);vec2 w=turn(d-vec2(3.+k*4.,-7.),vec2(0.),(k<.5?-.95:-.25)+fl*(k<.5?.42:-.42));w=(w-vec2(13.,0.))/vec2(15.,6.6);float l=length(w);
    col=mix(col,mix(vec3(.93,.98,1.),vec3(.30,.42,.55),smoothstep(.74,.92,l)),(1.-smoothstep(1.-e*.12,1.+e*.12,l))*.82);}
  float g=smoothstep(.9,.1,length((d-vec2(6.,-4.))/vec2(12.,6.)));float l=length((d-vec2(6.,1.))/vec2(15.,9.5));
  col=mix(col,mix(vec3(.10,.13,.20),vec3(.20,.52,.50),g),1.-smoothstep(1.-e*.09,1.+e*.09,l));
  l=length(d-vec2(-9.5,1.));col=mix(col,vec3(.13,.15,.21),1.-smoothstep(8.-e,8.+e,l));
  l=length(d-vec2(-12.5,-1.));col=mix(col,vec3(.80,.16,.13),1.-smoothstep(5.-e,5.+e,l));l=length(d-vec2(-14.,-2.8));return mix(col,vec3(1.,.8,.75),1.-smoothstep(1.2,1.2+e,l));}
vec3 lick(vec3 col,vec2 p,vec2 a,vec2 b,float sag){vec2 v=b-a;float L=length(v);if(L<16.)return col;v/=L;vec2 d=p-a;float x=dot(d,v),s=clamp(x/L,0.,1.),y=d.y*v.x-d.x*v.y-sag*4.*s*(1.-s),
  w=mix(14.,7.,smoothstep(0.,.35,s))+8.5*exp(-(x-L+6.)*(x-L+6.)/260.);
  float o=x<0.?length(vec2(x,y))-w:x>L?length(vec2((x-L)*1.4,y))-w:abs(y)-w;
  vec3 c=mix(vec3(.93,.46,.50),vec3(.74,.26,.33),smoothstep(-.3,1.,y/w));c=mix(c,vec3(1.,.80,.80),.75*exp(-pow((y/w+.42)/.17,2.)));c=mix(c,vec3(.55,.15,.22),smoothstep(-3.2,-.6,o));
  return mix(col,c,(1.-smoothstep(-.8,.8,o))*smoothstep(-8.,8.,x));}`,
  warp: `q+=spin(p,vec2(490.,412.),rot.x)*a.r;q+=spin(p,vec2(1062.,415.),rot.y)*a.g;q+=spin(p,vec2(262.,856.),rot.z)*a.b*smoothstep(4.,60.,distance(p,vec2(262.,856.)));
q+=spin(p,vec2(1236.,846.),rot.w)*b.r*smoothstep(4.,70.,distance(p,vec2(1236.,846.)));q.y+=breath*b.g;
q+=vec2(chew.y,chew.x)*b.b*smoothstep(338.,368.,p.y+(p.x-560.)*.16);q+=gaze(q,vec2(528.,gulp.x),vec2(46.,34.),vec2(gulp.y,0.));`,
  paint: `if(open>.001){vec2 t=(q-vec2(480.,290.))/vec2(210.,180.);if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.)col=mix(col,texture2D(m3,t).rgb,texture2D(m2,q/S).b*open);}
// перелив чешуи: косая волна проходит по обоим, халаты и фон не трогает
float sc=texture2D(m4,q/S).r;float bd=p.x*.75+p.y*.66-wave,bw=exp(-bd*bd/9000.);
vec3 ir=.5+.5*cos(6.283*(bd*.0032+vec3(.05,.38,.68)));col=mix(col,col*(.75+ir*1.0)+ir*.07,bw*sc*.62);
col=lick(col,p,ton.xy,ton.zw,sag);col=bug(col,p,fly,flap);
if(wing.z>0.){vec2 d=turn(p-wing.xy,vec2(0.),wing.w)/vec2(15.,6.6);float l=length(d);col=mix(col,mix(vec3(.93,.98,1.),vec3(.30,.42,.55),smoothstep(.74,.92,l)),(1.-smoothstep(.92,1.06,l))*.85*wing.z);}
col=mix(col,vec3(1.),star(p,spark.xy,spark.z,.4));`,
  frame: (c, { w, key, blink, slow, pulse, ease }) => {
    const HIT = 7.62, AIM = [838, 279], base = [581, 386];
    const X = [[0, 1640], [0.7, 1640], [1.6, 1290], [2.2, 1175], [2.9, 985], [3.5, 1062], [4.6, 1062], [5.1, 905], [5.7, 748], [6.3, 905], [6.9, AIM[0]], [15, AIM[0]]], Y = [[0, 90], [0.7, 90], [1.6, 235], [2.2, 150], [2.9, 175], [3.5, 247], [4.6, 247], [5.1, 160], [5.7, 232], [6.3, 345], [6.9, AIM[1]], [15, AIM[1]]];
    const sit = ease(3.35, 3.55, c) * (1 - ease(4.6, 4.75, c)), jit = (1 - sit) * (c < HIT ? 1 : 0);
    let fx = key(c, X) + jit * (7 * w(c, 47) + 5 * w(c, 31)), fy = key(c, Y) + jit * (8 * w(c, 38, 0.2) + 4 * w(c, 61));
    const out = ease(HIT - 0.13, HIT, c), back = ease(HIT + 0.05, HIT + 0.36, c), ext = out * (1 - back), tip = [base[0] + (fx - base[0]) * ext, base[1] + (fy - base[1]) * ext];
    if (c >= HIT) { fx = tip[0]; fy = tip[1]; }
    const alive = c < HIT + 0.3 ? 1.28 * (1 - 0.35 * back) : 0;
    const seen = ease(4.6, 5, c) * (1 - ease(HIT, HIT + 0.3, c)), at = (x, y, m) => { const dx = fx - x, dy = fy - y, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 60); return [dx / l * m * k, dy / l * m * k]; };
    const l1 = at(535, 263, 3.6), l2 = at(1062, 330, 4.4), cw = ease(1, 1.5, c) * (1 - ease(5.2, 5.8, c)), stare = pulse(c, HIT + 0.1, 0.15, 3, 0.6);
    const munch = ease(8.15, 8.3, c) * (1 - ease(9.9, 10.1, c)), ch = munch * (0.5 - 0.5 * Math.cos((c - 8.15) * 15)), gl = pulse(c, 10.2, 0.2, 0.45, 0.25);
    const wt = c - 11.1;  // крылышко мухи выпадает изо рта
    return {
      rot: [0.01 * w(c, 2) + 0.035 * pulse(c, 7.05, 0.35, 0.05, 0.1) * -1 + 0.05 * pulse(c, HIT - 0.13, 0.1, 0.1, 0.3) - 0.05 * gl, 0.01 * w(c, 2, 0.3) - 0.03 * stare + 0.02 * sit * w(c, 30), 0.1 * w(c, 4), 0.12 * w(c, 5) + 0.05 * w(c, 11)],
      breath: [2.6 * w(c, 4)],
      chew: [-9 * ch, 3 * munch * Math.sin((c - 8.15) * 7.5)],
      gulp: [400 + 130 * ease(10.2, 11, c), -9 * pulse(c, 10.2, 0.2, 0.4, 0.25)],
      open: [ease(HIT - 0.26, HIT - 0.14, c) * (1 - ease(HIT + 0.36, HIT + 0.5, c))],
      look: [l1[0] * seen + 1.2 * stare, l1[1] * seen, l2[0] * cw - 4.6 * stare, l2[1] * cw + 0.6 * stare],
      look2: [seen ? l1[0] * seen : -3 * pulse(c, 2.2, 0.3, 1, 0.3), seen ? l1[1] * seen : 2.2 * pulse(c, 2.2, 0.3, 1, 0.3)],
      lid: [Math.max(blink(c, 0.6, 3.1, 12.6), 0.75 * gl, 0.42 * munch), Math.max(blink(c, 0.6, 5.3, 12.6), 0.75 * gl, 0.42 * munch), Math.max(blink(c, 1.8, 4.75, 8.4, 8.8, 13.6), slow(c, 11.6), 0.35 * sit * (1 - ease(4.2, 4.5, c)))],
      fly: [fx, fy, alive], flap: [sit > 0.5 ? 0.25 * Math.max(0, w(c, 60)) : Math.sin(c * 95)],
      ton: [...base, ...tip], sag: [ext * (-6 + 16 * back * Math.sin(c * 40))],
      spark: [AIM[0], AIM[1], 46 * pulse(c, HIT - 0.02, 0.05, 0.03, 0.2)],
      wing: [652 + 20 * Math.sin(wt * 3.4), 350 + 118 * Math.max(0, wt), wt > 0 ? ease(0, 0.2, wt) * (1 - ease(2.4, 3, wt)) : 0, 0.5 + 0.9 * Math.sin(wt * 3.4 + 0.8)],
      wave: [ease(0, 1, ((c / 7.5) % 1)) * 2600 - 300],
    };
  },
});
