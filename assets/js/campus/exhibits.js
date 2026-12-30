import * as T from "./three.module.min.js";
import { group, box, cyl, ring, beam, contact, oval, white, navy, blue, batch, mesh } from "./shapes.js";
import { exhibits, terrace } from "./paths.js";
import { randomSequence } from "./grounds.js";

function hologram(g) {
  const bright = new T.MeshBasicMaterial({ color: 0x16e6ff });
  contact(g, 0, 0, 0, 1.42, 1.4, 0.5);
  cyl(g, navy, 0, 0.083, 0, 0.605, 0.166, 32, 0.98);
  cyl(g, bright, 0, 0.172, 0, 0.579, 0.021, 32);
  cyl(g, blue, 0, 0.206, 0, 0.58, 0.052, 32, 0.9);
  cyl(g, 0x123271, 0, 0.238, 0, 0.463, 0.03, 32);
  for (const r of [0.23, 0.396, 0.44]) ring(g, bright, 0, 0.255, 0, r, 0.011).rotation.x = Math.PI / 2;
  const projection = group(g, 0, 0.26, 0);
  cyl(
    projection,
    new T.MeshBasicMaterial({ color: 0x21e6ff, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide }),
    0,
    0.31,
    0,
    0.37,
    0.618,
    32,
    1.58,
  );
  const geometry = new T.BufferGeometry(),
    coords = [],
    colors = [];
  const rnd = randomSequence(1962),
    color = new T.Color();
  // Sample the surface of a little rabbit in object space; rotate individual
  // points around the projector rather than using a flat billboard.
  function shell(x, y, z, rx, ry, rz, tilt, n) {
    for (let j = 0; j < n * 0.72; j++) {
      const phi = rnd() * Math.PI * 2,
        u = rnd() * 2 - 1,
        r = Math.sqrt(1 - u * u);
      const a = rx * Math.cos(phi) * r,
        b = ry * u;
      const py = y + a * Math.sin(tilt) + b * Math.cos(tilt);
      coords.push(x + a * Math.cos(tilt) - b * Math.sin(tilt), py, z + rz * Math.sin(phi) * r);
      color.setHSL(0.53 + 0.102 * rnd(), 0.98, 0.38 + 0.31 * rnd());
      colors.push(color.r, color.g, color.b);
    }
  }
  shell(-0.07, 0.43, 0, 0.4, 0.41, 0.318, -0.21, 1040);
  shell(0.19, 0.88, 0, 0.29, 0.29, 0.27, 0, 670);
  shell(0.405, 0.802, 0, 0.115, 0.083, 0.126, 0, 65);
  shell(-0.474, 0.32, 0, 0.13, 0.13, 0.127, 0, 115);
  for (const sign of [-1, 1]) {
    shell(0.092 + sign * 0.146, 1.305, -sign * 0.084, 0.083, 0.33, 0.081, 0.18 + sign * -0.193, 262);
    shell(0.244, 0.37, sign * 0.185, 0.113, 0.216, 0.099, 0.3, 132);
    shell(-0.01, 0.119, sign * 0.21, 0.29, 0.085, 0.139, 0, 138);
  }
  geometry.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const cloud = new T.Points(
    geometry,
    new T.PointsMaterial({
      vertexColors: true,
      size: 1.15,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.89,
      depthWrite: false,
    }),
  );
  projection.add(cloud);
  const halo = ring(projection, bright, 0, 0.12, 0, 0.442, 0.011);
  halo.rotation.x = Math.PI / 2;
  batch(g);
  return {
    height: 1.05,
    radius: 0.79,
    resize(scale) {
      cloud.material.size = Math.max(0.82, scale * 0.018);
    },
    animate(t, active) {
      cloud.rotation.y = -0.62 + Math.sin(t * 0.68) * 0.42;
      cloud.position.y = 0.12 + 0.051 * Math.sin(t * 2.17);
      halo.position.y = 0.129 + 0.07 * Math.sin(t * 2.8);
      projection.scale.setScalar(active ? 1.09 : 1);
    },
  };
}
function dog(g) {
  const body = group(g);
  body.rotation.y = 1.62;
  box(body, white, 0, 0.66, 0, 0.495, 0.358, 0.936, 0.112);
  box(body, navy, 0, 0.624, 0, 0.515, 0.235, 0.538, 0.05);
  box(body, blue, 0, 0.84, -0.14, 0.364, 0.066, 0.31, 0.023);
  const head = group(body, 0, 0.72, 0.424);
  box(head, white, 0, 0, 0.085, 0.466, 0.33, 0.32, 0.093);
  box(head, navy, 0, 0.015, 0.211, 0.412, 0.268, 0.134, 0.064);
  const eyes = new T.MeshBasicMaterial({ color: 0x4eeaff });
  for (const side of [-1, 1]) {
    oval(head, eyes, side * 0.095, 0.034, 0.282, 0.025, 0.051, 0.014);
    box(head, navy, side * 0.164, 0.142, 0.028, 0.09, 0.163, 0.084, 0.03).rotation.z = -side * 0.3;
    for (const end of [-1, 1]) {
      const hip = [side * 0.282, 0.654, end * 0.327],
        knee = [side * 0.342, 0.337, end * 0.343 - 0.118],
        foot = [side * 0.363, 0.07, end * 0.372 + 0.088];
      beam(body, 0x435474, hip, knee, 0.086);
      beam(body, navy, knee, foot, 0.052);
      cyl(body, white, ...hip, 0.124, 0.147, 16).rotation.z = Math.PI / 2;
      cyl(body, blue, side * 0.365, hip[1], hip[2], 0.079, 0.029, 16).rotation.z = Math.PI / 2;
      oval(body, navy, ...knee, 0.084);
      oval(body, navy, ...foot, 0.087, 0.072, 0.097);
      contact(body, foot[0], 0, foot[2], 0.27, 0.27, 0.44);
    }
  }
  const tail = group(body, 0, 0.703, -0.411);
  beam(tail, blue, [0, 0, 0], [0, 0.188, -0.23], 0.036);
  contact(body, 0, 0, 0, 1.49, 1.74, 0.45);
  batch(head);
  batch(tail);
  batch(body);
  return {
    height: 0.685,
    radius: 0.68,
    animate(t, active) {
      const perk = active ? 1 : T.MathUtils.smoothstep(Math.sin(t * 1.07 - 1), 0.25, 1);
      head.rotation.y = 0.13 * Math.sin(t * 1.81) - 0.31 * perk;
      head.rotation.z = 0.045 * Math.sin(t) + 0.23 * perk;
      head.rotation.x = 0.046 * Math.cos(t * 2.71) - 0.14 * perk;
      tail.rotation.y = 0.21 * Math.sin(t * 4.7) + 0.64 * perk * Math.sin(t * 12);
    },
  };
}
function controller(g) {
  const pad = group(g);
  pad.rotation.order = "YXZ";
  pad.rotation.y = 0.52;
  pad.rotation.x = -1.261;
  // A continuous silhouette around the two grips and thumb rest.
  const shape = new T.Shape();
  shape.moveTo(-0.49, 0.326);
  shape.bezierCurveTo(-0.8, 0.34, -0.856, -0.678, -0.634, -0.572);
  shape.bezierCurveTo(-0.496, -0.532, -0.39, -0.235, -0.225, -0.219);
  shape.lineTo(0.225, -0.219);
  shape.bezierCurveTo(0.39, -0.235, 0.496, -0.532, 0.634, -0.572);
  shape.bezierCurveTo(0.856, -0.678, 0.8, 0.34, 0.49, 0.326);
  shape.bezierCurveTo(0.23, 0.35, -0.23, 0.35, -0.49, 0.326);
  for (const [color, z] of [
    [blue, -0.1],
    [navy, -0.028],
    [white, 0.025],
  ]) {
    mesh(
      pad,
      new T.ExtrudeGeometry(shape, {
        depth: color === navy ? 0.051 : 0.071,
        bevelEnabled: true,
        bevelThickness: 0.036,
        bevelSize: color === navy ? 0.042 : 0.045,
        bevelSegments: 2,
        curveSegments: 10,
      }),
      color,
      0,
      0,
      z,
    );
  }
  const key = (color, x, y, z, r, d) => {
    cyl(pad, color, x, y, z, r, d, 16).rotation.x = Math.PI / 2;
  };
  for (const a of [-0.231, 0.231]) {
    key(navy, a, -0.095, 0.153, 0.107, 0.069);
    key(blue, a, -0.095, 0.2, 0.08, 0.044);
    key(0x23314d, a, -0.095, 0.224, 0.068, 0.013);
    box(pad, navy, Math.sign(a) * 0.483, 0.336, -0.038, 0.22, 0.066, 0.12, 0.032);
    box(pad, navy, Math.sign(a) * 0.483, 0.23, -0.215, 0.21, 0.2, 0.33, 0.06);
  }
  for (const [w, h] of [
    [0.265, 0.09],
    [0.09, 0.265],
  ])
    box(pad, navy, -0.49, 0.1, 0.167, w, h, 0.076, 0.012);
  for (const [x, y, c] of [
    [0, 0.106, 0xf8aa08],
    [0.106, 0, 0xf14235],
    [-0.106, 0, blue],
    [0, -0.106, 0x32b67d],
  ])
    key(c, 0.49 + x, 0.096 + y, 0.165, 0.056, 0.07);
  box(pad, navy, 0, 0.167, 0.14, 0.367, 0.157, 0.039, 0.023);
  const shade = contact(g, 0.03, 0, 0.07, 2.16, 1.62, 0.6);
  shade.rotation.z = pad.rotation.y;
  const model = batch(pad);
  // Place the curved grips on the pavement after applying the viewing tilt.
  pad.updateMatrix();
  // Use transformed vertices since a bounding box includes the empty space between handles.
  const positions = model.geometry.attributes.position;
  const vertex = new T.Vector3();
  let bottom = Infinity;
  for (let i = 0; i < positions.count; i++)
    bottom = Math.min(bottom, vertex.fromBufferAttribute(positions, i).applyMatrix4(pad.matrix).y);
  pad.position.y = -bottom;
  return {
    height: 0.36,
    radius: 0.82,
    animate(t, active) {
      model.material.emissive.setHex(active ? 0x274a98 : 0x000000);
    },
  };
}

export function createExhibits(scene) {
  return Object.entries({ "point-clouds": hologram, vln: dog, playnavigation: controller }).map(([id, build]) => {
    const { center, stop, surface } = exhibits[id],
      [x, z] = center;
    const root = group(scene, x, surface == null ? 0 : terrace + surface, z);
    root.scale.setScalar(id === "point-clouds" ? 0.77 : id === "playnavigation" ? 0.26 : 1);
    const model = build(root);
    const anchor = new T.Vector3(x, root.position.y + model.height * root.scale.y, z);
    return { ...model, id, root, center, stop, anchor, screen: new T.Vector2() };
  });
}
