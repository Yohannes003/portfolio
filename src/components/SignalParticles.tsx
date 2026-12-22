'use client';

import { useEffect, useRef } from 'react';

interface SignalParticlesProps {
  theme: 'dark' | 'light';
  text: string;
  className?: string;
}

/**
 * Refined particle wordmark inspired by `Yohannes_ signal from noise.html`:
 * - Crisp circular particles resolve out of noise to spell the wordmark
 * - Smooth `dt`-normalized spring physics (consistent across 60Hz & 120Hz displays)
 * - Elastic cursor scattering + click shockwave explosion
 * - Theme-aware colors for Dark & Light modes, paused automatically when offscreen
 */
export function SignalParticles({ theme, text, className = '' }: SignalParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const off = document.createElement('canvas');
    const og = off.getContext('2d', { willReadFrequently: true });
    if (!og) return;

    // `next/font` self-hosts under a generated family name, so asking the
    // canvas for the literal "Plus Jakarta Sans" silently fell back to
    // system-ui. Read the real family off the CSS variable instead.
    const resolvedFamily =
      getComputedStyle(document.documentElement)
        .getPropertyValue('--font-plus-jakarta')
        .trim() || '"Plus Jakarta Sans"';
    const family = `${resolvedFamily}, system-ui, -apple-system, sans-serif`;

    const stillQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isCompact = window.innerWidth < 768;
    const N = isCompact ? 1800 : 4200;

    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const pz = new Float32Array(N);
    const vx = new Float32Array(N);
    const vy = new Float32Array(N);
    const vz = new Float32Array(N);
    const tx = new Float32Array(N);
    const ty = new Float32Array(N);
    const tz = new Float32Array(N);
    const sx = new Float32Array(N);
    const sy = new Float32Array(N);
    const springK = new Float32Array(N);
    const sizeVar = new Float32Array(N);
    const isAccent = new Uint8Array(N);

    let W = 0;
    let H = 0;
    let initialized = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let angleX = 0;
    let angleY = 0;

    const sampleTargets = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(100, Math.round(rect.width));
      H = Math.max(100, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      off.width = W;
      off.height = H;
      og.clearRect(0, 0, W, H);
      og.fillStyle = '#ffffff';
      og.textAlign = 'center';
      og.textBaseline = 'middle';

      let fontSize = Math.min(W * 0.21, H * 0.52);
      og.font = `800 ${fontSize}px ${family}`;
      const measured = og.measureText(text).width || 1;
      const maxWidth = W * 0.92;
      if (measured > maxWidth) {
        fontSize *= maxWidth / measured;
        og.font = `800 ${fontSize}px ${family}`;
      }
      og.fillText(text, W / 2, H / 2);

      const data = og.getImageData(0, 0, W, H).data;
      const pts: [number, number][] = [];
      const step = isCompact ? 3 : 2;
      for (let j = 0; j < H; j += step) {
        for (let i = 0; i < W; i += step) {
          if (data[(j * W + i) * 4 + 3] > 128) {
            pts.push([i, j]);
          }
        }
      }

      const depth = Math.min(W, H) * 0.12;
      for (let i = 0; i < N; i++) {
        const q = pts.length > 0 ? pts[(Math.random() * pts.length) | 0] : [W / 2, H / 2];
        tx[i] = q[0] - W / 2;
        ty[i] = q[1] - H / 2;
        tz[i] = (Math.random() - 0.5) * depth;

        if (!initialized) {
          px[i] = (Math.random() - 0.5) * W * 1.35;
          py[i] = (Math.random() - 0.5) * H * 1.75;
          pz[i] = (Math.random() - 0.5) * 820;
          vx[i] = 0;
          vy[i] = 0;
          vz[i] = 0;
          springK[i] = 0.055 + Math.random() * 0.07;
          sizeVar[i] = 0.78 + Math.random() * 0.55;
          isAccent[i] = Math.random() < 0.32 ? 1 : 0;
        }
      }
      initialized = true;
    };

    sampleTargets();

    // Re-sample once the real face is available; the first pass runs on the
    // fallback metrics and would otherwise freeze a mis-shaped wordmark.
    if (document.fonts) {
      document.fonts
        .load(`800 80px ${resolvedFamily}`)
        .then(() => sampleTargets())
        .catch(() => {
          /* fallback metrics are already on screen */
        });
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };

    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (stillQuery.matches) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, input, [role="dialog"]')) return;
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientY < rect.top - 40 ||
        e.clientY > rect.bottom + 40 ||
        e.clientX < rect.left - 40 ||
        e.clientX > rect.right + 40
      ) {
        return;
      }
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const blastRadius = Math.max(240, Math.min(W, H) * 0.92);
      for (let i = 0; i < N; i++) {
        const dx = sx[i] - cx;
        const dy = sy[i] - cy;
        const d = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - d / blastRadius) * 42;
        vx[i] += (dx / d) * f;
        vy[i] += (dy / d) * f;
        vz[i] += (Math.random() - 0.5) * f * 1.3;
      }
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown);

    let resizeTimer: number | null = null;
    const ro = new ResizeObserver(() => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        isCompact = window.innerWidth < 768;
        sampleTargets();
      }, 100);
    });
    ro.observe(canvas);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    let rafId = 0;
    let lastTime = performance.now();
    const TAU = Math.PI * 2;

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (!inView || W === 0 || H === 0) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const stepScale = dt * 60;
      const damp = Math.pow(0.84, stepScale);
      const reduced = stillQuery.matches;
      const isDark = themeRef.current === 'dark';

      ctx.clearRect(0, 0, W, H);

      const pointerOn =
        !reduced && pointerX > -50 && pointerY > -50 && pointerX < W + 50 && pointerY < H + 50;

      const targetAx = pointerOn ? (pointerX / W - 0.5) * 0.36 : 0;
      const targetAy = pointerOn ? (pointerY / H - 0.5) * 0.24 : 0;
      const rotEase = 1 - Math.exp(-dt * 4.5);
      angleX += (targetAx - angleX) * rotEase;
      angleY += (targetAy - angleY) * rotEase;

      const yaw = angleX + (reduced ? 0 : Math.sin(now * 0.0005) * 0.09);
      const cy = Math.cos(yaw);
      const syRot = Math.sin(yaw);
      const cp = Math.cos(angleY);
      const sp = Math.sin(angleY);

      ctx.globalCompositeOperation = isDark ? 'lighter' : 'source-over';

      const baseColor = isDark ? 'rgba(241, 245, 249, 0.8)' : 'rgba(11, 17, 32, 0.84)';
      const accentColor = isDark ? 'rgba(45, 212, 191, 0.94)' : 'rgba(15, 118, 110, 0.94)';

      const repulseR = 92;
      const repulseR2 = repulseR * repulseR;

      for (let pass = 0; pass < 2; pass++) {
        ctx.fillStyle = pass === 0 ? baseColor : accentColor;
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          if (isAccent[i] !== pass) continue;

          if (reduced) {
            px[i] = tx[i];
            py[i] = ty[i];
            pz[i] = tz[i];
          } else {
            vx[i] += (tx[i] - px[i]) * springK[i] * stepScale * 0.36;
            vy[i] += (ty[i] - py[i]) * springK[i] * stepScale * 0.36;
            vz[i] += (tz[i] - pz[i]) * springK[i] * stepScale * 0.36;

            if (pointerOn) {
              const dx = sx[i] - pointerX;
              const dy = sy[i] - pointerY;
              const d2 = dx * dx + dy * dy;
              if (d2 < repulseR2) {
                const dist = Math.sqrt(d2) || 1;
                const force = ((repulseR - dist) / repulseR) * 4.2 * stepScale;
                vx[i] += (dx / dist) * force;
                vy[i] += (dy / dist) * force;
              }
            }

            vx[i] *= damp;
            vy[i] *= damp;
            vz[i] *= damp;
            px[i] += vx[i] * stepScale;
            py[i] += vy[i] * stepScale;
            pz[i] += vz[i] * stepScale;
          }

          const rx = px[i] * cy - pz[i] * syRot;
          const rz = px[i] * syRot + pz[i] * cy;
          const ry = py[i] * cp - rz * sp;
          const depth = py[i] * sp + rz * cp;
          const k = 760 / Math.max(200, 760 + depth);

          const screenX = W / 2 + rx * k;
          const screenY = H / 2 + ry * k;
          sx[i] = screenX;
          sy[i] = screenY;

          // Single batched circular path per color pass = ultra-smooth round particles
          const rad = Math.max(0.7, (pass === 1 ? 1.25 : 0.95) * sizeVar[i] * k);
          ctx.moveTo(screenX + rad, screenY);
          ctx.arc(screenX, screenY, rad, 0, TAU);
        }
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      ro.disconnect();
      io.disconnect();
    };
  }, [text]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block h-full w-full ${className}`}
    />
  );
}
