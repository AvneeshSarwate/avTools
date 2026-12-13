// TOP • A WebGPU triangle with a different color at each corner. No inputs needed.
import type { Setup } from '@avtools/native-webgpu/td-sketch';

export const setup: Setup = (_p, { device }) => {
  // TD supplies the GPU device and uses the TOP resolution for the window size.
  const canvas = document.createElement('canvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const context = canvas.getContext('webgpu');
  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format });
  document.body.appendChild(canvas);

  // The vertex shader runs three times. Each invocation picks one position and color.
  const shader = device.createShaderModule({
    code: `
      struct Vertex {
        @builtin(position) position: vec4f,
        @location(0) color: vec3f,
      }

      @vertex fn vertex(@builtin(vertex_index) i: u32) -> Vertex {
        let positions = array(vec2f(0, 0.8), vec2f(-0.5, -0.7), vec2f(0.5, -0.7));
        let colors = array(vec3f(1, 0.2, 0.4), vec3f(0.1, 1, 0.8), vec3f(0.2, 0.3, 1));
        return Vertex(vec4f(positions[i], 0, 1), colors[i]);
      }

      // WebGPU blends the three vertex colors across the triangle for us.
      @fragment fn fragment(input: Vertex) -> @location(0) vec4f {
        return vec4f(input.color, 1);
      }
    `,
  });

  const pipeline = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module: shader, entryPoint: 'vertex' },
    fragment: { module: shader, entryPoint: 'fragment', targets: [{ format }] },
  });

  // This image is static. Draw once and TD keeps presenting the canvas.
  const encoder = device.createCommandEncoder();
  const pass = encoder.beginRenderPass({
    colorAttachments: [
      {
        view: context.getCurrentTexture().createView(),
        clearValue: [0.025, 0.035, 0.08, 1],
        loadOp: 'clear',
        storeOp: 'store',
      },
    ],
  });

  pass.setPipeline(pipeline);
  pass.draw(3);
  pass.end();
  device.queue.submit([encoder.finish()]);
};
