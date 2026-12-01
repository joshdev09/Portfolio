import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function MagazineScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene setup
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 7.5);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // 2. Sculptural 3D Geometry
    // We create an elegant, bold 3D curved loop/torus knot resembling the dark sculptural silhouette in the reference
    const group = new THREE.Group();
    scene.add(group);

    // Main dark sculpted form
    const mainGeometry = new THREE.TorusKnotGeometry(1.65, 0.48, 140, 48, 2, 3);
    const mainMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x120309,
      roughness: 0.28,
      metalness: 0.2,
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
      reflectivity: 0.9,
    });

    const mainMesh = new THREE.Mesh(mainGeometry, mainMaterial);
    group.add(mainMesh);

    // Secondary subtle floating orbital ring for editorial depth
    const ringGeometry = new THREE.TorusGeometry(2.8, 0.04, 32, 100);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xff3b75,
      roughness: 0.3,
      metalness: 0.7,
      transparent: true,
      opacity: 0.35,
    });
    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.rotation.x = Math.PI / 3;
    group.add(ringMesh);

    // Position group slightly to the right side on desktop, atmospheric backdrop on mobile
    const updateResponsivePosition = () => {
      const isMobile = window.innerWidth < 768;
      if (isMobile) {
        // Position slightly higher and deeper in the background to avoid competing with text
        group.position.set(0.35, 0.45, -2.2);
        group.scale.set(0.72, 0.72, 0.72);
      } else {
        group.position.set(1.65, -0.15, 0);
        group.scale.set(1.15, 1.15, 1.15);
      }
    };
    updateResponsivePosition();

    // 3. Cinematic Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xff2a5e, 1.4);
    scene.add(ambientLight);

    // Key directional light grazing with magenta tint
    const keyLight = new THREE.DirectionalLight(0xff4a7d, 3.2);
    keyLight.position.set(5, 6, 4);
    scene.add(keyLight);

    // Sharp rim light highlighting edges
    const rimLight = new THREE.DirectionalLight(0xffffff, 4.0);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    // Bottom fill light adding deep ruby reflection
    const bottomLight = new THREE.PointLight(0xa60032, 3.0, 15);
    bottomLight.position.set(0, -4, 2);
    scene.add(bottomLight);

    // 4. Smooth Mouse, Touch & Scroll tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let scrollY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      targetMouseX = (e.clientX / innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / innerHeight - 0.5) * 2;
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

      updateResponsivePosition();
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    // 5. Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Smooth lerp mouse coordinates
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      // Subtle perpetual floating animation
      mainMesh.rotation.x = elapsedTime * 0.18 + mouseY * 0.4;
      mainMesh.rotation.y = elapsedTime * 0.22 + mouseX * 0.5;
      mainMesh.rotation.z = Math.sin(elapsedTime * 0.3) * 0.15;

      ringMesh.rotation.z = elapsedTime * 0.12;
      ringMesh.rotation.y = elapsedTime * 0.08 + mouseX * 0.3;

      // Dynamic breathing scale & scroll depth while pinned behind rising second page
      const vh = window.innerHeight || 900;
      const scrollProgress = Math.min(Math.max(scrollY / vh, 0), 1);
      const isMobile = window.innerWidth < 768;
      const baseY = isMobile ? 0.45 : -0.15;
      const baseZ = isMobile ? -2.2 : 0;

      group.position.y = baseY + Math.sin(elapsedTime * 1.2) * 0.08 + scrollProgress * 0.25;
      group.position.z = baseZ - scrollProgress * 1.4;
      group.rotation.y = mouseX * 0.25 + scrollProgress * 0.85;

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

      mainGeometry.dispose();
      mainMaterial.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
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
