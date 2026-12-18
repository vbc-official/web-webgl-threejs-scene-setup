#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function renderFullPlaybook(payload) {
  const val = validateInput(payload || {});
  const out = [
    `# Playbook: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `Ready: ${val.ready} (${val.readinessPercent}%)`,
    "",
    "## Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((s, i) => {
    out.push(`${i + 1}. ${s.stepTitle}`);
    s.actions.forEach((a) => out.push(`   - ${a}`));
  });
  out.push("", "## Rules");
  SKILL_SPEC.rules.forEach((r) => out.push(`- ${r}`));
  return out.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
