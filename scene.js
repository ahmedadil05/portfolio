import * as THREE from 'three';

const canvas = document.querySelector('#hero-scene');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!canvas || reduceMotion.matches) {
  // The CSS grid remains as the no-motion fallback.
} else {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const group = new THREE.Group();
  group.position.set(2.55, 0.05, 0);
  scene.add(group);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.75, 2),
    new THREE.MeshBasicMaterial({ color: 0x83dfc0, wireframe: true, transparent: true, opacity: 0.23 })
  );
  group.add(wire);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.38, 3),
    new THREE.MeshBasicMaterial({ color: 0x152a2b, wireframe: true, transparent: true, opacity: 0.32 })
  );
  group.add(core);

  const nodes = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: 0xa2f4d2 });
  for (let i = 0; i < 36; i++) {
    const point = new THREE.Vector3().randomDirection().multiplyScalar(1.48 + Math.random() * 0.35);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(i % 6 === 0 ? 0.035 : 0.018, 8, 8), material);
    dot.position.copy(point);
    nodes.add(dot);
  }
  group.add(nodes);

  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x559f9a, transparent: true, opacity: 0.36, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.004, 4, 180), ringMaterial);
  ring.rotation.set(0.7, 0.18, 0.2);
  group.add(ring);

  const starsGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(420 * 3);
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = (Math.random() - 0.5) * 12;
    positions[i + 1] = (Math.random() - 0.5) * 7;
    positions[i + 2] = (Math.random() - 0.5) * 4;
  }
  starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  scene.add(new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: 0x93cdbd, size: 0.012, transparent: true, opacity: 0.45 })));

  const pointer = { x: 0, y: 0 };
  let width = 0;
  let height = 0;
  let frame = 0;
  let visible = true;
  let userPaused = false;
  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.x = width < 700 ? 0.7 : 0;
    camera.position.z = width < 700 ? 10.5 : 9;
    camera.updateProjectionMatrix();
    group.position.x = width < 700 ? 1.15 : 2.55;
  };
  const onPointer = event => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 0.22;
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 0.16;
  };
  const draw = time => {
    if (!visible || document.hidden || reduceMotion.matches || userPaused) { frame = 0; return; }
    group.rotation.y = time * 0.00008 + pointer.x;
    group.rotation.x = Math.sin(time * 0.00012) * 0.08 + pointer.y;
    ring.rotation.z = time * 0.000035;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  };
  const start = () => { if (!frame && visible && !document.hidden && !reduceMotion.matches && !userPaused) frame = requestAnimationFrame(draw); };
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  window.addEventListener('portfolio-motion-change', event => {
    userPaused = Boolean(event.detail?.paused);
    userPaused ? stop() : start();
  });
  const visibility = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    visible ? start() : stop();
  });
  visibility.observe(canvas);
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  reduceMotion.addEventListener('change', event => event.matches ? stop() : start());
  resize();
  start();
}
