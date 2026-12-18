#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="023"
SKILL_SLUG="web-webgl-threejs-scene-setup"
REPO_URL="https://github.com/vbc-official/web-webgl-threejs-scene-setup.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "3D Scene & Asset Specs" "Model format (`.glb`/`.gltf`), polycount, texture sizes, lighting/HDRI needs, and camera controls."
  printf '  - %s: %s\n' "Integration Stack" "Vanilla Three.js, React Three Fiber (`@react-three/fiber`), or `<model-viewer>`, plus SSR framework."
  printf '  - %s: %s\n' "Performance Budget" "Target mobile FPS (30-60fps), max asset download size, and draw-call budget."
  printf '  - %s: %s\n' "Fallback & Accessibility Policy" "Static poster image, reduced-motion behavior, and keyboard camera controls."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Lazy-loaded, SSR-safe 3D viewer component with sized 2D poster fallback."
  printf '%s\n' "2. [ ] Compressed `.glb` (Draco/Meshopt + KTX2) asset pipeline."
  printf '%s\n' "3. [ ] Visibility-throttled render loop, capped pixel ratio, and `webglcontextlost` handling."
  printf '%s\n' "4. [ ] Complete scene/GPU resource disposal verified across mount/unmount cycles."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
