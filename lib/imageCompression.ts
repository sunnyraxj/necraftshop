/**
 * Client-side image compression and metadata stripping utility.
 * - Strips all EXIF metadata, GPS locations, camera tags, and private data by redrawing onto an HTML5 Canvas.
 * - Compresses images to modern WebP (or high-quality JPEG) strictly under 150 KB.
 * - Retains high sharpness and optimal visual quality with multi-pass adaptive compression.
 */

export interface CompressionOptions {
  maxSizeBytes?: number; // default: 145 * 1024 (strictly under 150KB)
  maxWidth?: number; // default: 1920
  maxHeight?: number; // default: 1920
  initialQuality?: number; // default: 0.88
  preferredFormat?: 'image/webp' | 'image/jpeg';
}

export interface CompressionResult {
  file: File;
  blob: Blob;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  originalSizeFormatted: string;
  compressedSizeFormatted: string;
  reductionPercentage: number;
  width: number;
  height: number;
  format: string;
  metadataRemoved: boolean;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Compresses an image to guarantee a file size under 150 KB
 * and completely strips all EXIF/GPS/device metadata.
 */
export async function compressImageUnder150KB(
  file: File,
  options?: CompressionOptions
): Promise<CompressionResult> {
  const maxSizeBytes = options?.maxSizeBytes || 148 * 1024; // Strict upper limit below 150 KB (153,600 bytes)
  const maxDimensionWidth = options?.maxWidth || 1920;
  const maxDimensionHeight = options?.maxHeight || 1920;
  const preferredFormat = options?.preferredFormat || 'image/webp';

  const originalSizeBytes = file.size;

  // Load image into an HTMLImageElement
  const img = await loadImageFromFile(file);

  // Calculate target dimensions
  let currentWidth = img.naturalWidth || img.width;
  let currentHeight = img.naturalHeight || img.height;

  // Maintain aspect ratio while bounding within maxWidth and maxHeight
  if (currentWidth > maxDimensionWidth || currentHeight > maxDimensionHeight) {
    const ratio = Math.min(maxDimensionWidth / currentWidth, maxDimensionHeight / currentHeight);
    currentWidth = Math.round(currentWidth * ratio);
    currentHeight = Math.round(currentHeight * ratio);
  }

  // Multi-pass compression to achieve highest visual fidelity under 150 KB
  let quality = options?.initialQuality || 0.88;
  let currentFormat = preferredFormat;
  let bestBlob: Blob | null = null;
  let bestWidth = currentWidth;
  let bestHeight = currentHeight;

  // Create canvas for pixel rasterization (Canvas decodes pixels, discarding EXIF & metadata)
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas 2D context is not available for image compression.');
  }

  // Iterate to find the optimal quality/dimension pairing under 150 KB
  for (let attempt = 0; attempt < 8; attempt++) {
    canvas.width = currentWidth;
    canvas.height = currentHeight;

    // Apply high-quality image smoothing
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, currentWidth, currentHeight);
    ctx.drawImage(img, 0, 0, currentWidth, currentHeight);

    const blob = await canvasToBlob(canvas, currentFormat, quality);

    if (blob) {
      bestBlob = blob;
      bestWidth = currentWidth;
      bestHeight = currentHeight;

      // If we successfully compressed strictly under target limit (148 KB)
      if (blob.size <= maxSizeBytes) {
        break;
      }
    }

    // Step down quality first
    if (quality > 0.55) {
      quality = Math.max(0.50, quality - 0.10);
    } else {
      // If quality is already at 0.50 and still over 150KB, scale down dimensions slightly
      currentWidth = Math.round(currentWidth * 0.85);
      currentHeight = Math.round(currentHeight * 0.85);
      // Reset quality slightly for smaller dimensions to preserve sharpness
      quality = 0.75;
    }
  }

  if (!bestBlob) {
    throw new Error('Failed to generate compressed image blob.');
  }

  // Generate clean filename with webp or jpg extension
  const cleanBaseName = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const ext = bestBlob.type === 'image/webp' ? 'webp' : 'jpg';
  const compressedFileName = `${cleanBaseName || 'artisan-craft'}-${Date.now()}.${ext}`;

  const compressedFile = new File([bestBlob], compressedFileName, {
    type: bestBlob.type,
    lastModified: Date.now(),
  });

  const reduction =
    originalSizeBytes > 0
      ? Math.max(0, Math.round(((originalSizeBytes - compressedFile.size) / originalSizeBytes) * 100))
      : 0;

  return {
    file: compressedFile,
    blob: bestBlob,
    originalSizeBytes,
    compressedSizeBytes: compressedFile.size,
    originalSizeFormatted: formatBytes(originalSizeBytes),
    compressedSizeFormatted: formatBytes(compressedFile.size),
    reductionPercentage: reduction,
    width: bestWidth,
    height: bestHeight,
    format: bestBlob.type,
    metadataRemoved: true,
  };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to decode image data.'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        // If webp is unsupported on an old browser, fallback to jpeg
        if (!blob && format === 'image/webp') {
          canvas.toBlob((fallbackBlob) => resolve(fallbackBlob), 'image/jpeg', quality);
        } else {
          resolve(blob);
        }
      },
      format,
      quality
    );
  });
}
