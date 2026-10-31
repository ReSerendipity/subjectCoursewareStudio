---
name: rebuilding-courseware-subjects
description: Use when rebuilding one high-school subject courseware (学科课件/单文件 HTML 三维教学场景) to the chemistry-sample quality bar, e.g. the user says 按化学样板的质量重做下一个学科 / 一次只做一个学科 / 从数学开始. Covers the per-subject pipeline, the visual-diagnosis methods that save hours, the delivery gates, and the rule that functional green never means visual acceptance.
---

# Rebuilding One Courseware Subject

## Overview

Rebuild a single subject's offline single-file 3D courseware to the quality of the
accepted chemistry sample, then stop. **Two invariants:**

1. **One subject per command.** Deliver it, then wait. Never start the next one.
2. **Reuse the pipeline, not the chemistry lesson's props.** The chemistry sample
   contributes build/verify/capture machinery and a *fidelity bar*. Its pedagogical
   devices (pressure fault state, 5 micro-phases, cutaway shells, molecule streams)
   are ammonia-plant specific — invent the equivalent signature element for the
   current subject or drop it.

**Violating the letter of the delivery gates is violating the spirit.** "Functional
tests pass" has already caused a rejected delivery here (see the quality bar below).

## Why this exists

The first nine deliverables were **rejected** (`output/verification/acceptance.json`):
simplified cylinders stood in for detailed equipment, metal/wear/lighting/reflections
missed the reference, composition and panel typography drifted, and "screenshot counts
and runtime assertions proved neither animation fidelity nor visual acceptance".
Small file size and geometry budgets were self-imposed, not user-approved grounds to
reduce fidelity. Every gate below exists to prevent one of those findings.

## Repo map

| Path | Role |
|---|---|
| `交付/高中X.html` | the 9 rejected originals — **read-only**, hash-guarded |
| `化学样板/高中化学.html` | accepted quality bar — **read-only** |
| `<学科>样板/高中X.html` | this subject's deliverable (new folder per subject) |
| `output/build/` | shared base app: `app.js`, `template.html`, `app.css`, `lesson-data.cjs`, `build.cjs`, three.js + playwright in `node_modules` |
| `output/chemistry-rebuild/` | machinery to copy: `build.cjs`, `render-entry.js`, `capture.cjs`, `serve.cjs`, `verify.cjs`, `perf.cjs`, `*.test.cjs`, `baseline.json`, `refine.css` |
| `output/<subject>-rebuild/` | your working dir (scene, kit, css, evidence) |

Full per-file inventory, commands and per-subject knobs: `references/pipeline-map.md`.

## Ordered gates

Do them in this order; each has a proof, and you must actually run the proof.

1. **Freeze the baseline first.** Copy `chemistry-rebuild/baseline.json` (41 originals),
   then verify all 41 sha256 *before your first write* and again in the final verify.
   Also never write into `化学样板/` or another subject's already-delivered `样板/`.
2. **Pick the topic and the stage list with the user** (title, 6–8 stages, which
   controls, which signature element). A topic chosen silently is a re-rejection risk.
3. **Content before pixels.** Write `lesson-data.cjs` stages: real textbook content,
   per-stage formula/原文, callout, notes, and an `evaluate()` that returns metrics
   the panel can show. Subject-specific UI element goes in `<subject>.css` + a template
   patch (chemistry has none; Chinese added a 情感脉络 arc).
4. **Build the scene as a bespoke procedural model.** One `<subject>-rebuild/scene.js`
   plus a kit module for textures/materials/helpers. Density target from the chemistry
   profile: hundreds of meshes, >100 textured materials, >100k triangles. If a subject
   needs a hero material (metal/glass/water/silk), tune it as its own step.
5. **Frame each stage before polishing anything in it.** See "Framing" below — this is
   where hours are lost if skipped.
6. **Diagnose visual artifacts, don't guess.** See "Diagnosis" below.
7. **Structural tests** (`<subject>.test.cjs`, `node --test`): run `scene.js` in a `vm`
   with real three.js and a stub `label()`; assert stage/target counts match the stage
   list, every matrix and vertex is finite, mesh count, and that each control actually
   moves a shader uniform / named object.
8. **Offline functional verify** (`verify.cjs`, `file://`, `offline:true` context):
   title, stage buttons, every stage switches and renders a title, the subject's
   signature UI updates, run/pause freezes elapsed, each control changes its metric and
   scene uniform, labels appear only on their stage, mobile has no horizontal overflow,
   drag orbits, wheel zooms, reset restores, `errors===[]`, `external===[]`, 41 hashes
   unchanged. Write `evidence/functional-verification.json`.
9. **Perf A/B** (`perf.cjs`) new file vs the same subject's `交付/` original, same GPU,
   median of 3×60 rAF. Report both numbers.
10. **Strip debug hooks.** Delete any `window.__model/__view/__state` exposure from
    `build.cjs`, then rebuild and re-run 7–9.
11. **Evidence + manifest**: `final-*` screenshots for every stage and mobile,
    `verified-mobile.png`, `before-*` of the old file, one PIL contact sheet
    `改造前后对照.png`, `evidence/review-manifest.json` (deliverable path, bytes, sha256,
    functional result, perf, evidence list, `knownLimits`).
12. **Stop and ask for visual acceptance.** Say what is proven, what is not, and name
    the known visual weaknesses yourself. Do not claim the look is accepted.

## Framing (the hours-saver)

The renderer is full-window but the knowledge panel covers the right ~490px, and the
base app compensates with a horizontal `setViewOffset`. Consequences you must handle:

- A stage's subject sits **left of the geometric centre**. Judge shots in a screenshot,
  never from numbers in your head.
- **Wait for the camera to settle** before judging or measuring: framing is damped
  (`1-exp(-dt*7)`), so a screenshot 1s after a click is mid-flight. Capture waits ≥1.5s;
  when measuring, wait ~2.2s.
- **Objects can be outside the frustum while existing.** To check, project world points
  to pixels in the page and read the numbers (`references/diagnostics.md` §1). This is
  how "reeds are invisible" turned out to be "reeds are at 39° in a 27° half-FOV".
- **Mobile is a different composition**, not a scaled desktop: the base app multiplies
  the orbit radius by `1.28/aspect` (≈2.8×) and the panel eats the lower half. Patch the
  fit factor and add a vertical `lookAt` offset for your subject, then re-shoot mobile.
- Per-stage labels need their own framing pass: a label can hide under the panel, behind
  the title card, or off-screen. Move the label, not the camera, when the camera is right.

## Diagnosis (never guess at an artifact)

Three moves, each a throwaway browser or vm experiment, reverted afterwards:

1. **Raycast a bad pixel** to learn which object is actually there and what its material
   reports (`references/diagnostics.md` §2). Screenshots lie about depth order.
2. **Swap the material** of the suspect object to `MeshBasicMaterial({vertexColors:true})`
   — unlit — to split "my colors are wrong" from "my lighting/specular is wrong".
   Chinese's white cliff bands were grazing-angle Fresnel sheen on a rough dielectric;
   the fix was `MeshPhysicalMaterial` with `specularIntensity:0`, not a palette change.
   Hiding candidates (mist/cloud planes) is the other half of the same bisect.
3. **Prove your edit landed.** `build.cjs` patches the shared app with string
   replacements; a stale anchor silently keeps the old value (the Chinese camera array
   was replaced four times without ever matching). After each build, grep the built HTML
   for the new literal, and prefer editing `scene.js`/kit directly over chained
   `replace()` calls. `build.cjs` should hard-fail on a missing anchor.

Other confirmed traps: geometry helpers that cache by key must key on real dimensions;
duplicate `const` names break the bundle; `onBeforeCompile` uniforms must be stored on
`material.userData.shader` or they never update; a local static server sends no
`no-cache`, so force `Cache-Control: no-store` and distrust stale screenshots.

## Stylized-character rule

If the subject has people, they will be the weakest thing on screen. Do not chase
close-up anatomy: keep faces featureless-but-clean, slim sleeves, and frame characters
in **medium shots** (≈6–9m) where pose reads and geometry doesn't. Prefer a pose that
changes per stage (a named prop group toggled `visible`, arms slerped between a rest and
an action quaternion) over a frozen action pose in every stage — it fixes narrative
inconsistency and hides modelling error at once.

## Red flags — stop

- Declaring the subject done on functional green alone.
- Copying chemistry's fault/micro-phase/cutaway devices because they exist.
- "The screenshot looks roughly right" without checking occlusion by the panel.
- Judging a shot taken <1.5s after a stage click.
- Debug globals still in the built file.
- Editing a shared-app anchor and not grepping the output for it.
- Starting subject N+1.

## Quick reference

| Need | Do |
|---|---|
| Copy machinery | `output/chemistry-rebuild/{build,serve,capture,verify,perf}.cjs`, `baseline.json`, `refine.css` |
| Subject knobs | `lesson-data.cjs` stages/controls/`evaluate`, `<subject>.css`, template patch in `build.cjs` |
| Serve for capture | `node serve.cjs` (own port, `no-store`) — stop it when done |
| Desktop shots | `node capture.cjs <tag>` → overview, stages 1..N, mobile |
| Old-file shots | `node capture-old.cjs` (file:// on `交付/高中X.html`) |
| Structural tests | `node --test <subject>.test.cjs` |
| Functional | `node verify.cjs` → `evidence/functional-verification.json` |
| Perf | `node perf.cjs` → `evidence/performance-*.json` |
| Manifest | `node manifest.cjs` → `evidence/review-manifest.json` |
| Paste-ready brief | generic: `assets/next-subject-prompt.md`; per subject: `assets/prompts/{physics,biology,history,geography,politics}.md` |

## Common mistakes

| Mistake | Fix |
|---|---|
| Scene rebuilt but stages still use old camera values | Anchor patch never matched; grep the built HTML |
| Whole scene sepia at night | Time→palette mix used a linear ramp; add a night mix step |
| Blown-out white props | Point-light intensity scaled with size²; halos oversized; lower both |
| Subject cut off at the frame edge | Panel width — account for the view offset, then re-shoot |
| Foreground props never visible | Project to pixels; they were outside the horizontal FOV |
| Close-up exposes crude model | Pull to a medium shot; fix pose staging instead |
| "Done" message without visual caveat | Gate 12 wording; name your own weaknesses |
