

import "../variables.css";
import "../assets/style/arcadia-tokens.css";
import "../assets/style/app-shell.css";
import { initShell, loadTodayStatus } from "../assets/js/shell.js";

// No top-level await: Vite's default build target doesn't allow it.
async function main() {
  const profile = await initShell();
  if (!profile) return;
  await loadTodayStatus();
}

main();
