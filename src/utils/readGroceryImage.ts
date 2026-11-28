/** Legacy Tesseract OCR reads pixels in a browser worker. Only engine files are fetched. */
export async function readGroceryImage(file: File, onProgress: (message: string) => void) {
  if (!file.type.startsWith("image/") || file.size > 15 * 1024 * 1024) {
    throw new Error("Choose an image under 15 MB.");
  }
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 2200 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  try {
    if (!context) throw new Error("This device couldn't open the image.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }

  const { createWorker, OEM } = await import("tesseract.js");
  let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
  let timer = 0;
  let abandoned = false;
  try {
    const failure = new Promise<never>((_, reject) => {
      timer = window.setTimeout(() => reject(new Error("Image reading timed out. Try a cropped screenshot or paste the product names.")), 45_000);
    });
    let reportError: (reason: unknown) => void = () => {};
    const workerError = new Promise<never>((_, reject) => { reportError = reject; });
    const result = createWorker("eng", OEM.TESSERACT_ONLY, {
      legacyCore: true,
      legacyLang: true,
      errorHandler: reportError,
      logger: ({ status, progress }) => {
        if (!abandoned && status === "recognizing text") onProgress("Reading text… " + Math.round(progress * 100) + "%");
      },
    }).then(async (loaded) => {
      if (abandoned) {
        await loaded.terminate();
        return "";
      }
      worker = loaded;
      return (await loaded.recognize(canvas)).data.text.trim();
    });
    return await Promise.race([result, failure, workerError]);
  } finally {
    abandoned = true;
    window.clearTimeout(timer);
    await worker?.terminate();
  }
}
