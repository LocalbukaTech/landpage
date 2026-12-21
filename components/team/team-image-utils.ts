/**
 * Balanced image validation & optimization for team member headshots.
 * Keeps /team cards crisp without forcing exact pixel dimensions:
 * - Allowed formats: JPG, PNG, WebP (blocks GIFs, SVGs, non-photo formats)
 * - File size: max 10 MB raw upload (auto-compressed/resized to max 1200px)
 * - Minimum resolution: 300×300 px (prevents blurry/pixelated cards)
 * - Aspect ratio: between 0.4 (1:2.5) and 1.8 (1.8:1) — accepts normal portraits,
 *   squares, and headshots while blocking ultra-wide banners/screenshots
 */

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);
const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const MIN_DIMENSION_PX = 300;
const MAX_DIMENSION_PX = 1200;
const MIN_ASPECT_RATIO = 0.4; // taller than 1:2.5
const MAX_ASPECT_RATIO = 1.8; // wider than 1.8:1 (blocks desktop banners/screenshots)
const JPEG_QUALITY = 0.88;

export interface PreparedTeamImage {
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

export async function prepareTeamImage(file: File): Promise<PreparedTeamImage> {
  if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Please upload a JPG, PNG, or WebP photo (GIFs and SVGs are not supported).');
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Image is larger than 10MB. Please choose a smaller photo.');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error('We could not read this image file. Please try another photo.'));
      el.src = objectUrl;
    });

    const { naturalWidth: origW, naturalHeight: origH } = img;

    if (origW < MIN_DIMENSION_PX || origH < MIN_DIMENSION_PX) {
      throw new Error(
        `Photo is too small (${origW}×${origH}px). Please upload a clearer photo at least ${MIN_DIMENSION_PX}×${MIN_DIMENSION_PX}px.`
      );
    }

    const aspectRatio = origW / origH;
    if (aspectRatio > MAX_ASPECT_RATIO || aspectRatio < MIN_ASPECT_RATIO) {
      throw new Error(
        'Photo shape is too wide or too narrow for a profile card. Please upload a portrait or square headshot.'
      );
    }

    const needsResize = origW > MAX_DIMENSION_PX || origH > MAX_DIMENSION_PX;
    const needsCompress = file.size > 1.5 * 1024 * 1024;

    if (!needsResize && !needsCompress) {
      const previewUrl = await fileToDataUrl(file);
      return { file, previewUrl, width: origW, height: origH };
    }

    const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(origW, origH));
    const targetW = Math.max(1, Math.round(origW * scale));
    const targetH = Math.max(1, Math.round(origH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const previewUrl = await fileToDataUrl(file);
      return { file, previewUrl, width: origW, height: origH };
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outputType, outputType === 'image/jpeg' ? JPEG_QUALITY : undefined)
    );

    if (!blob) {
      const previewUrl = await fileToDataUrl(file);
      return { file, previewUrl, width: origW, height: origH };
    }

    const ext = outputType === 'image/png' ? 'png' : 'jpg';
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'team-photo';
    const optimizedFile = new File([blob], `${baseName}.${ext}`, {
      type: outputType,
      lastModified: Date.now(),
    });
    const previewUrl = await fileToDataUrl(optimizedFile);

    return {
      file: optimizedFile,
      previewUrl,
      width: targetW,
      height: targetH,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string) || '');
    reader.onerror = () => reject(new Error('Failed to preview image.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Cleanly normalizes a user-typed LinkedIn URL (e.g. "linkedin.com/in/ada" -> "https://linkedin.com/in/ada").
 * Returns empty string if blank.
 */
export function normalizeLinkedInInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * Extracts a human-friendly error message from an Axios/NestJS API error response.
 */
export function extractApiErrorMessage(error: unknown, fallback: string): string {
  const err = error as {
    response?: { status?: number; data?: { message?: string | string[] } };
    message?: string;
  };
  const status = err?.response?.status;
  const rawMsg = err?.response?.data?.message;

  if (Array.isArray(rawMsg) && rawMsg.length > 0) {
    return rawMsg.join(', ');
  }
  if (typeof rawMsg === 'string' && rawMsg.trim()) {
    return rawMsg;
  }
  if (status === 401 || status === 403) {
    return 'Admin authorization is required to submit this form. Please log in to the Admin Panel or ask an admin to add you directly.';
  }
  return fallback;
}
