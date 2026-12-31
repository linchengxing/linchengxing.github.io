import * as T from "./three.module.min.js";
import { group, box, cyl, beam, slab, rock, contact, white, blue, wood, silver } from "./shapes.js";
import { terrace, perimeter, stairs, ramp, posts } from "./paths.js";

export function randomSequence(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
export function vine(g, x, y, z, s = 1) {
  const rand = randomSequence(91);
  for (let i = 0; i < 4; i++) {
    const strand = 3 + Math.round(rand() * 4);
    for (let j = 0; j < strand; j++) {
      const leaf = rock(
        g,
        j % 2 ? 0x62905a : 0x285b45,
        x + (i - 1.5) * 0.112 * s,
        y - j * 0.093 * s,
        z + 0.02 * s * j,
        0.081 * s,
        0.13 * s,
        0.062 * s,
      );
      leaf.rotation.z = (i % 2 ? 1 : -1) * (0.22 + rand() * 0.7);
    }
  }
}
function canopy(g, c, x, y, z, r) {
  // Move coincident vertices together, keeping the facets watertight.
  const geo = new T.IcosahedronGeometry(1, 1),
    pos = geo.attributes.position;
  const v = new T.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.multiplyScalar(1 + 0.105 * Math.sin(v.x * 7 + v.y * 41 + v.z * 15 + x * 15));
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const obj = new T.Mesh(geo, new T.MeshStandardMaterial({ color: c }));
  obj.scale.set(r, r * 0.98, r * 0.94);
  obj.position.set(x, y, z);
  g.add(obj);
  return obj;
}
function tree(g, x, y, z, s) {
  const t = group(g, x, y, z);
  t.scale.setScalar(s);
  const bark = 0x825132;
  for (const [a, b, r] of [
    [[0, -0.1, 0], [0.07, 1.47, 0], 0.16],
    [[0.07, 1.39, 0], [-0.12, 3.36, -0.06], 0.121],
    [[0, 1.07, 0], [0.67, 2.13, 0.06], 0.098],
    [[0.67, 2.1, 0.06], [1, 3.12, 0.08], 0.077],
    [[0.07, 1.34, 0], [-0.45, 2.01, 0.38], 0.12],
    [[-0.45, 2, 0.38], [-1.07, 2.99, 0.63], 0.075],
    [[0, 1.72, 0], [0.15, 2.79, -0.91], 0.093],
    [[0, 1.27, 0], [-0.2, 2.65, -0.35], 0.074],
  ])
    beam(t, bark, a, b, r, 7);
  const leaves = group(t, 0, 2.5, 0);
  for (const [a, b, c, r, col] of [
    [-0.95, 0.59, 0.53, 0.89, 0x729862],
    [0.92, 0.55, 0.13, 0.87, 0x638c59],
    [0.34, 0.92, -0.66, 1.01, 0x98b864],
    [-0.31, 1.02, 0.1, 1.13, 0x8fb969],
    [0.08, 0.51, 0.92, 0.72, 0x579062],
    [-0.12, 1.62, -0.24, 0.91, 0xb6cc78],
    [0.89, 0.18, -0.48, 0.54, 0x457c6a],
  ]) {
    const l = canopy(leaves, col, a, b, c, r);
    l.rotation.x = a;
    l.rotation.z = b;
    // Clusters overlap each main mass, with a lighter edge towards the sun.
    const random = randomSequence(913 + Math.round(a * 59));
    for (let i = 0; i < 12; i++) {
      const angle = i * 2.4,
        dy = 0.15 + random() * 1.17;
      const dx = Math.cos(angle) * Math.sin(dy),
        dz = Math.sin(angle) * Math.sin(dy);
      const side = 0.18 + 0.24 * random();
      const color = new T.Color(col).offsetHSL((random() - 0.5) * 0.045, 0.014, random() * 0.123 - 0.04);
      rock(leaves, color, a + dx * r, b + Math.cos(dy) * r * 0.85, c + dz * r, side * r, side * r * 0.76, side * r);
    }
  }
  contact(g, x, y, z, 1.55 * s, 1.5 * s, 0.37);
  return leaves;
}
function flowers(g, x, z, seed, w, d) {
  const rand = randomSequence(seed);
  for (let i = 0; i < 5; i++) {
    const a = x + (rand() - 0.5) * Math.min(0.37, w * 0.29),
      b = z + (rand() - 0.5) * Math.min(0.33, d - 0.23),
      h = 0.13 + rand() * 0.14;
    cyl(g, 0x5f9623, a, h / 2, b, 0.01, h, 5);
    for (let j = 0; j < 5; j++) {
      const angle = j * Math.PI * 0.4;
      rock(g, 0xfffdf0, a + Math.cos(angle) * 0.044, h, b + Math.sin(angle) * 0.044, 0.041, 0.031, 0.041);
    }
    rock(g, 0xffba14, a, h + 0.02, b, 0.033);
  }
}
export function bed(g, x, z, w, d, h, seed, plantTree = false) {
  const rand = randomSequence(seed);
  box(g, 0xe4ded1, x, h / 2, z, w, h, d, 0.024);
  box(g, 0x90b059, x, h, z, w - 0.14, 0.042, d - 0.14, 0.019);
  contact(g, x, 0, z, w * 1.65, d * 1.6, 0.27);
  const n = Math.round(w * d * 1.7);
  for (let i = 0; i < n; i++) {
    const a = x + (rand() - 0.5) * (w - 0.38),
      b = z + (rand() - 0.5) * (d - 0.38);
    if (plantTree && Math.hypot(a - x, b - z) < 0.53) continue;
    const r = 0.11 + rand() * 0.21;
    const color = [0x437b56, 0x749c4a, 0xb3bd4d, 0xc2c6cc, 0x8d9eac][Math.floor(rand() * 5)];
    rock(g, color, a, h + r * 0.29, b, r * 1.14, r * 0.96, r);
    contact(g, a, h + 0.022, b, r * 3, r * 3);
  }
  // All the stems in a bed share a local ground plane.
  const stems = group(g, x, h + 0.012, z);
  const row = Math.min(d * 0.21, Math.max(0, (d - 0.56) / 2));
  flowers(stems, w * 0.23, row, seed + 1, w, d);
  if (w > 1.5) flowers(stems, -w * 0.29, row, seed + 62, w, d);
  const greens = [0x2b6c49, 0x499356, 0x83a65b];
  const tufts = Math.ceil(2 * (w + d));
  for (let i = 0; i < tufts; i++) {
    const a = ((i + rand()) / tufts - 0.5) * (w - 0.34);
    const b = (rand() - 0.5) * (d - 0.34);
    if (plantTree && Math.hypot(a, b) < 0.35) continue;
    for (let j = 0; j < 5; j++) {
      const length = 0.17 + rand() * 0.17;
      const blade = cyl(stems, greens[j % 3], a, 0, b, 0.04, length, 4, 0);
      blade.rotation.y = j * 2.4 + i;
      blade.rotation.z = 0.13 + rand() * 0.73;
      blade.translateY(length / 2);
    }
  }
  return stems;
}
function bench(g, x, z) {
  const b = group(g, x, 0, z);
  for (const a of [-0.69, 0.69]) {
    for (const s of [-0.18, 0.18]) box(b, 0x495873, a, 0.21, s, 0.076, 0.42, 0.068);
    box(b, 0x495873, a, 0.426, 0, 0.08, 0.036, 0.46);
    box(b, 0x495873, a, 0.69, -0.21, 0.065, 0.65, 0.08).rotation.x = -0.17;
  }
  for (let j = -1; j <= 1; j++) box(b, wood, 0, 0.48, j * 0.18, 1.72, 0.073, 0.163, 0.015);
  for (let j = 0; j < 2; j++) box(b, wood, 0, 0.72 + j * 0.19, -0.146 - j * 0.035, 1.72, 0.16, 0.065, 0.014).rotation.x = -0.17;
  contact(b, 0, 0, 0, 2.28, 1.2);
}
function rail(g, a, b) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.05);
  const color = 0x65777b;
  for (let i = 0; i <= n; i++) {
    const [x, y, z] = a.map((v, j) => v + ((b[j] - v) * i) / n);
    cyl(g, color, x, y + 0.36, z, 0.024, 0.77);
    cyl(g, silver, x, y + 0.017, z, 0.049, 0.055);
  }
  for (const h of [0.74, 0.18]) beam(g, color, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], h > 0.5 ? 0.038 : 0.018, 10);
}
// A low-contrast tiled finish drawn in world units across the entire polygon.
function floorShade(g, y, areas) {
  const map = document.createElement("canvas");
  map.width = map.height = 1024;
  const c = map.getContext("2d");
  c.fillStyle = "#11122c";
  for (const [x, z, w, d, pad, opacity] of areas) {
    c.globalAlpha = opacity;
    c.filter = "blur(" + pad * 64 + "px)";
    c.fillRect(512 + (x - w / 2) * 64, 512 + (z - d / 2) * 64, w * 64, d * 64);
  }
  const tex = new T.CanvasTexture(map);
  tex.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const surface = new T.Mesh(new T.PlaneGeometry(16, 16), mat);
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = y + 0.005;
  g.add(surface);
}
function paving(g) {
  const pavement = slab(g, perimeter, -0.04, 0, 0xf4eee5);
  const geo = pavement.geometry;
  const pos = geo.attributes.position,
    uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 0.81, pos.getZ(i) / 0.81);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f6f1ea";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#d4cbbf";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  tex.colorSpace = T.SRGBColorSpace;
  pavement.material = new T.MeshLambertMaterial({ map: tex });
}
function baseShadow(g) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.shadowColor = "rgba(28,46,107,0.53)";
  ctx.shadowBlur = 13;
  ctx.shadowOffsetX = 8;
  ctx.shadowOffsetY = -4;
  ctx.fillStyle = "#667290";
  ctx.beginPath();
  for (const [x, z] of perimeter) ctx.lineTo(256 + x * 27, 256 + z * 27);
  ctx.closePath();
  ctx.fill();
  const shadow = new T.Mesh(
    new T.PlaneGeometry(512 / 27, 512 / 27),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(canvas), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.46;
  g.add(shadow);
}
export function grounds(g) {
  baseShadow(g);
  slab(g, perimeter, -0.45, -0.04, 0xe9e2d6);
  paving(g);
  // Soft contact at wall bases, treads, planters and shop fixtures.
  floorShade(g, 0, [
    [3.95, -4.38, 4.73, 3.57, 0.22, 0.42],
    [3.98, -3.44, 4.51, 2.24, 0.35, 0.24],
    [4.08, -2.46, 1.6, 0.57, 0.09, 0.5],
    [2.17, -2.26, 1.16, 0.87, 0.15, 0.57],
    [6.18, -3.9, 0.29, 2.92, 0.16, 0.52],
    [0.87, -0.45, 1.94, 2.11, 0.18, 0.45],
    [-1.6, 2, 1.97, 1.93, 0.11, 0.45],
    [-1.85, 4.07, 1.62, 2.11, 0.18, 0.44],
    [-0.77, 5.82, 3.55, 1.46, 0.12, 0.38],
    [-3.1, 1.54, 1.46, 2, 0.12, 0.34],
    [4.54, 3.47, 1.59, 1.11, 0.11, 0.42],
    [6.01, 1.45, 0.94, 1.35, 0.12, 0.35],
    [2.63, 4.64, 1.53, 0.68, 0.1, 0.35],
    [-0.68, 0.53, 1.8, 0.57, 0.22, 0.52],
  ]);
  floorShade(g, terrace, [
    [-6.78, 3.56, 0.31, 5.8, 0.12, 0.43],
    [-4.8, 0.64, 4.34, 0.25, 0.11, 0.44],
    [-5.22, 6.44, 3.29, 0.106, 0.09, 0.51],
    [-6.37, 2.21, 0.74, 2.36, 0.26, 0.34],
    [-4.89, 1.24, 1.79, 0.82, 0.24, 0.33],
    [-5.27, 1.42, 0.58, 0.68, 0.15, 0.43],
  ]);
  box(g, 0xe5dfd4, -4.75, (terrace - 0.1) / 2, 3.75, 4.5, terrace - 0.1, 6.5, 0.022);
  box(g, white, -4.75, terrace - 0.05, 3.75, 4.5, 0.1, 6.5, 0.015);
  const { start, end, left, right, steps } = stairs;
  const width = (end - start) / steps;
  for (let j = 0; j < steps; j++) {
    const h = terrace * (1 - j / steps);
    box(g, 0xf4eee7, start + (j + 0.5) * width, h / 2, (left + right) / 2, width, h, right - left, 0.012);
  }
  // Wedge between two rails, with the same grade used for robot navigation.
  const rampProfile = new T.Shape([new T.Vector2(ramp.start, 0), new T.Vector2(ramp.end, 0), new T.Vector2(ramp.start, terrace)]);
  const wedge = new T.Mesh(
    new T.ExtrudeGeometry(rampProfile, { depth: ramp.right - ramp.left, bevelEnabled: false }),
    new T.MeshStandardMaterial({ color: 0xece7de }),
  );
  wedge.position.z = ramp.left;
  g.add(wedge);
  for (const z of [ramp.left + 0.05, ramp.right - 0.05]) rail(g, [ramp.start, terrace, z], [ramp.end, 0, z]);
  rail(g, [-2.52, terrace, 3.03], [-2.52, terrace, 5.15]);
  rail(g, [-2.52, terrace, 0.56], [-2.52, terrace, 1.04]);
  const plants = [
    bed(g, -1.82, 4.07, 1.36, 2.08, 0.49, 11),
    bed(g, -1.62, 6.77, 1.72, 0.43, 0.42, 89),
    bed(g, 0.87, -0.51, 1.82, 1.88, 0.43, 41, true),
    bed(g, 1.07, -4.1, 1.21, 3.2, 0.5, 44, true),
    bed(g, 4.54, 3.5, 1.62, 1, 0.32, 117),
    bed(g, 6.11, 1.44, 0.98, 1.32, 0.27, 391),
    bed(g, 2.63, 4.68, 1.45, 0.64, 0.23, 183),
    bed(g, -1.72, 0.11, 2.34, 0.67, 0.35, 293),
  ];
  const trees = [tree(g, 0.88, 0.45, -0.48, 0.98), tree(g, 0.76, 0.52, -4.91, 0.698)];
  bench(g, -0.69, 0.775);
  const bag = group(g, -1.193, 0.52, 0.768);
  bag.rotation.y = 0.214;
  box(bag, 0xac512d, 0, 0.305, 0, 0.514, 0.616, 0.316, 0.088);
  box(bag, 0xe59141, 0, 0.221, 0.178, 0.415, 0.296, 0.135, 0.049);
  box(bag, 0x703f28, 0, 0.3, 0.247, 0.37, 0.025, 0.012);
  for (const x of [-0.08, 0.08]) box(bag, 0x63392f, x, 0.641, 0, 0.034, 0.084, 0.039);
  box(bag, 0x63392f, 0, 0.696, 0, 0.19, 0.039, 0.039);
  const random = randomSequence(1144);
  for (let i = 0; i < 19; i++) {
    const x = -0.2 + random() * 3.65,
      z = 1.15 + random() * 1.02;
    const leaf = rock(g, i % 2 === 0 ? 0xd9922c : 0xb1a74e, x, 0.012, z, 0.069, 0.012, 0.034);
    leaf.rotation.y = random() * 6.28;
    leaf.castShadow = false;
  }
  const lantern = new T.MeshBasicMaterial({ color: 0xf5f8ff });
  for (const [x, z] of posts) {
    cyl(g, 0xc1ccdd, x, 0.33, z, 0.1, 0.66, 16);
    cyl(g, blue, x, 0.5, z, 0.104, 0.14, 16);
    cyl(g, lantern, x, 0.65, z, 0.1, 0.065, 16, 0.93);
    contact(g, x, 0, z, 0.56, 0.56);
  }
  trees[1].scale.x *= 0.74;
  return { trees, plants, lantern };
}
