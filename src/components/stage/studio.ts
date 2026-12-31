// A camera, a light and a wall for shadows: what every 3D picture on the site starts with.

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const FOV = 32;
const DISTANCE = 12;
/** How much of the scene the camera sees from top to bottom, at the depth objects stand at. */
export const VIEW = 2 * DISTANCE * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

export type Studio = ReturnType<typeof makeStudio>;

export function makeStudio(canvas: HTMLCanvasElement, small: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = DISTANCE;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  pmrem.dispose();
  scene.environment = environment;
  scene.environmentIntensity = 0.8;

  const key = new THREE.DirectionalLight(0xfff4ea, 2.6);
  key.position.set(-4, 7, 9);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  key.shadow.radius = 7;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 26 });

  const shadow = new THREE.ShadowMaterial({ color: 0x04140f, opacity: 0.42 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), shadow);
  wall.position.z = -3;
  wall.receiveShadow = true;
  scene.add(key, wall);

  const sized = { w: 0, h: 0, ratio: 0 };
  return {
    renderer,
    scene,
    camera,
    shadow,
    /** How many units wide the picture is. */
    wide: () => camera.aspect * VIEW,
    /** Matches the canvas's size on the page. True when it changed. */
    resize() {
      const { clientWidth: w, clientHeight: h } = canvas;
      const ratio = Math.min(window.devicePixelRatio, small ? 1.75 : 2);
      // Sizing clears the picture, and the page changes height often. Only do it when the canvas did.
      if (!w || !h || (sized.w === w && sized.h === h && sized.ratio === ratio)) return false;
      Object.assign(sized, { w, h, ratio });
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      return true;
    },
    dispose() {
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        for (const material of [object.material].flat() as THREE.Material[]) {
          if (material instanceof THREE.ShaderMaterial) (material.uniforms.map?.value as THREE.Texture | null)?.dispose();
          if (material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshBasicMaterial) material.map?.dispose();
          material.dispose();
        }
      });
      key.shadow.map?.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}

/** Solid parts throw shadows and catch them; pictures and bare words don't. */
export function cast(object: THREE.Object3D) {
  if (!(object instanceof THREE.Mesh)) return;
  if (object.material instanceof THREE.ShaderMaterial || object.material instanceof THREE.MeshBasicMaterial) return;
  object.castShadow = true;
  object.receiveShadow = true;
}
