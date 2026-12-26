// Ритуальные услуги: чёрные костюмы и очки. У собаки из-под очков проступает слеза и скатывается по щеке, кошка молча похлопывает её по плечу.
vetScene({
  T: 15,
  glsl: `float lens(vec2 q,vec2 c,vec2 r){vec2 d=abs((q-c)/r);return 1.-smoothstep(.93,1.03,pow(pow(d.x,2.6)+pow(d.y,2.6),1./2.6));}
// слеза: капля радиуса r с вытянутым хвостиком, внутри преломление и блик; видна только ниже кромки очков rim
vec3 tear(vec3 col,vec2 q,vec2 c,float r,float len,float op,vec2 rim){if(op<.01||r<.5)return col;vec2 d=q-c;float t=clamp(-d.y/(r*len),0.,1.),w=d.y>0.?sqrt(max(0.,r*r-d.y*d.y)):r*pow(1.-t,.75)*(1.+.25*t);
  if(d.y>r+2.||d.y<-r*len-2.)return col;float o=d.y>0.?length(d)-r:abs(d.x)-w;float al=(1.-smoothstep(-.7,1.,o))*op*smoothstep(-1.,1.5,q.y-rim.y+.015*(q.x-rim.x)*(q.x-rim.x));
  vec3 c0=texture2D(img,(c-d*.55+vec2(0.,-6.))/S).rgb;float u=d.x/max(w,.5);c0=mix(c0*1.06,vec3(.70,.91,1.),.74);c0=mix(c0,vec3(.32,.60,.80),smoothstep(.45,1.,abs(u))*.62);
  c0=mix(c0,vec3(1.),.6*(1.-smoothstep(.15,.95,length((d-vec2(r*.25,r*.42))/(r*.6)))));vec2 h=(d-vec2(-r*.34,-r*.18))/vec2(r*.22,r*.36);c0=mix(c0,vec3(1.),1.-smoothstep(.6,1.2,length(h)));
  return mix(col,c0,al);}
float wet(vec2 q,vec4 s,float w){vec2 v=s.zw-s.xy,d=q-s.xy;float t=clamp(dot(d,v)/max(dot(v,v),1.),0.,1.);return 1.-smoothstep(w*.4,w,length(d-v*t));}`,
  warp: `q+=spin(p,vec2(640.,440.),rot.x)*a.r;q+=spin(p,vec2(938.,452.),rot.y)*a.g;q+=spin(p,vec2(880.,520.),rot.z)*a.b;q.y+=drop*a.r;
q+=spin(p,vec2(395.,846.),tail.x)*b.r*smoothstep(4.,70.,distance(p,vec2(395.,846.)));q+=spin(p,vec2(1100.,836.),tail.y)*b.g*smoothstep(4.,60.,distance(p,vec2(1100.,836.)));q.y+=breath*b.b;`,
  paint: `float L=max(max(lens(q,vec2(611.5,285.),vec2(33.,28.)),lens(q,vec2(700.,280.),vec2(31.,26.)))*step(q.x,800.),max(lens(q,vec2(893.5,348.),vec2(28.5,24.)),lens(q,vec2(971.5,348.),vec2(28.5,24.))));
if(L>.01){float s=q.x*.8-q.y*.6,k=q.x<800.?gl.x:gl.y,b=exp(-pow((s-k)/11.,2.))+.55*exp(-pow((s-k-27.)/5.,2.));col=mix(col,vec3(.80,.93,1.),L*b*.62);
  vec2 y=q-(q.x<655.?vec2(611.5,263.):q.x<800.?vec2(700.,258.):q.x<932.?vec2(893.5,330.):vec2(971.5,330.));col=mix(col,vec3(.45,.62,.72),L*.30*exp(-dot(y/vec2(24.,9.),y/vec2(24.,9.))));}
col=mix(col,col*vec3(.80,.77,.76)+vec3(.05,.08,.10),.55*trail.x*wet(q,vec4(596.,308.,t1.xy),5.5)*step(313.,q.y));col=mix(col,col*vec3(.80,.77,.76)+vec3(.05,.08,.10),.5*trail.y*wet(q,vec4(716.,300.,t2.xy),4.5)*step(306.,q.y));
col=tear(col,q,t1.xy,t1.z,2.3,t1.w,vec2(610.,313.2));col=tear(col,q,t2.xy,t2.z,2.2,t2.w,vec2(702.,307.));col=tear(col,p,t3.xy,t3.z,2.5,t3.w,vec2(590.,0.));
col=mix(col,vec3(1.),star(q,sp.xy,sp.z,.3));`,
  frame: (c, { w, key, pulse, ease }) => {
    // слеза 1: набухает 1,5–3, катится до 5,6, срывается; слеза 2 с другой стороны, поменьше
    const y1 = key(c, [[0, 306], [1.5, 306], [3, 322], [3.7, 325], [4.5, 356], [4.9, 360], [5.6, 398], [15, 398]]), x1 = 597 - 7 * Math.sin(Math.max(0, y1 - 322) / 76 * 1.9), r1 = 5 + 5 * ease(1.5, 3.2, c), on1 = ease(1.5, 1.8, c) * (1 - ease(5.58, 5.66, c));
    const y2 = key(c, [[0, 298], [7.4, 298], [8.7, 313], [9.3, 316], [10.6, 352], [15, 352]]), x2 = 716 + 3 * Math.sin((y2 - 313) / 40), on2 = ease(7.4, 7.7, c) * (1 - ease(10.7, 11.5, c));
    const f = c - 5.62, sob = pulse(c, 1.1, 0.25, 0.1, 0.4) + pulse(c, 6.9, 0.2, 0.05, 0.25) + 0.8 * pulse(c, 7.35, 0.2, 0.05, 0.4), bow = pulse(c, 2.6, 1.4, 4.2, 2.2);
    const pat = [5.9, 6.5, 7.1, 11.6, 12.2].reduce((s, t) => s + pulse(c, t, 0.2, 0.02, 0.17), 0), turn = pulse(c, 4.6, 0.6, 3.2, 0.9);
    return {
      rot: [0.008 * w(c, 3) + 0.03 * bow + 0.012 * sob, 0.008 * w(c, 3, 0.3) - 0.045 * turn + 0.02 * pulse(c, 12.6, 0.4, 0.2, 0.5), 0.055 * pat],
      drop: [-5 * bow + 5 * sob], breath: [2.4 * w(c, 4) + 3 * sob],
      tail: [0.05 * w(c, 3), 0.09 * w(c, 4) + 0.04 * w(c, 7)],
      t1: [x1, y1, r1, on1], t2: [x2, y2, 4 + 3.4 * ease(7.4, 9, c), on2],
      t3: [591, 399 + 330 * Math.max(0, f) ** 2, 9.4, f > 0 ? 1 - ease(0.34, 0.5, f) : 0],
      trail: [ease(3.7, 4.2, c) * (1 - ease(8, 10.5, c)), ease(9.3, 9.8, c) * (1 - ease(12, 14, c))],
      gl: [key(c, [[0, 200], [0.3, 200], [1.3, 460], [9.9, 460], [9.91, 200], [11.2, 460], [15, 460]]), key(c, [[0, 420], [3.2, 420], [4.4, 680], [12.7, 680], [12.71, 420], [13.9, 680], [15, 680]])],
      sp: [x1 - 3, y1 - 2, 30 * Math.max(pulse(c, 3.05, 0.2, 0.05, 0.4), 0.8 * pulse(c, 4.6, 0.15, 0.05, 0.3))],
    };
  },
});
