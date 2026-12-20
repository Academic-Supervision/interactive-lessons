# Skills — which ones are the system, and which are general references

Every skill sits one level under this folder (`.agents/skills/<name>/SKILL.md`), because that is the only level
Claude Code, Gemini, Cursor and Codex discover, and the links `scripts/setup-links.ps1` makes point there. So the
general skills are not moved into a subfolder (decision 2026-12-20); this page tells them apart instead.
`python scripts/doc_check.py` fails if a skill folder is missing from this page.

## The system — read these

| Skill | What it is |
|---|---|
| [`lesson-authoring`](./lesson-authoring/SKILL.md) | **Start here.** What to do, and when: read order, the six stages and their files, required and free, when to stop, proof of done, the rubric and the review. |
| [`lab-module-skill`](./lab-module-skill/SKILL.md) | The toolbox: the shared tools ([`TOOLS.md`](./lab-module-skill/TOOLS.md)), the lesson data contract, SCORM packaging and the audio scripts. |

## General references — read one only when the lesson plan needs it

Copied from public sources. Never edit them, and never let them override `PEDAGOGY.md`, the contract or the
toolbox: they describe general craft, not how lessons are built here.

| Area | Skills | Consult when |
|---|---|---|
| Explainer video | `video-explainer` | A video screen needs a short explainer clip (read `.agents/rules/media-generation-workflow.md` §3 and `ARCHITECTURE.md` §4.11 first). |
| Screen design | `ui-ux-pro-max` | Designing a lesson's own screen layout (`--rtl` for Arabic). |
| Motion craft | `animate`, `choreograph`, `design-motion-principles`, `emil-design-eng`, `apple-design` | Deciding whether and how something on a screen should move. |
| Motion review | `review-animations`, `find-animation-opportunities`, `improve-animations`, `animation-performance` | Checking motion a lesson already has. |
| GSAP (the toolbox's motion library) | `gsap-core`, `gsap-timeline`, `gsap-plugins`, `gsap-utils`, `gsap-performance`, `gsap-scrolltrigger`, `gsap-react`, `gsap-frameworks` | Writing motion code with GSAP. |
| 3D (after SimBoard 3D, the shared tool) | `threejs-fundamentals`, `threejs-geometry`, `threejs-materials`, `threejs-textures`, `threejs-lighting`, `threejs-loaders`, `threejs-asset-pipeline`, `threejs-interaction`, `threejs-animation`, `threejs-shaders`, `threejs-postprocessing`, `threejs-performance`, `threejs-react-three-fiber` | A 3D scene the shared SimBoard cannot do. |
| Games | `game-development`, `web-games`, `2d-games` | An educational game screen tied to an objective. |
