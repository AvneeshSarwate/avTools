import type { DetailedHTMLProps, HTMLAttributes } from "react";
import type { PlaitsEditorElement } from "../../../packages/plaits/ui/plaits-editor.js";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "plaits-editor": DetailedHTMLProps<HTMLAttributes<PlaitsEditorElement>, PlaitsEditorElement> & { theme?: "light" | "dark" };
    }
  }
}
