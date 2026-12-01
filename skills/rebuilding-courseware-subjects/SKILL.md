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
| `<学科>样板/高中X.html` | **旧口径，已废**：交付物现在统一落在 `课件/<学段>-<学科>-<课题>.html` |
| `课件/高中-<学科>-<课题>.html` | this subject's deliverable; a subject may hold several lessons (化学 has 合成氨 and 银镜反应), so the topic is part of the file name |
| `toolkit/bench/subjects.cjs` | 唯一清单：`ARTIFACT()` / `ARTIFACT_NAME()` / `ORIGINAL()` 在此派生路径，工具不许自己拼 `高中<学科>` |
| `output/build/` | shared base app: `app.js`, `template.html`, `app.css`, `lesson-data.cjs`, `build.cjs`, three.js + playwright in `node_modules` |
| `output/chemistry-rebuild/` | machinery to copy: `build.cjs`, `render-entry.js`, `capture.cjs`, `serve.cjs`, `verify.cjs`, `perf.cjs`, `*.test.cjs`, `baseline.json`, `refine.css` |
| `output/<subject>-rebuild/` | your working dir (scene, kit, css, evidence) |

Full per-file inventory, commands and per-subject knobs: `references/pipeline-map.md`.

## Ordered gates

Do them in this order; each has a proof, and you must actually run the proof.

1. **Freeze the baseline first.** Copy `chemistry-rebuild/baseline.json` (41 originals),
   then verify all 41 sha256 *before your first write* and again in the final verify.
   Also never write into `化学样板/` or another subject's already-delivered `样板/`.
   文件名一致性由 `node output/check-naming.cjs` 把每份产物的 `<title>` 与文件名互相核验，
   它已是打包链的一步（`finalize-repo.cjs` 第 2 步）——改了课题或学科名而不改文件名，那一步会红。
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
6. **Two enrichment passes, in this order — a gate, not a tip.** Once every
   stage is framed, run `acceptance/probe-band.cjs` to answer "who occupies the
   screen". Then pass 1 = objects (nameplates, pipe runs, cable tray, spare
   shelf, re-framed stages); pass 2 = surface treatment of the largest flat areas
   (seams, rivet rows and grime drawn into the wall and bench textures). Re-run
   `visual-audit.cjs` after each pass and put both numbers into the manifest
   `knownLimits`, phrased as a fraction of chemistry. Measured on 通用技术: 11.1%
   from the first build, 13.5% after objects, 17.1% after surface work — 49% of
   chemistry. Objects alone are the weak lever: density is paid for by the
   largest flat surfaces, so find those before modelling anything new. Skipping
   this is what left eight of the nine delivered subjects between 28% and 84% of
   chemistry while every other gate stayed green. Night subjects are exempt from
   the number (Diagnosis item 11) but not from the two passes.
7. **Diagnose visual artifacts, don't guess.** See "Diagnosis" below.
8. **Structural tests** (`<subject>.test.cjs`, `node --test`): run `scene.js` in a `vm`
   with real three.js and a stub `label()`. The structural contract is six counted
   assertions — a new subject may not ship with fewer, and "fixing" a failure by
   weakening the assertion is forbidden:
   1 stage count == camera-target count, every value finite and above ground;
   2 geometry exists, all vertices finite, mesh/triangle budget met;
   3 every declared control changes at least one readout (drive it min→max);
   4 readouts are sane: ≥2 metrics, unique labels, any numeric string parses finite,
     plus declared mutually-exclusive pairs are never both non-zero;
   5 every label anchor sits inside its own stage's frustum budget (this is the
     framing check — it catches "prop exists but is never visible" without screenshots);
   6 no node name from another subject's signature instrument (chemistry's reactor etc.).
   Report `pass/total` into the manifest; `scaffold-subject.cjs` emits this file.
9. **Offline functional verify** (`verify.cjs`, `file://`, `offline:true` context). Eight
   counted assertions: h1 == `LESSON.title` and stage-button count == stage count; each
   stage activates and shows real teaching text; visible labels per stage stay 1–10 and
   belong to that stage; each control changes the metric DOM; `#run` actually toggles
   `state.playing` and the simulated clock advances only while playing; `#reset` restores
   every control to its declared value and zeroes the clock; mobile (390×844) has no
   horizontal overflow, readouts stay in viewport, no page errors; **and sound is really
   emitted** — spy `AudioContext`, click `#sound`, drive stage-change/run/reset, then assert
   `oscillator.start` fired ≥4 times with `ctx.state === 'running'` at every fire.
   Additionally
   `errors===[]`, `external===[]`, 41 baseline hashes unchanged.
   Any assertion that "skips itself" when a selector is missing is a fake assertion —
   make the missing control a failure (the first template did `if (paused) {...}` and
   silently reported green). Write `evidence/functional-verification.json`.
   The audio assertion exists because the user asked "why is there no sound at all" on a
   build that was 7/7 green: the button was in the DOM, the code was in the bundle, and the
   cue was a 45 ms sine at peak .045 (≈ −27 dBFS) behind a default-off toggle. Shipping
   sound off by default is the house rule (a page that starts making noise unprompted is
   rude) — but "off by default" is not a licence to leave the audible path untested, and
   it is not a substitute for making the cue actually audible once enabled.
10. **Pass-scale audit, then perf A/B.** First
   `node output/build/audit-post-chain.cjs <产物路径>` — it loads the built artifact, reads
   every composer pass's *actual* resolution (SSAO from `width/height`, bloom from
   `renderTargetsHorizontal[0] × 2`, "can't measure" is a failure, not a pass), compares it
   before/after a same-size `resize`, and cross-checks it against what the constructor
   claims. Then `perf.cjs`: new file vs the same subject's `交付/` original, same GPU,
   paired in one process; report the rAF median *and* the frozen `gl.finish()` cost
   (see "Performance numbers").
11. **Strip debug hooks.** Delete any `window.__model/__view/__state` exposure from
    `build.cjs`, then rebuild and re-run 8–10.
12. **Evidence + manifest**: `final-*` screenshots for every stage and mobile,
    `verified-mobile.png`, `before-*` of the old file, one PIL contact sheet
    `改造前后对照.png`, `evidence/review-manifest.json` (deliverable path, bytes, sha256,
    functional result, perf, evidence list, `knownLimits`).
13. **Stop and ask for visual acceptance.** Say what is proven, what is not, and name
    the known visual weaknesses yourself. Do not claim the look is accepted.

## First run of a brand-new subject

The scaffold (`scaffold-subject.cjs`) was validated by building a subject that had never
existed (通用技术 · 闭环控制). Five things it got wrong the first time, now fixed in the
template — check them before trusting a skeleton:

1. **The structural test must assemble like the artifact.** It ran `scene.js` alone in a vm,
   so a subject whose scene calls `window.createXxxKit(T)` died on the first assertion, and
   `window.LESSON` was missing too. The test now loads `<id>-kit.js` first, stubs
   `document.createElement('canvas')` (kits generate textures), and injects `window.LESSON`.
2. **The shared app shows every label at stage 0.** Its rule is
   `l.stage<0 || state.stage===0 || l.stage===state.stage` — `variant` is not consulted, so a
   7-stage subject with 21 labels reports 13 visible in the overview and fails the 1–10 gate.
   The `detail`-hiding patch that the rebuilt subjects carry privately is now part of the
   scaffold's EXTRA, with the reason in the comment.
3. **Assert control sensitivity per declared stage**, not "every control at the default stage":
   a proportional gain genuinely does nothing in a hysteresis stage, and forcing it to matter
   would mean faking the model. The contract is now: every control changes readouts in every
   stage that declares it, and every declared control appears in at least one stage.
4. **Physics floors are the point.** The budget (≥120 meshes, ≥40k triangles, ≥40 textured)
   cannot be met with filler; the honest way is real parts (terminal blocks, cable ties, chart
   recorder, helix coil) and higher tessellation. A model that also has to be *right*
   (open-loop runs away to 92.6 ℃, hysteresis holds 60.0 ℃ with 68 switchings, P control keeps
   a 1.5 ℃ offset) is what makes the numbers worth showing.
5. **The scaffold does not emit `evidence/review-manifest.json`.** Without it
   `record-verdict.cjs` throws and `pack-project` writes a ledger row full of empty fields —
   the subject silently enters the table with no tests, no limits, no verdict slot. Write a
   `manifest.cjs` that derives everything (sha/bytes from the artifact, tests by actually
   running `node --test`, evidence by listing the dir) and refuses to generate when a test
   fails; `technology-rebuild/manifest.cjs` is the reference copy.
6. **One registry, and it self-audits.** `toolkit/bench/subjects.cjs` is now the only subject list;
   pack-project, bench, layout-audit, acceptance-shots, visual-audit and record-verdict all
   derive from it. Run `node toolkit/bench/subjects.cjs` to reconcile four sides at once
   (registry = repo ledger = artifact dirs = production dirs). Proved by negative control:
   inserting a fake subject fails three independent checks and exits 1. Adding a subject is
   now one line here plus `scaffold-subject.cjs`.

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

4. **A fix is not done until a number moves.** On 语文 I "fixed" the flat dark ridges
   twice — first fog near 26→58 plus moon/hemi light up, then four mist sheets lowered —
   and both measured *nothing* (visible-region edge density 8.6% → 8.6%, mean luma ±1).
   The raycast then showed the real cause: the rock is `map=false` untextured low-poly
   under deliberately dim night light. That is a modelling gap, not a parameter, and no
   knob will close it. Two lessons: revert changes that show no measured effect (don't
   leave unexplained drift in an artifact), and check whether your metric can even see
   the thing you changed — edge density counts gradients, so it is blind to a uniform
   wash by construction.
5. **Keep the before-frames.** The first round overwrote its own "before" screenshots,
   so the comparison had to be rebuilt from aggregates. Copy the capture dir aside
   (`acceptance-before-<科>`) before recapturing.
6. **Judge a subject from one contact sheet, not 9 files.** `acceptance/contact-sheet.cjs`
   decodes the PNGs and tiles them with the stage number burned into each cell, so
   "第 3 段" in a verdict means the same thing to both sides. Cells are contain-fit
   (a portrait mobile shot otherwise sets the row height and destroys the sheet).
   Read the sheet for composition, then open single full-res frames only for suspects —
   at 480px a 12px caption is unreadable, so never conclude "text too small" from a sheet.
7. **Separate "dark by design" from "dark by absence".** A night scene and a missing
   backdrop both score as low luma. Two numbers split them: `topDarkPct` — the share of
   near-black pixels in the upper band of the *visible* region of the acceptance PNG
   (threshold 25%; the accepted chemistry reference measures 0.3%) — and what is actually
   behind those pixels. `acceptance/probe-blackmap.cjs` takes the dark pixels from the
   screenshot and raycasts exactly those coordinates in the live page once the camera has
   damped, reporting hit name, distance, texture mean luma and fog share. 英文's upper band
   is `room` walls (texture 23–51/255, base colour `#2b343c`) plus 20–24% fog, and one
   plane whose texture averages 24.9 — a surface painted black, i.e. absence. A fixed
   screen grid guessed wrong on both subjects.
   **But a raycast hit is not a pixel owner.** In 英文 the raycast named the `room` wall,
   so I brightened that wall 3× and pushed fog 4× back — near-black moved 57.5%→57.3%,
   i.e. nothing. The instrument that actually answers "who owns this screen region" is a
   **colour-ID pass**: paint each candidate a distinct `MeshBasicMaterial` colour, screenshot,
   look. Two follow-up swaps finish the job: swap to unlit basic (bright ⇒ the surface is
   fine and light never reaches it) and swap to a plain white standard material (bright ⇒
   the *albedo product* was the culprit — a dark shared texture multiplied by a dark base
   colour is a painted-black surface, and no light or fog knob will lift it). 英文's real
   fix was one line: `map: TEX.darkMetal` → `map: TEX.steel`.
8. **Two silent-hang traps in one-pager probes.** (a) `page.evaluate(fn)` ships only the
   function *source*; any Node constant it closes over is undefined in the page, and if
   the throw happens inside a `setTimeout` callback the promise never settles — the probe
   just stops producing output. Keep evaluated functions self-contained and wrap the body
   in try/catch that resolves with the error. (b) Do not call `page.screenshot()` right
   before taking over `requestAnimationFrame`: the screenshot pauses the renderer's frame
   loop, the takeover never receives a callback, and the following `gl.finish()` wedges.
9. **A frozen frame is not the user's frame.** The rAF-takeover + `elapsed = 0` freeze is
   the right instrument for *timing* and for A/B pixel parity, but it measured 71.8%
   near-black where the same stage's screenshot measured 7.7%. Never derive a visual
   quality claim from a frozen frame; always recompute the metric on the stored PNG and
   abort when the two disagree by more than a few points (the probe now does this).
10. **Read the live value before editing a parameter.** `build.cjs` patches the shared
    app's light constructors, but the subject's `scene.js` re-assigns them — 语文's sun is
    recomputed every frame (`sun.intensity=2.35+dusk*.5`), so editing the constructor two
    lines above is inert, and 英文's app.js sun was overridden the same way. Run
    `acceptance/probe-lights.cjs` first and edit the site that actually wins.
11. **Edge density is structurally blind to night scenes.** The metric counts adjacent
    samples differing by >18 luma, so a dark surface cannot register relief no matter how
    much detail it holds: 语文 with sun ×3 went 18.6%→3.8% near-black while density moved
    9.5%→10.3%, and adding four lit fishing boats plus a third ridge moved it 8.6%→8.8%.
    Do not set "x% of chemistry" as an acceptance target for a night subject — use
    near-black plus the eye, and say plainly that the density column is not comparable.
    **And on a bright subject, adding objects is the weak lever.** For 通用技术 the first
    enrichment pass (nameplates, pipe runs, cable tray, spare shelf, reframed stages) moved
    density 11.1%→13.5%; the *second* pass, which only drew seams, rivet rows and grime into
    the wall and bench textures, took it to 17.1% — 49% of chemistry. Density is paid for by
    the largest flat surfaces, so find them first (the band scan shows who occupies the
    screen) and give those materials local contrast, before modelling anything new.
12. **Hash guards rot.** `protected.json` recorded the originals at import time; after
    legitimate, ledger-approved rebuilds it reports them as tampered (英文's verify failed
    on 化学/语文 for exactly this reason). Refresh only through
    `output/refresh-protected.cjs`, which refuses any entry whose old hash does not appear
    in that file's git history, and prove the refusal with a bogus-hash negative control.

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

## Performance numbers: how to measure so they mean something

Frame times on integrated GPUs drift up to 2× across a session (thermal/power state, plus
any other live WebGL tab). So:

- **Never compare a number from one session with a number from another.** A per-subject
  table assembled from nine separate agent runs is not a ranking — one file measured
  50 ms in one run and 29 ms in another.
- Measure **paired and interleaved in one process** (`for rep { new; old }`), report the
  median of per-rep differences, ≥4 reps. Tight within-run spread with wide across-run
  spread means external noise, not code. This design is only good for **large** effects
  (new scene vs old scene, 5–40×); for anything under ~25% use same-page runtime switching.
- **Check for live WebGL contexts before the first number.** An aborted browser run leaves
  a headless Chrome (with its own GPU process) holding the iGPU: measured costs inflated
  1.5–2×, and two "identical medians" turned out to be three builds of the same config.
  Count `chrome.exe` roots whose command line has `--headless` and no `--type=`, verify
  their launching `node` is gone, then kill only those trees. Re-measure one known file
  afterwards — if it dropped, the earlier numbers are void.
- Use **two instruments, not one**: the rAF median (what the user feels, includes
  compositor pacing) and a *frozen-loop* per-frame cost. Freeze with
  `Object.defineProperty(document,'hidden',{configurable:true,get:()=>true})` — the shared
  animate loop returns before it renders and before it advances `state.elapsed`, so the
  scene stops changing and you can drive it: `render(); gl.finish();` timed, 6 warm-ups +
  40 frames. That is continuous and vsync-independent, so it discriminates configs the
  rAF median cannot.
- **Never add `--disable-gpu-vsync`/`--disable-frame-rate-limit`.** Without pacing the loop
  saturates the integrated GPU, which power-throttles: absolute numbers roughly double, and
  a config change worth 7% reads as 30%.
- Before blaming geometry, split the cost: reload with the post chain replaced by a
  passthrough (`Object.defineProperty(window,'createPost',…)` returning
  `{render(){renderer.render(scene,camera)},resize(){}}`) and compare scene vs full-frame.
  That share decides whether to merge meshes or fix the passes.
- `EffectComposer.setSize()` re-calls `pass.setSize()` for every pass, so a resolution set
  in the constructor is **overwritten** — and because the shared app calls `resize()`
  during initialization, the *first frame already runs the scaled size*. A constructor that
  says `innerWidth, innerHeight` while `resize()` multiplies by `.6` therefore describes
  nothing that ever renders. Write the scale at construction **and** in `resize()` so the
  source states the truth, then prove it in the page: SSAO reports `pass.width/height`,
  bloom reports `renderTargetsHorizontal[0].width × 2` (that array is mip-1, half size by
  design — reading it raw made me "measure" 1.0 as 0.5). `audit-post-chain.cjs` does this.
- **The A/B baseline must be a configuration the product actually ran.** I measured the
  politics post knobs against "full resolution", a state the shipped artifact never
  entered, and reported −10% (8/8 rounds); against the real出厂 config the same knobs buy
  −2.7%, i.e. nothing. Before comparing, snapshot the live pass sizes and use *that* as
  the baseline arm.
- To prove a quality reduction is **invisible**, don't eyeball two screenshots. While the
  scene is frozen, `readPixels` the default framebuffer right after a manual render (same
  task, so the buffer is still valid) and reduce it to a 48×32 luma grid. Pin
  `state.elapsed = 0` before sampling, or you are measuring animation phase, not your change.
- **Always run the control: the same file loaded twice.** These scenes scatter props with
  `Math.random`, so two loads of one build differ (physics: mean 0.372/255, 72 cells > 2).
  A treatment diff at or below that floor is "no visible change"; above it, go look at where.
  Measuring old-vs-new artifacts this way is what proved the four-subject constructor fix
  inert (treatment 0.273 ≤ control 0.372 for physics) rather than asserting it.
- **Cross-page A/B is contaminated by load order, not only by session.** Measured on two
  separately loaded builds, the reduced post config read as −18% when its page always
  loaded second — and *slower* than full when the order moved. Load order alone moved the
  sign; anything under ~25% is unmeasurable that way.
- The trustworthy instrument is **same-page runtime switching with Latin-square rotation**
  (`bench-abba.cjs`): expose the passes (`window.__post = {render, resize, ao, bloom, Q}`),
  switch `ao.setSize` / `bloom.setSize` / AO kernel size between blocks, rotate the config
  order by round, warm 7 frames per block, then time 20–25 frames of `gl.finish()`. Judge
  with the **sign across rounds** plus median Δ% — not the median of each variant alone.
  Result there, against the config politics actually shipped with: AO-resolution knob
  +2.1%, kernel 12→8 +2.3%, bloom 0.5 −2.3%, all three −2.7% — i.e. no real gain, which is
  why the two look-changing knobs were reverted and only the "source states the truth"
  fix kept.
- Two traps in that approach, both found by crashing: AO's kernel size is a shader
  `#define`, so changing it means `ao.kernel.length = 0; ao.generateSampleKernel(n);
  uniforms.kernel.value = ao.kernel; defines.KERNEL_SIZE = n; needsUpdate = true` —
  otherwise the uniform upload throws `reading 'toArray'` (array length ≠ KERNEL_SIZE).
  And **never combine forced `document.hidden` with `setSize`**: reallocating render
  targets on a page the compositor ignores wedges `gl.finish()` (no error, >170 s hang).
  Freeze instead by taking over `requestAnimationFrame` and driving it with a **constant
  timestamp** — that makes `dt = 0`, so simulation time stops and the frame is reproducible.
  The rAF you must capture is the one already queued: install the stub, then `await` until
  the loop re-registers itself, or there is nothing to drive.
- Make failure observable: return per-phase timings (`applyMs/firstMs/warmMs`) so a stall
  names its own cause; append progress to a file (piping through `tail` buffers everything
  until exit, so a hung run looks identical to a slow one); `browser.close()` in the catch,
  or Node stays alive holding the GPU after the script has already failed.
- Record conditions (viewport, reps, GPU, same-session pairing, which instrument) next to
  every number in the ledger, or the number is an unfalsifiable claim.

## Red flags — stop

- Declaring the subject done on functional green alone.
- Copying chemistry's fault/micro-phase/cutaway devices because they exist.
- "The screenshot looks roughly right" without checking occlusion by the panel.
- Judging a shot taken <1.5s after a stage click.
- Debug globals still in the built file.
- A frame-time number quoted against another number that was measured in a different session.
- Starting a measurement while a previous browser run may still be alive.
- Treating an unpaced (vsync-disabled) benchmark as the app's real cost, or a cross-page
  pair difference under 25% as a measured effect — load order alone can flip its sign.
- Comparing two configs on two page loads when one of them could be switched at runtime.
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
| Perf, same-session pair | `output/bench-nine-v2.cjs`（逐科 A→B 交替；只用于大差异） |
| Perf, config attribution | `politics-rebuild/bench-abba.cjs`（同页切档 + 拉丁方轮换） |
| Pass-scale audit | `node output/build/audit-post-chain.cjs <产物>`（看不见档位=FAIL） |
| New subject skeleton | `node output/scaffold-subject.cjs <id> <中文名> <标题> --stages N` |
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
| "Done" message without visual caveat | Gate 13 wording; name your own weaknesses |
| Contract green on a scene that renders nothing | Test stub drifted from the real API (`label(text,x,y,z,stage,variant)` is positional); stubs must mirror production signatures |
| Config A/B flips sign between runs | Cross-page load order dominated; switch configs in one page (`bench-abba.cjs`) |
| `gl.finish()` hangs with no error | Forced `document.hidden` + render-target realloc; freeze with a constant-timestamp rAF driver instead |
