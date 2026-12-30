import * as T from "./three.module.min.js";
import { batch, group } from "./shapes.js";

// A gust moves across the plaza. Grass responds before the heavier branches.
function wind(time, { x, z }) {
  const t = time - 0.34 * x + 0.16 * z;
  const strength = 0.65 + 0.28 * Math.sin(t * 0.83) + 0.15 * Math.sin(t * 0.43 + 0.4);
  return strength * (0.37 + 0.76 * Math.sin(t * 1.62) + 0.25 * Math.sin(t * 2.93 + 1.4));
}

function fallingLeaves(scene) {
  const leaves = group(scene);
  // The two sides fold along a central vein so the leaf catches light as it rolls.
  const shape = new T.BufferGeometry().setFromPoints([
    new T.Vector3(-0.15, 0, 0),
    new T.Vector3(-0.074, 0.037, 0.075),
    new T.Vector3(0.054, 0.032, 0.063),
    new T.Vector3(0.185, -0.018, 0),
    new T.Vector3(0.054, 0.032, -0.063),
    new T.Vector3(-0.074, 0.037, -0.075),
  ]);
  shape.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]);
  shape.computeVertexNormals();
  for (const color of [0x92bd24, 0xd4b233, 0x72aa23]) {
    const material = new T.MeshStandardMaterial({ color, side: T.DoubleSide, flatShading: true });
    leaves.add(new T.Mesh(shape, material));
  }
  return (time, visible) => {
    leaves.visible = visible;
    if (!visible) return;
    leaves.children.forEach((leaf, i) => {
      const p = ((time + i * 5.1) % 15.3) / 4.4;
      leaf.visible = p < 1;
      if (!leaf.visible) return;
      const flutter = p * 13 + i * 2.3;
      const swing = Math.sin(flutter);
      leaf.position.set(
        0.09 + 0.83 * i + (2.48 - 0.32 * i) * p + 0.35 * swing,
        0.06 + (3.19 + i * 0.2) * (1 - p) + 0.07 * Math.sin(flutter * 2),
        (i === 2 ? -0.36 : 0.76) + 0.35 * p + 0.23 * Math.cos(flutter)
      );
      leaf.rotation.set(0.33 + 0.93 * swing, flutter * 0.54, -0.6 * Math.cos(flutter));
      leaf.scale.setScalar(T.MathUtils.smoothstep(Math.min(p, 1 - p), 0, 0.13));
    });
  };
}

function fireflies(scene) {
  const lights = group(scene);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "#fffde4");
  glow.addColorStop(0.14, "#fff690");
  glow.addColorStop(0.25, "#ffca4c70");
  glow.addColorStop(1, "#ffb63700");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const spots = [
    [0.23, 1.47, 0.38],
    [1.38, 1.04, -0.07],
    [1.89, 1.8, 0.1],
    [-1.87, 1.13, 4.38],
    [4.2, 1.19, 3.52],
    [6.3, 0.76, 1.08],
  ];
  for (const spot of spots) {
    const light = new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false, blending: T.AdditiveBlending }));
    light.position.set(...spot);
    light.scale.setScalar(0.37);
    lights.add(light);
  }
  return (time, visible) => {
    lights.visible = visible;
    if (!visible) return;
    lights.children.forEach((light, i) => {
      const [x, y, z] = spots[i];
      const t = time * (0.87 + 0.064 * i) + i * 3.8;
      light.position.set(x + 0.37 * Math.sin(t), y + 0.18 * Math.sin(1.79 * t), z + 0.26 * Math.cos(1.23 * t));
      light.material.opacity = 0.15 + 0.85 * T.MathUtils.smoothstep(Math.sin(2.12 * t), -0.65, 0.94);
    });
  };
}

export function createBreeze(scene, live, trees, plants = []) {
  for (const crown of trees) {
    live.attach(crown);
    batch(crown);
  }
  const beds = plants.map((patch) => {
    live.attach(patch);
    const stems = batch(patch);
    stems.matrixAutoUpdate = false;
    return stems;
  });
  // Airborne details stay outside the clickable scene groups.
  const leaves = fallingLeaves(scene);
  const lights = fireflies(scene);
  return (time, night, ambient) => {
    for (const crown of trees) {
      const sway = wind(time - 0.29, crown.position);
      crown.rotation.z = -0.066 * sway;
      crown.rotation.x = -0.03 * sway + 0.012 * Math.sin(time * 2.21 + crown.position.z);
    }
    for (const stems of beds) {
      const base = stems.parent.position;
      const sway = 0.34 * wind(time, base) + 0.064 * Math.sin(time * 5.31 + base.z * 3.1);
      // Shearing by local height bends the tips while every root stays planted.
      stems.matrix.makeShear(0, 0, sway, -0.48 * sway, 0, 0);
      stems.matrixWorldNeedsUpdate = true;
    }
    leaves(time, ambient && !night);
    lights(time, ambient && night);
  };
}
