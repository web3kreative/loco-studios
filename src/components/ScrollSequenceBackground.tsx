import React, { useEffect, useRef, useState, useMemo } from 'react';

export interface ScrollSequenceBackgroundProps {
  /** The target HTML section element ID (e.g., "hero", "about") */
  sectionId: string;
  /** Base filepath or URL prefix (e.g., "/sequences/hero/frame_" or "/assets/ezgif-36634a35118b29e1-jpg/ezgif-frame-") */
  basePath: string;
  /** Total number of frames in the sequence */
  frameCount: number;
  /** File extension including dot (default: ".webp") */
  fileExtension?: string;
  /** Number padding length for frame index (default: 4) */
  padDigits?: number;
  /** Starting index for frame filenames (default: 1, e.g. frame_0001) */
  startIndex?: number;
  /** CSS class overlay or positioning styles */
  className?: string;
  /** Fallback CSS gradient if image fails or before load */
  fallbackGradient?: string;
  /** Use HTML5 Canvas for ultra-smooth GPU rendering (default: true) */
  useCanvas?: boolean;
}

export function ScrollSequenceBackground({
  sectionId,
  basePath,
  frameCount,
  fileExtension = '.webp',
  padDigits = 4,
  startIndex = 1,
  className = '',
  fallbackGradient = 'bg-gradient-to-b from-white via-gray-100 to-gray-950',
  useCanvas = true,
}: ScrollSequenceBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Cache loaded Image objects in memory
  const imagesCacheRef = useRef<HTMLImageElement[]>([]);

  // Generate frame URL for a given 0-based index
  const getFrameUrl = useMemo(() => {
    return (index: number) => {
      const num = index + startIndex;
      const paddedNum = String(num).padStart(padDigits, '0');
      return `${basePath}${paddedNum}${fileExtension}`;
    };
  }, [basePath, padDigits, startIndex, fileExtension]);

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

  // Preload frames (progressive loading: every 4th frame first, then full set)
  useEffect(() => {
    if (frameCount <= 0) return;

    let isMounted = true;
    const images: HTMLImageElement[] = new Array(frameCount);
    imagesCacheRef.current = images;

    // Load first frame immediately to prevent blank background
    const firstImg = new Image();
    firstImg.src = getFrameUrl(0);
    firstImg.onload = () => {
      if (isMounted) setIsLoaded(true);
    };
    firstImg.onerror = () => {
      if (isMounted) setHasError(true);
    };
    images[0] = firstImg;

    // Progressive step preloading function
    const loadBatch = (indices: number[]) => {
      indices.forEach((idx) => {
        if (images[idx]) return;
        const img = new Image();
        img.src = getFrameUrl(idx);
        images[idx] = img;
      });
    };

    // Phase 1: Keyframes (every 4th frame)
    const keyframeIndices: number[] = [];
    for (let i = 0; i < frameCount; i += 4) {
      keyframeIndices.push(i);
    }
    loadBatch(keyframeIndices);

    // Phase 2: Rest of frames after idle/delay
    const timer = setTimeout(() => {
      if (!isMounted) return;
      const remainingIndices: number[] = [];
      for (let i = 0; i < frameCount; i++) {
        if (!images[i]) remainingIndices.push(i);
      }
      loadBatch(remainingIndices);
    }, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [frameCount, getFrameUrl]);

  // Scroll tracking & Frame Index Calculation
  useEffect(() => {
    if (prefersReducedMotion) {
      setCurrentFrameIndex(0);
      return;
    }

    let animationFrameId: number;

    const updateScrollFrame = () => {
      const targetElement = document.getElementById(sectionId) || containerRef.current?.parentElement;
      if (!targetElement) return;

      const rect = targetElement.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Compute scroll progress [0 -> 1] within the target section
      // 0 = section top reaches viewport top (or initially visible)
      // 1 = section bottom leaves viewport top
      let progress = 0;

      if (rect.height <= windowHeight) {
        // Fullscreen or small section
        const scrollDistance = windowHeight + rect.height;
        const currentPos = windowHeight - rect.top;
        progress = Math.min(1, Math.max(0, currentPos / scrollDistance));
      } else {
        // Tall section
        const totalScrollable = rect.height - windowHeight;
        const currentScroll = -rect.top;
        progress = Math.min(1, Math.max(0, currentScroll / totalScrollable));
      }

      // Map progress [0 -> 1] to frame index [0 -> frameCount - 1]
      const frameIdx = Math.min(frameCount - 1, Math.max(0, Math.floor(progress * (frameCount - 1))));
      setCurrentFrameIndex(frameIdx);
    };

    const onScroll = () => {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(updateScrollFrame);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScrollFrame();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, [sectionId, frameCount, prefersReducedMotion]);

  // Canvas draw loop for object-cover rendering
  useEffect(() => {
    if (!useCanvas || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imagesCacheRef.current[currentFrameIndex] || imagesCacheRef.current[0];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    // Resize canvas to match display size
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    // Object-cover calculations
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = width / height;

    let renderWidth = width;
    let renderHeight = height;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      renderHeight = width / imgRatio;
      offsetY = (height - renderHeight) / 2;
    } else {
      renderWidth = height * imgRatio;
      offsetX = (width - renderWidth) / 2;
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, offsetX, offsetY, renderWidth, renderHeight);
  }, [currentFrameIndex, useCanvas, isLoaded]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}
    >
      {/* Fallback Gradient if images fail or loading */}
      {(hasError || !isLoaded) && (
        <div className={`absolute inset-0 z-0 ${fallbackGradient}`} />
      )}

      {/* Canvas GPU Render */}
      {useCanvas ? (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover z-0 transition-opacity duration-500"
          style={{ opacity: isLoaded && !hasError ? 1 : 0 }}
        />
      ) : (
        /* HTML Image Render Fallback */
        <img
          src={getFrameUrl(prefersReducedMotion ? 0 : currentFrameIndex)}
          alt=""
          className="absolute inset-0 w-full h-full object-cover z-0 transition-opacity duration-300"
          style={{ opacity: isLoaded && !hasError ? 1 : 0 }}
          onError={() => setHasError(true)}
          onLoad={() => setIsLoaded(true)}
        />
      )}
    </div>
  );
}
