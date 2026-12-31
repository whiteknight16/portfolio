// The objects on the homepage stage. The scene is about 6.9 units tall.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const COLORS = { voice: 0xf0ae35, ink: 0x10231d, green: 0x14735a, paper: 0xf6f8f5 };

export function makeMaterials() {
  const gloss = (color: number, roughness = 0.24) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 1, clearcoatRoughness: 0.12 });
  return {
    voice: gloss(COLORS.voice),
    ink: gloss(COLORS.ink, 0.35),
    green: gloss(COLORS.green, 0.3),
    paper: gloss(COLORS.paper, 0.4),
  };
}
export type Materials = ReturnType<typeof makeMaterials>;

export const BITS = 61;
export const MIDDLE = (BITS - 1) / 2;

/** Small blocks of data, as one mesh drawn many times. */
export function makeBits() {
  const mesh = new THREE.InstancedMesh(
    new RoundedBoxGeometry(0.1, 0.1, 0.1, 3, 0.028),
    new THREE.MeshPhysicalMaterial({ color: COLORS.green, roughness: 0.35, clearcoat: 0.6 }),
    BITS,
  );
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  return mesh;
}

/** A picture with rounded corners and a band of light that moves as it turns. */
export function makePicture(width: number, height: number) {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    toneMapped: false,
    uniforms: {
      map: { value: null },
      size: { value: new THREE.Vector2(width, height) },
      crop: { value: new THREE.Vector2(1, 1) },
      show: { value: 0 },
      // Videos arrive without their colours converted, unlike pictures.
      video: { value: 0 },
      gloss: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D map;
      uniform vec2 size, crop;
      uniform float show, gloss, video;
      varying vec2 vUv;
      void main() {
        vec2 p = abs((vUv - 0.5) * size) - size * 0.5 + 0.09;
        float edge = length(max(p, 0.0)) - 0.09;
        float inside = 1.0 - smoothstep(-0.006, 0.006, edge);
        vec3 color = texture2D(map, (vUv - 0.5) * crop + 0.5).rgb;
        vec3 linear = mix(color / 12.92, pow((color + 0.055) / 1.055, vec3(2.4)), step(0.04045, color));
        color = mix(color, linear, video);
        float band = vUv.x + vUv.y * 0.35 - gloss;
        color += 0.07 * smoothstep(0.0, 0.18, band) * (1.0 - smoothstep(0.18, 0.42, band));
        gl_FragColor = vec4(color, inside * show);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  mesh.visible = false;
  return { mesh, uniforms: material.uniforms, ratio: width / height };
}
export type Picture = ReturnType<typeof makePicture>;

/** A thick glossy slab with a picture on its face. */
export function makeSlab(width: number, height: number, body: THREE.Material) {
  const group = new THREE.Group();
  const picture = makePicture(width - 0.18, height - 0.18);
  picture.mesh.position.z = 0.132;
  group.add(new THREE.Mesh(new RoundedBoxGeometry(width, height, 0.26, 5, 0.11), body), picture.mesh);
  return { group, picture };
}
export type Slab = ReturnType<typeof makeSlab>;

/** The face of a project that has no picture: its name, set large. */
export function nameCard(title: string, family: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#10231d";
    ctx.fillRect(0, 0, 1280, 800);
    ctx.fillStyle = "#f6f8f5";
    const words = title.split(/\s+/);
    let size = 210;
    const fits = () => {
      ctx.font = `expanded 850 ${size}px ${family}`;
      return words.every((word) => ctx.measureText(word).width < 1120) && words.length * size < 700;
    };
    while (!fits() && size > 40) size -= 6;
    ctx.textBaseline = "alphabetic";
    words.forEach((word, i) => ctx.fillText(word, 76, 730 - (words.length - 1 - i) * size * 0.98));
  }
  return new THREE.CanvasTexture(canvas);
}
