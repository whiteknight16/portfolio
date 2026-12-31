// The main object: a shop's website with its pottery standing on a shelf, and
// its mobile app in front. It comes apart into what a product is made of: the
// interface, the backend, and the data. A general example, not a real project.
// It is software, so there is no computer or phone around it.

import * as THREE from "three";
import { clamp, smooth } from "@/lib/show";
import { box, cut, GOLD, GREEN, INK, sheet, text, tick, words } from "./draw";

const W = 4.1;
const H = 2.76;
/** How much of the window its top bar takes. */
const BAR = 0.25;

/** One raised piece: where it lies when closed, and how far it lifts off when the site opens. */
type Piece = { object: THREE.Object3D; rest: number; spread: number; order: number };

/** Where things stand on the page: the top of the shelf. */
const SHELF = -0.98;

/** A doorway shape: straight sides and a round top. */
const arch = (w: number, h: number) => (inset: number) => {
  const x = w / 2 - inset;
  const shape = new THREE.Shape();
  shape.moveTo(-x, -h / 2 + inset);
  shape.lineTo(x, -h / 2 + inset);
  shape.lineTo(x, h / 2 - w / 2);
  shape.absarc(0, h / 2 - w / 2, x, 0, Math.PI, false);
  return shape;
};

/** Pottery, turned on a wheel: its outline as [radius, height] from the foot to the rim. It stands on y = 0. */
function pot(outline: [number, number][], color: string) {
  const curve = new THREE.SplineCurve(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const glaze = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35, side: THREE.DoubleSide });
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.LatheGeometry(curve.getPoints(48), 56), glaze));
  return group;
}

/** An olive branch: a bent stem with pairs of leaves. */
function branch(height: number, lean: number) {
  const group = new THREE.Group();
  const stem = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(lean * 0.25, height * 0.5, 0.02),
    new THREE.Vector3(lean, height, 0.05),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(stem, 20, 0.009, 6), new THREE.MeshStandardMaterial({ color: "#5d6a45", roughness: 0.8 })));
  const green = new THREE.MeshStandardMaterial({ color: "#3f7a5c", roughness: 0.6 });
  const shape = new THREE.SphereGeometry(1, 14, 8);
  for (let i = 0; i < 9; i++) {
    const t = 0.36 + i * 0.08;
    const side = i % 2 ? 1 : -1;
    const long = 0.105 * (1.15 - t * 0.45);
    const angle = (i === 8 ? 0.1 : side * 0.95) - lean * 0.9;
    const leaf = new THREE.Mesh(shape, green);
    leaf.scale.set(long * 0.3, long, 0.012);
    leaf.rotation.set(0, side * 0.35, -angle);
    leaf.position.copy(stem.getPoint(t)).add(new THREE.Vector3(Math.sin(angle) * long, Math.cos(angle) * long, side * 0.02));
    group.add(leaf);
  }
  return group;
}

const CODE: [number, [string, string][]][] = [
  [0, [["@app.post(", "#9fd8c0"], ['"/orders"', GOLD], [")", "#9fd8c0"]]],
  [0, [["async def ", "#8fc1ff"], ["place_order", "#ffffff"], ["(cart: Cart):", "#c7d9d0"]]],
  [1, [["if await ", "#8fc1ff"], ["already_placed", "#ffffff"], ["(cart.id):", "#c7d9d0"]]],
  [2, [["raise ", "#8fc1ff"], ["Conflict", "#ffffff"], ["()", "#c7d9d0"]]],
  [1, [["await ", "#8fc1ff"], ["check_stock", "#ffffff"], ["(cart.items)", "#c7d9d0"]]],
  [1, [["order = await ", "#8fc1ff"], ["db.save", "#ffffff"], ["(cart)", "#c7d9d0"]]],
  [1, [["await ", "#8fc1ff"], ["notify_team", "#ffffff"], ["(order)", "#c7d9d0"]]],
  [1, [["return ", "#8fc1ff"], ["order", "#ffffff"]]],
];

const ROWS = [["1042", "Shipped"], ["1041", "New"], ["1040", "Delivered"], ["1039", "New"], ["1038", "Delivered"]];

/** How far item `i` of `count` has come, when they set off one after another as `t` goes from 0 to 1. */
const inTurn = (t: number, i: number, count: number) => smooth(t * (count * 0.35 + 1) - i * 0.35);

export function makeSite() {
  const group = new THREE.Group();
  const layers = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
  const [front, core, back] = layers;
  const pieces: Piece[] = [];
  const raise = (parent: THREE.Group, object: THREE.Object3D, x: number, y: number, rest: number, spread: number) => {
    object.position.set(x, y, rest);
    parent.add(object);
    pieces.push({ object, rest, spread, order: pieces.length });
  };

  // The interface: a shop in a browser window, with its pottery standing out from the page.
  // Each pot stands further from the page than it is wide, or its back would go into it.
  front.add(
    sheet(W, H, 0.15, 0.1, "#f5ecdb", (ctx, font) => {
      box(ctx, 0, 0, W * 100, BAR * 100, 0, "#ffffff");
      ["#f0ae35", "#b3cabd", "#14735a"].forEach((color, i) => box(ctx, 14 + i * 13, 8.5, 8, 8, 4, color));
      box(ctx, 118, 6, 176, 13, 6.5, "#d3e0d7");
      font(8.6, 600);
      let x = 22;
      for (const word of ["Shop", "Journal", "Visit"]) {
        text(ctx, word, x, 44, "#2c473d");
        x += ctx.measureText(word).width + 13;
      }
      font(27.5, 800);
      text(ctx, "Made for", 21, 82, INK);
      text(ctx, "every day", 21, 109, INK);
    }),
  );
  raise(front, cut(arch(1.24, 1.74), 1.24, 1.74, 0.05, "#8c9f90"), 0.47, SHELF + 0.84, 0.045, 0.16);
  const sun = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 48), new THREE.MeshPhysicalMaterial({ color: GOLD, roughness: 0.4, clearcoat: 0.5 }));
  sun.rotation.x = Math.PI / 2;
  raise(front, sun, 0.7, 0.32, 0.075, 0.3);
  const shelf = sheet(W - 0.04, 0.38, 0.13, 0.52, "#0e4a3b");
  raise(front, shelf, 0, SHELF - 0.19, 0.56, 0.5);
  const vase = pot([[0.001, 0], [0.13, 0], [0.2, 0.16], [0.235, 0.4], [0.17, 0.66], [0.075, 0.82], [0.07, 0.92], [0.1, 0.97]], "#14735a");
  const stems = [branch(0.74, -0.3), branch(0.86, 0.12), branch(0.62, 0.36)];
  stems.forEach((stem, i) => {
    stem.position.set((i - 1) * 0.02, 0.84, (i - 1) * 0.02);
    stem.scale.setScalar(0.86);
    vase.add(stem);
  });
  raise(front, vase, 0.24, SHELF, 0.32, 0.52);
  raise(front, pot([[0.001, 0], [0.13, 0], [0.23, 0.12], [0.265, 0.27], [0.2, 0.42], [0.115, 0.49], [0.125, 0.55]], "#f3e9d6"), 0.76, SHELF, 0.33, 0.64);
  raise(front, pot([[0.001, 0], [0.1, 0], [0.11, 0.03], [0.21, 0.11], [0.27, 0.22], [0.275, 0.24]], "#e0a03a"), -0.58, SHELF, 0.33, 0.68);
  raise(front, pot([[0.001, 0], [0.12, 0], [0.145, 0.1], [0.15, 0.3], [0.152, 0.32]], "#b5654a"), -1.1, SHELF, 0.32, 0.6);
  raise(front, pot([[0.001, 0], [0.12, 0], [0.145, 0.08], [0.15, 0.22], [0.152, 0.24]], "#f3e9d6"), -1.52, SHELF, 0.32, 0.72);
  raise(
    front,
    sheet(1.12, 0.29, 0.09, 0.07, GOLD, (ctx, font) => {
      font(11, 650);
      text(ctx, "Shop the shelf", 15, 18.4, INK);
    }),
    -W / 2 + 0.78, H / 2 - 1.46, 0.12, 0.9,
  );

  // Its mobile app: where an order is.
  const app = new THREE.Group();
  app.add(
    sheet(1.16, 2.36, 0.17, 0.1, INK, (ctx, font) => {
      font(8);
      text(ctx, "Order 1042", 13, 26, "#a9c4b8");
      font(14.4, 800);
      text(ctx, "On its way", 12, 43, "#ffffff");
    }),
  );
  raise(
    app,
    sheet(0.94, 0.78, 0.08, 0.05, "#cfe3d6", (ctx) => {
      ctx.lineWidth = 9;
      ctx.strokeStyle = "#b3d3c2";
      for (const y of [12, 40, 66]) {
        ctx.beginPath();
        ctx.moveTo(-5, y);
        ctx.bezierCurveTo(25, y - 22, 60, y + 24, 100, y - 8);
        ctx.stroke();
      }
      ctx.lineWidth = 3.4;
      ctx.lineCap = "round";
      ctx.strokeStyle = GREEN;
      ctx.beginPath();
      ctx.moveTo(14, 63);
      ctx.bezierCurveTo(40, 66, 22, 36, 48, 38);
      ctx.bezierCurveTo(74, 40, 52, 14, 78, 15);
      ctx.stroke();
      ([[14, 63, INK], [48, 38, GOLD], [78, 15, INK]] as const).forEach(([x, y, color]) => {
        box(ctx, x - 5.5, y - 5.5, 11, 11, 5.5, "#ffffff");
        box(ctx, x - 3.6, y - 3.6, 7.2, 7.2, 3.6, color);
      });
    }),
    0, 0.27, 0.055, 0.1,
  );
  ["Packed", "Shipped", "Delivered"].forEach((stop, i) => {
    const done = i < 1;
    raise(
      app,
      sheet(0.94, 0.27, 0.07, 0.05, i === 1 ? GREEN : "#23382f", (ctx, font) => {
        font(8.8, 600);
        text(ctx, stop, 9, 16.6, "#ffffff");
        box(ctx, 74, 7, 13, 13, 4, done ? GOLD : i === 1 ? "#4c9c83" : "#3a5248");
        if (done) tick(ctx, 77, 13.6, INK);
      }),
      0, -0.3 - i * 0.305, 0.055, 0.1 + i * 0.03,
    );
  });
  raise(front, app, W / 2 - 0.44, -0.3, 0.72, 1.1);

  // The backend: the code that answers the website and the app, a line at a time.
  core.add(
    sheet(W, H, 0.15, 0.1, INK, (ctx, font) => {
      box(ctx, 0, 0, W * 100, BAR * 100, 0, "#1b352c");
      font(9, 600);
      text(ctx, "orders", 18, 16, "#cfe3d6");
      ctx.font = '600 11px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
      CODE.forEach((_, i) => text(ctx, String(i + 1), 18, 55 + i * 26, "#55756a"));
    }),
  );
  const lines = CODE.map(([indent, parts], i) => {
    const line = words(3.6, 0.26, (ctx) => {
      ctx.font = '600 12px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
      let x = indent * 22;
      for (const [part, color] of parts) {
        text(ctx, part, x, 17, color);
        x += ctx.measureText(part).width;
      }
    });
    line.mesh.position.set(0, H / 2 - 0.51 - i * 0.26, 0.05);
    core.add(line.mesh);
    return line;
  });
  const reply = sheet(1.24, 0.36, 0.1, 0.09, "#1f8a6a", (ctx, font) => {
    font(13, 700);
    text(ctx, "201 Created", 16, 23, "#ffffff");
  });
  reply.position.set(1.12, -H / 2 + 0.36, 0.3);
  core.add(reply);

  // The data, and the AI that works from it.
  back.add(
    sheet(W, H, 0.15, 0.1, "#cfe3d6", (ctx, font) => {
      font(16, 800);
      text(ctx, "Orders", 21, 34, INK);
      font(9, 600);
      ["Number", "Status", "Payment"].forEach((name, i) => text(ctx, name, [24, 104, 216][i], 58, "#3f5a4e"));
    }),
  );
  const rows = ROWS.map(([id, status], i) => {
    const row = sheet(W - 0.32, 0.33, 0.07, 0.05, "#ffffff", (ctx, font) => {
      font(12, 650);
      text(ctx, id, 11, 21, INK);
      const [ground, ink] = status === "New" ? ["#fbe5b8", "#6b4700"] : ["#d6ece1", "#0d5c49"];
      const w = ctx.measureText(status).width + 18;
      box(ctx, 82, 6.5, w, 20, 8, ground);
      text(ctx, status, 91, 21, ink);
      text(ctx, "Received", 202, 21, "#3f5a4e");
    });
    row.position.set(0, H / 2 - 0.84 - i * 0.38, 0.055);
    back.add(row);
    return row;
  });
  const answer = sheet(1.62, 0.76, 0.12, 0.09, GREEN, (ctx, font) => {
    font(10, 600);
    text(ctx, "AI assistant", 15, 23, "#c5ead9");
    font(13.6, 700);
    text(ctx, "Answer ready,", 15, 43, "#ffffff");
    text(ctx, "figures checked", 15, 60, "#ffffff");
  });
  answer.position.set(1.02, -0.86, 0.42);
  back.add(answer);

  group.add(...layers);

  return {
    group,
    layers,
    pieces,
    /** Moves the parts of each layer. `focus` is the layer in front; `stir(order)` lifts a piece a little. */
    pose(split: number, focus: number, stir: (order: number) => number) {
      const lifted = split * Math.max(clamp(1 - focus * 1.5), clamp((focus - 2.6) * 2.5));
      for (const { object, rest, spread, order } of pieces) object.position.z = rest + spread * lifted + stir(order);

      const written = clamp((focus - 0.45) / 0.55);
      lines.forEach(({ mesh, material }, i) => {
        const on = inTurn(written, i, lines.length);
        material.opacity = on;
        mesh.position.x = 0.19 + (1 - on) * -0.5;
      });
      pop(reply, smooth((focus - 0.86) / 0.14));
      // Flat when closed, or they would show through the layer in front.
      reply.position.z = 0.09 + 0.24 * split;
      answer.position.z = 0.09 + 0.36 * split;

      const listed = clamp((focus - 1.45) / 0.55);
      rows.forEach((row, i) => {
        const on = inTurn(listed, i, rows.length);
        row.visible = on > 0.002;
        row.position.x = (1 - on) * 0.9;
        row.position.z = 0.055 + (1 - on) * 1.1;
        row.scale.setScalar(0.8 + on * 0.2);
      });
      pop(answer, smooth((focus - 1.86) / 0.14));
    },
  };
}

function pop(object: THREE.Object3D, on: number) {
  object.visible = on > 0.002;
  object.scale.setScalar(0.7 + on * 0.3);
}
