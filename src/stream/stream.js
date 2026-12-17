
import "../variables.css";
import "../assets/style/arcadia-tokens.css";
import "../assets/style/app-shell.css";
import "../assets/style/music.css";
import "../assets/style/stream-rewards.css";
import "../assets/style/stream-page.css";
import { initShell } from "../assets/js/shell.js";
import { initPlayer } from "./player.js";

async function main() {
  const profile = await initShell();
  if (!profile) return; // no session → leave skeletons, shell already showed a toast
  await initPlayer();
}

main();

