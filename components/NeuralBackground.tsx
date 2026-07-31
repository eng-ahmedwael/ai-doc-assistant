'use client';

import React, { useEffect, useRef, useMemo } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
}

const NeuralBackground = React.memo(() => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const resizeObserverRef = useRef<ResizeObserver>();

  // Constants for configuration
  const PARTICLE_COUNT = 50;
  const CONNECTION_DISTANCE = 150;
  const PARTICLE_SPEED = 0.5;
  const CANVAS_OPACITY = 0.1;
  const PARTICLE_OPACITY_RANGE = 0.5;

  // Memoize particle initialization
  const initializeParticles = useMemo(() => {
    return (width: number, height: number): Particle[] => {
      return Array.from({ length: PARTICLE_COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * PARTICLE_SPEED,
        vy: (Math.random() - 0.5) * PARTICLE_SPEED,
        radius: Math.random() * 2 + 1,
        opacity: Math.random() * PARTICLE_OPACITY_RANGE + 0.2,
      }));
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const updateCanvasSize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
    };

    updateCanvasSize();

    let particles = initializeParticles(window.innerWidth, window.innerHeight);

    const animate = () => {
      // Clear with semi-transparent background
      ctx.fillStyle = `rgba(15, 23, 42, ${CANVAS_OPACITY})`;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

      // Update particles
      particles.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        // Bounce logic
        if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1;
        if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1;

        // Clamp position
        particle.x = Math.max(0, Math.min(window.innerWidth, particle.x));
        particle.y = Math.max(0, Math.min(window.innerHeight, particle.y));

        // Draw particle
        ctx.fillStyle = `rgba(14, 165, 233, ${particle.opacity})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw connections (optimized loop)
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distanceSquared = dx * dx + dy * dy;
          const maxDistanceSquared = CONNECTION_DISTANCE * CONNECTION_DISTANCE;

          if (distanceSquared < maxDistanceSquared) {
            const distance = Math.sqrt(distanceSquared);
            const opacity = (1 - distance / CONNECTION_DISTANCE) * 0.2;
            ctx.strokeStyle = `rgba(14, 165, 233, ${opacity})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Handle resize with ResizeObserver
    resizeObserverRef.current = new ResizeObserver(() => {
      updateCanvasSize();
      particles = initializeParticles(window.innerWidth, window.innerHeight);
    });
    resizeObserverRef.current.observe(canvas);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      resizeObserverRef.current?.disconnect();
    };
  }, [initializeParticles]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-50 opacity-30"
      style={{ pointerEvents: 'none', display: 'block' }}
      role="presentation"
      aria-hidden="true"
    />
  );
});

NeuralBackground.displayName = 'NeuralBackground';

export default NeuralBackground;
