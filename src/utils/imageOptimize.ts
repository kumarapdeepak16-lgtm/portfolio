/**
 * Reads a File as a base64 data URL. For raster images (PNG/JPEG/WebP),
 * automatically optimizes dimensions and compression while preserving visual quality.
 */
export async function prepareFileForUpload(
  file: File,
  maxDimension = 1800,
  quality = 0.88,
): Promise<{ dataBase64: string; optimizedSizeBytes: number; originalSizeBytes: number }> {
  const originalSizeBytes = file.size;

  if (file.type === 'application/pdf' || file.type === 'image/gif') {
    const dataBase64 = await readAsDataUrl(file);
    return {
      dataBase64,
      optimizedSizeBytes: originalSizeBytes,
      originalSizeBytes,
    };
  }

  if (file.type.startsWith('image/')) {
    try {
      const dataUrl = await readAsDataUrl(file);
      const img = await loadImage(dataUrl);
      const needsResize = img.width > maxDimension || img.height > maxDimension;
      const scale = needsResize ? Math.min(maxDimension / img.width, maxDimension / img.height) : 1;
      const targetW = Math.round(img.width * scale);
      const targetH = Math.round(img.height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return { dataBase64: dataUrl, optimizedSizeBytes: originalSizeBytes, originalSizeBytes };
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const outputMime = file.type === 'image/png' && !needsResize ? 'image/png' : 'image/webp';
      const optimized = canvas.toDataURL(outputMime, quality);
      const approxBytes = Math.round((optimized.split(',')[1]?.length || 0) * 0.75);

      // Keep original if optimization grew the file
      if (approxBytes > originalSizeBytes && !needsResize) {
        return { dataBase64: dataUrl, optimizedSizeBytes: originalSizeBytes, originalSizeBytes };
      }
      return { dataBase64: optimized, optimizedSizeBytes: approxBytes, originalSizeBytes };
    } catch {
      const dataBase64 = await readAsDataUrl(file);
      return { dataBase64, optimizedSizeBytes: originalSizeBytes, originalSizeBytes };
    }
  }

  const dataBase64 = await readAsDataUrl(file);
  return { dataBase64, optimizedSizeBytes: originalSizeBytes, originalSizeBytes };
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image for optimization.'));
    img.src = src;
  });
}
