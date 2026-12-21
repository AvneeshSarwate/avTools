/// <reference types="vite/client" />

/** The git commit the app was built from (vite.config.ts), and whether this app had uncommitted changes. */
declare const __APP_COMMIT__: { commit: string | null; dirty: boolean };
