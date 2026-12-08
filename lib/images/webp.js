const MAX_SIDE = 1920;
const START_QUALITY = 0.85;
const MIN_QUALITY = 0.6;
const TARGET_BYTES = 400 * 1024;
const HARD_LIMIT = 5 * 1024 * 1024;

function toBlob(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
}

// Konversi di browser. Tidak pernah mengembalikan JPEG/PNG: bila browser gagal membuat WebP, lempar error.
export async function convertToWebp(file) {
  if (!file || !/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)) {
    throw new Error('Format tidak didukung. Gunakan gambar JPEG, PNG, atau WebP.');
  }
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Gambar tidak dapat dibaca. Coba file lain.');
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  let quality = START_QUALITY;
  let blob = await toBlob(canvas, quality);
  if (!blob || blob.type !== 'image/webp') {
    throw new Error('Browser ini tidak dapat membuat gambar WebP. Gunakan Chrome, Edge, Firefox, atau Safari terbaru.');
  }
  while (blob.size > TARGET_BYTES && quality > MIN_QUALITY) {
    quality = Math.round((quality - 0.05) * 100) / 100;
    blob = await toBlob(canvas, quality);
  }
  if (blob.size > HARD_LIMIT) {
    throw new Error('Gambar masih terlalu besar setelah dikompresi (maksimal 5 MB).');
  }
  return { blob, width, height };
}
