import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "023",
  "slug": "web-webgl-threejs-scene-setup",
  "title": "Performant 3D Web Embeds and Shader Fallbacks",
  "description": "Integrates performant Three.js / WebGL 3D embeds into web applications with compressed glTF/KTX2 assets, instanced rendering, GPU resource disposal, visibility-based render throttling, and graceful fallbacks.",
  "category": "Frontend & Web Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "3D Scene & Asset Specs",
      "detail": "Model format (`.glb`/`.gltf`), polycount, texture sizes, lighting/HDRI needs, and camera controls."
    },
    {
      "field": "Integration Stack",
      "detail": "Vanilla Three.js, React Three Fiber (`@react-three/fiber`), or `<model-viewer>`, plus SSR framework."
    },
    {
      "field": "Performance Budget",
      "detail": "Target mobile FPS (30-60fps), max asset download size, and draw-call budget."
    },
    {
      "field": "Fallback & Accessibility Policy",
      "detail": "Static poster image, reduced-motion behavior, and keyboard camera controls."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Optimize 3D Assets and Lazy-Load Boundary",
      "actions": [
        "Compress `.glb` geometry with Meshopt or Draco and transcode textures to KTX2/WebP sized <= 1024-2048px.",
        "Dynamically import the 3D canvas component (`ssr: false` in Next.js) behind an `IntersectionObserver` or user interaction trigger, showing a sized poster `<img>` immediately."
      ]
    },
    {
      "stepTitle": "Configure Renderer, Sizing, and Tone Mapping",
      "actions": [
        "Initialize `WebGLRenderer` with `antialias: true`, `powerPreference: 'high-performance'` (or `'default'` for background embeds), `ACESFilmicToneMapping`, and `setPixelRatio(Math.min(dpr, 2))`.",
        "Sync canvas resize via `ResizeObserver` and update `camera.aspect` + `camera.updateProjectionMatrix()`."
      ]
    },
    {
      "stepTitle": "Minimize Draw Calls and Throttle Render Loop",
      "actions": [
        "Use `InstancedMesh` for repeated objects and merge static geometries sharing materials to keep draw calls under ~50-100.",
        "Pause rendering when `document.hidden` or `IntersectionObserver` reports offscreen, or use `frameloop='demand'` for orbit-only product viewers."
      ]
    },
    {
      "stepTitle": "Implement Context Loss, Reduced Motion, and Fallbacks",
      "actions": [
        "Listen for `webglcontextlost` (`e.preventDefault()`) and `webglcontextrestored`, and catch initialization failures to render the static fallback image.",
        "Disable auto-rotation and heavy shader motion when `prefers-reduced-motion: reduce` matches."
      ]
    },
    {
      "stepTitle": "Enforce Full GPU Disposal on Unmount",
      "actions": [
        "Traverse the scene on unmount and call `.dispose()` on all `BufferGeometry`, `Material`, `Texture`, and `PMREMGenerator` targets, then `renderer.dispose()`.",
        "Verify in Chrome DevTools that repeated mount/unmount cycles do not leak GPU memory or hit the browser WebGL context limit."
      ]
    }
  ],
  "rules": [
    "Pixel Ratio Cap: `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));` prevents 9x pixel fill-rate cost on 3x mobile screens.",
    "Draw Call Budget: keep mobile 3D embeds under 80 draw calls and total triangles under 150k for smooth 60fps.",
    "Disposal Mandate: unmounting a 3D view must dispose geometries, materials, textures, and the renderer context."
  ],
  "pitfalls": [
    "Importing `three` at top level in an SSR page, crashing Node.js or inflating the initial JS bundle by > 150KB gzipped.",
    "Rendering a 60fps loop continuously while the 3D canvas is scrolled offscreen or behind a modal, draining mobile battery.",
    "Creating new `THREE.Vector3()` or `THREE.Material()` inside the `useFrame` / `requestAnimationFrame` tick, causing GC stutters."
  ],
  "checklist": [
    "Lazy-loaded, SSR-safe 3D viewer component with sized 2D poster fallback.",
    "Compressed `.glb` (Draco/Meshopt + KTX2) asset pipeline.",
    "Visibility-throttled render loop, capped pixel ratio, and `webglcontextlost` handling.",
    "Complete scene/GPU resource disposal verified across mount/unmount cycles."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
