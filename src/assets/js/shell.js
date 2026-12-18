
/**
 * shell.js — shared bootstrap for every Arcadia page (menu, stream, quests).
 */
import { supabase } from "./supabase.js";
import { ensureSession } from "./auth.js";

const fmtNaira = (points) => window.ArcadiaWallet.formatNaira(Number(points || 0) * 10);

function readArcadiaUser() {
  try {
    return JSON.parse(localStorage.getItem("arcadiaUser") || "null");
  } catch (error) {
    console.error("[shell] Could not parse arcadiaUser:", error);
    return null;
  }
}

function setStoredBalance() {
  const el = document.getElementById("pointsBalance");
  if (!el) return;
  const balanceNaira = window.ArcadiaWallet.getBalanceNaira(readArcadiaUser());
  el.textContent = window.ArcadiaWallet.formatNaira(balanceNaira);
  el.classList.remove("skeleton");
}

// "YYYY-MM-DD" in Africa/Lagos, the same day boundary the server uses for stream_day.
export const lagosToday = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });

export function showToast(message, type = "info") {
  document.querySelector(".app-toast")?.remove();
  const el = document.createElement("div");
  el.className = `app-toast app-toast--${type}`;
  el.setAttribute("role", "status");
  el.textContent = message;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add("is-visible"));
  setTimeout(() => {
    el.classList.remove("is-visible");
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

export function setBalance(points) {
  const el = document.getElementById("pointsBalance");
  if (!el) return;
  const userData = readArcadiaUser();
  const balanceNaira = window.ArcadiaWallet.updateFromPoints(userData, points);
  if (balanceNaira === null) return;
  el.textContent = window.ArcadiaWallet.formatNaira(balanceNaira);
  el.classList.remove("skeleton");
}

export function renderTodayStrip(status) {
  const s = Array.isArray(status) ? status[0] : status;
  if (!s) return;
  const cap = Number(s.daily_cap_points) || 0;
  const pts = Number(s.today_points) || 0;
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set("todayPoints", fmtNaira(pts));
  set("todayCap", fmtNaira(cap));
  set("todayStreams", fmt(s.today_streams));
  const fill = document.getElementById("todayFill");
  if (fill && cap) fill.style.width = `${Math.min((pts / cap) * 100, 100)}%`;
}

export async function loadTodayStatus() {
  const { data, error } = await supabase.rpc("get_stream_status");
  if (error) {
    console.warn("[shell] get_stream_status:", error.message);
    return null;
  }
  renderTodayStrip(data);
  return Array.isArray(data) ? data[0] : data;
}

/**
 * Session, daily login, header balance chip. Returns the profile row, or null.
 */
export async function initShell() {
  setStoredBalance();

  try {
    await ensureSession();
  } catch (err) {
    console.error("[shell] session failed:", err.message);
    showToast("Couldn't start a session. Refresh to try again.", "error");
    return null;
  }

  // Idempotent: the server only counts the first call of the day.
  supabase.rpc("record_daily_login").then(({ error }) => {
    if (error) console.warn("[shell] record_daily_login:", error.message);
  });

  const { data, error } = await supabase
    .from("profiles")
    .select("display_name, points_balance")
    .single();

  if (error) {
    console.warn("[shell] profile load:", error.message);
    return null;
  }

  setBalance(data.points_balance);
  const nameEl = document.getElementById("greetName");
  if (nameEl) {
    nameEl.textContent = data.display_name;
    nameEl.classList.remove("skeleton");
  }
  return data;
}
