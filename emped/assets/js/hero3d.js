// BioForge HQ hero · matte-metal anvil core with orbiting joint arcs.
// PBR only: studio environment + key + rim light. No bloom, no emissive, no glow.
// Falls back to the inline SVG when WebGL or the CDN is unavailable.
const stage = document.querySelector('[data-hero-stage]');
const hero = stage.closest('.hero');
const canvas = stage.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

try {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  boot(THREE, RoomEnvironment);
} catch (err) {
  stage.dataset.state = 'fallback';
}

function boot(THREE, RoomEnvironment) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0.35, 8.2);
  camera.lookAt(0, 0, 0);

  // Materials come from the CSS tokens, so the 3D object can never drift off-palette.
  const ivory = new THREE.Color(token('--ivory'));
  const slate = new THREE.Color(token('--slate'));
  const amber = new THREE.Color(token('--amber'));
  const bronze = new THREE.Color(token('--bronze'));
  const metal = (color, roughness, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, metalness: 1, roughness, envMapIntensity: 0.9, ...extra });
  const steel = metal(slate.clone().lerp(ivory, 0.55), 0.3);
  const forged = metal(bronze, 0.34);

  const rig = new THREE.Group();
  scene.add(rig);

  // Anvil core: a faceted block with a flat striking face, a flat foot and a pinched waist.
  const coreGeo = new THREE.IcosahedronGeometry(1.25, 1);
  const pos = coreGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = clamp(pos.getY(i), -0.95, 0.78);
    const waist = 1 - 0.16 * Math.max(0, 1 - Math.abs(y + 0.1) / 0.5);
    pos.setXYZ(i, pos.getX(i) * 1.12 * waist, y, pos.getZ(i) * 0.94 * waist);
  }
  coreGeo.computeVertexNormals();
  rig.add(new THREE.Mesh(coreGeo, metal(slate.clone().lerp(ivory, 0.1), 0.46, { metalness: 0.92, flatShading: true })));
  rig.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(coreGeo, 8),
    new THREE.LineBasicMaterial({ color: ivory, transparent: true, opacity: 0.16 })));

  // Forged-bronze axle and face plate: the single accent.
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.9, 24), forged);
  axle.position.y = -0.06; // stands 0.11 proud of the face: a boss, not a stem
  rig.add(axle);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 6), forged);
  plate.position.y = 0.8;
  rig.add(plate);

  // Orbiting joint arcs: each arc ends in ball joints, like the limbs of a kinematic rig.
  const jointGeo = new THREE.SphereGeometry(0.075, 24, 16);
  const arcs = [
    { r: 1.95, arc: Math.PI * 1.5, tilt: [1.15, 0.2, 0], speed: 0.22 },
    { r: 2.32, arc: Math.PI * 1.1, tilt: [0.5, 0.9, 0.4], speed: -0.16 },
    { r: 2.7, arc: Math.PI * 0.7, tilt: [1.45, -0.5, 1.2], speed: 0.11 },
  ].map(({ r, arc, tilt, speed }) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(...tilt);
    const spin = new THREE.Group();
    spin.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.02, 10, 180, arc), steel));
    [0, arc].forEach((a, end) => {
      const joint = new THREE.Mesh(jointGeo, end ? forged : steel);
      joint.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      spin.add(joint);
    });
    pivot.add(spin);
    rig.add(pivot);
    return { spin, speed, r, arc };
  });

  // Instrument ticks along the inner arc.
  const TICKS = 19;
  const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.09, 0.012), steel, TICKS);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < TICKS; i++) {
    const a = (arcs[0].arc / (TICKS - 1)) * i;
    dummy.position.set(Math.cos(a) * (arcs[0].r + 0.09), Math.sin(a) * (arcs[0].r + 0.09), 0);
    dummy.rotation.z = a - Math.PI / 2;
    dummy.updateMatrix();
    ticks.setMatrixAt(i, dummy.matrix);
  }
  arcs[0].spin.add(ticks);

  const key = new THREE.DirectionalLight(ivory, 2.4);
  key.position.set(-3, 4, 5);
  const rim = new THREE.DirectionalLight(ivory, 3.2);
  rim.position.set(4.5, 2.2, -5);
  const warm = new THREE.PointLight(amber, 14, 14, 2); // low tungsten bounce, not a glow
  warm.position.set(2.2, -2.2, 2.8);
  scene.add(key, rim, warm);

  const st = { raf: 0, visible: true, drag: false, lastX: 0, lastY: 0, vx: 0, vy: 0, yaw: -0.6, pitch: 0.22, px: 0, py: 0, tx: 0, ty: 0, scroll: 0, t: 0 };

  function draw() {
    rig.rotation.set(st.pitch + st.py * 0.14, st.yaw + st.px * 0.22 + st.scroll * 1.4, 0);
    renderer.render(scene, camera);
    stage.dataset.state = 'ready';
  }

  function frame(now) {
    const dt = Math.min((now - st.t) / 1000, 0.05);
    st.t = now;
    st.px += (st.tx - st.px) * 0.06;
    st.py += (st.ty - st.py) * 0.06;
    if (!st.drag) {
      st.yaw += st.vx + dt * 0.1;
      st.pitch = clamp(st.pitch + st.vy + (0.22 - st.pitch) * 0.03, -1, 1);
      st.vx *= 0.94;
      st.vy *= 0.94;
    }
    for (const a of arcs) a.spin.rotation.z += dt * a.speed;
    draw();
    st.raf = requestAnimationFrame(frame);
  }

  // Loop only while the hero is on screen, the tab is visible and motion is welcome.
  function sync() {
    const run = st.visible && !document.hidden && !reduce.matches;
    if (run && !st.raf) {
      st.t = performance.now();
      st.raf = requestAnimationFrame(frame);
    } else if (!run && st.raf) {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    }
  }

  function layout() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 640 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const visW = visH * camera.aspect;
    const wide = camera.aspect > 1.15; // desktop: rig sits right of the copy; phone: above it
    rig.scale.setScalar(Math.min(0.8, ((wide ? 0.5 : 0.86) * visW) / 5.6));
    rig.position.set(wide ? visW * 0.23 : 0, wide ? 0.1 : visH * 0.24, 0);
    draw();
  }

  hero.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('[data-hero-stage]')) return; // copy stays selectable, links stay links
    st.drag = true;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.vx = st.vy = 0;
    hero.setPointerCapture(e.pointerId);
    hero.classList.add('is-dragging');
  });
  hero.addEventListener('pointermove', (e) => {
    if (!reduce.matches) {
      const box = stage.getBoundingClientRect();
      st.tx = ((e.clientX - box.left) / box.width) * 2 - 1;
      st.ty = ((e.clientY - box.top) / box.height) * 2 - 1;
    }
    if (!st.drag) return;
    st.vx = (e.clientX - st.lastX) * 0.006;
    st.vy = (e.clientY - st.lastY) * 0.004;
    st.yaw += st.vx;
    st.pitch = clamp(st.pitch + st.vy, -1, 1);
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    if (!st.raf) draw(); // reduced motion: still answers the hand
  });
  const release = () => {
    st.drag = false;
    hero.classList.remove('is-dragging');
  };
  hero.addEventListener('pointerup', release);
  hero.addEventListener('pointercancel', release);

  addEventListener('scroll', () => {
    if (!reduce.matches) st.scroll = Math.min(scrollY / innerHeight, 1.2);
  }, { passive: true });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    st.visible = false;
    sync();
    stage.dataset.state = 'fallback';
  });
  new IntersectionObserver(([entry]) => {
    st.visible = entry.isIntersecting;
    sync();
  }).observe(stage);
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
  new ResizeObserver(layout).observe(stage);

  layout();
  sync();
}
