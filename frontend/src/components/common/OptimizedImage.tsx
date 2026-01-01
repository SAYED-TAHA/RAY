'use client';

import React from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  fill?: boolean;
  sizes?: string;
  quality?: number;
  placeholder?: 'blur' | 'empty' | 'data:image/...;base64,...';
  fallback?: string;
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
  fill = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  quality = 75,
  placeholder = 'empty',
  fallback = '/api/placeholder/fallback'
}) => {
  // Use local placeholder for external images that might fail
  const imageSrc = src.includes('unsplash') ? fallback : src;

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={priority ? 'eager' : 'lazy'}
      onError={(e) => {
        // Fallback to placeholder if image fails
        const target = e.currentTarget;
        target.src = fallback;
      }}
      style={{
        objectFit: 'cover',
        objectPosition: 'center',
        width: fill ? '100%' : undefined,
        height: fill ? '100%' : undefined,
      }}
    />
  );
};

export default OptimizedImage;
