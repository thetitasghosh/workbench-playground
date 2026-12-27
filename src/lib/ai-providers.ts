export type ProviderId =
  | "pollinations"
  | "cloudflare"
  | "gemini"
  | "openai"
  | "custom";

export type CustomPayloadFormat =
  | "openai-images"
  | "openai-chat"
  | "generic-json";

export interface ProviderModelOption {
  value: string;
  label: string;
  supportsImg2Img?: boolean;
  outputType: "image" | "text";
}

export interface ProviderConfig {
  id: ProviderId;
  label: string;
  shortLabel: string;
  badge: string;
  requiresApiKey: boolean;
  requiresAccountId?: boolean;
  requiresEndpoint?: boolean;
  defaultModel: string;
  keyLabel: string;
  keyPlaceholder: string;
  helperText: string;
  models: ProviderModelOption[];
}

export const AI_PROVIDERS: ProviderConfig[] = [
  {
    id: "pollinations",
    label: "Pollinations.ai",
    shortLabel: "Pollinations",
    badge: "Free · No key",
    requiresApiKey: false,
    defaultModel: "flux",
    keyLabel: "Optional Pollinations token",
    keyPlaceholder: "Leave empty for free keyless tier",
    helperText:
      "Works immediately with zero account or API key. Uses text-to-image (flux) or public URL img2img (kontext).",
    models: [
      {
        value: "flux",
        label: "flux (Free Text-to-Image)",
        supportsImg2Img: false,
        outputType: "image",
      },
      {
        value: "kontext",
        label: "kontext (Img2Img via Public URL)",
        supportsImg2Img: true,
        outputType: "image",
      },
      {
        value: "turbo",
        label: "turbo (Fast Text-to-Image)",
        supportsImg2Img: false,
        outputType: "image",
      },
    ],
  },
  {
    id: "cloudflare",
    label: "Cloudflare Workers AI",
    shortLabel: "Cloudflare",
    badge: "Free · 10k/day",
    requiresApiKey: true,
    requiresAccountId: true,
    defaultModel: "@cf/black-forest-labs/flux-2-klein-4b",
    keyLabel: "Cloudflare API token",
    keyPlaceholder: "Paste Workers AI API token...",
    helperText:
      "Free Cloudflare Workers plan gives 10,000 Neurons/day (no card). FLUX.2 models support localhost source-image editing.",
    models: [
      {
        value: "@cf/black-forest-labs/flux-2-klein-4b",
        label: "flux-2-klein-4b (Fast Img2Img & Text)",
        supportsImg2Img: true,
        outputType: "image",
      },
      {
        value: "@cf/black-forest-labs/flux-2-dev",
        label: "flux-2-dev (High-Detail Img2Img & Text)",
        supportsImg2Img: true,
        outputType: "image",
      },
      {
        value: "@cf/black-forest-labs/flux-1-schnell",
        label: "flux-1-schnell (4-Step Text-to-Image)",
        supportsImg2Img: false,
        outputType: "image",
      },
      {
        value: "@cf/leonardo/lucid-origin",
        label: "lucid-origin (Product & Graphic Text-to-Image)",
        supportsImg2Img: false,
        outputType: "image",
      },
      {
        value: "@cf/leonardo/phoenix-1.0",
        label: "phoenix-1.0 (Prompt & Text-Rendering)",
        supportsImg2Img: false,
        outputType: "image",
      },
    ],
  },
  {
    id: "gemini",
    label: "Google Gemini",
    shortLabel: "Gemini",
    badge: "API key",
    requiresApiKey: true,
    defaultModel: "gemini-3.1-flash-image",
    keyLabel: "Gemini API key",
    keyPlaceholder: "AIza...",
    helperText:
      "Text models work on AI Studio free tier (API Log); native *-image models require linked billing.",
    models: [
      {
        value: "gemini-3.1-flash-image",
        label: "gemini-3.1-flash-image (Nano Banana 2)",
        supportsImg2Img: true,
        outputType: "image",
      },
      {
        value: "gemini-3-pro-image",
        label: "gemini-3-pro-image (Nano Banana Pro)",
        supportsImg2Img: true,
        outputType: "image",
      },
      {
        value: "gemini-3.1-flash-lite-image",
        label: "gemini-3.1-flash-lite-image (Lite)",
        supportsImg2Img: true,
        outputType: "image",
      },
      {
        value: "gemini-2.5-flash-image",
        label: "gemini-2.5-flash-image (Nano Banana)",
        supportsImg2Img: true,
        outputType: "image",
      },
      {
        value: "gemini-3.5-flash",
        label: "gemini-3.5-flash (Text/Vision)",
        supportsImg2Img: false,
        outputType: "text",
      },
      {
        value: "gemini-1.5-flash",
        label: "gemini-1.5-flash (Fast Text/Vision)",
        supportsImg2Img: false,
        outputType: "text",
      },
      {
        value: "gemini-3.5-pro",
        label: "gemini-3.5-pro (High-Quality Text)",
        supportsImg2Img: false,
        outputType: "text",
      },
    ],
  },
  {
    id: "openai",
    label: "OpenAI GPT",
    shortLabel: "OpenAI",
    badge: "API key",
    requiresApiKey: true,
    defaultModel: "gpt-4o-mini",
    keyLabel: "OpenAI API key",
    keyPlaceholder: "sk-...",
    helperText:
      "Calls /v1/chat/completions with product image context and returns structured text output to API Log.",
    models: [
      {
        value: "gpt-4o-mini",
        label: "gpt-4o-mini (Fast Default)",
        supportsImg2Img: false,
        outputType: "text",
      },
      {
        value: "gpt-4o",
        label: "gpt-4o (Premium Vision)",
        supportsImg2Img: false,
        outputType: "text",
      },
      {
        value: "o3-mini",
        label: "o3-mini (Reasoning)",
        supportsImg2Img: false,
        outputType: "text",
      },
    ],
  },
  {
    id: "custom",
    label: "Custom Add-On",
    shortLabel: "Custom",
    badge: "Endpoint",
    requiresApiKey: false,
    requiresEndpoint: true,
    defaultModel: "black-forest-labs/FLUX.1-schnell-Free",
    keyLabel: "Optional Bearer token",
    keyPlaceholder: "Optional API token...",
    helperText:
      "Connect Together AI, SiliconFlow, Replicate proxy, or a local ComfyUI/FastAPI endpoint.",
    models: [
      {
        value: "black-forest-labs/FLUX.1-schnell-Free",
        label: "FLUX.1-schnell-Free (Together / Compatible)",
        supportsImg2Img: false,
        outputType: "image",
      },
      {
        value: "Qwen/Qwen-Image-Edit",
        label: "Qwen-Image-Edit (SiliconFlow / Compatible)",
        supportsImg2Img: true,
        outputType: "image",
      },
      {
        value: "black-forest-labs/FLUX.1-Kontext-dev",
        label: "FLUX.1-Kontext-dev (Img2Img)",
        supportsImg2Img: true,
        outputType: "image",
      },
    ],
  },
];

export function getProviderConfig(providerId: string): ProviderConfig {
  return (
    AI_PROVIDERS.find((p) => p.id === providerId) || AI_PROVIDERS[0]
  );
}

export function getDefaultModelForProvider(providerId: string): string {
  return getProviderConfig(providerId).defaultModel;
}

export function isKnownModelForProvider(
  providerId: string,
  model: string
): boolean {
  return getProviderConfig(providerId).models.some((m) => m.value === model);
}
