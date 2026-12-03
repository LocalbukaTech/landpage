/**
 * Flexible image preparation for team member headshots.
 * Accepts any standard image (JPG, PNG, WebP, GIF, etc.) of any aspect ratio
 * and gently downscales oversized files client-side so uploads are fast and reliable.
 */

const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10 MB raw upload ceiling
const MAX_DIMENSION_PX = 1200; // Crisp on 301x400 cards & retina screens without bloated payloads
const JPEG_QUALITY = 0.88;

export interface PreparedTeamImage {
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

export async function prepareTeamImage(file: File): Promise<PreparedTeamImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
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
