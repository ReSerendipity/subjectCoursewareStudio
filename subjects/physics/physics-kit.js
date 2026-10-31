/* Procedural material + mechanical kit for the AC generator courseware. */
window.PhysicsKit = (function () {
  'use strict';

  function create(ctx) {
    const T = ctx.THREE, root = ctx.root;
    const hasDOM = typeof document !== 'undefined' && typeof document.createElement === 'function';
    let seed = 0x51ed270b;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const canvasCache = new Map(), texCache = new Map();

    const painters = {
      steel(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, v = 176 + (rnd() - .5) * 15 + Math.sin(x * .06) * 3;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let i = 0; i < 2400; i++) {
          g.strokeStyle = rnd() > .5 ? 'rgba(238,244,246,' + (.02 + rnd() * .06) + ')' : 'rgba(36,40,42,' + (.02 + rnd() * .07) + ')';
          g.lineWidth = .4 + rnd() * 1.1; const y = rnd() * h;
          g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (rnd() - .5) * 2); g.stroke();
        }
        for (let i = 0; i < 18; i++) {
          const x = rnd() * w, y = rnd() * h, r = 18 + rnd() * 70;
          const gr = g.createRadialGradient(x, y, 1, x, y, r);
          gr.addColorStop(0, 'rgba(20,24,26,' + (.03 + rnd() * .05) + ')'); gr.addColorStop(1, 'rgba(20,24,26,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        }
        g.strokeStyle = 'rgba(250,252,252,.14)'; g.lineWidth = 1;
        for (let i = 0; i < 5; i++) { const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + rnd() * 110, y + (rnd() - .5) * 10); g.stroke(); }
      },
      copper(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, n = (rnd() - .5) * 17, s = Math.sin(y * .11) * 5 + Math.sin(y * .023) * 4;
          img.data[i] = 186 + n + s; img.data[i + 1] = 121 + n * .7 + s * .5; img.data[i + 2] = 78 + n * .5; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let i = 0; i < 1500; i++) {
          g.strokeStyle = rnd() > .5 ? 'rgba(255,222,182,' + (.02 + rnd() * .05) + ')' : 'rgba(62,32,16,' + (.02 + rnd() * .06) + ')';
          g.lineWidth = .4 + rnd() * .9; const y = rnd() * h;
          g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
        }
        for (let i = 0; i < 22; i++) {
          const x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 46;
          const gr = g.createRadialGradient(x, y, 1, x, y, r);
          gr.addColorStop(0, 'rgba(42,52,40,' + (.05 + rnd() * .10) + ')'); gr.addColorStop(1, 'rgba(42,52,40,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        }
      },
      brass(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, n = (rnd() - .5) * 14 + Math.sin(x * .09) * 5;
          img.data[i] = 202 + n; img.data[i + 1] = 166 + n * .8; img.data[i + 2] = 96 + n * .5; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let i = 0; i < 700; i++) {
          g.strokeStyle = rnd() > .5 ? 'rgba(255,240,196,.05)' : 'rgba(70,52,18,.05)';
          g.lineWidth = .4 + rnd(); const x = rnd() * w;
          g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
        }
        for (let i = 0; i < 14; i++) {
          const x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 36;
          const gr = g.createRadialGradient(x, y, 1, x, y, r);
          gr.addColorStop(0, 'rgba(82,62,28,' + (.04 + rnd() * .08) + ')'); gr.addColorStop(1, 'rgba(82,62,28,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        }
      },
      castIron(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, n = (rnd() - .5) * 26;
          img.data[i] = 112 + n; img.data[i + 1] = 116 + n; img.data[i + 2] = 118 + n; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let i = 0; i < 2600; i++) {
          const x = rnd() * w, y = rnd() * h, r = .5 + rnd() * 2.2;
          g.fillStyle = rnd() > .5 ? 'rgba(34,37,38,' + (.12 + rnd() * .22) + ')' : 'rgba(188,194,196,' + (.10 + rnd() * .16) + ')';
          g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        }
        for (let i = 0; i < 24; i++) {
          g.strokeStyle = 'rgba(32,35,36,' + (.08 + rnd() * .10) + ')'; g.lineWidth = .5 + rnd();
          let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y);
          for (let k = 0; k < 4; k++) { x += (rnd() - .4) * 38; y += (rnd() - .5) * 22; g.lineTo(x, y); } g.stroke();
        }
      },
      lamination(g, w, h) {
        g.fillStyle = '#8d989f'; g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 10) {
          g.fillStyle = 'rgba(22,28,33,.78)'; g.fillRect(0, y, w, 2);
          g.fillStyle = 'rgba(238,244,247,.26)'; g.fillRect(0, y + 2, w, .8);
        }
        for (let i = 0; i < 700; i++) {
          g.fillStyle = 'rgba(255,255,255,' + (rnd() * .04) + ')';
          g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1);
        }
      },
      wood(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, n = (rnd() - .5) * 10;
          img.data[i] = 128 + n; img.data[i + 1] = 92 + n * .8; img.data[i + 2] = 62 + n * .6; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let i = 0; i < 150; i++) {
          const y0 = rnd() * h;
          g.strokeStyle = rnd() > .45 ? 'rgba(56,34,20,' + (.06 + rnd() * .13) + ')' : 'rgba(210,164,118,' + (.03 + rnd() * .08) + ')';
          g.lineWidth = .5 + rnd() * 2.4; g.beginPath();
          for (let x = 0; x <= w; x += 16) { const y = y0 + Math.sin(x * .012 + i) * (3 + rnd() * 8); if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); }
          g.stroke();
        }
        for (let k = 0; k < 3; k++) {
          const x = rnd() * w, y = rnd() * h;
          for (let r = 4; r < 26; r += 4) { g.strokeStyle = 'rgba(48,28,16,.12)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, r * 1.7, r * .6, .2, 0, 7); g.stroke(); }
        }
        for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(20,12,6,.10)'; g.lineWidth = .6; const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      },
      concrete(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, n = (rnd() - .5) * 22;
          img.data[i] = 82 + n; img.data[i + 1] = 85 + n; img.data[i + 2] = 84 + n; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let i = 0; i < 2600; i++) {
          g.fillStyle = rnd() > .5 ? 'rgba(24,26,25,.12)' : 'rgba(190,192,186,.07)';
          g.beginPath(); g.arc(rnd() * w, rnd() * h, .5 + rnd() * 1.6, 0, 7); g.fill();
        }
        for (let i = 0; i < 12; i++) {
          g.strokeStyle = 'rgba(30,32,31,.18)'; g.lineWidth = .8;
          let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y);
          for (let k = 0; k < 7; k++) { x += (rnd() - .3) * 55; y += (rnd() - .5) * 26; g.lineTo(x, y); } g.stroke();
        }
      },
      paint(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, n = (rnd() - .5) * 9 + Math.sin(y * .03) * 2;
          img.data[i] = 54 + n; img.data[i + 1] = 67 + n; img.data[i + 2] = 61 + n; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let i = 0; i < 900; i++) {
          g.strokeStyle = rnd() > .5 ? 'rgba(180,190,180,.035)' : 'rgba(12,16,14,.05)';
          g.lineWidth = .4 + rnd(); const y = rnd() * h;
          g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
        }
        for (let i = 0; i < 22; i++) {
          g.strokeStyle = 'rgba(178,186,176,.10)'; g.lineWidth = .7;
          const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + rnd() * 50, y + (rnd() - .5) * 16); g.stroke();
        }
      },
      pegboard(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, n = (rnd() - .5) * 14;
          img.data[i] = 123 + n; img.data[i + 1] = 104 + n * .9; img.data[i + 2] = 73 + n * .7; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let y = 14; y < h; y += 26) for (let x = 14; x < w; x += 26) {
          g.fillStyle = '#2a2620'; g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fill();
          g.fillStyle = 'rgba(214,198,160,.25)'; g.beginPath(); g.arc(x - .8, y - 1, 4.2, 0, 7); g.stroke();
        }
      },
      perforated(g, w, h) {
        g.fillStyle = '#8f989c'; g.fillRect(0, 0, w, h);
        for (let y = 10; y < h; y += 22) for (let x = 10; x < w; x += 22) {
          g.fillStyle = 'rgba(26,30,32,.75)'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
          g.fillStyle = 'rgba(240,246,248,.18)'; g.beginPath(); g.arc(x - 1, y - 1, 5, 0, 7); g.stroke();
        }
      },
      rubber(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, n = (rnd() - .5) * 16;
          img.data[i] = 40 + n; img.data[i + 1] = 42 + n; img.data[i + 2] = 44 + n; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(150,150,150,.05)'; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 3, 0, 7); g.fill(); }
      },
      bakelite(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, n = (rnd() - .5) * 18;
          img.data[i] = 60 + n; img.data[i + 1] = 42 + n * .8; img.data[i + 2] = 31 + n * .6; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let i = 0; i < 400; i++) {
          g.strokeStyle = 'rgba(20,12,8,' + (.08 + rnd() * .12) + ')'; g.lineWidth = .5;
          const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 16, y + (rnd() - .5) * 8); g.stroke();
        }
      },
      ceramic(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, n = (rnd() - .5) * 12;
          img.data[i] = 223 + n; img.data[i + 1] = 214 + n; img.data[i + 2] = 199 + n; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let i = 0; i < 1600; i++) {
          g.fillStyle = rnd() > .6 ? 'rgba(90,74,56,.16)' : 'rgba(255,252,240,.20)';
          g.beginPath(); g.arc(rnd() * w, rnd() * h, .4 + rnd() * 1.3, 0, 7); g.fill();
        }
        for (let i = 0; i < 18; i++) {
          g.fillStyle = 'rgba(120,100,76,.10)'; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1.5 + rnd() * 3.5, 0, 7); g.fill();
        }
      },
      carbon(g, w, h) {
        const img = g.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4, n = (rnd() - .5) * 20;
          img.data[i] = 44 + n; img.data[i + 1] = 45 + n; img.data[i + 2] = 48 + n; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        for (let i = 0; i < 2200; i++) {
          g.fillStyle = rnd() > .5 ? 'rgba(12,12,14,.28)' : 'rgba(150,150,150,.09)';
          g.beginPath(); g.arc(rnd() * w, rnd() * h, .4 + rnd() * 1.1, 0, 7); g.fill();
        }
      },
      braid(g, w, h) {
        g.fillStyle = '#b9ab98'; g.fillRect(0, 0, w, h);
        for (let i = -h; i < w; i += 9) {
          g.strokeStyle = 'rgba(54,40,28,.35)'; g.lineWidth = 3;
          g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke();
          g.strokeStyle = 'rgba(250,240,224,.22)'; g.lineWidth = 1;
          g.beginPath(); g.moveTo(i + 3, 0); g.lineTo(i + h + 3, h); g.stroke();
          g.strokeStyle = 'rgba(54,40,28,.28)'; g.lineWidth = 3;
          g.beginPath(); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke();
        }
      }
    };

    function baseCanvas(kind) {
      if (!hasDOM || !painters[kind]) return null;
      if (!canvasCache.has(kind)) {
        const c = document.createElement('canvas'); c.width = c.height = 512;
        const g = c.getContext('2d'); painters[kind](g, 512, 512);
        canvasCache.set(kind, c);
      }
      return canvasCache.get(kind);
    }
    function mapFor(kind, repeat = [1, 1], srgb = true) {
      if (!hasDOM || !kind) return null;
      const key = kind + '|' + repeat.join(',') + '|' + srgb;
      if (!texCache.has(key)) {
        const t = new T.CanvasTexture(baseCanvas(kind));
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.repeat.set(repeat[0], repeat[1]);
        if (srgb) t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 8; t.needsUpdate = true;
        texCache.set(key, t);
      }
      return texCache.get(key);
    }

    const M = {};
    function physical(color, o = {}) {
      return new T.MeshPhysicalMaterial(Object.assign({
        color, metalness: .9, roughness: .35, envMapIntensity: 1.15,
        clearcoat: .12, clearcoatRoughness: .3
      }, o));
    }
    M.steel = physical(0xd9dee1, { map: mapFor('steel', [1, 1]), bumpMap: mapFor('steel', [1, 1], false), bumpScale: .0016, roughness: .3, metalness: .94 });
    M.steelDark = physical(0x9aa2a6, { map: mapFor('steel', [2, 2]), roughness: .42, metalness: .88 });
    M.poleBody = physical(0xffffff, { map: mapFor('castIron', [1, 1]), bumpMap: mapFor('castIron', [1, 1], false), bumpScale: .0035, roughness: .62, metalness: .34, envMapIntensity: .9 });
    M.poleFace = physical(0xffffff, { map: mapFor('steel', [2, 2]), bumpMap: mapFor('steel', [2, 2], false), bumpScale: .001, roughness: .2, metalness: .96 });
    M.polePanel = physical(0x646d72, { map: mapFor('steel', [1, 1]), roughness: .46, metalness: .8 });
    M.yokeBody = physical(0xc2c6c7, { map: mapFor('castIron', [1, 1]), bumpMap: mapFor('castIron', [1, 1], false), bumpScale: .003, roughness: .6, metalness: .3, envMapIntensity: .85 });
    M.lamination = physical(0xc8d0d4, { map: mapFor('lamination', [1, 1]), bumpMap: mapFor('lamination', [1, 1], false), bumpScale: .0014, roughness: .32, metalness: .9 });
    M.copper = physical(0xc47a44, { map: mapFor('copper', [1, 1]), bumpMap: mapFor('copper', [1, 1], false), bumpScale: .0011, roughness: .3, metalness: 1, clearcoat: .26, clearcoatRoughness: .2 });
    M.copperDark = physical(0x9c5a30, { map: mapFor('copper', [1, 1]), roughness: .36, metalness: 1 });
    M.brass = physical(0xd1a851, { map: mapFor('brass', [1, 1]), bumpMap: mapFor('brass', [1, 1], false), bumpScale: .001, roughness: .3, metalness: 1 });
    M.brassAged = physical(0x9c7b39, { map: mapFor('brass', [2, 2]), roughness: .5, metalness: .95 });
    M.chrome = physical(0xdbe2e5, { roughness: .13, metalness: 1, envMapIntensity: 1.6 });
    M.blackOxide = physical(0x272b2d, { roughness: .48, metalness: .8 });
    M.carbon = physical(0x2b2d31, { map: mapFor('carbon', [1, 1]), bumpMap: mapFor('carbon', [1, 1], false), bumpScale: .0018, roughness: .82, metalness: .25 });
    M.bakelite = physical(0x3a2a1e, { map: mapFor('bakelite', [1, 1]), roughness: .48, metalness: .05 });
    M.ceramic = physical(0xe0d8c8, { map: mapFor('ceramic', [1, 1]), bumpMap: mapFor('ceramic', [1, 1], false), bumpScale: .0008, roughness: .55, metalness: .02 });
    M.porcelain = physical(0xc3a984, { roughness: .52, metalness: 0 });
    M.rubber = physical(0x25272a, { map: mapFor('rubber', [2, 2]), roughness: .8, metalness: .02 });
    M.cableRed = physical(0x9c352c, { map: mapFor('braid', [1, 1]), bumpMap: mapFor('braid', [1, 1], false), bumpScale: .0015, roughness: .6, metalness: .05 });
    M.cableBlack = physical(0x26272a, { map: mapFor('braid', [1, 1]), bumpMap: mapFor('braid', [1, 1], false), bumpScale: .0015, roughness: .6, metalness: .05 });
    M.braid = physical(0xb98a52, { map: mapFor('braid', [1, 1]), roughness: .42, metalness: .6 });
    M.wood = physical(0xffffff, { map: mapFor('wood', [2.4, 1.2]), bumpMap: mapFor('wood', [2.4, 1.2], false), bumpScale: .003, roughness: .6, metalness: .03, clearcoat: .3, clearcoatRoughness: .45 });
    M.woodDark = physical(0xffffff, { map: mapFor('wood', [1.4, .8]), roughness: .68, metalness: .02, color: 0xb0a090 });
    M.concrete = physical(0x777b7a, { map: mapFor('concrete', [6, 6]), bumpMap: mapFor('concrete', [6, 6], false), bumpScale: .004, roughness: .94, metalness: .02 });
    M.wall = physical(0x46514b, { map: mapFor('paint', [5, 2.6]), bumpMap: mapFor('paint', [5, 2.6], false), bumpScale: .0018, roughness: .82, metalness: .08 });
    M.pegboard = physical(0xb39a70, { map: mapFor('pegboard', [1, 1]), bumpMap: mapFor('pegboard', [1, 1], false), bumpScale: .003, roughness: .8, metalness: .02 });
    M.perforated = physical(0x9aa3a7, { map: mapFor('perforated', [1, 1]), roughness: .4, metalness: .85 });
    M.aluminum = physical(0xb4bbbe, { roughness: .36, metalness: .95 });
    M.redPlastic = physical(0xb33f30, { roughness: .42, metalness: .08, clearcoat: .4 });
    M.anodized = physical(0x8b6b3a, { roughness: .32, metalness: .85, clearcoat: .4 });
    M.lampGreen = physical(0x2d5145, { roughness: .36, metalness: .55, clearcoat: .6 });
    M.lampInner = new T.MeshStandardMaterial({ color: 0xd9c8a8, emissive: 0xffb46a, emissiveIntensity: .18, roughness: .6, metalness: 0, side: T.BackSide });
    M.lampBulb = new T.MeshStandardMaterial({ color: 0xf5e6cc, emissive: 0xffc98a, emissiveIntensity: .5, roughness: .4, metalness: 0 });
    M.tool = physical(0x6d7478, { roughness: .38, metalness: .9 });
    M.plastic = physical(0x252b30, { roughness: .55, metalness: .05 });
    M.paperLabel = physical(0xd7d0bc, { roughness: .9, metalness: 0 });
    M.field = new T.MeshBasicMaterial({ color: 0x5fd2df, transparent: true, opacity: .34, blending: T.AdditiveBlending, depthWrite: false });
    M.fieldHot = new T.MeshBasicMaterial({ color: 0xffc766, transparent: true, opacity: .72, blending: T.AdditiveBlending, depthWrite: false });
    M.fieldArrow = new T.MeshBasicMaterial({ color: 0x8ae6ee, transparent: true, opacity: .8, depthWrite: false });
    M.fieldArrowHot = new T.MeshBasicMaterial({ color: 0xffd37c, transparent: true, opacity: .9, depthWrite: false });
    M.flux = new T.MeshBasicMaterial({ color: 0x4fd1c5, transparent: true, opacity: .12, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending });
    M.fluxEdge = new T.LineBasicMaterial({ color: 0x6fe4d8, transparent: true, opacity: .55 });
    M.currentGlow = new T.MeshBasicMaterial({ color: 0xffc766, transparent: true, opacity: .22, blending: T.AdditiveBlending, depthWrite: false });
    M.currentDot = new T.PointsMaterial({ color: 0xffd88a, size: .044, map: null, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    M.energy = new T.MeshBasicMaterial({ color: 0x8fe3ff, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false });
    M.energyWarm = new T.MeshBasicMaterial({ color: 0xffc766, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false });
    M.ghost = physical(0x26353a, { transparent: true, opacity: .04, roughness: .85, metalness: .08, depthWrite: false, envMapIntensity: .1 });

    const geoCache = new Map();
    function cacheGeo(key, make) { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); }
    function rboxGeo(w, h, d, r) {
      const key = 'rb|' + w.toFixed(3) + '|' + h.toFixed(3) + '|' + d.toFixed(3) + '|' + r.toFixed(3);
      return cacheGeo(key, () => {
        if (T.RoundedBoxGeometry) return new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r, Math.min(w, h, d) * .48));
        return new T.BoxGeometry(w, h, d);
      });
    }
    function boxGeo(w, h, d) { return cacheGeo('b|' + w.toFixed(3) + '|' + h.toFixed(3) + '|' + d.toFixed(3), () => new T.BoxGeometry(w, h, d)); }
    function applyShadows(m) { m.castShadow = !(m.material && m.material.transparent); m.receiveShadow = true; return m; }
    function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
      const o = new T.Mesh(geometry, material); o.position.set(x, y, z); parent.add(o); return applyShadows(o);
    }
    function rbox(parent, material, w, h, d, r, x, y, z) { return mesh(parent, rboxGeo(w, h, d, r), material, x, y, z); }
    function box(parent, material, w, h, d, x, y, z) { return mesh(parent, boxGeo(w, h, d), material, x, y, z); }
    function cyl(parent, material, rt, rb, h, x, y, z, seg = 28) {
      const key = 'c|' + rt + '|' + rb + '|' + h + '|' + seg;
      const o = mesh(parent, cacheGeo(key, () => new T.CylinderGeometry(rt, rb, h, seg, 1)), material, x, y, z); return o;
    }
    function sphere(parent, material, r, x, y, z, seg = 20) {
      return mesh(parent, cacheGeo('s|' + r + '|' + seg, () => new T.SphereGeometry(r, seg, Math.max(10, seg / 1.6))), material, x, y, z);
    }
    function ring(parent, material, R, tube, x, y, z, axis = 'y', arc = Math.PI * 2, seg = 72) {
      const key = 't|' + R + '|' + tube + '|' + arc + '|' + seg;
      const o = mesh(parent, cacheGeo(key, () => new T.TorusGeometry(R, tube, 10, seg, arc)), material, x, y, z);
      if (axis === 'y') o.rotation.x = Math.PI / 2;
      if (axis === 'x') o.rotation.y = Math.PI / 2;
      return o;
    }
    function curveTube(parent, material, points, radius, closed = false, tubular = 180, radial = 8) {
      const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(p[0], p[1], p[2])), closed, 'catmullrom', .08);
      const o = mesh(parent, new T.TubeGeometry(curve, tubular, radius, radial, closed), material);
      o.userData.curve = curve; return o;
    }
    function bolt(parent, material, r, h, x, y, z, axis = 'y') {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const head = cyl(g, material, r, r, h, 0, 0, 0, 6); head.rotation.y = Math.PI / 6;
      if (axis === 'x') g.rotation.z = Math.PI / 2;
      if (axis === 'z') g.rotation.x = Math.PI / 2;
      return g;
    }
    function washer(parent, material, r, t, x, y, z, axis = 'y') {
      const o = cyl(parent, material, r, r, t, x, y, z, 20);
      if (axis === 'x') o.rotation.z = Math.PI / 2;
      if (axis === 'z') o.rotation.x = Math.PI / 2;
      return o;
    }
    function arrow(parent, material, from, to, radius = .006, headR = .016, headL = .05) {
      const a = new T.Vector3(...from), b = new T.Vector3(...to), dir = b.clone().sub(a), len = dir.length();
      const g = new T.Group(); parent.add(g); g.position.copy(a);
      g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
      const shaft = new T.Mesh(cacheGeo('arrow-s|' + radius, () => new T.CylinderGeometry(radius, radius, 1, 10)), material);
      shaft.scale.y = Math.max(.001, len - headL); shaft.position.y = (len - headL) / 2; g.add(shaft);
      const head = new T.Mesh(cacheGeo('arrow-h|' + headR + '|' + headL, () => new T.ConeGeometry(headR, headL, 14)), material);
      head.position.y = len - headL / 2; g.add(head);
      return g;
    }
    function lines(parent, material, segments) {
      const geo = new T.BufferGeometry(); const arr = [];
      for (const [a, b] of segments) arr.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      geo.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
      const o = new T.LineSegments(geo, material); parent.add(o); return o;
    }

    function roundedPlateGeo(width, height, thickness, radius) {
      const key = 'rp|' + width + '|' + height + '|' + thickness + '|' + radius;
      return cacheGeo(key, () => {
        const s = new T.Shape(); const w = width / 2, h = height / 2, r = Math.min(radius, w * .8, h * .8);
        s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r);
        s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h);
        s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
        const geo = new T.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: false, curveSegments: 8 });
        geo.translate(0, 0, -thickness / 2); geo.rotateY(-Math.PI / 2); return geo;
      });
    }

    function dynamicPlate(w, h, drawFn) {
      if (!hasDOM) return { texture: null, redraw() {} };
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d');
      const texture = new T.CanvasTexture(c); texture.colorSpace = T.SRGBColorSpace; texture.anisotropy = 8;
      const redraw = data => { drawFn(g, w, h, data); texture.needsUpdate = true; };
      redraw({});
      return { texture, redraw, canvas: c };
    }

    function plateMesh(parent, texture, w, h, thickness, radius, x, y, z, rotationX = 0) {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.x = rotationX; parent.add(g);
      const body = new T.Mesh(rboxGeo(w, h, thickness, radius), M.brassAged);
      body.castShadow = false; body.receiveShadow = true; g.add(body);
      const face = new T.Mesh(new T.PlaneGeometry(w * .93, h * .84),
        new T.MeshPhysicalMaterial({ map: texture, color: 0xffffff, metalness: .5, roughness: .4, envMapIntensity: 1.05 }));
      face.position.z = thickness / 2 + .0007; g.add(face);
      return g;
    }

    const glowTex = (() => {
      if (!hasDOM) return null;
      if (!canvasCache.has('glow')) {
        const c = document.createElement('canvas'); c.width = c.height = 128;
        const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, 'rgba(255,248,226,1)'); gr.addColorStop(.18, 'rgba(255,220,150,.9)');
        gr.addColorStop(.45, 'rgba(255,170,70,.28)'); gr.addColorStop(1, 'rgba(255,150,40,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128); canvasCache.set('glow', c);
      }
      return canvasCache.get('glow');
    })();
    const dustTex = (() => {
      if (!hasDOM) return null;
      if (!canvasCache.has('dust')) {
        const c = document.createElement('canvas'); c.width = c.height = 64;
        const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(255,245,224,.9)'); gr.addColorStop(.35, 'rgba(230,220,200,.35)'); gr.addColorStop(1, 'rgba(230,220,200,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); canvasCache.set('dust', c);
      }
      return canvasCache.get('dust');
    })();
    if (glowTex) { M.currentDot.map = new T.CanvasTexture(glowTex); M.currentDot.map.colorSpace = T.SRGBColorSpace; M.currentDot.needsUpdate = true; }
    M.dust = new T.PointsMaterial({ color: 0xffe7c4, size: .018, map: dustTex ? new T.CanvasTexture(dustTex) : null, transparent: true, opacity: .22, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true });

    return {
      T, root, M, rnd, hasDOM,
      mapFor, glowTex, dustTex,
      mesh, rbox, box, cyl, sphere, ring, curveTube, bolt, washer, arrow, lines,
      rboxGeo, boxGeo, roundedPlateGeo, applyShadows, dynamicPlate, plateMesh,
      label: ctx.label,
      makeGlowMaterial(color = 0xffcf7a, opacity = .7) {
        const m = new T.MeshBasicMaterial({ color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false });
        return m;
      }
    };
  }

  function createEnvironment(T, renderer) {
    if (typeof document === 'undefined' || !renderer) return null;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#060b10'); sky.addColorStop(.42, '#18232a'); sky.addColorStop(.52, '#2a3438'); sky.addColorStop(.7, '#151b1e'); sky.addColorStop(1, '#070a0c');
    g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
    function soft(x, y, rx, ry, color) {
      const gr = g.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry));
      gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.save(); g.translate(x, y); g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); g.translate(-x, -y);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, Math.max(rx, ry), 0, 7); g.fill(); g.restore();
    }
    soft(250, 150, 180, 90, 'rgba(255,226,182,.95)');
    soft(300, 175, 260, 120, 'rgba(255,188,120,.16)');
    soft(790, 190, 150, 70, 'rgba(156,214,255,.72)');
    soft(690, 220, 270, 130, 'rgba(120,180,220,.10)');
    soft(510, 420, 520, 110, 'rgba(120,110,96,.12)');
    g.fillStyle = 'rgba(255,246,226,.85)'; g.fillRect(120, 110, 250, 6);
    g.fillStyle = 'rgba(166,216,255,.65)'; g.fillRect(700, 160, 150, 5);
    const tex = new T.CanvasTexture(c);
    tex.mapping = T.EquirectangularReflectionMapping; tex.colorSpace = T.SRGBColorSpace;
    const pmrem = new T.PMREMGenerator(renderer);
    const target = pmrem.fromEquirectangular(tex);
    pmrem.dispose(); tex.dispose();
    return { texture: target.texture };
  }

  window.createPhysicsEnvironment = createEnvironment;
  return { create, createEnvironment };
})();
