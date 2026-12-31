import * as T from "./three.module.min.js";
import { jacketSheet, spacing } from "./sleeves.js";
import { beam, box, contact, cyl, group, mesh, navy, ring, silver, white, wood } from "./shapes.js";

const walnut = 0x774528,
  teal = 0x205953,
  brass = 0xe8b866,
  orange = 0xe76334,
  blueCase = 0x346588;
const paper = [0x456c7a, 0xebd5ae, 0x496258, 0xa34d30, 0xefe5cb, 0x242d40, 0xd89d45, 0x467f80];

// Local +Z faces the street. Shallow arcs catch the light like pressed vinyl.
function face(parent, color, x, y, z, radius, thickness) {
  cyl(parent, color, x, y, z, radius, thickness, 40).rotation.x = Math.PI / 2;
}
function disc(parent, x, y, z, radius, cd = false) {
  const g = group(parent, x, y, z);
  g.scale.setScalar(radius);
  face(g, cd ? 0xc3d9e0 : 0x15212d, 0, 0, 0, 1, 0.074);
  const gleam = new T.RingGeometry(0.42, 0.94, 10, 1, 0, 0.38);
  for (const a of [0.48, Math.PI + 0.48]) mesh(g, gleam, cd ? white : 0x444e5c, 0, 0, 0.041).rotation.z = a;
  face(g, cd ? silver : orange, 0, 0, 0.043, cd ? 0.23 : 0.344, 0.02);
  face(g, cd ? navy : white, 0, 0, 0.058, cd ? 0.128 : 0.071, 0.014);
  return g;
}

// Two short straps suspend a record from an iron bracket at the corner.
function hangingSign(g) {
  const arm = group(g, 6.26, 2.76, -3.04);
  arm.rotation.y = -0.456;
  beam(arm, navy, [0, 0, 0], [0.73, 0, 0], 0.032);
  beam(arm, navy, [0, -0.3, 0], [0.3, 0, 0], 0.023);
  box(arm, navy, 0, -0.14, 0, 0.075, 0.392, 0.092);
  for (const x of [0.28, 0.58]) beam(arm, brass, [x, 0, 0], [x, -0.24, 0], 0.017);
  const sign = group(arm, 0.43, -0.704, 0);
  sign.rotation.y = Math.PI / 2;
  face(sign, brass, 0, 0, 0, 0.536, 0.097);
  for (const side of [-1, 1]) {
    const lp = disc(sign, 0, 0, side * 0.055, 0.508);
    if (side < 0) lp.rotation.y = Math.PI;
    for (const r of [0.5, 0.73, 0.91]) ring(lp, 0x364252, 0, 0, 0.042, r, 0.009);
  }
}

function bins(g) {
  const bin = group(g, 2.17, 0, -2.235);
  contact(bin, 0, 0, 0, 1.56, 1.05, 0.41);
  for (const x of [-0.435, 0.435]) {
    for (const z of [-0.242, 0.242]) box(bin, walnut, x, 0.316, z, 0.068, 0.632, 0.068);
    box(bin, wood, x, 0.237, 0, 0.053, 0.068, 0.485);
  }
  box(bin, walnut, 0, 0.642, 0, 1.032, 0.076, 0.617);
  for (const x of [-0.49, 0, 0.49]) box(bin, wood, x, 0.806, 0, 0.048, 0.252, 0.609);
  box(bin, wood, 0, 0.849, -0.287, 1.032, 0.34, 0.054);
  for (const side of [-1, 1]) {
    const row = group(bin, side * 0.244, 0.68, 0);
    for (let i = 0; i < 11; i++) {
      const sleeve = group(row, Math.sin(i * 3) * 0.009, 0.005, 0.224 - 0.037 * i);
      sleeve.rotation.x = -0.14 - 0.012 * i;
      box(sleeve, paper[(i + 2 + side) % paper.length], 0, 0.205, 0, 0.414, 0.41, 0.029);
      if (i === 5) box(sleeve, white, 0.086 * side, 0.432, 0, 0.156, 0.069, 0.017);
      if (i === 0) {
        face(sleeve, side > 0 ? 0xefa03e : teal, 0, 0.259, 0.016, 0.116, 0.005);
        face(sleeve, white, 0, 0.259, 0.02, 0.028, 0.005);
      }
    }
    box(bin, brass, side * 0.244, 0.779, 0.318, 0.195, 0.092, 0.016);
    box(bin, white, side * 0.244, 0.779, 0.329, 0.157, 0.046, 0.012);
  }
  for (const level of [0.721, 0.823]) box(bin, wood, 0, level, 0.283, 1.04, 0.092, 0.056, 0.009);
}

// Shallow shelves, with the cases inserted spine-out and a few turned forward.
function spines(g, start, y, count, height, seed) {
  for (let i = 0; i < count; i++) {
    const h = height - (i % 3) * 0.006;
    const x = start + (i + 0.5) * 0.064;
    box(g, paper[(seed + 3 * i) % paper.length], x, y + h / 2, 0.073, 0.061, h, 0.136);
    if ((i + seed) % 3) box(g, white, x, y + h - 0.049, 0.143, 0.04, 0.024, 0.007);
  }
}

function windows(g) {
  for (const right of [false, true]) {
    const frame = group(g, right ? 5.34 : 2.77, 0, -2.77);
    box(frame, teal, 0, 0.13, 0.077, 1.27, 0.26, 0.154);
    for (const side of [-1, 1]) box(frame, walnut, side * 0.587, 1.14, 0.08, 0.063, 1.77, 0.16);
    for (const y of [0.31, 0.73, 1.15, 1.78]) box(frame, wood, 0, y - 0.028, 0.084, 1.12, 0.056, 0.168);
    for (let i = 0; i < 2; i++) spines(frame, -0.52, 0.31 + 0.42 * i, 16, right ? 0.322 : 0.29, 2 + i);
    // A disc slipped halfway out of its sleeve.
    const size = right ? 0.465 : 0.352;
    disc(frame, 0.144, 1.15 + size / 2, 0.061, size / 2, !right);
    box(frame, right ? 0xc06437 : blueCase, -0.145, 1.15 + size / 2, 0.102, size, size, 0.049);
    box(frame, 0xffdf95, -0.145, 1.15 + size * 0.864, 0.131, size, 0.046, 0.011);
    face(frame, white, -0.145, 1.15 + size * 0.43, 0.132, size * 0.208, 0.01);
  }
}

// Face the courtyard past the sliding doors. Each jacket rests on its own
// cardboard backing. One cutout texture prints all three without a glass tint.
function jacketShelf(bay) {
  const size = 0.572;
  const row = group(bay, 0, -0.691, 0.226);
  row.rotation.x = -0.06;
  for (const i of [-1, 0, 1]) {
    box(row, 0xf0dabb, i * size * (1 + spacing), size / 2, 0, size, size, 0.032);
  }
  const map = new T.CanvasTexture(jacketSheet());
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const print = new T.MeshLambertMaterial({ map, alphaTest: 0.5, emissiveMap: map, emissive: 0x87817c });
  const strip = new T.PlaneGeometry(size * (3 + 2 * spacing), size);
  mesh(row, strip, print, 0, size / 2, 0.017);
  box(bay, brass, 0, -0.686, 0.251, 1.886, 0.017, 0.018);
}

function sideDisplay(g, glazing) {
  const bay = group(g, 6.26, 1.85, -4.97);
  bay.rotation.y = Math.PI / 2;
  box(bay, teal, 0, 0, 0.021, 2.05, 1.545, 0.06, 0.02);
  box(bay, glazing, 0, 0.356, 0.06, 1.886, 0.678, 0.02);
  for (const s of [-1, 1]) {
    box(bay, wood, s * 0.984, 0, 0.126, 0.082, 1.545, 0.252);
    box(bay, wood, 0, s * 0.732, 0.126, 1.886, 0.08, 0.252);
  }
  box(bay, walnut, 0, -0.015, 0.125, 1.886, 0.064, 0.25);
  jacketShelf(bay);
  // Leave the upper shelf for the game discs.
  const shelf = group(bay, 0, 0.017, 0);
  box(shelf, teal, -0.346, 0.285, 0.079, 1.19, 0.57, 0.018);
  const pad = group(shelf, -0.332, 0.231, 0.159);
  box(pad, white, 0, 0, 0, 0.49, 0.39, 0.101);
  for (const x of [-0.235, 0.235]) face(pad, white, x, 0, 0, 0.231, 0.103);
  box(pad, navy, -0.234, 0, 0.061, 0.236, 0.08, 0.02);
  box(pad, navy, -0.234, 0, 0.063, 0.081, 0.236, 0.02);
  face(pad, teal, 0.178, -0.049, 0.06, 0.057, 0.025);
  face(pad, orange, 0.304, 0.049, 0.06, 0.057, 0.025);
  box(pad, silver, 0, -0.068, 0.056, 0.094, 0.029, 0.014);
  box(shelf, blueCase, 0.555, 0.292, 0.129, 0.47, 0.584, 0.05, 0.012);
  box(shelf, white, 0.555, 0.522, 0.156, 0.47, 0.063, 0.01);
  disc(shelf, 0.555, 0.249, 0.173, 0.201, true);
}

// Looking past the opening doors reveals the listening counter. Only
// the record moves. The arm, cabinet and back wall stay in the static batch.
function counter(g, live, glazing) {
  const x = 4.075;
  const cabinet = group(g, x, 0, -3.14);
  box(cabinet, teal, 0, 0.036, 0.04, 1.23, 0.072, 1);
  box(cabinet, walnut, 0, 0.433, 0, 1.23, 0.74, 0.746);
  box(cabinet, wood, 0, 0.832, 0, 1.23, 0.064, 0.81);
  for (const side of [-1, 1]) {
    box(cabinet, 0xae7545, side * 0.293, 0.434, 0.38, 0.56, 0.611, 0.023);
    box(cabinet, brass, side * 0.108, 0.598, 0.401, 0.094, 0.036, 0.02);
  }
  box(cabinet, navy, 0, 1.472, -0.49, 1.23, 1.604, 0.055);
  for (const y of [1.382, 1.865]) {
    box(cabinet, wood, 0, y, -0.36, 1.23, 0.05, 0.236);
    box(cabinet, glazing, 0, y - 0.042, -0.28, 1.14, 0.034, 0.044);
  }
  spines(group(cabinet, 0, 0, -0.454), -0.544, 1.407, 17, 0.345, 3);
  box(cabinet, 0xc4783c, -0.074, 0.917, 0.036, 0.802, 0.106, 0.624, 0.023);
  cyl(cabinet, silver, -0.15, 0.988, 0.036, 0.269, 0.036, 40);
  const lp = disc(live, x - 0.15, 1.016, -3.104, 0.248);
  lp.rotation.x = -Math.PI / 2;
  box(lp, white, 0.18, 0, 0.056, 0.098, 0.137, 0.006);
  cyl(cabinet, navy, 0.23, 1.033, -0.125, 0.056, 0.126, 16);
  beam(cabinet, white, [0.23, 1.091, -0.125], [0.063, 1.058, 0.114], 0.015);
  box(cabinet, orange, 0.058, 1.045, 0.115, 0.05, 0.029, 0.058);
  for (const z of [0.212, 0.278]) cyl(cabinet, silver, 0.203, 0.991, z, 0.023, 0.042);
  return lp;
}

export function shopDisplays(g, live, glazing) {
  hangingSign(g);
  windows(g);
  bins(g);
  sideDisplay(g, glazing);
  return counter(g, live, glazing);
}
