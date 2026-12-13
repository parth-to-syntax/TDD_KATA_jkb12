import { useRef, useState } from 'react';
import { cn } from '../lib/utils';

/**
 * Subtle 3D perspective tilt card for desktop pointers.
 * Automatically disabled on touch devices and when prefers-reduced-motion is enabled.
 */
export function TiltCard({ children, className, maxTilt = 4 }) {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');

  function handleMouseMove(e) {
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const rotateX = ((0.5 - y) * maxTilt * 2).toFixed(2);
    const rotateY = ((x - 0.5) * maxTilt * 2).toFixed(2);

    setTransform(
      `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`
    );
  }

  function handleMouseLeave() {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)');
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform, transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      className={cn('will-change-transform', className)}
    >
      {children}
    </div>
  );
}
