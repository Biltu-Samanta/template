export interface ImportedImageResult {
  dataUri: string;
  width: number;
  height: number;
  name: string;
  isGif: boolean;
  isSvg: boolean;
}

const MAX_RAW_VECTOR_OR_GIF = 1_500_000;
const MAX_RASTER_RAW = 10_000_000;
const MAX_OUTPUT_DATA_URI = 900_000;
const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|svg|ico|avif|bmp|tiff?)$/i;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read file contents."));
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Unsupported or corrupted image file."));
    img.src = src;
  });
}

export function fitImportedSize(
  naturalW: number,
  naturalH: number,
  maxW = 320,
  maxH = 220,
): { width: number; height: number } {
  const nw = Math.max(1, naturalW || 240);
  const nh = Math.max(1, naturalH || 160);
  const scale = Math.min(maxW / nw, maxH / nh, 1.5);
  return {
    width: Math.max(60, Math.round(nw * scale)),
    height: Math.max(40, Math.round(nh * scale)),
  };
}

export async function importCustomImage(
  file: File,
  options?: { maxDim?: number },
): Promise<ImportedImageResult> {
  const mime = (file.type || "").toLowerCase();
  const isSvg = mime === "image/svg+xml" || /\.svg$/i.test(file.name);
  const isGif = mime === "image/gif" || /\.gif$/i.test(file.name);
  const isIco = mime === "image/x-icon" || mime === "image/vnd.microsoft.icon" || /\.ico$/i.test(file.name);
  const isImage = mime.startsWith("image/") || IMAGE_EXT_RE.test(file.name);

  if (!isImage) {
    throw new Error("Please choose an image file (PNG, JPG, WebP, GIF, SVG, ICO, AVIF, or BMP).");
  }
  if ((isSvg || isGif || isIco) && file.size > MAX_RAW_VECTOR_OR_GIF) {
    throw new Error("GIF, SVG, and ICO files must be under 1.5 MB.");
  }
  if (file.size > MAX_RASTER_RAW) {
    throw new Error("Image file is too large (max 10 MB).");
  }

  const targetMaxDim = options?.maxDim ?? 960;
  let dataUri = await readAsDataUrl(file);
  let width = 240;
  let height = 160;
  try {
    const img = await loadImage(dataUri);
    width = img.naturalWidth || width;
    height = img.naturalHeight || height;

    // Optimize large raster photos client-side while preserving GIF animation, SVG vectors & ICO sharpness
    if (!isGif && !isSvg && !isIco && (file.size > 380_000 || width > targetMaxDim || height > targetMaxDim)) {
      const scale = Math.min(targetMaxDim / Math.max(1, width), targetMaxDim / Math.max(1, height), 1);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const preferPng = mime === "image/png" && file.size < 900_000;
        const compressed = preferPng
          ? canvas.toDataURL("image/png")
          : canvas.toDataURL("image/webp", 0.86);
        if (compressed.length < dataUri.length || dataUri.length > MAX_OUTPUT_DATA_URI) {
          dataUri = compressed;
          width = canvas.width;
          height = canvas.height;
        }
      }
    }
  } catch (err) {
    if (!isSvg && !isIco) throw err;
  }

  if (dataUri.length > MAX_OUTPUT_DATA_URI && !isGif && !isSvg && !isIco) {
    throw new Error("Optimized image is still too large. Please try a smaller file.");
  }

  const cleanName = file.name.replace(/\.[^.]+$/, "").slice(0, 32) || "Custom Image";
  return { dataUri, width, height, name: cleanName, isGif, isSvg };
}

export function importCustomLogo(file: File): Promise<ImportedImageResult> {
  return importCustomImage(file, { maxDim: 256 });
}
