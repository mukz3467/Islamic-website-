import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface QiblaCompass3DProps {
  bearingDeg: number;
  cityLabel: string;
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createDialTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Deep emerald face gradient
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.49);
  grad.addColorStop(0, '#0f3b2b');
  grad.addColorStop(0.62, '#072219');
  grad.addColorStop(1, '#04140e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Concentric fine golden rings
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.38)';
  ctx.lineWidth = 2;
  [456, 422, 330, 170].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Subtle 8-pointed Islamic geometric rosette at center
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.24)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 2; k++) {
    ctx.save();
    ctx.rotate((k * Math.PI) / 4);
    const s = 180;
    ctx.strokeRect(-s, -s, s * 2, s * 2);
    ctx.restore();
  }
  ctx.restore();

  // 72 degree tick marks
  for (let i = 0; i < 72; i++) {
    const angle = (i / 72) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 18 === 0;
    const isMedium = i % 9 === 0;
    const rOuter = 446;
    const rInner = isMajor ? 398 : isMedium ? 412 : 426;
    ctx.strokeStyle = isMajor ? '#e6cb7a' : 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = isMajor ? 4 : isMedium ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
    ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
    ctx.stroke();
  }

  // Cardinal labels
  ctx.fillStyle = '#f4f1e8';
  ctx.font = '600 44px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cardinals: [string, number][] = [
    ['N', -Math.PI / 2],
    ['E', 0],
    ['S', Math.PI / 2],
    ['W', Math.PI],
  ];
  cardinals.forEach(([label, rad]) => {
    ctx.fillStyle = label === 'N' ? '#e6cb7a' : '#d5dfd8';
    ctx.fillText(label, cx + Math.cos(rad) * 362, cy + Math.sin(rad) * 362);
  });

  // Intercardinals
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(212, 175, 55, 0.72)';
  const inter: [string, number][] = [
    ['NE', -Math.PI / 4],
    ['SE', Math.PI / 4],
    ['SW', (3 * Math.PI) / 4],
    ['NW', (-3 * Math.PI) / 4],
  ];
  inter.forEach(([label, rad]) => {
    ctx.fillText(label, cx + Math.cos(rad) * 362, cy + Math.sin(rad) * 362);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function QiblaCompass3D({ bearingDeg, cityLabel }: QiblaCompass3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetBearingRef = useRef<number>(bearingDeg);

  useEffect(() => {
    targetBearingRef.current = bearingDeg;
  }, [bearingDeg]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const w = container.clientWidth || 440;
    const h = container.clientHeight || 380;
    renderer.setSize(w, h);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    camera.position.set(0, 4.9, 3.6);
    camera.lookAt(0, 0, 0);

    // 3-point balanced studio lighting rig
    const hemi = new THREE.HemisphereLight(0x9ee0c4, 0x051811, 0.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1cc, 2.3);
    key.position.set(4, 7, 4);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xd4af37, 1.1);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    // Materials
    const brushedGold = new THREE.MeshPhysicalMaterial({
      color: 0xd9b54a,
      metalness: 0.94,
      roughness: 0.19,
      clearcoat: 0.5,
      clearcoatRoughness: 0.15,
    });

    const darkBronze = new THREE.MeshPhysicalMaterial({
      color: 0x4b3b18,
      metalness: 0.84,
      roughness: 0.42,
    });

    const kaabaObsidian = new THREE.MeshStandardMaterial({
      color: 0x111312,
      metalness: 0.25,
      roughness: 0.6,
    });

    const dialTexture = createDialTexture();
    dialTexture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const dialMaterial = new THREE.MeshStandardMaterial({
      map: dialTexture,
      roughness: 0.45,
      metalness: 0.22,
    });

    const crystalGlass = new THREE.MeshPhysicalMaterial({
      color: 0xe9f6ef,
      transparent: true,
      opacity: isSoftwareGl ? 0.16 : 0.22,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
      depthWrite: false,
    });

    const geometriesToDispose: THREE.BufferGeometry[] = [];

    // Composite 9-part Compass Assembly
    const compassGroup = new THREE.Group();
    scene.add(compassGroup);

    // 1. Lathe-turned stepped brass casing
    const profile = [
      new THREE.Vector2(0, -0.34),
      new THREE.Vector2(1.78, -0.34),
      new THREE.Vector2(1.94, -0.22),
      new THREE.Vector2(1.98, 0.06),
      new THREE.Vector2(1.92, 0.24),
      new THREE.Vector2(1.74, 0.28),
      new THREE.Vector2(1.66, 0.2),
      new THREE.Vector2(1.66, 0.02),
    ];
    const bodyGeo = new THREE.LatheGeometry(profile, 64);
    geometriesToDispose.push(bodyGeo);
    const bodyMesh = new THREE.Mesh(bodyGeo, brushedGold);
    compassGroup.add(bodyMesh);

    // 2. Knurled Dark Bronze Waist Band
    const waistGeo = new THREE.CylinderGeometry(1.99, 1.99, 0.14, 48);
    geometriesToDispose.push(waistGeo);
    const waistMesh = new THREE.Mesh(waistGeo, darkBronze);
    waistMesh.position.y = -0.06;
    compassGroup.add(waistMesh);

    // 3. Compass Rose Dial Face
    const dialGeo = new THREE.CircleGeometry(1.66, 64);
    dialGeo.rotateX(-Math.PI / 2);
    geometriesToDispose.push(dialGeo);
    const dialMesh = new THREE.Mesh(dialGeo, dialMaterial);
    dialMesh.position.y = 0.03;
    compassGroup.add(dialMesh);

    // 4. Inner Raised Gold Bezel Ring
    const bezelGeo = new THREE.TorusGeometry(1.69, 0.05, 16, 64);
    bezelGeo.rotateX(Math.PI / 2);
    geometriesToDispose.push(bezelGeo);
    const bezelMesh = new THREE.Mesh(bezelGeo, brushedGold);
    bezelMesh.position.y = 0.25;
    compassGroup.add(bezelMesh);

    // 5. Rotating Qibla Pointer Group (Needle + Kaaba Rim Indicator)
    const pointerGroup = new THREE.Group();
    pointerGroup.position.y = 0.11;
    compassGroup.add(pointerGroup);

    // Front Qibla Spear (points along -Z = North at rotation 0)
    const needleFrontShape = new THREE.Shape();
    needleFrontShape.moveTo(0, 1.34);
    needleFrontShape.lineTo(0.14, 0.08);
    needleFrontShape.lineTo(0, -0.04);
    needleFrontShape.lineTo(-0.14, 0.08);
    needleFrontShape.closePath();

    const needleFrontGeo = new THREE.ExtrudeGeometry(needleFrontShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    needleFrontGeo.rotateX(-Math.PI / 2);
    geometriesToDispose.push(needleFrontGeo);
    const needleFront = new THREE.Mesh(needleFrontGeo, brushedGold);
    pointerGroup.add(needleFront);

    // Counterweight tail (dark bronze)
    const needleTailGeo = new THREE.BoxGeometry(0.1, 0.04, 0.65);
    geometriesToDispose.push(needleTailGeo);
    const needleTail = new THREE.Mesh(needleTailGeo, darkBronze);
    needleTail.position.set(0, 0.01, 0.36);
    pointerGroup.add(needleTail);

    // 6. Miniature Architectural Kaaba Marker on the Qibla Bearing
    const kaabaGroup = new THREE.Group();
    kaabaGroup.position.set(0, 0.07, -1.46);
    const kaabaCubeGeo = new THREE.BoxGeometry(0.16, 0.18, 0.16);
    geometriesToDispose.push(kaabaCubeGeo);
    const kaabaCube = new THREE.Mesh(kaabaCubeGeo, kaabaObsidian);
    const kaabaBandGeo = new THREE.BoxGeometry(0.168, 0.032, 0.168);
    geometriesToDispose.push(kaabaBandGeo);
    const kaabaBand = new THREE.Mesh(kaabaBandGeo, brushedGold);
    kaabaBand.position.y = 0.035;
    kaabaGroup.add(kaabaCube, kaabaBand);
    pointerGroup.add(kaabaGroup);

    // 7. Central Pivot Finial Cap
    const capGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.12, 24);
    geometriesToDispose.push(capGeo);
    const capMesh = new THREE.Mesh(capGeo, brushedGold);
    capMesh.position.y = 0.15;
    compassGroup.add(capMesh);

    // 8. Sapphire Crystal Cover
    const glassGeo = new THREE.CircleGeometry(1.68, 64);
    glassGeo.rotateX(-Math.PI / 2);
    geometriesToDispose.push(glassGeo);
    const glassMesh = new THREE.Mesh(glassGeo, crystalGlass);
    glassMesh.position.y = 0.27;
    glassMesh.renderOrder = 2;
    compassGroup.add(glassMesh);

    // 9. North Suspension Crown Loop
    const crownGeo = new THREE.TorusGeometry(0.24, 0.042, 16, 36);
    geometriesToDispose.push(crownGeo);
    const crownMesh = new THREE.Mesh(crownGeo, brushedGold);
    crownMesh.position.set(0, 0.04, -2.14);
    crownMesh.rotation.x = Math.PI / 2;
    compassGroup.add(crownMesh);

    // Interactive drag-to-tilt inspection
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    const targetTilt = { x: 0.08, y: -0.18 };
    const currentTilt = { x: 0.08, y: -0.18 };
    let currentBearingRad = -THREE.MathUtils.degToRad(targetBearingRef.current);

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetTilt.y = THREE.MathUtils.clamp(targetTilt.y + dx * 0.008, -0.75, 0.75);
      targetTilt.x = THREE.MathUtils.clamp(targetTilt.x + dy * 0.008, -0.45, 0.45);
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw <= 0 || nh <= 0) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      // Bearing clockwise from North (-Z) corresponds to negative Y rotation in Three.js
      const desiredRad = -THREE.MathUtils.degToRad(targetBearingRef.current);
      // Shortest angular path interpolation
      let diff = desiredRad - currentBearingRad;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      currentBearingRad += diff * (1 - Math.exp(-5.5 * delta));
      pointerGroup.rotation.y = currentBearingRad;

      currentTilt.x = THREE.MathUtils.damp(currentTilt.x, targetTilt.x, 5, delta);
      currentTilt.y = THREE.MathUtils.damp(currentTilt.y, targetTilt.y, 5, delta);

      const gentleFloat = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.9) * 0.05;
      compassGroup.position.y = gentleFloat;
      compassGroup.rotation.x = currentTilt.x;
      compassGroup.rotation.y = currentTilt.y;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      resizeObserver.disconnect();
      geometriesToDispose.forEach((g) => g.dispose());
      brushedGold.dispose();
      darkBronze.dispose();
      kaabaObsidian.dispose();
      dialMaterial.dispose();
      dialTexture.dispose();
      crystalGlass.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#071f17] border border-[#d4af37]/20">
      <div
        ref={mountRef}
        role="img"
        aria-label={`Interactive 3D Qibla compass pointing ${bearingDeg} degrees toward Makkah from ${cityLabel}`}
        className="h-full w-full min-h-[340px] sm:min-h-[400px]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#041510]/90 via-[#041510]/40 to-transparent px-5 py-4 text-xs text-[#b7c6bd]">
        <span>Drag compass to inspect in 3D</span>
        <span className="font-medium text-[#e6cb7a] tabular-nums">
          Kaaba Bearing · {bearingDeg}°
        </span>
      </div>
    </div>
  );
}
