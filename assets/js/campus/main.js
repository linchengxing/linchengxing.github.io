import * as T from "./three.module.min.js";
import { illustration } from "./illustration.js";
import { group, batch } from "./shapes.js";
import { grounds } from "./grounds.js";
import { createBreeze } from "./breeze.js";
import { labBuilding, storeBuilding } from "./buildings.js";
import { createExhibits } from "./exhibits.js";
import { createRobot } from "./robot.js";
import { outward, homeward, lab, store, perimeter, navigate, distance, mix, height } from "./paths.js";

const el = document.querySelector(".campus");
const inDeck = el.classList.contains("deck-campus");
const zh = inDeck && document.documentElement.lang.startsWith("zh");
const openingPanel = inDeck ? document.getElementById("overview") : el.closest(".campus-opening");
const canvas = el.querySelector("canvas");
const view = el.querySelector(".campus-view");
const fallback = el.querySelector(".campus-fallback");
const controls = el.querySelector(".campus-tools");
const status = el.querySelector(".campus-status");
const button = (id) => el.querySelector('[data-action="' + id + '"]');
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
if (context) init();

function init() {
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  const draw = illustration(renderer);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-10, 10, 5, -5, 18, 54);
  const frozen = group(scene),
    live = group(scene);
  const { trees, plants, lantern } = grounds(frozen);
  const breeze = createBreeze(scene, live, trees, plants);
  const monitors = [
    document.querySelector(inDeck ? "#deformpic .clean-figure img" : "#point-clouds .paper-preview img"),
    document.querySelector(inDeck ? "#playnavigation .clean-figure img" : "#playnavigation .paper-preview img"),
  ];
  const setLabClock = labBuilding(frozen, monitors, invalidate);
  const shop = storeBuilding(frozen, live);
  for (const part of [...shop.doors, shop.record]) batch(part);
  batch(frozen);
  const robot = createRobot(scene);
  const stations = createExhibits(scene);
  robot.root.traverse((o) => {
    o.castShadow = false;
  });
  const sky = new T.HemisphereLight(0xd4e3f3, 0xffdbbf, 1.9);
  const sun = new T.DirectionalLight(0xffebcb, 2.22);
  sun.position.set(-5.9, 9.6, 4.6);
  sun.castShadow = true;
  const shadowSize = Math.min(renderer.capabilities.maxTextureSize, matchMedia("(pointer: coarse)").matches ? 2048 : 3072);
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, bottom: -10, top: 10, near: 0.1, far: 30 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.00012;
  sun.shadow.normalBias = 0.012;
  const rim = new T.DirectionalLight(0xb0dafc, 0.58);
  rim.position.set(6, 5, -5);
  scene.add(sky, sun, rim);
  const lamps = [
    [-4.35, 3.6, 3.68],
    [4.18, 2, -1.22],
    [2.39, 1.31, 3.44],
  ].map(([x, y, z]) => {
    const light = new T.PointLight(0xffb356, 0, 5.8, 1.65);
    light.position.set(x, y, z);
    scene.add(light);
    return light;
  });
  let night = false;
  function lighting(dark) {
    night = dark;
    document.body.classList.toggle("night", night);
    button("time").setAttribute("aria-pressed", String(night));
    button("time")
      .querySelector("path")
      .setAttribute(
        "d",
        night
          ? "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"
          : "M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z",
      );
    sky.color.setHex(night ? 0x829bff : 0xd4e3f3);
    sky.intensity = night ? 0.96 : 1.9;
    sun.color.setHex(night ? 0x86a6ff : 0xffebcb);
    sun.intensity = night ? 0.78 : 2.22;
    rim.intensity = night ? 0.29 : 0.58;
    lamps.forEach((l, i) => (l.intensity = night ? [10, 7, 2.65][i] : 0));
    lantern.color.setHex(night ? 0xffdf9c : 0xf5f8ff);
    shop.glazing.color.setHex(night ? 0xffcb76 : 0xaec4bf);
    invalidate();
  }

  const guide = el.querySelector(".campus-guide");
  const caption = inDeck && openingPanel.querySelector(".slide-subtitle");
  const introduction = caption && caption.textContent;
  for (const item of stations) {
    item.link = el.querySelector('[data-place="' + item.id + '"]');
    item.callout = guide.children[Array.from(el.querySelectorAll(".campus-label")).indexOf(item.link)];
    item.section = document.getElementById(item.link.hash.slice(1));
    item.link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      go(item.stop, item);
    });
    item.link.onmouseenter = () => hover(item);
    item.link.onmouseleave = () => hover(null);
    item.link.onfocus = () => hover(item);
    item.link.onblur = () => hover(null);
  }
  let destination = null,
    hovered = null,
    travelSpeed = 1.09;
  function highlight() {
    const selected = destination || hovered;
    if (caption) caption.textContent = selected ? selected.link.title : introduction;
    for (const item of stations) {
      const active = item === (inDeck ? selected : hovered || destination);
      item.link.classList.toggle("visiting", active);
      item.callout.classList.toggle("visiting", active);
    }
    invalidate();
  }
  function hover(item) {
    if (item === hovered) return;
    hovered = item;
    canvas.style.cursor = item ? "pointer" : "";
    highlight();
  }
  function visit() {
    const item = destination;
    destination = null;
    if (expanded) expand();
    highlight();
    status.textContent = zh ? "到达" + item.link.textContent : "Arrived at " + item.link.textContent + ".";
    location.hash = item.link.hash;
  }
  // Fit the silhouette in camera space. The floor and roof extremes change
  // with yaw, and the scene must leave space for controls on narrow screens.
  const envelope = [
    ...perimeter.map(([x, z]) => [x, -0.54, z]),
    [-7, 3.69, 0.5],
    [1.66, 3.26, -2.82],
    [6.32, 3.3, -2.82],
    [-7, 3.69, 6.5],
    [-2.5, 3.69, 0.5],
    [1.62, 3.27, -6.32],
    [6.32, 3.28, -6.32],
    [4.6, 3.75, -5.66],
    [0.69, 5.1, -0.85],
    [0.55, 4.36, -5.3],
  ];
  const startYaw = Math.PI * 0.25,
    startPitch = 0.487;
  let w = 0,
    h = 0,
    yaw = startYaw,
    pitch = startPitch,
    zoom = 1,
    expanded = false;
  const shift = new T.Vector2();
  const lift = () => (w <= 600 ? 22 : 14);
  const clamp = T.MathUtils.clamp;
  const marker = el.querySelector(".campus-target");
  // Project the reachable endpoint, including the actual tread height on stairs.
  function positionMarker() {
    if (!marker || marker.hidden) return;
    const [x, z] = walk.at(-1);
    const point = new T.Vector3(x, height(x, z, true), z).project(camera);
    const diameter = clamp((0.7 * w) / (camera.right - camera.left), 24, 46);
    marker.style.left = ((point.x + 1) * w) / 2 + "px";
    marker.style.top = ((1 - point.y) * h) / 2 + "px";
    marker.style.width = diameter + "px";
    marker.style.height = diameter * Math.max(0.4, Math.sin(pitch)) + "px";
  }
  function showMarker(show) {
    if (!marker || (!show && marker.hidden)) return;
    // A new click replaces any active pulse or arrival fade.
    for (const animation of marker.getAnimations({ subtree: true })) animation.cancel();
    marker.hidden = !show;
    if (!show) return;
    positionMarker();
    if (reduce.matches) return;
    marker
      .querySelector(".target-pulse")
      .animate({ transform: ["scale(0.55)", "scale(2.25)"], opacity: [1, 0] }, { duration: 620, easing: "ease-out" });
    marker.querySelector("svg").animate({ translate: ["0 -10px", "0 2px", "0 0"] }, { duration: 320, easing: "ease-out" });
  }
  function finishMarker() {
    if (!marker || marker.hidden) return;
    const route = walk;
    const fade = marker.animate({ opacity: [1, 0] }, reduce.matches ? { delay: 650, duration: 0 } : { delay: 80, duration: 220 });
    fade.onfinish = () => {
      if (walk === route) marker.hidden = true;
    };
  }
  // Keep the pen strokes clear of the objects even after an orbit or zoom.
  function annotation(startX, startY, x, y, gap) {
    const dx = x - startX,
      dy = y - startY;
    const length = Math.hypot(dx, dy);
    if (length < 12) return "";
    const bend = Math.min(length * 0.27, 65) * (dx * dy < 0 ? -1 : 1);
    const midX = startX + dx * 0.5 + (dy * bend) / length;
    const midY = startY + dy * 0.5 - (dx * bend) / length;
    const theta = Math.atan2(y - midY, x - midX);
    const inset = Math.min(length * 0.4, gap);
    const tipX = x - inset * Math.cos(theta),
      tipY = y - inset * Math.sin(theta);
    const head = Math.min(w < 600 ? 6 : 10, length * 0.22);
    const wing = (a) => [tipX - head * Math.cos(a), tipY - head * Math.sin(a)].join(" ");
    return `M${startX} ${startY} Q${midX} ${midY} ${tipX} ${tipY} M${wing(theta - 0.41)} L${tipX} ${tipY} ${wing(theta + 0.39)}`;
  }
  function orient() {
    if (!w || !h) return;
    camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(36);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const points = envelope.map((p) => new T.Vector3(...p).applyMatrix4(camera.matrixWorldInverse));
    const { min, max } = new T.Box3().setFromPoints(points);
    const cover = inDeck && openingPanel.hidden;
    const usable = Math.max(1, h - (cover ? 0 : expanded ? 130 : w <= 600 ? 111 : w < 900 ? 78 : 64));
    const scale = zoom * Math.min((w * 0.945) / (max.x - min.x), usable / (max.y - min.y + 0.28));
    const cx = (min.x + max.x) * 0.5 + (shift.x * w) / scale,
      cy = (min.y + max.y) * 0.5 - (cover ? 0 : lift() + shift.y * h) / scale;
    camera.left = cx - w / (2 * scale);
    camera.right = cx + w / (2 * scale);
    camera.top = cy + h / (2 * scale);
    camera.bottom = cy - h / (2 * scale);
    camera.updateProjectionMatrix();
    positionMarker();
    const frame = view.getBoundingClientRect();
    // The cover zooms into the map. Project labels in the canvas's own coordinates.
    const sx = frame.width ? w / frame.width : 1;
    const sy = frame.height ? h / frame.height : 1;
    for (const item of stations) {
      const rect = item.link.getBoundingClientRect(),
        p = item.anchor.clone().project(camera);
      const x = ((p.x + 1) * w) / 2,
        y = ((1 - p.y) * h) / 2;
      item.screen.set(x, y);
      item.resize?.(scale);
      item.hitPixels = Math.max(16, scale * item.radius);
      const left = (rect.left - frame.left) * sx,
        right = (rect.right - frame.left) * sx;
      const isPad = item.id === "playnavigation";
      // Leave the controller buttons visible even on a narrow phone.
      const endX = clamp(x + (isPad ? Math.sign((left + right) / 2 - x) * Math.max(5, scale * 0.2) : 0), 3, w - 3);
      const endY = clamp(y, 3, h - 3);
      const group = item.callout;
      const path = group.querySelector("path");
      const top = (rect.top - frame.top) * sy,
        bottom = (rect.bottom - frame.top) * sy;
      if (inDeck) {
        const origin = clamp(endX, left, right);
        const above = endY < top && endX >= left - 8 && endX <= right + 8;
        item.link.classList.toggle("connect-above", above);
        const lineY = above ? top + 0.7 : bottom - 0.7;
        path.setAttribute("d", `M${origin} ${lineY} H${origin + (endX - origin) * 0.23} L${endX} ${endY}`);
      } else {
        const side = x > right + 24 ? 1 : x < left - 24 ? -1 : 0;
        const fromX = side ? (side > 0 ? right : left) + 8 * side : clamp(x, left + 16, right - 16);
        const fromY = side ? (top + bottom) * 0.5 : y < top ? top : bottom;
        const gap = Math.max(7, scale * (isPad ? 0.31 : 0.67));
        path.setAttribute("d", annotation(fromX, fromY, x, y, gap));
      }
      const dot = group.querySelector("circle");
      dot.setAttribute("r", isPad ? 2 : w < 600 ? 2.25 : 3);
      dot.setAttribute("cx", endX);
      dot.setAttribute("cy", endY);
      const offscreen = x < 0 || x > w || y < 0 || y > h;
      group.style.display = offscreen ? "none" : "";
      // Keep close-ups clear. Visibility preserves the label's anchor on re-entry.
      item.link.style.visibility = expanded && !inDeck && offscreen ? "hidden" : "";
    }
    invalidate();
  }
  let portraitMode = false;
  let pendingSize = null;
  // Keep the detail under the pointer or between the fingertips in place.
  // Store the crop offset in units of the viewport, independent of DPR.
  function magnify(next, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width - 0.5;
    const y = (clientY - rect.top) / rect.height - 0.5 + lift() / h;
    const ratio = next / zoom;
    const limit = Math.max(0, next - 1) / 2;
    shift.x = clamp((x + shift.x) * ratio - x, -limit, limit);
    shift.y = clamp((y + shift.y) * ratio - y, -limit, limit);
    zoom = next;
    orient();
  }
  function defaultView() {
    yaw = portraitMode ? -0.64 : startYaw;
    pitch = portraitMode ? 1 : startPitch;
    shift.set(0, 0);
    zoom = 1;
  }
  function resize() {
    w = view.clientWidth;
    h = view.clientHeight;
    if (!w || !h) return;
    if (portraitMode !== (expanded && h > w)) {
      portraitMode = expanded && h > w;
      defaultView();
    }
    // Render thin rails and diagonal roof edges above display resolution,
    // then downsample in the compositor. Bound the cost in expanded view.
    const density = clamp(window.devicePixelRatio * 1.4, 2, 3);
    const budget = matchMedia("(pointer: coarse)").matches ? 3100000 : 5400000;
    const ratio = Math.min(density, Math.sqrt(budget / (w * h)), renderer.capabilities.maxTextureSize / Math.max(w, h));
    // Resizing a canvas clears it. Apply the new dimensions on the draw frame.
    pendingSize = [w, h, ratio];
    orient();
  }

  let walk,
    segment,
    offset,
    pos,
    heading,
    phase,
    motion,
    wait,
    paused,
    automatic,
    wave = 0,
    clock = 1;
  function updatePlay() {
    const label = zh ? (paused ? "继续行走" : "暂停行走") : paused ? "Resume walk" : "Pause walk";
    button("play").setAttribute("aria-label", label);
    button("play").title = label;
    button("play")
      .querySelector("path")
      .setAttribute("d", paused ? "M6 4v16l13-8Z" : "M8 5v14m8-14v14");
  }
  function plan(points, mark = false) {
    walk = points;
    segment = 0;
    offset = 0;
    pos = walk[0];
    wait = 0;
    travelSpeed = 1.09;
    showMarker(mark);
  }
  function reset() {
    defaultView();
    destination = hovered = null;
    highlight();
    automatic = true;
    paused = reduce.matches;
    wave = 0;
    plan(outward);
    // Start the demonstration on the open plaza with both endpoints in view.
    segment = outward.findIndex((p) => p[0] > 1.66) - 1;
    pos = [1.66, 2.69];
    offset = distance(walk[segment], pos);
    status.textContent = "";
    heading = startYaw + 0.24;
    phase = 0.05;
    motion = 0;
    wait = 2.15;
    updatePlay();
    orient();
  }
  function go(goal, item = null) {
    if (inDeck && item && destination === item && !paused) return;
    const next = navigate(pos, goal);
    if (next.length < 2) return;
    automatic = false;
    wave = 0;
    plan(next, !item);
    paused = false;
    destination = item;
    hovered = null;
    highlight();
    if (item) {
      // Fetch the selected figures during the walk, before they enter the viewport.
      for (const img of item.section.querySelectorAll('img[loading="lazy"]')) img.loading = "eager";
      const length = next.slice(1).reduce((len, p, i) => len + distance(next[i], p), 0);
      travelSpeed = inDeck ? clamp(length / 1.45, 1.9, 5.2) : clamp(length / 2.3, 1.38, 3.75);
    }
    status.textContent = item ? "Walking to " + item.link.textContent + "." : "Walking to the selected point.";
    if (zh) status.textContent = item ? "正在前往" + item.link.textContent : "正在前往选中位置";
    if (reduce.matches) {
      pos = next.at(-1);
      segment = next.length - 1;
      motion = 0;
      paused = true;
      if (goal === store) heading = Math.PI;
      status.textContent = zh ? "已到达" : "Arrived.";
      finishMarker();
      if (item) {
        heading = Math.atan2(item.center[0] - pos[0], item.center[1] - pos[1]);
        visit();
      }
    }
    updatePlay();
    invalidate();
  }
  function play() {
    if (paused && !destination && segment >= walk.length - 1) {
      automatic = true;
      plan(navigate(pos, distance(pos, store) < 1 ? lab : store));
    }
    paused = !paused;
    wave = 0;
    updatePlay();
    invalidate();
  }
  function stepWalk(dt) {
    if (wave > 0) {
      wave = Math.max(0, wave - dt);
      return;
    }
    if (paused) return;
    if (wait > 0) {
      wait -= dt;
      if (destination || distance(pos, store) < 0.1) {
        const angle = destination ? Math.atan2(destination.center[0] - pos[0], destination.center[1] - pos[1]) : Math.PI;
        heading += Math.atan2(Math.sin(angle - heading), Math.cos(angle - heading)) * Math.min(1, dt * 13);
      }
      if (wait <= 0 && segment >= walk.length - 1) {
        if (!automatic) {
          paused = true;
          updatePlay();
          if (destination) visit();
          return;
        }
        plan(distance(pos, lab) < 0.15 ? outward : homeward);
      }
      return;
    }
    let delta = dt * travelSpeed;
    while (delta > 0 && segment < walk.length - 1) {
      const a = walk[segment],
        b = walk[segment + 1],
        len = distance(a, b);
      const advance = Math.min(delta, Math.max(0, len - offset));
      offset += advance;
      delta -= advance;
      const dest = Math.atan2(b[0] - a[0], b[1] - a[1]);
      heading += Math.atan2(Math.sin(dest - heading), Math.cos(dest - heading)) * Math.min(1, dt * 16);
      phase += (advance / 0.7) * Math.PI * 2;
      pos = mix(a, b, len ? offset / len : 1);
      motion = Math.min(1, motion + dt * 7);
      if (offset >= len - 1e-6) {
        segment++;
        offset = 0;
        pos = b;
      }
    }
    if (segment === walk.length - 1) {
      wait = automatic ? 2.65 : destination && !inDeck ? 0.55 : 0.24;
      if (!automatic && !destination) {
        status.textContent = zh ? "已到达，可选择下一个位置" : "Arrived. Select another point or resume the walk.";
        finishMarker();
      }
    }
  }

  // A single redraw per minute also updates the clock in reduced-motion mode.
  function tick() {
    const now = new Date();
    setLabClock(now);
    invalidate();
    setTimeout(tick, 60000 - (now.getTime() % 60000));
  }
  let visible = true,
    pending = false,
    lost = false,
    previous = 0,
    door = 0;
  function invalidate() {
    if (!pending && visible && !lost && !document.hidden) {
      pending = true;
      requestAnimationFrame(frame);
    }
  }
  function frame(now) {
    pending = false;
    if (!visible || lost || document.hidden) return;
    const idle = (paused || wait > 0) && !wave && !drag && !pinch;
    const ambient = !reduce.matches;
    if (ambient && previous && now - previous < 1000 / (idle ? 24 : 45) - 1) {
      invalidate();
      return;
    }
    const dt = previous ? clamp((now - previous) * 0.001, 0, 0.085) : 0;
    previous = now;
    // The play button controls the walk. The garden keeps its own time.
    if (ambient) clock += dt;
    stepWalk(dt);
    if (paused || wait > 0) motion = ambient ? Math.max(0, motion - dt * 6) : 0;
    robot.pose(pos, heading, phase, motion, clock, Math.min(1, Math.max(0, Math.min(wave, 1.8 - wave) * 5)));
    const opening = distance(pos, store) < 1.05 ? 1 : 0;
    door = reduce.matches ? opening : T.MathUtils.damp(door, opening, 6, dt);
    shop.doors.forEach((d, i) => (d.position.x = 4.075 + (i ? 1 : -1) * (0.298 + 0.56 * door)));
    // A 33⅓ rpm LP. The garden clock also respects reduced motion.
    shop.record.rotation.z = -clock * ((10 * Math.PI) / 9);
    breeze(clock, night, ambient);
    for (const item of stations) item.animate(clock, item === (hovered || destination));
    if (pendingSize) {
      renderer.setDrawingBufferSize(...pendingSize);
      pendingSize = null;
    }
    draw(scene, camera, night);
    if (!fallback.hidden) fallback.hidden = true;
    if (ambient || !paused) invalidate();
  }

  // Raycasting only on a tap keeps pointer movement and scrolling lightweight.
  const ray = new T.Raycaster();
  function objectAt(e) {
    const rect = canvas.getBoundingClientRect();
    const pt = new T.Vector2(((e.clientX - rect.left) * w) / rect.width, ((e.clientY - rect.top) * h) / rect.height);
    return stations.find((item) => item.screen.distanceTo(pt) < item.hitPixels) || null;
  }
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    const nearby = objectAt(e);
    if (nearby) {
      go(nearby.stop, nearby);
      return;
    }
    ray.params.Points.threshold = 0.08;
    const hit = ray
      .intersectObjects([robot.root, frozen, live, ...stations.map((item) => item.root)], true)
      .find((o) => !o.object.material.transparent || o.object.isPoints);
    if (!hit) return;
    for (let o = hit.object; o; o = o.parent) {
      const item = stations.find((s) => s.root === o);
      if (item) {
        go(item.stop, item);
        return;
      }
      if (o === robot.root) {
        if (!reduce.matches) {
          wave = 1.8;
          motion = 0;
          heading = yaw;
          invalidate();
        }
        return;
      }
    }
    const { x, y, z } = hit.point;
    if (x < -2.5 && y > 1.22) go(lab);
    // The outdoor record bins sit in front of the glass doors.
    else if (x >= 1.54 && z < -1.83 && y > 0.36) go(store);
    else go([x, z]);
  }
  let drag = null;
  let pinch = null;
  const span = (touches) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (!expanded || e.touches.length !== 2) return;
      drag = null;
      pinch = { span: span(e.touches), zoom };
    },
    { passive: true },
  );
  canvas.addEventListener(
    "touchmove",
    (e) => {
      if (!pinch || !expanded || e.touches.length !== 2) return;
      const [a, b] = e.touches;
      const next = clamp((pinch.zoom * span(e.touches)) / Math.max(1, pinch.span), 0.82, 2.3);
      magnify(next, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    },
    { passive: true },
  );
  canvas.addEventListener("touchend", () => (pinch = null));
  canvas.addEventListener("touchcancel", () => (pinch = null));
  canvas.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, yaw, pitch, moved: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag && e.pointerType === "mouse") hover(objectAt(e));
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) < 5 && !drag.moved) return;
    drag.moved = true;
    yaw = drag.yaw - (dx * 3.6) / w;
    if (!expanded) yaw = clamp(yaw, startYaw - 0.69, startYaw + 0.69);
    pitch = clamp(drag.pitch + (dy * 1.45) / h, 0.24, 1.1);
    orient();
  });
  canvas.addEventListener("pointerup", (e) => {
    if (e.pointerId === drag?.id && !drag.moved) pick(e);
    drag = null;
  });
  canvas.addEventListener("pointerleave", () => hover(null));
  canvas.addEventListener("lostpointercapture", () => (drag = null));
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!expanded) return;
      e.preventDefault();
      magnify(clamp(zoom * Math.exp(-e.deltaY * 0.002), 0.9, 2.3), e.clientX, e.clientY);
    },
    { passive: false },
  );
  canvas.addEventListener("keydown", (e) => {
    // Presentation remotes send arrows and space, even when the model has focus.
    if (inDeck) return;
    switch (e.key) {
      case "ArrowLeft":
        yaw = expanded ? yaw - 0.12 : Math.max(startYaw - 0.69, yaw - 0.12);
        break;
      case "ArrowRight":
        yaw = expanded ? yaw + 0.12 : Math.min(startYaw + 0.69, yaw + 0.12);
        break;
      case "ArrowUp":
        pitch = Math.min(1.1, pitch + 0.09);
        break;
      case "ArrowDown":
        pitch = Math.max(0.24, pitch - 0.09);
        break;
      case " ":
        play();
        break;
      case "Enter":
        go(distance(pos, store) < 1 ? lab : store);
        break;
      case "Home":
        reset();
        break;
      default:
        return;
    }
    e.preventDefault();
    orient();
  });
  function expand() {
    expanded = !expanded;
    el.classList.toggle("campus-large", expanded);
    const action = button("expand");
    action.setAttribute("aria-pressed", String(expanded));
    action.title = expanded ? "Exit enlarged view (Esc)" : "Expand model";
    action.setAttribute("aria-label", action.title);
    action.querySelector("path").setAttribute("d", expanded ? "M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3" : "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6");
    for (let current = el; current !== document.body; current = current.parentElement) {
      for (const sibling of current.parentElement.children) {
        if (sibling !== current && !["SCRIPT", "LINK"].includes(sibling.tagName)) sibling.inert = expanded;
      }
    }
    if (!expanded) defaultView();
    pinch = null;
    resize();
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && expanded) expand();
  });
  button("play").onclick = play;
  button("reset").onclick = reset;
  button("time").onclick = () => lighting(!night);
  button("expand").onclick = expand;

  new MutationObserver(() => {
    if (openingPanel.hidden) {
      if (expanded) expand();
      // A manual section change supersedes any unfinished trip to an exhibit.
      if (destination || (inDeck && el.closest(".cover-model"))) reset();
      hover(null);
    }
    if (!openingPanel.hidden || inDeck) resize();
  }).observe(openingPanel, { attributeFilter: ["hidden"] });

  new IntersectionObserver((entries) => {
    // Moving the same canvas between cover and map can queue exit and entry together.
    visible = entries[entries.length - 1].isIntersecting;
    previous = 0;
    invalidate();
  }).observe(el);
  document.addEventListener("visibilitychange", () => {
    previous = 0;
    invalidate();
  });
  reduce.addEventListener("change", () => {
    if (reduce.matches) {
      paused = true;
      wave = 0;
    } else if (automatic) paused = false;
    previous = 0;
    updatePlay();
    invalidate();
  });
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    lost = true;
    if (expanded) expand();
    lighting(false);
    fallback.hidden = false;
    controls.hidden = canvas.hidden = true;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    previous = 0;
    renderer.shadowMap.needsUpdate = true;
    fallback.hidden = true;
    controls.hidden = canvas.hidden = false;
    resize();
  });
  controls.hidden = canvas.hidden = false;
  resize();
  reset();
  tick();
  document.fonts.ready.then(orient);
  new ResizeObserver(resize).observe(view);
}
