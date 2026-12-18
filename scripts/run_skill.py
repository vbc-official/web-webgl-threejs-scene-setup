#!/usr/bin/env python3
"""Python runner and input validator for web-webgl-threejs-scene-setup."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
