// Coordinates in metres on the x/z ground plane. Positive y is up.
export const perimeter = [
  [-7, 7],
  [-7, 0.5],
  [-3, 0.5],
  [-3, -0.25],
  [-0.5, -0.25],
  [-0.5, -1.75],
  [0.45, -1.75],
  [0.45, -5.75],
  [1.35, -5.75],
  [1.35, -6.5],
  [7.4, -6.5],
  [7.4, 1],
  [6.6, 1],
  [6.6, 2.1],
  [5.35, 2.1],
  [5.35, 4],
  [3.4, 4],
  [3.4, 5],
  [1.55, 5],
  [1.55, 6.65],
  [-0.75, 6.65],
  [-0.75, 7],
];
export const lab = [-3.36, 1.23],
  store = [4.12, -1.65];
// Exhibit centre, visitor position, footprint including walking clearance.
export const exhibits = {
  "point-clouds": { center: [-4.91, 1.32], surface: 0.875, stop: [-4.96, 2.58], bounds: [-6.07, 0.5, -3.75, 2.22] },
  vln: { center: [-0.16, 4.13], stop: [1.03, 4.12], bounds: [-1.04, 3.4, 0.82, 4.85] },
  playnavigation: { center: [4.47, 0.46], stop: [3.85, 0.71], bounds: [3.91, -0.04, 5.03, 0.96] },
};
export const terrace = 1.08;
export const stairs = { start: -2.5, end: -0.7, left: 1.08, right: 2.93, steps: 6 };
export const ramp = { start: -2.5, end: 1, left: 5.16, right: 6.55 };
export const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

export function height(x, z, surface = false) {
  if (x <= -2.5 && z >= 0.5) return terrace;
  for (const c of [stairs, ramp]) {
    if (x < c.start || x >= c.end || z < c.left || z > c.right) continue;
    const fraction = (c.end - x) / (c.end - c.start);
    return terrace * (surface && c.steps ? Math.ceil(fraction * c.steps) / c.steps : fraction);
  }
  return 0;
}

// Free space inset by the robot's footprint. The raised terrace is reachable
// only from the stairway and the long ramp, even when the target is above it.
const zones = [
  [-5.83, 2.02, -2.79, 6.05],
  [-3.64, 1.07, -2.8, 2.8],
  [-2.86, 1.35, -0.35, 2.65],
  [-2.86, 5.46, 1.3, 6.24],
  [-0.4, 0.99, 5.03, 3.16],
  [-0.4, 1.35, 1.22, 4.85],
  [1.07, 2.85, 3.01, 4.24],
  [0.85, 4.31, 1.28, 4.88],
  [1.22, 4.4, 1.3, 6.22],
  [2.25, -1.55, 5.01, 2.81],
  [3.15, -2.08, 5.55, 1.38],
  [4.7, -1.39, 6.63, 0.16],
  [4.74, -0.3, 5.68, 1.42],
];
const solids = [
  [-1.91, 0.21, 0.52, 1.4], // bench
  [-5.96, 3.51, -4.43, 4.93],
  ...Object.values(exhibits).map((item) => item.bounds),
  [1.9, -2.7, 3.01, -1.44], // outdoor record bins
  [5.26, -2.68, 6.78, -1.05], // flowerpot
  [3.85, 2.79, 5.36, 4],
  [5.53, 0.91, 6.7, 2.2],
];
export const posts = [
  [1.98, 4.02],
  [3.12, 3.53],
  [3.58, 2.18],
];
export function walkable([x, z]) {
  const inside = (r) => x >= r[0] && z >= r[1] && x <= r[2] && z <= r[3];
  return zones.some(inside) && !solids.some(inside) && !posts.some(([a, b]) => Math.hypot(x - a, z - b) < 0.37);
}
// Clip a segment to a rectangle. Check the union of traversable intervals
// to avoid slipping through a corner between two grid samples.
function clip(a, b, rect) {
  let lo = 0,
    hi = 1;
  for (let axis = 0; axis < 2; axis++) {
    const d = b[axis] - a[axis];
    if (Math.abs(d) < 1e-10) {
      if (a[axis] < rect[axis] || a[axis] > rect[axis + 2]) return null;
    } else {
      const p = (rect[axis] - a[axis]) / d,
        q = (rect[axis + 2] - a[axis]) / d;
      lo = Math.max(lo, Math.min(p, q));
      hi = Math.min(hi, Math.max(p, q));
      if (lo > hi) return null;
    }
  }
  return [lo, hi];
}
export function clear(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    sq = dx * dx + dz * dz;
  if (sq < 1e-12) return walkable(a);
  for (const point of posts) {
    const t = ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / sq;
    if (distance(point, mix(a, b, Math.max(0, Math.min(t, 1)))) < 0.37) return false;
  }
  if (solids.some((rect) => clip(a, b, rect))) return false;
  const intervals = zones
    .map((rect) => clip(a, b, rect))
    .filter(Boolean)
    .sort((a, b) => a[0] - b[0]);
  let covered = 0;
  for (const [begin, end] of intervals) {
    if (begin > covered + 1e-9) return false;
    covered = Math.max(covered, end);
    if (covered >= 1 - 1e-9) return true;
  }
  return false;
}

// A small navigation grid is built once, not once per animation frame.
const points = [],
  ids = new Map();
for (let i = -48; i <= 55; i++)
  for (let j = -20; j <= 52; j++) {
    const p = [i / 8, j / 8];
    if (walkable(p)) {
      ids.set(i * 128 + j, points.length);
      points.push(p);
    }
  }
const edges = points.map(([x, z]) =>
  [1, -1, 128, -128, 129, -129, 127, -127]
    .map((d) => ids.get((x * 128 + z) * 8 + d))
    .filter((n) => n !== undefined && clear([x, z], points[n])),
);
function nearest(pos, visible = false) {
  let id = 0,
    best = Infinity;
  for (let i = 0; i < points.length; i++) {
    const delta = distance(pos, points[i]);
    if (delta < best && (!visible || clear(pos, points[i]))) {
      id = i;
      best = delta;
    }
  }
  return id;
}

// Round turns only where a shortcut is safe. Retain the flat landing on
// either side of the steps so the feet and route follow the same surface.
export function smooth(points) {
  const result = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1],
      b = points[i],
      c = points[i + 1];
    let r = Math.min(0.35, distance(a, b) * 0.4, distance(b, c) * 0.4);
    while (r > 0.02) {
      const p = mix(b, a, r / distance(b, a)),
        q = mix(b, c, r / distance(b, c));
      if (clear(p, q)) {
        const arc = [];
        for (let j = 0; j <= 8; j++) {
          const t = j / 8;
          arc.push(mix(mix(p, b, t), mix(b, q, t), t));
        }
        if (arc.every((v, j) => !j || clear(arc[j - 1], v))) {
          result.push(...arc);
          break;
        }
      }
      r *= 0.5;
    }
    if (r <= 0.02) result.push(b);
  }
  result.push(points[points.length - 1]);
  return result;
}
export function navigate(from, to) {
  const start = nearest(from, true),
    end = nearest(to, walkable(to));
  const goal = walkable(to) ? to : points[end];
  if (clear(from, goal)) return [from, goal];
  const queue = [start],
    prev = new Int32Array(points.length).fill(-1);
  prev[start] = start;
  for (let i = 0; i < queue.length && prev[end] === -1; i++) {
    const cur = queue[i];
    for (const n of edges[cur])
      if (prev[n] === -1) {
        prev[n] = cur;
        queue.push(n);
      }
  }
  if (prev[end] === -1) return [from];
  const path = [goal];
  for (let i = end; i !== start; i = prev[i]) path.push(points[i]);
  path.push(points[start], from);
  const simple = [from];
  for (let i = path.length - 1; i > 0; ) {
    let j = 0;
    while (j < i - 1 && !clear(path[i], path[j])) j++;
    simple.push(path[j]);
    i = j;
  }
  return smooth(simple);
}

export const outward = smooth([
  lab,
  [-3.36, 2.03],
  [-0.25, 2.03],
  [0.16, 2.69],
  [2.33, 2.69],
  [2.6, 2.33],
  [2.6, -0.71],
  [4.12, -0.71],
  store,
]);
export const homeward = smooth([
  store,
  [4.12, -0.71],
  [2.6, -0.71],
  [2.6, 2.62],
  [0.93, 3.7],
  [0.93, 4.57],
  [1.26, 4.57],
  [1.26, 5.86],
  [-2.91, 5.86],
  [-2.91, 2.03],
  [-3.36, 2.03],
  lab,
]);
