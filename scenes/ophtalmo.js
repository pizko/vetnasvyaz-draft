// Офтальмология: кошка светит собаке в глаз, луч выходит из другого уха. Кошка обегает собаку и удивлённо заглядывает в ухо, а оттуда всё ещё светит.
vetScene({
  T: 16,
  eyes: [
    { c: [620.3, 255.2], r: [11.8, 11.2], tilt: 0.05, up: [0, 21], lid: "lid.x", look: "look.xy" },
    { c: [695.7, 255.5], r: [11.8, 11.2], tilt: -0.05, up: [0, 21], lid: "lid.y", look: "look.xy" },
  ],
  glsl: `vec3 lefty(vec2 q){return texture2D(m5,(q-vec2(128.,180.))/vec2(384.,720.)).rgb;}
vec3 lidB(vec3 col,vec2 q,vec2 c,vec2 r,float tilt,float k){vec2 d=q-c;d.y-=d.x*tilt;float l=length(d/r),e=mix(-r.y*1.1,r.y*.75,k)+(1.-d.x*d.x/(r.x*r.x))*2.*k;
  col=mix(col,lefty(q-vec2(0.,26.)),(1.-smoothstep(e-.8,e+.8,d.y))*(1.-smoothstep(1.,1.4,l))*step(.01,k));
  return mix(col,vec3(.16,.14,.13),(1.-smoothstep(.7,2.,abs(d.y-e)))*(1.-smoothstep(.85,1.1,l))*smoothstep(0.,.3,k)*.75);}
// положение кошки: m = сдвиг x, сдвиг y, разворот (1…-1), наклон; o — точка опоры
vec2 place(vec2 p,vec4 m,vec2 o){vec2 q=turn(p-m.xy,o,m.w);float f=abs(m.z)<.06?.06:m.z;q.x=o.x+(q.x-o.x)/f;return q;}
vec3 right(vec3 k,vec2 p){vec2 q=place(p,ma,vec2(1035.,755.));if(q.x<770.||q.x>1245.||q.y<130.||q.y>830.)return k;
  vec3 z=texture2D(m1,q/S).rgb;vec2 u=q;u+=spin(q,vec2(1040.,350.),ha.x)*z.g+spin(q,vec2(1140.,600.),ha.y*smoothstep(8.,150.,distance(q,vec2(1140.,600.))))*z.b;
  float a=texture2D(m3,u/S).r;if(a<.004)return k;vec2 g=u+gaze(u,vec2(971.6,259.),vec2(6.,9.),la*vec2(.6,1.))+gaze(u,vec2(1014.6,264.6),vec2(12.,9.),la);vec3 c=texture2D(img,g/S).rgb;
  c=eye(c,u,vec2(971.6,259.),vec2(7.,10.3),.1,vec2(4.,19.),lid.z,vec3(.16,.14,.13));c=eye(c,u,vec2(1014.6,264.6),vec2(14.,10.3),-.2,vec2(0.,19.),lid.z,vec3(.16,.14,.13));
  return mix(k,c,a);}
vec3 left(vec3 k,vec2 p){vec2 q=place(p,mb,vec2(300.,860.));if(q.x<130.||q.x>510.||q.y<184.||q.y>896.)return k;
  vec3 z=texture2D(m2,q/S).rgb;vec2 u=q;u+=spin(q,vec2(375.,395.),hb.x)*z.g+spin(q,vec2(215.,650.),hb.y*smoothstep(8.,150.,distance(q,vec2(215.,650.))))*z.b*step(q.x,300.);
  float a=texture2D(m3,u/S).g;if(a<.004)return k;vec2 g=u+gaze(u,vec2(412.5,305.5),vec2(12.,13.),lb)+gaze(u,vec2(452.7,293.),vec2(6.,11.),lb*vec2(.6,1.));vec3 c=lefty(g);
  c=lidB(c,u,vec2(412.5,305.5),vec2(14.5,14.8),.1,lid.w);c=lidB(c,u,vec2(452.7,293.),vec2(7.5,12.8),.25,lid.w);
  vec2 d=(q-vec2(480.,300.))/vec2(150.,125.);float s=exp(-dot(d,d)*1.3)*glow.z;c=mix(c,min(c*vec3(1.32,1.22,.82)+vec3(.14,.11,0.),1.),s);
  return mix(k,c,a);}
float cone(vec2 p,vec2 a,vec2 b,float w0,float w1){vec2 v=b-a;float L=length(v);v/=L;vec2 d=p-a;float x=dot(d,v)/L,y=abs(d.x*v.y-d.y*v.x),w=mix(w0,w1,x);
  return smoothstep(-.01,.03,x)*(1.-smoothstep(.45,1.,x))*(1.-smoothstep(w*.45,w,y));}`,
  warp: `q+=spin(p,vec2(655.,405.),rot.x)*a.r;q+=spin(p,vec2(590.,225.),rot.y)*b.r;q.y+=breath*b.b*step(500.,p.x);`,
  paint: `vec3 k=texture2D(m4,uv).rgb;const vec3 LT=vec3(1.,.93,.42);
float out_=cone(p,vec2(566.,292.),vec2(566.-glow.w,292.-glow.w*.12),16.,16.+glow.w*.26)*glow.y;
k=mix(k,LT,out_*.85);k=right(k,p);k=left(k,p);k=mix(k,LT,out_*.22);
float F=texture2D(m3,q/S).b;k=mix(k,col,F);
vec2 e=q-vec2(538.,292.);k=mix(k,vec3(1.,.95,.60),F*glow.y*.62*exp(-dot(e,e)/900.));
vec2 v=p-vec2(784.,267.);float bx=-v.x/84.,by=abs(v.y+bx*12.),bw=mix(5.,11.,bx);
float in_=smoothstep(0.,.04,bx)*(1.-smoothstep(.9,1.08,bx))*(1.-smoothstep(bw*.55,bw,by))*glow.x;k=mix(k,vec3(1.,.96,.58),in_*.78);
e=q-vec2(695.7,255.5);k=mix(k,vec3(1.,.97,.72),glow.x*.85*exp(-dot(e,e)/130.));
k=mix(k,vec3(1.),star(p,vec2(784.,267.),34.*glow.x,.2)*.9);k=mix(k,vec3(1.,.99,.85),star(p,vec2(533.,290.),spark,.3));
col=k;`,
  frame: (c, { w, key, blink, slow, pulse, ease }) => {
    const on = c < 3.5 ? ease(0.9, 0.98, c) * (1 - ease(3.35, 3.42, c)) : 0;
    const flick = c > 9.3 && c < 10.1 ? (Math.sin(c * 47) > -0.1 ? 1 : 0.15) : 1, ear = ease(1.15, 1.3, c) * (1 - ease(10, 10.1, c)) * flick * (0.93 + 0.07 * w(c, 48));
    const run = (t) => -26 * Math.abs(Math.sin(t * 13));  // бег вприпрыжку
    // правая кошка: стоит, бежит вправо за край, возвращается
    const go = c < 8 ? ease(3.5, 4.75, c) : 1 - ease(12.5, 13.6, c), moving = go > 0.004 && go < 0.996 ? 1 : 0;
    const ma = [820 * go * go * (c < 8 ? 1 : 1), 96 * ease(0.05, 0.3, go) + run(c) * moving * Math.min(1, go * 12, (1 - go) * 12), c < 8 ? key(c, [[0, 1], [3.45, 1], [3.7, -1], [8, -1]]) : 1, 0.07 * moving * (c < 8 ? 1 : -1) * Math.min(1, go * 8)];
    // левая: вбегает слева, наклоняется к уху, отшатывается, убегает
    const inn = ease(4.7, 5.7, c) * (1 - ease(11.5, 12.6, c)), mv = inn > 0.004 && inn < 0.996 ? 1 : 0, peek = ease(5.9, 6.6, c) * (1 - ease(9.95, 10.2, c)), shock = pulse(c, 10, 0.12, 0.9, 0.5);
    const mb = [-560 * (1 - inn) + 20 * peek - 24 * shock, run(c) * mv * Math.min(1, (1 - inn) * 10, inn * 10), c > 11 ? key(c, [[11, 1], [11.3, 1], [11.55, -1], [16, -1]]) : 1, 0.05 * peek * (0.9 + 0.1 * w(c, 9)) - 0.05 * shock + 0.05 * mv];
    const notice = pulse(c, 2.1, 0.35, 0.9, 0.2), here = ease(5.2, 5.8, c) * (1 - ease(11.2, 11.8, c));
    return {
      rot: [0.01 * w(c, 2) + 0.02 * on - 0.035 * here * (1 - peek * 0.4), 0.17 * ear + 0.02 * ear * w(c, 32)],
      breath: [2.4 * w(c, 4)],
      ma, mb,
      ha: [0.01 * w(c, 2, 0.2) + 0.06 * notice, 0.08 * w(c, 4) + 0.04 * w(c, 9)],
      hb: [0.012 * w(c, 3) + 0.05 * peek * w(c, 5) - 0.03 * shock, 0.09 * w(c, 5) + 0.05 * w(c, 11)],
      la: [-1.6 * notice, 0.8 * notice + 0.4 * w(c, 3)],
      lb: [2.4 * peek + 1.5 * peek * w(c, 8) - 2 * shock, 0.8 * w(c, 6) * peek],
      lid: [Math.max(blink(c, 0.5, 4.4, 8.3, 13.2), 0.2 * on), Math.max(blink(c, 0.5, 4.4, 8.3, 13.2), 0.42 * on, 0.9 * pulse(c, 0.95, 0.08, 0.12, 0.25)), Math.max(blink(c, 0.7, 2.35, 2.75, 14.8), slow(c, 15)), blink(c, 7, 7.35, 9.5, 10.35, 10.6)],
      look: [-5 * here * (1 - 0.15 * w(c, 6)) - 2.5 * pulse(c, 1.5, 0.3, 1.2, 0.4) + 3 * pulse(c, 12.7, 0.3, 0.9, 0.5), 0.8 * here],
      glow: [on, ear, ear * ease(5.2, 5.8, c), 470 - 330 * ease(5.0, 5.6, c)],
      spark: [44 * Math.max(pulse(c, 1.2, 0.12, 0.05, 0.4), pulse(c, 10, 0.05, 0.03, 0.2))],
    };
  },
});
