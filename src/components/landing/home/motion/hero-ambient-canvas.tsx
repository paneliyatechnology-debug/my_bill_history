"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Ultra-lightweight Three.js ambient particle & geometric depth layer for the Hero section.
 * - Dynamically imported with ssr: false to keep initial HTML/LCP instant
 * - Capped DPR (<= 1.5), low-power WebGL preference, ~44 particles + 2 subtle wireframes
 * - Pauses automatically when scrolled out of view or when tab is backgrounded
 * - Skips rendering completely when prefers-reduced-motion: reduce is set
 */
export function HeroAmbientCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 560;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.z = 11;

    // 1. Soft floating particles (indigo & teal accents)
    const particleCount = 44;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const indigo = new THREE.Color("#4338ca");
    const teal = new THREE.Color("#0f9d8a");

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;

      const c = i % 2 === 0 ? indigo : teal;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particlesGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // 2. Subtle floating 3D geometric accents on right/upper ambient zone
    const ringGeo = new THREE.TorusGeometry(1.55, 0.025, 8, 40);
    const ringMat = new THREE.MeshBasicMaterial({
      color: "#4338ca",
      wireframe: true,
      transparent: true,
      opacity: 0.08,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(4.6, 1.5, -1.5);
    scene.add(ring);

    const polyGeo = new THREE.OctahedronGeometry(0.85, 0);
    const polyMat = new THREE.MeshBasicMaterial({
      color: "#0f9d8a",
      wireframe: true,
      transparent: true,
      opacity: 0.1,
    });
    const poly = new THREE.Mesh(polyGeo, polyMat);
    poly.position.set(3.2, -2.1, -0.8);
    scene.add(poly);

    // Pointer parallax (desktop fine pointers only)
    let targetX = 0;
    let targetY = 0;
    const isFinePointer = window.matchMedia?.("(pointer: fine)").matches;
    const onPointerMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.45;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };
    if (isFinePointer) {
      window.addEventListener("mousemove", onPointerMove, { passive: true });
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || !renderer) return;
      const w = Math.max(1, entry.contentRect.width);
      const h = Math.max(1, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(container);

    let rafId = 0;
    const startTime = performance.now();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || document.visibilityState === "hidden" || !renderer) {
        return;
      }

      const elapsed = (performance.now() - startTime) * 0.001;
      particles.rotation.y = elapsed * 0.065 + targetX * 0.25;
      particles.rotation.x = Math.sin(elapsed * 0.38) * 0.045 + targetY * 0.18;

      ring.rotation.x = elapsed * 0.36 + targetY * 0.35;
      ring.rotation.y = elapsed * 0.48 + targetX * 0.35;
      ring.position.y = 1.5 + Math.sin(elapsed * 1.4) * 0.18;

      poly.rotation.x = elapsed * 0.45;
      poly.rotation.z = elapsed * 0.34;
      poly.position.y = -2.1 + Math.cos(elapsed * 1.5) * 0.16;

      renderer.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (isFinePointer) {
        window.removeEventListener("mousemove", onPointerMove);
      }
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      particlesGeo.dispose();
      particlesMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      polyGeo.dispose();
      polyMat.dispose();

      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-[1] pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    />
  );
}
