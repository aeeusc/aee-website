// The hero: the AEE atom in real 3D. Three thin rings with event photos spaced along
// them, like beads on a string. Each photo lies flat along its ring and turns with it.
// The mark's three flat ovals are one circle tilted three ways, so seen from the
// front this lines up with the flat logo. Drag to spin, hover to enlarge, click to open.
// Photos and captions: grid.js. Pictures: img/atom-photos.webp, 300x200 each, 10 to a row,
// in the order of PICK (numbers are places in PHOTOS).
import * as T from './three.js';

const $ = id => document.getElementById(id);
const cv = $('logo'), hero = $('top'), now = $('now'), dlg = $('dlg'), stop = $('stop');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const COLS = 10, ROWS = 9;
const PICK = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 19, 20, 21, 22, 25, 26, 27, 29, 31, 32, 33, 34, 35, 38, 40, 42, 43, 44, 45, 46, 48, 49, 51, 52, 53, 54, 56, 57, 58, 59, 61, 62, 63, 64, 65, 66, 68, 69, 70, 71, 72, 73, 74, 75, 76, 78, 79, 80, 81, 82, 83, 85, 86, 87, 88, 89, 90, 91, 92, 94, 95, 96, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109], COUNT = PICK.length;
const R = 3.55, NARROW = 1.66, DEEP = Math.sqrt(R * R - NARROW * NARROW); // measured from img/mark.svg
const FOV = 30, TAN = Math.tan(FOV * Math.PI / 360);
const WAIT = .5, FLY = 1.7, SPREAD = .9;
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;

function start() {
  const gl = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .1, 100), atom = new T.Group();
  scene.add(atom);

  /* the rings */
  const Z = new T.Vector3(0, 0, 1), LEAN = .45; // LEAN: how far a photo leans into depth with its ring. 0 is flat to the viewer
  const RINGS = [90, 34.8, -34.8].map((deg, i) => {
    const a = deg * Math.PI / 180, f = [1, .95, 1.05][i];
    return { u: new T.Vector3(Math.cos(a), Math.sin(a), 0).multiplyScalar(R * f), v: new T.Vector3(-Math.sin(a) * NARROW, Math.cos(a) * NARROW, DEEP).multiplyScalar(f), speed: [.011, -.009, .01][i] };
  });
  const on = (r, a, out) => out.copy(r.u).multiplyScalar(Math.cos(a)).addScaledVector(r.v, Math.sin(a));
  const along = (r, a, out) => out.copy(r.u).multiplyScalar(-Math.sin(a)).addScaledVector(r.v, Math.cos(a));
  const time = { value: 0 }, show3d = { value: 0 }, card = { value: new T.Vector2(.84, .62) }, away = { value: 15 }, tapes = new T.Group(); atom.add(tapes);
  class Orbit extends T.Curve { constructor(r) { super(); this.r = r } getPoint(t, o = new T.Vector3()) { return on(this.r, t * Math.PI * 2, o) } }
  // Drawn as whole layers, back to front, so nothing slices through a photo:
  // line, far photos, bolt, the part of the line nearest you, near photos.
  for (const near of [0, 1]) RINGS.forEach((r, i) => { const m = new T.Mesh(new T.TubeGeometry(new Orbit(r), 260, .036, 12, true), new T.ShaderMaterial({
    uniforms: { t: time, k: show3d, d: away, o: { value: i * .33 }, near: { value: near } }, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `varying float x,f,z;void main(){x=uv.x;vec4 p=modelViewMatrix*vec4(position,1.);f=1.-abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));z=p.z;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `uniform float t,k,d,o,near;varying float x,f,z;void main(){float side=smoothstep(.7,1.3,z+d);if(x>k||(near>.5&&side<.01))discard;float far=smoothstep(d-1.,d+3.4,-z),g=pow(max(0.,cos(3.14159*(x-t*.05-o))),160.);vec3 c=mix(vec3(.72,.84,1.),vec3(.36,.55,1.),f);c=mix(c,vec3(.15,.24,.5),far*.8);gl_FragColor=vec4(mix(c,vec3(1.),g),near>.5?side:1.);}`
  })); m.renderOrder = near ? 4 : 1; tapes.add(m) });

  /* bolt */
  const s = new T.Shape();
  [[0, 1.38], [0, .34], [.82, .34], [0, -1.38], [0, -.35], [-.82, -.35]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  const bg = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelThickness: .09, bevelSize: .07, bevelSegments: 5 }); bg.translate(0, 0, -.15);
  const boltMat = new T.MeshStandardMaterial({ transparent: true, color: 0x8fbcff, emissive: 0x2a5be0, emissiveIntensity: .4, roughness: .3, metalness: .15 });
  const bolt = new T.Mesh(bg, boltMat); bolt.renderOrder = 3; atom.add(bolt);
  scene.add(new T.HemisphereLight(0xdcebff, 0x0e2a78, 1.5));
  const key = new T.DirectionalLight(0xffffff, 2.3); key.position.set(-4, 6, 8); scene.add(key);
  const rim = new T.PointLight(0x5e8dff, 60); scene.add(rim);
  const glow = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShaderMaterial({
    uniforms: { t: time, k: show3d }, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending,
    vertexShader: `varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float t,k;varying vec2 u;void main(){float d=length(u),g=pow(max(0.,1.-d),2.6)*(.5+.06*sin(t*1.1));gl_FragColor=vec4(vec3(.3,.52,1.)*g*k,g*k);}`
  })); glow.renderOrder = -2; scene.add(glow);

  /* dust in the light */
  const DN = 260, dp = new Float32Array(DN * 3), ds = new Float32Array(DN);
  for (let i = 0; i < DN; i++) { dp.set([(Math.random() - .5) * 26, (Math.random() - .5) * 13, (Math.random() - .5) * 16], i * 3); ds[i] = .3 + Math.random() ** 3 * 1.5 }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3)); dg.setAttribute('s', new T.BufferAttribute(ds, 1));
  const dustPx = { value: 1 };
  const dust = new T.Points(dg, new T.ShaderMaterial({
    uniforms: { t: time, px: dustPx }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute float s;uniform float t,px;varying float a;void main(){vec3 p=position;p.x+=sin(t*.09+p.y*2.)*.7;p.y=mod(p.y+t*.05*s+6.5,13.)-6.5;p.z+=cos(t*.07+p.x)*.5;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=s*px/-m.z;a=(.35+.3*sin(t*.8+position.x*9.))/(.6+s);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.7,.85,1.,a*smoothstep(1.,0.,d));}`
  })); dust.renderOrder = -1; dust.frustumCulled = false; scene.add(dust);

  /* photos */
  const geo = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(1, 1);
  geo.index = quad.index; geo.setAttribute('position', quad.attributes.position);
  const at = (n, size) => { const a = new T.InstancedBufferAttribute(new Float32Array(COUNT * size), size); a.setUsage(T.DynamicDrawUsage); geo.setAttribute(n, a); return a };
  at('p', 3); at('size', 2); at('fx', 4); at('tape', 4); at('turn', 2); // fx: photo, alpha, lift, dim. tape: ring, angle, half length, how much it is on the strip. turn: quarter turns, blend
  const map = new T.Texture(); map.generateMipmaps = true; map.minFilter = T.LinearMipmapLinearFilter; map.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  const spin = { value: new T.Matrix3() }, grow = { value: 1 };
  const cards = new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: { map: { value: map }, spin, grow, card, U: { value: RINGS.map(r => r.u) }, V: { value: RINGS.map(r => r.v) } }, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
    vertexShader: `attribute vec3 p;attribute vec2 size,turn;attribute vec4 fx,tape;uniform mat3 spin;uniform float grow;uniform vec2 card;uniform vec3 U[3],V[3];varying vec2 q,s;varying vec4 f;varying float z,on,mixed;varying vec3 n;
void main(){int i=int(tape.x+.5);float k=turn.x,a=tape.y;vec2 c=position.xy;
vec2 l=k<.5?c:k<1.5?vec2(-c.y,c.x):k<2.5?-c:vec2(c.y,-c.x); // the picture stays the right way up while the card follows the ring
vec3 P=spin*(U[i]*cos(a)+V[i]*sin(a)),D=normalize(spin*(-U[i]*sin(a)+V[i]*cos(a)));vec2 h=normalize(D.xy+vec2(1e-4,0.));vec3 A=vec3(-h.y,h.x,0.),X=normalize(vec3(h,D.z*${LEAN.toFixed(2)})); // follows the line as seen on screen, so a photo is never edge-on
float big=1.+.55*fx.z;vec3 ring=P*grow+(X*l.x*card.x+A*l.y*card.y)*big,flatp=p+vec3(c*size,0.);on=tape.w;vec3 g=mix(flatp,ring,on);
s=mix(size,(mod(k,2.)<.5?card:card.yx)*big,on);q=c;f=fx;mixed=turn.y;n=mix(vec3(0.,0.,1.),cross(X,A),on);z=g.z;
vec4 m=viewMatrix*vec4(g,1.);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform sampler2D map;varying vec2 q,s;varying vec4 f;varying float z,on,mixed;varying vec3 n;
vec3 pic(vec2 q,vec2 s){float r=s.x/s.y;vec2 k=r<1.5?vec2(r/1.5,1.):vec2(1.,1.5/r);vec2 c=q*k*.985+.5;float i=floor(f.x+.5),y=floor((i+.5)/${COLS}.);return texture2D(map,vec2((i-${COLS}.*y+c.x)/${COLS}.,1.-(y+1.-c.y)/${ROWS}.)).rgb;}
void main(){vec2 h=s*.5,d=abs(q*s)-h+.06;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-.06,w=fwidth(e);float a=1.-smoothstep(-w,w*.2,e);if(a*f.y<.01)discard;
vec2 c=q;if(!gl_FrontFacing&&on>.5)c.x=-c.x;vec3 t=pic(c,s);float b=abs(mixed);if(b>.001)t=mix(t,pic(mixed>0.?vec2(-c.y,c.x):vec2(c.y,-c.x),s.yx),b);
float lit=mix(1.05,.7+.38*abs(n.z),on),far=smoothstep(1.2,-3.8,z)*(1.-f.z);t=mix(t*mix(lit,1.1,f.z),vec3(.06,.1,.22),far*.6);t*=1.-f.w*.35;
float edge=smoothstep(-.026-w,-.026,e)*(1.-far*.6)*(1.-f.w*.3);gl_FragColor=vec4(mix(t,vec3(.93,.96,1.),edge),a*f.y);}`
  })); cards.frustumCulled = false; cards.renderOrder = 2; scene.add(cards);
  const nearCards = new T.Mesh(geo.clone(), cards.material); nearCards.frustumCulled = false; nearCards.renderOrder = 5; scene.add(nearCards);
  const split = [cards, nearCards].map(m => m.geometry);

  const P = Array.from({ length: COUNT }, (_, i) => ({ i, pos: new T.Vector3(), wall: new T.Vector3(), at: new T.Vector3(), size: [1, 1], c: [0, 0, 0, 0, 0, 0, 0, 0], ww: [1, 1], lift: 0, d: 0, arc: 1 + Math.random() * 3, z: 0 }));

  /* layout */
  let W = 0, H = 0, px = 1, dist = 15, rings = 0, used = COUNT, dpr = Math.min(2, devicePixelRatio || 1), Lx = 0, Ly = 0;
  function size() {
    W = cv.clientWidth; H = cv.clientHeight; if (!W) return;
    const phone = W <= 820; let tall;
    if (phone) { const foot = document.querySelector('.ttl').offsetHeight + clamp(H * .08, 28, 88), room = H - 84 - foot; tall = Math.min(room * .98, W * .95); Lx = W / 2; Ly = 80 + room / 2 }
    else { tall = Math.min((H - 84) * .94, W * .56); Lx = Math.min(W * .71, W - tall * .47); Ly = 84 + (H - 84) * .48 }
    dist = 8.3 * H / (tall * 2 * TAN); px = H / (2 * dist * TAN); away.value = dist; 
    used = phone ? 27 : 36; phone ? card.value.set(1.06, .8) : card.value.set(.88, .66);
    gl.setPixelRatio(dpr); gl.setSize(W, H, false);
    cam.aspect = W / H; cam.position.set(0, 0, dist); cam.setViewOffset(W, H, W / 2 - Lx, H / 2 - Ly, W, H);
    dustPx.value = H * dpr * .11;
    const rows = Math.max(1, Math.round(Math.sqrt(used * H * 1.5 / W))), cols = Math.ceil(used / rows), near = (dist - 1) / dist, w = W / cols, h = H / rows;
    for (let i = 0; i < used; i++) { const c = i % cols, r = Math.floor(i / cols), n = r === rows - 1 ? used - r * cols : cols, ww = W / n;
      P[i].wall.set(((c + .5) * ww - Lx) / px * near, (Ly - (r + .5) * h) / px * near, 1); P[i].ww = [(ww - 5) / px * near, (h - 5) / px * near]; P[i].d = (Math.abs(c / n - .5) + Math.random() * .5) * SPREAD }
    rings = used / 3; draw = true;
  }

  /* pointer */
  let yaw = 0, pitch = 0, vy = 0, vx = 0, idle = 9, hot = -1, down = null, mx = 0, my = 0, tx = 0, ty = 0, draw = true, paused = calm, flow = 0, ready = calm, inView = true, opening = -1;
  const v = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3();
  function pick(e) {
    if (!ready) return -1;
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, pad = e.pointerType === 'mouse' ? 1 : 7; let best = -1, z = -99;
    const inside = (c, g) => { let r = false; const cx = (c[0] + c[2] + c[4] + c[6]) / 4, cy = (c[1] + c[3] + c[5] + c[7]) / 4; for (let a = 0, b = 6; a < 8; b = a, a += 2) { const ax = cx + (c[a] - cx) * g, ay = cy + (c[a + 1] - cy) * g, bx = cx + (c[b] - cx) * g, by = cy + (c[b + 1] - cy) * g; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) r = !r } return r };
    if (hot >= 0 && inside(P[hot].c, 1 + .45 * P[hot].lift)) return hot; // stay with the photo you're on until you leave its enlarged edge
    for (let i = 0; i < used; i++) { const p = P[i], c = p.c; if (p.at.z < z) continue; let in_ = false;
      const cx = (c[0] + c[2] + c[4] + c[6]) / 4, cy = (c[1] + c[3] + c[5] + c[7]) / 4, g = 1 + pad / 40;
      for (let a = 0, b = 6; a < 8; b = a, a += 2) { const ax = cx + (c[a] - cx) * g, ay = cy + (c[a + 1] - cy) * g, bx = cx + (c[b] - cx) * g, by = cy + (c[b + 1] - cy) * g; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) in_ = !in_ }
      if (in_) { z = p.at.z; best = i } }
    return best;
  }
  function aim(i) { if (i === hot) return; hot = i; draw = true; cv.style.cursor = i < 0 ? 'grab' : 'pointer'; if (i >= 0) now.textContent = PHOTOS[PICK[i]].c; now.classList.toggle('on', i >= 0) }
  function open(i) { aim(-1); opening = i; draw = true; setTimeout(() => { showPhoto(PICK[i]); opening = -1; draw = true }, calm ? 0 : 160) }
  cv.style.cursor = 'grab';
  cv.addEventListener('pointerdown', e => { if (e.button) return; down = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId, hit: pick(e) } });
  addEventListener('pointermove', e => {
    if (down && e.pointerId === down.id) { const dx = e.clientX - (down.lx ?? down.x), dy = e.clientY - (down.ly ?? down.y);
      if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down.moved = true; aim(-1); cv.style.cursor = 'grabbing' }
      if (down.moved) { vy = dx * .0065; vx = dy * .005; yaw += vy; pitch = clamp(pitch + vx, -1.2, 1.2); idle = 0; draw = true } down.lx = e.clientX; down.ly = e.clientY; return }
    if (e.pointerType !== 'mouse' || dlg.open) return;
    mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; if (e.target === cv) aim(pick(e)); else aim(-1);
  }, { passive: true });
  addEventListener('pointerup', e => { if (!down || e.pointerId !== down.id) return; const d = down; down = null; cv.style.cursor = 'grab'; if (!d.moved && e.target === cv && d.hit >= 0) open(d.hit) });
  addEventListener('pointercancel', () => { down = null });
  cv.addEventListener('pointerleave', () => aim(-1));
  addEventListener('scroll', () => { if (scrollY > 8) aim(-1); draw = true }, { passive: true });
  const mark = () => { stop.setAttribute('aria-label', paused ? 'Play the animation' : 'Pause the animation'); stop.classList.toggle('off', paused); hero.classList.toggle('still', paused) };
  stop.onclick = () => { paused = !paused; draw = true; mark() }; mark();

  /* frame */
  const q = new T.Quaternion(), eu = new T.Euler(), m4 = new T.Matrix4();
  const wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
  const order = P.slice(); let t = 0, last = 0, begun = 0, slow = 0, seen = 0;
  function frame(ms) {
    requestAnimationFrame(frame);
    const raw = (ms - last) / 1000; last = ms; if (!inView || document.hidden || dlg.open || !W || !map.image) return;
    const dt = Math.min(.05, raw); begun += calm ? 9 : dt;
    // a slow graphics chip gets fewer pixels, not a slower page
    if (begun > 4 && dpr > 1 && seen < 90) { seen++; if (raw > .024) slow++; if (seen === 90) { if (slow > 45) { dpr = 1; size() } } }
    const busy = down || idle < 4 || !ready || opening >= 0; if (paused && !draw && !busy) return; draw = false;
    if (!paused) { t += dt; flow = mix(flow, hot >= 0 || opening >= 0 ? 0 : 1, 1 - Math.exp(-dt * 5)) } else flow = 0;
    time.value = t; idle += dt;
    const damp = 1 - Math.exp(-dt * 3), out = clamp(scrollY / H, 0, 1);
    if (!down) { if (idle < 1.6) { yaw += vy; pitch = clamp(pitch + vx, -1.2, 1.2); vy *= Math.exp(-dt * 2.2); vx *= Math.exp(-dt * 3) } else { const k = 1 - Math.exp(-dt * 1.4); yaw = wrap(yaw); yaw *= 1 - k; pitch *= 1 - k } }
    sway += paused ? 0 : dt * flow; if (hot < 0) { tx += ((calm ? 0 : mx) - tx) * damp; ty += ((calm ? 0 : my) - ty) * damp } // the atom holds still under a hovered photo
    const free = clamp((idle - 1.6) / 2, 0, 1);
    eu.set(pitch + ty * .28 + Math.sin(sway * .23) * .07 * free, yaw + tx * .5 + Math.sin(sway * .31) * .24 * free + out * 1.2, 0); q.setFromEuler(eu);
    atom.quaternion.copy(q); spin.value.setFromMatrix4(m4.makeRotationFromQuaternion(q)); grow.value = 1 + out * .5;
        const born = ease((begun - WAIT - .9) / 1.6); show3d.value = born * 1.001; tapes.visible = born > .01; bolt.scale.setScalar(Math.max(.001, born)); bolt.rotation.y = Math.sin(t * .5) * .35 + (1 - born) * 5; atom.scale.setScalar(1 + out * .5);
    boltMat.emissiveIntensity = .38 + .12 * Math.sin(t * 1.1); rim.position.set(Math.sin(t * .6) * 3, 1.5, 2.5 + Math.cos(t * .6));
    cv.style.opacity = 1 - clamp(out * 1.3, 0, 1);
    ready = begun > WAIT + FLY + SPREAD;
    for (let i = 0; i < used; i++) {
      const p = P[i], r = RINGS[i % 3], a = (Math.floor(i / 3) + (i % 3) / 3) / rings * Math.PI * 2; p.go = (p.go || 0) + (paused ? 0 : r.speed * dt * flow);
      const an = a + p.go * Math.PI * 2, da = Math.PI / rings; on(r, an, p.at).applyQuaternion(q).multiplyScalar(grow.value);
      p.ring = i % 3; p.an = an; p.da = da;
      // which quarter turn keeps this photo nearest to upright, blending across the change
      along(r, an, v).applyQuaternion(q).normalize(); const up = Math.atan2(v.y, v.x) / (Math.PI / 2), want = Math.round(up);
      if (p.near === undefined) p.near = want; let gap = up - p.near; gap -= 4 * Math.round(gap / 4);
      if (Math.abs(gap) > .58) { p.near = (((p.near + Math.sign(gap)) % 4) + 4) % 4; p.flip = 1; p.way = -Math.sign(gap) }
      p.flip = Math.max(0, (p.flip || 0) - dt / .45); p.turn = ((-p.near % 4) + 4) % 4; p.mixed = (p.way || 1) * p.flip * p.flip * (3 - 2 * p.flip);
      const hl = Math.hypot(v.x, v.y) || 1e-4, X = v2.set(v.x / hl, v.y / hl, v.z * LEAN).normalize(), A = v3.set(-v.y / hl, v.x / hl, 0);
      for (let c = 0; c < 4; c++) { v.copy(p.at).addScaledVector(X, (c === 1 || c === 2 ? .5 : -.5) * card.value.x).addScaledVector(A, (c > 1 ? .5 : -.5) * card.value.y); const k = px * dist / (dist - v.z); p.c[c * 2] = Lx + v.x * k; p.c[c * 2 + 1] = Ly - v.y * k }
      const e = calm ? 1 : ease((begun - WAIT - p.d) / FLY);
      const tw = card.value.x, th = card.value.y; p.pos.copy(p.at); p.size[0] = tw; p.size[1] = th; p.on = e;
      if (e < 1) { p.pos.lerpVectors(p.wall, p.at, e); p.pos.z += Math.sin(e * Math.PI) * p.arc; p.size[0] = mix(p.ww[0], tw, e); p.size[1] = mix(p.ww[1], th, e) }
      const to = i === hot || i === opening ? 1 : 0; p.h = clamp((p.h || 0) + (to ? dt / .55 : -dt / .65), 0, 1); if (calm) p.h = to; p.lift = tween(p.h); if (p.h !== to) draw = true;
      p.a = Math.min(1, begun / .5) * mix(.55, 1, e); p.dim = 0;
    }
    const lit = hot >= 0 || opening >= 0; dimT = clamp(dimT + (lit ? dt / .6 : -dt / .75), 0, 1); dimK = tween(dimT); if (dimT !== +lit) draw = true;
    // The ring nudge keeps the same photo on top while two pass each other.
    const depth = p => p.pos.z + (p.on > .99 ? NUDGE[p.ring] : 0);
    order.sort((a, b) => depth(a) - depth(b));
    const count = [0, 0];
    for (const p of order) { if (p.i >= used) continue; const g = p.pos.z > 0 || p.on < .99 ? 1 : 0; write(p, g, p.a) }
    for (const p of order) if (p.i < used && p.lift > .001) write(p, 1, p.a * clamp(p.lift * 2.2, 0, 1)); // the hovered photo fades in on top instead of jumping there
    function write(p, g, alpha) { const n = count[g]++, A = split[g].attributes;
      A.p.setXYZ(n, p.pos.x, p.pos.y, p.pos.z); A.size.setXY(n, p.size[0], p.size[1]); A.tape.setXYZW(n, p.ring, p.an, p.da, p.on); A.turn.setXY(n, p.turn, p.mixed); A.fx.setXYZW(n, p.i, alpha, p.lift, dimK * (1 - p.lift)) }
    split.forEach((g, i) => { g.instanceCount = count[i]; for (const k of ['p', 'size', 'tape', 'turn', 'fx']) g.attributes[k].needsUpdate = true });
    gl.render(scene, cam);
  }
  let dimK = 0, dimT = 0, sway = 0; const tween = x => x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2; const NUDGE = [0, -.7, .7];
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; draw = true }).observe(hero);
  new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) size() }).observe(cv);
  dlg.addEventListener('close', () => { draw = true });
  const img = new Image(); img.onload = () => { map.image = img; map.needsUpdate = true; size(); last = performance.now(); requestAnimationFrame(frame) }; img.src = 'img/atom-photos.webp';
}
try { start() } catch (e) { console.warn('3D is off, showing the flat mark', e); hero.classList.add('flat') }
