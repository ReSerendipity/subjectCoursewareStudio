# Pipeline map — one subject rebuild

Working example: `output/chinese-rebuild/` (语文《赤壁赋·江上清风》) built on the machinery
of `output/chemistry-rebuild/`. Copy names, not pedagogy.

## Inputs that must never be written

- `交付/高中{化学,历史,地理,政治,数学,物理,生物,英文,语文}.html` — the 9 rejected originals
  (read-only; also the perf A/B "old" side and the source of `before-*.png`).
- `化学样板/高中化学.html` — 只读质量基准（多科护栏按这个路径登记它，不参与改名）。
- 交付物在 `课件/<学段>-<学科>-<课题>.html`；路径只由 `toolkit/bench/subjects.cjs` 的 ARTIFACT()/ARTIFACT_NAME() 派生。
- `output/build/*` shared app files — patched **through** `build.cjs` string replacements,
  never edited in place (other subjects read them).

## Files to create in `output/<subject>-rebuild/`

| File | Copy from | What is subject-specific |
|---|---|---|
| `baseline.json` | chemistry (41 sha256) | nothing — take it as-is, verify before first write |
| `build.cjs` | chemistry | esbuild entry list, `<subject>.css` include, app patches (exposure, pixelRatio, fog, env, post, run-row move, template inserts), lesson-data overrides, output path `课件/<学段>-<学科>-<课题>.html`, `evidence/manifest.json` |
| `render-entry.js` | chemistry | post chain: chemistry = SSAO+bloom; Chinese = bloom-only night pipeline. Pick per subject's lighting |
| `scene.js` | none (write fresh) | `window.buildScene({THREE,root,label,scenario,scene,sun,hemi})` → `{targets,setStage,update}` |
| kit module (`river-kit.js`, `industrial.js`, …) | none | procedural canvas textures, material set, reusable props, sky/water/environment builders |
| `<subject>.css` | `refine.css` + own | subject signature UI, vignette, serif/formula styling, responsive tweaks |
| `serve.cjs` | chemistry | own port, `Cache-Control: no-store`, points at `课件/<新名>.html` |
| `capture.cjs` | chemistry | stage count, tag, viewport 1440×1080 + 390×844, waits ≥1.5s per stage |
| `capture-old.cjs` | new (5 lines) | file:// screenshots of `交付/高中X.html` for the contact sheet |
| `<subject>.test.cjs` | chemistry `sample.test.cjs` | vm-run scene; assert targets==stages, finite matrices/vertices, mesh count, control→uniform effects, per-stage prop visibility |
| `verify.cjs` | chemistry | subject h1 text, stage count, signature UI state, controls→metrics, labels, mobile, orbit/wheel/reset, **audio (spy `AudioContext`: ≥4 real `oscillator.start` with `ctx.state==='running'`, and 0 before the toggle is on)**, `errors===[]`, `external===[]`, 41 hashes |
| `perf.cjs` | chemistry | "old" side = `交付/高中X.html` of the same subject |
| `manifest.cjs` | new | deliverable bytes+sha256, functional+perf JSON, evidence list, `knownLimits` |
| `density-log.cjs` | new | appends this build's measured visible-region edge density (read live from `acceptance/visual-audit.json`, artifact sha computed) to `evidence/density-passes.json` — one row per enrichment pass, so gate 6's "two numbers" stay checkable instead of becoming prose |
| `output/audio-probe.cjs` | new | any artifact: spies on `AudioContext`, enables 音效, drives stage/run/reset and reports real `oscillator.start` count + `ctx.state`. Runs without a GPU-bound measurement in flight; use it as the library-wide gate when the shared cue changes |
| `output/batch-audio-library.cjs` | new | rebuild every registered subject after a shared-app change. Its first gate is byte-diff: the artifact must differ *only* inside `beep()`, else it restores the backup and stops — that is what keeps "just a volume tweak" from smuggling in source drift |

## Shared-app patch anchors worth knowing (from `output/build/app.js`)

- `const desired={target:new T.Vector3(0,4,0),radius:39,...}` — initial framing; replace
  both occurrences (`app=app.replaceAll`).
- `model=window.buildScene({THREE:T,root,label:addLabel,scenario:key});` — inject extra
  args (`scene,sun,hemi`). Never leave debug globals in the shipped build.
- `renderer.render(scene,camera)` → `post.render()` (`replaceAll`).
- `renderer.setSize(w,h,false);camera.aspect=w/h` — resize hook; this is where the run-row
  is relocated per breakpoint and where `post.resize` goes.
- `const fit=innerWidth<=700&&innerHeight>innerWidth?Math.max(1,1.28/camera.aspect):1` —
  mobile zoom-out; override for your subject (Chinese uses `0.9`).
- `camera.lookAt(view.target);` — add a mobile vertical offset here so the subject is not
  hidden behind the bottom sheet.
- `labels.push({anchor,el,stage,variant})` — add `fullText`/size caching fields so label
  layout does not re-measure every frame.
- `updateFeedback();updateRun();if(document.hidden)` — per-stage UI hook (hide `#feedback`
  on stage 0, hide `.scene-label.detail`, light the subject's signature element).
- `$('formula-title').textContent=base.id==='chemistry'…` — add your subject's heading
  (Chinese: 原文与赏析).

Every one of these must be asserted: `build.cjs` throws `Missing anchor: …` when a literal
stops matching, and after a successful build grep the produced HTML for the new literal.

## Command order

```bash
cd output/<subject>-rebuild
node -e "…verify 41 baseline hashes…"        # before first write
node build.cjs                                # emits 课件/<学段>-<学科>-<课题>.html
node serve.cjs &                              # background, own port, no-store
node capture.cjs v1
node --test <subject>.test.cjs
node verify.cjs
node perf.cjs
node capture-old.cjs                          # before-* frames of the old file
node manifest.cjs
```

Kill `serve.cjs` when the subject is delivered.

## Evidence set expected at delivery

`final-overview.png`, `final-stage-1..N.png`, `final-mobile.png`, `verified-mobile.png`,
`before-overview.png`, `before-stage-<k>.png`, `改造前后对照.png`,
`functional-verification.json`, `performance-*.json`, `manifest.json`,
`review-manifest.json`, plus the versioned `vN-*` iterations that show the loop.
