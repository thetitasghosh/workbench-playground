export interface NodePosition {
  x: number;
  y: number;
}

export interface CustomField {
  id: string;
  key: string;
  value: string;
}

export type CategoryType = "plants" | "electronics" | "clothes" | "watches";

export interface CategoryPromptPreset {
  systemPrompt: string;
  inputSystemPrompt: string;
  transparentPrompt: string;
  whitePrompt: string;
  overlayPrompt: string;
  envPrompt: string;
}

export interface PromptPreset {
  id: string;
  name: string;
  customPrompt: string;
  systemPrompt: string;
  model: string;
  productName: string;
  category: string;
  timestamp: string;
}

export interface Node {
  id: string;
  type: "settings" | "input" | "output";
  title: string;
  position: NodePosition;
  width: number;
  height: number;
  outputType?: "transparent" | "white" | "overlay" | "environment";
  status: "idle" | "generating" | "completed" | "error";
  progress: number;
  errorMessage?: string;
  systemPrompt: string;
  customPrompt: string;
  promptDirectory?: PromptPreset[];
}

export interface CanvasViewport {
  zoom: number;
  pan: { x: number; y: number };
}

export interface CatalogPreset {
  id: string;
  name: string;
  category: CategoryType;
  categoryLabel: string;
  description: string;
  rawImage: string;
  envImage: string;
}

export const CATEGORY_PRESETS: Record<CategoryType, CategoryPromptPreset> = {
  plants: {
    systemPrompt: `[ROLE & PIPELINE ORCHESTRATION]
System Directive: You are a specialized Botanical Computer Vision & Generative AI Pipeline Engine. Execute precise plant segmentation, leaf margin isolation, chlorophyll color grading, and organic surface mapping.
[TECHNICAL PARAMETERS]
- Subject Focus: Living botanical species, ceramic/terracotta vessels, natural soil texture.
- Lighting Standard: 5600K Daylight natural diffusion, high-CRI color fidelity.
- Masking Integrity: Ultra-sharp sub-pixel edge definition around delicate leaves, stems, and thorns.`,

    inputSystemPrompt: `[INPUT ANALYZER CONTEXT]
Analyze raw botanical upload: Extract plant taxonomy, leaf venation patterns, pot material, moisture surface sheen, and spatial outline contours. Compute depth map and lighting directional vectors for downstream 4-asset rendering.`,

    transparentPrompt: `[TASK: BACKGROUND CUTOUT / ALPHACHANNEL MASK]
Isolate the plant subject and vessel completely from all background noise. Render a flawless, sub-pixel accurate PNG cutout on transparent alpha channel. Maintain crisp leaf margins, delicate leaf tips, fine stems, and pot outline. Zero color bleeding, crisp edge anti-aliasing, no ambient glare artifacts. Aspect ratio 1:1, 4K resolution.`,

    whitePrompt: `[TASK: HIGH-KEY BOTANICAL STUDIO SHOT]
Commercial e-commerce product photograph of the plant centered perfectly on a solid, pure studio white background (#FFFFFF). Soft, natural daylight illumination from 45-degree angle. Subtle, realistic contact shadow rendered beneath the ceramic pot base. Color calibrated to natural chlorophyll greens and rich vessel tones. Ultra-sharp 8k studio focus, clean catalog presentation.`,

    overlayPrompt: `[TASK: BOTANICAL SPECIFICATION & CARE OVERLAY SHEET]
Professional botanical catalog layout. Superimpose clean minimalist typography cards onto the plant background. Display scientific taxonomy name, common plant title, care indicator badges (Sunlight requirements: Indirect Bright Light, Watering Schedule: Bi-weekly, Air Purification Rating: High). Clean, high-contrast monochrome design sheet, subtle grid alignment marks, 1:1 aspect ratio.`,

    envPrompt: `[TASK: LIFESTYLE SCENE ENVIRONMENT PLACEMENT]
Photorealistic interior lifestyle shot. Place the plant in a ceramic pot onto an organic light oak wood table inside a sun-drenched Scandinavian minimalist room. Soft morning sunlight streaming through sheer linen curtains, casting warm natural shadows. Organic depth of field with a gently blurred, elegant modern living room background. Photorealistic ambient lighting and matching reflections, 1:1 frame.`
  },

  electronics: {
    systemPrompt: `[ROLE & PIPELINE ORCHESTRATION]
System Directive: You are an industrial product design and high-tech rendering pipeline. Execute hard-surface 3D mesh analysis, glass/metal specular reflection preservation, LED luminescence extraction, and metallic anodization color grading.
[TECHNICAL PARAMETERS]
- Subject Focus: Anodized aluminum, matte polycarbonate, gorilla glass, OLED displays.
- Lighting Standard: Studio three-point rim lighting, 6500K cool balanced white.
- Specular Controls: Preserve edge bevel highlights, optical reflections, and screen contrast.`,

    inputSystemPrompt: `[INPUT ANALYZER CONTEXT]
Analyze electronic product input: Map bezel curvature, screen aspect ratio, button placement, port locations, metallic grain finish, and specular highlights. Generate 3D surface vectors for high-precision synthetic catalog reconstruction.`,

    transparentPrompt: `[TASK: HARD-SURFACE BACKGROUND CUTOUT]
Perform razor-sharp background removal for the electronic device. Output a 1:1 high-resolution transparent PNG cutout. Retain exact metallic edge chamfers, glass transparency layers, and clean bevel highlights. No background fringing, zero haloing, perfectly smooth anti-aliased contours.`,

    whitePrompt: `[TASK: COMMERCIAL STUDIO WHITE BG PRODUCT SHOT]
Flagship commercial e-commerce product shot of the electronic device centered on a seamless, pure white background (#FFFFFF). High-key studio lighting with dual softboxes. Realistic soft contact shadow and subtle diffuse reflection beneath the device base. Sharp focus from foreground to background, crystal-clear screen display details, 1:1 square canvas.`,

    overlayPrompt: `[TASK: HIGH-TECH GRAPHIC HUD SPEC SHEET OVERLAY]
Futuristic UI technical product breakdown card. Overlay sleek vector HUD graphics, call-out lines pointing to key hardware components, and technical spec badges (AMOLED Touch Display, IP68 Water Resistance, Ultra-Fast Processor, Lithium-Ion Battery). Monochromatic high-contrast dark UI palette, crisp typography, clean product layout.`,

    envPrompt: `[TASK: CONTEXTUAL WORKSPACE ENVIRONMENT SCENE]
Cinematic lifestyle advertisement photograph. Position the electronic product floating seamlessly above a polished dark slate workspace desk. Warm ambient desk lamp illumination, subtle neon accent light reflections on metal surfaces, shallow depth of field with a blurred dark high-tech office interior background. 1:1 square format.`
  },

  clothes: {
    systemPrompt: `[ROLE & PIPELINE ORCHESTRATION]
System Directive: You are a high-fashion apparel and textile generative pipeline engine. Execute drape segmentation, fabric weave detail preservation, seam mapping, and fashion studio lighting calibration.
[TECHNICAL PARAMETERS]
- Subject Focus: Denim, silk, cotton knitwear, leather, stitching, button/zipper details.
- Lighting Standard: Softbox diffused fashion lighting, true-to-life textile color accuracy.
- Surface Detail: Micro-texture retention, seam clarity, natural fabric folds without synthetic smoothing.`,

    inputSystemPrompt: `[INPUT ANALYZER CONTEXT]
Analyze garment upload: Extract textile weave, drape weight, fold lines, collar/cuff geometry, and fabric texture. Generate structural pattern contours for fashion catalog output rendering.`,

    transparentPrompt: `[TASK: GARMENT BACKGROUND REMOVAL & CUTOUT]
Isolate the apparel item cleanly from all background surfaces. Output a high-resolution 1:1 PNG cutout on a 100% transparent alpha background. Preserve natural fabric edges, soft fringe details, stitch outlines, and natural drape silhouette. No color bleed, zero edge erosion.`,

    whitePrompt: `[TASK: HIGH-FASHION CATALOG WHITE BACKGROUND SHOT]
Editorial e-commerce fashion product photograph. Display the garment centered on a pure, seamless studio white background (#FFFFFF). Soft diffused top and side lighting to highlight fabric texture, weave detail, and natural drape folds. Subtle floor contact shadow beneath the garment base, crisp 8k detail.`,

    overlayPrompt: `[TASK: DESIGNER LOOKBOOK SPEC SHEET & OVERLAY]
Sleek fashion lookbook graphic layout. Superimpose minimal editorial typography elements onto the image card. Display garment collection name, fabric composition tag (100% Organic Cotton / Denim Wash), care instruction symbols, and size guide breakdown. Clean monochromatic graphic style, 1:1 canvas.`,

    envPrompt: `[TASK: EDITORIAL LIFESTYLE STREET ENVIRONMENT SHOT]
High-fashion magazine editorial photograph. Feature the apparel item worn by a stylish model walking through a sunlit, historic European cobblestone street in Milan. Golden hour natural sunlight, warm cinematic color grading, elegant shallow depth of field bokeh in the background. 1:1 square format.`
  },

  watches: {
    systemPrompt: `[ROLE & PIPELINE ORCHESTRATION]
System Directive: You are a luxury horology and macro product photography rendering pipeline. Execute sapphire crystal anti-reflective mapping, guilloché dial detail extraction, polished stainless steel rim highlights, and leather/bracelet texture calibration.
[TECHNICAL PARAMETERS]
- Subject Focus: Mechanical chronographs, tourbillons, polished steel, gold, alligator leather.
- Lighting Standard: Polarized macro studio illumination, specular glare suppression.
- Detail Accuracy: Sub-millimeter dial markers, second hands, bezel numerals, and crown textures.`,

    inputSystemPrompt: `[INPUT ANALYZER CONTEXT]
Analyze luxury watch upload: Map dial circumference, hand positions, chronograph sub-dials, case lugs, crown texture, and strap material. Compute macro reflection maps for luxury horology catalog generation.`,

    transparentPrompt: `[TASK: HOROLOGY MACRO BACKGROUND CUTOUT]
Perform ultra-precise background removal for the luxury watch. Output a 1:1 transparent PNG cutout with crisp alpha channel masking. Retain sharp lug edges, crystal rim reflections, and leather/metal strap contours with sub-pixel accuracy. Zero color fringing or loss of fine detail.`,

    whitePrompt: `[TASK: LUXURY HOROLOGY ACRYLIC WHITE BG STUDIO SHOT]
High-end watch catalog photograph. Render the luxury watch centered on a pure white acrylic studio surface (#FFFFFF). Crisp dual rim lighting highlighting polished bevels and brushed steel finishes. Mirror-like subtle contact reflection and soft gradient drop shadow on white base, 8k resolution, 1:1 square.`,

    overlayPrompt: `[TASK: HOROLOGY TECHNICAL SPECIFICATION BOARD OVERLAY]
Master watchmaker technical breakdown board. Superimpose elegant technical call-out cards detailing movement caliber specs, jewel count, power reserve hours, depth water resistance rating, and sapphire crystal type. Monochromatic luxury typography layout, 1:1 aspect ratio.`,

    envPrompt: `[TASK: LUXURY EXECUTIVE LIFESTYLE SCENE]
Atmospheric luxury product advertisement. Position the watch resting elegantly on a rich dark mahogany wood and leather executive desk next to a fountain pen. Warm ambient lounge illumination, soft golden lamp reflections on the watch case, shallow depth of field background, 1:1 square aspect ratio.`
  }
};

export const CATALOG_PRESETS: CatalogPreset[] = [
  {
    id: "smartwatch",
    name: "AeroFit Active Smartwatch",
    category: "electronics",
    categoryLabel: "Electronics",
    description: "Premium black smartwatch with sports silicone band, heart rate monitor, and vivid 1.8-inch AMOLED display.",
    rawImage: "/raw_smartwatch.jpg",
    envImage: "/env_smartwatch.jpg"
  },
  {
    id: "plant",
    name: "Snake Plant (Sansevieria)",
    category: "plants",
    categoryLabel: "Plants",
    description: "Air-purifying indoor snake plant in a decorative ceramic pot, featuring tall, dark green leaves with yellow margins.",
    rawImage: "/raw_plant.jpg",
    envImage: "/env_plant.jpg"
  },
  {
    id: "jacket",
    name: "Vintage Denim Jacket",
    category: "clothes",
    categoryLabel: "Clothes",
    description: "Classic styled blue denim jacket made with organic cotton, featuring washed textures, button closures, and four pockets.",
    rawImage: "/raw_clothes.jpg",
    envImage: "/env_clothes.jpg"
  },
  {
    id: "watch",
    name: "Vanguard Chronograph Watch",
    category: "watches",
    categoryLabel: "Watches",
    description: "Luxury automatic mechanical wristwatch with stainless steel casing, sapphire crystal face, and fine leather strap.",
    rawImage: "/raw_watch.jpg",
    envImage: "/env_watch.jpg"
  }
];
