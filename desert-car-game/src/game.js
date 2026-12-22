import * as THREE from 'three';

const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0xf7c873, 80, 420);

const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 1000);
const sun = new THREE.DirectionalLight(0xfff2cc, 3.2);
sun.position.set(60, 90, 30);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -80; sun.shadow.camera.right = 80;
sun.shadow.camera.top = 80; sun.shadow.camera.bottom = -80;
scene.add(sun, new THREE.HemisphereLight(0xbfe3ff, 0xd97706, 1.1));

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const mat = (color, rough = 0.9, metal = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
const box = (w, h, d, color, x = 0, y = 0, z = 0, rough = 0.9, metal = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, rough, metal));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
};

// Ground: sand with procedural color variation
const groundGeo = new THREE.PlaneGeometry(900, 900, 90, 90);
const pos = groundGeo.attributes.position;
const colors = [];
const sandA = new THREE.Color(0xe8b96a), sandB = new THREE.Color(0xc98a3d), tmp = new THREE.Color();
for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i), y = pos.getY(i);
  const d = Math.abs(x);
  pos.setZ(i, d > 14 ? Math.sin(x * 0.05) * Math.cos(y * 0.04) * 2.2 + Math.random() * 0.25 : 0);
  tmp.copy(sandA).lerp(sandB, Math.random() * 0.55);
  colors.push(tmp.r, tmp.g, tmp.b);
}
groundGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
groundGeo.computeVertexNormals();
const ground = new THREE.Mesh(groundGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

// Dirt road
const road = new THREE.Mesh(new THREE.PlaneGeometry(13, 900), mat(0x8a6a48, 1));
road.rotation.x = -Math.PI / 2; road.position.y = 0.03; road.receiveShadow = true; scene.add(road);
for (let z = -440; z < 450; z += 12) {
  const line = box(0.35, 0.04, 5, 0xfde68a, 0, 0.06, z); line.castShadow = false; scene.add(line);
}

// Mud-brick house
function mudHouse(x, z, s = 1, rot = 0) {
  const g = new THREE.Group();
  g.add(box(10, 6, 9, 0xa16207, 0, 3, 0, 1));
  g.add(box(11, 0.8, 10, 0x854d0e, 0, 6.4, 0, 1));
  g.add(box(1.8, 3.4, 0.25, 0x451a03, 0, 1.7, 4.62, 0.95));
  g.add(box(1.6, 1.6, 0.25, 0x292524, -3, 3.8, 4.62));
  g.add(box(1.6, 1.6, 0.25, 0x292524, 3, 3.8, 4.62));
  for (let i = 0; i < 7; i++) g.add(box(10.1, 0.14, 9.1, 0x92400e, 0, 0.8 + i * 0.85, 0, 1));
  g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = rot; scene.add(g); return g;
}
function palm(x, z, s = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 8, 7), mat(0x92400e, 1));
  trunk.position.y = 4; trunk.rotation.z = 0.12; trunk.castShadow = true; g.add(trunk);
  for (let i = 0; i < 9; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.55, 5.5, 5), mat(i % 2 ? 0x15803d : 0x16a34a, 0.9));
    const a = (i / 9) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 2.1, 8.4, Math.sin(a) * 2.1);
    leaf.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15);
    leaf.castShadow = true; g.add(leaf);
  }
  g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
}
function cactus(x, z) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 2.6, 4, 10), mat(0x15803d, 0.85));
  body.position.y = 2; body.castShadow = true; g.add(body);
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.2, 4, 8), mat(0x16a34a, 0.85));
  arm.position.set(0.95, 2.5, 0); arm.castShadow = true; g.add(arm);
  g.position.set(x, 0, z); scene.add(g);
}
function rock(x, z, s = 1) {
  const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 0), mat(0x78716c, 1));
  r.position.set(x, 0.8 * s, z); r.scale.set(s, s * 0.75, s);
  r.rotation.set(Math.random(), Math.random(), Math.random());
  r.castShadow = r.receiveShadow = true; scene.add(r);
}
for (let z = -420; z < 440; z += 36) {
  mudHouse(-22 - Math.random() * 18, z + Math.random() * 12, 0.9 + Math.random() * 0.7, Math.random() * 0.5);
  mudHouse(24 + Math.random() * 20, z + 16 + Math.random() * 12, 0.9 + Math.random() * 0.7, -Math.random() * 0.5);
  palm(-13 - Math.random() * 8, z + 8); palm(14 + Math.random() * 8, z + 24);
  if (Math.random() > 0.45) cactus((Math.random() > 0.5 ? 1 : -1) * (11 + Math.random() * 16), z + Math.random() * 20);
  if (Math.random() > 0.5) rock((Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 20), z + Math.random() * 20, 0.7 + Math.random());
}
// Distant dunes
for (let i = 0; i < 26; i++) {
  const dune = new THREE.Mesh(new THREE.SphereGeometry(45 + Math.random() * 55, 24, 10), mat(0xdd9f4e, 1));
  const side = i % 2 ? 1 : -1;
  dune.position.set(side * (95 + Math.random() * 130), -28, -430 + i * 36);
  dune.scale.y = 0.42; dune.receiveShadow = true; scene.add(dune);
}

// Toyota-style desert pickup (generic, no official logo)
const car = new THREE.Group();
const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.55 });
const darkMat = mat(0x111827, 0.55, 0.25);
const glassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.08, metalness: 0.65 });
function cbox(w, h, d, material, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z); m.castShadow = true; car.add(m); return m;
}
cbox(2.15, 0.72, 5.3, bodyMat, 0, 0.82, 0);                 // body
cbox(1.95, 0.78, 2.0, bodyMat, 0, 1.5, -0.55);              // cab
cbox(1.78, 0.58, 0.12, glassMat, 0, 1.58, -1.58);           // windshield
cbox(0.1, 0.52, 1.55, glassMat, -1.0, 1.56, -0.55);
cbox(0.1, 0.52, 1.55, glassMat, 1.0, 1.56, -0.55);
cbox(2.0, 0.55, 1.75, bodyMat, 0, 1.12, 1.72);              // pickup bed walls base
cbox(1.72, 0.12, 1.5, darkMat, 0, 1.43, 1.72);              // bed floor
cbox(2.2, 0.42, 0.28, darkMat, 0, 0.62, -2.72);             // front bumper/grille
cbox(0.48, 0.24, 0.1, mat(0xfde68a, 0.2, 0.2), -0.72, 0.92, -2.68);
cbox(0.48, 0.24, 0.1, mat(0xfde68a, 0.2, 0.2), 0.72, 0.92, -2.68);
cbox(2.2, 0.34, 0.24, darkMat, 0, 0.58, 2.72);              // rear bumper
cbox(0.14, 0.3, 0.55, darkMat, -1.18, 1.48, -1.25);         // mirrors
cbox(0.14, 0.3, 0.55, darkMat, 1.18, 1.48, -1.25);
const wheels = [];
function wheel(x, z, front) {
  const pivot = new THREE.Group(); pivot.position.set(x, 0.52, z);
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.42, 24), darkMat);
  tire.rotation.z = Math.PI / 2; tire.castShadow = true;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.45, 12), mat(0xd1d5db, 0.3, 0.8));
  hub.rotation.z = Math.PI / 2;
  pivot.add(tire, hub); car.add(pivot);
  wheels.push({ pivot, tire, hub, front }); return pivot;
}
wheel(-1.08, -1.72, true); wheel(1.08, -1.72, true);
wheel(-1.08, 1.78, false); wheel(1.08, 1.78, false);
scene.add(car);

// Coins
const coins = [];
for (let i = 0; i < 45; i++) {
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 24),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.85 }));
  coin.rotation.x = Math.PI / 2;
  coin.position.set((Math.random() - 0.5) * 9, 1, -30 - i * 18);
  scene.add(coin); coins.push(coin);
}

// Dust / smoke particles
const particles = [];
const pGeo = new THREE.SphereGeometry(0.32, 8, 6);
function puff(x, y, z, color, life = 0.8, size = 1) {
  const m = new THREE.Mesh(pGeo, new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.55, roughness: 1 }));
  m.position.set(x, y, z); m.scale.setScalar(size); scene.add(m);
  particles.push({ m, life, max: life, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2, vz: (Math.random() - 0.5) * 2 });
}

const keys = {};
const bind = (name, on) => { keys[name] = on; };
addEventListener('keydown', e => {
  if (e.code === 'ArrowUp' || e.code === 'KeyW') bind('gas', true);
  if (e.code === 'ArrowDown' || e.code === 'KeyS') bind('brake', true);
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') bind('left', true);
  if (e.code === 'ArrowRight' || e.code === 'KeyD') bind('right', true);
  if (e.code === 'Space' || e.code === 'ShiftLeft') bind('drift', true);
});
addEventListener('keyup', e => {
  if (e.code === 'ArrowUp' || e.code === 'KeyW') bind('gas', false);
  if (e.code === 'ArrowDown' || e.code === 'KeyS') bind('brake', false);
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') bind('left', false);
  if (e.code === 'ArrowRight' || e.code === 'KeyD') bind('right', false);
  if (e.code === 'Space' || e.code === 'ShiftLeft') bind('drift', false);
});
document.querySelectorAll('#touch button').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); bind(k, true); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => bind(k, false)));
});

let running = false, speed = 0, heading = 0, steer = 0, score = 0, driftScore = 0, driftTime = 0, bounce = 0;
const vel = new THREE.Vector3();
document.getElementById('start').onclick = e => { running = true; e.target.style.display = 'none'; };

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (running) {
    const offRoad = Math.abs(car.position.x) > 6.5;
    const maxSpeed = offRoad ? 24 : 42;
    if (keys.gas) speed += (speed < maxSpeed ? 13 : 0) * dt;
    else speed -= 4.5 * dt;
    if (keys.brake) speed -= 24 * dt;
    speed = THREE.MathUtils.clamp(speed, 0, 46);

    const steerTarget = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);
    steer += (steerTarget - steer) * Math.min(1, dt * (steerTarget ? 5 : 7));
    const drifting = keys.drift && speed > 9 && Math.abs(steer) > 0.25;
    const grip = drifting ? 1.15 : 5.2;
    heading += steer * dt * (drifting ? 1.55 : 0.95) * Math.min(1, speed / 14);
    if (drifting) {
      speed = Math.max(8, speed - 5.5 * dt);
      driftTime += dt;
      driftScore += Math.round(speed * Math.abs(steer) * dt * 14);
      if (Math.random() > 0.25) puff(car.position.x, 0.45, car.position.z + 2, 0xe7e5e4, 0.9, 1.5);
      if (Math.random() > 0.4) puff(car.position.x, 0.35, car.position.z + 2.4, 0xd97706, 0.8, 1.2);
    } else if (driftTime > 0.4) {
      score += driftScore; driftScore = 0; driftTime = 0;
    }

    const forward = new THREE.Vector3(Math.sin(heading), 0, -Math.cos(heading));
    const desired = forward.multiplyScalar(speed);
    vel.lerp(desired, Math.min(1, dt * grip));
    car.position.addScaledVector(vel, dt);
    car.position.x = THREE.MathUtils.clamp(car.position.x, -55, 55);
    if (car.position.z < -430) car.position.z = 420;

    bounce = Math.sin(t * (6 + speed * 0.55)) * 0.035 * Math.min(1, speed / 18) + (offRoad ? Math.sin(t * 17) * 0.05 : 0);
    car.position.y = Math.abs(bounce);
    car.rotation.y = heading + (drifting ? steer * 0.62 : steer * 0.1);
    car.rotation.z = -steer * Math.min(0.16, speed * 0.004) + bounce * 0.35;
    car.rotation.x = keys.gas ? -0.025 : keys.brake ? 0.045 : 0;

    wheels.forEach(w => {
      w.tire.rotation.x += speed * dt * 1.9;
      w.hub.rotation.x += speed * dt * 1.9;
      if (w.front) w.pivot.rotation.y = steer * 0.48;
    });
    if (speed > 7 && Math.random() > 0.55)
      puff(car.position.x + (Math.random() - 0.5) * 2, 0.3, car.position.z + 2.6, 0xe8b96a, 0.75, 1);

    coins.forEach(c => {
      c.rotation.z += dt * 3;
      if (c.visible && c.position.distanceTo(car.position) < 2.4) { c.visible = false; score += 50; }
    });

    document.getElementById('speed').textContent = Math.round(speed * 3.6);
    document.getElementById('score').textContent = score + driftScore;
    document.getElementById('drift').textContent = driftTime > 0.2 ? `🔥 تفحيط +${driftScore}` : '';
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt;
    p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt;
    p.m.scale.multiplyScalar(1 + dt * 1.7);
    p.m.material.opacity = 0.55 * Math.max(0, p.life / p.max);
    if (p.life <= 0) { scene.remove(p.m); particles.splice(i, 1); }
  }

  const camTarget = new THREE.Vector3(
    car.position.x - Math.sin(heading) * 11,
    5.2 + speed * 0.025,
    car.position.z + Math.cos(heading) * 11
  );
  camera.position.lerp(camTarget, Math.min(1, dt * 4.5));
  camera.lookAt(car.position.x, 1.4, car.position.z - 7);
  sun.position.set(car.position.x + 60, 90, car.position.z + 30);
  sun.target.position.copy(car.position); sun.target.updateMatrixWorld();

  renderer.render(scene, camera);
}
animate();
