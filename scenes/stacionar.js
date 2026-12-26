// Стационар: собака жмёт кнопку вызова, приходит кошка, собака показывает на подушку, кошка взбивает её и уходит. И снова кнопка.
vetScene({
  T: 13,
  eyes: [
    { c: [709.5, 333], r: [8.6, 9.6], tilt: 0.05, up: [2, 19], lid: "lid.x", look: "look*vec2(.55,1.)" },
    { c: [789, 346], r: [17.5, 10], tilt: 0.05, up: [0, 20], lid: "lid.y", look: "look" },
  ],
  glsl: `vec3 cat(vec3 col,sampler2D m,vec2 q,float lid){vec2 t=(q-vec2(930.,260.))/vec2(510.,630.);if(t.x<.003||t.x>.997||t.y<.003||t.y>.997)return col;
  vec3 k=texture2D(m,vec2(t.x,t.y*.5)).rgb;
  if(lid>.01)for(int i=0;i<2;i++){vec2 c=i==0?vec2(1130.,394.):vec2(1182.,406.),r=i==0?vec2(12.,12.):vec2(20.,13.);vec2 d=q-c;d.y-=d.x*.16;float l=length(d/r),e=mix(-r.y*1.1,r.y*.7,lid);
    vec2 v=(q-vec2(0.,26.)-vec2(930.,260.))/vec2(510.,630.);k=mix(k,vec3(.60,.57,.56)+.25*(texture2D(m,vec2(v.x,v.y*.5)).rgb-.55),(1.-smoothstep(e-.8,e+.8,d.y))*(1.-smoothstep(.95,1.15,l)));k=mix(k,vec3(.13,.11,.11),(1.-smoothstep(.8,2.2,abs(d.y-e)))*(1.-smoothstep(.85,1.05,l)));}
  return mix(col,k,smoothstep(.04,.96,texture2D(m,vec2(t.x,.5+t.y*.5)).r));}`,
  warp: `q+=spin(p,vec2(800.,475.),head)*a.r;q.y+=breath*b.g;
q+=spin(p,vec2(645.,500.),press)*a.g*(1.-point)*(1.-b.r);
vec2 pc=p-vec2(935.,520.);q-=pc*puff.x*a.b;q.y+=puff.y*a.b;`,
  paint: `vec2 t=(q-vec2(470.,440.))/vec2(460.,220.);if(point>.005&&t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){vec2 e=min(t,1.-t)*vec2(460.,220.);vec3 k=texture2D(m3,t).rgb;col=mix(col,k,point*smoothstep(1.,10.,min(e.x,e.y)));}
// кнопка светится, от неё идут дуги звонка
vec2 bd=(p-vec2(533.,549.))/vec2(46.,20.);col+=vec3(.42,.10,.05)*glow*exp(-dot(bd,bd)*1.1)*smoothstep(.12,.4,col.r-col.b);
vec2 rd=p-vec2(533.,520.);float rl=length(rd),ra=abs(atan(rd.x,-rd.y));for(int i=0;i<3;i++){float r=ring.x+float(i)*24.,k=ring.y*(1.-smoothstep(120.,190.,r))*smoothstep(62.,80.,r)*(1.-smoothstep(.55,.72,ra));col=mix(col,vec3(.93,.20,.16),k*(1.-smoothstep(2.4,4.2,abs(rl-r))));}
// кошка
if(pose.x>.5){vec2 k=p-vec2(cat_.x,cat_.y);if(cat_.z<0.)k.x=2.*1140.-k.x;k=turn(k,vec2(1140.,870.),cat_.w);vec2 s=(p-vec2(1135.+cat_.x,872.))/vec2(82.,9.);col=mix(col,col*.5,.7*exp(-dot(s,s)*1.5)*step(col.r,.25));
  if(pose.y<.5)col=cat(col,m4,k,clid);else if(pose.y<1.5)col=cat(col,m5,k,clid);else col=cat(col,m6,k,0.);}
// подушку взбивают: штрихи
for(int i=0;i<4;i++){float a=-2.05+float(i)*.28,u=fluff.x;vec2 d=turn(p-vec2(992.,452.),vec2(0.),a);col=mix(col,vec3(.36,.56,.74),fluff.y*(1.-smoothstep(1.6,3.2,abs(d.y)))*smoothstep(84.+u*22.,90.+u*22.,d.x)*(1.-smoothstep(104.+u*32.,110.+u*32.,d.x)));}`,
  frame: (c, { w, key, blink, slow, pulse, ease }) => {
    const IN = 1.7, OUT = 8.5, far = 480, wi = ease(IN, IN + 0.2, c) * (1 - ease(IN + 1.75, IN + 1.95, c)), wo = ease(OUT, OUT + 0.15, c);
    const lin = (a, b) => Math.max(0, Math.min(1, (c - a) / (b - a))), a1 = lin(IN, IN + 1.95), a2 = lin(OUT, OUT + 1.85), walk = (c > IN && c < IN + 1.95) || (c > OUT && c < OUT + 1.9);
    const x = c < 6 ? far * (1 - a1 * (1.15 - 0.15 * a1)) : far * a2 * (0.75 + 0.25 * a2), st = c * 3.3, step = walk && Math.floor(st * 2) % 2 === 0 ? 1 : 0, bob = walk ? -7 * Math.abs(Math.sin(st * Math.PI)) : 0;
    const fl = c > 5.35 && c < 7.75, beat = fl ? Math.max(0, Math.sin((c - 5.45) * 8.6)) * ease(5.4, 5.6, c) * (1 - ease(7.4, 7.7, c)) : 0;
    const pr = pulse(c, 0.42, 0.16, 0.04, 0.09) + pulse(c, 0.85, 0.14, 0.04, 0.09) + 0.8 * pulse(c, 1.25, 0.12, 0.04, 0.08), dn = pulse(c, 0.70, 0.04, 0.06, 0.1) + pulse(c, 1.1, 0.04, 0.06, 0.1) + pulse(c, 1.47, 0.04, 0.06, 0.12);
    const pt = ease(3.95, 4.12, c) * (1 - ease(5.2, 5.36, c)), rt = c < 0.7 ? 9 : c < 1.1 ? c - 0.7 : c < 1.47 ? c - 1.1 : c - 1.47;
    const bliss = ease(5.7, 6.2, c) * (1 - ease(8.2, 8.6, c)), peek = ease(10.7, 10.95, c);
    return {
      head: [0.010 * w(c, 2) - 0.022 * pulse(c, 0.3, 0.3, 1.1, 0.3) + 0.03 * pulse(c, 3.6, 0.4, 1.4, 0.4) + 0.02 * bliss * Math.sin(c * 4.3) - 0.03 * pulse(c, 10.9, 0.4, 0.9, 0.5) + 0.018 * pt * Math.sin(c * 13)],
      breath: [2.2 * w(c, 4)], press: [0.11 * pr - 0.025 * dn], point: [pt],
      puff: [0.045 * beat + 0.02 * pulse(c, 7.7, 0.1, 0.05, 0.4), 5 * beat],
      glow: [Math.min(1, dn + 0.5 * pulse(c, 1.5, 0.1, 0.6, 0.4))],
      ring: [62 + 150 * Math.min(1, rt / 0.75), rt < 0.75 ? 1 - ease(0.45, 0.75, rt) : 0],
      pose: [(c > IN && c < OUT + 1.9) ? 1 : 0, fl ? 2 : step], cat_: [x, bob + (walk ? 0 : 1.2 * w(c, 6)), c > OUT ? -1 : 1, walk ? 0.022 * Math.sin(st * Math.PI) : fl ? -0.014 * beat : -0.012 * pulse(c, 4.3, 0.3, 0.3, 0.3)],
      clid: [Math.max(blink(c, 3.85, 8.05), slow(c, 4.35))],
      fluff: [beat, ease(0.15, 0.5, beat)],
      look: [5 * pulse(c, 2.6, 0.3, 2.6, 0.3) + 4 * pulse(c, 8.7, 0.3, 0.7, 0.3) - 3.4 * pulse(c, 11.35, 0.25, 0.6, 0.25) - 3 * pulse(c, 0.25, 0.15, 1.2, 0.2), 1.5 * pulse(c, 11.35, 0.25, 0.6, 0.25) + 1.6 * pulse(c, 0.25, 0.15, 1.2, 0.2)],
      lid: [Math.max(blink(c, 2.1, 12.4), 0.97 * bliss, 0.97 * ease(9.9, 10.2, c) * (1 - ease(11.0, 11.2, c))), Math.max(blink(c, 2.1, 5, 12.4), 0.97 * bliss, 0.97 * ease(9.9, 10.2, c) * (1 - peek))],
    };
  },
});
