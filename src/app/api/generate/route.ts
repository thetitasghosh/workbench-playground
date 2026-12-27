import { NextResponse } from "next/server";

type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

type OpenAIContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

interface GenerateRequestBody {
  provider: string;
  model: string;
  apiKey?: string;
  accountId?: string;
  cloudflareAccountId?: string;
  prompt: string;
  imgData?: { mimeType: string; data: string } | null;
  referenceImageUrl?: string;
  pollinationsReferenceUrl?: string;
  imgStrength?: number;
  cloudflareImgStrength?: number;
  customEndpoint?: string;
  customFormat?: "openai-images" | "openai-chat" | "generic-json";
}

function isValidHttpUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function errorResponse(params: {
  provider: string;
  model?: string;
  status: number;
  message: string;
  rawError?: unknown;
}) {
  const { provider, model = "n/a", status, message, rawError } = params;
  const timestamp = new Date().toISOString();
  console.error(
    `[Workbench /api/generate ERROR] ${timestamp} | provider=${provider} | model=${model} | status=${status} | message=${message}`,
    rawError !== undefined ? rawError : ""
  );
  return NextResponse.json(
    {
      error: {
        message,
        provider,
        model,
        status,
      },
    },
    { status }
  );
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as GenerateRequestBody;
    const {
      provider,
      model,
      apiKey = "",
      accountId: rawAccountId,
      cloudflareAccountId,
      prompt,
      imgData,
      referenceImageUrl: rawReferenceImageUrl,
      pollinationsReferenceUrl,
      imgStrength: rawImgStrength,
      cloudflareImgStrength,
      customEndpoint = "",
      customFormat = "openai-images",
    } = body;

    const accountId = (rawAccountId ?? cloudflareAccountId ?? "").trim();
    const referenceImageUrl = (
      rawReferenceImageUrl ??
      pollinationsReferenceUrl ??
      ""
    ).trim();
    const imgStrength = rawImgStrength ?? cloudflareImgStrength ?? 0.65;

    if (!prompt?.trim()) {
      return errorResponse({
        provider: provider || "unknown",
        model,
        status: 400,
        message: "Prompt is required.",
      });
    }

    // 1. POLLINATIONS.AI (Keyless free tier or optional key)
    if (provider === "pollinations") {
      const targetModel = (model || "flux").trim();
      const condensedPrompt = prompt.replace(/\s+/g, " ").trim().slice(0, 1400);
      const params = new URLSearchParams({
        model: targetModel,
        width: "1024",
        height: "1024",
        nologo: "true",
      });

      if (targetModel === "kontext" && isValidHttpUrl(referenceImageUrl.trim())) {
        params.set("image", referenceImageUrl.trim());
      }

      const useKeyedGateway = apiKey.trim().length > 0;
      const endpoint = useKeyedGateway
        ? `https://gen.pollinations.ai/image/${encodeURIComponent(
            condensedPrompt
          )}?${params.toString()}`
        : `https://image.pollinations.ai/prompt/${encodeURIComponent(
            condensedPrompt
          )}?${params.toString()}`;

      const headers: Record<string, string> = {};
      if (useKeyedGateway) {
        headers.Authorization = `Bearer ${apiKey.trim()}`;
      }

      const response = await fetch(endpoint, { headers });
      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        return errorResponse({
          provider: "pollinations",
          model: targetModel,
          status: response.status,
          message:
            errText ||
            `Pollinations API error (HTTP ${response.status}). Retry or switch model to flux.`,
          rawError: errText,
        });
      }

      const contentType = response.headers.get("content-type") || "image/jpeg";
      const arrayBuffer = await response.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      const imageDataUrl = `data:${contentType};base64,${base64}`;

      return NextResponse.json({
        provider: "pollinations",
        model: targetModel,
        imageDataUrl,
        text: `[Pollinations.ai Generation Successful]\nModel: ${targetModel}\nEndpoint: ${
          useKeyedGateway ? "gen.pollinations.ai" : "image.pollinations.ai"
        }\nPrompt:\n${condensedPrompt}`,
      });
    }

    // 2. CLOUDFLARE WORKERS AI (Account ID + API Token, 10k Neurons/day free)
    if (provider === "cloudflare") {
      if (!accountId.trim() || !apiKey.trim()) {
        return errorResponse({
          provider: "cloudflare",
          model,
          status: 400,
          message: "Cloudflare Account ID and API Token are both required.",
        });
      }

      const targetModel =
        (model || "@cf/black-forest-labs/flux-2-klein-4b").trim();
      const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
        accountId.trim()
      )}/ai/run/${targetModel}`;

      const isFlux2 = targetModel.includes("flux-2");
      const isLegacyImg2Img =
        !isFlux2 && targetModel.includes("img2img") && !!imgData?.data;

      let response: Response;
      if (isFlux2) {
        const formData = new FormData();
        formData.append("prompt", prompt.slice(0, 1500));
        formData.append("width", "1024");
        formData.append("height", "1024");
        formData.append("steps", targetModel.includes("klein") ? "4" : "20");
        if (imgData?.data) {
          const imgBuffer = Buffer.from(imgData.data, "base64");
          const imgBlob = new Blob([imgBuffer], {
            type: imgData.mimeType || "image/jpeg",
          });
          formData.append("image1", imgBlob, "source.jpg");
        }
        response = await fetch(endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey.trim()}`,
          },
          body: formData,
        });
      } else {
        const cfPayload: Record<string, unknown> = isLegacyImg2Img
          ? {
              prompt: prompt.slice(0, 1500),
              image_b64: imgData.data,
              strength: Math.min(Math.max(imgStrength, 0.2), 0.95),
              num_steps: 20,
            }
          : targetModel.includes("flux-1-schnell")
          ? {
              prompt: prompt.slice(0, 1500),
              steps: 4,
            }
          : {
              prompt: prompt.slice(0, 1500),
              width: 1024,
              height: 1024,
              num_steps: 20,
            };

        response = await fetch(endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey.trim()}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(cfPayload),
        });
      }

      const contentType = response.headers.get("content-type") || "";

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const cfErrMsg =
          errData?.errors?.[0]?.message ||
          errData?.error?.message ||
          `Cloudflare Workers AI HTTP error (${response.status}).`;
        return errorResponse({
          provider: "cloudflare",
          model: targetModel,
          status: response.status,
          message: cfErrMsg,
          rawError: errData,
        });
      }

      const imageSummary = imgData?.data
        ? `${Math.round((imgData.data.length * 3) / 4 / 1024)} KB (${
            imgData.mimeType
          })`
        : "none";
      const logText = `[Cloudflare Workers AI Successful]\nModel: ${targetModel}\nMode: ${
        isFlux2 && imgData?.data
          ? "flux-2 multi-reference (multipart image1 attached)"
          : isLegacyImg2Img
          ? "img2img (image_b64 attached)"
          : "text-to-image (prompt only — switch to flux-2-klein-4b or flux-2-dev to edit source photo)"
      }\nSource image sent: ${imageSummary}${
        isLegacyImg2Img
          ? `\nEdit strength: ${Math.min(Math.max(imgStrength, 0.2), 0.95)}`
          : ""
      }`;

      // Some Cloudflare SD models return raw image bytes while FLUX / SD img2img return { result: { image: base64 } }
      if (contentType.startsWith("image/")) {
        const buf = await response.arrayBuffer();
        const b64 = Buffer.from(buf).toString("base64");
        return NextResponse.json({
          provider: "cloudflare",
          model: targetModel,
          imageDataUrl: `data:${contentType};base64,${b64}`,
          text: logText,
        });
      }

      const resData = await response.json();
      const base64Img: string | undefined = resData?.result?.image;
      if (!base64Img) {
        return errorResponse({
          provider: "cloudflare",
          model: targetModel,
          status: 502,
          message:
            resData?.errors?.[0]?.message ||
            "No image payload returned from Cloudflare Workers AI.",
          rawError: resData,
        });
      }

      const cleanBase64 = base64Img.startsWith("data:")
        ? base64Img
        : `data:image/jpeg;base64,${base64Img}`;

      return NextResponse.json({
        provider: "cloudflare",
        model: targetModel,
        imageDataUrl: cleanBase64,
        text: logText,
      });
    }

    // 3. CUSTOM ADD-ON ENDPOINT
    if (provider === "custom") {
      if (!isValidHttpUrl(customEndpoint.trim())) {
        return errorResponse({
          provider: "custom",
          model,
          status: 400,
          message:
            "Enter a valid http:// or https:// Custom Add-On endpoint URL.",
        });
      }

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (apiKey.trim()) {
        headers.Authorization = `Bearer ${apiKey.trim()}`;
      }

      let payload: Record<string, unknown>;
      if (customFormat === "openai-chat") {
        const contentParts: OpenAIContentPart[] = [
          { type: "text", text: prompt },
        ];
        if (imgData) {
          contentParts.push({
            type: "image_url",
            image_url: { url: `data:${imgData.mimeType};base64,${imgData.data}` },
          });
        }
        payload = {
          model,
          messages: [{ role: "user", content: contentParts }],
        };
      } else if (customFormat === "generic-json") {
        payload = {
          model,
          prompt,
          image_base64: imgData?.data || null,
          mime_type: imgData?.mimeType || null,
        };
      } else {
        payload = {
          model,
          prompt,
          n: 1,
          size: "1024x1024",
          response_format: "b64_json",
        };
      }

      const response = await fetch(customEndpoint.trim(), {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        return errorResponse({
          provider: "custom",
          model,
          status: response.status,
          message:
            errData?.error?.message ||
            errData?.message ||
            `Custom endpoint returned HTTP ${response.status}.`,
          rawError: errData,
        });
      }

      const contentType = response.headers.get("content-type") || "";
      if (contentType.startsWith("image/")) {
        const buf = await response.arrayBuffer();
        const b64 = Buffer.from(buf).toString("base64");
        return NextResponse.json({
          provider: "custom",
          model,
          imageDataUrl: `data:${contentType};base64,${b64}`,
          text: `[Custom Add-On Successful]\nEndpoint: ${customEndpoint}`,
        });
      }

      const resData = await response.json();
      const b64Json =
        resData?.data?.[0]?.b64_json ||
        resData?.image_base64 ||
        resData?.result?.image;
      const remoteUrl = resData?.data?.[0]?.url || resData?.image_url;
      const textOut =
        resData?.choices?.[0]?.message?.content ||
        resData?.text ||
        `[Custom Add-On Response]\nModel: ${model}`;

      let imageDataUrl = "";
      if (b64Json) {
        imageDataUrl = String(b64Json).startsWith("data:")
          ? b64Json
          : `data:image/png;base64,${b64Json}`;
      } else if (isValidHttpUrl(remoteUrl)) {
        const imgResp = await fetch(remoteUrl);
        if (imgResp.ok) {
          const ct = imgResp.headers.get("content-type") || "image/png";
          const buf = await imgResp.arrayBuffer();
          imageDataUrl = `data:${ct};base64,${Buffer.from(buf).toString("base64")}`;
        }
      }

      return NextResponse.json({
        provider: "custom",
        model,
        imageDataUrl: imageDataUrl || undefined,
        text: textOut,
      });
    }

    // 4. GEMINI & OPENAI (Existing paths require API key)
    if (!apiKey.trim()) {
      return errorResponse({
        provider: provider || "gemini",
        model,
        status: 400,
        message: "API key is required.",
      });
    }

    if (provider === "gemini") {
      if (model.includes("-image")) {
        const parts: GeminiPart[] = [{ text: prompt }];
        if (imgData) {
          parts.push({
            inlineData: {
              mimeType: imgData.mimeType,
              data: imgData.data,
            },
          });
        }

        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { responseModalities: ["IMAGE"] },
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          return errorResponse({
            provider: "gemini",
            model,
            status: response.status,
            message:
              errData?.error?.message || `HTTP error! status: ${response.status}`,
            rawError: errData,
          });
        }

        return NextResponse.json(await response.json());
      } else if (model.includes("imagen")) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/openai/images/generations?key=${apiKey}`;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model,
            prompt,
            n: 1,
            size: "1024x1024",
            response_format: "b64_json",
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          return errorResponse({
            provider: "gemini",
            model,
            status: response.status,
            message:
              errData?.error?.message || `HTTP error! status: ${response.status}`,
            rawError: errData,
          });
        }

        return NextResponse.json(await response.json());
      } else {
        const parts: GeminiPart[] = [{ text: prompt }];
        if (imgData) {
          parts.push({
            inlineData: {
              mimeType: imgData.mimeType,
              data: imgData.data,
            },
          });
        }

        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts }] }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          return errorResponse({
            provider: "gemini",
            model,
            status: response.status,
            message:
              errData?.error?.message || `HTTP error! status: ${response.status}`,
            rawError: errData,
          });
        }

        return NextResponse.json(await response.json());
      }
    }

    // 5. OPENAI
    const contentParts: OpenAIContentPart[] = [{ type: "text", text: prompt }];
    if (imgData) {
      contentParts.push({
        type: "image_url",
        image_url: { url: `data:${imgData.mimeType};base64,${imgData.data}` },
      });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || "gpt-4o-mini",
        messages: [{ role: "user", content: contentParts }],
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      return errorResponse({
        provider: "openai",
        model: model || "gpt-4o-mini",
        status: response.status,
        message:
          errData?.error?.message || `HTTP error! status: ${response.status}`,
        rawError: errData,
      });
    }

    return NextResponse.json(await response.json());
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return errorResponse({
      provider: "server",
      status: 500,
      message,
      rawError: error,
    });
  }
}
