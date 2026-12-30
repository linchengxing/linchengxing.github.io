// Three miniature, silent sleeve illustrations. Work at 128 units per print,
// with enough negative space for the shapes to survive the overview's mipmaps.
const side = 128;
export const spacing = 10 / side;

function shape(ctx, fill, path, stroke, width = 1) {
  const outline = new Path2D(path);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(outline);
  }
  if (stroke) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke(outline);
  }
}
function dab(ctx, color, x, y, w, h, angle = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  ctx.fill();
}
function type(ctx, text, font, color, x, y) {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.fillText(text, x, y);
}

// Different Class. A wedding party in the light under a canopy of leaves.
function wedding(ctx, random) {
  const cream = "#fff3d4";
  ctx.fillStyle = "#07090a";
  ctx.fillRect(0, 0, side, side);
  shape(ctx, null, "M52 2H76Q79 2 79 5V12H49V5Q49 2 52 2Z", cream, 0.8);
  type(ctx, "PULP", "bold 9px sans-serif", cream, 64, 10.5);
  type(ctx, "DIFFERENT", "bold 5px serif", cream, 64, 17);
  type(ctx, "CLASS", "bold 8px serif", cream, 64, 23);
  const photo = new Path2D("M19 27H109Q119 27 119 37V109Q119 119 109 119H19Q9 119 9 109V37Q9 27 19 27Z");
  ctx.strokeStyle = cream;
  ctx.lineWidth = 2.2;
  ctx.stroke(photo);
  ctx.clip(photo);
  const trees = ctx.createLinearGradient(0, 26, 0, 78);
  trees.addColorStop(0, "#b1cfb6");
  trees.addColorStop(0.2, "#124536");
  trees.addColorStop(1, "#091412");
  ctx.fillStyle = trees;
  ctx.fillRect(9, 27, 110, 92);
  for (let i = 0; i < 180; i++) {
    const x = 9 + random() * 110;
    dab(ctx, i % 4 ? "#06231aa8" : "#41785596", x, 27 + random() * 17, 1 + 6 * random(), 3 + 6 * random(), x);
  }
  shape(ctx, "#d1b277", "M9 108Q58 98 119 108V120H9Z");
  dab(ctx, "#422e24", 65, 106, 47, 3);
  const coats = ["#d99a36", "#31332f", "#1b2022", "#8b9084", "#222329", "#f7eccf", "#1e2326", "#df9834", "#484847", "#cecbb9", "#efe5d0", "#373330"];
  for (const [i, color] of coats.entries()) {
    const pale = [4, 8, 10].includes(i);
    ctx.save();
    ctx.translate(23 + i * 7.5, 106);
    ctx.scale(1, 0.88 + 0.16 * random());
    shape(ctx, color, i === 5 ? "M-3 -26L3 -26L7 0H-9L-4 -6Z" : "M-4 -25L0 -27L4 -25L3 0H1L0 -11L-1 0H-3Z");
    shape(ctx, i % 4 ? cream : "#713917", "M-2 -26H2L0 -21Z");
    dab(ctx, pale ? "#d9d9c8" : "#dd9352", 0, -29, 2.7, 3.4);
    dab(ctx, pale ? "#98978e" : "#502a1f", 0, -31, 3, 1.6);
    if (i === 5) {
      shape(ctx, "#fff9ead9", "M-2 -30Q1 -36 3 -28L5 -19H-5Z");
      dab(ctx, "#8b592a", 0, -28, 2, 2.6);
    }
    if (i === 5 || i % 3 === 1) {
      dab(ctx, "#788058", 2, -16, 3, 3);
      dab(ctx, cream, 1, -17, 1.8, 1.3);
      dab(ctx, "#edaa37", 4, -16, 1.7, 1.4);
    }
    ctx.restore();
  }
}

// Scary Monsters. Copper, a folded paper collar and a charcoal silhouette.
function shadow(ctx) {
  const sepia = "#54332b";
  ctx.fillStyle = "#fffbef";
  ctx.fillRect(0, 0, side, side);
  shape(ctx, null, "M3 12L115 13V116L3 115", sepia, 0.8);
  const shade = ctx.createLinearGradient(46, 10, 94, 115);
  shade.addColorStop(0, "#302329");
  shade.addColorStop(0.54, "#755a56");
  shade.addColorStop(1, "#30262b");
  shape(
    ctx,
    shade,
    "M52 115L44 61L49 45L48 27L57 18L60 13L78 13L85 22L82 31L77 35L77 41L70 44L69 48L63 49L83 60L90 59L105 43L114 39L107 52L97 60L102 72L93 71L98 79L85 78L89 86L78 90L87 97L77 101L91 115Z"
  );
  shape(ctx, "#c2a5a2", "M62 52L81 61L98 57L93 69L86 65L89 80L72 75Z");
  shape(ctx, "#ebbb8e", "M7 39L38 30L41 47L33 65L23 74L25 88L7 74L14 58Z");
  shape(ctx, "#fff6da", "M14 34L35 32L38 49L29 67L21 67L13 53Z");
  shape(ctx, "#b3491e", "M5 48L4 33L10 22L20 15L29 17L36 15L42 22L45 35L40 48L36 30L29 40L31 29L18 34L21 27L12 32Z");
  shape(ctx, "#ef902b", "M6 38L13 21L22 17L12 29L25 23L19 31L30 19L40 22L34 23L41 36L30 26L18 32L12 31Z");
  shape(ctx, sepia, "M14 43L23 44L20 46Z M31 45L38 45L33 47Z");
  shape(ctx, "#b6302a", "M19 59L25 58L31 61L24 61Z");
  shape(ctx, "#eff2f1", "M1 65L17 72L10 76L31 78L27 84L45 89L55 115H5Z", "#a3a6b7");
  shape(ctx, "#b5c3d5", "M2 73L23 82L10 83L36 96L20 95L41 116L28 115L6 88Z M31 84L49 101L39 95L48 114L36 102Z");
  shape(ctx, "#f3b187", "M21 86L35 79L42 82L51 94L36 88L33 83Z");
  // Tiny pen strokes around the edges, visible only up close.
  shape(ctx, null, "M64 10Q80 -5 71 9L78 5L78 9L86 3L84 10Q93 2 95 6T109 6L116 8", sepia, 1.5);
  ctx.translate(118, 94);
  ctx.rotate(Math.PI / 2);
  type(ctx, "Scary", "italic bold 12px serif", sepia, 0, 0);
  ctx.rotate(Math.PI / 2);
  type(ctx, "Monsters", "italic bold 11px serif", sepia, 33, -24);
}

// 13. Keep the irregular blue underpainting and the broad red strokes.
function thirteen(ctx, random) {
  ctx.fillStyle = "#b76535";
  ctx.fillRect(0, 0, side, side);
  shape(ctx, "#733429", "M0 19L35 27L88 5L128 84V128H0Z");
  shape(ctx, "#3d2544", "M27 20L35 15L77 17L99 128H25L15 53Z");
  shape(ctx, "#45212b", "M31 35Q29 -3 63 1L71 0L80 21Z");
  shape(ctx, "#703031", "M36 21Q41 1 64 5L74 11L44 15Z");
  const paint = ctx.createRadialGradient(65, 60, 6, 67, 60, 61);
  paint.addColorStop(0, "#f7761c");
  paint.addColorStop(0.57, "#e64618");
  paint.addColorStop(1, "#9c1c14");
  shape(ctx, paint, "M30 27L35 34L64 28L81 19L98 21L105 35L102 58L96 75L95 128H33L26 72L20 41Z");
  shape(ctx, "#ffa2296b", "M29 35L35 52L45 102L61 126L45 121L32 89Z M65 35L91 25L95 37L80 34Z");
  shape(ctx, "#c62c13ae", "M91 47L97 55L91 80L88 113L85 102Z M36 44L45 67L43 92Z");
  for (let i = 0; i < 300; i++) {
    const x = random() * side;
    dab(ctx, i % 2 ? "#ffb54a29" : "#7227212f", x, random() * side, 0.3 + random(), 1 + random() * 8, x * 0.03);
  }
  shape(ctx, null, "M6 15L15 8L15 21M19 9Q30 5 22 14Q33 15 20 21", "#271944", 2);
}

export function jacketSheet() {
  const sheet = document.createElement("canvas");
  sheet.width = 2 * side * (3 + 2 * spacing);
  sheet.height = 2 * side;
  const ctx = sheet.getContext("2d");
  ctx.scale(2, 2);
  // Stable brushwork across reloads, including the static cover render.
  let seed = 13;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const draw of [wedding, shadow, thirteen]) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, side, side);
    ctx.clip();
    draw(ctx, random);
    ctx.restore();
    ctx.translate(side * (1 + spacing), 0);
  }
  return sheet;
}
