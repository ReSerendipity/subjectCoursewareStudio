/* Industrial surroundings only. The process installation owns x[-15,15], z[-6,7]. */
(function () {
  'use strict';

  window.buildEnvironment = function ({ THREE, scene }) {
    const group = new THREE.Group();
    group.name = 'factory-environment';
    const TAU = Math.PI * 2;
    const textures = new Set();
    const geometries = new Set();
    const materials = new Set();
    const batches = new Map();
    const Y = new THREE.Vector3(0, 1, 0);

    function seeded(seed) {
      return function () {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    const random = seeded(0x41304);
    const range = (a, b) => a + (b - a) * random();
    function geometry(value) { geometries.add(value); return value; }
    function material(options) {
      const value = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.86, metalness: 0.02, fog: true }, options));
      materials.add(value);
      return value;
    }

    // Canvas is optional: actual THREE can construct the complete site in Node.
    // Texture RNGs are independent of layout RNG so document availability cannot move buildings.
    function canvasTexture(width, height, seed, paint, repeatX, repeatY) {
      if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
      let canvas, ctx;
      try {
        canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        ctx = canvas.getContext('2d');
      } catch (_) { return null; }
      if (!ctx) return null;
      paint(ctx, width, height, seeded(seed));
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.LinearFilter;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.generateMipmaps = true;
      texture.anisotropy = 8;
      if (repeatX !== undefined) {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(repeatX, repeatY);
      }
      textures.add(texture);
      return texture;
    }
    function mineral(base, contrast, stains, cracks) {
      return function (ctx, w, h, rng) {
        const pixels = ctx.createImageData(w, h);
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const broad = Math.sin(x / 81) * Math.cos(y / 57) * 2 + Math.sin((x + y) / 37);
            const noise = (rng() - 0.5) * contrast + broad;
            pixels.data[i] = base[0] + noise;
            pixels.data[i + 1] = base[1] + noise;
            pixels.data[i + 2] = base[2] + noise;
            pixels.data[i + 3] = 255;
          }
        }
        ctx.putImageData(pixels, 0, 0);
        for (let i = 0; i < stains; i++) {
          const x = rng() * w, y = rng() * h, radius = 12 + rng() * 100;
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
          gradient.addColorStop(0, 'rgba(39,33,24,0.09)');
          gradient.addColorStop(1, 'rgba(39,33,24,0)');
          ctx.fillStyle = gradient;
          ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        }
        for (let i = 0; i < cracks; i++) {
          let x = rng() * w, y = rng() * h;
          ctx.strokeStyle = 'rgba(26,27,27,0.22)';
          ctx.lineWidth = 0.6 + rng() * 0.8;
          ctx.beginPath();
          ctx.moveTo(x, y);
          for (let j = 0; j < 7; j++) { x += rng() * 28 - 10; y += rng() * 34; ctx.lineTo(x, y); }
          ctx.stroke();
        }
      };
    }
    const concreteMap = canvasTexture(1024, 1024, 13, function (ctx, w, h, rng) {
      mineral([213, 212, 203], 13, 85, 8)(ctx, w, h, rng);
      // Fine runoff streaking and a dirtier plinth; never large pixel-noise blocks.
      for (let i = 0; i < 220; i++) {
        const x = rng() * w, length = 30 + rng() * 700;
        const gradient = ctx.createLinearGradient(x, 0, x, length);
        gradient.addColorStop(0, 'rgba(53,50,40,0.12)');
        gradient.addColorStop(1, 'rgba(53,50,40,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x, 0, 1 + rng() * 4, length);
      }
      const base = ctx.createLinearGradient(0, h * 0.8, 0, h);
      base.addColorStop(0, 'rgba(60,62,48,0)');
      base.addColorStop(1, 'rgba(60,62,48,0.16)');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
    }, 1, 1);
    const asphaltMap = canvasTexture(1024, 1024, 35, mineral([65, 69, 70], 20, 70, 15), 18, 1);
    const groundMap = canvasTexture(1024, 1024, 81, mineral([135, 136, 126], 22, 120, 12), 1, 1);
    const roofMap = canvasTexture(1024, 1024, 57, function (ctx, w, h, rng) {
      mineral([136, 157, 170], 8, 65, 0)(ctx, w, h, rng);
      for (let x = 0; x < w; x += 20) {
        ctx.fillStyle = 'rgba(28,42,52,0.24)'; ctx.fillRect(x, 0, 2, h);
        ctx.fillStyle = 'rgba(235,244,246,0.18)'; ctx.fillRect(x + 3, 0, 2, h);
      }
      for (let y = 48; y < h; y += 220) {
        ctx.fillStyle = 'rgba(40,45,48,0.3)'; ctx.fillRect(0, y, w, 1);
        for (let x = 8; x < w; x += 40) {
          ctx.fillStyle = 'rgba(31,34,35,0.55)'; ctx.fillRect(x, y - 2, 2, 3);
        }
      }
    }, 1, 1);
    const fenceMap = canvasTexture(256, 256, 90, function (ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      for (let shift = -w; shift <= w; shift += w) {
        ctx.beginPath();
        ctx.moveTo(shift, 0); ctx.lineTo(shift + w, h);
        ctx.moveTo(shift + w, 0); ctx.lineTo(shift, h);
        ctx.strokeStyle = 'rgba(37,47,48,0.9)'; ctx.lineWidth = 7; ctx.stroke();
        ctx.strokeStyle = 'rgba(158,167,166,0.95)'; ctx.lineWidth = 3; ctx.stroke();
      }
    }, 14, 7);
    const oilMap = canvasTexture(512, 512, 916, function (ctx, w, h, rng) {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 34; i++) {
        const x = w * (0.3 + rng() * 0.4), y = h * (0.3 + rng() * 0.4), r = 15 + rng() * 110;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
        gradient.addColorStop(0, 'rgba(22,26,24,0.16)');
        gradient.addColorStop(1, 'rgba(22,26,24,0)');
        ctx.fillStyle = gradient; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    });

    const mat = {
      ground: material({ color: 0xb2b1a7, map: groundMap }),
      asphalt: material({ color: 0xc0c2c3, map: asphaltMap, roughness: 0.97 }),
      pavement: material({ color: 0xa9aba5, map: concreteMap }),
      wall: material({ color: 0xf0f0e9, map: concreteMap }),
      factory: material({ color: 0xd9dedb, map: concreteMap }),
      skirt: material({ color: 0x7c817d, map: concreteMap }),
      roof: material({ color: 0x718995, map: roofMap, metalness: 0.35, roughness: 0.76 }),
      roofDark: material({ color: 0x677477, map: roofMap, metalness: 0.25 }),
      steel: material({ color: 0x7d898a, metalness: 0.65, roughness: 0.59 }),
      darkSteel: material({ color: 0x394747, metalness: 0.5, roughness: 0.72 }),
      trim: material({ color: 0xbfc5c2, metalness: 0.32 }),
      glass: material({ color: 0x263c49, metalness: 0.32, roughness: 0.35 }),
      door: material({ color: 0x345569, metalness: 0.35 }),
      black: material({ color: 0x22292a }),
      marking: material({ color: 0xc6c4ad, roughness: 0.92 }),
      yellow: material({ color: 0xb5a158, roughness: 0.88 }),
      brick: material({ color: 0x765045, map: concreteMap }),
      tank: material({ color: 0xc5cbca, metalness: 0.45, roughness: 0.61, map: concreteMap }),
      chimney: material({ color: 0xb9b9af, map: concreteMap }),
      red: material({ color: 0x845047, roughness: 0.85 }),
      car: material({ color: 0xffffff, metalness: 0.4, roughness: 0.45 }),
      light: material({ color: 0xd8d5b3, emissive: 0x928b56, emissiveIntensity: 0.16 }),
      grass: material({ color: 0x616c50, map: groundMap }),
      bark: material({ color: 0x4b4940 }),
      hills: material({ color: 0x738074, roughness: 1, vertexColors: true })
    };
    const box = geometry(new THREE.BoxGeometry(1, 1, 1));
    const cylinder = geometry(new THREE.CylinderGeometry(1, 1, 1, 12));
    const thinRod = geometry(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true));
    const pipeRod = geometry(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true));
    const tankCylinder = geometry(new THREE.CylinderGeometry(1, 1, 1, 28));
    const cone = geometry(new THREE.CylinderGeometry(0.65, 1, 1, 16));
    const dome = geometry(new THREE.SphereGeometry(1, 24, 8, 0, TAU, 0, Math.PI / 2));
    const plane = geometry(new THREE.PlaneGeometry(1, 1));
    const carCabin = geometry(new THREE.BoxGeometry(1, 1, 1));
    const cabinVertices = carCabin.attributes.position;
    for (let i = 0; i < cabinVertices.count; i++) {
      if (cabinVertices.getY(i) > 0) {
        cabinVertices.setX(i, cabinVertices.getX(i) * 0.88);
        cabinVertices.setZ(i, cabinVertices.getZ(i) * (cabinVertices.getZ(i) > 0 ? 0.64 : 0.82));
      }
    }
    carCabin.computeVertexNormals();
    const ring = geometry(new THREE.TorusGeometry(1, 0.035, 4, 20));
    const gable = geometry(new THREE.BufferGeometry());
    gable.setAttribute('position', new THREE.Float32BufferAttribute([
      -0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 1, 0,
      0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 1, 0
    ], 3));
    gable.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1], 2));
    gable.setIndex([0, 1, 2, 3, 5, 4, 0, 3, 4, 0, 4, 1, 1, 4, 5, 1, 5, 2, 0, 2, 5, 0, 5, 3]);
    gable.computeVertexNormals();
    const transform = new THREE.Object3D();

    function add(name, geo, surface, position, scale, rotation, color) {
      let batch = batches.get(name);
      if (!batch) {
        batch = { geo, surface, entries: [] };
        batches.set(name, batch);
      }
      transform.position.set(position[0], position[1], position[2]);
      transform.scale.set(scale[0], scale[1], scale[2]);
      if (rotation && rotation.isQuaternion) transform.quaternion.copy(rotation);
      else transform.rotation.set(rotation ? rotation[0] : 0, rotation ? rotation[1] : 0, rotation ? rotation[2] : 0);
      transform.updateMatrix();
      batch.entries.push({ matrix: transform.matrix.clone(), color: color === undefined ? 0xffffff : color });
    }
    function block(name, surface, x, y, z, w, h, d, yaw, color) {
      add(name, box, surface, [x, y, z], [w, h, d], [0, yaw || 0, 0], color);
    }
    function rod(name, surface, from, to, radius) {
      const start = new THREE.Vector3(...from), end = new THREE.Vector3(...to);
      const direction = end.clone().sub(start);
      const length = direction.length();
      if (length < 0.00001) return;
      const rotation = new THREE.Quaternion().setFromUnitVectors(Y, direction.multiplyScalar(1 / length));
      add(name, radius <= 0.075 ? thinRod : pipeRod, surface, start.add(end).multiplyScalar(0.5).toArray(), [radius, length, radius], rotation);
    }
    function mesh(name, geo, surface) {
      const value = new THREE.Mesh(geo, surface);
      value.name = name;
      value.receiveShadow = true;
      group.add(value);
      return value;
    }

    // A continuous 200 m site, not a raised platform. Four joined parcels leave the process floor untouched.
    const groundPositions = [], groundUVs = [], groundIndices = [];
    function groundParcel(x0, z0, x1, z1) {
      const n = groundPositions.length / 3;
      groundPositions.push(x0, -0.085, z0, x0, -0.085, z1, x1, -0.085, z1, x1, -0.085, z0);
      groundUVs.push(x0 / 8, z0 / 8, x0 / 8, z1 / 8, x1 / 8, z1 / 8, x1 / 8, z0 / 8);
      groundIndices.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
    groundParcel(-100, -100, 100, -6.15);
    groundParcel(-100, 7.15, 100, 100);
    groundParcel(-100, -6.15, -15.15, 7.15);
    groundParcel(15.15, -6.15, 100, 7.15);
    const ground = geometry(new THREE.BufferGeometry());
    ground.setAttribute('position', new THREE.Float32BufferAttribute(groundPositions, 3));
    ground.setAttribute('uv', new THREE.Float32BufferAttribute(groundUVs, 2));
    ground.setIndex(groundIndices);
    ground.computeVertexNormals();
    mesh('site-ground', ground, mat.ground);

    function road(x, z, width, depth, yaw) {
      block('site-roads', mat.asphalt, x, -0.034, z, width, 0.052, depth, yaw);
    }
    road(0, 13.5, 196, 5);
    road(0, -11, 196, 4.4);
    road(0, -32.3, 196, 4.8);
    road(0, -55, 196, 5.6);
    road(0, 37, 196, 5.4);
    road(-33.5, -28, 5, 86);
    road(33.5, -28, 5, 86);
    road(-63, -23, 5, 100);
    road(63, -23, 5, 100);
    road(0, 27.1, 115, 2.7);
    for (const z of [10.79, 16.21, -8.6, -13.4, 34.1, 39.9]) {
      block('road-curbs', mat.pavement, 0, 0.07, z, 194, 0.16, 0.22);
    }
    block('site-sidewalks', mat.pavement, 0, 0.025, 10.02, 194, 0.12, 1.3);
    block('site-sidewalks', mat.pavement, 0, 0.025, 16.69, 194, 0.12, 0.72);
    for (let x = -96; x < 97; x += 4.6) {
      block('road-center-dashes', mat.marking, x, 0.003, 13.5, 2.35, 0.012, 0.095);
      block('road-center-dashes', mat.marking, x, 0.003, -11, 2.1, 0.012, 0.085);
      block('road-center-dashes', mat.marking, x, 0.003, 37, 2.1, 0.012, 0.085);
      for (const z of [11.18, 15.82]) block('road-edge-lines', mat.marking, x, 0.002, z, 4.6, 0.01, 0.065);
    }
    for (let z = -68; z < 10; z += 4.8) {
      for (const x of [-33.5, 33.5]) block('road-center-dashes', mat.marking, x, 0.003, z, 0.09, 0.012, 2.5);
    }
    for (let x = -80; x < 80; x += 2.4) {
      block('sidewalk-expansion-joints', mat.skirt, x, 0.089, 10.02, 0.025, 0.009, 1.3);
    }
    for (const z of [9.1, 17.2]) {
      block('drainage-trenches', mat.black, 0, -0.005, z, 120, 0.045, 0.3);
      for (let x = -59.8; x < 60; x += 0.32) {
        block('drainage-grates', mat.steel, x, 0.024, z, 0.055, 0.035, 0.31);
      }
      block('drainage-edges', mat.steel, 0, 0.027, z - 0.16, 120, 0.03, 0.032);
      block('drainage-edges', mat.steel, 0, 0.027, z + 0.16, 120, 0.03, 0.032);
    }
    for (let i = 0; i < 9; i++) {
      const x = -46 + i * 11.8;
      add('utility-manhole-covers', cylinder, mat.darkSteel, [x, 0.007, 12], [0.26, 0.023, 0.26]);
      for (let j = -2; j <= 2; j++) block('manhole-grate-slots', mat.black, x + j * 0.07, 0.021, 12, 0.023, 0.008, 0.3);
    }
    for (const x of [-28.5, 28.5]) {
      for (let z = 11.5; z < 16; z += 0.65) block('pedestrian-crossing', mat.marking, x, 0.007, z, 1.7, 0.014, 0.32);
    }
    if (oilMap) {
      const oil = material({ map: oilMap, color: 0xffffff, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
      for (let i = 0; i < 26; i++) {
        // Separate RNG maintains matching geometry between canvas/no-canvas environments.
        const rng = seeded(560 + i);
        add('asphalt-oil-weathering', plane, oil, [-54 + rng() * 108, 0.012, i % 2 ? 18.8 : -28.5], [1 + rng() * 2.5, 1.4 + rng() * 1.8, 1], [-Math.PI / 2, 0, rng() * TAU]);
      }
    }

    function building(x, z, w, d, h, yaw, variant, background) {
      const cos = Math.cos(yaw), sin = Math.sin(yaw);
      const baseRotation = new THREE.Quaternion().setFromAxisAngle(Y, yaw);
      const surface = background ? mat.factory : mat.wall;
      const prefix = background ? 'factory' : 'workshop';
      function part(name, geo, m, px, py, pz, sx, sy, sz, rx, rz, tint) {
        const rotation = baseRotation.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, 0, rz || 0)));
        add(name, geo, m, [x + px * cos + pz * sin, py, z - px * sin + pz * cos], [sx, sy, sz], rotation, tint);
      }
      const tint = new THREE.Color().setHSL(0.12, 0.025, 0.86 + (variant % 4) * 0.035);
      part(prefix + '-walls', box, surface, 0, h / 2, 0, w, h, d, 0, 0, tint);
      part('building-foundations', box, mat.skirt, 0, 0.13, 0, w + 0.16, 0.26, d + 0.16);
      part('building-plinths', box, mat.skirt, 0, 0.36, d / 2 + 0.014, w, 0.32, 0.035);
      const pitch = variant % 3 === 0 ? 0.025 : 0.13;
      part('building-gables', gable, mat.wall, 0, h, 0, w, 0.12 + d * Math.tan(pitch) / 2, d);
      for (const side of [-1, 1]) {
        part(variant % 4 === 0 ? 'corrugated-workshop-roofs-dark' : 'corrugated-workshop-roofs', box, variant % 4 === 0 ? mat.roofDark : mat.roof, 0, h + 0.12 + d * Math.tan(pitch) / 4, side * d / 4, w + 0.5, 0.105, (d / 2 + 0.22) / Math.cos(pitch), side * pitch);
        part('roof-gutters', box, mat.darkSteel, 0, h + 0.03, side * (d / 2 + 0.16), w + 0.43, 0.1, 0.1);
        for (const end of [-1, 1]) {
          part('rainwater-downpipes', cylinder, mat.steel, end * (w / 2 - 0.12), h / 2, side * (d / 2 + 0.14), 0.055, h, 0.055);
        }
      }
      part('roof-ridge-caps', box, mat.trim, 0, h + 0.22 + d * Math.tan(pitch) / 2, 0, w + 0.53, 0.1, 0.14);
      const bays = Math.floor(w / 0.93);
      const windowY = background ? h - 1.1 : 1.91;
      for (const side of [-1, 1]) {
        for (let i = 0; i < bays; i++) {
          const wx = (i - (bays - 1) / 2) * 0.91;
          part('window-surrounds', box, mat.trim, wx, windowY, side * (d / 2 + 0.025), 0.83, 0.66, 0.07);
          part(prefix + '-windows', box, mat.glass, wx, windowY, side * (d / 2 + 0.068), 0.69, 0.49, 0.027, 0, 0, new THREE.Color().setRGB(0.73 + (i % 4) * 0.07, 0.8 + (i % 3) * 0.05, 0.88));
          part('window-mullions', box, mat.trim, wx, windowY, side * (d / 2 + 0.088), 0.035, 0.51, 0.03);
          if (i % 4 === 1) part('window-mullions', box, mat.trim, wx, windowY + 0.08, side * (d / 2 + 0.09), 0.69, 0.03, 0.035);
        }
        part('ribbon-window-sills', box, mat.trim, 0, windowY - 0.4, side * (d / 2 + 0.075), w - 0.35, 0.065, 0.16);
      }
      for (let px = -w / 2 + 0.17; px < w / 2; px += 3.2) {
        part('wall-pilasters', box, mat.pavement, px, h / 2, d / 2 + 0.038, 0.14, h, 0.13);
      }
      part('industrial-service-doors', box, mat.door, -w * 0.34, 0.88, d / 2 + 0.068, 0.88, 1.74, 0.065);
      part('door-handles', box, mat.trim, -w * 0.34 + 0.3, 0.86, d / 2 + 0.115, 0.035, 0.18, 0.04);
      part('door-canopies', box, mat.roofDark, -w * 0.34, 1.9, d / 2 + 0.24, 1.22, 0.08, 0.64);
      const loadingX = w * 0.3;
      part('loading-door-surrounds', box, mat.trim, loadingX, 0.99, d / 2 + 0.095, 1.98, 1.98, 0.06);
      part('loading-shutters', box, mat.door, loadingX, 0.96, d / 2 + 0.14, 1.77, 1.87, 0.05);
      for (let level = 0.15; level < 1.9; level += 0.13) part('shutter-horizontal-slats', box, mat.steel, loadingX, level, d / 2 + 0.174, 1.75, 0.026, 0.019);
      part('building-identification-plates', box, mat.door, -0.6, h - 0.19, d / 2 + 0.065, 1.48, 0.24, 0.04);
      for (let mark = 0; mark < 5; mark++) part('identification-plate-strokes', box, mat.trim, -1.08 + mark * 0.22, h - 0.19, d / 2 + 0.089, 0.105, 0.035 + (mark % 2) * 0.075, 0.008);
      // Roof equipment has curbs, louvered intake faces, visible fan wells and duct runs.
      const roofY = h + 0.25 + d * Math.tan(pitch) / 2;
      const acX = -w * 0.18;
      part('rooftop-ac-curbs', box, mat.darkSteel, acX, roofY + 0.06, -0.3, 1.58, 0.16, 1.12);
      part('rooftop-ac-units', box, mat.trim, acX, roofY + 0.43, -0.3, 1.42, 0.65, 1.01);
      part('rooftop-ac-grilles', box, mat.black, acX, roofY + 0.45, 0.214, 1.24, 0.45, 0.022);
      for (let slat = 0; slat < 8; slat++) part('ac-louver-blades', box, mat.steel, acX - 0.53 + slat * 0.15, roofY + 0.45, 0.236, 0.026, 0.43, 0.026);
      for (const fx of [-0.35, 0.35]) {
        part('ac-fan-wells', cylinder, mat.black, acX + fx, roofY + 0.766, -0.3, 0.24, 0.028, 0.24);
        for (let blade = 0; blade < 3; blade++) {
          const angle = blade * Math.PI / 3;
          const q = baseRotation.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y, angle));
          add('ac-fan-guards', box, mat.steel, [x + (acX + fx) * cos - 0.3 * sin, roofY + 0.79, z - (acX + fx) * sin - 0.3 * cos], [0.42, 0.02, 0.025], q);
        }
      }
      part('rooftop-ductwork', box, mat.steel, acX - 1.06, roofY + 0.19, -0.3, 0.72, 0.34, 0.42);
      for (const vx of [w * 0.13, w * 0.36]) {
        part('roof-vent-flashings', box, mat.darkSteel, vx, roofY - 0.04, 0.3, 0.7, 0.09, 0.7);
        part('roof-vent-stacks', cylinder, mat.steel, vx, roofY + 0.23, 0.3, 0.19, 0.54, 0.19);
        part('roof-vent-hoods', cone, mat.trim, vx, roofY + 0.53, 0.3, 0.32, 0.16, 0.32);
      }
      if (background) {
        for (let i = -1; i <= 1; i++) {
          part('factory-roof-monitors', box, mat.roofDark, i * w * 0.26, roofY + 0.38, -d * 0.22, w * 0.2, 0.62, 1.3);
          part('factory-monitor-glazing', box, mat.glass, i * w * 0.26, roofY + 0.4, -d * 0.22 + 0.66, w * 0.18, 0.39, 0.035);
        }
        part('factory-brick-annexes', box, mat.brick, w / 2 + 1.2, 1.3, -0.8, 2.35, 2.6, d * 0.55);
      }
    }
    // Low, full-sized foreground service buildings; gaps and roof variety avoid a row of identical cubes.
    const nearBuildings = [
      [-49, 23, 10, 5, 2.7, 0], [-37.5, 23.4, 9.2, 5.6, 2.65, 0],
      [-22.8, 23, 10.2, 5, 2.7, 0], [-10.7, 23.3, 10, 5.3, 2.8, 0],
      [1.2, 23, 10.6, 5, 2.7, 0], [13.7, 23.5, 10, 5.7, 2.75, 0],
      [25.6, 23.2, 9.4, 5.2, 2.6, 0], [41, 23, 11, 5, 2.8, 0], [53.5, 23.6, 9.1, 5, 2.7, 0],
      [-46, 31.8, 16, 5.2, 2.85, 0], [-25.4, 31.8, 17, 5.2, 2.8, 0],
      [-5.5, 31.6, 16, 5, 2.7, 0], [15, 31.8, 17, 5.1, 2.9, 0], [43, 32, 18, 5.4, 2.8, 0],
      [-22.6, 1, 10, 5.4, 2.7, Math.PI / 2], [22.6, 1.3, 10, 5.2, 2.7, Math.PI / 2],
      [-23, -18.8, 10, 5.2, 2.7, 0], [23, -18.4, 10, 5.2, 2.75, 0]
    ];
    nearBuildings.forEach((b, i) => building(...b, i, false));
    const factories = [
      [-49, -22.8, 17, 9, 4.2], [-8.5, -21.2, 14.5, 8.8, 4.3], [9, -22, 12, 10, 4.8], [46, -22.5, 18, 9.5, 4.1],
      [-46, -44.2, 21, 12, 5.6], [-19, -44.3, 18, 12, 4.6], [15, -44.3, 23, 12, 5.3], [48, -44, 19, 11, 4.8],
      [-78, -24, 18, 18, 5.4], [78, -24, 18, 18, 5.2], [-81, 3, 20, 12, 4.2], [79, 3, 19, 12, 4.8]
    ];
    factories.forEach((b, i) => building(...b, 0, i + 3, true));

    // Parking lanes, service vehicles and safety furniture provide human scale.
    for (const offset of [-52, 34]) {
      block('parking-aprons', mat.asphalt, offset + 8.5, -0.012, 18.94, 21, 0.06, 3.62);
      for (let i = 0; i <= 8; i++) block('parking-bay-lines', mat.marking, offset + i * 2.5, 0.025, 18.9, 0.065, 0.012, 3.35);
      block('parking-bay-lines', mat.marking, offset + 10, 0.025, 20.58, 20, 0.012, 0.065);
    }
    function car(x, z, yaw, tint, van) {
      const cos = Math.cos(yaw), sin = Math.sin(yaw);
      function part(name, geo, m, px, py, pz, sx, sy, sz, rotZ, color) {
        const q = new THREE.Quaternion().setFromAxisAngle(Y, yaw).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rotZ || 0)));
        add(name, geo, m, [x + px * cos + pz * sin, py, z - px * sin + pz * cos], [sx, sy, sz], q, color);
      }
      part('parked-cars', box, mat.car, 0, 0.55, 0, 1.45, 0.47, 3.15, 0, tint);
      part('car-window-cabins', carCabin, mat.glass, 0, van ? 1.1 : 0.95, -0.12, 1.27, van ? 0.76 : 0.52, van ? 2.1 : 1.55);
      part('car-roof-panels', box, mat.car, 0, van ? 1.51 : 1.235, -0.2, 1.14, 0.075, van ? 1.56 : 1.16, 0, tint);
      part('car-bonnets', box, mat.car, 0, 0.81, 1.04, 1.41, 0.1, 0.95, 0, tint);
      for (const side of [-1, 1]) {
        part('car-window-pillars', box, mat.car, side * 0.649, 1.02, -0.25, 0.042, 0.52, 0.065, 0, tint);
        part('car-door-handles', box, mat.trim, side * 0.737, 0.73, -0.26, 0.035, 0.035, 0.18);
        part('car-wing-mirrors', box, mat.car, side * 0.81, 0.93, 0.57, 0.2, 0.11, 0.14, 0, tint);
        for (const axle of [-0.99, 0.99]) {
          part('vehicle-tires', cylinder, mat.black, side * 0.719, 0.31, axle, 0.278, 0.18, 0.278, Math.PI / 2);
          part('vehicle-wheel-hubs', cylinder, mat.steel, side * 0.817, 0.31, axle, 0.15, 0.019, 0.15, Math.PI / 2);
        }
        part('vehicle-headlamps', box, mat.light, side * 0.48, 0.63, 1.584, 0.29, 0.15, 0.028);
        part('vehicle-tail-lights', box, mat.red, side * 0.53, 0.65, -1.586, 0.23, 0.17, 0.028);
      }
      for (const end of [-1, 1]) {
        part('vehicle-bumpers', box, mat.darkSteel, 0, 0.44, end * 1.59, 1.3, 0.11, 0.08);
        part('vehicle-license-plates', box, mat.trim, 0, 0.56, end * 1.606, 0.3, 0.095, 0.016);
      }
    }
    const carColors = [0xbcc1b9, 0x425c6e, 0x7a514a, 0x565f60, 0xc8c8bf, 0x64776e];
    for (let i = 0; i < 13; i++) {
      const x = i < 7 ? -50.75 + i * 2.5 : 35.25 + (i - 7) * 2.5;
      car(x, 18.9, i % 3 === 0 ? Math.PI : 0, carColors[i % carColors.length], i % 6 === 0);
    }
    car(-28, -17, Math.PI / 2, 0xaeb9bd, true);
    car(28, -17, -Math.PI / 2, 0xa1aaa2, false);
    for (const x of [-28.5, -16.6, 16.6, 28.5]) {
      for (const z of [8.1, -7.3]) {
        add('safety-bollards', cylinder, mat.yellow, [x, 0.47, z], [0.085, 0.94, 0.085]);
        add('bollard-bands', cylinder, mat.black, [x, 0.61, z], [0.087, 0.18, 0.087]);
      }
    }

    // Real mesh fencing: alpha-tested diamond wire in the browser; triangulated wire fallback in Node.
    const fenceGeometry = fenceMap ? plane : geometry(new THREE.PlaneGeometry(1, 1, 14, 7));
    const fenceMaterial = material({ color: 0x939d9a, map: fenceMap, alphaTest: 0.34, side: THREE.DoubleSide, metalness: 0.45, roughness: 0.7, wireframe: !fenceMap });
    fenceMaterial.forceSinglePass = true;
    function fence(from, to, gate) {
      const dx = to[0] - from[0], dz = to[1] - from[1];
      const length = Math.hypot(dx, dz), count = Math.ceil(length / 3.1);
      const yaw = -Math.atan2(dz, dx);
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const x = from[0] + dx * t, z = from[1] + dz * t;
        if (gate && Math.abs(x) < 4.7) continue;
        add('perimeter-fence', fenceGeometry, fenceMaterial, [x, 0.94, z], [length / count, 1.65, 1], [0, yaw, 0]);
        const ax = from[0] + dx * i / count, az = from[1] + dz * i / count;
        const bx = from[0] + dx * (i + 1) / count, bz = from[1] + dz * (i + 1) / count;
        rod('fence-posts', mat.steel, [ax, 0, az], [ax, 1.91, az], 0.038);
        rod('fence-top-rails', mat.steel, [ax, 1.79, az], [bx, 1.79, bz], 0.028);
        rod('fence-bottom-rails', mat.darkSteel, [ax, 0.15, az], [bx, 0.15, bz], 0.023);
      }
      rod('fence-posts', mat.steel, [to[0], 0, to[1]], [to[0], 1.91, to[1]], 0.038);
    }
    fence([-59, 8.15], [59, 8.15], true);
    fence([-59, -60], [-59, 8.15]);
    fence([59, -60], [59, 8.15]);
    fence([-59, -60], [59, -60]);
    for (const x of [-5, 5]) {
      block('gate-foundations', mat.pavement, x, 0.22, 8.15, 0.38, 0.44, 0.38);
      rod('gate-uprights', mat.darkSteel, [x, 0.2, 8.15], [x, 2.1, 8.15], 0.062);
    }
    // Gate is slid aside rather than closing the view with an opaque barrier.
    rod('sliding-gate-track', mat.steel, [-5.2, 0.015, 8.15], [13.5, 0.015, 8.15], 0.024);

    function lamp(x, z, facing, height) {
      add('lamp-footings', cylinder, mat.pavement, [x, 0.11, z], [0.19, 0.22, 0.19]);
      rod('street-lamps', mat.steel, [x, 0.1, z], [x, height, z], 0.057);
      rod('lamp-arms', mat.steel, [x, height - 0.3, z], [x + 0.75 * facing, height + 0.15, z], 0.044);
      block('lamp-housings', mat.darkSteel, x + 0.87 * facing, height + 0.16, z, 0.58, 0.12, 0.24);
      block('lamp-diffusers', mat.light, x + 0.87 * facing, height + 0.094, z, 0.47, 0.023, 0.19);
      block('lamp-service-panels', mat.darkSteel, x, 0.67, z + 0.057, 0.11, 0.25, 0.018);
    }
    for (let x = -54; x <= 54; x += 18) { lamp(x, 10.25, 1, 4.7); lamp(x + 5, 34.8, -1, 4.8); }
    for (let z = -47; z < 0; z += 16) { lamp(-30.1, z, -1, 5.2); lamp(30.1, z, 1, 5.2); }

    // Utility pipe galleries tie the background together horizontally, independent of the central process.
    for (const z of [-29, -51]) {
      for (let x = -53; x <= 53; x += 5.3) {
        for (const depth of [-0.7, 0.7]) {
          block('pipe-rack-footings', mat.pavement, x, 0.17, z + depth, 0.6, 0.34, 0.6);
          block('pipe-rack-columns', mat.darkSteel, x, 2.03, z + depth, 0.16, 3.8, 0.16);
        }
        block('pipe-rack-crossheads', mat.steel, x, 3.9, z, 0.2, 0.22, 2.1);
        rod('pipe-rack-bracing', mat.darkSteel, [x, 0.4, z - 0.7], [x, 3.76, z + 0.7], 0.032);
        for (const side of [-1, 1]) {
          rod('pipe-rack-railings', mat.steel, [x, 3.93, z + side * 1.02], [x, 4.76, z + side * 1.02], 0.024);
        }
      }
      for (let line = 0; line < 4; line++) {
        const pz = z - 0.62 + line * 0.42;
        rod(line === 1 ? 'background-insulated-pipelines' : 'background-pipelines', line === 1 ? mat.tank : mat.steel, [-53.5, 4.09 + (line % 2) * 0.13, pz], [53.5, 4.09 + (line % 2) * 0.13, pz], line === 1 ? 0.16 : 0.105);
      }
      for (const side of [-1, 1]) {
        rod('pipe-rack-railings', mat.steel, [-53.5, 4.76, z + side * 1.02], [53.5, 4.76, z + side * 1.02], 0.028);
        rod('pipe-rack-railings', mat.steel, [-53.5, 4.38, z + side * 1.02], [53.5, 4.38, z + side * 1.02], 0.022);
      }
    }
    for (let i = 0; i < 10; i++) {
      const x = i < 5 ? -71 + (i % 3) * 4.7 : 68 + (i % 3) * 4.7;
      const z = -47 - Math.floor(i / 3) * 6.5;
      const radius = 1.65 + (i % 3) * 0.25, height = 3.7 + (i % 4) * 0.6;
      add('tank-foundation-pads', cylinder, mat.pavement, [x, 0.13, z], [radius + 0.3, 0.26, radius + 0.3]);
      add('outlying-storage-tanks', tankCylinder, mat.tank, [x, height / 2 + 0.2, z], [radius, height, radius]);
      add('storage-tank-domes', dome, mat.tank, [x, height + 0.2, z], [radius, 0.55, radius]);
      for (const level of [0.9, height * 0.6, height]) add('storage-tank-seams', ring, mat.steel, [x, level + 0.2, z], [radius + 0.012, radius + 0.012, 0.6], [Math.PI / 2, 0, 0]);
      rod('tank-outlet-pipes', mat.steel, [x, 0.65, z + radius], [x, 0.65, z + radius + 1.4], 0.12);
      for (const lx of [-0.22, 0.22]) rod('tank-ladder-rails', mat.darkSteel, [x + lx, 0.3, z + radius + 0.08], [x + lx, height + 0.85, z + radius + 0.08], 0.023);
      for (let y = 0.45; y < height + 0.75; y += 0.28) rod('tank-ladder-rungs', mat.steel, [x - 0.22, y, z + radius + 0.08], [x + 0.22, y, z + radius + 0.08], 0.021);
    }

    // Tall forms are confined to the far skyline. Mixed vessels, chimneys, tower galleries and cooling shells.
    for (let i = 0; i < 17; i++) {
      const x = -80 + i * 9.6 + range(-2.1, 2.1), z = -70 - range(0, 15);
      const height = range(11, 23.5), radius = range(0.4, 0.85);
      add('distant-process-towers', tankCylinder, mat.tank, [x, height / 2, z], [radius, height, radius]);
      add('distant-tower-caps', dome, mat.tank, [x, height, z], [radius, radius * 0.7, radius]);
      block('distant-tower-plinths', mat.pavement, x, 0.3, z, radius * 3.5, 0.6, radius * 3.5);
      for (let y = 3.6; y < height; y += 4.1) {
        add('tower-platform-disks', cylinder, mat.darkSteel, [x, y, z], [radius + 0.48, 0.1, radius + 0.48]);
        add('tower-safety-rings', ring, mat.steel, [x, y + 0.72, z], [radius + 0.46, radius + 0.46, 0.8], [Math.PI / 2, 0, 0]);
        for (let j = 0; j < 8; j++) {
          const angle = j * TAU / 8;
          const px = x + Math.cos(angle) * (radius + 0.46), pz = z + Math.sin(angle) * (radius + 0.46);
          rod('tower-rail-stanchions', mat.steel, [px, y, pz], [px, y + 0.73, pz], 0.027);
        }
      }
      rod('distant-riser-pipes', mat.steel, [x + radius + 0.17, 0.7, z], [x + radius + 0.17, height - 0.6, z], 0.11);
      rod('distant-pipe-elbows', mat.steel, [x + radius + 0.17, 0.7, z], [x + 2.2, 0.7, z], 0.11);
      if (i % 3 === 0) {
        const sx = x + 2.8, sz = z - 1.8;
        for (const dx of [-0.9, 0.9]) for (const dz of [-0.9, 0.9]) rod('skyline-lattice-columns', mat.darkSteel, [sx + dx, 0.1, sz + dz], [sx + dx, height * 0.83, sz + dz], 0.07);
        for (let y = 0.3; y < height * 0.83 - 2.6; y += 2.7) {
          rod('skyline-lattice-braces', mat.steel, [sx - 0.9, y, sz + 0.9], [sx + 0.9, y + 2.7, sz + 0.9], 0.035);
          rod('skyline-lattice-braces', mat.steel, [sx + 0.9, y, sz - 0.9], [sx + 0.9, y + 2.7, sz + 0.9], 0.035);
          block('skyline-lattice-landings', mat.darkSteel, sx, y, sz, 1.95, 0.1, 1.95);
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = -66 + i * 32, z = -87 + (i % 2) * 6, height = 21 + (i % 3) * 3.7;
      add('distant-chimneys', cone, mat.chimney, [x, height / 2, z], [0.78, height, 0.78]);
      for (let band = 0; band < 3; band++) {
        const y = height - 1.6 - band * 2.3;
        const radius = 0.78 * (1 - 0.35 * y / height) + 0.015;
        add('chimney-warning-bands', cylinder, mat.red, [x, y, z], [radius, 1.05, radius]);
      }
      add('chimney-dark-mouths', cylinder, mat.black, [x, height + 0.007, z], [0.47, 0.018, 0.47]);
    }
    const coolingProfile = [new THREE.Vector2(1.6, 0), new THREE.Vector2(1.75, 0.5), new THREE.Vector2(1.38, 1.25), new THREE.Vector2(1.03, 2.5), new THREE.Vector2(0.96, 3.3), new THREE.Vector2(1.01, 4), new THREE.Vector2(1.19, 5.1)];
    const coolingGeometry = geometry(new THREE.LatheGeometry(coolingProfile, 36));
    const coolingMaterial = material({ color: 0xa4ada8, map: concreteMap, side: THREE.DoubleSide });
    for (let i = 0; i < 4; i++) {
      const x = -38 + i * 10.5, z = -90 - (i % 2) * 5;
      add('distant-cooling-towers', coolingGeometry, coolingMaterial, [x, 0.6, z], [2.2, 2.3 + (i % 2) * 0.2, 2.2]);
      add('cooling-tower-mouths', cylinder, mat.black, [x, 10.55 + (i % 2) * 1.02, z], [2.2, 0.02, 2.2]);
      add('cooling-tower-rims', ring, mat.pavement, [x, 12.33 + (i % 2) * 1.02, z], [2.62, 2.62, 1.3], [Math.PI / 2, 0, 0]);
      for (let leg = 0; leg < 14; leg++) {
        const angle = leg * TAU / 14;
        rod('cooling-tower-base-struts', mat.pavement, [x + Math.cos(angle) * 3.35, 0, z + Math.sin(angle) * 3.35], [x + Math.cos(angle + 0.12) * 3.8, 1.7, z + Math.sin(angle + 0.12) * 3.8], 0.13);
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = -78 + i * 18;
      block('far-boiler-houses', mat.factory, x, 3.2, -64.5, 9 + (i % 3) * 2, 6.4, 7.5);
      block('far-boiler-roofs', mat.roofDark, x, 6.49, -64.5, 9.4 + (i % 3) * 2, 0.18, 7.8);
      for (let j = 0; j < 5; j++) block('far-boiler-windows', mat.glass, x - 3.5 + j * 1.7, 4.7, -60.72, 1.15, 0.82, 0.04);
    }

    // Irregular, multi-scale foliage painted from individual leaf clusters, not polygon cones.
    function treeTexture(seed, narrow) {
      return canvasTexture(1024, 1024, seed, function (ctx, w, h, rng) {
        ctx.clearRect(0, 0, w, h);
        const trunkX = w * 0.5, bottom = h * 0.985;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#514c3d'; ctx.lineWidth = w * 0.027;
        ctx.beginPath(); ctx.moveTo(trunkX, bottom); ctx.quadraticCurveTo(w * 0.475, h * 0.64, w * 0.51, h * 0.31); ctx.stroke();
        const clusters = [];
        for (let i = 0; i < 34; i++) {
          const angle = rng() * TAU, reach = Math.sqrt(rng());
          const cx = w * (0.5 + Math.cos(angle) * reach * (narrow ? 0.27 : 0.39));
          const cy = h * (0.43 + Math.sin(angle) * reach * 0.33);
          const r = w * (0.065 + rng() * 0.09);
          ctx.lineWidth = 2 + rng() * 7;
          ctx.strokeStyle = '#56503e'; ctx.beginPath();
          ctx.moveTo(trunkX, h * 0.7); ctx.quadraticCurveTo((trunkX + cx) / 2, cy + h * 0.12, cx, cy); ctx.stroke();
          clusters.push({ x: cx, y: cy, r });
        }
        clusters.sort((a, b) => a.y - b.y);
        clusters.forEach(cluster => {
          for (let leaf = 0; leaf < 360; leaf++) {
            const angle = rng() * TAU, distance = Math.sqrt(rng()) * cluster.r;
            const x = cluster.x + Math.cos(angle) * distance, y = cluster.y + Math.sin(angle) * distance * 0.76;
            const light = 23 + rng() * 15 + (cluster.y - y) / cluster.r * 9 - (x - cluster.x) / cluster.r * 3;
            ctx.fillStyle = 'hsl(' + (80 + rng() * 24) + ', ' + (18 + rng() * 15) + '%, ' + light + '%)';
            ctx.beginPath(); ctx.ellipse(x, y, 2.1 + rng() * 4.2, 1.5 + rng() * 3.1, rng() * Math.PI, 0, TAU); ctx.fill();
          }
        });
      });
    }
    const treeMaps = [treeTexture(287, false), treeTexture(639, true), treeTexture(1907, false)];
    const treeMaterials = treeMaps.map(map => material({ color: map ? 0xd8dfce : 0x4f6242, map, alphaTest: map ? 0.48 : 0, side: map ? THREE.DoubleSide : THREE.FrontSide, roughness: 1 }));
    treeMaterials.forEach(m => { m.forceSinglePass = true; });
    const fallbackLeaves = geometry(new THREE.SphereGeometry(1, 8, 6));
    function tree(x, z, height, index) {
      const variant = index % 3, yaw = range(0, TAU), width = height * range(0.48, 0.77);
      const name = variant === 0 ? 'tree-canopies' : 'tree-canopies-' + variant;
      if (treeMaps[variant]) {
        for (let face = 0; face < 3; face++) add(name, plane, treeMaterials[variant], [x, height / 2 - 0.025, z], [width, height, 1], [0, yaw + face * Math.PI / 3, 0]);
      } else {
        for (let lobe = 0; lobe < 3; lobe++) {
          const angle = yaw + lobe * TAU / 3;
          add(name, fallbackLeaves, treeMaterials[variant], [x + Math.cos(angle) * width * 0.14, height * (0.59 + lobe * 0.065), z + Math.sin(angle) * width * 0.14], [width * 0.37, height * (0.26 + lobe * 0.02), width * 0.35]);
        }
      }
      rod('tree-trunks', mat.bark, [x, -0.05, z], [x + Math.sin(yaw) * 0.12, height * 0.56, z], height * 0.015);
    }
    let treeIndex = 0;
    for (let row = 0; row < 3; row++) {
      for (let x = -112; x <= 112; x += 4.7) tree(x + range(-1.5, 1.5), -101 - row * 7 + range(-2, 2), range(5.8, 11.8), treeIndex++);
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 24; i++) tree(side * range(91, 97), -72 + i * 5.8, range(4.3, 8.5), treeIndex++);
      for (const z of [-5, 7, 42]) {
        block('landscape-verges', mat.grass, side * 53, -0.035, z, 8.2, 0.055, 4.8);
        for (let i = 0; i < 3; i++) tree(side * (50 + i * 2.7), z + range(-0.5, 0.5), range(3.8, 5.7), treeIndex++);
      }
    }
    const hillGeo = geometry(new THREE.PlaneGeometry(270, 78, 90, 26));
    hillGeo.rotateX(-Math.PI / 2);
    hillGeo.translate(0, 0, -133);
    const hillPositions = hillGeo.attributes.position, hillColors = [];
    for (let i = 0; i < hillPositions.count; i++) {
      const x = hillPositions.getX(i), z = hillPositions.getZ(i);
      const fade = Math.min(1, Math.max(0, (-z - 94) / 18));
      const height = (4.4 + Math.sin(x * 0.025 + z * 0.013) * 2.3 + Math.sin(x * 0.067 - z * 0.035) * 1.25 + Math.cos(x * 0.13 + z * 0.11) * 0.4) * fade - 0.12;
      hillPositions.setY(i, height);
      const shade = 0.88 + Math.sin(x * 0.054 + z * 0.045) * 0.08;
      hillColors.push(shade, shade, shade * 0.97);
    }
    hillGeo.setAttribute('color', new THREE.Float32BufferAttribute(hillColors, 3));
    hillGeo.computeVertexNormals();
    mesh('horizon-hills', hillGeo, mat.hills);

    // Sky remains renderer-independent; scene fog and all lighting are owned by the caller.
    const skyMaterial = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        zenith: { value: new THREE.Color(0x477dab) },
        middle: { value: new THREE.Color(0x9db8c8) },
        horizon: { value: new THREE.Color(0xc7c9c0) },
        cloudColor: { value: new THREE.Color(0xd6dcda) }
      },
      vertexShader: 'varying vec3 vSkyDirection; void main(){ vSkyDirection = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        varying vec3 vSkyDirection;
        uniform vec3 zenith;
        uniform vec3 middle;
        uniform vec3 horizon;
        uniform vec3 cloudColor;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0)),f.x),f.y);
        }
        float fbm(vec2 p) {
          float value = 0.0, amplitude = 0.5;
          mat2 turn = mat2(0.8,-0.6,0.6,0.8);
          for (int i=0;i<5;i++) { value += amplitude*noise(p); p=turn*p*2.03+vec2(8.3,2.7); amplitude*=0.5; }
          return value;
        }
        void main() {
          vec3 direction = normalize(vSkyDirection);
          float altitude = max(direction.y,0.0);
          vec3 sky = mix(horizon,middle,smoothstep(0.0,0.22,altitude));
          sky = mix(sky,zenith,pow(smoothstep(0.09,0.95,altitude),0.65));
          vec2 projected = direction.xz / (max(direction.y,0.035)+0.23);
          vec2 drift = vec2(fbm(projected*1.3+3.1),fbm(projected*1.7-2.4));
          float cloud = fbm(projected*3.8+drift*1.4);
          float veil = smoothstep(0.49,0.72,cloud) * smoothstep(0.015,0.16,altitude);
          float wisps = smoothstep(0.56,0.76,fbm(projected*vec2(2.5,11.0)+8.0))*0.1;
          sky = mix(sky,cloudColor,(veil*0.48+wisps)*smoothstep(0.0,0.08,altitude));
          float sunward = pow(max(dot(direction,normalize(vec3(-0.65,0.35,0.4))),0.0),9.0);
          sky += vec3(0.038,0.025,0.006)*sunward;
          gl_FragColor = vec4(sky,1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    materials.add(skyMaterial);
    const sky = mesh('industrial-sky', geometry(new THREE.SphereGeometry(220, 48, 24)), skyMaterial);
    sky.receiveShadow = false;
    sky.renderOrder = -100;
    sky.frustumCulled = false;

    for (const [name, batch] of batches) {
      const value = new THREE.InstancedMesh(batch.geo, batch.surface, batch.entries.length);
      value.name = name;
      batch.entries.forEach((entry, i) => {
        value.setMatrixAt(i, entry.matrix);
        value.setColorAt(i, entry.color && entry.color.isColor ? entry.color : new THREE.Color(entry.color));
      });
      value.instanceMatrix.needsUpdate = true;
      if (value.instanceColor) value.instanceColor.needsUpdate = true;
      // Only solid architectural masses cast shadows; tiny repeats do not multiply the shadow-pass cost.
      value.castShadow = /^(workshop-walls|factory-walls|corrugated-workshop-roofs(?:-dark)?|outlying-storage-tanks|parked-cars|distant-process-towers)$/.test(name);
      value.receiveShadow = !/^(perimeter-fence|tree-canopies|lamp-diffusers)/.test(name);
      if (typeof value.computeBoundingSphere === 'function') value.computeBoundingSphere();
      group.add(value);
    }
    group.userData.equipmentKeepout = { minX: -15, maxX: 15, minZ: -6, maxZ: 7 };
    group.userData.seed = 0x41304;
    group.userData.dispose = function () {
      geometries.forEach(value => value.dispose());
      materials.forEach(value => value.dispose());
      textures.forEach(value => value.dispose());
      group.removeFromParent();
    };
    scene.add(group);
    return group;
  };
}());
