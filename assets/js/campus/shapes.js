// Small model-making kit. All measurements are in world units.
import * as T from "./three.module.min.js";
export const white = 0xfffcf4,
  blue = 0x1850ec,
  navy = 0x172745,
  silver = 0x879cb7,
  wood = 0xe7a55a;
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
const paints = new Map(),
  shapes = new Map();
export function paint(color) {
  if (color.isMaterial) return color;
  if (!paints.has(color)) paints.set(color, new T.MeshStandardMaterial({ color, roughness: 0.88 }));
  return paints.get(color);
}
function cached(key, fn) {
  if (!shapes.has(key)) shapes.set(key, fn());
  return shapes.get(key);
}
export function mesh(parent, geometry, color, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(geometry, paint(color));
  obj.position.set(x, y, z);
  obj.castShadow = !obj.material.transparent && !obj.material.isMeshBasicMaterial;
  obj.receiveShadow = !obj.material.transparent;
  parent.add(obj);
  return obj;
}
// Narrow chamfers make small painted pieces catch the key light.
function bevel(w, h, d, r, segments) {
  r = Math.min(w * 0.49, h * 0.49, d * 0.49, r);
  const steps = 2 * segments + 1;
  const geo = new T.BoxGeometry(1, 1, 1, steps, steps, steps);
  const component = (a) => Math.sign(a) * Math.max(0, Math.abs(a) * steps - 0.5);
  const { position: p, normal: n } = geo.attributes;
  const v = new T.Vector3(),
    normal = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    normal.set(component(v.x), component(v.y), component(v.z)).normalize();
    p.setXYZ(
      i,
      Math.sign(v.x) * (w / 2 - r) + normal.x * r,
      Math.sign(v.y) * (h / 2 - r) + normal.y * r,
      Math.sign(v.z) * (d / 2 - r) + normal.z * r,
    );
    n.setXYZ(i, normal.x, normal.y, normal.z);
  }
  return geo;
}
export function box(g, c, x, y, z, w, h, d, r = 0, segments = 1) {
  const geo = r
    ? cached([w, h, d, r, segments].join("/"), () => bevel(w, h, d, r, segments))
    : cached("cube", () => new T.BoxGeometry());
  const m = mesh(g, geo, c, x, y, z);
  if (!r) m.scale.set(w, h, d);
  return m;
}
export function cyl(g, c, x, y, z, r, h, n = 12, top = 1) {
  const geo = cached("c" + n + ":" + top, () => new T.CylinderGeometry(top, 1, 1, n));
  const m = mesh(g, geo, c, x, y, z);
  m.scale.set(r, h, r);
  return m;
}
export function beam(g, c, p, q, r, n = 8) {
  const v = new T.Vector3(...q).sub(new T.Vector3(...p));
  const m = cyl(g, c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, r, v.length(), n);
  m.quaternion.setFromUnitVectors(up, v.normalize());
  return m;
}
const up = new T.Vector3(0, 1, 0);
export function oval(g, c, x, y, z, a, b = a, d = a, segments = 32) {
  const o = mesh(
    g,
    cached("ball" + segments, () => new T.SphereGeometry(1, segments, Math.round(segments * 0.67))),
    c,
    x,
    y,
    z,
  );
  o.scale.set(a, b, d);
  return o;
}
export function rock(g, c, x, y, z, a, b = a, d = a, detail = 0) {
  const o = mesh(
    g,
    cached("rock" + detail, () => new T.DodecahedronGeometry(1, detail)),
    c,
    x,
    y,
    z,
  );
  o.scale.set(a, b, d);
  o.rotation.y = x * 8 + y * 3 - z * 7;
  return o;
}
export function ring(g, c, x, y, z, r, t) {
  return mesh(
    g,
    cached("ring" + r + ":" + t, () => new T.TorusGeometry(r, t, 7, 32)),
    c,
    x,
    y,
    z,
  );
}
export function slab(g, coords, bottom, top, c) {
  const outline = new T.Shape(coords.map(([x, z]) => new T.Vector2(x, -z)));
  const geo = new T.ExtrudeGeometry(outline, { depth: top - bottom, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  return mesh(g, geo, c, 0, bottom, 0);
}
function gradient() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d"),
    f = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  f.addColorStop(0, "#fff");
  f.addColorStop(0.46, "#ffffff90");
  f.addColorStop(1, "#ffffff00");
  ctx.fillStyle = f;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}
const shadeMap = gradient(),
  shades = new Map();
export function contact(g, x, y, z, w, d, opacity = 0.28) {
  if (!shades.has(opacity))
    shades.set(opacity, new T.MeshBasicMaterial({ color: 0x35243a, map: shadeMap, transparent: true, depthWrite: false, opacity }));
  const m = mesh(
    g,
    cached("plane", () => new T.PlaneGeometry()),
    shades.get(opacity),
    x,
    y + 0.009,
    z,
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(w, d, 1);
  return m;
}
// Collapse stationary opaque pieces to a single vertex-coloured draw call,
// keeping animated joints, lit screens and transparent panes independent.
export function batch(root) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    mat = new T.Matrix4(),
    norm = new T.Matrix3(),
    v = new T.Vector3();
  const parts = [];
  let count = 0;
  root.traverse((m) => {
    if (m.isMesh && m.material.isMeshStandardMaterial && !m.material.transparent && !m.material.vertexColors) {
      parts.push(m);
      count += m.geometry.index?.count || m.geometry.attributes.position.count;
    }
  });
  if (!parts.length) return;
  const xyz = new Float32Array(count * 3),
    normals = new Float32Array(count * 3),
    rgb = new Float32Array(count * 3);
  let offset = 0;
  for (const m of parts) {
    mat.multiplyMatrices(inv, m.matrixWorld);
    norm.getNormalMatrix(mat);
    const {
      index,
      attributes: { position, normal },
    } = m.geometry;
    const len = index ? index.count : position.count;
    for (let j = 0; j < len; j++) {
      const i = index ? index.getX(j) : j;
      v.fromBufferAttribute(position, i).applyMatrix4(mat).toArray(xyz, offset);
      v.fromBufferAttribute(normal, i).applyNormalMatrix(norm).toArray(normals, offset);
      m.material.color.toArray(rgb, offset);
      offset += 3;
    }
    m.removeFromParent();
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(xyz, 3));
  geo.setAttribute("normal", new T.BufferAttribute(normals, 3));
  geo.setAttribute("color", new T.BufferAttribute(rgb, 3));
  return mesh(root, geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
}
