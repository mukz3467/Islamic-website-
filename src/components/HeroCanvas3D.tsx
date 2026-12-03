import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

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

// Creates a beveled 8-pointed Rub el Hizb (two overlapping squares) ring shape
function createStarSquareFrame(outerHalf: number, innerHalf: number): THREE.Shape {
  const outer = new THREE.Shape();
  outer.moveTo(-outerHalf, -outerHalf);
  outer.lineTo(outerHalf, -outerHalf);
  outer.lineTo(outerHalf, outerHalf);
  outer.lineTo(-outerHalf, outerHalf);
  outer.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-innerHalf, -innerHalf);
  hole.lineTo(-innerHalf, innerHalf);
  hole.lineTo(innerHalf, innerHalf);
  hole.lineTo(innerHalf, -innerHalf);
  hole.closePath();
  outer.holes.push(hole);

  return outer;
}

// Creates a refined architectural crescent moon profile
function createCrescentShape(outerR: number, innerR: number, offsetX: number): THREE.Shape {
  const shape = new THREE.Shape();
  const segments = 48;
  // Find intersection angle between two circles
  const d = offsetX;
  const cosA = (outerR * outerR + d * d - innerR * innerR) / (2 * outerR * d);
  const clampedCosA = Math.max(-0.98, Math.min(0.98, cosA));
  const angleA = Math.acos(clampedCosA);

  // Outer arc from +angleA counterclockwise around left side to -angleA
  const startOuter = angleA;
  const endOuter = Math.PI * 2 - angleA;
  for (let i = 0; i <= segments; i++) {
    const t = startOuter + (endOuter - startOuter) * (i / segments);
    const x = Math.cos(t) * outerR;
    const y = Math.sin(t) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  // Inner arc back from bottom intersection to top intersection
  const ix = Math.cos(endOuter) * outerR;
  const iy = Math.sin(endOuter) * outerR;
  const startInner = Math.atan2(iy, ix - d);
  const endInner = Math.atan2(Math.sin(startOuter) * outerR, Math.cos(startOuter) * outerR - d);
  let sweep = endInner - startInner;
  if (sweep > 0) sweep -= Math.PI * 2;
  if (Math.abs(sweep) > Math.PI) sweep = endInner - startInner;

  for (let i = 1; i <= segments; i++) {
    const t = startInner + sweep * (i / segments);
    const x = d + Math.cos(t) * innerR;
    const y = Math.sin(t) * innerR;
    shape.lineTo(x, y);
  }

  shape.closePath();
  return shape;
}

const _dummy = new THREE.Object3D();

export default function HeroCanvas3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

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

    const initialW = container.clientWidth || 520;
    const initialH = container.clientHeight || 520;
    renderer.setSize(initialW, initialH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Mandatory studio environment map for PBR gold reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, initialW / initialH, 0.1, 100);
    camera.position.set(0, 0.15, 7.6);
    camera.lookAt(0, 0, 0);

    // Warm key light + cool emerald hemisphere fill + golden rim
    const hemiLight = new THREE.HemisphereLight(0x8be2c0, 0x051a12, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0c8, 2.2);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4af37, 1.3);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    // PBR Materials with clear roughness/metalness contrast
    const brushedGold = new THREE.MeshPhysicalMaterial({
      color: 0xd9b54a,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
    });

    const antiqueBronze = new THREE.MeshPhysicalMaterial({
      color: 0x9b7a2c,
      metalness: 0.85,
      roughness: 0.36,
    });

    const deepEmerald = new THREE.MeshPhysicalMaterial({
      color: 0x0b3a29,
      metalness: 0.15,
      roughness: 0.52,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
    });

    const warmLanternGlow = new THREE.MeshStandardMaterial({
      color: 0xf6de8c,
      emissive: 0xd4af37,
      emissiveIntensity: 0.85,
      roughness: 0.3,
      metalness: 0.2,
    });

    // Composite 10+ part Islamic Architectural Astrolabe Group
    const astrolabeRoot = new THREE.Group();
    scene.add(astrolabeRoot);

    const geometriesToDispose: THREE.BufferGeometry[] = [];

    // 1. Outer Armillary Ring
    const outerRingGeo = new THREE.TorusGeometry(2.25, 0.045, 20, 96);
    geometriesToDispose.push(outerRingGeo);
    const outerRing = new THREE.Mesh(outerRingGeo, brushedGold);
    astrolabeRoot.add(outerRing);

    // 2. Secondary Tilted Celestial Meridian Ring
    const meridianGeo = new THREE.TorusGeometry(2.04, 0.025, 16, 96);
    geometriesToDispose.push(meridianGeo);
    const meridianRing = new THREE.Mesh(meridianGeo, antiqueBronze);
    meridianRing.rotation.x = Math.PI * 0.22;
    meridianRing.rotation.y = Math.PI * 0.16;
    astrolabeRoot.add(meridianRing);

    // 3 & 4. Rub el Hizb 8-Pointed Star (two interlocked beveled square frames)
    const starFrameShape = createStarSquareFrame(1.42, 1.24);
    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.022,
      bevelSegments: 3,
    };
    const starSquareGeo = new THREE.ExtrudeGeometry(starFrameShape, extrudeOpts);
    starSquareGeo.center();
    geometriesToDispose.push(starSquareGeo);

    const starGroup = new THREE.Group();
    const starSquareA = new THREE.Mesh(starSquareGeo, brushedGold);
    const starSquareB = new THREE.Mesh(starSquareGeo, brushedGold);
    starSquareB.rotation.z = Math.PI / 4;
    starSquareB.position.z = 0.03;
    starGroup.add(starSquareA, starSquareB);
    astrolabeRoot.add(starGroup);

    // 5. Inner Emerald Octagonal Medallion Core
    const emeraldCoreGeo = new THREE.CylinderGeometry(0.92, 0.92, 0.08, 8);
    emeraldCoreGeo.rotateX(Math.PI / 2);
    geometriesToDispose.push(emeraldCoreGeo);
    const emeraldCore = new THREE.Mesh(emeraldCoreGeo, deepEmerald);
    emeraldCore.position.z = -0.05;
    starGroup.add(emeraldCore);

    // 6. Inner Gold Filigree Halo Ring
    const innerHaloGeo = new THREE.TorusGeometry(0.94, 0.03, 16, 64);
    geometriesToDispose.push(innerHaloGeo);
    const innerHalo = new THREE.Mesh(innerHaloGeo, brushedGold);
    innerHalo.position.z = 0.02;
    starGroup.add(innerHalo);

    // 7. Central Sculpted Crescent Moon
    const crescentShape = createCrescentShape(0.56, 0.44, 0.21);
    const crescentGeo = new THREE.ExtrudeGeometry(crescentShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.018,
      bevelSegments: 3,
    });
    crescentGeo.center();
    geometriesToDispose.push(crescentGeo);
    const crescentMesh = new THREE.Mesh(crescentGeo, brushedGold);
    crescentMesh.position.set(-0.04, 0.02, 0.14);
    crescentMesh.rotation.z = -0.18;
    astrolabeRoot.add(crescentMesh);

    // 8. Eight-Pointed Companion Star beside the Crescent
    const smallStarGeo = new THREE.OctahedronGeometry(0.11, 0);
    geometriesToDispose.push(smallStarGeo);
    const companionStar = new THREE.Mesh(smallStarGeo, warmLanternGlow);
    companionStar.position.set(0.28, 0.12, 0.18);
    astrolabeRoot.add(companionStar);

    // 9. Eight Accent Finial Pins around the Outer Ring (InstancedMesh)
    const pinGeo = new THREE.OctahedronGeometry(0.06, 0);
    geometriesToDispose.push(pinGeo);
    const pinInstances = new THREE.InstancedMesh(pinGeo, brushedGold, 8);
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      _dummy.position.set(Math.cos(angle) * 2.25, Math.sin(angle) * 2.25, 0);
      _dummy.rotation.set(0, 0, angle);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      pinInstances.setMatrixAt(i, _dummy.matrix);
    }
    pinInstances.instanceMatrix.needsUpdate = true;
    pinInstances.computeBoundingSphere();
    astrolabeRoot.add(pinInstances);

    // 10. Floating Golden Lantern Light Motes (InstancedMesh)
    const moteCount = 68;
    const moteGeo = new THREE.OctahedronGeometry(0.022, 0);
    geometriesToDispose.push(moteGeo);
    const motes = new THREE.InstancedMesh(moteGeo, warmLanternGlow, moteCount);
    motes.frustumCulled = false;

    const moteSeeds = Array.from({ length: moteCount }, (_, i) => ({
      x: (((i * 73) % 100) / 100 - 0.5) * 6.8,
      y: (((i * 41) % 100) / 100 - 0.5) * 5.6,
      z: (((i * 29) % 100) / 100 - 0.5) * 3.2 - 0.6,
      speed: 0.12 + ((i * 19) % 100) / 380,
      phase: (i * 1.37) % (Math.PI * 2),
      scale: 0.55 + ((i * 31) % 100) / 120,
    }));

    const updateMotes = (elapsed: number) => {
      for (let i = 0; i < moteCount; i++) {
        const s = moteSeeds[i];
        const yWrapped = ((s.y + elapsed * s.speed + 2.8) % 5.6) - 2.8;
        const xDrift = s.x + Math.sin(elapsed * 0.45 + s.phase) * 0.18;
        _dummy.position.set(xDrift, yWrapped, s.z);
        _dummy.rotation.set(elapsed * 0.3 + s.phase, elapsed * 0.25, 0);
        const pulse = s.scale * (0.85 + 0.15 * Math.sin(elapsed * 1.4 + s.phase));
        _dummy.scale.setScalar(pulse);
        _dummy.updateMatrix();
        motes.setMatrixAt(i, _dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;
    };
    updateMotes(0);
    scene.add(motes);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth pointer parallax tracking
    const targetPointer = { x: 0, y: 0 };
    const currentTilt = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      targetPointer.x = THREE.MathUtils.clamp(nx, -1, 1);
      targetPointer.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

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

    const renderFrame = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      currentTilt.x = THREE.MathUtils.damp(currentTilt.x, targetPointer.y * 0.22, 3.2, delta);
      currentTilt.y = THREE.MathUtils.damp(currentTilt.y, targetPointer.x * 0.28, 3.2, delta);

      astrolabeRoot.rotation.x = currentTilt.x + Math.sin(elapsed * 0.32) * 0.06;
      astrolabeRoot.rotation.y = currentTilt.y + Math.sin(elapsed * 0.24) * 0.14;
      astrolabeRoot.position.y = Math.sin(elapsed * 0.55) * 0.09;

      starGroup.rotation.z = elapsed * 0.08;
      meridianRing.rotation.y = Math.PI * 0.16 + elapsed * 0.14;
      meridianRing.rotation.z = elapsed * 0.06;
      companionStar.rotation.y = elapsed * 0.9;

      updateMotes(elapsed);
      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        if (isSoftwareGl) {
          afterDraw(renderFrame);
        } else {
          frameId = requestAnimationFrame(renderFrame);
        }
      }
    };

    if (prefersReducedMotion) {
      astrolabeRoot.rotation.set(0.1, -0.22, 0);
      renderer.render(scene, camera);
    } else {
      renderFrame();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      resizeObserver.disconnect();
      geometriesToDispose.forEach((g) => g.dispose());
      brushedGold.dispose();
      antiqueBronze.dispose();
      deepEmerald.dispose();
      warmLanternGlow.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="h-full w-full select-none"
    />
  );
}
