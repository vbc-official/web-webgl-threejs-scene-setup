# Performant 3D Web Embeds and Shader Fallbacks (Nhúng Đồ họa 3D Web Hiệu năng Cao với Three.js và Shader Fallbacks)

> **Category / Danh mục:** Frontend & Web Engineering | **Repository:** `vbc-official/web-webgl-threejs-scene-setup` | **License:** MIT

- **EN:** Integrates performant Three.js / WebGL 3D embeds into web applications with compressed glTF/KTX2 assets, instanced rendering, GPU resource disposal, visibility-based render throttling, and graceful fallbacks.
- **VI:** **Nhúng Đồ họa 3D Web Hiệu năng Cao với Three.js và Shader Fallbacks** - Tích hợp cảnh 3D Three.js / WebGL tối ưu vào ứng dụng web với tài nguyên nén glTF/KTX2, instanced rendering, giải phóng bộ nhớ GPU, điều tiết render theo hiển thị và fallback mượt mà.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Performant 3D Web Embeds and Shader Fallbacks** (**Nhúng Đồ họa 3D Web Hiệu năng Cao với Three.js và Shader Fallbacks**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Embedding interactive 3D product viewers, hero backgrounds, or spatial visualizations in a React/Next.js/Vanilla web app.
- Fixing WebGL memory leaks, 'Too many active WebGL contexts' errors, or battery drain on mobile devices.
- Optimizing multi-megabyte 3D models using Draco/Meshopt geometry compression and KTX2 textures.
- Providing static poster/video fallbacks when WebGL is disabled, fails context creation, or `prefers-reduced-motion` is set.

**Sample Prompts (EN / VI):**
- *"Use `web-webgl-threejs-scene-setup` to execute Performant 3D Web Embeds and Shader Fallbacks for my current project."*
- *"Áp dụng skill `web-webgl-threejs-scene-setup` (Nhúng Đồ họa 3D Web Hiệu năng Cao với Three.js và Shader Fallbacks) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Performant 3D Web Embeds and Shader Fallbacks."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Lazy-load the 3D engine (`three`) and models on demand; never block initial page hydration or LCP with 3D downloads.
- Cap pixel ratio (`Math.min(window.devicePixelRatio, 2)`), pause the `requestAnimationFrame` loop when offscreen (`IntersectionObserver`) or tab-hidden, and render on-demand when static.
- Explicitly `.dispose()` every geometry, material, texture, and WebGLRenderer on unmount to prevent GPU memory exhaustion.
- Always provide a crisp 2D fallback image and handle `webglcontextlost` / missing WebGL gracefully.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **3D Scene & Asset Specs** | Model format (`.glb`/`.gltf`), polycount, texture sizes, lighting/HDRI needs, and camera controls. |
| **Integration Stack** | Vanilla Three.js, React Three Fiber (`@react-three/fiber`), or `<model-viewer>`, plus SSR framework. |
| **Performance Budget** | Target mobile FPS (30-60fps), max asset download size, and draw-call budget. |
| **Fallback & Accessibility Policy** | Static poster image, reduced-motion behavior, and keyboard camera controls. |

**Sample JSON Payload (`input.json`):**
```json
{
  "3D Scene & Asset Specs": "<Model format (`.glb`/`.gltf`), polycount, textur>",
  "Integration Stack": "<Vanilla Three.js, React Three Fiber (`@react-thr>",
  "Performance Budget": "<Target mobile FPS (30-60fps), max asset download>",
  "Fallback & Accessibility Policy": "<Static poster image, reduced-motion behavior, an>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Optimize 3D Assets and Lazy-Load Boundary
  - Compress `.glb` geometry with Meshopt or Draco and transcode textures to KTX2/WebP sized <= 1024-2048px.
  - Dynamically import the 3D canvas component (`ssr: false` in Next.js) behind an `IntersectionObserver` or user interaction trigger, showing a sized poster `<img>` immediately.

### Step 2: Configure Renderer, Sizing, and Tone Mapping
  - Initialize `WebGLRenderer` with `antialias: true`, `powerPreference: 'high-performance'` (or `'default'` for background embeds), `ACESFilmicToneMapping`, and `setPixelRatio(Math.min(dpr, 2))`.
  - Sync canvas resize via `ResizeObserver` and update `camera.aspect` + `camera.updateProjectionMatrix()`.

### Step 3: Minimize Draw Calls and Throttle Render Loop
  - Use `InstancedMesh` for repeated objects and merge static geometries sharing materials to keep draw calls under ~50-100.
  - Pause rendering when `document.hidden` or `IntersectionObserver` reports offscreen, or use `frameloop='demand'` for orbit-only product viewers.

### Step 4: Implement Context Loss, Reduced Motion, and Fallbacks
  - Listen for `webglcontextlost` (`e.preventDefault()`) and `webglcontextrestored`, and catch initialization failures to render the static fallback image.
  - Disable auto-rotation and heavy shader motion when `prefers-reduced-motion: reduce` matches.

### Step 5: Enforce Full GPU Disposal on Unmount
  - Traverse the scene on unmount and call `.dispose()` on all `BufferGeometry`, `Material`, `Texture`, and `PMREMGenerator` targets, then `renderer.dispose()`.
  - Verify in Chrome DevTools that repeated mount/unmount cycles do not leak GPU memory or hit the browser WebGL context limit.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Pixel Ratio Cap: `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));` prevents 9x pixel fill-rate cost on 3x mobile screens.
- Draw Call Budget: keep mobile 3D embeds under 80 draw calls and total triangles under 150k for smooth 60fps.
- Disposal Mandate: unmounting a 3D view must dispose geometries, materials, textures, and the renderer context.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Importing `three` at top level in an SSR page, crashing Node.js or inflating the initial JS bundle by > 150KB gzipped.
- [!] Rendering a 60fps loop continuously while the 3D canvas is scrolled offscreen or behind a modal, draining mobile battery.
- [!] Creating new `THREE.Vector3()` or `THREE.Material()` inside the `useFrame` / `requestAnimationFrame` tick, causing GC stutters.

### Verification Checklist
- [ ] Lazy-loaded, SSR-safe 3D viewer component with sized 2D poster fallback.
- [ ] Compressed `.glb` (Draco/Meshopt + KTX2) asset pipeline.
- [ ] Visibility-throttled render loop, capped pixel ratio, and `webglcontextlost` handling.
- [ ] Complete scene/GPU resource disposal verified across mount/unmount cycles.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/web-webgl-threejs-scene-setup.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\web-webgl-threejs-scene-setup` (Windows) or `~/.gemini/config/plugins/web-webgl-threejs-scene-setup` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/web-webgl-threejs-scene-setup/` into `.agents/skills/web-webgl-threejs-scene-setup` or `.claude/skills/web-webgl-threejs-scene-setup`.

### Repository Layout / Cấu trúc tệp
```text
web-webgl-threejs-scene-setup/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/web-webgl-threejs-scene-setup/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
