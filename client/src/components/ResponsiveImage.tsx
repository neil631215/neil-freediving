import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ResponsiveImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  /**
   * Sizes attribute for responsive images.
   * Default: "(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 400px"
   * 
   * Common patterns:
   * - Full width on mobile, half on tablet, third on desktop: "(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 400px"
   * - Always full width: "100vw"
   * - Fixed width: "400px"
   */
  sizes?: string;
  /**
   * Aspect ratio for the image container (e.g., "16/9", "4/3", "1/1").
   * This prevents layout shift while the image loads.
   */
  aspectRatio?: string;
  /**
   * Whether to enable fade-in animation on load
   */
  fadeIn?: boolean;
}

/**
 * ResponsiveImage component with optimized loading for different screen sizes.
 * 
 * Features:
 * - Lazy loading by default with Intersection Observer
 * - Fade-in animation when image loads
 * - Optimized sizes attribute for bandwidth saving
 * - Aspect ratio support to prevent layout shift
 * - Smooth hover transitions
 * - Loading skeleton animation
 * 
 * Breakpoints:
 * - Mobile: < 640px (sm)
 * - Tablet: 640px - 768px (md)
 * - Desktop: 768px - 1024px (lg)
 * - Large Desktop: > 1024px (xl)
 */
export default function ResponsiveImage({ 
  src, 
  alt, 
  className = "",
  containerClassName = "",
  sizes = "(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 400px",
  aspectRatio,
  fadeIn = true
}: ResponsiveImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "150px", // 提前 150px 開始載入
        threshold: 0.01,
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Generate srcset for responsive images
  const generateSrcSet = () => {
    // For now, disable srcset generation and use the original URL directly
    // This prevents 404 errors when responsive image variants don't exist
    return undefined;
  };

  const srcSet = generateSrcSet();

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    setHasError(true);
    setIsLoaded(true);
  };

  // If fadeIn is disabled, render simple img
  if (!fadeIn) {
    return (
      <img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={className}
        style={aspectRatio ? { aspectRatio } : undefined}
      />
    );
  }

  return (
    <div 
      ref={containerRef}
      className={cn("relative overflow-hidden bg-muted", containerClassName)}
      style={aspectRatio ? { aspectRatio } : undefined}
    >
      {/* 載入中的骨架屏動畫 */}
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-muted via-muted/50 to-muted" />
      )}

      {/* 圖片 */}
      {isInView && !hasError && (
        <motion.img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={handleLoad}
          onError={handleError}
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoaded ? 1 : 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className={cn("w-full h-full", className)}
          style={aspectRatio ? { aspectRatio } : undefined}
        />
      )}

      {/* 錯誤狀態 */}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <div className="text-center text-muted-foreground">
            <svg
              className="mx-auto h-8 w-8 opacity-50"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
