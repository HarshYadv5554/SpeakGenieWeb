/**
 * Get the full URL for a static asset
 * In production, serves from GCS bucket; in dev, uses local public folder
 */
export function getAssetUrl(path: string): string {
  const assetsUrl = import.meta.env.VITE_ASSETS_URL;
  
  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  // If CDN URL configured, use it; otherwise fall back to local
  if (assetsUrl) {
    // Use encodeURI instead of encodeURIComponent to preserve slashes
    // and avoid breaking MIME type detection
    const encodedPath = encodeURI(cleanPath);
    return `${assetsUrl}/${encodedPath}`;
  }
  
  // Dev fallback: use Vite's public folder
  return `/${cleanPath}`;
}
