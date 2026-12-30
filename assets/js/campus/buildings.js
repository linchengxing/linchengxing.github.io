import * as T from "./three.module.min.js";
import { mesh, box, beam, cyl, ring, group, rock, oval, contact, white, silver, navy, wood, blue } from "./shapes.js";
import { vine } from "./grounds.js";
import { deskDiscs } from "./discs.js";
import { terrace, exhibits } from "./paths.js";

const wall = 0xf6efe2,
  edge = 0xc6ccd1,
  graphite = 0x314461;
const pane = new T.MeshPhysicalMaterial({
  color: 0x8fcbff,
  roughness: 0.19,
  transparent: true,
  opacity: 0.18,
  depthWrite: false,
  side: T.DoubleSide,
});
const glow = (c) => new T.MeshBasicMaterial({ color: c });
// The screen uses the same figure as the paper list or slide deck. A drawn
// training plot fills in while the local image decodes and for static renders.
function display(parent, name, image, invalidate) {
  const sheet = document.createElement("canvas");
  sheet.width = 480;
  sheet.height = 300;
  const ctx = sheet.getContext("2d");
  ctx.fillStyle = "#142d3e";
  ctx.fillRect(0, 0, 480, 300);
  ctx.fillStyle = "#ccdcd7";
  ctx.font = "bold 23px monospace";
  ctx.fillText(name, 24, 33);
  ctx.fillStyle = "#ee7944";
  ctx.fillRect(417, 19, 11, 11);
  ctx.fillStyle = "#fbcb56";
  ctx.fillRect(439, 19, 11, 11);
  ctx.lineWidth = 5;
  for (let j = 0; j < 2; j++) {
    ctx.beginPath();
    ctx.strokeStyle = j ? "#ffb64e" : "#b4ece3";
    for (let i = 0; i < 54; i++) {
      ctx.lineTo(18 + i * 8, 88 + 64 * j + 110 * Math.exp(-i / 10) + 10 * Math.sin(i * 1.46 + j) + 6 * Math.cos(i * 2.93));
    }
    ctx.stroke();
  }
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  mesh(parent, new T.PlaneGeometry(1.032, 0.642), new T.MeshBasicMaterial({ map }), 0, 0.55, 0.046);
  if (!image) return;
  image.loading = "eager";
  image
    .decode()
    .then(() => {
      const scale = Math.min(452 / image.naturalWidth, 230 / image.naturalHeight);
      const w = image.naturalWidth * scale,
        h = image.naturalHeight * scale;
      ctx.fillStyle = "#fffdf4";
      ctx.fillRect(0, 47, 480, 253);
      ctx.drawImage(image, (480 - w) * 0.5, 173 - h / 2, w, h);
      map.needsUpdate = true;
      invalidate();
    })
    .catch(() => {}); // Keep the local plot if a figure is unavailable.
}

function workNotes(g, y) {
  // A marked-up printout, a mechanical pencil and worn paperbacks.
  const pile = group(g, -6.423, y, 3.312);
  for (let i = 0; i < 3; i++) {
    const book = group(pile, 0, 0.066 * i, 0);
    book.rotation.y = 0.09 * i - 0.14;
    box(book, [navy, 0xb7482d, 0xe7ac40][i], 0, 0.033, 0, 0.52, 0.066, 0.406);
    box(book, white, 0.01, 0.033, 0, 0.513, 0.048, 0.41);
  }
  const paper = group(g, -6.088, y + 0.007, 3.825);
  paper.rotation.y = -0.22;
  box(paper, white, 0, 0.003, 0, 0.33, 0.009, 0.48);
  for (let j = 0; j < 6; j++) box(paper, j === 2 ? 0xe88c59 : silver, 0, 0.008, j * 0.052 - 0.176, 0.244, 0.002, j === 2 ? 0.028 : 0.012);
  beam(paper, 0xc34429, [-0.096, 0.035, 0.211], [0.219, 0.033, -0.094], 0.018);
  const headphones = group(g, -5.887, y - 0.074, 5.314);
  ring(headphones, navy, 0, 0, 0, 0.181, 0.015).rotation.y = Math.PI / 2;
  for (const side of [-1, 1]) {
    cyl(headphones, navy, 0, -0.091, side * 0.144, 0.103, 0.063, 16).rotation.x = Math.PI / 2;
    cyl(headphones, 0xe6a445, 0, -0.091, side * 0.174, 0.076, 0.024, 16).rotation.x = Math.PI / 2;
  }
}

export function desk(g, figures = [], invalidate = () => {}) {
  const top = 0.886;
  box(g, wood, -6.34, top - 0.056, 4.58, 0.93, 0.112, 3.09, 0.018);
  for (const z of [3.15, 5.93]) for (const x of [-6.64, -6.04]) box(g, graphite, x, 0.387, z, 0.065, 0.774, 0.065);
  box(g, 0x233960, -6.36, 0.37, 3.4, 0.57, 0.74, 0.38, 0.02);
  box(g, 0x448aff, -6.074, 0.53, 3.4, 0.012, 0.25, 0.015);
  for (const z of [4.15, 5.29]) {
    const m = group(g, -6.4, top, z);
    m.rotation.y = Math.PI / 2 + (z - 4.72) * 0.28;
    box(m, navy, 0, 0.02, 0, 0.4, 0.04, 0.23);
    box(m, graphite, 0, 0.2, 0, 0.077, 0.4, 0.08);
    box(m, navy, 0, 0.55, 0, 1.1, 0.71, 0.079, 0.019);
    display(m, z > 5 ? "PlayNavigation" : "DeformPIC", figures[z > 5 ? 1 : 0], invalidate);
  }
  workNotes(g, top);
  deskDiscs(g, top);
  box(g, navy, -6.03, top + 0.0175, 4.65, 0.23, 0.035, 0.68, 0.012);
  cyl(g, white, -6.16, top + 0.1, 5.81, 0.094, 0.2);
  cyl(g, 0x734321, -6.16, top + 0.202, 5.81, 0.072, 0.005);
  ring(g, white, -6.16, top + 0.1, 5.91, 0.057, 0.018).rotation.y = Math.PI / 2;
  const chair = group(g, -5.16, 0, 4.26);
  chair.rotation.y = -1.1;
  cyl(chair, navy, 0, 0.28, 0, 0.057, 0.5);
  for (let j = 0; j < 5; j++) {
    const a = Math.cos(1.257 * j) * 0.35,
      b = Math.sin(1.257 * j) * 0.35;
    beam(chair, navy, [0, 0.15, 0], [a, 0.085, b], 0.027);
    oval(chair, navy, a, 0.055, b, 0.055);
  }
  box(chair, blue, 0, 0.54, 0, 0.71, 0.15, 0.62, 0.071);
  box(chair, blue, 0, 0.85, -0.31, 0.67, 0.7, 0.143, 0.071).rotation.x = -0.13;
  contact(g, -5.16, 0, 4.26, 1.32, 1.25);
  contact(g, -6.37, 0, 4.56, 2.39, 4.2);
}
function shelf(g) {
  // The plinth, closed cupboards and open shelves share one floor datum.
  const unit = group(g, -6.57, 0, 1.96);
  const plinth = 0.07,
    cabinet = 0.56,
    board = 0.06,
    pitch = 0.53;
  const base = plinth + cabinet,
    top = base + 3 * pitch + board;
  box(unit, 0x875635, -0.02, plinth / 2, 0, 0.42, plinth, 1.8);
  box(unit, 0xb17a44, -0.02, plinth + cabinet / 2, 0, 0.44, cabinet, 1.88);
  for (const z of [-0.62, 0, 0.62]) {
    box(unit, 0xe4a568, 0.22, plinth + cabinet / 2, z, 0.04, cabinet - 0.02, 0.604, 0.009);
    box(unit, graphite, 0.252, base - 0.1, z, 0.026, 0.025, 0.17, 0.006);
  }
  contact(unit, 0.04, 0, 0, 1.06, 2.42, 0.46);
  box(unit, 0xbd8547, -0.21, (base + top) / 2, 0, 0.06, top - base, 1.88);
  for (const z of [-0.91, 0.91]) box(unit, wood, 0.03, (base + top) / 2, z, 0.42, top - base, 0.06);
  for (let i = 0; i <= 3; i++) box(unit, wood, 0.03, base + i * pitch + board / 2, 0, 0.42, board, 1.76);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 12; j++) {
      const h = 0.28 + 0.12 * Math.abs(Math.sin(i * 3 - j * 7));
      if ((j + i * 3) % 11 < 2) continue;
      box(
        unit,
        [0xf9e3ac, 0x9a4939, white, 0x256367, 0xe49b38, navy][(j + i * 5) % 6],
        0.03,
        base + board + i * pitch + h / 2,
        (j - 5.5) * 0.14,
        0.32,
        h,
        0.123,
      );
    }
  const pot = group(unit, 0.069, top, -0.49);
  pot.rotation.y = Math.PI / 2;
  cyl(pot, white, 0, 0.125, 0, 0.119, 0.25, 10, 1.33);
  vine(pot, 0, 0.256, 0.172, 0.72);
  for (let j = 0; j < 6; j++) rock(pot, 0x74ad25, Math.cos(j) * 0.113, 0.305, Math.sin(j) * 0.115, 0.09, 0.15, 0.08).rotation.x = 0.7;
}
function workstation(g) {
  const {
    center: [x, z],
    surface,
  } = exhibits["point-clouds"];
  const table = group(g, x, 0, z);
  const legs = surface - 0.11;
  box(table, wood, 0, surface - 0.055, 0, 1.62, 0.11, 1.1, 0.02);
  for (const a of [-0.71, 0.71]) for (const b of [-0.42, 0.42]) box(table, graphite, a, legs / 2, b, 0.06, legs, 0.06);
  const chest = group(table, -0.36, 0, 0.1);
  box(chest, 0x883824, 0, 0.035, 0, 0.45, 0.07, 0.54);
  box(chest, 0xc05132, 0, 0.405, 0, 0.52, 0.67, 0.63, 0.02);
  for (let i = 0; i < 4; i++) box(chest, edge, 0, 0.17 + i * 0.153, 0.324, 0.36, 0.025, 0.02);
  contact(table, -0.36, 0, 0.1, 0.92, 1.12);
}
export function labBuilding(parent, figures, invalidate) {
  const g = group(parent, 0, terrace, 0);
  box(g, wall, -6.91, 1.29, 3.51, 0.18, 2.58, 6.02);
  box(g, wall, -4.7, 1.29, 0.585, 4.4, 2.58, 0.17);
  box(g, 0x97a3b0, -6.81, 0.07, 3.53, 0.02, 0.14, 5.8);
  box(g, graphite, -3.36, 1.04, 0.68, 1.19, 2.08, 0.046);
  box(g, blue, -3.36, 1.014, 0.713, 1.09, 2.01, 0.051, 0.011);
  box(g, silver, -3.7, 0.95, 0.766, 0.18, 0.042, 0.06);
  // A narrow window, a lab notice and three pinned sketches above the screens.
  box(g, navy, -3.36, 1.498, 0.746, 0.74, 0.64, 0.018);
  box(g, 0x9bc7ce, -3.36, 1.498, 0.758, 0.65, 0.563, 0.018);
  box(g, white, -3.04, 1.01, 0.753, 0.282, 0.349, 0.01).rotation.z = 0.07;
  for (let j = 0; j < 3; j++) box(g, silver, -3.038, 1.107 - j * 0.062, 0.763, 0.223, 0.015, 0.004);
  const board = group(g, -6.771, 2.102, 4.19);
  board.rotation.y = Math.PI / 2;
  box(board, wood, 0, 0, 0, 2.146, 0.706, 0.07);
  box(board, 0xb18258, 0, 0, 0.041, 2.034, 0.619, 0.037);
  for (let j = 0; j < 3; j++) {
    const note = group(board, (j - 1) * 0.52 - 0.077, 0, 0.074);
    note.rotation.z = Math.sin(2.7 * j + 1) * 0.126;
    box(note, j === 0 ? 0xffeda7 : white, 0, 0, 0, 0.412, 0.495, 0.014);
    box(note, j === 2 ? 0x68a19a : 0x7294b1, 0, 0.044, 0.013, 0.333, 0.19, 0.007);
    for (let k = 0; k < 2; k++) box(note, navy, 0, -0.122 - 0.052 * k, 0.015, 0.328, 0.014, 0.007);
    cyl(note, j === 1 ? blue : 0xd44d34, 0, 0.195, 0.037, 0.031, 0.049, 10).rotation.x = Math.PI / 2;
  }
  for (let j = 0; j < 2; j++) box(board, j ? 0xf78b48 : 0xffe16f, 0.841, 0.112 - 0.253 * j, 0.077, 0.198, 0.191, 0.021).rotation.z = -0.11;
  const clock = group(g, -6.767, 2.128, 5.825);
  clock.rotation.y = Math.PI / 2;
  cyl(clock, navy, 0, 0, 0, 0.283, 0.107, 32).rotation.x = Math.PI / 2;
  cyl(clock, 0xffefd7, 0, 0, 0.057, 0.246, 0.019, 32).rotation.x = Math.PI / 2;
  // The lab keeps Chengdu time, wherever the visitor happens to be.
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    box(clock, navy, Math.sin(a) * 0.218, Math.cos(a) * 0.218, 0.069, 0.01, i % 3 ? 0.018 : 0.036, 0.004).rotation.z = -a;
  }
  const hour = group(clock),
    minute = group(clock);
  // Unlit hands stay separate from the static geometry batch.
  box(hour, glow(navy), 0, 0.063, 0.081, 0.039, 0.171, 0.012);
  box(minute, glow(0xb74428), 0, 0.084, 0.096, 0.024, 0.23, 0.01);
  cyl(clock, navy, 0, 0, 0.107, 0.027, 0.014).rotation.x = Math.PI / 2;
  desk(g, figures, invalidate);
  shelf(g);
  workstation(g);
  for (let i = 0; i < 4; i++) {
    const x = -6.86 + i * 1.06;
    box(g, 0x5c7089, x, 0.94, 6.46, 0.055, 1.88, 0.057);
    if (i < 3) box(g, pane, x + 0.53, 0.98, 6.46, 1.03, 1.78, 0.016);
  }
  box(g, graphite, -5.27, 1.9, 6.46, 3.26, 0.063, 0.077);
  box(g, edge, -5.27, 0.064, 6.46, 3.26, 0.128, 0.11);
  for (let j = 0; j < 3; j++) {
    const x = -6.56 + 1.52 * j;
    vine(g, x, 0.05, 7.03, 0.84);
    rock(g, 0x83b931, x, 0.11, 6.74, 0.42, 0.2, 0.28);
    rock(g, 0x5d9226, x + 0.23, 0.12, 6.78, 0.19, 0.18, 0.16);
  }
  return (now) => {
    const m = now.getUTCMinutes();
    minute.rotation.z = (-m * Math.PI) / 30;
    hour.rotation.z = (-(((now.getUTCHours() + 8) % 12) + m / 60) * Math.PI) / 6;
  };
}
function bike(g) {
  const b = group(g, 6.58, 0, -4.05);
  b.rotation.y = -1.76;
  for (const x of [-0.57, 0.57]) {
    ring(b, navy, x, 0.327, 0, 0.3, 0.033);
    ring(b, silver, x, 0.327, 0, 0.264, 0.011);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 6,
        c = 0.266 * Math.cos(a),
        s = 0.266 * Math.sin(a);
      beam(b, silver, [x - c, 0.327 - s, 0], [x + c, 0.327 + s, 0], 0.006, 4);
    }
  }
  const p = [
    [-0.57, 0.327, 0],
    [-0.09, 0.32, 0],
    [-0.23, 0.79, 0],
    [0.37, 0.77, 0],
    [0.57, 0.327, 0],
    [0.33, 0.93, 0],
  ];
  for (const [i, j] of [
    [0, 1],
    [1, 2],
    [2, 0],
    [2, 3],
    [3, 1],
    [3, 4],
    [3, 5],
  ])
    beam(b, 0xde5d2f, p[i], p[j], 0.031);
  beam(b, graphite, p[2], [-0.26, 0.91, 0], 0.024);
  beam(b, graphite, [0.33, 0.93, -0.22], [0.33, 0.93, 0.22], 0.023);
  box(b, navy, -0.26, 0.93, 0, 0.24, 0.068, 0.13, 0.031);
  ring(b, graphite, -0.09, 0.32, 0, 0.093, 0.02);
  beam(b, graphite, [-0.19, 0.32, 0], [-0.31, 0.012, -0.195], 0.016);
  box(b, navy, -0.31, 0.012, -0.195, 0.065, 0.024, 0.038);
  contact(b, 0, 0, 0, 2.27, 0.57);
}
const bottleColors = [0xff7041, 0x3886db, 0xffcb40, 0xe74339, 0x80bf67, 0xfff5ce, 0x63caff];
function vending(g) {
  const v = group(g, 2.17, 0, -2.26);
  box(v, 0xdf5530, 0, 0.91, 0, 1.03, 1.82, 0.77, 0.04);
  box(v, glow(0xc2e8ff), 0, 1.27, 0.39, 0.85, 0.83, 0.03);
  for (let i = 0; i < 3; i++) {
    box(v, white, 0, 0.89 + i * 0.26, 0.428, 0.8, 0.045, 0.076);
    for (let j = 0; j < 5; j++) cyl(v, bottleColors[(j + 3 * i) % 7], (j - 2) * 0.145, 1.0025 + i * 0.26, 0.431, 0.055, 0.18, 8);
  }
  box(v, navy, 0.25, 0.664, 0.39, 0.23, 0.22, 0.037);
  box(v, 0xf7b900, 0.24, 0.73, 0.413, 0.12, 0.032, 0.014);
  box(v, 0xb74c2c, 0, 0.31, 0.39, 0.69, 0.24, 0.046);
  box(v, silver, 0, 0.34, 0.42, 0.61, 0.1, 0.018);
  contact(v, 0, 0, 0, 1.72, 1.36);
}
function coffeeSign(g) {
  const s = group(g, 6.29, 1.98, -3.22);
  s.rotation.y = Math.PI / 2;
  box(s, 0x1c615f, 0, 0, 0, 0.76, 0.87, 0.12, 0.046);
  cyl(s, white, -0.021, -0.089, 0.062, 0.125, 0.18, 14, 1.33);
  ring(s, white, 0.116, -0.076, 0.084, 0.073, 0.016);
  box(s, white, 0, -0.202, 0.077, 0.412, 0.027, 0.04);
  for (const x of [-0.09, 0, 0.09]) {
    beam(s, white, [x, 0.055, 0.065], [x + 0.03, 0.129, 0.065], 0.012);
    beam(s, white, [x + 0.03, 0.129, 0.065], [x, 0.21, 0.065], 0.012);
  }
}
export function storeBuilding(g, live) {
  // Shelves sit behind the shopfront so the view changes as the camera turns.
  box(g, wall, 3.98, 1.52, -4.53, 4.56, 3.04, 3.43, 0.025);
  const glazing = glow(0xaec4bf);
  box(g, glazing, 4.01, 1.12, -2.8, 4.12, 2.2, 0.06);
  for (const x of [2.88, 5.35]) {
    box(g, 0x907252, x, 0.136, -2.691, 1.06, 0.272, 0.163);
    for (const side of [-1, 1]) box(g, wood, x + side * 0.55, 1.055, -2.691, 0.04, 2.11, 0.163);
    for (let i = 0; i < 5; i++) {
      const shelfY = 0.3 + i * 0.37;
      box(g, wood, x, shelfY, -2.691, 1.06, 0.056, 0.163);
      for (let j = 0; j < 6; j++) {
        box(g, bottleColors[(i * 4 + j * 11) % 7], x + (j - 2.5) * 0.16, shelfY + 0.028 + 0.12, -2.69, 0.134, 0.24, 0.12);
      }
    }
  }
  for (const x of [2.08, 3.46, 4.69, 5.99]) {
    box(g, graphite, x, 1.1, -2.564, 0.054, 2.2, 0.055);
  }
  for (const x of [2.77, 5.34]) box(g, pane, x, 1.13, -2.574, 1.28, 2.16, 0.028);
  // A darker recess is visible between the two sliding panels.
  box(g, 0x40506b, 4.075, 1.02, -2.762, 1.16, 2.04, 0.018);
  box(g, 0xac8760, 4.075, 0.3, -2.737, 1.16, 0.6, 0.037);
  const doors = [];
  for (const side of [-1, 1]) {
    const d = group(live, 4.075 + side * 0.298, 0, -2.525);
    box(d, new T.MeshBasicMaterial({ color: 0xb3dbf0, transparent: true, opacity: 0.56 }), 0, 1.09, 0, 0.592, 2.13, 0.032);
    for (const x of [-0.285, 0.285]) box(d, graphite, x, 1.1, 0, 0.034, 2.2, 0.038);
    box(d, white, 0, 0.94, 0.027, 0.56, 0.061, 0.023);
    box(d, graphite, 0, 0.085, 0, 0.587, 0.095, 0.069);
    box(d, silver, -side * 0.19, 1.16, 0.061, 0.031, 0.44, 0.047);
    doors.push(d);
  }
  box(g, 0xc0c2c1, 4.075, 0.04, -2.434, 1.52, 0.08, 0.48, 0.012);
  for (let i = 0; i < 11; i++) {
    const x = 1.67 + (i + 0.5) * 0.42,
      c = i % 2 ? 0xffecbf : 0x2a7168;
    box(g, c, x, 2.495, -2.415, 0.42, 0.074, 1.145).rotation.x = 0.55;
    box(g, c, x, 2.12, -1.942, 0.42, 0.203, 0.083, 0.009);
  }
  box(g, 0xede7da, 3.98, 3.02, -4.53, 4.7, 0.2, 3.53, 0.025);
  box(g, 0xd6d0c5, 3.98, 3.13, -4.53, 4.41, 0.024, 3.25);
  for (const x of [1.68, 6.28]) box(g, white, x, 3.17, -4.53, 0.104, 0.164, 3.51);
  for (const z of [-6.24, -2.82]) box(g, white, 3.98, 3.17, z, 4.68, 0.164, 0.105);
  box(g, 0xedece5, 4.96, 3.42, -5.29, 1.02, 0.6, 0.805, 0.032);
  box(g, graphite, 4.96, 3.41, -4.88, 0.78, 0.38, 0.03);
  for (let j = 0; j < 6; j++) box(g, silver, 4.96, 3.24 + j * 0.069, -4.853, 0.79, 0.027, 0.034);
  beam(g, silver, [4.9, 3.32, -5.29], [3.35, 3.32, -5.29], 0.05);
  beam(g, silver, [3.35, 3.32, -5.29], [3.35, 3.14, -5.29], 0.05);
  contact(g, 4.93, 3.145, -5.24, 1.92, 1.45);
  const ivy = group(g, 6.345, 3.19, -5.81);
  ivy.rotation.y = Math.PI / 2;
  vine(ivy, 0, 0, 0, 1.28);
  rock(g, 0x6c9e20, 6.13, 3.25, -5.81, 0.28, 0.15, 0.34);
  // A campus noticeboard, tucked behind the parked bicycle.
  const notices = group(g, 6.291, 1.71, -4.82);
  notices.rotation.y = Math.PI / 2;
  box(notices, wood, 0, 0, 0, 1.74, 1.114, 0.084);
  box(notices, 0x3a5952, 0, 0, 0.056, 1.616, 0.988, 0.053);
  for (let i = 0; i < 3; i++) {
    const print = group(notices, 0.502 * (i - 1), i === 1 ? 0.026 : -0.03, 0.097);
    print.rotation.z = 0.077 * Math.cos(i * 3.5);
    box(print, white, 0, 0, 0, 0.436, 0.724, 0.019);
    box(print, [0xe7ae55, 0xe05a3a, 0x317e82][i], 0, 0.038, 0.013, 0.366, 0.389, 0.01);
    for (let k = 0; k < 2; k++) box(print, navy, 0, -0.217 - 0.057 * k, 0.012, 0.32 - 0.069 * k, 0.019, 0.012);
    box(print, 0xe5d4ad, 0, 0.35, 0.019, 0.16, 0.086, 0.014);
  }
  coffeeSign(g);
  vending(g);
  bike(g);
  cyl(g, white, 5.94, 0.26, -2.23, 0.22, 0.52, 10, 1.24);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI * 0.25;
    const l = rock(g, i % 2 ? 0x80b638 : 0x3c8638, 5.94 + 0.15 * Math.sin(a), 0.7, -2.23 + 0.15 * Math.cos(a), 0.09, 0.32, 0.075);
    l.rotation.z = -Math.sin(a) * 0.77;
    l.rotation.x = Math.cos(a) * 0.77;
  }
  return { doors, glazing };
}
