import React, { useEffect, useRef, useState } from 'react';

/**
 * PhysicsGlassCard Component
 * Implements a solid physics-inspired card with 3D tilt interaction.
 * Text inside remains crystal clear, unblurred, and high contrast.
 */
interface PhysicsGlassCardProps {
  children: React.ReactNode;
  className?: string;
  key?: React.Key;
}

export function PhysicsGlassCard({ children, className = '' }: PhysicsGlassCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');
  const [isHovered, setIsHovered] = useState(false);

  // Physics-inspired 3D mouse tilt tracking
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const MAX_TILT_DEG = 6;

    const handleMouseMove = (e: MouseEvent) => {
      // Disable tilt on mobile touch screens for performance and clarity
      if (window.innerWidth < 640) return;

      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const px = x / rect.width;
      const py = y / rect.height;

      const rotateX = (0.5 - py) * (MAX_TILT_DEG * 2);
      const rotateY = (px - 0.5) * (MAX_TILT_DEG * 2);

      setTransform(`perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`);
    };

    const handleMouseEnter = () => setIsHovered(true);

    const handleMouseLeave = () => {
      setIsHovered(false);
      setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg)');
    };

    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseenter', handleMouseEnter);
    el.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseenter', handleMouseEnter);
      el.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className={`
        relative overflow-hidden rounded-[2.25rem]
        transition-all duration-200 ease-out
        ${className}
      `}
      style={{
        transform,
        transformStyle: 'preserve-3d',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      }}
    >
      {/* Card Content with translateZ for sharp text depth */}
      <div className="relative z-10 h-full w-full flex flex-col justify-between" style={{ transform: 'translateZ(10px)' }}>
        {children}
      </div>
    </div>
  );
}

