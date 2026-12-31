// The 3D behind the homepage: a website with its app, small blocks of data, a photo
// and the project screens. Scrolling decides where things are (lib/show.ts); this
// file eases them there, swings them and draws them.

import * as THREE from "three";
import { clamp, layerAt, lerp, smooth, type Moment, type Pose } from "@/lib/show";
import { BITS, makeBits, makeMaterials, makeSlab, MIDDLE, nameCard, type Picture, type Slab } from "./parts";
import { makeSite } from "./site";
import { cast, makeStudio, VIEW, type Studio } from "./studio";

export type StageProject = {
  id: string;
  title: string;
  cover: string | null;
  recording: string | null;
  /** The slab's colour, chosen to stand out from its room. */
  body: "voice" | "ink" | "green" | "paper";
};

/** When text sits beside the 3D instead of under it. Same as the "side" variant in globals.css. */
export const SIDE_BY_SIDE = "(min-aspect-ratio: 1/1) and (min-width: 600px)";
const TICK = 1 / 60;

const damp = THREE.MathUtils.damp;
/** Distance from one layer to the next: closed, and open. */
const CLOSED = 0.115;
const OPEN = 1.15;

export class StageScene {
  private studio: Studio;
  private materials = makeMaterials();
  private site = makeSite();
  private rig = new THREE.Group();
  private bits = makeBits();
  private photo: Slab;
  private reel = new THREE.Group();
  private screens: (Slab & { video: HTMLVideoElement | null; paused: boolean })[] = [];
  private loader = new THREE.TextureLoader();
  private gone = false;

  private stacked = false;
  private fit = 1;
  private unitsPerPixel = 0.01;
  private time = 0;
  private pointer = { x: 0, y: 0 };
  private look = { x: 0, y: 0 };
  private swing = { angle: 0.16, speed: 0 };
  /** Drops in when the page opens. */
  private arrive = 7;
  private face = { want: 0, now: 0 };
  /** How loudly Harsh is "speaking", and how far the pieces have followed. */
  private level = 0;
  private eager = 0;
  private carry = 0;

  // Reused every frame.
  private matrix = new THREE.Matrix4();
  private place = new THREE.Vector3();
  private rotation = new THREE.Quaternion();
  private euler = new THREE.Euler();
  private scale = new THREE.Vector3();

  constructor(
    private canvas: HTMLCanvasElement,
    private projects: StageProject[],
    photo: string | null,
    small: boolean,
  ) {
    this.studio = makeStudio(canvas, small);

    this.photo = makeSlab(3.5, 2.72, this.materials.ink);
    if (photo) this.show(this.photo.picture, photo);

    projects.forEach(({ title, cover, body }) => {
      const slab = makeSlab(3.5, 2.2, this.materials[body]);
      if (!cover) this.put(slab.picture, nameCard(title, getComputedStyle(document.body).fontFamily), 1.6);
      this.reel.add(slab.group);
      this.screens.push({ ...slab, video: null, paused: false });
    });

    this.rig.add(this.site.group);
    this.studio.scene.add(this.rig, this.bits, this.photo.group, this.reel);
    for (const part of [this.rig, this.bits, this.photo.group, this.reel]) part.traverse(cast);
    this.resize();
  }

  resize() {
    if (!this.studio.resize()) return;
    this.stacked = !window.matchMedia(SIDE_BY_SIDE).matches;
    // Words sit under the 3D here, where the shadows fall, so those are lighter.
    this.studio.shadow.opacity = this.stacked ? 0.16 : 0.42;
    this.fit = Math.min(1, this.studio.wide() / 11);
    this.unitsPerPixel = VIEW / this.canvas.clientHeight;
    this.studio.renderer.render(this.studio.scene, this.studio.camera);
  }

  point(x: number, y: number) {
    this.swing.speed += (x - this.pointer.x) * 0.24;
    this.pointer = { x, y };
  }

  speak(level: number) {
    this.level = Math.max(this.level, level);
  }

  ask() {
    this.level = 1.6;
    this.swing.speed += 0.55;
  }

  showFace(on: boolean) {
    this.face.want = on ? 1 : 0;
  }

  play(id: string, on: boolean) {
    const screen = this.screens[this.projects.findIndex((project) => project.id === id)];
    if (!screen) return;
    screen.paused = !on;
    if (!on) screen.video?.pause();
  }

  private put({ mesh, uniforms, ratio }: Picture, texture: THREE.Texture, shape: number) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    (uniforms.map.value as THREE.Texture | null)?.dispose();
    uniforms.map.value = texture;
    uniforms.video.value = texture instanceof THREE.VideoTexture ? 1 : 0;
    const wide = shape / ratio;
    (uniforms.crop.value as THREE.Vector2).set(Math.min(1, 1 / wide), Math.min(1, wide));
    mesh.visible = true;
  }

  private show(picture: Picture, url: string) {
    this.loader.load(
      url,
      (texture) => {
        if (this.gone) return texture.dispose();
        const image = texture.image as HTMLImageElement;
        this.put(picture, texture, image.width / image.height);
      },
      undefined,
      () => {}, // The plain slab looks fine too.
    );
  }

  /** Pictures and recordings are fetched when the reel is near, not with the page. */
  private wanted = false;
  private fetchScreens() {
    if (this.wanted) return;
    this.wanted = true;
    this.projects.forEach(({ cover, recording }, i) => {
      const screen = this.screens[i];
      if (cover) this.show(screen.picture, cover);
      if (!recording) return;
      const video = document.createElement("video");
      Object.assign(video, { crossOrigin: "anonymous", muted: true, loop: true, playsInline: true, preload: "metadata", src: recording });
      // Until it plays (or if it can't), the cover stays.
      video.addEventListener("playing", () => {
        if (!this.gone) this.put(screen.picture, new THREE.VideoTexture(video), video.videoWidth / video.videoHeight);
      }, { once: true });
      screen.video = video;
    });
  }

  /** Stops recordings while nothing is being drawn. */
  rest() {
    for (const { video } of this.screens) if (video && !video.paused) video.pause();
  }

  render(delta: number, { pose, drift }: Moment) {
    const dt = Math.min(delta, 0.05);
    this.time += dt;
    const { stacked, fit, swing, site, look } = this;
    const t = this.time;
    const wide = this.studio.wide();

    this.arrive = damp(this.arrive, 0, 2.4, dt);
    look.x = damp(look.x, this.pointer.x, 3, dt);
    look.y = damp(look.y, this.pointer.y, 3, dt);
    this.face.now = damp(this.face.now, this.face.want, 4, dt);
    // The photo answers a question only at the top of the page, where the website is.
    const asked = this.face.now * clamp(1 - pose.photo - pose.screens) * clamp((pose.wave - 0.4) / 0.6);

    // A pendulum: gravity pulls it back, friction settles it.
    swing.speed += (-9 * swing.angle - 1.05 * swing.speed + Math.sin(t * 0.9) * 0.05) * dt;
    swing.speed = clamp(swing.speed, -1, 1);
    swing.angle += swing.speed * dt;

    // Beside the text on wide screens, above it on tall ones.
    const gap = pose.free * VIEW;
    const middle = stacked ? VIEW / 2 - gap / 2 : 0;
    const x = stacked ? 0 : 0.22 * wide;
    const base = stacked ? Math.min(gap * 0.24, wide * 0.25) : fit;
    const scrolled = drift * this.unitsPerPixel;
    // The website floats, and comes apart into its layers.
    const lift = pose.lift + this.arrive + smooth(asked) * 7;
    // On wide screens it never takes more than the free half beside the words.
    const size = stacked
      ? Math.min((gap - 0.35) / 3.1, (wide - 0.35) / 4.7) * lerp(1, 0.84, pose.split)
      : Math.min(1.12 * pose.size, wide * 0.082) * lerp(1, 0.9, pose.split);
    this.rig.visible = lift < 6.6;
    this.rig.position.set(
      x + swing.angle * 0.5 * base,
      middle - (stacked ? 0.12 : 0) - pose.split * 0.34 * size + Math.sin(t * 0.9) * 0.05 * size + scrolled + lift,
      0,
    );
    this.rig.scale.setScalar(size);
    this.rig.rotation.z = swing.angle * 0.2 * (1 - pose.split * 0.6);
    site.group.rotation.set(pose.tilt - look.y * 0.12 + Math.sin(t * 0.7) * 0.012, pose.turn + look.x * 0.2 + Math.sin(t * 0.5) * 0.03 + swing.angle * 0.3, 0);
    // The layer in front leaves over the top, and the next one steps forward.
    site.layers.forEach((layer, i) => {
      const { slot, away } = layerAt(i, pose.focus);
      layer.visible = pose.split < 0.02 || away < 0.995;
      layer.position.set(slot * -0.2 * pose.split, (slot * 0.4 + away * 6.4) * pose.split, 0.12 - lerp(CLOSED * i, slot * OPEN - away * 0.9, pose.split));
      // The backend and the data have no app beside them, so they come closer.
      layer.scale.setScalar(i ? 1 + 0.14 * pose.split * clamp(1 - slot) : 1);
      layer.rotation.set(away * -0.55 * pose.split, 0, away * 0.1 * pose.split);
    });
    // While the words at the top are "spoken", the pieces of the page lift one after another.
    this.carry += dt;
    while (this.carry > TICK) {
      this.carry -= TICK;
      this.level *= 0.955;
    }
    this.eager = damp(this.eager, this.level, 9, dt);
    site.pose(pose.split, pose.focus, (order) => this.eager * (0.55 + 0.45 * Math.sin(t * 5 - order * 0.9)) * 0.13);

    this.moveBits(t, pose, { x, y: middle, base });

    // The photo turns in from below.
    const photo = smooth(Math.max(pose.photo, asked));
    this.photo.group.visible = photo > 0.004;
    const photoSize = stacked ? Math.min((gap - 0.5) / 2.9, (wide - 0.7) / 3.7) : 1.22 * fit;
    this.photo.group.position.set(x - (stacked ? 0 : 0.12), middle + (1 - photo) * -6.4 + scrolled + Math.sin(t * 0.8) * 0.04, 0.2);
    this.photo.group.scale.setScalar(photoSize);
    this.photo.group.rotation.set(0.04 - look.y * 0.08, -0.34 + look.x * 0.22 + (1 - photo) * 2.4, swing.angle * 0.12);
    this.glow(this.photo.picture, this.photo.group.rotation.y, dt);

    this.moveReel(dt, pose, x, middle, gap, wide);
    this.studio.renderer.render(this.studio.scene, this.studio.camera);
  }

  /** Small blocks of data in a spiral around the projects. */
  private moveBits(t: number, pose: Pose, at: { x: number; y: number; base: number }) {
    const wind = smooth(pose.wind);
    this.bits.visible = wind > 0.01;
    if (!this.bits.visible) return;
    const radius = 2.5 * at.base;
    for (let i = 0; i < BITS; i++) {
      const from = i - MIDDLE;
      const turn = from * 0.105 + t * 0.05 - (1 - wind) * 1.4;
      this.place.set(
        at.x + Math.sin(turn) * radius,
        at.y - from * (this.stacked ? 0.03 : 0.115) * at.base * lerp(1.7, 1, wind) + Math.sin(i * 0.5 - t * 1.4) * 0.06,
        Math.cos(turn) * radius - radius - 0.75,
      );
      this.rotation.setFromEuler(this.euler.set(0, turn, 0));
      const pulse = 0.75 + 0.45 * Math.sin(i * 0.7 - t * 2);
      this.bits.setMatrixAt(i, this.matrix.compose(this.place, this.rotation, this.scale.setScalar(Math.max(0.001, wind * at.base * pulse * 1.15))));
    }
    this.bits.instanceMatrix.needsUpdate = true;
  }

  private moveReel(dt: number, pose: Pose, x: number, middle: number, gap: number, wide: number) {
    const { stacked, fit, look } = this;
    if (pose.split > 0 || pose.screens > 0) this.fetchScreens();
    this.reel.visible = pose.screens > 0.004;
    const size = stacked ? Math.min((gap - 0.5) / 2.5, (wide - 0.6) / 3.9) : 1.26 * fit;
    const arrive = 1 - smooth(pose.screens);
    this.screens.forEach(({ group, picture, video, paused }, i) => {
      const d = i - pose.front;
      const near = Math.abs(d);
      const visible = this.reel.visible && near < 2.6;
      group.visible = visible;
      if (video) {
        const on = visible && near < 0.6 && !paused;
        if (on && video.paused) video.play().catch(() => {});
        else if (!on && !video.paused) video.pause();
      }
      if (!visible) return;
      // A spiral beside the text; on tall screens it lies flat, so nothing drops onto the words below.
      const turn = d * 1.12;
      const radius = (stacked ? 2.9 : 2.5) * size;
      group.position.set(
        x + Math.sin(turn) * radius * 0.92 - (stacked ? 0 : 0.1),
        middle - d * (stacked ? 0.25 : 2.05) * size - arrive * 7,
        Math.cos(turn) * radius - radius + 0.35,
      );
      group.rotation.set(0.03 - look.y * 0.07, turn * 1.05 - (stacked ? 0.2 : 0.3) + look.x * 0.2 - arrive * 1.6, 0);
      group.scale.setScalar(size * lerp(1, 0.8, clamp(near)));
      this.glow(picture, group.rotation.y, dt);
    });
  }

  private glow({ mesh, uniforms }: Picture, turn: number, dt: number) {
    if (!mesh.visible) return;
    uniforms.show.value = damp(uniforms.show.value, 1, 5, dt);
    uniforms.gloss.value = 0.35 + Math.sin(turn) * 0.9;
  }

  dispose() {
    this.gone = true;
    for (const { video } of this.screens) {
      video?.pause();
      video?.removeAttribute("src");
      video?.load();
    }
    this.bits.dispose();
    this.studio.dispose();
  }
}
