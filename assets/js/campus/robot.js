import * as T from "./three.module.min.js";
import { group, box, cyl, oval, beam, contact, white, navy, blue, silver, batch, mesh } from "./shapes.js";
import { height } from "./paths.js";

const ink = 0x0b1932,
  ceramic = 0xfff3d8;
const shell = (g, color, x, y, z, w, h, d, radius) => box(g, color, x, y, z, w, h, d, radius, 4);
const rx = 0.392,
  ry = 0.34,
  rz = 0.365;
const faceZ = (x, y) => rz * Math.sqrt(1 - (x / rx) ** 2 - (y / ry) ** 2) + 0.014;

// Map a rounded screen to the actual curvature of the helmet. Its visible
// surface stays outside the shell and only its rolled rim turns back inside.
function visor(g) {
  const geometry = new T.BufferGeometry();
  const points = [0, -0.018, faceZ(0, -0.018)],
    indices = [];
  const sides = 80,
    rows = 12;
  for (let j = 1; j <= rows + 2; j++) {
    const radial = Math.min(j / rows, 1) + (j > rows ? 0.016 : 0);
    const depth = j <= rows ? 0 : j === rows + 1 ? 0.007 : 0.023;
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides,
        a = Math.cos(angle),
        b = Math.sin(angle);
      const r = radial / Math.pow(Math.abs(a) ** 3.2 + Math.abs(b) ** 3.2, 1 / 3.2);
      const x = 0.31 * a * r,
        y = 0.198 * b * r - 0.018;
      points.push(x, y, faceZ(x, y) - depth);
      const offset = 1 + (j - 1) * sides,
        p = offset + i,
        q = offset + ((i + 1) % sides);
      if (j === 1) indices.push(0, p, q);
      else indices.push(p - sides, p, q, p - sides, q, q - sides);
    }
  }
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  mesh(g, geometry, ink);
}

function makeHead(torso) {
  const head = group(torso, 0, 0.778, 0.013);
  const helmet = group(head),
    antenna = group(head, -0.055, 0.312, -0.044);
  oval(helmet, ceramic, 0, 0, 0, rx, ry, rz, 64);
  visor(helmet);
  const lit = (color) => new T.MeshBasicMaterial({ color });
  const aqua = lit(0x82faff),
    glint = lit(0xffffff),
    blush = lit(0xff9294);
  const open = group(head),
    happy = group(head);
  const pupils = [];
  function stroke(parent, x, y, width, rise, radius) {
    const points = Array.from({ length: 13 }, (_, i) => {
      const t = i / 6 - 1,
        a = x + t * width,
        b = y + rise * (1 - t * t);
      return new T.Vector3(a, b, faceZ(a, b) + 0.004);
    });
    mesh(parent, new T.TubeGeometry(new T.CatmullRomCurve3(points), 20, radius, 8, false), aqua);
    for (const p of [points[0], points.at(-1)]) oval(parent, aqua, ...p, radius, radius, radius, 12);
  }
  stroke(head, 0, -0.063, 0.047, -0.027, 0.012);
  for (const side of [-1, 1]) {
    cyl(helmet, navy, side * 0.373, -0.008, -0.006, 0.121, 0.079, 48).rotation.z = Math.PI / 2;
    cyl(helmet, 0xef6a29, side * 0.411, -0.008, -0.006, 0.106, 0.038, 48).rotation.z = Math.PI / 2;
    oval(helmet, ceramic, side * 0.428, -0.008, -0.006, 0.015, 0.066, 0.066);
    const x = side * 0.125;
    const eye = group(open, x, 0.008, faceZ(x, 0.008) + 0.002);
    eye.rotation.y = side * 0.314;
    oval(eye, aqua, 0, 0, 0, 0.04, 0.067, 0.014);
    oval(eye, glint, -0.008, 0.024, 0.013, 0.013, 0.017, 0.005, 16);
    pupils.push(eye);
    stroke(happy, x, -0.004, 0.044, 0.043, 0.015);
    const cheek = oval(head, blush, side * 0.204, -0.082, faceZ(0.204, -0.082) + 0.002, 0.051, 0.021, 0.009);
    cheek.rotation.order = "YXZ";
    cheek.rotation.y = side * 0.55;
    cheek.rotation.x = 0.25;
  }
  cyl(helmet, 0xef6a29, -0.055, 0.325, -0.044, 0.052, 0.046, 24);
  beam(antenna, navy, [0, 0, 0], [0, 0.132, 0], 0.014, 16);
  oval(antenna, 0xef5728, 0, 0.154, 0, 0.052);
  batch(antenna);
  batch(helmet);
  return function expression(phase, motion, time, wave) {
    const idle = (1 - motion) * (1 - wave);
    // Pause briefly at the ends of a glance, with the antenna following the turn.
    const glance = Math.tanh(2 * Math.sin(time * 0.95 - 1.96) + 0.62 * Math.sin(time * 1.81));
    head.rotation.y = -0.12 * Math.sin(phase) * motion + idle * 0.31 * glance;
    head.rotation.x = -0.145 + 0.031 * Math.cos(time * 2.75) - wave * 0.16 - idle * 0.053 * Math.cos(time * 1.19);
    head.rotation.z = 0.032 * Math.sin(phase) * motion - wave * 0.165 + idle * 0.085 * glance;
    antenna.rotation.z = 0.26 + motion * 0.18 * Math.sin(phase - 0.8) + wave * 0.12 * Math.cos(time * 10) + idle * 0.09 * Math.sin(time * 1.9 - 0.38);
    happy.visible = wave > 0.2;
    open.visible = !happy.visible;
    const blink = Math.min(1, Math.abs((time % 4.6) - 0.11) / 0.085);
    for (const eye of pupils) eye.scale.y = 0.08 + 0.92 * blink;
  };
}

export function createRobot(scene) {
  const root = group(scene),
    torso = group(root);
  const shadow = contact(scene, 0, 0, 0, 1.03, 0.84, 0.53);
  const expression = makeHead(torso),
    chest = group(torso);
  shell(chest, navy, 0, 0.056, 0, 0.335, 0.18, 0.26, 0.078);
  shell(chest, ceramic, 0, 0.274, 0, 0.452, 0.388, 0.353, 0.148);
  shell(chest, blue, 0, 0.306, 0.176, 0.137, 0.041, 0.017, 0.008);
  cyl(chest, ink, 0, 0.451, 0, 0.115, 0.081, 32);
  shell(chest, 0xc04f2b, 0, 0.257, -0.204, 0.35, 0.363, 0.187, 0.068);
  shell(chest, blue, 0, 0.255, -0.303, 0.27, 0.253, 0.077, 0.036);
  box(chest, white, 0, 0.291, -0.343, 0.119, 0.025, 0.012);
  batch(chest);

  const span = 0.126,
    length = 0.217;
  const limbs = [-1, 1].map((side) => {
    const arm = group(torso, side * 0.273, 0.348, 0);
    oval(arm, 0xf39f30, 0, -0.023, 0, 0.097, 0.106, 0.108);
    cyl(arm, navy, 0, -0.139, 0, 0.059, 0.174, 28);
    oval(arm, ink, 0, -0.204, 0, 0.069);
    beam(arm, ceramic, [0, -0.205, 0], [0, -0.369, 0.068], 0.079, 32);
    oval(arm, ink, 0, -0.405, 0.087, 0.083, 0.091, 0.081);
    batch(arm);
    const hip = group(root, side * span, 0, 0),
      knee = group(root, side * span, 0, 0),
      foot = group(root, side * span, 0, 0);
    cyl(hip, navy, 0, -length / 2, 0, 0.063, length, 28);
    shell(hip, ceramic, 0, -0.088, 0.008, 0.16, 0.163, 0.161, 0.057);
    oval(knee, ink, 0, 0, 0, 0.083);
    cyl(knee, silver, side * 0.07, 0, 0, 0.042, 0.03, 32).rotation.z = Math.PI / 2;
    cyl(knee, navy, 0, -length / 2, 0, 0.058, length, 28);
    shell(knee, ceramic, 0, -0.111, 0.012, 0.16, 0.131, 0.157, 0.048);
    shell(foot, navy, 0, -0.042, 0.031, 0.202, 0.137, 0.292, 0.063);
    shell(foot, blue, 0, -0.105, 0.031, 0.199, 0.03, 0.285, 0.014);
    batch(hip);
    batch(knee);
    batch(foot);
    return { side, arm, hip, knee, foot };
  });
  // Solve the two links against the ground at the foot, including the
  // different elevations of both feet when stepping onto a tread.
  function pose([x, z], angle, phase, motion, time, wave) {
    const ground = height(x, z);
    root.position.set(x, ground, z);
    root.rotation.y = angle;
    const idle = (1 - motion) * (1 - wave);
    const breath = idle * Math.sin(time * 2.37);
    const hipY = 0.5 + motion * 0.027 * Math.cos(phase * 2) + 0.012 * breath;
    torso.position.y = hipY + 0.009 * Math.sin(time * 2.37 - 0.38);
    torso.rotation.x = 0.065 * motion;
    torso.rotation.y = Math.sin(phase) * 0.083 * motion;
    torso.rotation.z = 0.021 * idle * Math.sin(time * 1.46);
    expression(phase, motion, time, wave);
    for (const { side, arm, hip, knee, foot } of limbs) {
      const step = phase + (side < 0 ? Math.PI : 0);
      const t = (step / (Math.PI * 2)) % 1;
      const stride = 0.175 * motion * (t < 0.5 ? 1 - 4 * t : -Math.cos((t - 0.5) * Math.PI * 2));
      const lift = t < 0.5 ? 0 : Math.sin((t - 0.5) * Math.PI * 2) * motion * 0.13;
      const fx = x + side * span * Math.cos(angle) + stride * Math.sin(angle);
      const fz = z - side * span * Math.sin(angle) + stride * Math.cos(angle);
      const ankleY = 0.12 + height(fx, fz, true) - ground + lift;
      const dy = hipY - ankleY;
      const reach = Math.hypot(dy, stride) / (2 * length);
      const bend = Math.acos(Math.min(1, reach));
      const swivel = Math.atan2(stride, dy);
      hip.scale.y = knee.scale.y = Math.max(1, reach);
      hip.position.y = hipY;
      hip.rotation.x = -swivel - bend;
      knee.position.y = hipY - length * hip.scale.y * Math.cos(swivel + bend);
      knee.position.z = length * hip.scale.y * Math.sin(swivel + bend);
      knee.rotation.x = -swivel + bend;
      foot.position.set(side * span, ankleY, stride);
      arm.rotation.x = motion * 0.64 * Math.cos(step) - 0.046 * breath;
      arm.rotation.z = side * (0.14 + 0.039 * breath + (side === 1 ? wave * (2.15 + 0.36 * Math.sin(time * 12)) : 0));
    }
    shadow.position.set(x, height(x, z, true) + 0.017, z);
  }
  return { pose, root };
}
