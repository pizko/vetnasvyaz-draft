// УЗИ: луч бегает по экрану, внутри покачивается теннисный мячик; кошка водит датчиком, собака виновато отводит глаза.
vetScene({
  T: 12,
  eyes: [
    { c: [391, 356], r: [14, 11], tilt: 0.05, up: [0, 21], lid: "lid.x", look: "look.xy" },
    { c: [457.8, 343.8], r: [7.5, 10], up: [0, 21], lid: "lid.x", look: "look.xy*vec2(.5,1.)" },
    { c: [1082.8, 356.7], r: [14, 10.5], tilt: 0.05, up: [0, 19], lid: "lid.y", look: "look.zw", cat: 1 },
    { c: [1037.4, 351], r: [7.5, 10], tilt: 0.1, up: [0, 19], lid: "lid.y", look: "look.zw*vec2(.4,1.)", cat: 1 },
  ],
  warp: `q+=spin(p,vec2(395.,475.),rot.x)*a.r;q+=spin(p,vec2(1105.,445.),rot.y)*a.g;
q+=spin(p,vec2(1312.,655.),rot.z*smoothstep(10.,170.,distance(p,vec2(1312.,655.))))*a.b;
q-=probe*b.r;q.y+=breath*b.g;
vec2 bc=vec2(772.7,246.7)+ball.xy;float bd=distance(p,bc),bm=1.-smoothstep(56.,70.,bd);
float scr=step(594.,p.x)*step(p.x,940.)*step(120.,p.y)*step(p.y,334.);
q+=scr*(spin(p,bc,ball.z)-ball.xy)*bm;
q+=scr*(1.-bm)*vec2(1.6*sin(p.y*.05+wave),1.4*sin(p.x*.045-wave));`,
  paint: `vec2 fd=p-vec2(769.8,59.3);float an=atan(fd.x,fd.y),fr=length(fd);
float fan=scr*(1.-smoothstep(.645,.655,abs(an)))*smoothstep(88.,92.,fr)*(1.-smoothstep(262.,268.,fr));
float beh=(an-beam.x)*beam.y;col+=vec3(.42,.72,.80)*fan*(.55*exp(-pow((an-beam.x)*70.,2.))+.20*step(beh,0.)*exp(beh*5.));`,
  frame: (c, { T, w, blink, slow, pulse }) => {
    const oops = pulse(c, 5.2, 0.5, 2, 0.7), s = (c / T * 4) % 1, up = s < 0.5;
    return {
      rot: [0.012 * w(c, 2) - 0.03 * oops, 0.012 * w(c, 2, 0.3) + 0.03 * oops, 0.08 * w(c, 3) + 0.035 * w(c, 7)],
      probe: [4 * w(c, 4), 2.2 * w(c, 4, 0.25)],
      breath: [1.8 * w(c, 4)],
      ball: [5 * w(c, 4, 0.1), 5 * w(c, 8), 0.42 * w(c, 2)],
      wave: [Math.PI * 2 * c / T * 6],
      beam: [(up ? s * 4 - 1 : 3 - s * 4) * 0.64, up ? 1 : -1],
      lid: [Math.max(blink(c, 1.6, 9.9), slow(c, 7.4)), Math.max(blink(c, 2.9, 8.6), slow(c, 4.2))],
      look: [-3.2 * oops, 0.6 * oops, -1.8 * oops, 1.8 * oops],
    };
  },
});
