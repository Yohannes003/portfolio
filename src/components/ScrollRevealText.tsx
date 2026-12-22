'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';

interface WordProps {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  highlight?: boolean;
}

function ScrubWord({ word, progress, range, highlight }: WordProps) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={`mr-[0.26em] inline-block ${highlight ? 'italic text-[var(--accent)]' : ''}`}
    >
      {word}
    </motion.span>
  );
}

interface ScrollRevealTextProps {
  text: string;
  highlightWords?: string[];
  className?: string;
}

/**
 * Scroll-scrubbed word-by-word illumination (Apple / Awwwards editorial scrollytelling).
 * Every word lights up sequentially from muted ink to full contrast as the user scrolls past.
 */
export function ScrollRevealText({
  text,
  highlightWords = [],
  className = '',
}: ScrollRevealTextProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 86%', 'end 42%'],
  });

  const words = text.split(' ');
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  return (
    <p ref={containerRef} className={`flex flex-wrap ${className}`}>
      {words.map((word, idx) => {
        const start = idx / words.length;
        const end = Math.min(1, start + 1.4 / words.length);
        const clean = word.replace(/[.,—–:;!?]/g, '').toLowerCase();
        return (
          <ScrubWord
            key={`${word}-${idx}`}
            word={word}
            progress={scrollYProgress}
            range={[start, end]}
            highlight={highlightSet.has(clean)}
          />
        );
      })}
    </p>
  );
}
