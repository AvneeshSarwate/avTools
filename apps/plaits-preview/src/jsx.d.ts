import type { DetailedHTMLProps, HTMLAttributes } from "react";
import type { PlaitsEditorElement } from "../../../packages/plaits/ui/plaits-editor.js";
import type { LxrEditorElement } from "../../../packages/lxr/ui/lxr-editor.js";
import type { SixSinesEditorElement } from "../../../packages/six-sines/ui/six-sines-editor.js";
import type { CircuitSynthEditorElement } from "../../../packages/circuit-synth-web/ui/circuit-synth-editor.js";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "plaits-editor": DetailedHTMLProps<HTMLAttributes<PlaitsEditorElement>, PlaitsEditorElement> & { theme?: "light" | "dark" };
      "lxr-editor": DetailedHTMLProps<HTMLAttributes<LxrEditorElement>, LxrEditorElement> & { theme?: "light" | "dark" };
      "six-sines-editor": DetailedHTMLProps<HTMLAttributes<SixSinesEditorElement>, SixSinesEditorElement>;
      "circuit-synth-editor": DetailedHTMLProps<HTMLAttributes<CircuitSynthEditorElement>, CircuitSynthEditorElement>;
    }
  }
}
