import * as T from "./three.module.min.js";
import { group, mesh } from "./shapes.js";

// Small, original two-colour prints. The titles are part of the ink on
// the discs themselves, with no labels, hotspots or extra navigation.
function discPrint(isEmber) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ink = canvas.getContext("2d");
  const circle = (r, width, color) => {
    ink.beginPath();
    ink.arc(128, 128, r, 0, 2 * Math.PI);
    ink.lineWidth = width;
    ink.strokeStyle = color;
    ink.stroke();
  };
  if (isEmber) {
    const fire = ink.createRadialGradient(128, 128, 7, 128, 128, 125);
    for (const [at, color] of [
      [0, "#ffbc62"],
      [0.38, "#c25024"],
      [0.67, "#402425"],
      [1, "#19202b"],
    ])
      fire.addColorStop(at, color);
    ink.fillStyle = fire;
    ink.fillRect(0, 0, 256, 256);
    circle(60, 3, "#e68847");
    for (let i = 0; i < 55; i++) {
      const angle = i * 2.4,
        r = 47 + 36 * Math.sin(i * 13);
      ink.fillStyle = i % 2 ? "#ffcf76" : "#ff802c";
      ink.fillRect(128 + r * Math.cos(angle), 128 + r * Math.sin(angle), 2, 4);
    }
    ink.fillStyle = "#161b24";
    ink.beginPath();
    ink.moveTo(0, 159);
    for (let i = 0; i <= 32; i++) ink.lineTo(i * 8, 181 + 8 * Math.sin(4 * i) - Math.abs(i - 16) * 2.3);
    ink.lineTo(256, 256);
    ink.lineTo(0, 256);
    ink.fill();
    ink.fillStyle = "#fff0cc";
    ink.font = "bold 24px Georgia, serif";
    ink.textAlign = "center";
    ink.fillText("DARK SOULS", 128, 70);
  } else {
    ink.fillStyle = "#d6e4df";
    ink.fillRect(0, 0, 256, 256);
    for (const [layer, color] of ["#97b2b9", "#58727e", "#263e50"].entries()) {
      ink.fillStyle = color;
      ink.beginPath();
      ink.moveTo(0, 256);
      for (let i = 0; i <= 64; i++) {
        ink.lineTo(i * 4, 126 + layer * 37 + 20 * Math.sin(i / 6 + layer * 2) + 6 * Math.sin(i * 1.7));
      }
      ink.lineTo(256, 256);
      ink.fill();
    }
    ink.fillStyle = "#122333";
    ink.font = "bold 18px sans-serif";
    ink.textAlign = "center";
    ink.fillText("DEATH STRANDING", 128, 76);
    for (const x of [55, 80, 109, 147, 181, 201]) ink.fillRect(x, 77, 1.6, 43 + (x % 9) * 11);
  }
  circle(122, 6, "#acbcc2");
  circle(116, 2, "#f8efdb");
  circle(26, 16, "#bfcacc");
  circle(24, 2, "#6f8896");
  circle(18, 3, "#f8f4e9");
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshBasicMaterial({ map });
}

// Both discs rest on the wood in front of the notebook stack. The centre
// hole goes through both the printed annulus and the silver edge.
export function deskDiscs(parent, top) {
  const radius = 0.112,
    hole = 0.015,
    thickness = 0.006;
  const outline = new T.Shape();
  outline.absarc(0, 0, radius, 0, Math.PI * 2, false);
  const cutout = new T.Path();
  cutout.absarc(0, 0, hole, 0, Math.PI * 2, true);
  outline.holes.push(cutout);
  const blank = new T.ExtrudeGeometry(outline, { bevelEnabled: false, depth: thickness, curveSegments: 24 });
  const label = new T.RingGeometry(hole, radius, 48);
  for (const [x, z, angle, ember] of [
    [-6.024, 3.19, 1.36, true],
    [-6.007, 3.435, 1.78, false],
  ]) {
    const disc = group(parent, x, top, z);
    disc.rotation.y = angle;
    mesh(disc, blank, 0xa7b6c1, 0, 0, 0).rotation.x = -Math.PI / 2;
    mesh(disc, label, discPrint(ember), 0, thickness + 0.0005, 0).rotation.x = -Math.PI / 2;
  }
}
