'use client';

import { useEffect, useRef, useState, createElement, type ReactNode } from 'react';

interface RevealHeadingProps {
  children: ReactNode;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
  delay?: number;
}

/**
 * Editorial mask reveal: the line rises from behind a clipping edge rather
 * than fading in, which keeps large display type crisp instead of blurring
 * through an opacity ramp.
 *
 * Deliberately CSS-driven rather than framer-driven. `useReducedMotion()`
 * resolves differently on the server than on the client, so branching a tree
 * on it desynchronises hydration — and `reducedMotion="user"` suppresses the
 * transform animation while still applying `initial`, which would strand the
 * heading at translateY(112%), permanently hidden behind its own mask. A CSS
 * media query is evaluated by the browser, so both problems disappear: the
 * markup is identical on server and client, and reduced-motion readers get a
 * heading that is simply always in place.
 */
export function RevealHeading({
  children,
  className = '',
  as = 'h2',
  delay = 0,
}: RevealHeadingProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} className={`reveal-mask${shown ? ' is-shown' : ''}`}>
      {createElement(
        as,
        {
          className,
          style: delay ? { transitionDelay: `${delay}s` } : undefined,
        },
        children
      )}
    </span>
  );
}
