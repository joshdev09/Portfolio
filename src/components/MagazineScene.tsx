import { useEffect, useRef } from "react";
import * as THREE from "three";

function createSoftCircleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const center = size / 2;
    const gradient = ctx.createRadialGradient(center, center, 0, center, center, center);
    gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.35, "rgba(255, 255, 255, 0.85)");
    gradient.addColorStop(0.7, "rgba(255, 255, 255, 0.2)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export default function MagazineScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 1.9, 7.6);
    camera.lookAt(0, -0.4, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 2. Flowing 3D Wireframe + Particle Wave Grid
    const waveGroup = new THREE.Group();
    scene.add(waveGroup);

    const WIDTH = 20;
    const HEIGHT = 14;
    const SEG_X = 68;
    const SEG_Y = 48;

    const waveGeometry = new THREE.PlaneGeometry(WIDTH, HEIGHT, SEG_X, SEG_Y);
    const posAttr = waveGeometry.attributes.position as THREE.BufferAttribute;
    const vertexCount = posAttr.count;

    // Store base XY coordinates so Z waves smoothly without drift
    const baseCoords = new Float32Array(vertexCount * 2);
    const colors = new Float32Array(vertexCount * 3);
    for (let i = 0; i < vertexCount; i++) {
      baseCoords[i * 2] = posAttr.getX(i);
      baseCoords[i * 2 + 1] = posAttr.getY(i);
    }

    waveGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    // Subtle dark obsidian veil beneath the wireframe so crests read cleanly over crimson
    const veilMaterial = new THREE.MeshBasicMaterial({
      color: 0x160208,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const veilMesh = new THREE.Mesh(waveGeometry, veilMaterial);
    veilMesh.position.z = -0.04;
    waveGroup.add(veilMesh);

    // Minimalist wireframe grid
    const wireMaterial = new THREE.MeshBasicMaterial({
      color: 0xff9ec0,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const wireMesh = new THREE.Mesh(waveGeometry, wireMaterial);
    waveGroup.add(wireMesh);

    // Crisp glowing particle nodes on grid intersections
    const circleTexture = createSoftCircleTexture();
    const pointsMaterial = new THREE.PointsMaterial({
      size: 0.11,
      map: circleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const pointsMesh = new THREE.Points(waveGeometry, pointsMaterial);
    waveGroup.add(pointsMesh);

    // Position the wave sweeping across the lower-right & background
    const updateResponsivePlacement = () => {
      const isMobile = window.innerWidth < 768;
      if (isMobile) {
        waveGroup.rotation.set(-Math.PI * 0.37, 0.08, -0.18);
        waveGroup.position.set(0.2, -1.65, -1.2);
        waveGroup.scale.set(0.86, 0.86, 0.86);
        pointsMaterial.size = 0.12;
      } else {
        waveGroup.rotation.set(-Math.PI * 0.35, 0.14, -0.22);
        waveGroup.position.set(1.6, -1.35, -0.3);
        waveGroup.scale.set(1.08, 1.08, 1.08);
        pointsMaterial.size = 0.105;
      }
    };
    updateResponsivePlacement();

    // 3. Smooth Mouse, Touch & Scroll Tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let scrollY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        targetMouseX = (touch.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = (touch.clientY / window.innerHeight - 0.5) * 2;
      }
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    const handleResize = () => {
      if (!container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      updateResponsivePlacement();
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    // Reusable color palette for crests (white/blush) and troughs (deep crimson)
    const troughColor = new THREE.Color(0x6e0024);
    const midColor = new THREE.Color(0xff4d88);
    const crestColor = new THREE.Color(0xffffff);
    const tempColor = new THREE.Color();

    // 4. Animation Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      mouseX += (targetMouseX - mouseX) * 0.055;
      mouseY += (targetMouseY - mouseY) * 0.055;

      // Map normalized cursor onto wave plane space for subtle interactive ripples
      const cursorPlaneX = mouseX * 6.5;
      const cursorPlaneY = -mouseY * 4.5;

      const colorAttr = waveGeometry.attributes.color as THREE.BufferAttribute;

      for (let i = 0; i < vertexCount; i++) {
        const x = baseCoords[i * 2];
        const y = baseCoords[i * 2 + 1];

        // Flowing editorial multi-layered sine waves
        const primaryWave = Math.sin(x * 0.42 + t * 0.72) * Math.cos(y * 0.36 + t * 0.52) * 0.72;
        const secondaryWave = Math.sin((x + y) * 0.28 - t * 0.45) * 0.34;
        const microSwell = Math.cos(y * 0.65 + t * 0.9) * 0.14;

        // Interactive Gaussian cursor ripple
        const dx = x - cursorPlaneX;
        const dy = y - cursorPlaneY;
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq);
        const ripple =
          Math.exp(-distSq * 0.11) *
          (0.45 + Math.sin(dist * 1.8 - t * 3.2) * 0.22);

        const z = primaryWave + secondaryWave + microSwell + ripple;
        posAttr.setZ(i, z);

        // Normalize height roughly into [0, 1] for vertex color gradient
        const hNorm = Math.min(1, Math.max(0, (z + 0.95) / 2.2));
        if (hNorm < 0.55) {
          tempColor.lerpColors(troughColor, midColor, hNorm / 0.55);
        } else {
          tempColor.lerpColors(midColor, crestColor, (hNorm - 0.55) / 0.45);
        }

        // Subtle brightness boost near cursor ripple
        const cursorGlow = Math.exp(-distSq * 0.14) * 0.35;
        colorAttr.setXYZ(
          i,
          Math.min(1, tempColor.r + cursorGlow),
          Math.min(1, tempColor.g + cursorGlow * 0.85),
          Math.min(1, tempColor.b + cursorGlow * 0.95)
        );
      }

      posAttr.needsUpdate = true;
      colorAttr.needsUpdate = true;

      // Gentle camera parallax & scroll depth integration
      const vh = window.innerHeight || 900;
      const scrollProgress = Math.min(Math.max(scrollY / vh, 0), 1);

      camera.position.x = mouseX * 0.35;
      camera.position.y = 1.9 - mouseY * 0.22 + scrollProgress * 0.45;
      camera.position.z = 7.6 + scrollProgress * 1.4;
      camera.lookAt(0, -0.45 - scrollProgress * 0.25, 0);

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      waveGeometry.dispose();
      veilMaterial.dispose();
      wireMaterial.dispose();
      pointsMaterial.dispose();
      circleTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
}
