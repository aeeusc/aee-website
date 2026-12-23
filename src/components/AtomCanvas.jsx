// The interactive 3D atom on the About page. Moved out of About.jsx
// 2026-12-23 so three.js is only downloaded there.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;

export default function AtomCanvas() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const W = mount.clientWidth;
    const H = mount.clientHeight;

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 1000);
    camera.position.set(0, 0, 25);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1));
    const dir = new THREE.DirectionalLight(0xffffff, 1.5);
    dir.position.set(5, 10, 7);
    scene.add(dir);

    const atomGroup = new THREE.Group();
    atomGroup.position.set(0, 0, 0);
    scene.add(atomGroup);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x3C596F,
      emissive: new THREE.Color(0x1a3f7a),
      emissiveIntensity: 1.2,
      roughness: 0.2,
      metalness: 0.0,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    [[0, 0], [Math.PI / 3, 0], [0, Math.PI / 3]].forEach(([rx, ry]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(4, 0.15, 32, 100), ringMat);
      ring.rotation.x = rx;
      ring.rotation.y = ry;
      atomGroup.add(ring);
    });

    const loader = new SVGLoader();
    loader.load(
      asset("/bolt_v2.svg"),
      (data) => {
        const boltGroup = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({
          color: 0x47668A,
          emissive: new THREE.Color(0x47668A),
          emissiveIntensity: 1.0,
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
          roughness: 0.2,
          metalness: 0.0,
        });
        for (const path of data.paths) {
          for (const shape of SVGLoader.createShapes(path)) {
            const geom = new THREE.ExtrudeGeometry(shape, {
              depth: 10,
              bevelEnabled: false,
              curveSegments: 24,
            });
            geom.center();
            boltGroup.add(new THREE.Mesh(geom, mat));
          }
        }
        boltGroup.rotation.x = Math.PI;
        boltGroup.scale.setScalar(0.035);
        boltGroup.position.set(0, 0, 0);
        atomGroup.add(boltGroup);
      },
      undefined,
      (e) => console.error("SVG load error:", e)
    );

    atomGroup.rotation.y = 0.2;
    atomGroup.rotation.x = 0.1;

    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    const dragSpeed = 0.01;

    function onPointerDown(e) {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.style.cursor = "grabbing";
    }
    function onPointerMove(e) {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      atomGroup.rotation.y += dx * dragSpeed;
      atomGroup.rotation.x += dy * dragSpeed;
    }
    function onPointerUp() {
      isDragging = false;
      renderer.domElement.style.cursor = "grab";
    }

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    let animId;
    function animate() {
      animId = requestAnimationFrame(animate);
      if (!isDragging) {
        atomGroup.rotation.y += 0.008;
      }
      renderer.render(scene, camera);
    }
    animate();

    function onResize() {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
