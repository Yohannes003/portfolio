'use client';

import { useEffect, useRef } from 'react';

const NOISE = '▚░▞=_-/\\1';

/** A short label that resolves out of noise when it becomes visible or changes. */
export function Decode({ text, on }: { text: string; on: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !on || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let step = 0;
    const id = window.setInterval(() => {
      step += 1;
      const done = Math.max(0, step - 4);
      let out = text.slice(0, done);
      for (let i = done; i < Math.min(text.length, done + 4); i++) {
        out += NOISE[Math.floor(Math.random() * NOISE.length)];
      }
      el.textContent = done >= text.length ? text : out;
      if (done >= text.length) window.clearInterval(id);
    }, 22);
    return () => {
      window.clearInterval(id);
      el.textContent = text;
    };
  }, [text, on]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">
        {text}
      </span>
    </>
  );
}
