/**
 * Centralized asset resolver for Worble.
 * Resolves verified runtime paths against import.meta.env.BASE_URL so assets work
 * seamlessly under root or subpath hosting and automatically switch from preview
 * placeholders to real files once public/assets/ is installed.
 */

type AssetStatus = 'unknown' | 'loaded' | 'missing';

const imageStatusCache = new Map<string, AssetStatus>();
const audioStatusCache = new Map<string, AssetStatus>();

export function resolveAssetUrl(rawPath: string): string {
  if (!rawPath) return '';
  if (rawPath.startsWith('blob:') || rawPath.startsWith('data:') || rawPath.startsWith('http')) {
    return rawPath;
  }
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const clean = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  return `${base}${clean}`;
}

export function getImageStatus(rawPath: string): AssetStatus {
  return imageStatusCache.get(resolveAssetUrl(rawPath)) ?? 'unknown';
}

export function markImageStatus(rawPath: string, status: AssetStatus): void {
  imageStatusCache.set(resolveAssetUrl(rawPath), status);
}

export function getAudioStatus(rawPath: string): AssetStatus {
  return audioStatusCache.get(resolveAssetUrl(rawPath)) ?? 'unknown';
}

export function markAudioStatus(rawPath: string, status: AssetStatus): void {
  audioStatusCache.set(resolveAssetUrl(rawPath), status);
}

export function clearAssetStatusCache(): void {
  imageStatusCache.clear();
  audioStatusCache.clear();
}

/**
 * Probes an image asset via HTMLImageElement so we can render real PNGs cleanly
 * or fall back to storybook placeholder art with no broken image icons.
 */
export function probeImageAsset(rawPath: string): Promise<HTMLImageElement | null> {
  const url = resolveAssetUrl(rawPath);
  if (!url) return Promise.resolve(null);
  if (imageStatusCache.get(url) === 'missing') return Promise.resolve(null);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Guard against SPA fallback returning HTML (rarely triggers onload, but check dimensions)
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        imageStatusCache.set(url, 'loaded');
        resolve(img);
      } else {
        imageStatusCache.set(url, 'missing');
        resolve(null);
      }
    };
    img.onerror = () => {
      imageStatusCache.set(url, 'missing');
      resolve(null);
    };
    img.src = url;
  });
}

/**
 * Checks whether an audio URL actually returns an audio MIME type rather than an
 * SPA HTML fallback page. Caches missing URLs to avoid repeated 404 requests.
 */
export async function checkAudioAvailable(rawPath: string): Promise<boolean> {
  const url = resolveAssetUrl(rawPath);
  if (!url) return false;
  const cached = audioStatusCache.get(url);
  if (cached === 'loaded') return true;
  if (cached === 'missing') return false;

  try {
    const res = await fetch(url, { method: 'HEAD' });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && (contentType.startsWith('audio/') || contentType.includes('ogg') || contentType.includes('mpeg') || contentType.includes('octet-stream'))) {
      audioStatusCache.set(url, 'loaded');
      return true;
    }
    audioStatusCache.set(url, 'missing');
    return false;
  } catch {
    audioStatusCache.set(url, 'missing');
    return false;
  }
}
