// Match the app's extensionless relative TS imports when running a probe in Node.
import { registerHooks } from "node:module";
import { extname } from "node:path";

registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (error.code !== "ERR_MODULE_NOT_FOUND" || !specifier.startsWith(".") || extname(specifier)) throw error;
      return nextResolve(specifier + ".ts", context);
    }
  },
});
