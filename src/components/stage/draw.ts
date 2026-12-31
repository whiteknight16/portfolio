// Sheets with rounded corners and something drawn on them: what the website,
// the app and the notes' layers are made of.

import * as THREE from "three";

export const INK = "#10231d";
export const PAPER = "#ffffff";
export const GREEN = "#14735a";
export const GOLD = "#f0ae35";

/** Takes the edge off white, so the light in the room doesn't wash out what is drawn. */
const SOFT = 0xdcdcdc;
/** Canvas pixels per unit of the scene. */
const SHARP = 300;

/** Draws in 1/100ths of a unit, from the top left. */
export type Draw = (ctx: CanvasRenderingContext2D, font: (size: number, weight?: number) => void) => void;

export function rounded(w: number, h: number, r: number) {
  const x = w / 2;
  const y = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y);
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** A picture drawn on a canvas `w` by `h` units, filled with `ground` first (or left clear). */
export function drawn(w: number, h: number, ground: string | null, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * SHARP);
  canvas.height = Math.round(h * SHARP);
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const family = getComputedStyle(document.body).fontFamily;
    ctx.scale(SHARP / 100, SHARP / 100);
    if (ground) {
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, w * 100, h * 100);
    }
    ctx.textBaseline = "alphabetic";
    draw(ctx, (size, weight = 500) => {
      ctx.font = `${weight >= 700 ? "expanded " : ""}${weight} ${size}px ${family}`;
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A shape cut out of a board `depth` thick, with its face at z = 0. `w` and `h` are the size of the drawing on it. */
export function cut(shape: (inset: number) => THREE.Shape, w: number, h: number, depth: number, color: string, draw?: Draw) {
  const group = new THREE.Group();
  const bevel = Math.min(0.016, depth / 3);
  const body = new THREE.ExtrudeGeometry(shape(bevel), {
    depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10,
  });
  body.translate(0, 0, -depth + bevel);
  group.add(new THREE.Mesh(body, new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2 })));
  if (!draw) return group;

  const flat = new THREE.ShapeGeometry(shape(0.012), 10);
  const at = flat.attributes.position;
  for (let i = 0; i < at.count; i++) flat.attributes.uv.setXY(i, at.getX(i) / w + 0.5, at.getY(i) / h + 0.5);
  const face = new THREE.Mesh(
    flat,
    new THREE.MeshStandardMaterial({ color: SOFT, roughness: 0.6, envMapIntensity: 0.4, map: drawn(w, h, color, draw) }),
  );
  face.position.z = 0.0015;
  group.add(face);
  return group;
}

/** A sheet with rounded corners. */
export const sheet = (w: number, h: number, r: number, depth: number, color: string, draw?: Draw) =>
  cut((inset) => rounded(w - inset * 2, h - inset * 2, Math.max(0.008, r - inset)), w, h, depth, color, draw);

/** Words alone, on nothing, that can fade. */
export function words(w: number, h: number, draw: Draw) {
  const material = new THREE.MeshBasicMaterial({ map: drawn(w, h, null, draw), transparent: true, depthWrite: false, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  return { mesh, material };
}

export const box = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, color: string) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
};

export const text = (ctx: CanvasRenderingContext2D, words: string, x: number, y: number, color: string) => {
  ctx.fillStyle = color;
  ctx.fillText(words, x, y);
};

export const tick = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 2.8, y + 2.8);
  ctx.lineTo(x + 7.2, y - 2.8);
  ctx.stroke();
};
