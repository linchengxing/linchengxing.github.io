// Optional asset build. With Playwright and Chromium installed, run
// node scripts/render-campus-art.mjs. The resulting WebPs are static on the site.
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright");
const source = new URL("../assets/js/campus/", import.meta.url);
const output = new URL("../assets/img/campus/", import.meta.url);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const page = await browser.newPage();
  // Serve only local scene modules. No preview server or Jekyll build is needed.
  await page.route("**/*", async (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (!name) return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Campus</title>" });
    if (!/^[\w.-]+\.js$/.test(name)) return route.abort();
    return route.fulfill({ contentType: "text/javascript", body: await readFile(new URL(name, source)) });
  });
  await page.goto("http://campus.test/");
  const files = await page.evaluate(render);
  for (const [name, src] of Object.entries(files)) {
    if (!src.startsWith("data:image/webp")) throw Error("Could not encode " + name);
    await writeFile(new URL(name + ".webp", output), Buffer.from(src.split(",")[1], "base64"));
  }
} finally {
  await browser.close();
}

async function render() {
  const T = await import("./three.module.min.js");
  const { group, mesh, box, beam, cyl, oval, ring, rock, contact, navy, blue, white, wood, silver } = await import("./shapes.js");
  const { bed } = await import("./grounds.js");
  const { desk } = await import("./buildings.js");
  const { createRobot } = await import("./robot.js");
  const { createExhibits } = await import("./exhibits.js");
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  const { illustration } = await import("./illustration.js");
  const draw = illustration(renderer);
  renderer.setPixelRatio(2);
  renderer.setSize(640, 480);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const sky = new T.HemisphereLight(0xecf2ff, 0xe6ddea, 1.74);
  const sun = new T.DirectionalLight(0xfff1de, 1.68);
  sun.castShadow = true;
  sun.position.set(-5.4, 11, 4.5);
  Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 24 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.00006;
  sun.shadow.normalBias = 0.002;
  const rim = new T.DirectionalLight(0xd8e6ff, 0.58);
  rim.position.set(6, 5, -5);
  const camera = new T.OrthographicCamera(-2, 2, 1.5, -1.5, 1, 28);
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext("2d");
  const files = {};
  function photograph(name, model, yaw = 0.76, pitch = 0.47) {
    const scene = new T.Scene();
    scene.add(model, sky, rim, sun);
    model.updateMatrixWorld();
    camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(12);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const bounds = new T.Box3(),
      v = new T.Vector3(),
      mat = new T.Matrix4();
    model.traverseVisible((m) => {
      if (!m.geometry || m.material.map) return;
      const p = m.geometry.attributes.position;
      mat.multiplyMatrices(camera.matrixWorldInverse, m.matrixWorld);
      for (let j = 0; j < p.count; j++) bounds.expandByPoint(v.fromBufferAttribute(p, j).applyMatrix4(mat));
    });
    const { x, y } = bounds.getCenter(v);
    const size = bounds.getSize(new T.Vector3());
    const w = 1.09 * Math.max(size.x, (size.y * 4) / 3),
      h = w * 0.75;
    Object.assign(camera, { left: x - w / 2, right: x + w / 2, top: y + h / 2, bottom: y - h / 2 });
    camera.updateProjectionMatrix();
    draw(scene, camera);
    ctx.clearRect(0, 0, 640, 480);
    ctx.drawImage(renderer.domElement, 0, 0, 640, 480);
    files[name] = canvas.toDataURL("image/webp", 0.96);
  }
  function plinth() {
    const g = new T.Group();
    box(g, 0xe1dacc, 0, -0.112, 0, 2.16, 0.16, 1.98, 0.015);
    box(g, 0xd6cebf, 0, -0.021, 0, 2.154, 0.025, 1.974);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        box(g, 0xf5f0e8, i * 0.72, -0.008, j * 0.66, 0.715, 0.016, 0.655, 0.002);
      }
    contact(g, 0.09, -0.213, 0.005, 3.3, 3.02, 0.25);
    return g;
  }
  function plant(g, x, z, s = 1) {
    const garden = group(g, x, 0, z);
    garden.scale.setScalar(s);
    bed(garden, 0, 0, 0.64, 0.66, 0.14, 92);
    rock(garden, 0x648359, -0.084, 0.26, 0.033, 0.176, 0.16, 0.171);
    rock(garden, 0x88a266, 0.04, 0.25, -0.13, 0.165, 0.18, 0.142);
  }

  const study = plinth();
  const guide = createRobot(study);
  guide.pose([0.12, 0.12], 1.08, 0.29, 0.54, 1, 0);
  plant(study, -0.73, 0.38, 0.88);
  photograph("interests", study);
  const hello = new T.Group();
  createRobot(hello).pose([0, 0], 0.58, 0, 0, 1, 1);
  photograph("guide", hello, 0.6, 0.12);

  for (const item of createExhibits(new T.Group())) {
    const g = plinth();
    g.add(item.root);
    item.animate(1, false);
    item.root.position.set(0, 0, 0);
    if (item.id === "point-clouds") {
      item.root.scale.setScalar(0.9);
      item.resize(345);
      plant(g, 0.74, -0.64, 0.83);
    } else if (item.id === "vln") {
      item.root.scale.setScalar(1.25);
      item.root.rotation.y = -0.24;
      plant(g, -0.7, 0.63, 0.95);
    } else {
      item.root.scale.setScalar(1.05);
      item.root.rotation.y = -0.42;
      plant(g, 0.765, -0.7, 0.72);
    }
    photograph(item.id, g, 0.76, item.id === "playnavigation" ? 0.6 : 0.44);
  }

  // The internship illustrations share the campus materials, camera and paper.
  // A wayfinding post by the tactile paving on the robot's walk.
  const junction = plinth();
  for (let i = -2; i <= 2; i++) {
    const tile = group(junction, i * 0.406, 0.009, 0.66);
    box(tile, 0xe0a74d, 0, 0, 0, 0.395, 0.018, 0.2);
    for (let j = -1; j <= 1; j++) box(tile, 0xf6c66a, 0, 0.012, j * 0.049, 0.325, 0.015, 0.02);
  }
  const pole = group(junction, 0.54, 0, -0.59);
  cyl(pole, silver, 0, 0.035, 0, 0.131, 0.07, 12);
  cyl(pole, navy, 0, 0.78, 0, 0.044, 1.56, 12);
  for (const [level, angle, side, color] of [
    [1.39, 0.16, 1, 0x276776],
    [1.09, 0.95, -1, 0xb4532e],
  ]) {
    const sign = group(pole, 0, level, 0);
    sign.rotation.y = angle;
    box(sign, color, 0, 0, 0.074, 0.88, 0.239, 0.058, 0.016);
    box(sign, white, 0, 0, 0.11, 0.53, 0.032, 0.014);
    for (const end of [-1, 1]) box(sign, white, side * 0.224, end * 0.035, 0.11, 0.121, 0.032, 0.014).rotation.z = -end * side * 0.72;
  }
  plant(junction, -0.79, 0.289, 0.74);
  createRobot(junction).pose([-0.14, 0.18], 1.18, 0.12, 0.9, 1.5, 0);
  photograph("wayfinding", junction, 0.72, 0.385);

  // A small autonomous test vehicle with a roof sensor and a marked lane.
  const street = plinth();
  box(street, 0x647480, 0.165, 0.004, 0, 1.812, 0.009, 1.955);
  for (let j = -2; j <= 2; j++) box(street, white, 0.912, 0.01, j * 0.387, 0.043, 0.01, 0.206);
  box(street, 0xf0bc65, -0.615, 0.01, 0, 0.034, 0.009, 1.946);
  for (let j = -2; j <= 2; j++) box(street, 0xd3cec5, -0.899, 0.049, j * 0.389, 0.35, 0.098, 0.38, 0.007);
  const tree = group(street, -0.898, 0.1, 0.062);
  cyl(tree, wood, 0, 0.4, 0, 0.055, 0.8, 9, 0.7);
  for (const [x, y, z, r, c] of [
    [0, 0.913, 0, 0.315, 0x719254],
    [-0.121, 0.928, 0.111, 0.217, 0x84a94e],
    [0.072, 1.137, 0.057, 0.213, 0x9eb865],
    [-0.08, 1.09, -0.112, 0.18, 0x97ae55],
  ]) {
    rock(tree, c, x, y, z, r, r * 1.1, r, 1);
  }
  for (const z of [0.52, 0.88]) {
    const post = group(street, -0.893, 0.1, z);
    cyl(post, white, 0, 0.168, 0, 0.041, 0.336);
    cyl(post, 0xe5a544, 0, 0.243, 0, 0.043, 0.071);
  }
  const car = group(street, 0.129, 0.009, 0.02);
  const glass = 0x1e3947,
    trim = 0x163243,
    paint = 0xf8f7ea,
    livery = 0x199d9f;
  contact(car, 0, 0, 0, 1.39, 2.31, 0.57);
  box(car, trim, 0, 0.203, 0, 0.779, 0.201, 1.724, 0.08, 3);
  box(car, paint, 0, 0.312, 0, 0.812, 0.299, 1.81, 0.105, 3);
  // Sloping laminated glass, wider at the waist.
  const panes = new T.BoxGeometry(0.742, 0.28, 1.308);
  const pts = panes.attributes.position;
  for (let j = 0; j < pts.count; j++) {
    if (pts.getY(j) > 0) {
      pts.setX(j, pts.getX(j) * 0.847);
      pts.setZ(j, pts.getZ(j) * 0.659 - 0.054);
    }
  }
  panes.computeVertexNormals();
  mesh(car, panes, glass, 0, 0.556, -0.088);
  box(car, paint, 0, 0.703, -0.142, 0.651, 0.065, 0.923, 0.031, 3);
  for (const side of [1, -1]) {
    for (const end of [-1, 1]) beam(car, paint, [side * 0.371, 0.416, end * 0.654 - 0.088], [side * 0.315, 0.694, end * 0.431 - 0.142], 0.021);
    beam(car, trim, [side * 0.372, 0.416, -0.11], [side * 0.316, 0.696, -0.127], 0.022);
    box(car, livery, side * 0.406, 0.298, 0, 0.011, 0.081, 0.786);
    box(car, blue, side * 0.407, 0.298, -0.25, 0.011, 0.081, 0.202);
    box(car, trim, side * 0.416, 0.494, 0.326, 0.132, 0.061, 0.073, 0.022);
    box(car, glass, side * 0.237, 0.359, 0.89, 0.222, 0.067, 0.038, 0.012);
    box(car, 0xffdea2, side * 0.237, 0.362, 0.912, 0.19, 0.035, 0.012);
    for (const z of [-0.57, 0.57]) {
      const wheel = group(car, side * 0.396, 0.169, z);
      for (const [color, offset, r, depth] of [
        [0x19252d, 0, 0.169, 0.104],
        [silver, 0.055, 0.113, 0.009],
        [trim, 0.061, 0.078, 0.01],
        [white, 0.071, 0.032, 0.012],
      ]) {
        cyl(wheel, color, side * offset, 0, 0, r, depth, 24).rotation.z = Math.PI / 2;
      }
    }
  }
  box(car, trim, 0, 0.251, 0.905, 0.39, 0.068, 0.015);
  box(car, white, 0, 0.25, 0.915, 0.158, 0.054, 0.011);
  box(car, navy, 0, 0.758, -0.084, 0.574, 0.056, 0.245, 0.027);
  for (const [color, y, r, h] of [
    [paint, 0.818, 0.14, 0.064],
    [glass, 0.898, 0.11, 0.096],
    [paint, 0.964, 0.121, 0.036],
  ])
    cyl(car, color, 0, y, -0.084, r, h, 24);
  for (const side of [-1, 1]) cyl(car, livery, side * 0.231, 0.812, -0.084, 0.047, 0.054, 16);
  photograph("robotaxi", street, 0.968, 0.433);

  const work = plinth();
  const furniture = group(work);
  furniture.scale.setScalar(0.59);
  desk(group(furniture, 5.55, 0, -4.58));
  plant(work, 0.68, -0.67, 0.88);
  photograph("experience", work, 1.01, 0.47);

  // A stack of bound books and a mortarboard with a hanging tassel.
  const uni = plinth();
  const gold = 0xffb92d;
  for (const [i, color, angle] of [
    [0, blue, 0.07],
    [1, 0xe37539, -0.16],
    [2, 0x2359ae, 0.14],
  ]) {
    const book = group(uni, 0, 0.115 + i * 0.23, 0);
    book.rotation.y = angle;
    box(book, 0xfff1cd, 0, 0, 0, 1.26, 0.173, 0.964, 0.015);
    for (const y of [-0.1, 0.1]) box(book, color, 0, y, 0, 1.343, 0.03, 1.027, 0.009);
    box(book, color, -0.658, 0, 0, 0.083, 0.227, 1.034, 0.017);
    for (const z of [-0.37, 0.37]) box(book, gold, -0.699, 0, z, 0.006, 0.184, 0.024);
    box(book, i === 1 ? navy : 0xffb642, 0.361, 0.061, 0.52, 0.124, 0.018, 0.197);
    box(book, i === 1 ? navy : 0xffb642, 0.361, -0.01, 0.614, 0.124, 0.158, 0.018);
  }
  const cap = group(uni, 0, 0.69, 0);
  cap.rotation.y = -0.1;
  cyl(cap, navy, 0, 0.162, 0, 0.394, 0.324, 24, 1.12);
  cyl(cap, 0x2556bb, 0, 0.053, 0, 0.412, 0.063, 24);
  box(cap, 0x173568, 0, 0.363, 0, 1.19, 0.078, 1.19, 0.018);
  const cord = [
    [0, 0.413, 0],
    [0.45, 0.413, 0.48],
    [0.52, 0.413, 0.614],
    [0.54, 0.18, 0.67],
  ];
  for (let j = 1; j < cord.length; j++) beam(cap, gold, cord[j - 1], cord[j], 0.016);
  oval(cap, gold, 0, 0.424, 0, 0.05, 0.027, 0.05);
  oval(cap, gold, 0.54, 0.18, 0.67, 0.043);
  cyl(cap, gold, 0.54, 0.078, 0.67, 0.064, 0.17, 10, 0.35);
  plant(uni, 0.773, -0.705, 0.625);
  photograph("education", uni, 0.51, 0.47);

  // Tapered cup with two cast handles on a walnut and blue base.
  const prize = plinth();
  const trophy = group(prize);
  trophy.rotation.y = 0.4;
  box(trophy, 0x61371f, 0, 0.064, 0, 0.89, 0.128, 0.74, 0.032);
  box(trophy, navy, 0, 0.205, 0, 0.78, 0.16, 0.635, 0.018);
  box(trophy, gold, 0, 0.201, 0.326, 0.472, 0.095, 0.024, 0.011);
  cyl(trophy, wood, 0, 0.308, 0, 0.357, 0.046, 16, 0.96);
  cyl(trophy, gold, 0, 0.411, 0, 0.296, 0.173, 16, 0.39);
  cyl(trophy, 0xeb871c, 0, 0.565, 0, 0.105, 0.153, 16, 1.15);
  const path = [
    [0.129, 0.629],
    [0.249, 0.677],
    [0.373, 0.809],
    [0.467, 1.02],
    [0.512, 1.361],
    [0.473, 1.361],
    [0.421, 1.03],
    [0.33, 0.84],
    [0.235, 0.74],
    [0, 0.726],
  ];
  mesh(
    trophy,
    new T.LatheGeometry(
      path.map((a) => new T.Vector2(...a)),
      16,
    ),
    gold,
  );
  ring(trophy, 0xffcf49, 0, 1.361, 0, 0.493, 0.034).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    const corners = [
      [0.455, 1.242],
      [0.758, 1.242],
      [0.725, 1.044],
      [0.598, 0.882],
      [0.393, 0.816],
    ];
    const arc = new T.CatmullRomCurve3(corners.map(([x, y]) => new T.Vector3(side * x, y, 0)));
    mesh(trophy, new T.TubeGeometry(arc, 18, 0.046, 8, false), 0xf5a222);
  }
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 0.092 : 0.193;
    star[i ? "lineTo" : "moveTo"](r * Math.cos(a), r * Math.sin(a));
  }
  mesh(trophy, new T.ExtrudeGeometry(star, { depth: 0.025, bevelEnabled: false }), 0xfff1a0, 0, 1.087, 0.475).rotation.x = 0.15;
  plant(prize, -0.729, 0.599, 0.82);
  photograph("awards", prize, 0.81, 0.417);
  renderer.dispose();
  return files;
}
