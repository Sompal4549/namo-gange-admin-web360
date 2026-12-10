/**
 * Makes a picture small enough to upload, in the browser: at most `maxSide` px on its longest side, saved as WebP,
 * lowering the quality (then the size) until it is under `maxKB`. A phone photo of 3 MB becomes ~60–150 KB with no
 * visible loss on a card. Pictures already small enough, GIFs and SVGs are sent as they are.
 * Throws a clear message when even the smallest copy is over the limit.
 */
export async function shrinkImage(file: File, maxKB: number, maxSide = 1600): Promise<File> {
  if (!file.type.startsWith("image/") || /gif|svg/i.test(file.type)) return file;
  if (file.size / 1024 <= maxKB) return file;

  const bitmap = await loadImage(file);
  let side = Math.min(maxSide, Math.max(bitmap.width, bitmap.height));
  for (let round = 0; round < 6; round++) {
    const scale = side / Math.max(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * Math.min(1, scale)));
    canvas.height = Math.max(1, Math.round(bitmap.height * Math.min(1, scale)));
    const ctx = canvas.getContext("2d");
    if (!ctx) break;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.85, 0.75, 0.65, 0.55, 0.45]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
      if (blob && blob.size / 1024 <= maxKB) {
        const name = file.name.replace(/\.[a-z0-9]+$/i, "") || "picture";
        return new File([blob], `${name}.webp`, { type: "image/webp" });
      }
    }
    side = Math.round(side * 0.75);
  }
  throw new Error(`This picture is too large even after making it smaller (the limit is ${maxKB} KB). Try a smaller picture or a screenshot of part of it.`);
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This picture could not be read. Use a JPG, PNG or WEBP file."));
    };
    img.src = url;
  });
}
