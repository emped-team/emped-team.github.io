# BioForge × HeroCraft Web Portal & `/studio/` Design Constitution (`site/AGENTS.md`)

> **Mandatory Scope:** All edits to HTML/CSS/JS files under `site/` (HeroCraft landing portal, `/studio/`, `/studio/review/`, `/reports/`) MUST follow this manual and be executed cleanly (`web-portal-designer`).

## 1. Read Craft Manuals Before Any Design Change
Before altering layout, typography, colors, spacing, components, or motion in `site/`, READ the curated manuals inside **`site/web_craft_manuals/`**:
1. **`site/web_craft_manuals/jakub-ui-craft/SKILL.md`** — Exact surface values, optical alignment, concentric radii, tabular numerals (`tabular-nums`), hover gating, frequency-aware micro-motion.
2. **`site/web_craft_manuals/frontend-design/SKILL.md`** — 2-pass plan-and-critique workflow, CSS specificity hygiene, end-user Korean UX copy, zero generic AI-slop cluster templates.
3. **`site/web_craft_manuals/taste-skill/SKILL.md`** — Real product/game capture leading (`Forward+` 1.00× clips), equal container edges, restrained paper/obsidian palette, zero violet/neon glow clichés.
4. **`site/web_craft_manuals/ui-ux-pro-max/SKILL.md`** — 10-domain web accessibility (`:focus-visible`), `>= 44px` touch targets, CLS safety, responsive grids, clean contrast.
5. Also consult **`site/web_craft_manuals/hallmark/SKILL.md`** (brand surface discipline) & **`site/web_craft_manuals/logo-design-skill/SKILL.md`** (SVG geometry).

## 2. Public Boundary & Live QA Rules
- **Zero Leaks / Zero Stale Captions:** Never put `.gd`/`.glb`/local `Users` filesystem paths, raw email addresses, API keys, or secret env vars anywhere in `site/` (enforced by `tools/doc_guardian.py`, `tools/build_delivery_report.py`, and `tools/deploy_web.ps1`).
- **Dual-Viewport Real Browser Verification:** Every visual change in `site/` MUST be visually verified at both desktop (`1280px`) and mobile (`390px`) with zero horizontal overflow (`scrollWidth <= clientWidth`), broken video/image, or clipped text before running `deploy_web.ps1`.
- **Single Brand:** Show **`HeroCraft`** (`BioForge × HeroCraft`) cleanly everywhere; zero legacy project names.
