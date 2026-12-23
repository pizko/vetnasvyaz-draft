// Дерматология и эндокринология: собака покрывается разноцветными пятнами, как хамелеон, кошка сверяется с веером-палитрой и выдвигает подходящую карточку.
// границы карточек веера: внешняя и внутренняя точки
const EDGE = [[676.7, 391.7, 834.3, 478.3], [702.3, 347.3, 836.7, 475], [739, 314, 838.3, 468.3], [781, 289.3, 841, 460.7], [825.7, 278.3, 842.3, 458.3], [870.7, 277.3, 847.3, 455], [914, 287.7, 853.3, 452.3], [955, 310, 859.3, 452.7], [988.3, 339.3, 886.7, 460.7]];
vetScene({
  T: 14,
  eyes: [
    { c: [531.5, 291.5], r: [14, 10.8], tilt: 0.05, up: [0, 21], lid: "lid.x", look: "look.xy" },
    { c: [596.7, 277.3], r: [6.8, 10], tilt: 0.1, up: [0, 20], lid: "lid.x", look: "look.xy*vec2(.5,1.)" },
    { c: [1028.5, 318.7], r: [8.3, 10], tilt: 0.1, up: [0, 19], lid: "lid.y", look: "look.zw*vec2(.6,1.)", cat: 1 },
    { c: [1083, 323.5], r: [14, 10], tilt: -0.15, up: [0, 19], lid: "lid.y", look: "look.zw", cat: 1 },
  ],
  glsl: `const vec2 FB=vec2(845.,468.);
float h1(float n){return fract(sin(n*91.7)*4375.85);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(h1(n),h1(n+1.),f.x),mix(h1(n+57.),h1(n+58.),f.x),f.y);}
vec3 pal(float k){return k<.5?vec3(1.,.36,.33):k<1.5?vec3(1.,.52,.02):k<2.5?vec3(1.,.84,.05):k<3.5?vec3(.16,.75,.33):k<4.5?vec3(.10,.82,.86):k<5.5?vec3(.08,.52,.96):k<6.5?vec3(.52,.36,.84):vec3(1.,.44,.72);}
float side(vec2 q,vec4 l){vec2 a=l.zw-l.xy,b=q-l.xy;return (a.x*b.y-a.y*b.x)/length(a);}
vec2 card(vec2 q){vec2 v=normalize(edge1.xy-edge1.zw+edge2.xy-edge2.zw),s=q-v*lift;float r=length(s-FB);
  return r>75.&&r<197.&&side(s,edge1)<1.&&side(s,edge2)>-1.?-v*lift:vec2(0.);}`,
  warp: `q+=spin(p,vec2(500.,405.),rot.x)*a.r;q+=spin(p,vec2(1090.,395.),rot.y)*a.g;q+=spin(p,vec2(925.,505.),rot.z)*a.b;q+=card(q);
q+=spin(p,vec2(1215.,655.),rot.w*smoothstep(8.,150.,distance(p,vec2(1215.,655.))))*b.r;q.y+=breath*b.g;`,
  paint: `float fur=texture2D(m2,q/S).b;
if(fur>.01&&grow>0.){vec2 u=q/74.+vec2(vn(q*.03),vn(q*.03+19.))*.55,ci=floor(u);float lum=dot(col,vec3(.3,.59,.11));vec3 acc=col;float best=0.;
for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g0=ci+vec2(float(i),float(j));float s=g0.x*7.3+g0.y*31.7+3.,at=h1(s+2.);
  vec2 o=g0+.5+(vec2(h1(s),h1(s+5.))-.5)*.62;float R=(.27+.25*h1(s+9.))*smoothstep(at*.72,at*.72+.28,grow);
  float w=1.-smoothstep(R*.80,R,length(u-o)+(vn(q*vec2(.16,.07))-.5)*.16);
  if(w>best&&R>.03){best=w;float k0=floor(h1(s+13.)*8.),wv=smoothstep(h1(s+21.)*.7,h1(s+21.)*.7+.3,hue.z);
    vec3 A=h1(s+17.+hue.x)<.62?pal(hue.x):pal(mod(k0+hue.x*3.,8.)),B=h1(s+17.+hue.y)<.62?pal(hue.y):pal(mod(k0+hue.y*3.,8.));
    vec3 ink=mix(A,B,wv);acc=mix(ink*(lum*1.42),vec3(1.),smoothstep(.72,1.1,lum)*.22);}}
col=mix(col,min(acc,1.),best*fur*.90);}`,
  frame: (c, { w, blink, slow, pulse, ease }) => {
    // четыре сверки с палитрой: синий, коралловый, зелёный, фиолетовый
    const at = [2.6, 5, 7.4, 9.6], cards = [5, 0, 3, 6];
    let i = 0; while (i < 3 && c >= at[i + 1] - 0.1) i++;
    const check = Math.max(...at.map((x) => pulse(c, x, 0.4, 0.75, 0.35))), up = pulse(c, at[i], 0.35, 1.5, 0.3), self = Math.max(pulse(c, 0.9, 0.5, 0.9, 0.5), pulse(c, 8.5, 0.4, 0.6, 0.4));
    const nod = pulse(c, 11.3, 0.3, 0.3, 0.4);
    return {
      rot: [0.01 * w(c, 2) + 0.055 * self, 0.01 * w(c, 2, 0.3) - 0.05 * check + 0.06 * nod, 0.016 * w(c, 3) + 0.035 * check, 0.09 * w(c, 4) + 0.03 * w(c, 7)],
      breath: [3 * w(c, 4)],
      lid: [Math.max(blink(c, 0.6, 3.1, 6.3, 8.2, 12.6), 0), Math.max(blink(c, 1.7, 4.4, 9.3), slow(c, 11.4))],
      look: [1 * (1 - self) - 3.6 * self, 0.4 + 3 * self, -1.2 - 2.4 * check, 3.2 * check - 0.4],
      edge1: EDGE[cards[i]], edge2: EDGE[cards[i] + 1], lift: [21 * up],
      grow: [ease(0.7, 3.4, c) * (1 - ease(11.9, 13.6, c))],
      hue: [cards[Math.max(0, i - 1)], cards[i], i ? ease(at[i] + 0.2, at[i] + 1.5, c) : 1],
    };
  },
});
