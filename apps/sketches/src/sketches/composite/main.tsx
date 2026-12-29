// The composite (live, with take recording), or with ?take the take player.
// The player loads the composite itself, after it has chosen between the live
// and the offline clock (which must be in place before any sketch loads).
import ReactDOM from "react-dom/client";
import { restoreAudioWhere } from "../../shared/audioHost";
import "../../styles.css";
import "./style.css";

const root = ReactDOM.createRoot(document.getElementById("root")!);
if (new URLSearchParams(location.search).has("take")) {
  void import("./Player").then(({ Player }) => root.render(<Player />));
} else {
  restoreAudioWhere();
  void import("./App").then(({ CompositeApp }) => root.render(<CompositeApp />));
}
