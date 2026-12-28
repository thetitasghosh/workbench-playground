"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { AlertCircle, Settings, X } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { usePreferences } from "@/components/providers/preferences-provider";
import { useUsageHistory } from "@/components/providers/usage-history-provider";
import UsageHistorySheet from "./canvas/usage-history-sheet";
import PromptLibraryDialog from "./canvas/prompt-library-dialog";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import { PromptFolder } from "@/lib/prompt-library";
import {
  ProviderId,
  CustomPayloadFormat,
  getProviderConfig,
  getDefaultModelForProvider,
} from "@/lib/ai-providers";

import {
  Node,
  CategoryType,
  CATEGORY_PRESETS,
  CATALOG_PRESETS,
  CatalogPreset,
  CustomField,
  PromptPreset,
} from "./canvas/types";
import { useCanvasViewport } from "./canvas/use-canvas-viewport";
import {
  getBase64FromImageUrl,
  exportCatalogAsset1to1,
} from "./canvas/export-utils";
import CanvasHeader from "./canvas/canvas-header";
import CanvasToolbar from "./canvas/canvas-toolbar";
import ConnectionLines from "./canvas/connection-lines";
import CanvasNodes from "./canvas/canvas-nodes";
import InspectorSidebar from "./canvas/inspector-sidebar";
import MobilePipelineView from "./canvas/mobile-pipeline-view";
import CatalogGridView from "./canvas/catalog-grid-view";
import NodeDetailsDialog from "./canvas/node-details-dialog";

const INITIAL_NODES: Node[] = [
  {
    id: "settings",
    type: "settings",
    title: "Model & API Configuration",
    position: { x: -380, y: 120 },
    width: 360,
    height: 480,
    status: "idle",
    progress: 0,
    systemPrompt: CATEGORY_PRESETS.electronics.systemPrompt,
    customPrompt: CATEGORY_PRESETS.electronics.systemPrompt,
  },
  {
    id: "input",
    type: "input",
    title: "Product Source Input",
    position: { x: 0, y: 40 },
    width: 380,
    height: 520,
    status: "idle",
    progress: 0,
    systemPrompt: CATEGORY_PRESETS.electronics.inputSystemPrompt,
    customPrompt: CATEGORY_PRESETS.electronics.inputSystemPrompt,
  },
  {
    id: "out-transparent",
    type: "output",
    outputType: "transparent",
    title: "1. Background Removed Asset",
    position: { x: 440, y: -220 },
    width: 360,
    height: 360,
    status: "idle",
    progress: 0,
    systemPrompt: CATEGORY_PRESETS.electronics.transparentPrompt,
    customPrompt: CATEGORY_PRESETS.electronics.transparentPrompt,
    promptDirectory: [
      {
        id: "default-transparent",
        name: "Default Transparent",
        customPrompt: CATEGORY_PRESETS.electronics.transparentPrompt,
        systemPrompt: CATEGORY_PRESETS.electronics.systemPrompt,
        model: "gemini-3.1-flash-image",
        productName: "AeroFit Active Smartwatch",
        category: "electronics",
        timestamp: "12:00:00 PM",
      },
    ],
  },
  {
    id: "out-white",
    type: "output",
    outputType: "white",
    title: "2. Studio White Background",
    position: { x: 440, y: 440 },
    width: 360,
    height: 360,
    status: "idle",
    progress: 0,
    systemPrompt: CATEGORY_PRESETS.electronics.whitePrompt,
    customPrompt: CATEGORY_PRESETS.electronics.whitePrompt,
    promptDirectory: [
      {
        id: "default-white",
        name: "Default White BG",
        customPrompt: CATEGORY_PRESETS.electronics.whitePrompt,
        systemPrompt: CATEGORY_PRESETS.electronics.systemPrompt,
        model: "gemini-3.1-flash-image",
        productName: "AeroFit Active Smartwatch",
        category: "electronics",
        timestamp: "12:00:00 PM",
      },
    ],
  },
  {
    id: "out-overlay",
    type: "output",
    outputType: "overlay",
    title: "3. Spec Sheet & Graphic Overlay",
    position: { x: 860, y: -220 },
    width: 360,
    height: 360,
    status: "idle",
    progress: 0,
    systemPrompt: CATEGORY_PRESETS.electronics.overlayPrompt,
    customPrompt: CATEGORY_PRESETS.electronics.overlayPrompt,
    promptDirectory: [
      {
        id: "default-overlay",
        name: "Default Overlay",
        customPrompt: CATEGORY_PRESETS.electronics.overlayPrompt,
        systemPrompt: CATEGORY_PRESETS.electronics.systemPrompt,
        model: "gemini-3.1-flash-image",
        productName: "AeroFit Active Smartwatch",
        category: "electronics",
        timestamp: "12:00:00 PM",
      },
    ],
  },
  {
    id: "out-environment",
    type: "output",
    outputType: "environment",
    title: "4. Contextual Environment Scene",
    position: { x: 860, y: 440 },
    width: 360,
    height: 360,
    status: "idle",
    progress: 0,
    systemPrompt: CATEGORY_PRESETS.electronics.envPrompt,
    customPrompt: CATEGORY_PRESETS.electronics.envPrompt,
    promptDirectory: [
      {
        id: "default-environment",
        name: "Default Env Scene",
        customPrompt: CATEGORY_PRESETS.electronics.envPrompt,
        systemPrompt: CATEGORY_PRESETS.electronics.systemPrompt,
        model: "gemini-3.1-flash-image",
        productName: "AeroFit Active Smartwatch",
        category: "electronics",
        timestamp: "12:00:00 PM",
      },
    ],
  },
];

export default function CanvasPlayground() {
  const {
    preferences,
    updatePreferences,
    getProviderApiKey,
    setProviderApiKey,
    isLoaded: prefsLoaded,
    getEffectiveSystemPrompt,
  } = usePreferences();

  const {
    todayRequests,
    recordRequest,
    refreshCloudflareQuota,
  } = useUsageHistory();

  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [promptLibraryModal, setPromptLibraryModal] = useState<{
    open: boolean;
    nodeId: string | null;
    promptText: string;
  }>({ open: false, nodeId: null, promptText: "" });

  const [gridVisible, setGridVisible] = useState<boolean>(true);
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [detailsModalNodeId, setDetailsModalNodeId] = useState<string | null>(
    null
  );
  const [newPresetPromptText, setNewPresetPromptText] = useState<string>("");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  const [isMobileOrTablet, setIsMobileOrTablet] = useState<boolean>(false);

  const [productCategory, setProductCategory] =
    useState<CategoryType>("electronics");
  const [productName, setProductName] = useState<string>(
    CATALOG_PRESETS[0].name
  );
  const [productDesc, setProductDesc] = useState<string>(
    CATALOG_PRESETS[0].description
  );
  const [rawImageSrc, setRawImageSrc] = useState<string>(
    CATALOG_PRESETS[0].rawImage
  );
  const [envImageSrc, setEnvImageSrc] = useState<string>(
    CATALOG_PRESETS[0].envImage
  );
  const [customUploadedImage, setCustomUploadedImage] = useState<string | null>(
    null
  );

  const [customFields, setCustomFields] = useState<CustomField[]>([
    { id: "1", key: "Color / Finish", value: "Matte Midnight Black" },
    { id: "2", key: "Target Style", value: "Modern Premium Catalog" },
  ]);

  const [selectedApi, setSelectedApi] = useState<ProviderId>("pollinations");
  const [selectedModel, setSelectedModel] = useState<string>("flux");
  const [runMode, setRunMode] = useState<"simulation" | "api">("simulation");
  const activeApiKey = getProviderApiKey(selectedApi);
  const [apiResponses, setApiResponses] = useState<Record<string, string>>({
    "out-transparent": "",
    "out-white": "",
    "out-overlay": "",
    "out-environment": "",
  });

  const [transparentResult, setTransparentResult] = useState<string>("");
  const [whiteResult, setWhiteResult] = useState<string>("");
  const [overlayResult, setOverlayResult] = useState<string>("");
  const [envResult, setEnvResult] = useState<string>("");

  const [activeTab, setActiveTab] = useState<"canvas" | "grid">("canvas");
  const [copiedNodeId, setCopiedNodeId] = useState<string | null>(null);
  const [toastState, setToastState] = useState<{
    message: string;
    variant: "info" | "error";
  } | null>(null);

  const [nodes, setNodes] = useState<Node[]>(INITIAL_NODES);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasFittedInitialViewRef = useRef<boolean>(false);
  const hasAppliedPrefsRef = useRef<boolean>(false);

  const showToast = useCallback(
    (message: string, variant: "info" | "error" = "info") => {
      if (variant === "error") {
        console.error(`[Workbench UI Error] ${message}`);
      }
      setToastState({ message, variant });
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(
        () => {
          setToastState(null);
        },
        variant === "error" ? 6500 : 3200
      );
    },
    []
  );

  const handleNodeMove = useCallback(
    (nodeId: string, position: { x: number; y: number }) => {
      setNodes((prev) =>
        prev.map((n) => (n.id === nodeId ? { ...n, position } : n))
      );
    },
    []
  );

  const {
    canvasRef,
    zoom,
    pan,
    isPanning,
    zoomIn,
    zoomOut,
    fitToView,
    handleCanvasPointerDown,
    handleNodePointerDown,
    handleCanvasPointerMove,
    handleCanvasPointerUp,
    handleWheel,
    handleCanvasKeyDown,
  } = useCanvasViewport({
    onNodeMove: handleNodeMove,
    onSelectNode: setActiveNode,
  });

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobileOrTablet(mobile);
      if (window.innerWidth < 1280) {
        setIsSidebarOpen(false);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Apply persisted Chrome workspace deck or /settings defaults once on mount
  useEffect(() => {
    if (!prefsLoaded || hasAppliedPrefsRef.current) return;

    const frame = requestAnimationFrame(() => {
      if (hasAppliedPrefsRef.current) return;
      hasAppliedPrefsRef.current = true;
      let savedDeck: {
        productCategory?: CategoryType;
        productName?: string;
        productDesc?: string;
        customFields?: CustomField[];
        selectedApi?: ProviderId;
        selectedModel?: string;
        runMode?: "simulation" | "api";
        rawImageSrc?: string;
        envImageSrc?: string;
        customUploadedImage?: string | null;
        nodePrompts?: Record<string, { systemPrompt?: string; customPrompt?: string }>;
      } | null = null;

      try {
        const rawDeck = localStorage.getItem(STORAGE_KEYS.WORKSPACE_DECK);
        if (rawDeck) {
          savedDeck = JSON.parse(rawDeck);
        }
      } catch (e) {
        console.error("Failed to parse saved workspace deck:", e);
      }

      setSelectedApi(savedDeck?.selectedApi || preferences.defaultProvider);
      setSelectedModel(savedDeck?.selectedModel || preferences.defaultModel);
      setRunMode(savedDeck?.runMode || preferences.defaultRunMode);
      setGridVisible(preferences.defaultGridVisible);
      if (window.innerWidth >= 1280) {
        setIsSidebarOpen(preferences.defaultSidebarOpen);
      }
      if (savedDeck?.customFields && savedDeck.customFields.length > 0) {
        setCustomFields(savedDeck.customFields);
      } else if (preferences.defaultCustomFields.length > 0) {
        setCustomFields(preferences.defaultCustomFields);
      }

      const cat = savedDeck?.productCategory || preferences.defaultCategory;
      setProductCategory(cat);
      const matchingPreset = CATALOG_PRESETS.find((p) => p.category === cat);
      const presetName =
        savedDeck?.productName ||
        matchingPreset?.name ||
        CATALOG_PRESETS[0].name;
      if (savedDeck?.productName) {
        setProductName(savedDeck.productName);
        setProductDesc(
          savedDeck.productDesc ?? matchingPreset?.description ?? ""
        );
        if (savedDeck.customUploadedImage) {
          setCustomUploadedImage(savedDeck.customUploadedImage);
          setRawImageSrc(savedDeck.customUploadedImage);
        } else if (savedDeck.rawImageSrc) {
          setRawImageSrc(savedDeck.rawImageSrc);
        }
        if (savedDeck.envImageSrc) {
          setEnvImageSrc(savedDeck.envImageSrc);
        }
      } else if (matchingPreset) {
        setProductName(matchingPreset.name);
        setProductDesc(matchingPreset.description);
        setRawImageSrc(matchingPreset.rawImage);
        setEnvImageSrc(matchingPreset.envImage);
      }

      const catPreset = CATEGORY_PRESETS[cat];
      const effectiveSystemPrompt = getEffectiveSystemPrompt(cat);

      const savedDirs = localStorage.getItem(STORAGE_KEYS.PROMPT_DIRECTORIES);
      let parsedDirs: Record<string, Array<string | PromptPreset>> = {};
      if (savedDirs) {
        try {
          parsedDirs = JSON.parse(savedDirs);
        } catch (e) {
          console.error(
            "Error loading prompt directories from local storage:",
            e
          );
        }
      }

      setNodes((prev) =>
        prev.map((node) => {
          const restoredPrompts = savedDeck?.nodePrompts?.[node.id];
          if (node.id === "settings") {
            const sys = restoredPrompts?.systemPrompt || effectiveSystemPrompt;
            return {
              ...node,
              systemPrompt: sys,
              customPrompt: restoredPrompts?.customPrompt || sys,
            };
          }
          if (node.id === "input") {
            const sys = restoredPrompts?.systemPrompt || catPreset.inputSystemPrompt;
            return {
              ...node,
              systemPrompt: sys,
              customPrompt: restoredPrompts?.customPrompt || sys,
            };
          }
          if (node.type === "output") {
            const defaultPrompt =
              node.id === "out-transparent"
                ? catPreset.transparentPrompt
                : node.id === "out-white"
                ? catPreset.whitePrompt
                : node.id === "out-overlay"
                ? catPreset.overlayPrompt
                : catPreset.envPrompt;

            const promptForNode = restoredPrompts?.customPrompt || defaultPrompt;

            if (parsedDirs[node.id]) {
              const formattedList: PromptPreset[] = parsedDirs[node.id].map(
                (item, idx) => {
                  if (typeof item === "string") {
                    return {
                      id:
                        "preset-" +
                        idx +
                        "-" +
                        Math.random().toString(36).substring(2, 7),
                      name: `Variation ${idx + 1}`,
                      customPrompt: item,
                      systemPrompt: effectiveSystemPrompt,
                      model: preferences.defaultModel,
                      productName: presetName,
                      category: cat,
                      timestamp: new Date().toLocaleTimeString(),
                    };
                  }
                  return item;
                }
              );
              return {
                ...node,
                systemPrompt: promptForNode,
                customPrompt: promptForNode,
                promptDirectory: formattedList,
              };
            }
            return {
              ...node,
              systemPrompt: promptForNode,
              customPrompt: promptForNode,
            };
          }
          return node;
        })
      );
    });

    return () => cancelAnimationFrame(frame);
  }, [prefsLoaded, preferences, getEffectiveSystemPrompt]);

  useEffect(() => {
    if (
      !isMobileOrTablet &&
      activeTab === "canvas" &&
      prefsLoaded &&
      !hasFittedInitialViewRef.current
    ) {
      const frame = requestAnimationFrame(() => {
        if (preferences.autoFitOnLoad) {
          fitToView(nodes);
        }
        hasFittedInitialViewRef.current = true;
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [
    isMobileOrTablet,
    activeTab,
    prefsLoaded,
    preferences.autoFitOnLoad,
    fitToView,
    nodes,
  ]);

  // Persist full Chrome workspace deck automatically (no auth required)
  useEffect(() => {
    if (!prefsLoaded || !hasAppliedPrefsRef.current) return;
    try {
      const nodePrompts: Record<
        string,
        { systemPrompt: string; customPrompt: string }
      > = {};
      nodes.forEach((n) => {
        nodePrompts[n.id] = {
          systemPrompt: n.systemPrompt,
          customPrompt: n.customPrompt,
        };
      });

      const safeCustomUpload =
        customUploadedImage && customUploadedImage.length < 400_000
          ? customUploadedImage
          : null;

      localStorage.setItem(
        STORAGE_KEYS.WORKSPACE_DECK,
        JSON.stringify({
          productCategory,
          productName,
          productDesc,
          customFields,
          selectedApi,
          selectedModel,
          runMode,
          rawImageSrc: rawImageSrc.startsWith("data:") ? "" : rawImageSrc,
          envImageSrc,
          customUploadedImage: safeCustomUpload,
          nodePrompts,
        })
      );
    } catch (e) {
      console.error("Failed to persist workspace deck to Chrome storage:", e);
    }
  }, [
    prefsLoaded,
    productCategory,
    productName,
    productDesc,
    customFields,
    selectedApi,
    selectedModel,
    runMode,
    rawImageSrc,
    envImageSrc,
    customUploadedImage,
    nodes,
  ]);

  const handleSelectedApiChange = useCallback((api: ProviderId) => {
    setSelectedApi(api);
    setSelectedModel(getDefaultModelForProvider(api));
  }, []);

  const handleOpenPromptLibrary = useCallback(
    (nodeId: string, promptText: string) => {
      setPromptLibraryModal({ open: true, nodeId, promptText });
    },
    []
  );

  const handleApplyLibraryPrompt = useCallback(
    (targetNodeId: string, promptText: string, title: string) => {
      setNodes((prev) =>
        prev.map((n) => {
          if (n.id !== targetNodeId) return n;
          if (n.id === "settings") {
            return { ...n, systemPrompt: promptText, customPrompt: promptText };
          }
          return { ...n, customPrompt: promptText };
        })
      );
      showToast(`Applied "${title}" to ${targetNodeId}.`);
    },
    [showToast]
  );

  const saveDirectoriesToLocalStorage = (updatedNodes: Node[]) => {
    if (typeof window !== "undefined") {
      const dirs: Record<string, PromptPreset[]> = {};
      updatedNodes.forEach((n) => {
        if (n.type === "output" && n.promptDirectory) {
          dirs[n.id] = n.promptDirectory;
        }
      });
      localStorage.setItem(
        STORAGE_KEYS.PROMPT_DIRECTORIES,
        JSON.stringify(dirs)
      );
    }
  };

  const handleApiKeyChange = (key: string) => {
    setProviderApiKey(selectedApi, key);
  };

  const handleAddCustomField = () => {
    setCustomFields((prev) => [
      ...prev,
      { id: Date.now().toString(), key: "", value: "" },
    ]);
    showToast("Added custom attribute field.");
  };

  const handleUpdateCustomField = (id: string, key: string, value: string) => {
    setCustomFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, key, value } : f))
    );
  };

  const handleDeleteCustomField = (id: string) => {
    setCustomFields((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSavePromptPreset = (nodeId: string, nameInput: string) => {
    const activeNodeObj = nodes.find((n) => n.id === nodeId);
    if (!activeNodeObj) return;

    const presetName =
      nameInput.trim() ||
      `Config Preset #${(activeNodeObj.promptDirectory?.length || 0) + 1}`;

    const newPreset: PromptPreset = {
      id: "preset-" + Math.random().toString(36).substring(2, 11),
      name: presetName,
      customPrompt: activeNodeObj.customPrompt,
      systemPrompt: activeNodeObj.systemPrompt,
      model: selectedModel,
      productName,
      category: productCategory,
      timestamp: new Date().toLocaleTimeString(),
    };

    setNodes((prev) => {
      const nextNodes = prev.map((n) => {
        if (n.id === nodeId) {
          const directory = n.promptDirectory || [];
          return { ...n, promptDirectory: [...directory, newPreset] };
        }
        return n;
      });
      saveDirectoriesToLocalStorage(nextNodes);
      return nextNodes;
    });
    setNewPresetPromptText("");
    showToast(`Saved variation: ${presetName}`);
  };

  const handleDeletePromptPreset = (nodeId: string, targetPresetId: string) => {
    setNodes((prev) => {
      const nextNodes = prev.map((n) => {
        if (n.id === nodeId) {
          const directory = n.promptDirectory || [];
          return {
            ...n,
            promptDirectory: directory.filter(
              (p) =>
                p.id !== targetPresetId && p.customPrompt !== targetPresetId
            ),
          };
        }
        return n;
      });
      saveDirectoriesToLocalStorage(nextNodes);
      return nextNodes;
    });
    showToast("Prompt variation removed.");
  };

  const handleSelectPromptFromDirectory = (
    nodeId: string,
    preset: PromptPreset
  ) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              customPrompt: preset.customPrompt,
              systemPrompt: preset.systemPrompt || n.systemPrompt,
            }
          : n
      )
    );

    if (preset.model) setSelectedModel(preset.model);
    if (preset.productName) setProductName(preset.productName);
    if (preset.category) setProductCategory(preset.category as CategoryType);

    showToast(`Restored variation: ${preset.name}`);
  };

  const syncCategoryPrompts = (cat: CategoryType) => {
    const preset = CATEGORY_PRESETS[cat];
    const effectiveSystem = getEffectiveSystemPrompt(cat);
    setNodes((prev) => {
      const nextNodes = prev.map((node) => {
        switch (node.id) {
          case "settings":
            return {
              ...node,
              systemPrompt: effectiveSystem,
              customPrompt: effectiveSystem,
            };
          case "input":
            return {
              ...node,
              systemPrompt: preset.inputSystemPrompt,
              customPrompt: preset.inputSystemPrompt,
            };
          case "out-transparent":
            return {
              ...node,
              systemPrompt: preset.transparentPrompt,
              customPrompt: preset.transparentPrompt,
              promptDirectory: [
                {
                  id: "default-transparent-" + cat,
                  name: "Default Transparent",
                  customPrompt: preset.transparentPrompt,
                  systemPrompt: effectiveSystem,
                  model: selectedModel,
                  productName,
                  category: cat,
                  timestamp: new Date().toLocaleTimeString(),
                },
              ],
            };
          case "out-white":
            return {
              ...node,
              systemPrompt: preset.whitePrompt,
              customPrompt: preset.whitePrompt,
              promptDirectory: [
                {
                  id: "default-white-" + cat,
                  name: "Default White BG",
                  customPrompt: preset.whitePrompt,
                  systemPrompt: effectiveSystem,
                  model: selectedModel,
                  productName,
                  category: cat,
                  timestamp: new Date().toLocaleTimeString(),
                },
              ],
            };
          case "out-overlay":
            return {
              ...node,
              systemPrompt: preset.overlayPrompt,
              customPrompt: preset.overlayPrompt,
              promptDirectory: [
                {
                  id: "default-overlay-" + cat,
                  name: "Default Overlay",
                  customPrompt: preset.overlayPrompt,
                  systemPrompt: effectiveSystem,
                  model: selectedModel,
                  productName,
                  category: cat,
                  timestamp: new Date().toLocaleTimeString(),
                },
              ],
            };
          case "out-environment":
            return {
              ...node,
              systemPrompt: preset.envPrompt,
              customPrompt: preset.envPrompt,
              promptDirectory: [
                {
                  id: "default-environment-" + cat,
                  name: "Default Env Scene",
                  customPrompt: preset.envPrompt,
                  systemPrompt: effectiveSystem,
                  model: selectedModel,
                  productName,
                  category: cat,
                  timestamp: new Date().toLocaleTimeString(),
                },
              ],
            };
          default:
            return node;
        }
      });
      saveDirectoriesToLocalStorage(nextNodes);
      return nextNodes;
    });
  };

  const clearOutputs = () => {
    setTransparentResult("");
    setWhiteResult("");
    setOverlayResult("");
    setEnvResult("");
    setNodes((prev) =>
      prev.map((n) =>
        n.type === "output"
          ? { ...n, status: "idle", progress: 0, errorMessage: undefined }
          : n
      )
    );
  };

  const handleSelectPreset = (preset: CatalogPreset) => {
    setProductCategory(preset.category);
    setProductName(preset.name);
    setProductDesc(preset.description);
    setRawImageSrc(preset.rawImage);
    setEnvImageSrc(preset.envImage);
    setCustomUploadedImage(null);
    syncCategoryPrompts(preset.category);
    clearOutputs();
    showToast(`Loaded preset: ${preset.name}`);
  };

  const handleCategorySelect = (cat: CategoryType) => {
    setProductCategory(cat);
    syncCategoryPrompts(cat);
    clearOutputs();

    const matchingPreset = CATALOG_PRESETS.find((p) => p.category === cat);
    if (matchingPreset) {
      setProductName(matchingPreset.name);
      setProductDesc(matchingPreset.description);
      setRawImageSrc(matchingPreset.rawImage);
      setEnvImageSrc(matchingPreset.envImage);
      setCustomUploadedImage(null);
    }

    showToast(`Switched category to ${cat}.`);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const imgUrl = event.target.result as string;
          setCustomUploadedImage(imgUrl);
          setRawImageSrc(imgUrl);
          setProductName(file.name.replace(/\.[^/.]+$/, ""));
          clearOutputs();
          showToast("Custom product image loaded.");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCopyPrompt = (text: string, nodeId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedNodeId(nodeId);
    showToast("Prompt copied to clipboard.");
    setTimeout(() => setCopiedNodeId(null), 2000);
  };

  const simulateGenerateNode = async (nodeId: string): Promise<void> => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return;

    if (runMode === "simulation") {
      setNodes((prev) =>
        prev.map((n) =>
          n.id === nodeId
            ? {
                ...n,
                status: "generating",
                progress: 10,
                errorMessage: undefined,
              }
            : n
        )
      );

      return new Promise<void>((resolve) => {
        const interval = setInterval(() => {
          setNodes((prev) =>
            prev.map((n) => {
              if (n.id === nodeId) {
                const nextProgress =
                  n.progress + Math.floor(Math.random() * 18) + 4;
                return {
                  ...n,
                  progress: nextProgress >= 95 ? 95 : nextProgress,
                };
              }
              return n;
            })
          );
        }, 200);

        setTimeout(() => {
          clearInterval(interval);
          const isCustom = !!customUploadedImage;
          const baseImg = rawImageSrc;

          if (nodeId === "out-transparent") {
            setTransparentResult(baseImg);
          } else if (nodeId === "out-white") {
            setWhiteResult(baseImg);
          } else if (nodeId === "out-overlay") {
            setOverlayResult(baseImg);
          } else if (nodeId === "out-environment") {
            setEnvResult(isCustom ? baseImg : envImageSrc);
          }

          setNodes((prev) =>
            prev.map((n) =>
              n.id === nodeId ? { ...n, status: "completed", progress: 100 } : n
            )
          );
          showToast(`Finished rendering ${node.title}`);
          resolve();
        }, 2000);
      });
    } else {
      const providerConfig = getProviderConfig(selectedApi);
      let validationError: string | null = null;

      if (
        providerConfig.requiresAccountId &&
        !preferences.cloudflareAccountId.trim()
      ) {
        validationError =
          "Cloudflare Account ID is required for Cloudflare Workers AI.";
      } else if (providerConfig.requiresApiKey && !activeApiKey.trim()) {
        validationError = `${providerConfig.label} API key / token is required for Live API mode.`;
      } else if (providerConfig.requiresEndpoint) {
        const endpoint = preferences.customEndpoint.trim();
        if (!endpoint || !/^https?:\/\/.+/.test(endpoint)) {
          validationError =
            "A valid http:// or https:// custom endpoint URL is required.";
        }
      }

      if (validationError) {
        showToast(validationError, "error");
        setApiResponses((prev) => ({
          ...prev,
          [nodeId]: `[Configuration Error — ${providerConfig.shortLabel}]\n${validationError}`,
        }));
        setNodes((prev) =>
          prev.map((n) =>
            n.id === nodeId
              ? {
                  ...n,
                  status: "error",
                  progress: 0,
                  errorMessage: validationError,
                }
              : n
          )
        );
        return;
      }

      setNodes((prev) =>
        prev.map((n) =>
          n.id === nodeId
            ? {
                ...n,
                status: "generating",
                progress: 15,
                errorMessage: undefined,
              }
            : n
        )
      );
      showToast(`Calling ${providerConfig.shortLabel} for ${node.title}...`);

      const startedAt = performance.now();
      try {
        let imgData: { mimeType: string; data: string } | null = null;
        if (rawImageSrc) {
          imgData = await getBase64FromImageUrl(rawImageSrc);
          if (!imgData && selectedApi === "cloudflare" && selectedModel.includes("img2img")) {
            throw new Error(
              `Failed to load local source image (${rawImageSrc}). Verify the file exists in /public or upload a custom photo.`
            );
          }
        }

        setNodes((prev) =>
          prev.map((n) => (n.id === nodeId ? { ...n, progress: 45 } : n))
        );

        const settingsNode = nodes.find((n) => n.id === "settings");
        const systemPrompt =
          settingsNode?.customPrompt || settingsNode?.systemPrompt || "";
        const finalPrompt = `[System instructions]\n${systemPrompt}\n\n[Task-specific instruction]\n${
          node.customPrompt
        }\n\n[Product Information]\nName: ${productName}\nDescription: ${productDesc}\nAttributes:\n${customFields
          .map((f) => `- ${f.key}: ${f.value}`)
          .join("\n")}`;

        let textResponse = "";
        let generatedImageUrl = "";

        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: selectedApi,
            model: selectedModel,
            apiKey: activeApiKey,
            accountId: preferences.cloudflareAccountId,
            imgStrength: preferences.cloudflareImgStrength,
            referenceImageUrl: preferences.pollinationsReferenceUrl,
            prompt: finalPrompt,
            imgData,
            customEndpoint: preferences.customEndpoint,
            customFormat: preferences.customFormat,
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          const serverMsg =
            errData?.error?.message || `HTTP error (status ${response.status})`;
          throw new Error(serverMsg);
        }

        const resData = await response.json();
        const activeModelName =
          selectedModel || getDefaultModelForProvider(selectedApi);
        const isGeminiImagen =
          selectedApi === "gemini" &&
          (activeModelName.includes("-image") ||
            activeModelName.includes("imagen"));

        if (
          typeof resData.imageDataUrl === "string" &&
          resData.imageDataUrl
        ) {
          generatedImageUrl = resData.imageDataUrl;
          textResponse =
            typeof resData.text === "string" && resData.text
              ? resData.text
              : `[${providerConfig.label} Image Generation Successful]\n\nModel: ${activeModelName}\nPrompt:\n${finalPrompt}`;
        } else if (typeof resData.text === "string" && resData.text) {
          textResponse = resData.text;
        } else if (isGeminiImagen) {
          let base64Image = "";
          let mime = "image/png";

          if (activeModelName.includes("-image")) {
            const inlinePart = resData.candidates?.[0]?.content?.parts?.find(
              (p: { inlineData?: { data?: string; mimeType?: string } }) =>
                p.inlineData
            );
            base64Image = inlinePart?.inlineData?.data || "";
            mime = inlinePart?.inlineData?.mimeType || "image/png";
          } else {
            base64Image = resData.data?.[0]?.b64_json || "";
          }

          if (!base64Image) {
            throw new Error("No image data returned from Gemini API.");
          }
          generatedImageUrl = `data:${mime};base64,${base64Image}`;
          textResponse = `[Gemini Image Generation Successful]\n\nModel: ${activeModelName}\nPrompt:\n${finalPrompt}`;
        } else if (selectedApi === "gemini") {
          textResponse =
            resData.candidates?.[0]?.content?.parts?.[0]?.text ||
            "No response received.";
        } else {
          textResponse =
            resData.choices?.[0]?.message?.content || "No response received.";
        }

        setNodes((prev) =>
          prev.map((n) => (n.id === nodeId ? { ...n, progress: 85 } : n))
        );

        setApiResponses((prev) => ({ ...prev, [nodeId]: textResponse }));

        const isCustom = !!customUploadedImage;
        const baseImg = rawImageSrc;
        const finalImg = generatedImageUrl || baseImg;

        if (nodeId === "out-transparent") {
          setTransparentResult(finalImg);
        } else if (nodeId === "out-white") {
          setWhiteResult(finalImg);
        } else if (nodeId === "out-overlay") {
          setOverlayResult(finalImg);
        } else if (nodeId === "out-environment") {
          setEnvResult(generatedImageUrl || (isCustom ? baseImg : envImageSrc));
        }

        setNodes((prev) =>
          prev.map((n) =>
            n.id === nodeId ? { ...n, status: "completed", progress: 100 } : n
          )
        );
        const durationMs = Math.round(performance.now() - startedAt);
        recordRequest({
          provider: selectedApi,
          model: activeModelName,
          nodeId,
          nodeTitle: node.title,
          productName,
          runMode: "api",
          status: "success",
          durationMs,
          modeDetail:
            selectedApi === "cloudflare" && activeModelName.includes("flux-2") && imgData
              ? "flux-2 img2img"
              : selectedApi === "cloudflare"
              ? "text-to-image"
              : undefined,
        });
        if (selectedApi === "cloudflare") {
          void refreshCloudflareQuota(
            preferences.cloudflareAccountId,
            activeApiKey
          );
        }
        showToast(`Received response for ${node.title}.`);
      } catch (err: unknown) {
        const durationMs = Math.round(performance.now() - startedAt);
        const message =
          err instanceof Error ? err.message : "Failed to call AI provider API.";
        console.error("[Workbench Generate Error]", {
          nodeId,
          provider: selectedApi,
          model: selectedModel,
          message,
          err,
        });
        recordRequest({
          provider: selectedApi,
          model: selectedModel || getDefaultModelForProvider(selectedApi),
          nodeId,
          nodeTitle: node.title,
          productName,
          runMode: "api",
          status: "error",
          durationMs,
          errorMessage: message,
        });
        setApiResponses((prev) => ({
          ...prev,
          [nodeId]: `[API Error — ${providerConfig.shortLabel} / ${selectedModel}]\n${message}`,
        }));
        showToast(`API Error: ${message}`, "error");
        setNodes((prev) =>
          prev.map((n) =>
            n.id === nodeId
              ? { ...n, status: "error", progress: 0, errorMessage: message }
              : n
          )
        );
      }
    }
  };

  const handleGenerateAll = async () => {
    showToast("Starting catalog generation pipeline...");
    setNodes((prev) =>
      prev.map((n) => (n.id === "input" ? { ...n, status: "generating" } : n))
    );

    setTimeout(async () => {
      setNodes((prev) =>
        prev.map((n) => (n.id === "input" ? { ...n, status: "completed" } : n))
      );

      if (runMode === "simulation") {
        simulateGenerateNode("out-transparent");
        setTimeout(() => simulateGenerateNode("out-white"), 500);
        setTimeout(() => simulateGenerateNode("out-overlay"), 1000);
        setTimeout(() => simulateGenerateNode("out-environment"), 1500);
      } else {
        try {
          await simulateGenerateNode("out-transparent");
          await simulateGenerateNode("out-white");
          await simulateGenerateNode("out-overlay");
          await simulateGenerateNode("out-environment");
        } catch (e) {
          console.error("Error in sequential live generation pipeline:", e);
        }
      }
    }, 600);
  };

  const handleDownload1to1 = (
    type: "transparent" | "white" | "overlay" | "environment"
  ) => {
    exportCatalogAsset1to1({
      type,
      runMode,
      resolution: preferences.exportResolution,
      exportLiveImageDirectly: preferences.exportLiveImageDirectly,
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
      onStart: (msg) => showToast(msg, "info"),
      onComplete: (msg) => showToast(msg, "info"),
      onError: (msg) => showToast(msg, "error"),
    });
  };

  const handleDownloadAll1to1 = () => {
    const activeTypes: Array<
      "transparent" | "white" | "overlay" | "environment"
    > = [];
    if (transparentResult) activeTypes.push("transparent");
    if (whiteResult) activeTypes.push("white");
    if (overlayResult) activeTypes.push("overlay");
    if (envResult) activeTypes.push("environment");

    if (activeTypes.length === 0) {
      showToast("No assets generated yet.");
      return;
    }

    activeTypes.forEach((type, idx) => {
      setTimeout(() => {
        handleDownload1to1(type);
      }, idx * 400);
    });
  };

  const isGeneratingAny = nodes.some((n) => n.status === "generating");
  const hasAnyOutput = !!(
    transparentResult ||
    whiteResult ||
    overlayResult ||
    envResult
  );

  const modalNode = detailsModalNodeId
    ? nodes.find((n) => n.id === detailsModalNodeId) || null
    : null;

  const modalImageSrc = modalNode
    ? modalNode.outputType === "transparent"
      ? transparentResult
      : modalNode.outputType === "white"
      ? whiteResult
      : modalNode.outputType === "overlay"
      ? overlayResult
      : modalNode.outputType === "environment"
      ? envResult
      : ""
    : "";

  return (
    <TooltipProvider>
      <div className="flex h-dvh w-full flex-col overflow-x-clip bg-paper font-sans text-ink antialiased">
        <CanvasHeader
          productCategory={productCategory}
          productName={productName}
          activeTab={activeTab}
          isSidebarOpen={isSidebarOpen}
          isGeneratingAny={isGeneratingAny}
          hasAnyOutput={hasAnyOutput}
          todayRequestCount={todayRequests}
          onCategoryChange={handleCategorySelect}
          onSelectPreset={handleSelectPreset}
          onTabChange={setActiveTab}
          onGenerateAll={handleGenerateAll}
          onDownloadAll={handleDownloadAll1to1}
          onToggleSidebar={() => setIsSidebarOpen((v) => !v)}
          onOpenUsageHistory={() => setIsHistoryOpen(true)}
        />

        {/* Accessible Status / Error Toast */}
        {toastState && (
          <div
            role={toastState.variant === "error" ? "alert" : "status"}
            aria-live={toastState.variant === "error" ? "assertive" : "polite"}
            className={`fixed right-4 bottom-4 z-50 flex max-w-md items-start gap-2.5 rounded-[var(--radius-card)] border px-4 py-3 text-xs font-medium text-ink shadow-md ${
              toastState.variant === "error"
                ? "border-error/60 bg-error-soft"
                : "border-rule-2 bg-paper-2"
            }`}
          >
            {toastState.variant === "error" ? (
              <AlertCircle
                className="mt-0.5 size-4 shrink-0 text-error"
                aria-hidden="true"
              />
            ) : (
              <span
                className="mt-1 size-2 shrink-0 rounded-full bg-instrument"
                aria-hidden="true"
              />
            )}
            <span className="leading-relaxed break-words">
              {toastState.message}
            </span>
            <button
              type="button"
              onClick={() => setToastState(null)}
              aria-label="Dismiss notification"
              className="ml-1 shrink-0 rounded p-0.5 text-ink-muted hover:text-ink cursor-pointer"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Workspace */}
        <div className="relative flex w-full flex-1 overflow-hidden">
          {activeTab === "canvas" ? (
            isMobileOrTablet ? (
              <MobilePipelineView
                nodes={nodes}
                selectedApi={selectedApi}
                selectedModel={selectedModel}
                runMode={runMode}
                apiKey={activeApiKey}
                cloudflareAccountId={preferences.cloudflareAccountId}
                cloudflareImgStrength={preferences.cloudflareImgStrength}
                pollinationsReferenceUrl={preferences.pollinationsReferenceUrl}
                customEndpoint={preferences.customEndpoint}
                customFormat={preferences.customFormat}
                productName={productName}
                productCategory={productCategory}
                productDesc={productDesc}
                customFields={customFields}
                rawImageSrc={rawImageSrc}
                transparentResult={transparentResult}
                whiteResult={whiteResult}
                overlayResult={overlayResult}
                envResult={envResult}
                apiResponses={apiResponses}
                copiedNodeId={copiedNodeId}
                newPresetPromptText={newPresetPromptText}
                onSelectedApiChange={handleSelectedApiChange}
                onRunModeChange={setRunMode}
                onSelectedModelChange={setSelectedModel}
                onApiKeyChange={handleApiKeyChange}
                onCloudflareAccountIdChange={(val: string) =>
                  updatePreferences({ cloudflareAccountId: val })
                }
                onCloudflareImgStrengthChange={(val: number) =>
                  updatePreferences({ cloudflareImgStrength: val })
                }
                onPollinationsReferenceUrlChange={(val: string) =>
                  updatePreferences({ pollinationsReferenceUrl: val })
                }
                onCustomEndpointChange={(val: string) =>
                  updatePreferences({ customEndpoint: val })
                }
                onCustomFormatChange={(val: CustomPayloadFormat) =>
                  updatePreferences({ customFormat: val })
                }
                onSystemPromptChange={(id, val) => {
                  setNodes((prev) =>
                    prev.map((n) =>
                      n.id === id ? { ...n, systemPrompt: val } : n
                    )
                  );
                }}
                onCustomPromptChange={(id, val) => {
                  setNodes((prev) =>
                    prev.map((n) =>
                      n.id === id ? { ...n, customPrompt: val } : n
                    )
                  );
                }}
                onProductNameChange={setProductName}
                onProductCategoryChange={(val) =>
                  setProductCategory(val as CategoryType)
                }
                onProductDescChange={setProductDesc}
                onAddCustomField={handleAddCustomField}
                onUpdateCustomField={handleUpdateCustomField}
                onDeleteCustomField={handleDeleteCustomField}
                onImageUpload={handleImageUpload}
                onCopyPrompt={handleCopyPrompt}
                onNewPresetPromptTextChange={setNewPresetPromptText}
                onSavePromptPreset={handleSavePromptPreset}
                onSelectPromptFromDirectory={handleSelectPromptFromDirectory}
                onGenerateNode={simulateGenerateNode}
                onDownload1to1={handleDownload1to1}
                onOpenDetails={setDetailsModalNodeId}
              />
            ) : (
              <div className="relative flex h-full w-full flex-1 overflow-hidden">
                <div
                  ref={canvasRef}
                  tabIndex={0}
                  aria-label="Node graph workspace. Use plus and minus keys to zoom, 0 to fit view, or arrow keys to pan."
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerCancel={handleCanvasPointerUp}
                  onWheel={handleWheel}
                  onKeyDown={(e) => handleCanvasKeyDown(e, nodes)}
                  className={`relative h-full flex-1 overflow-hidden select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring ${
                    isPanning ? "cursor-grabbing" : "cursor-grab"
                  }`}
                >
                  <ConnectionLines nodes={nodes} pan={pan} zoom={zoom} />

                  {gridVisible && (
                    <div
                      aria-hidden="true"
                      className="grid-bg pointer-events-none absolute inset-0"
                      style={{
                        backgroundSize: `${preferences.gridSpacing * zoom}px ${
                          preferences.gridSpacing * zoom
                        }px`,
                        backgroundImage:
                          "radial-gradient(circle, var(--color-rule) 1.25px, transparent 1.25px)",
                        backgroundPosition: `${pan.x}px ${pan.y}px`,
                      }}
                    />
                  )}

                  <CanvasToolbar
                    zoom={zoom}
                    gridVisible={gridVisible}
                    onZoomIn={zoomIn}
                    onZoomOut={zoomOut}
                    onFitView={() => fitToView(nodes)}
                    onToggleGrid={() => setGridVisible((v) => !v)}
                  />

                  <CanvasNodes
                    nodes={nodes}
                    zoom={zoom}
                    pan={pan}
                    activeNode={activeNode}
                    selectedApi={selectedApi}
                    apiKey={activeApiKey}
                    selectedModel={selectedModel}
                    runMode={runMode}
                    cloudflareAccountId={preferences.cloudflareAccountId}
                    cloudflareImgStrength={preferences.cloudflareImgStrength}
                    pollinationsReferenceUrl={
                      preferences.pollinationsReferenceUrl
                    }
                    customEndpoint={preferences.customEndpoint}
                    customFormat={preferences.customFormat}
                    apiResponses={apiResponses}
                    onRunModeChange={setRunMode}
                    onSelectedModelChange={setSelectedModel}
                    productName={productName}
                    productCategory={productCategory}
                    productDesc={productDesc}
                    customFields={customFields}
                    rawImageSrc={rawImageSrc}
                    transparentResult={transparentResult}
                    whiteResult={whiteResult}
                    overlayResult={overlayResult}
                    envResult={envResult}
                    copiedNodeId={copiedNodeId}
                    onActiveNodeChange={setActiveNode}
                    onNodeDragStart={handleNodePointerDown}
                    onSelectedApiChange={handleSelectedApiChange}
                    onApiKeyChange={handleApiKeyChange}
                    onCloudflareAccountIdChange={(val: string) =>
                      updatePreferences({ cloudflareAccountId: val })
                    }
                    onCloudflareImgStrengthChange={(val: number) =>
                      updatePreferences({ cloudflareImgStrength: val })
                    }
                    onPollinationsReferenceUrlChange={(val: string) =>
                      updatePreferences({ pollinationsReferenceUrl: val })
                    }
                    onCustomEndpointChange={(val: string) =>
                      updatePreferences({ customEndpoint: val })
                    }
                    onCustomFormatChange={(val: CustomPayloadFormat) =>
                      updatePreferences({ customFormat: val })
                    }
                    onSystemPromptChange={(id, val) => {
                      setNodes((prev) =>
                        prev.map((n) =>
                          n.id === id ? { ...n, systemPrompt: val } : n
                        )
                      );
                    }}
                    onProductNameChange={setProductName}
                    onProductCategoryChange={(val) =>
                      setProductCategory(val as CategoryType)
                    }
                    onProductDescChange={setProductDesc}
                    onAddCustomField={handleAddCustomField}
                    onUpdateCustomField={handleUpdateCustomField}
                    onDeleteCustomField={handleDeleteCustomField}
                    onImageUpload={handleImageUpload}
                    onCustomPromptChange={(id, val) => {
                      setNodes((prev) =>
                        prev.map((n) =>
                          n.id === id ? { ...n, customPrompt: val } : n
                        )
                      );
                    }}
                    onCopyPrompt={handleCopyPrompt}
                    onOpenPromptLibrary={handleOpenPromptLibrary}
                    onGenerateNode={simulateGenerateNode}
                    onDownload={(_url, suffix) => {
                      if (suffix === "transparent")
                        handleDownload1to1("transparent");
                      if (suffix === "white_bg") handleDownload1to1("white");
                      if (suffix === "overlay") handleDownload1to1("overlay");
                      if (suffix === "environment")
                        handleDownload1to1("environment");
                    }}
                    onOpenDetails={setDetailsModalNodeId}
                  />
                </div>

                {!isSidebarOpen && (
                  <button
                    type="button"
                    onClick={() => setIsSidebarOpen(true)}
                    aria-label="Show inspector sidebar"
                    className="absolute top-4 right-4 z-20 flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-pill)] border border-rule-2 bg-paper-2 px-3 text-xs font-medium text-ink transition-colors hover:border-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <Settings
                      className="size-3.5 text-ink-muted"
                      aria-hidden="true"
                    />
                    <span>Show inspector</span>
                  </button>
                )}

                {isSidebarOpen && (
                  <InspectorSidebar
                    nodes={nodes}
                    activeNode={activeNode}
                    selectedApi={selectedApi}
                    selectedModel={selectedModel}
                    runMode={runMode}
                    apiKey={activeApiKey}
                    cloudflareAccountId={preferences.cloudflareAccountId}
                    cloudflareImgStrength={preferences.cloudflareImgStrength}
                    pollinationsReferenceUrl={
                      preferences.pollinationsReferenceUrl
                    }
                    customEndpoint={preferences.customEndpoint}
                    customFormat={preferences.customFormat}
                    productName={productName}
                    productCategory={productCategory}
                    productDesc={productDesc}
                    customFields={customFields}
                    rawImageSrc={rawImageSrc}
                    transparentResult={transparentResult}
                    whiteResult={whiteResult}
                    overlayResult={overlayResult}
                    envResult={envResult}
                    apiResponses={apiResponses}
                    newPresetPromptText={newPresetPromptText}
                    onClose={() => setIsSidebarOpen(false)}
                    onSelectNode={setActiveNode}
                    onSelectedApiChange={handleSelectedApiChange}
                    onRunModeChange={setRunMode}
                    onSelectedModelChange={setSelectedModel}
                    onApiKeyChange={handleApiKeyChange}
                    onCloudflareAccountIdChange={(val: string) =>
                      updatePreferences({ cloudflareAccountId: val })
                    }
                    onCloudflareImgStrengthChange={(val: number) =>
                      updatePreferences({ cloudflareImgStrength: val })
                    }
                    onPollinationsReferenceUrlChange={(val: string) =>
                      updatePreferences({ pollinationsReferenceUrl: val })
                    }
                    onCustomEndpointChange={(val: string) =>
                      updatePreferences({ customEndpoint: val })
                    }
                    onCustomFormatChange={(val: CustomPayloadFormat) =>
                      updatePreferences({ customFormat: val })
                    }
                    onSystemPromptChange={(id, val) => {
                      setNodes((prev) =>
                        prev.map((n) =>
                          n.id === id ? { ...n, systemPrompt: val } : n
                        )
                      );
                    }}
                    onCustomPromptChange={(id, val) => {
                      setNodes((prev) =>
                        prev.map((n) =>
                          n.id === id ? { ...n, customPrompt: val } : n
                        )
                      );
                    }}
                    onProductNameChange={setProductName}
                    onProductDescChange={setProductDesc}
                    onAddCustomField={handleAddCustomField}
                    onUpdateCustomField={handleUpdateCustomField}
                    onDeleteCustomField={handleDeleteCustomField}
                    onNewPresetPromptTextChange={setNewPresetPromptText}
                    onSavePromptPreset={handleSavePromptPreset}
                    onDeletePromptPreset={handleDeletePromptPreset}
                    onSelectPromptFromDirectory={
                      handleSelectPromptFromDirectory
                    }
                    onOpenPromptLibrary={handleOpenPromptLibrary}
                    onGenerateNode={simulateGenerateNode}
                    onDownload1to1={handleDownload1to1}
                  />
                )}
              </div>
            )
          ) : (
            <CatalogGridView
              productName={productName}
              productCategory={productCategory}
              runMode={runMode}
              transparentResult={transparentResult}
              whiteResult={whiteResult}
              overlayResult={overlayResult}
              envResult={envResult}
              onDownloadAll={handleDownloadAll1to1}
              onDownload1to1={handleDownload1to1}
              onOpenDetails={setDetailsModalNodeId}
            />
          )}
        </div>

        <NodeDetailsDialog
          node={modalNode}
          productName={productName}
          runMode={runMode}
          imageSrc={modalImageSrc}
          apiResponseText={modalNode ? apiResponses[modalNode.id] : undefined}
          copiedNodeId={copiedNodeId}
          onClose={() => setDetailsModalNodeId(null)}
          onCopyPrompt={handleCopyPrompt}
          onGenerateNode={simulateGenerateNode}
          onDownload1to1={handleDownload1to1}
        />

        <UsageHistorySheet
          open={isHistoryOpen}
          onOpenChange={setIsHistoryOpen}
          cloudflareAccountId={preferences.cloudflareAccountId}
          cloudflareApiKey={getProviderApiKey("cloudflare")}
        />

        <PromptLibraryDialog
          open={promptLibraryModal.open}
          onOpenChange={(open) =>
            setPromptLibraryModal((prev) => ({ ...prev, open }))
          }
          activeNodeId={promptLibraryModal.nodeId}
          activePromptText={promptLibraryModal.promptText}
          defaultFolder={productCategory as PromptFolder}
          onApplyPrompt={handleApplyLibraryPrompt}
          onNotify={showToast}
        />
      </div>
    </TooltipProvider>
  );
}
