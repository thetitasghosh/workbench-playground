import { CustomField } from "./types";

export async function getBase64FromImageUrl(
  url: string,
  maxDimension = 768
): Promise<{ mimeType: string; data: string } | null> {
  const resizeDataUrlIfNeeded = (
    dataUrl: string,
    fallbackMime: string
  ): Promise<{ mimeType: string; data: string }> =>
    new Promise((resolve) => {
      const img = new window.Image();
      img.onload = () => {
        const largestSide = Math.max(img.width, img.height);
        if (largestSide <= maxDimension && dataUrl.length < 700_000) {
          const parts = dataUrl.split(",");
          const mimeType = parts[0].match(/:(.*?);/)?.[1] || fallbackMime;
          resolve({ mimeType, data: parts[1] });
          return;
        }
        const scale = Math.min(1, maxDimension / Math.max(largestSide, 1));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          const parts = dataUrl.split(",");
          resolve({ mimeType: fallbackMime, data: parts[1] });
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const compressed = canvas.toDataURL("image/jpeg", 0.88);
        resolve({
          mimeType: "image/jpeg",
          data: compressed.split(",")[1],
        });
      };
      img.onerror = () => {
        const parts = dataUrl.split(",");
        resolve({ mimeType: fallbackMime, data: parts[1] || "" });
      };
      img.src = dataUrl;
    });

  if (url.startsWith("data:")) {
    const mimeType = url.split(",")[0].match(/:(.*?);/)?.[1] || "image/jpeg";
    return await resizeDataUrlIfNeeded(url, mimeType);
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} fetching ${url}`);
    }
    const blob = await response.blob();
    const rawDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new window.FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    const mimeType = blob.type || "image/jpeg";
    return await resizeDataUrlIfNeeded(rawDataUrl, mimeType);
  } catch (e) {
    console.error("Error fetching image for API:", e);
    return null;
  }
}

interface ExportCatalogAssetParams {
  type: "transparent" | "white" | "overlay" | "environment";
  runMode: "simulation" | "api";
  resolution?: 512 | 1024 | 2048;
  exportLiveImageDirectly?: boolean;
  rawImageSrc: string;
  envImageSrc: string;
  transparentResult: string;
  whiteResult: string;
  overlayResult: string;
  envResult: string;
  productName: string;
  productCategory: string;
  productDesc: string;
  customFields: CustomField[];
  onStart?: (msg: string) => void;
  onComplete?: (msg: string) => void;
  onError?: (msg: string) => void;
}

/**
 * Exports a 1:1 PNG at the configured resolution (512, 1024, or 2048).
 */
export function exportCatalogAsset1to1({
  type,
  runMode,
  resolution = 1024,
  exportLiveImageDirectly = true,
  rawImageSrc,
  envImageSrc,
  transparentResult,
  whiteResult,
  overlayResult,
  envResult,
  productName,
  productCategory,
  productDesc,
  customFields,
  onStart,
  onComplete,
  onError,
}: ExportCatalogAssetParams) {
  const resultMap = {
    transparent: transparentResult,
    white: whiteResult,
    overlay: overlayResult,
    environment: envResult || envImageSrc,
  };

  const selectedResult = resultMap[type];
  const isLiveGeneratedImage =
    exportLiveImageDirectly &&
    runMode === "api" &&
    selectedResult.startsWith("data:image/");

  const sourceImgSrc = isLiveGeneratedImage
    ? selectedResult
    : type === "environment"
    ? envResult || envImageSrc
    : rawImageSrc;

  if (!sourceImgSrc) {
    onError?.("No generated asset available to download.");
    return;
  }

  onStart?.(`Preparing ${resolution}×${resolution} ${type} PNG...`);

  const canvas = document.createElement("canvas");
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const scale = resolution / 1024;
  const img = new window.Image();
  img.src = sourceImgSrc;

  img.onload = () => {
    if (isLiveGeneratedImage) {
      ctx.drawImage(img, 0, 0, resolution, resolution);
    } else if (type === "transparent") {
      ctx.clearRect(0, 0, resolution, resolution);
      ctx.save();
      ctx.beginPath();
      ctx.arc(512 * scale, 512 * scale, 450 * scale, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, 64 * scale, 64 * scale, 896 * scale, 896 * scale);
      ctx.restore();
    } else if (type === "white") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, resolution, resolution);

      const shadowGrad = ctx.createRadialGradient(
        512 * scale,
        850 * scale,
        50 * scale,
        512 * scale,
        850 * scale,
        300 * scale
      );
      shadowGrad.addColorStop(0, "rgba(0, 0, 0, 0.25)");
      shadowGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = shadowGrad;
      ctx.save();
      ctx.transform(1, 0, 0, 0.15, 0, 720 * scale);
      ctx.beginPath();
      ctx.arc(512 * scale, 850 * scale, 300 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.drawImage(img, 128 * scale, 128 * scale, 768 * scale, 768 * scale);
    } else if (type === "overlay") {
      ctx.save();
      ctx.scale(scale, scale);

      ctx.fillStyle = "#111317";
      ctx.fillRect(0, 0, 1024, 1024);

      ctx.globalAlpha = 0.25;
      ctx.drawImage(img, 64, 64, 896, 896);
      ctx.globalAlpha = 1.0;

      ctx.strokeStyle = "#313640";
      ctx.lineWidth = 4;
      ctx.strokeRect(60, 60, 904, 904);

      ctx.fillStyle = "#f2f4f7";
      ctx.font = "bold 52px sans-serif";
      ctx.fillText(productName.toUpperCase(), 120, 180);

      ctx.fillStyle = "#a3aab8";
      ctx.font = "bold 32px sans-serif";
      ctx.fillText("PRODUCT SPECIFICATION SHEET", 120, 240);

      ctx.fillStyle = "#313640";
      ctx.fillRect(120, 300, 784, 8);

      ctx.fillStyle = "#d9dee7";
      ctx.font = "30px sans-serif";
      ctx.fillText(`Category: ${productCategory.toUpperCase()}`, 120, 370);
      ctx.fillText("Verification: Catalog Engine", 120, 420);

      let currentY = 475;
      ctx.fillStyle = "#d9dee7";
      ctx.font = "bold 26px sans-serif";
      customFields.forEach((field) => {
        if (field.key.trim()) {
          ctx.fillText(`${field.key}: ${field.value}`, 120, currentY);
          currentY += 38;
        }
      });

      ctx.fillStyle = "#9aa2b1";
      ctx.font = "24px sans-serif";
      const words = productDesc.split(" ");
      let line = "";
      let y = currentY + 15;
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " ";
        const metrics = ctx.measureText(testLine);
        if (metrics.width > 700 && n > 0) {
          ctx.fillText(line, 120, y);
          line = words[n] + " ";
          y += 36;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, 120, y);

      ctx.fillStyle = "#f2f4f7";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(`CATALOG ASSET ${resolution}x${resolution}`, 120, 880);
      ctx.restore();
    } else if (type === "environment") {
      ctx.drawImage(img, 0, 0, resolution, resolution);
    }

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${productName
      .toLowerCase()
      .replace(/\s+/g, "_")}_${type}_${resolution}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onComplete?.(`Downloaded ${resolution}×${resolution} ${type} PNG.`);
  };

  img.onerror = () => {
    onError?.("Failed to load image for 1:1 export.");
  };
}
