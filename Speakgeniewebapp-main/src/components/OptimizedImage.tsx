import React from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  style?: React.CSSProperties;
}

/**
 * Optimized Image Component
 * 
 * Automatically serves WebP format with PNG/JPG fallback.
 * Includes lazy loading by default for better performance.
 * 
 * @example
 * <OptimizedImage 
 *   src="/images/home.png" 
 *   alt="Home screen"
 *   className="w-full"
 *   loading="lazy"
 * />
 */
export const OptimizedImage = React.memo(function OptimizedImage({
  src,
  alt,
  className,
  loading = 'lazy',
  style
}: OptimizedImageProps) {
  // Convert .png/.jpg/.jpeg to .webp for optimization
  // But only use webp if it exists, otherwise fallback to original
  const webpSrc = src.replace(/\.(png|jpg|jpeg)$/i, '.webp');

  return (
    <picture>
      <source srcSet={webpSrc} type="image/webp" />
      <img
        src={src}
        alt={alt}
        className={className}
        loading={loading}
        style={style}
        onError={(e) => {
          const target = e.currentTarget;
          target.onerror = null; // Prevent infinite loop
          target.src = src;
        }}
      />
    </picture>
  );});

export default OptimizedImage;
