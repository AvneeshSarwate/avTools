// TOP • In the td-typescript folder, run: npm install three@0.187.0
// Then select this example again. For editor types, install @types/three@0.187.
// @ts-ignore Three.js is optional and ships separately from its TypeScript types.
import * as THREE from 'three/webgpu';

// TD calls setup on load and gives the window the same dimensions as the TOP.
export async function setup() {
  const { innerWidth: width, innerHeight: height } = window;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.z = 4;

  // Color each face by its direction so the cube needs no lights.
  const cube = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial());
  scene.add(cube);

  const renderer = new THREE.WebGPURenderer();
  renderer.setSize(width, height);

  // TD presents the attached WebGPU canvas as the TOP output.
  document.body.appendChild(renderer.domElement);

  await renderer.setAnimationLoop((milliseconds: number) => {
    const time = milliseconds / 1000;
    cube.rotation.set(time * 0.7, time, 0);
    renderer.render(scene, camera);
  });
}
