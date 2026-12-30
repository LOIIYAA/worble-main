import React, { useEffect, useState } from 'react';
import { getImageStatus, markImageStatus, resolveAssetUrl } from '../../services/assetResolver';

interface AssetImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  draggable?: boolean;
  objectFit?: 'contain' | 'cover';
  fallback: React.ReactNode;
}

/**
 * Centralized resilient image renderer.
 * Uses the exact verified runtime path from assetResolver; falls back seamlessly
 * to handcrafted placeholder art when binary assets are not installed yet so there
 * are never broken image icons.
 */
export function AssetImage({
  src,
  alt,
  className = '',
  style,
  draggable = false,
  objectFit = 'contain',
  fallback,
}: AssetImageProps) {
  const initialStatus = getImageStatus(src);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'missing'>(
    initialStatus === 'loaded' ? 'loaded' : initialStatus === 'missing' ? 'missing' : 'loading',
  );

  useEffect(() => {
    const cached = getImageStatus(src);
    if (cached === 'loaded') setStatus('loaded');
    else if (cached === 'missing') setStatus('missing');
    else setStatus('loading');
  }, [src]);

  if (!src || status === 'missing') {
    return (
      <div className={className} style={style}>
        {fallback}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} style={style}>
      {status === 'loading' && <div className="h-full w-full">{fallback}</div>}
      <img
        src={resolveAssetUrl(src)}
        alt={alt}
        draggable={draggable}
        referrerPolicy="no-referrer"
        onLoad={(e) => {
          const img = e.currentTarget;
          if (img.naturalWidth > 0) {
            markImageStatus(src, 'loaded');
            setStatus('loaded');
          } else {
            markImageStatus(src, 'missing');
            setStatus('missing');
          }
        }}
        onError={() => {
          markImageStatus(src, 'missing');
          setStatus('missing');
        }}
        style={{ objectFit }}
        className={`h-full w-full select-none ${status === 'loaded' ? 'opacity-100' : 'opacity-0 absolute inset-0 pointer-events-none'
          }`}
      />
    </div>
  );
}
