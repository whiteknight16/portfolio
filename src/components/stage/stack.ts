// The Notes picture: a request travelling through the layers of a FastAPI app
// and back, as the first note tells it. The stack opens when it comes into view.

import * as THREE from "three";
import { clamp, lerp, smooth } from "@/lib/show";
import { cut, GOLD, INK, text } from "./draw";
import { cast, makeStudio } from "./studio";

/** From the outside in, with what each one does. */
const LAYERS = [
  ["Uvicorn", "turns bytes into a request"],
  ["Middleware", "sees every request"],
  ["Router", "finds the endpoint"],
  ["Dependencies", "check the login"],
  ["Pydantic", "checks the body"],
  ["Your function", "runs last"],
] as const;

const W = 3.7;
const D = 2;
const THICK = 0.42;
/** The channel at the front that the request travels down. */
const CHANNEL = { x: 1.18, w: 0.62, d: 0.55 };
const FACE = CHANNEL.x - CHANNEL.w / 2 + W / 2;

/** Where the request stops on its way: a layer, seconds to get there, seconds it stays. Down, then back up. */
const TRIP: [number, number, number][] = [
  [0, 0.7, 0.35], [1, 0.4, 0.35], [2, 0.4, 0.35], [3, 0.4, 0.35], [4, 0.4, 0.35], [5, 0.4, 0.7],
  [4, 0.4, 0.35], [1, 0.8, 0.35], [0, 0.4, 0.35], [-1.6, 0.7, 1],
];
const ABOVE = -1.6;
const ROUND = TRIP.reduce((sum, [, move, stay]) => sum + move + stay, 0);

/** Where the request is at `t` seconds into a round, and whether it is on its way back. */
function travel(t: number) {
  let from = ABOVE;
  let left = t;
  for (const [i, [to, move, stay]] of TRIP.entries()) {
    if (left < move + stay) return { at: lerp(from, to, smooth(left / move)), back: i > 5 || (i === 5 && left > move + stay * 0.5) };
    left -= move + stay;
    from = to;
  }
  return { at: ABOVE, back: true };
}

/** A slab seen from above, with the channel cut out of its front edge. */
function outline(inset: number) {
  const x = W / 2 - inset;
  const y = D / 2 - inset;
  const r = 0.12;
  const a = CHANNEL.x - CHANNEL.w / 2 - inset;
  const b = CHANNEL.x + CHANNEL.w / 2 + inset;
  const top = -D / 2 + CHANNEL.d + inset;
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(a, -y);
  shape.lineTo(a, top);
  shape.lineTo(b, top);
  shape.lineTo(b, -y);
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** Gives the page a frame to itself. */
const breath = () => new Promise((next) => setTimeout(next, 30));

export class StackScene {
  private studio: ReturnType<typeof makeStudio>;
  private rig = new THREE.Group();
  private slabs: { group: THREE.Group; glow: THREE.MeshPhysicalMaterial; lit: number }[] = [];
  private request!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  private time = 0;
  private open = 0;
  private pointer = { x: 0, y: 0 };
  private look = { x: 0, y: 0 };
  private ask = new THREE.Color(GOLD);
  private answer = new THREE.Color("#5fd0a5");

  /** Builds the picture a piece at a time, so scrolling stays smooth meanwhile. */
  static async make(canvas: HTMLCanvasElement, small: boolean) {
    const scene = new StackScene(canvas, small);
    for (let i = 0; i < LAYERS.length; i++) {
      await breath();
      scene.addLayer(i);
    }
    await breath();
    scene.addRequest();
    scene.resize();
    const { renderer, scene: all, camera } = scene.studio;
    await renderer.compileAsync(all, camera);
    return scene;
  }

  private constructor(private canvas: HTMLCanvasElement, small: boolean) {
    this.studio = makeStudio(canvas, small);
    this.studio.scene.add(this.rig);
  }

  private addLayer(i: number) {
    const [name, job] = LAYERS[i];
    const last = i === LAYERS.length - 1;
    const group = new THREE.Group();
    const slab = cut(outline, W, D, THICK, last ? "#14735a" : "#b9d3c5");
    slab.rotation.x = -Math.PI / 2;
    group.add(slab);
    // The name on the front edge, on a strip that lights up when the request is there.
    const label = cut(
      (inset) => {
        const shape = new THREE.Shape();
        const [x, y] = [FACE / 2 - 0.05 - inset, THICK / 2 - 0.045 - inset];
        shape.moveTo(-x, -y).lineTo(x, -y).lineTo(x, y).lineTo(-x, y);
        return shape;
      },
      FACE, THICK, 0.02, last ? "#14735a" : "#f6f8f5",
      (ctx, font) => {
        font(17, 750);
        text(ctx, name, 16, 27.5, last ? "#ffffff" : INK);
        const x = 16 + ctx.measureText(name).width + 11;
        font(12, 500);
        text(ctx, job, x, 27, last ? "#d3ece1" : "#4a6157");
      },
    );
    label.position.set(-W / 2 + FACE / 2, -THICK / 2, D / 2 + 0.012);
    group.add(label);
    const glow = new THREE.MeshPhysicalMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 0, roughness: 0.4 });
    const strip = new THREE.Mesh(new THREE.BoxGeometry(CHANNEL.w, 0.05, 0.05), glow);
    strip.position.set(CHANNEL.x, -THICK / 2, D / 2 - CHANNEL.d);
    group.add(strip);
    this.rig.add(group);
    group.traverse(cast);
    this.slabs.push({ group, glow, lit: 0 });
  }

  private addRequest() {
    const parcel = cut(
      (inset) => {
        const s = 0.19 - inset;
        const shape = new THREE.Shape();
        shape.moveTo(-s, -s).lineTo(s, -s).lineTo(s, s).lineTo(-s, s);
        return shape;
      },
      0.38, 0.38, 0.38, GOLD,
    ).children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
    parcel.geometry.translate(0, 0, 0.19);
    parcel.material.emissiveIntensity = 0.35;
    this.request = parcel;
    this.rig.add(parcel);
    cast(parcel);
  }

  resize() {
    this.studio.resize();
  }

  point(x: number, y: number) {
    this.pointer = { x, y };
  }

  render(delta: number) {
    const dt = Math.min(delta, 0.05);
    const { rig, look, studio } = this;
    const damp = THREE.MathUtils.damp;
    look.x = damp(look.x, this.pointer.x, 3, dt);
    look.y = damp(look.y, this.pointer.y, 3, dt);

    // Opens as it comes up the screen, and closes again on the way back down.
    const place = this.canvas.getBoundingClientRect();
    const seen = clamp((window.innerHeight - place.top - place.height * 0.35) / (window.innerHeight * 0.45));
    this.open = damp(this.open, seen, 4, dt);
    const open = smooth(this.open);
    if (this.open > 0.9) this.time = (this.time + dt) % ROUND;

    const wide = studio.wide();
    const beside = wide > 9.5;
    // On a phone the picture ends right below the stack, which would cut the shadow off.
    studio.shadow.opacity = beside ? 0.3 : 0;
    const size = Math.min(1.08, beside ? wide * 0.095 : wide * 0.21);
    rig.scale.setScalar(size);
    rig.position.set(beside ? 0.23 * wide : 0, beside ? -0.2 : 0.05, 0);
    rig.rotation.set(0.44 - look.y * 0.08, lerp(-1.1, -0.44, open) + look.x * 0.16, 0);

    const step = THICK + lerp(0.015, 0.3, open);
    const y = (at: number) => (2.5 - at) * step;
    const { at, back } = travel(this.time);
    this.slabs.forEach((slab, i) => {
      slab.lit = damp(slab.lit, open * smooth(1 - Math.abs(at - i) * 1.6), 12, dt);
      slab.group.position.set(0, y(i) + THICK / 2, slab.lit * 0.16);
      slab.glow.emissiveIntensity = slab.lit * 1.1;
      slab.glow.color.copy(this.ask).lerp(this.answer, back ? 1 : 0);
      slab.glow.emissive.copy(slab.glow.color);
    });

    const { request } = this;
    // It arrives from above and leaves the same way.
    const shown = open * smooth((at + 1.5) / 0.5);
    request.visible = shown > 0.01;
    request.scale.setScalar(Math.max(0.001, shown));
    request.position.set(CHANNEL.x, y(at), D / 2 - CHANNEL.d / 2 + 0.1);
    request.rotation.y = at * 1.2 + this.time * 0.5;
    const { material } = request;
    material.color.lerp(back ? this.answer : this.ask, 1 - Math.exp(-dt * 9));
    material.emissive.copy(material.color);

    studio.renderer.render(studio.scene, studio.camera);
  }

  dispose() {
    this.studio.dispose();
  }
}
