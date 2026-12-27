"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Info, KeyRound } from "lucide-react";
import {
  AI_PROVIDERS,
  ProviderId,
  CustomPayloadFormat,
  getProviderConfig,
  isKnownModelForProvider,
} from "@/lib/ai-providers";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

interface ProviderConfigFieldsProps {
  idPrefix: string;
  provider: ProviderId;
  model: string;
  apiKey: string;
  runMode: "simulation" | "api";
  cloudflareAccountId: string;
  cloudflareImgStrength: number;
  pollinationsReferenceUrl: string;
  customEndpoint: string;
  customFormat: CustomPayloadFormat;
  onProviderChange: (provider: ProviderId) => void;
  onModelChange: (model: string) => void;
  onApiKeyChange: (key: string) => void;
  onCloudflareAccountIdChange: (id: string) => void;
  onCloudflareImgStrengthChange: (strength: number) => void;
  onPollinationsReferenceUrlChange: (url: string) => void;
  onCustomEndpointChange: (url: string) => void;
  onCustomFormatChange: (fmt: CustomPayloadFormat) => void;
  compact?: boolean;
}

const CUSTOM_FORMAT_LABELS: Record<CustomPayloadFormat, string> = {
  "openai-images": "OpenAI Images (/v1/images/generations)",
  "openai-chat": "OpenAI Chat (/v1/chat/completions)",
  "generic-json": "Generic JSON ({ model, prompt, image_base64 })",
};

export default function ProviderConfigFields({
  idPrefix,
  provider,
  model,
  apiKey,
  runMode,
  cloudflareAccountId,
  cloudflareImgStrength,
  pollinationsReferenceUrl,
  customEndpoint,
  customFormat,
  onProviderChange,
  onModelChange,
  onApiKeyChange,
  onCloudflareAccountIdChange,
  onCloudflareImgStrengthChange,
  onPollinationsReferenceUrlChange,
  onCustomEndpointChange,
  onCustomFormatChange,
  compact = false,
}: ProviderConfigFieldsProps) {
  const [showKey, setShowKey] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const config = getProviderConfig(provider);
  const knownModel = isKnownModelForProvider(provider, model);
  const selectModelValue = knownModel ? model : "custom";

  const isKeyMissing =
    runMode === "api" && config.requiresApiKey && !apiKey.trim();
  const isAccountMissing =
    runMode === "api" &&
    provider === "cloudflare" &&
    !cloudflareAccountId.trim();
  const isEndpointInvalid =
    runMode === "api" &&
    provider === "custom" &&
    !/^https?:\/\/.+/i.test(customEndpoint.trim());

  const markTouched = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  return (
    <div className="flex flex-col gap-3 text-xs">
      {/* 1. Provider Selector */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={`${idPrefix}-provider-select`}>AI provider</Label>
          <Badge
            variant={
              provider === "pollinations" || provider === "cloudflare"
                ? "instrument"
                : "secondary"
            }
          >
            {config.badge}
          </Badge>
        </div>
        <Select
          value={provider}
          onValueChange={(val) => {
            if (val) onProviderChange(val as ProviderId);
          }}
        >
          <SelectTrigger id={`${idPrefix}-provider-select`}>
            <SelectValue>{config.label}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {AI_PROVIDERS.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                <span className="flex items-center justify-between gap-2">
                  <span>{p.label}</span>
                  <span className="text-xs text-ink-muted">{p.badge}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="min-h-4 text-xs leading-snug text-ink-muted">
          {config.helperText}
        </p>
      </div>

      {/* 2. Model Selector */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-model-select`}>Model</Label>
        <Select
          value={selectModelValue}
          onValueChange={(val) => {
            if (val === "custom") {
              onModelChange("");
            } else if (val) {
              onModelChange(val);
            }
          }}
        >
          <SelectTrigger id={`${idPrefix}-model-select`}>
            <SelectValue>
              {selectModelValue === "custom"
                ? "Other (Custom model)..."
                : config.models.find((m) => m.value === selectModelValue)
                    ?.label || model}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {config.models.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
            <SelectItem value="custom">Other (Custom model name)...</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Custom Model ID */}
      {!knownModel && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-custom-model`}>Custom model ID</Label>
          <Input
            id={`${idPrefix}-custom-model`}
            type="text"
            placeholder={`e.g. ${config.defaultModel}`}
            value={model}
            onChange={(e) => onModelChange(e.target.value)}
            className={compact ? "h-9 text-xs" : undefined}
          />
        </div>
      )}

      {/* 3A. Pollinations.ai Progressive Fields (Keyless by default) */}
      {provider === "pollinations" && (
        <div className="flex flex-col gap-2.5">
          <Alert variant="info">
            <Info aria-hidden="true" />
            <AlertDescription>
              No account or API key needed. Switch Execution mode to{" "}
              <strong className="font-medium text-ink">Live API</strong> and
              run any node.
            </AlertDescription>
          </Alert>

          {model === "kontext" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${idPrefix}-pollinations-ref-url`}>
                Public reference image URL (for kontext)
              </Label>
              <Input
                id={`${idPrefix}-pollinations-ref-url`}
                type="url"
                inputMode="url"
                placeholder="https://example.com/product.jpg"
                value={pollinationsReferenceUrl}
                onChange={(e) =>
                  onPollinationsReferenceUrlChange(e.target.value)
                }
                aria-describedby={`${idPrefix}-pollinations-ref-help`}
                className={compact ? "h-9 text-xs" : undefined}
              />
              <p
                id={`${idPrefix}-pollinations-ref-help`}
                className="min-h-4 text-xs leading-snug text-ink-muted"
              >
                Optional public HTTPS image URL for kontext img2img on
                localhost.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 3B. Cloudflare Workers AI Progressive Fields */}
      {provider === "cloudflare" && (
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${idPrefix}-cf-account-id`}>
              Cloudflare Account ID
            </Label>
            <Input
              id={`${idPrefix}-cf-account-id`}
              type="text"
              placeholder="32-character Account ID"
              value={cloudflareAccountId}
              onBlur={() => markTouched("cfAccount")}
              onChange={(e) => onCloudflareAccountIdChange(e.target.value)}
              aria-invalid={
                isAccountMissing && (touched.cfAccount || runMode === "api")
              }
              aria-describedby={`${idPrefix}-cf-account-help`}
              className={compact ? "h-9 text-xs" : undefined}
            />
            <p
              id={`${idPrefix}-cf-account-help`}
              className={`min-h-4 text-xs leading-snug ${
                isAccountMissing && touched.cfAccount
                  ? "text-error"
                  : "text-ink-muted"
              }`}
            >
              {isAccountMissing && touched.cfAccount
                ? "Enter your Account ID from Cloudflare Dashboard → Workers & Pages."
                : "Found in the right sidebar of Cloudflare Workers & Pages."}
            </p>
          </div>

          {model.includes("img2img") && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label>Img2Img edit strength</Label>
                <span className="measured text-xs font-medium text-instrument">
                  {cloudflareImgStrength.toFixed(2)}
                </span>
              </div>
              <Slider
                min={0.25}
                max={0.9}
                step={0.05}
                value={cloudflareImgStrength}
                onValueChange={(val) => {
                  const num = Array.isArray(val) ? val[0] : val;
                  onCloudflareImgStrengthChange(num);
                }}
              />
              <p className="min-h-4 text-xs leading-snug text-ink-muted">
                Lower preserves product shape; higher transforms the scene.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 3C. Custom Add-On Progressive Fields */}
      {provider === "custom" && (
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${idPrefix}-custom-endpoint`}>
              Custom endpoint URL
            </Label>
            <Input
              id={`${idPrefix}-custom-endpoint`}
              type="url"
              inputMode="url"
              placeholder="https://api.together.xyz/v1/images/generations"
              value={customEndpoint}
              onBlur={() => markTouched("customEndpoint")}
              onChange={(e) => onCustomEndpointChange(e.target.value)}
              aria-invalid={isEndpointInvalid && touched.customEndpoint}
              aria-describedby={`${idPrefix}-custom-endpoint-help`}
              className={compact ? "h-9 text-xs" : undefined}
            />
            <p
              id={`${idPrefix}-custom-endpoint-help`}
              className={`min-h-4 text-xs leading-snug ${
                isEndpointInvalid && touched.customEndpoint
                  ? "text-error"
                  : "text-ink-muted"
              }`}
            >
              {isEndpointInvalid && touched.customEndpoint
                ? "Enter a valid http:// or https:// endpoint URL."
                : "Accepts OpenAI-compatible or generic JSON endpoints."}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${idPrefix}-custom-format`}>Request schema</Label>
            <Select
              value={customFormat}
              onValueChange={(val) => {
                if (val) onCustomFormatChange(val as CustomPayloadFormat);
              }}
            >
              <SelectTrigger id={`${idPrefix}-custom-format`}>
                <SelectValue>{CUSTOM_FORMAT_LABELS[customFormat]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai-images">
                  {CUSTOM_FORMAT_LABELS["openai-images"]}
                </SelectItem>
                <SelectItem value="openai-chat">
                  {CUSTOM_FORMAT_LABELS["openai-chat"]}
                </SelectItem>
                <SelectItem value="generic-json">
                  {CUSTOM_FORMAT_LABELS["generic-json"]}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* 4. API Key / Token Field (Shown for key-based providers, optional for Pollinations/Custom) */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={`${idPrefix}-api-key`}>{config.keyLabel}</Label>
          {apiKey && (
            <Button
              variant="link"
              size="xs"
              onClick={() => onApiKeyChange("")}
              className="h-auto p-0 text-xs"
            >
              <KeyRound className="size-3" aria-hidden="true" />
              Clear
            </Button>
          )}
        </div>
        <div className="flex gap-1.5">
          <Input
            id={`${idPrefix}-api-key`}
            type={showKey ? "text" : "password"}
            placeholder={config.keyPlaceholder}
            value={apiKey}
            onBlur={() => markTouched("apiKey")}
            onChange={(e) => onApiKeyChange(e.target.value)}
            aria-invalid={isKeyMissing && (touched.apiKey || runMode === "api")}
            aria-describedby={`${idPrefix}-api-key-help`}
            className={compact ? "h-9 flex-1 text-xs" : "flex-1"}
          />
          <Button
            variant="outline"
            size={compact ? "icon" : "icon"}
            onClick={() => setShowKey((v) => !v)}
            aria-label={showKey ? "Hide API key" : "Show API key"}
            className={compact ? "size-9" : undefined}
          >
            {showKey ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </Button>
        </div>
        <p
          id={`${idPrefix}-api-key-help`}
          className={`min-h-4 text-xs leading-snug ${
            isKeyMissing && touched.apiKey ? "text-error" : "text-ink-muted"
          }`}
        >
          {isKeyMissing && touched.apiKey
            ? `${config.keyLabel} is required for Live API mode.`
            : config.requiresApiKey
            ? "Stored locally in browser session."
            : "Optional — leave blank if not required."}
        </p>
      </div>
    </div>
  );
}
