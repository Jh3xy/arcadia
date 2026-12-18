

import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  // Projects file path
  // We keep the root at '.' so it sees your main index.html
  root: ".",
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        signup: resolve(import.meta.dirname, "src/signup/index.html"),
        dashboard: resolve(import.meta.dirname, "src/dashboard/index.html"),
        login: resolve(import.meta.dirname, "src/login/index.html"),
        payments: resolve(import.meta.dirname, "src/payments/index.html"),
        app: resolve(import.meta.dirname, "src/app/index.html"),
        stream: resolve(import.meta.dirname, "src/stream/index.html"),
        activate: resolve(import.meta.dirname, "src/activate/index.html"),
        vendors: resolve(import.meta.dirname, "src/vendors/index.html"),
      },
    },
  },
});

