/// <reference types="vite/client" />
import React, { useEffect, useRef, useState, useMemo } from 'react';

// Eagerly resolve uploaded image frames from assets/ezgif-36634a35118b29e1-jpg
const uploadedFramesMap = (import.meta as any).glob('/assets/ezgif-36634a35118b29e1-jpg/*.jpg', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

// Sort frame URLs numerically by filename
const UPLOADED_FRAME_URLS = Object.keys(uploadedFramesMap)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
  .map((key) => uploadedFramesMap[key]);

export interface GlobalScrollSequenceBackgroundProps {
  /** First element ID where sequence scrubbing starts (default: "hero") */
  startElementId?: string;
  /** Last element ID where sequence scrubbing completes (default: "about") */
  endElementId?: string;
  /** Custom overlay CSS classes or z-index styling */
  className?: string;
  /** Fallback background CSS gradient */
  fallbackGradient?: string;
}

export function GlobalScrollSequenceBackground({
  startElementId = 'hero',
  endElementId = 'about',
  className = 'z-0 opacity-100',
  fallbackGradient = 'bg-gradient-to-b from-[#0a0a0a] via-black to-[#0a0a0a]',
}: GlobalScrollSequenceBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // In-memory cache of HTMLImageElement objects
  const imagesCacheRef = useRef<HTMLImageElement[]>([]);
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);

  const totalFrames = UPLOADED_FRAME_URLS.length || 100;

  // Check prefers-reduced-motion media query
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Preload all uploaded image frame objects
  useEffect(() => {
    if (totalFrames === 0) return;

    let isMounted = true;
    const images: HTMLImageElement[] = new Array(totalFrames);
    imagesCacheRef.current = images;

    let loadedCount = 0;

    UPLOADED_FRAME_URLS.forEach((url, index) => {
      const img = new Image();
      img.src = url;
      img.onload = () => {
        images[index] = img;
        loadedCount++;
        if (isMounted && (index === 0 || loadedCount > 5)) {
          setIsLoaded(true);
        }
      };
      img.onerror = () => {
        // Fallback: retry with URL directly
        images[index] = img;
      };
    });

    return () => {
      isMounted = false;
    };
  }, [totalFrames]);

  // Global Combined Scroll Loop (#hero top -> #about bottom)
  useEffect(() => {
    if (prefersReducedMotion) {
      setCurrentFrameIndex(Math.floor(totalFrames / 2));
      return;
    }

    let animId: number;

    const updateScrollProgress = () => {
      const startEl = document.getElementById(startElementId);
      const endEl = document.getElementById(endElementId);

      const windowHeight = window.innerHeight;
      const scrollY = window.scrollY;

      // Page Y position of top of hero section
      const startY = startEl ? startEl.getBoundingClientRect().top + scrollY : 0;

      // Page Y position of bottom of about section
      const endY = endEl
        ? endEl.getBoundingClientRect().top + scrollY + endEl.offsetHeight
        : windowHeight * 2;

      // Total scroll distance from top of hero to bottom of about
      const totalScrollableDistance = Math.max(1, endY - startY - windowHeight);

      // Normalized scroll progress [0.0 -> 1.0]
      const relativeScroll = scrollY - startY;
      const progress = Math.min(1, Math.max(0, relativeScroll / totalScrollableDistance));

      // Calculate target frame index
      const targetIndex = Math.min(totalFrames - 1, Math.max(0, Math.floor(progress * (totalFrames - 1))));
      targetFrameRef.current = targetIndex;

      // Smooth frame interpolation (LERP)
      currentFrameRef.current += (targetFrameRef.current - currentFrameRef.current) * 0.45;
      const roundedIndex = Math.round(currentFrameRef.current);
      setCurrentFrameIndex(roundedIndex);

      animId = requestAnimationFrame(updateScrollProgress);
    };

    const onScroll = () => {
      cancelAnimationFrame(animId);
      animId = requestAnimationFrame(updateScrollProgress);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScrollProgress();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(animId);
    };
  }, [startElementId, endElementId, totalFrames, prefersReducedMotion]);

  // Canvas GPU draw loop with High-DPI scaling & object-cover math
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imagesCacheRef.current[currentFrameIndex] || imagesCacheRef.current[0];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    // High-DPI screen resolution scaling (Retina / 4K support)
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const displayWidth = window.innerWidth;
    const displayHeight = window.innerHeight;

    const targetWidth = Math.floor(displayWidth * dpr);
    const targetHeight = Math.floor(displayHeight * dpr);

    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }

    // Set maximum image smoothing quality for sharp rendering
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Aspect ratio object-cover calculations based on High-DPI target resolution
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = targetWidth / targetHeight;

    let renderWidth = targetWidth;
    let renderHeight = targetHeight;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      renderHeight = targetWidth / imgRatio;
      offsetY = (targetHeight - renderHeight) / 2;
    } else {
      renderWidth = targetHeight * imgRatio;
      offsetX = (targetWidth - renderWidth) / 2;
    }

    ctx.clearRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, offsetX, offsetY, renderWidth, renderHeight);
  }, [currentFrameIndex, isLoaded]);

  return (
    <div
      className={`fixed inset-0 w-screen h-screen pointer-events-none overflow-hidden ${className}`}
    >
      {/* Fallback gradient background */}
      {!isLoaded && (
        <div className={`absolute inset-0 z-0 ${fallbackGradient}`} />
      )}

      {/* GPU Canvas Render with crisp contrast filter & retina scaling */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover z-0 transition-opacity duration-300 pointer-events-none"
        style={{
          opacity: isLoaded ? 1 : 0,
          filter: 'contrast(1.05) saturate(1.05) brightness(1.02)',
          transform: 'translateZ(0)',
        }}
      />

      {/* 20% Dark Overlay over video sequence */}
      <div className="absolute inset-0 bg-black/20 z-[1] pointer-events-none" />
    </div>
  );
}
