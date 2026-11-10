# Visual diagnosis snippets (throwaway, revert after)

All three run against the local preview server (`node serve.cjs`, `Cache-Control: no-store`)
or a `file://` load, using the Playwright bundled in `output/build/node_modules`.
`lessonApp` is exposed by the shared app as `{state,scene,camera,renderer}` — you do not
need debug globals for any of this.

## 1. Is the object actually on screen? (projection)

Use when a prop "isn't visible", a label hides, or a stage "looks empty". Print pixels,
not angles — the panel and `setViewOffset` make mental math wrong.

```js
const r = await page.evaluate(() => {
  const cam = lessonApp.camera, out = [];
  for (const [x, y, z] of [[-2.9, 0, 5.2], [2.7, 0, 6.1]]) {   // candidate world points
    const v = new THREE.Vector3(x, y, z).project(cam);
    out.push({ world: [x, y, z], px: Math.round((v.x * .5 + .5) * innerWidth),
               py: Math.round((-v.y * .5 + .5) * innerHeight) });
  }
  return { out, fov: cam.fov, aspect: cam.aspect, offset: cam.view && [cam.view.offsetX, cam.view.offsetY] };
});
```

Sweep a grid (`for z … for x …`) and keep only points whose pixel lands in the band you
want (e.g. `px<950 && py>720 && py<1050` = desktop lower-left, clear of the panel). This
is how invisible foreground reeds became "39° off-axis in a 27° half-FOV", and how the
moon falling outside the overview was found.

## 2. Which object owns this bad pixel? (raycast)

Use when a shape/color in the screenshot cannot be explained. Depth order in your head is
not reliable; the first hit is the truth.

```js
const hits = await page.evaluate(() => {
  const cam = lessonApp.camera, rc = new THREE.Raycaster(), res = [];
  for (const [px, py] of [[520, 520], [650, 500]]) {            // suspicious pixels
    rc.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, -(py / innerHeight * 2 - 1)), cam);
    res.push(rc.intersectObjects(lessonApp.scene.children, true).slice(0, 4).map(h => ({
      geo: h.object.geometry && h.object.geometry.type, mat: h.object.material && h.object.material.type,
      color: h.object.material && h.object.material.color && h.object.material.color.getHexString(),
      vertexColors: h.object.material && h.object.material.vertexColors,
      point: h.point.toArray().map(v => +v.toFixed(2)),
      name: h.object.name, parent: h.object.parent && h.object.parent.type })));
  }
  return res;
});
```

Pair it with hiding suspects (`o.visible = false` for a class of meshes) and one screenshot
per hypothesis.

## 3. Colors or lighting? (unlit bisect)

Use when a surface is the wrong brightness. Render it unlit: if the artifact disappears,
the albedo is fine and the *lighting term* is guilty.

```js
await page.evaluate(() => {
  window.__suspects = [];
  lessonApp.scene.traverse(o => {
    if (o.material && o.material.vertexColors) {
      window.__suspects.push(o);
      o.material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    }
  });
});
await page.screenshot({ path: 'evidence/diag-unlit.png' });
```

Reading `diag-unlit.png`: correct hue but no bright bands ⇒ lighting. Confirmed causes and
fixes found this way:

| Symptom | Real cause | Fix that worked |
|---|---|---|
| Pale blue-white bands on a dark rock wall, sharp polygon edges | grazing-angle Fresnel sheen of a rough dielectric (`MeshStandard`, `roughness .92`) under a strong moon directional | `MeshPhysicalMaterial` + `specularIntensity: 0` (env/bump/palette changes did nothing) |
| Cliff goes near-black after switching to `MeshLambert` | vertex colors are already dark; Lambert removes ambient/specular entirely | keep physical + `specularIntensity 0` and lighten the palette instead |
| Figure's chest shows a white folded-paper wedge | `sheen: 1` on `MeshPhysicalMaterial` cloth + `side: DoubleSide` | `sheen ≈ .3`, `sheenRoughness ≈ .85`, drop `DoubleSide` on closed garments |
| Glowing orbs floating with no lamp attached | lantern halo sprites oversized relative to their body | halo scale `≈ .9 × lantern scale`, opacity `≈ .32` |
| Scene sepia at "night" | palette mixed with a linear `(hour-18)/6` ramp | add a separate `smoothstep(hour, 18, 19.7)` night mix for sky/fog/deep/moon |

## 4. Prove the edit landed

`build.cjs` patches the shared app by string replacement. A stale anchor keeps the old
value and *silently succeeds*. After every build:

```bash
grep -c "<the new literal you expect>" ../../课件/<学段>-<学科>-<课题>.html
```

and for camera/scene data, grep the source you edited rather than trusting the diff. When
an anchor must exist, make `build.cjs` throw (`Missing anchor: …`) instead of continuing.

## 5. Contact sheet (before/after)

```python
from PIL import Image, ImageDraw, ImageFont   # msyh.ttc / msyhbd.ttc exist on Windows
# paste old-vs-new stage pairs at 0.5 scale, label each column, save 改造前后对照.png
```

Always read the produced PNGs yourself with the image tool. A screenshot you did not look
at is not evidence, and a screenshot taken <1.5 s after a stage click is mid-camera-damping.
