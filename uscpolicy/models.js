// The five team drawings as small 3D models on a slab. index.html calls models.show(id, fix).
// 'k' runs from 0 (the problem) to 1 (their fix) and every model draws itself from k and the time.
// The flat drawings stay in index.html and show if 3D can't run.
import * as T from './three.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const art = document.getElementById('art'), cv = document.getElementById('mdl');
const HOT = 0xff8a45, ACT = 0x6fa8ff, WHITE = 0xe9edf5, GREY = 0x8794b0, DARK = 0x26324d, INK = 0x111a2e, WARM = 0xffc46b;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const ease = k => (k = clamp(k), k * k * (3 - 2 * k)), part = (k, a, b) => ease((k - a) / (b - a));
const V = (x, y, z) => new T.Vector3(x, y, z);

/* parts */
const mats = {};
const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ??= new T.MeshStandardMaterial({ color: c, roughness: .72, metalness: .04, ...o });
const lit = (c, i = 1) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: .5 });
function put(g, m, x = 0, y = 0, z = 0, parent, cast = true) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent?.add(o); return o }
const box = (p, w, h, d, m, x = 0, y = 0, z = 0, r = .05) => put(new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), typeof m === 'number' ? mat(m) : m, x, y + h / 2, z, p);
const rod = (p, r, h, m, x = 0, y = 0, z = 0, r2 = r) => put(new T.CylinderGeometry(r2, r, h, 24), typeof m === 'number' ? mat(m) : m, x, y + h / 2, z, p);
const ball = (p, r, m, x = 0, y = 0, z = 0) => put(new T.SphereGeometry(r, 24, 18), typeof m === 'number' ? mat(m) : m, x, y, z, p);
const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g };
function bar(p, a, b, r, m) { const d = b.clone().sub(a), o = put(new T.CylinderGeometry(r, r, d.length(), 10), typeof m === 'number' ? mat(m) : m, 0, 0, 0, p); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o }
const line = pts => { const c = new T.CatmullRomCurve3(pts, false, 'catmullrom', .08); return c };
function pic(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.Texture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t }

/* a glowing line: a bright core with pulses running along it, and a soft halo */
const clock = { value: 0 };
function glow(p, curve, c, r = .045, speed = .35) {
  const on = { value: 1 }, len = curve.getLength();
  for (const [k, halo] of [[1, 0], [3.4, 1]]) {
    const m = put(new T.TubeGeometry(curve, Math.ceil(len * 14), r * k, 10), new T.ShaderMaterial({
      uniforms: { t: clock, on, c: { value: new T.Color(c) }, n: { value: Math.max(1, Math.round(len / 1.3)) }, s: { value: speed } }, transparent: true, depthWrite: false, blending: halo ? T.AdditiveBlending : 1,
      vertexShader: 'varying float x,f;void main(){x=uv.x;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));gl_Position=projectionMatrix*p;}',
      fragmentShader: `uniform float t,on,n,s;uniform vec3 c;varying float x,f;void main(){float q=pow(.5+.5*cos(6.2832*(x*n-t*s*2.)),6.);vec3 k=mix(c,vec3(1.),q*.65);float e=smoothstep(on*1.04,on*1.04-.04,x);gl_FragColor=vec4(k,${halo ? 'f*f*(.13+.3*q)' : '1.'}*e);\n#include <colorspace_fragment>\n}`
    }), 0, 0, 0, p, false); m.receiveShadow = false; m.renderOrder = 2 + halo;
  }
  return on; // 0 hides it, 1 draws all of it
}
/* heat rising in soft wavy ribbons */
function heat(p, x, y, z, o) {
  const on = { value: 1 }, g = new T.PlaneGeometry(.34, 1.5, 6, 40); g.translate(0, .75, 0);
  const m = put(g, new T.ShaderMaterial({
    uniforms: { t: clock, on, o: { value: o } }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'uniform float t,o;varying vec2 u;void main(){u=uv;vec3 p=position;p.x+=sin(uv.y*7.-t*2.6+o*5.)*.12*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: 'uniform float t,on,o;varying vec2 u;void main(){float a=smoothstep(1.,.35,abs(u.x-.5)*2.)*smoothstep(0.,.12,u.y)*smoothstep(1.,.3,u.y)*(.62+.38*sin(u.y*9.-t*4.+o*3.));gl_FragColor=vec4(mix(vec3(1.,.72,.38),vec3(1.,.36,.12),u.y),a*on*.95);}'
  }), x, y, z, p, false); m.rotation.y = AZ; m.renderOrder = 4; m.receiveShadow = false; return on;
}

const AZ = .62; // the camera's angle round the model
function slab(g, w = 7.4, d = 4.7) {
  const rr = (w, d, r) => { const s = new T.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s };
  const lay = (w, d, r, h, c, y) => { const e = new T.ExtrudeGeometry(rr(w, d, r), { depth: h, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 10 }); e.rotateX(-Math.PI / 2); put(e, mat(c), 0, y, 0, g) };
  lay(w, d, .45, .2, 0x66738f, -.3); lay(w - .22, d - .22, .36, .04, 0x22314d, -.06);
}
function house(p, x, z, s = 1, turn = 0) {
  const g = group(p, x, 0, z); g.scale.setScalar(s); g.rotation.y = turn; const w = 1.3, d = 1.15, h = .78, top = .55;
  box(g, w + .08, .1, d + .08, GREY, 0, 0, 0, .02); 
  const e = new T.Shape(); e.moveTo(-d / 2, 0); e.lineTo(d / 2, 0); e.lineTo(d / 2, h); e.lineTo(0, h + top); e.lineTo(-d / 2, h); 
  const b = new T.ExtrudeGeometry(e, { depth: w, bevelEnabled: false }); b.rotateY(Math.PI / 2); b.translate(-w / 2, 0, 0); put(b, mat(WHITE), 0, .06, 0, g);
  const L = Math.hypot(d / 2, top) + .17, a = Math.atan2(top, d / 2);
  for (const q of [1, -1]) { const r = group(g, 0, .06 + h + top + .05, 0); r.rotation.x = q * a; box(r, w + .24, .07, L, 0x5d6b8a, 0, -.03, q * L / 2, .02); for (let i = -4; i <= 4; i++) box(r, .022, .03, L - .03, 0x4c5976, i * .165, .035, q * L / 2, .01) }
  const glass = lit(WARM, 1), f = d / 2;
  for (const wx of [-.3, .02]) { box(g, .3, .36, .05, 0x33405e, wx, .34, f, .02); box(g, .23, .29, .03, glass, wx, .375, f + .025, .01) }
  box(g, .27, .56, .05, 0x33405e, .42, .08, f, .02); box(g, .05, .36, .36, 0x33405e, w / 2, .34, 0, .02); box(g, .03, .29, .29, glass, w / 2 + .025, .375, 0, .01);
  const off = new T.Color(0x35425f), warm = new T.Color(WARM);
  return k => { glass.color.lerpColors(off, warm, k); glass.emissive.copy(warm); glass.emissiveIntensity = k * .85 };
}
function rack(p, x, z, h = 1.7, o = 0) {
  const g = group(p, x, 0, z); box(g, .62, h, .8, DARK, 0, 0, 0, .06); box(g, .5, h - .16, .05, INK, 0, .08, .39, .02);
  const leds = []; for (let i = 0; i < Math.floor((h - .3) / .2); i++) { const m = lit(ACT, 1), w = .16 + ((i * 7 + o * 3) % 5) * .05; box(g, w, .045, .03, m, -.2 + w / 2, .2 + i * .2, .42, .012); leds.push(m) }
  return t => leds.forEach((m, i) => m.emissiveIntensity = .35 + .75 * (.5 + .5 * Math.sin(t * 2.4 + i * 1.7 + o * 2.1)));
}
function tower(p, x, z, h = 2.9, arms = true, c = 0xaab4c8) {
  const g = group(p, x, 0, z), w = y => mix(.42, .07, y / h), C = [[1, 1], [1, -1], [-1, -1], [-1, 1]], at = (i, y) => V(C[i][0] * w(y), y, C[i][1] * w(y)), n = 5;
  for (let i = 0; i < 4; i++) { bar(g, at(i, 0), at(i, h), .028, c); for (let j = 0; j < n; j++) { const a = h * j / n, b = h * (j + 1) / n, q = (i + 1) % 4; bar(g, at(i, a), at(q, b), .014, c); bar(g, at(q, a), at(i, b), .014, c); bar(g, at(i, b), at(q, b), .016, c) } }
  if (arms) for (const y of [h * .72, h * .9]) { box(g, .07, .06, 1.5, c, 0, y, 0, .02); for (const z of [-.68, .68]) rod(g, .04, .16, 0xdfe5f0, 0, y - .16, z) }
  return g;
}
const coinG = new T.CylinderGeometry(.27, .27, .085, 36);
function coins(p, x, z, c, max) {
  const g = group(p, x, 0, z), m = mat(c, { roughness: .38, metalness: .25 }), edge = mat(c, { roughness: .6 }), list = [];
  for (let i = 0; i < max; i++) list.push(put(coinG, i % 2 ? m : edge, Math.sin(i * 2.3) * .018, .045 + i * .098, Math.cos(i * 3.1) * .018, g));
  const col = '#' + new T.Color(c).getHexString(), tex = pic(256, 256, (q, w) => { q.fillStyle = col; q.fillRect(0, 0, w, w); q.strokeStyle = '#0b1120'; q.globalAlpha = .28; q.lineWidth = 9; q.beginPath(); q.arc(128, 128, 104, 0, 7); q.stroke(); q.globalAlpha = 1; q.fillStyle = '#0b1120'; q.font = '700 176px LS,Arial'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('$', 128, 138) });
  const face = new T.MeshStandardMaterial({ map: tex, roughness: .4, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .45 }), big = group(g); const disc = put(new T.CylinderGeometry(.33, .33, .09, 40), [m, face, face], 0, 0, 0, big); disc.rotation.set(Math.PI / 2, Math.PI / 2, 0); 
  return (n, t) => { list.forEach((o, i) => { const k = ease(n - i); o.visible = k > .01; o.scale.setScalar(Math.max(.01, k)); o.position.y = .045 + i * .098 + (1 - k) * .35 }); big.position.y = .37 + n * .098 + Math.sin(t * 1.6 + x) * .035; big.rotation.y = AZ + Math.sin(t * .9 + x) * .35 };
}
function person(p, c) { const g = group(p); rod(g, .13, .42, c, 0, .02, 0, .1); ball(g, .1, c, 0, .44, 0); ball(g, .125, WHITE, 0, .66, 0); return g }
const move = (o, x, y, z) => o.position.set(x, y, z);

/* the models: each returns { step(k, t), tags } */
const MAKE = {
  data(g) {
    slab(g); box(g, 2.7, .08, 2.5, 0x3c4b69, -1.95, 0, -.35, .03);
    const r = [0, 1, 2].map(i => rack(g, -2.75 + i * .8, -.55, 1.75, i)), fumes = [0, 1, 2, 3, 4].map(i => heat(g, -2.85 + i * .44, 1.72, -.55 + (i % 2) * .22, i * .37));
    const h = [house(g, 1.05, -.95, .92), house(g, 2.65, -.95, .92)];
    const pipe = [V(-1.95, .1, -.1), V(-1.95, .1, 1.15), V(.1, .1, 1.15), V(2.65, .1, 1.15), V(2.65, .1, -.35)], tee = [V(1.05, .1, 1.15), V(1.05, .1, -.35)];
    for (const q of [pipe, tee]) for (let i = 1; i < q.length; i++) { bar(g, q[i - 1], q[i], .1, 0x7b88a4); ball(g, .115, 0x7b88a4, q[i].x, q[i].y, q[i].z) }
    const up = q => q.map(v => V(v.x, v.y + .1, v.z + .02)), seg = (a, b) => new T.CatmullRomCurve3([a, a.clone().lerp(b, .5), b]);
    const P = up(pipe), flows = P.slice(1).map((v, i) => glow(g, seg(P[i], v), HOT, .042, .3)); flows.push(glow(g, seg(...up(tee)), HOT, .042, .3));
    const th = [1.75, 3.32].map(x => { const q = group(g, x, 0, .5); rod(q, .17, .1, GREY); const tube = rod(q, .095, .95, mat(WHITE, { transparent: true, opacity: .5, roughness: .2 }), 0, .2, 0); tube.castShadow = false; const m = lit(ACT, .5), b = ball(q, .17, m, 0, .22, 0), f = rod(q, .058, .84, m, 0, 0, 0); f.geometry.translate(0, .42, 0); f.position.y = .24; return { m, f } }), cold = new T.Color(ACT), hot = new T.Color(HOT);
    return { step(k, t) { r.forEach(f => f(t)); fumes.forEach((f, i) => f.value = 1 - part(k, i * .05, .4 + i * .05)); const go = [[.2, .32], [.32, .5], [.5, .72], [.72, .84], [.62, .76]]; flows.forEach((f, i) => f.value = part(k, ...go[i])); const w = part(k, .7, 1); h.forEach(f => f(w)); th.forEach(o => { o.f.scale.y = mix(.22, 1, w); o.m.color.lerpColors(cold, hot, w); o.m.emissive.copy(o.m.color) }) } };
  },
  grid(g) {
    slab(g); box(g, 1.9, .08, 1.7, 0x3c4b69, -2.45, 0, -.95, .03);
    const r = [0, 1].map(i => rack(g, -2.85 + i * .8, -1, 1.75, i)); tower(g, -.55, -.95, 3);
    const h = [[.75, -1.2], [1.95, -1.2], [3.1, -1.2]].map(([x, z]) => house(g, x, z, .62));
    const sag = (a, b, s) => { const q = []; for (let i = 0; i <= 12; i++) { const k = i / 12; q.push(V(mix(a.x, b.x, k), mix(a.y, b.y, k) - Math.sin(Math.PI * k) * s, mix(a.z, b.z, k))) } return new T.CatmullRomCurve3(q) };
    glow(g, sag(V(-.55, 2.55, -.27), V(-2.05, 1.8, -.75), .1), ACT, .028, .5); put(new T.TubeGeometry(sag(V(-.55, 2.55, -1.63), V(-2.85, 1.76, -1.2), .22), 30, .016, 8), mat(0xaab4c8), 0, 0, 0, g);
    for (const x of [.75, 1.95, 3.1]) put(new T.TubeGeometry(sag(V(-.55, 2.02, -.27), V(x, .98, -1.1), .2), 40, .014, 8), mat(0xaab4c8), 0, 0, 0, g);
    glow(g, sag(V(-.55, 2.03, -.27), V(3.1, .95, -1.1), .2), ACT, .02, .3);
    const a = coins(g, -2.45, .85, ACT, 11), b = [.75, 1.95, 3.1].map(x => coins(g, x, .35, HOT, 8));
    return { tags: [[V(-2.1, 0, 1.7), 'Their bill', 'Their bill'], [V(2.45, 0, 1.3), 'Your bill', 'Your bill']], step(k, t) { r.forEach(f => f(t)); h.forEach(f => f(1)); a(mix(2, 10.6, ease(k)), t); b.forEach((f, i) => f(mix(7, 1, part(k, i * .08, .8 + i * .08)), t)) } };
  },
  ai(g) {
    slab(g); box(g, 6.4, .05, .9, 0x3c4b69, 0, 0, .45, .02);
    const bot = group(g, -2.55, 0, .1); box(bot, 1.05, .5, .8, 0x7b88a4, 0, .1, 0, .16); const head = group(bot, 0, .72, 0); box(head, 1.35, 1, 1, WHITE, 0, 0, 0, .22); box(head, 1.06, .62, .06, INK, 0, .2, .49, .03); const eye = lit(ACT, 1.1); for (const x of [-.26, .26]) box(head, .17, .22, .05, eye, x, .42, .53, .02); rod(head, .035, .26, GREY, 0, 1, 0); const lamp = lit(ACT, 1); ball(head, .1, lamp, 0, 1.31, 0);
    const r = [0, 1].map(i => rack(g, 2.35 + i * .74, -.05, 1.95, i));
    const gate = group(g, .55, 0, .45); box(gate, .3, 1.02, .3, 0x7b88a4, 0, 0, -.72, .05); const arm = group(gate, 0, .86, -.72); box(arm, .13, .26, 1.6, lit(HOT, .35), 0, -.13, .72, .04); for (let i = 0; i < 4; i++) box(arm, .14, .27, .17, 0xf4f6fa, 0, -.135, .2 + i * .36, .02);
    const page = pic(200, 260, (q, w, h) => { q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); q.fillStyle = '#2f6fe0'; q.fillRect(26, 30, 90, 20); q.fillStyle = '#8b97ad'; for (let i = 0; i < 5; i++) q.fillRect(26, 82 + i * 32, i % 2 ? 118 : 148, 12) }), side = mat(0xffffff), face = new T.MeshStandardMaterial({ map: page, roughness: .7, emissive: 0xffffff, emissiveMap: page, emissiveIntensity: .2 });
    const docs = [0, 1, 2].map(() => { const d = new T.Group(); const m = put(new T.PlaneGeometry(.5, .64), face, 0, 0, .021, d); box(d, .5, .64, .035, side, 0, -.32, 0, .015); g.add(d); return d });
    const ok = group(g, 2.72, 2.65, 0), disc = put(new T.CylinderGeometry(.4, .4, .12, 40), lit(ACT, .45), 0, 0, 0, ok); disc.rotation.x = Math.PI / 2; const tick = mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: .5 }); bar(ok, V(-.17, 0, .1), V(-.05, -.13, .1), .045, tick); bar(ok, V(-.05, -.13, .1), V(.19, .14, .1), .045, tick);
    return { step(k, t) {
      r.forEach(f => f(t)); head.position.y = .72 + Math.sin(t * 1.7) * .035; lamp.emissiveIntensity = .5 + .6 * (.5 + .5 * Math.sin(t * 3)); arm.rotation.x = -part(k, 0, .5) * 1.38; const s = part(k, .55, 1); ok.visible = s > .01; ok.scale.setScalar(Math.max(.01, s)); ok.rotation.y = AZ * .6 + Math.sin(t) * .15; ok.position.y = 2.6 + Math.sin(t * 1.5) * .04;
      docs.forEach((d, i) => { const p = ((t / 4.2 + i / 3) % 1), x0 = -1.75; let x, y = .62, rz = 0, s = part(p, 0, .1);
        if (k < .5) { if (p < .42) x = mix(x0, .3, p / .42); else { const q = clamp((p - .42) / .34); x = .3 - Math.sin(q * 1.5) * .55 - i * .12; y = mix(.62, .1, q * q); rz = q * 1.5; s *= 1 - part(p, .88, 1) } }
        else { x = mix(x0, 2.05, p); y = .62 + Math.sin(p * 9) * .03; s *= 1 - part(p, .9, 1) }
        s *= 1 - (k > .3 && k < .7 ? 1 - Math.abs(k - .5) / .2 : 0);
        move(d, x, y, .45); d.rotation.set(rz * -.98, .5 * (1 - rz / 1.5), 0); d.scale.setScalar(Math.max(.01, s)) }) } };
  },
  move(g) {
    slab(g); const Z = .75; box(g, 6.6, .05, .7, 0x3c4b69, .1, 0, Z, .02);
    for (const z of [-1.5, -1.02]) box(g, 3.6, .06, .06, 0xaab4c8, -1.75, .06, z, .02); for (let i = 0; i < 9; i++) box(g, .14, .05, .8, 0x55627f, -3.35 + i * .4, 0, -1.26, .02);
    const tr = group(g, -1.95, .12, -1.26); box(tr, 2.7, 1.05, .86, WHITE, 0, .1, 0, .2); box(tr, 2.72, .12, .88, ACT, 0, .28, 0, .04); for (const x of [-.98, -.34, .34, .98]) box(tr, .46, .34, .05, 0x1b2947, x, .58, .42, .03); box(tr, .05, .36, .6, 0x1b2947, 1.34, .56, 0, .02);
    box(g, 2.9, .16, .62, 0x7b88a4, -1.95, 0, -.42, .04);
    const h = house(g, 2.7, -.75, 1.05), curve = new T.CatmullRomCurve3([V(-2.5, .1, Z), V(0, .1, Z), V(3.05, .1, Z)]), way = glow(g, curve, ACT, .045, .3);
    const hot = lit(HOT, .7), dash = [...Array(9)].map((_, i) => box(g, .3, .04, .09, hot, -1.55 + i * .5, .055, Z, .015));
    const docks = [-1.6, .15, 1.9].map(x => { const q = group(g, x, 0, 0); box(q, .62, .07, .34, GREY, 0, 0, .1, .02); rod(q, .05, .62, ACT, -.2, .05, .1); box(q, .3, .2, .07, lit(ACT, .6), -.2, .62, .1, .03); rod(q, .045, .34, WHITE, .1, .05, .1); rod(q, .045, .34, WHITE, .26, .05, .1); return q });
    const wait = person(g, mat(HOT, { emissive: HOT, emissiveIntensity: .18 })), bike = group(g), tyre = mat(WHITE), fr = mat(ACT, { emissive: ACT, emissiveIntensity: .25 }), W = [-.34, .34].map(x => { const w = group(bike, x, .25, 0); put(new T.TorusGeometry(.22, .032, 10, 36), tyre, 0, 0, 0, w); for (let i = 0; i < 3; i++) { const s = bar(w, V(-.2, 0, 0), V(.2, 0, 0), .009, 0xaab4c8); s.rotation.z = i * Math.PI / 3 + Math.PI / 2 } return w });
    for (const [a, b] of [[[-.34, .25], [-.12, .56]], [[-.12, .56], [.24, .56]], [[-.34, .25], [.02, .25]], [[.02, .25], [-.14, .62]], [[.02, .25], [.24, .56]], [[.34, .25], [.22, .7]]]) bar(bike, V(...a, 0), V(...b, 0), .028, fr); box(bike, .2, .05, .11, INK, -.15, .61, 0, .02); bar(bike, V(.22, .7, -.15), V(.22, .7, .15), .022, fr);
    const rider = person(bike, mat(WHITE)); rider.position.set(-.12, .62, 0); rider.rotation.z = -.28; rider.scale.setScalar(.9);
    return { step(k, t) { way.value = part(k, .1, .7); dash.forEach((d, i) => { const s = 1 - part(k, i * .05, .15 + i * .06); d.visible = s > .01; d.scale.setScalar(Math.max(.01, s)) }); hot.emissiveIntensity = .55 + .35 * Math.sin(t * 3); docks.forEach((d, i) => { const s = part(k, .2 + i * .15, .5 + i * .15); d.visible = s > .01; d.scale.set(1, Math.max(.01, s), 1) }); h(mix(.25, 1, k));
      const s = 1 - part(k, .2, .5); wait.visible = s > .01; wait.scale.setScalar(Math.max(.01, s * 1.3)); move(wait, -2.35, .05 + Math.abs(Math.sin(t * 1.3)) * .02, Z); wait.rotation.y = Math.sin(t * .8) * .4;
      const p = (t % 6.5) / 6.5, q = ease(p / .82), b = part(k, .5, .8) * part(p, 0, .06) * (1 - part(p, .93, 1)); bike.visible = b > .01; bike.scale.setScalar(Math.max(.01, b * 1.4)); move(bike, mix(-2.3, 2.85, q), .06, Z); W.forEach(w => w.rotation.z = -q * 21) } };
  },
  cyber(g) { // no words: phone data goes into a locked box nobody can see into. In the fix two walls drop and people can look.
    slab(g); const x0 = -2.2, z0 = -.55; tower(g, x0, z0, 2.35, false); for (const a of [0, 2.09, 4.19]) { const q = group(g, x0, 2, z0); q.rotation.y = a; box(q, .13, .52, .07, WHITE, 0, 0, .22, .03) } const tip = lit(HOT, 1); ball(g, .12, tip, x0, 2.64, z0);
    const rings = [0, 1, 2].map(() => { const m = new T.MeshBasicMaterial({ color: HOT, transparent: true, depthWrite: false }), o = put(new T.TorusGeometry(1, .02, 8, 90), m, x0, .1, z0, g, false); o.rotation.x = Math.PI / 2; o.receiveShadow = false; return o });
    const spots = [[-3.2, .75, .5], [-2, 1.35, .2], [-1.05, .6, .5]], cA = new T.Color(ACT), cH = new T.Color(HOT);
    const ph = spots.map(([x, z, a]) => { const q = group(g, x, 0, z), m = lit(ACT, .3); q.rotation.y = a; q.rotation.x = -.12; box(q, .42, .78, .07, WHITE, 0, .02, 0, .06); box(q, .34, .62, .03, m, 0, .1, .035, .02); return { m, d: Math.hypot(x - x0, z - z0) } });
    const r = group(g, 1.75, 0, -.75), w = 3, d = 1.7, h = 1.6, wall = 0x35435f; box(r, w + .16, .08, d + .16, GREY, 0, 0, 0, .03);
    const inn = mat(0xdfe5f0), back = box(r, w, h, .08, wall, 0, .08, -d / 2 + .04, .02), left = box(r, .08, h, d, wall, -w / 2 + .04, .08, 0, .02); box(r, w - .16, h - .06, .03, inn, 0, .08, -d / 2 + .1, .01); box(r, .03, h - .06, d - .16, inn, -w / 2 + .1, .08, 0, .01); box(r, w - .1, .02, d - .1, 0x55658a, 0, .08, 0, .01);
    const roof = box(r, w + .14, .1, d + .14, 0x4c5b7c, 0, h + .08, 0, .03), lamp = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d2, emissiveIntensity: 0 }); box(r, w - .7, .03, .12, lamp, 0, h + .04, .1, .01); const light = new T.PointLight(0xffe6c0, 0, 5, 1.4); light.position.set(.2, h - .15, .25); r.add(light); rod(r, .03, h, GREY, w / 2 - .06, .08, d / 2 - .06);
    const front = group(r, 0, .08, d / 2 - .04), side = group(r, w / 2 - .04, .08, 0); box(front, w, h, .08, wall, 0, 0, 0, .02); box(side, .08, h, d, wall, 0, 0, 0, .02);
    const lock = group(r, 0, .62, d / 2 + .06), gold = mat(HOT, { emissive: HOT, emissiveIntensity: .25 }); box(lock, .46, .38, .14, gold, 0, 0, 0, .06); const bow = put(new T.TorusGeometry(.15, .035, 10, 30, Math.PI), mat(WHITE), 0, .38, 0, lock); box(lock, .06, .13, .02, INK, 0, .12, .075, .01);
    // inside: how often (bars), on what legal basis (scales), who else asked (a file passed between two people)
    const blue = mat(0x3f7df0, { emissive: 0x3f7df0, emissiveIntensity: .25 }), stand = x => { box(r, .78, .22, .6, 0x4c5b7c, x, .09, .12, .04); return group(r, x, .31, .12) };
    const A = stand(-.92), bars = [.24, .42, .33, .62].map((v, i) => { const o = box(A, .12, v, .16, blue, -.25 + i * .165, 0, 0, .02); o.geometry.translate(0, v / 2, 0); o.position.y = 0; return o });
    const B = stand(0); rod(B, .15, .04, blue); rod(B, .026, .62, blue); const beam = group(B, 0, .6, 0); box(beam, .62, .04, .05, blue, 0, -.02, 0, .01); const pans = [-.28, .28].map(x => { const q = group(beam, x, 0, 0); for (const e of [-.09, .09]) bar(q, V(0, 0, 0), V(e, -.24, 0), .007, GREY); rod(q, .13, .03, blue, 0, -.27, 0, .13); return q });
    const C = stand(.92), duo = [-.23, .23].map(x => { const q = person(C, x < 0 ? blue : mat(WHITE)); q.position.x = x; q.scale.setScalar(.78); return q }), file = group(C, 0, .3, .14); box(file, .2, .15, .03, 0xffd08a, 0, 0, 0, .012); box(file, .09, .03, .03, 0xffd08a, -.05, .15, 0, .01);
    const crowd = [[.75, 1.05, .1], [1.7, 1.3, 0], [2.65, 1.1, -.15]].map(([x, z]) => { const m = mat(0x8794b0).clone(), q = person(g, m); move(q, x, 0, z); return { q, m, x, z } }), dull = new T.Color(0x8794b0);
    const bitM = [lit(HOT, .6), lit(ACT, .6)], bits = [...Array(9)].map((_, i) => box(g, .1, .1, .1, bitM[0], 0, 0, 0, .02)), top = V(x0, 2.64, z0), into = V(1.75, h + .1, -.75);
    return { step(k, t) {
      tip.emissiveIntensity = .7 + .4 * Math.sin(t * 4); rings.forEach((o, i) => { const p = (t / 3 + i / 3) % 1; o.scale.set(.2 + p * 1.75, .2 + p * 1.75, 1); o.material.opacity = (1 - p) * .95 });
      ph.forEach(o => { let a = 0; for (let i = 0; i < 3; i++) { const p = (t / 3 + i / 3) % 1; a = Math.max(a, 1 - Math.abs(.2 + p * 1.75 - o.d) * 4) } a = ease(clamp(a) * 2 - .5); o.m.color.lerpColors(cA, cH, a); o.m.emissive.copy(o.m.color) });
      bits.forEach((o, i) => { const p = (t / 4.5 + i / 9) % 1, s = spots[i % 3], y0 = .55; o.material = bitM[k > .6 ? 1 : 0]; if (p < .38) { const q = ease(p / .38); move(o, mix(s[0], top.x, q), mix(y0, top.y, q), mix(s[1], top.z, q)) } else { const q = (p - .38) / .62; move(o, mix(top.x, into.x, q), mix(top.y, into.y, q) + Math.sin(q * Math.PI) * .75, mix(top.z, into.z, q)) } o.rotation.set(t + i, t * 1.3 + i, 0); o.scale.setScalar(Math.max(.01, part(p, 0, .06) * (1 - part(p, .95, 1)))) });
      const L = 1 - part(k, 0, .25); lock.visible = L > .01; lock.scale.setScalar(Math.max(.01, L)); bow.position.x = 0;
      const f = 1 - part(k, .2, .62), e = 1 - part(k, .32, .74); front.visible = f > .01; side.visible = e > .01; front.scale.y = Math.max(.01, f); side.scale.y = Math.max(.01, e); const on = part(k, .5, .85); lamp.emissiveIntensity = on * 1.4; light.intensity = on * 7;
      bars.forEach((o, i) => o.scale.y = Math.max(.03, part(k, .55 + i * .06, .8 + i * .06) * (1 + .06 * Math.sin(t * 2 + i * 1.7)))); beam.rotation.z = Math.sin(t * 1.1) * .13; pans.forEach(q => q.rotation.z = -beam.rotation.z); file.position.x = Math.sin(t * 1.2) * .15; file.position.y = .28 + Math.cos(t * 2.4) * .02;
      const c = part(k, .6, .95); crowd.forEach((o, i) => { o.m.color.lerpColors(dull, cA, c); o.q.position.y = Math.abs(Math.sin(t * 2.2 + i)) * .06 * c; o.q.position.z = o.z - c * .12; o.q.rotation.y = Math.sin(t * .7 + i * 2) * .5 * (1 - c) }) } };
  }
};

function start() {
  const gl = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); gl.setClearColor(0, 0); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(17, 1, 1, 80), stage = new T.Group(); scene.add(stage);
  scene.add(new T.HemisphereLight(0xdde8ff, 0x1a2747, 1.55)); const sun = new T.DirectionalLight(0xfff1e0, 2.5); sun.position.set(-4.5, 8, 6.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.normalBias = .03; sun.shadow.bias = -.0006; const sc = sun.shadow.camera; sc.left = -5.4; sc.right = 5.4; sc.top = 5; sc.bottom = -5; sc.near = 1; sc.far = 24; scene.add(sun);
  const back = new T.DirectionalLight(0x6f9dff, 1.1); back.position.set(6, 4, -6); scene.add(back);
  const EL = .5, dir = V(Math.sin(AZ) * Math.cos(EL), Math.sin(EL), Math.cos(AZ) * Math.cos(EL)), right = V(Math.cos(AZ), 0, -Math.sin(AZ));
  const made = {}, tags = [0, 1].map(() => { const s = document.createElement('span'); s.className = 'tag'; s.setAttribute('aria-hidden', 'true'); art.append(s); return s });
  let cur, k = 0, goal = 0, from = 0, k0 = 0, born = 0, now = 0, last = 0, seen = false, turn = 0, spin = 0, grab = null, raf = 0, W = 1, H = 1;
  function size() { W = art.clientWidth; H = art.clientHeight; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(W, H, false); cam.aspect = W / H; const need = Math.max(6.75, 9.2 / cam.aspect), d = need / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.copy(dir).multiplyScalar(d); cam.position.y += .5; cam.lookAt(0, .5, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); draw() }
  function draw() {
    if (!cur) return; clock.value = now; cur.step(k, now); const b = calm ? 1 : 1 - (1 - clamp((now - born) / .9)) ** 3; stage.position.y = (b - 1) * .5; stage.rotation.y = turn + (b - 1) * .45; stage.scale.setScalar(mix(.93, 1, b)); gl.render(scene, cam);
    tags.forEach((s, i) => { const q = cur.tags?.[i]; s.hidden = !q; if (!q) return; const w = q[goal ? 2 : 1]; if (s.textContent !== w) s.textContent = w; const v = q[0].clone(); stage.updateMatrixWorld(); v.applyMatrix4(stage.matrixWorld).project(cam); s.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px)` });
  }
  function tick(ms) { raf = 0; const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; now += dt; k = k0 + (goal - k0) * clamp((now - from) / 1.7); if (!grab) { spin *= Math.exp(-dt * 5); turn += spin * dt; turn *= Math.exp(-dt * 1.1) } draw(); go() }
  const go = () => { if (seen && !raf && !calm && !document.hidden) raf = requestAnimationFrame(tick) };
  document.addEventListener('visibilitychange', () => { last = performance.now(); go() });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = performance.now(); go() }).observe(art);
  new ResizeObserver(size).observe(art);
  // drag sideways to turn it; it eases back by itself
  cv.addEventListener('pointerdown', e => { grab = { x: e.clientX, t: turn, id: e.pointerId }; cv.setPointerCapture(e.pointerId) });
  cv.addEventListener('pointermove', e => { if (grab) { const v = clamp(grab.t + (e.clientX - grab.x) / W * 2.4, -.95, .95); spin = 0; turn = v; if (calm) draw() } });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => grab = null);
  cv.addEventListener('webglcontextlost', () => art.classList.remove('m3'));
  return function show(id, fix) {
    const neu = !made[id] || cur !== made[id];
    if (neu) { if (!made[id]) { const g = new T.Group(); made[id] = MAKE[id](g); made[id].g = g } stage.clear(); cur = made[id]; stage.add(cur.g); born = now; k = k0 = 0; turn = spin = 0; if (!calm) cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }) }
    goal = +!!fix; k0 = k; from = now; if (calm) { k = goal; now = 2.3 } draw(); go();
  };
}
try { await Promise.all(['700 20px LS', '600 20px LF'].map(f => document.fonts.load(f))).catch(() => { }); const show = start(); window.models = { show, }; art.classList.add('m3'); window.dispatchEvent(new Event('models')) } catch (e) { console.warn('3D drawings are off, showing the flat ones.', e) }
