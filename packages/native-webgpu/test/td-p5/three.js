import {
  WebGPURenderer,
  Scene,
  OrthographicCamera,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  CanvasTexture,
  NearestFilter,
} from 'three/webgpu';
let renderer, scene, camera, texture;
export async function setup(p, host) {
  renderer = new WebGPURenderer();
  renderer.setSize(p.width, p.height);
  document.body.appendChild(renderer.domElement);
  await renderer.init();
  if (renderer.backend.device !== host.device || p.device !== host.device) throw Error('Devices differ');
  camera = new OrthographicCamera(-1, 1, 1, -1, 0, 10);
  camera.position.z = 1;
  scene = new Scene();
  texture = new CanvasTexture(p.canvas);
  texture.generateMipmaps = false;
  texture.minFilter = texture.magFilter = NearestFilter;
  scene.add(new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial({ map: texture })));
}
export function draw(p) {
  p.background(0, 0, 255);
  p.noStroke();
  p.fill(255, 0, 0);
  p.rect(0, 0, p.width, p.height / 2);
  if (p.frameCount > 1) {
    const ctx = p.drawingContext;
    ctx.fillStyle = 'lime';
    ctx.fillRect(0, 0, p.width, p.height / 2);
  }
  texture.needsUpdate = true;
  renderer.render(scene, camera);
}
