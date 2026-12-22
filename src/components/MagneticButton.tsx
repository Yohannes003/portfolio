'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  /** How far the element may drift toward the cursor, in px. */
  strength?: number;
  ariaLabel?: string;
}

/**
 * Cursor-magnetic CTA: the element leans toward the pointer while it is over
 * it, then springs home. Pointer-driven only — it never runs for touch, and
 * reduced-motion users get a completely static element.
 */
export function MagneticButton({
  children,
  className = '',
  href,
  target,
  rel,
  onClick,
  strength = 9,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spring = { stiffness: 260, damping: 18, mass: 0.4 };
  const x = useSpring(mx, spring);
  const y = useSpring(my, spring);

  const handleMove = (e: React.PointerEvent) => {
    if (still || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * strength * 2);
    my.set(((e.clientY - r.top) / r.height - 0.5) * strength * 2);
  };

  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  // `style` is passed unconditionally: branching it on useReducedMotion would
  // render differently on the server than on the client and break hydration.
  // Reduced motion is honoured in handleMove instead, which simply never
  // moves the values off zero.
  const motionProps = {
    ref: ref as never,
    style: { x, y },
    onPointerMove: handleMove,
    onPointerLeave: reset,
    onBlur: reset,
    className,
    'aria-label': ariaLabel,
  };

  if (href) {
    return (
      <motion.a {...motionProps} href={href} target={target} rel={rel} onClick={onClick}>
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button {...motionProps} type="button" onClick={onClick}>
      {children}
    </motion.button>
  );
}
