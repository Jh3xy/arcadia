
/**
 * player.js — Arcadia stream player.
 * Adapted from GrowthHaven's player.js (read-only reference). Differences:
 *  - tracks are keyed by catalog uuid (track.id), not the YouTube video_id
 *  - rewards use start_stream(p_track_id) / complete_stream(p_session_id)
 *  - likes live in localStorage (cosmetic, per browser); no play_history
 *  - Database rewards use points; the UI displays their virtual naira equivalent
 */
import { supabase } from "../assets/js/supabase.js";
import { showToast, setBalance, loadTodayStatus, lagosToday } from "../assets/js/shell.js";

const PAGE_SIZE = 26;
const MIN_SECONDS = 30;   // mirrors app_config: eligible track length
const MAX_SECONDS = 1200; // mirrors app_config.max_track_seconds
const LIKES_KEY = "arcadia_liked_tracks";
const MAX_CONSECUTIVE_ERRORS = 3;

// ─── STATE ────────────────────────────────────────────────────────

const state = {
  allSongs: [],
  filteredSongs: [],
  queue: [],
  currentIndex: 0,
  currentTrack: null,
  playing: false,
  expanded: false,
  ytReady: false,
  player: null,
  playerReady: false,
  likedSongs: new Set(),
  seekInterval: null,
  displayCount: PAGE_SIZE,

  // rewards
  rewardStatusLoaded: false,
  rewardedSongs: new Set(), // track ids rewarded today (from stream_sessions)
  isCapped: false,
  rewardPoints: 10,
  rewardSession: null,      // { sessionId, requiredSeconds, rewardPoints, trackId, completing }
  startingFor: null,        // track id while start_stream is in flight
  rewardTimer: null,
  rewardElapsed: 0,         // local seconds, cosmetic: the server clock is the truth
  rewardState: "idle",
  lastEarned: 10,
};

let loadingCardEl = null;
let consecutiveErrors = 0;

// ─── INIT ─────────────────────────────────────────────────────────

export async function initPlayer() {
  loadYouTubeAPI();
  state.likedSongs = loadLikes();
  await fetchCatalog();

  buildDynamicTabs();
  initFilterTabs();
  initSearch();
  initGridEvents();
  initMiniPlayer();
  initExpandedPlayer();
  initLoadMore();
  initKeyboardShortcuts();
  renderSongs(state.filteredSongs);

  // After the first render so the cards exist in the DOM.
  await initStreamRewards();
}

// ─── YOUTUBE IFRAME API ───────────────────────────────────────────

function loadYouTubeAPI() {
  if (window.YT?.Player) { state.ytReady = true; return; }
  window.onYouTubeIframeAPIReady = () => { state.ytReady = true; };
  if (document.querySelector('script[src*="youtube.com/iframe_api"]')) return;
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
}

// ─── DATA ─────────────────────────────────────────────────────────

async function fetchCatalog() {
  const { data, error } = await supabase
    .from("music_catalog")
    .select("id, video_id, title, artist, thumbnail, duration, category, view_count, published_at")
    .eq("embeddable", true)
    .gte("duration", MIN_SECONDS)
    .lte("duration", MAX_SECONDS)
    .order("last_refreshed", { ascending: false });

  if (error) {
    console.error("[player] fetchCatalog:", error.message);
    showToast("Couldn't load songs. Refresh to try again.", "error");
  }
  state.allSongs = data || [];
  state.filteredSongs = state.allSongs;
  state.queue = state.allSongs;
}

function loadLikes() {
  try { return new Set(JSON.parse(localStorage.getItem(LIKES_KEY) || "[]")); }
  catch { return new Set(); }
}
function saveLikes() {
  try { localStorage.setItem(LIKES_KEY, JSON.stringify([...state.likedSongs])); }
  catch { /* storage full or blocked: likes just won't persist */ }
}

// ─── FILTERS + SEARCH ─────────────────────────────────────────────

function initFilterTabs() {
  const tabBar = document.getElementById("musicFilterTabs");
  tabBar?.addEventListener("click", (e) => {
    const tab = e.target.closest(".music-filter-tab");
    if (!tab) return;
    tabBar.querySelectorAll(".music-filter-tab").forEach((t) => {
      t.classList.remove("is-active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("is-active");
    tab.setAttribute("aria-selected", "true");
    state.displayCount = PAGE_SIZE;
    applyFilters();
  });
}

function initSearch() {
  const input = document.getElementById("musicSearch");
  if (!input) return;
  let debounce;
  input.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      state.displayCount = PAGE_SIZE;
      applyFilters();
    }, 280);
  });
}

function applyFilters() {
  const filter = document.querySelector("#musicFilterTabs .music-filter-tab.is-active")?.dataset.filter || "all";
  const query = document.getElementById("musicSearch")?.value.toLowerCase().trim() || "";

  let results = [...state.allSongs];

  if (filter === "new") {
    results.sort((a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0));
  } else if (filter === "popular") {
    results.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
  } else if (filter === "short") {
    results = results.filter((s) => s.duration > 0 && s.duration < 120);
  } else if (filter !== "all") {
    results = results.filter((s) => s.category?.toLowerCase() === filter);
  }

  if (query) {
    results = results.filter(
      (s) => s.title?.toLowerCase().includes(query) || s.artist?.toLowerCase().includes(query)
    );
  }

  state.filteredSongs = results;
  renderSongs(results);
}

function buildDynamicTabs() {
  const tabBar = document.getElementById("musicFilterTabs");
  if (!tabBar) return;
  tabBar.querySelectorAll('[data-filter-type="category"]').forEach((t) => t.remove());

  const categories = [...new Set(state.allSongs.map((s) => s.category).filter(Boolean))].sort();
  categories.forEach((category) => {
    const btn = document.createElement("button");
    btn.className = "music-filter-tab";
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", "false");
    btn.dataset.filter = category.toLowerCase();
    btn.dataset.filterType = "category";
    btn.textContent = category
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
    tabBar.appendChild(btn);
  });
}

// ─── RENDER ───────────────────────────────────────────────────────

function renderSongs(songs) {
  const grid = document.getElementById("musicSongsGrid");
  const empty = document.getElementById("musicGridEmpty");
  const loadMore = document.getElementById("musicLoadMore");
  if (!grid) return;

  if (!songs.length) {
    grid.innerHTML = "";
    empty?.classList.remove("hidden");
    loadMore?.classList.add("hidden");
    return;
  }
  empty?.classList.add("hidden");

  grid.innerHTML = songs
    .slice(0, state.displayCount)
    .map((song, i) => {
      const liked = state.likedSongs.has(song.id);
      const artist = escHtml(song.artist || "Unknown Artist");
      const title = escHtml(song.title || "Untitled");
      return `
      <div class="music-song-card" role="listitem" data-track-id="${song.id}">
        <div class="music-song-card__thumb-wrap">
          <img class="music-song-card__thumb" src="${escHtml(song.thumbnail || "")}" alt="${title}" loading="lazy" />
          <button class="music-song-card__play-overlay" data-index="${i}" aria-label="Play ${title}" type="button"><i class="fa-solid fa-play"></i></button>
          <div class="music-reward-strip" data-reward-state="idle"></div>
          <div class="music-reward-check" aria-hidden="true"></div>
        </div>
        <div class="music-song-card__info">
          <div class="flex-between">
            <span class="music-song-card__artist">${artist}</span>
            <span class="music-song-card__artist">${fmtTime(song.duration)}</span>
          </div>
          <span class="music-song-card__title">${title}</span>
        </div>
        <div class="music-song-card__actions">
          <button class="music-song-card__play-btn" data-index="${i}" aria-label="Play" type="button"><i class="fa-solid fa-play"></i></button>
          <button class="music-song-card__like-btn ${liked ? "is-liked" : ""}" data-track-id="${song.id}" aria-label="${liked ? "Unlike" : "Like"}" type="button"><i class="${liked ? "fa-solid" : "fa-regular"} fa-heart"></i></button>
        </div>
      </div>`;
    })
    .join("");

  applyInitialCardStates();
  loadMore?.classList.toggle("hidden", songs.length <= state.displayCount);
}

// One delegated listener instead of re-binding every card after each render.
function initGridEvents() {
  document.getElementById("musicSongsGrid")?.addEventListener("click", (e) => {
    const like = e.target.closest(".music-song-card__like-btn");
    if (like) { toggleLike(like.dataset.trackId); return; }
    const play = e.target.closest("[data-index]");
    if (play) playTrack(parseInt(play.dataset.index, 10));
  });
}

function initLoadMore() {
  document.getElementById("musicLoadMore")?.addEventListener("click", () => {
    state.displayCount += PAGE_SIZE;
    renderSongs(state.filteredSongs);
  });
}

// ─── PLAYBACK ─────────────────────────────────────────────────────

function playTrack(index) {
  const track = state.filteredSongs[index];
  if (!track) return;

  resetRewardSession();
  state.queue = [...state.filteredSongs];
  state.currentIndex = index;
  state.currentTrack = track;

  setCardLoading(index);
  updateMiniPlayer(track);
  showMiniPlayer();
  if (state.expanded) updateExpandedPlayer(track);

  if (state.player) {
    if (state.playerReady) {
      state.player.loadVideoById(track.video_id);
      state.playing = true;
      syncPlayIcons();
    } // else onReady will load state.currentTrack
    return;
  }

  const tryCreate = () => {
    if (!state.ytReady) { setTimeout(tryCreate, 100); return; }
    state.player = new YT.Player("ytPlayer", {
      height: "100%",
      width: "100%",
      videoId: track.video_id,
      playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1 },
      events: {
        onReady: (e) => {
          state.playerReady = true;
          // The user may have picked another track while the API was loading.
          if (state.currentTrack && state.currentTrack.video_id !== track.video_id) {
            e.target.loadVideoById(state.currentTrack.video_id);
          } else {
            e.target.playVideo();
          }
          state.playing = true;
          syncPlayIcons();
        },
        onStateChange: onPlayerStateChange,
        onError: onPlayerError,
      },
    });
  };
  tryCreate();
}

function switchToTrack(index) {
  const track = state.queue[index];
  if (!track) return;

  resetRewardSession();
  state.currentIndex = index;
  state.currentTrack = track;

  updateMiniPlayer(track);
  showMiniPlayer();
  if (state.expanded) updateExpandedPlayer(track);

  if (state.playerReady) {
    state.player.loadVideoById(track.video_id);
    state.playing = true;
    syncPlayIcons();
  }
}

function playNext() {
  if (!state.queue.length) return;
  switchToTrack((state.currentIndex + 1) % state.queue.length);
}

function playPrevious() {
  if (!state.queue.length) return;
  switchToTrack(state.currentIndex === 0 ? state.queue.length - 1 : state.currentIndex - 1);
}

function togglePlayPause() {
  if (!state.playerReady) return;
  state.playing ? state.player.pauseVideo() : state.player.playVideo();
}

function onPlayerStateChange(event) {
  switch (event.data) {
    case YT.PlayerState.ENDED:
      onTrackEnded(); // captures its own session, so playNext() resetting state is safe
      playNext();
      break;
    case YT.PlayerState.PLAYING:
      state.playing = true;
      syncPlayIcons();
      startSeekUpdater();
      clearCardLoading();
      consecutiveErrors = 0;
      onTrackPlaying();
      break;
    case YT.PlayerState.PAUSED:
      state.playing = false;
      syncPlayIcons();
      stopSeekUpdater();
      onTrackPaused();
      break;
  }
}

function onPlayerError(event) {
  console.warn("[player] video error", event.data, "— skipping");
  clearCardLoading();
  consecutiveErrors++;
  if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
    consecutiveErrors = 0;
    state.playing = false;
    syncPlayIcons();
    showToast("Some tracks aren't available. Try another.", "warning");
    return;
  }
  playNext();
}

function setCardLoading(index) {
  clearCardLoading();
  const cards = document.querySelectorAll("#musicSongsGrid .music-song-card:not(.music-song-card--skeleton)");
  loadingCardEl = cards[index] || null;
  loadingCardEl?.classList.add("is-loading");
}
function clearCardLoading() {
  loadingCardEl?.classList.remove("is-loading");
  loadingCardEl = null;
}

// ─── MINI + EXPANDED PLAYER ───────────────────────────────────────

function initMiniPlayer() {
  document.getElementById("miniPrevBtn")?.addEventListener("click", playPrevious);
  document.getElementById("miniPlayPauseBtn")?.addEventListener("click", togglePlayPause);
  document.getElementById("miniNextBtn")?.addEventListener("click", playNext);
  document.getElementById("miniExpandBtn")?.addEventListener("click", openExpandedPlayer);
}

function showMiniPlayer() {
  document.getElementById("musicMiniPlayer")?.classList.add("is-visible");
  document.body.classList.add("music-player-active");
}

function updateMiniPlayer(track) {
  const thumb = document.getElementById("miniThumb");
  const title = document.getElementById("miniTitle");
  const artist = document.getElementById("miniArtist");
  if (thumb) thumb.src = track.thumbnail || "";
  if (title) title.textContent = track.title || "";
  if (artist) artist.textContent = track.artist || "Unknown Artist";
}

function initExpandedPlayer() {
  document.getElementById("expandedCloseBtn")?.addEventListener("click", closeExpandedPlayer);
  document.getElementById("expandedPrevBtn")?.addEventListener("click", playPrevious);
  document.getElementById("expandedPlayPauseBtn")?.addEventListener("click", togglePlayPause);
  document.getElementById("expandedNextBtn")?.addEventListener("click", playNext);
  document.getElementById("musicExpandedBackdrop")?.addEventListener("click", closeExpandedPlayer);
  document.getElementById("expandedLikeBtn")?.addEventListener("click", () => {
    if (state.currentTrack) toggleLike(state.currentTrack.id);
  });

  const seekBar = document.getElementById("musicSeekBar");
  seekBar?.addEventListener("input", () => {
    if (!state.playerReady) return;
    const dur = state.player.getDuration?.() || 0;
    if (dur) state.player.seekTo((seekBar.value / 100) * dur, true);
  });
}

function openExpandedPlayer() {
  state.expanded = true;
  document.getElementById("musicExpandedPlayer")?.classList.add("is-open");
  document.getElementById("musicExpandedBackdrop")?.classList.add("is-visible");
  document.body.classList.add("music-expanded-open");
  if (state.currentTrack) updateExpandedPlayer(state.currentTrack);
  startSeekUpdater();
}

function closeExpandedPlayer() {
  state.expanded = false;
  document.getElementById("musicExpandedPlayer")?.classList.remove("is-open");
  document.getElementById("musicExpandedBackdrop")?.classList.remove("is-visible");
  document.body.classList.remove("music-expanded-open");
  stopSeekUpdater();
}

function updateExpandedPlayer(track) {
  const title = document.getElementById("expandedTitle");
  const artist = document.getElementById("expandedArtist");
  if (title) title.textContent = track.title || "";
  if (artist) artist.textContent = track.artist || "Unknown Artist";
  setHeart(document.getElementById("expandedLikeBtn"), state.likedSongs.has(track.id));
}

function startSeekUpdater() {
  stopSeekUpdater();
  state.seekInterval = setInterval(() => {
    if (!state.playerReady || !state.expanded) return;
    const cur = state.player.getCurrentTime?.() || 0;
    const dur = state.player.getDuration?.() || 0;
    if (!dur) return;
    const seekBar = document.getElementById("musicSeekBar");
    if (seekBar) seekBar.value = (cur / dur) * 100;
    const curEl = document.getElementById("seekCurrentTime");
    const durEl = document.getElementById("seekTotalTime");
    if (curEl) curEl.textContent = fmtTime(cur);
    if (durEl) durEl.textContent = fmtTime(dur);
  }, 1000);
}
function stopSeekUpdater() {
  clearInterval(state.seekInterval);
  state.seekInterval = null;
}

// Font Awesome icons persist (unlike Lucide's <i>→<svg> swap), so toggling a class is enough.
function syncPlayIcons() {
  ["miniPlayPauseBtn", "expandedPlayPauseBtn"].forEach((id) => {
    const icon = document.querySelector(`#${id} i`);
    if (!icon) return;
    icon.classList.toggle("fa-pause", state.playing);
    icon.classList.toggle("fa-play", !state.playing);
  });
}

function initKeyboardShortcuts() {
  document.addEventListener("keydown", (e) => {
    if (!state.currentTrack) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    switch (e.key) {
      case " ":
      case "Spacebar":
        if (e.target.closest("button")) return; // let a focused button handle its own Space
        e.preventDefault();
        togglePlayPause();
        break;
      case "ArrowRight": e.preventDefault(); playNext(); break;
      case "ArrowLeft":  e.preventDefault(); playPrevious(); break;
      case "Escape": if (state.expanded) closeExpandedPlayer(); break;
    }
  });
}

// ─── LIKES (localStorage, cosmetic) ───────────────────────────────

function setHeart(btn, liked) {
  if (!btn) return;
  btn.classList.toggle("is-liked", liked);
  const icon = btn.querySelector("i");
  if (icon) {
    icon.classList.toggle("fa-solid", liked);
    icon.classList.toggle("fa-regular", !liked);
  }
}

function toggleLike(trackId) {
  const liked = !state.likedSongs.has(trackId);
  liked ? state.likedSongs.add(trackId) : state.likedSongs.delete(trackId);
  saveLikes();

  document.querySelectorAll(`.music-song-card__like-btn[data-track-id="${trackId}"]`)
    .forEach((b) => setHeart(b, liked));
  if (state.currentTrack?.id === trackId) setHeart(document.getElementById("expandedLikeBtn"), liked);
}

// ─── STREAM REWARDS: INIT ─────────────────────────────────────────

async function initStreamRewards() {
  const [status] = await Promise.all([loadTodayStatus(), loadRewardedToday()]);
  if (status) {
    state.rewardPoints = Number(status.reward_points) || state.rewardPoints;
    state.isCapped = Number(status.today_points) >= Number(status.daily_cap_points);
  }
  state.rewardStatusLoaded = true;
  applyInitialCardStates();
}

// Own rows only (RLS). stream_day is the Lagos calendar day, same as lagosToday().
async function loadRewardedToday() {
  const { data, error } = await supabase
    .from("stream_sessions")
    .select("track_id")
    .eq("rewarded", true)
    .eq("stream_day", lagosToday());
  if (error) {
    console.warn("[stream] rewarded-today load failed:", error.message);
    return;
  }
  state.rewardedSongs = new Set((data || []).map((r) => r.track_id));
}

function baselineStatus(trackId) {
  if (state.rewardedSongs.has(trackId)) return "already_earned_today";
  if (state.isCapped) return "capped";
  return "idle";
}

// Stamp reward states onto every rendered card. Runs after each render and after status loads.
function applyInitialCardStates() {
  if (!state.rewardStatusLoaded) return;

  document.querySelectorAll("#musicSongsGrid .music-song-card:not(.music-song-card--skeleton)").forEach((card) => {
    const id = card.dataset.trackId;
    if (!id) return;

    // A re-render (filter/search) must not wipe the live state of the playing track.
    const live = state.currentTrack?.id === id && ["active", "paused", "earned"].includes(state.rewardState);
    const status = live ? state.rewardState : baselineStatus(id);

    card.dataset.rewardState = status;
    const strip = card.querySelector(".music-reward-strip");
    if (!strip) return;
    strip.dataset.rewardState = status;

    if (live && state.rewardSession && status !== "earned") {
      const pct = Math.min((state.rewardElapsed / state.rewardSession.requiredSeconds) * 100, 100);
      strip.style.setProperty("--progress", `${pct}%`);
    } else {
      strip.style.setProperty("--progress", status === "idle" ? "0%" : "100%");
    }
  });
}

// ─── STREAM REWARDS: PLAYER HOOKS ─────────────────────────────────

async function onTrackPlaying() {
  const track = state.currentTrack;
  if (!track) return;
  const id = track.id;

  if (state.rewardedSongs.has(id)) { setAllSurfaces("already_earned_today", id); return; }
  if (state.isCapped)              { setAllSurfaces("capped", id); return; }

  // Resume after a pause: the server clock kept running, we just restart the local ticker.
  if (state.rewardSession?.trackId === id) {
    startRewardTimer(state.rewardSession);
    setAllSurfaces("active", id);
    return;
  }

  // YT can fire PLAYING again (buffering, seeking) while start_stream is in flight.
  // A second start_stream would cancel the first session, so ignore it.
  if (state.startingFor === id) return;
  state.startingFor = id;

  try {
    const { data, error } = await supabase.rpc("start_stream", { p_track_id: id });
    if (error) throw error;
    const s = Array.isArray(data) ? data[0] : data;

    // The user may have switched tracks while the call was in flight.
    if (state.currentTrack?.id !== id) return;

    state.rewardSession = {
      sessionId: s.session_id,
      requiredSeconds: s.required_seconds,
      rewardPoints: s.reward_points,
      trackId: id,
      completing: false,
    };
    state.rewardElapsed = 0;

    if (state.playing) {
      startRewardTimer(state.rewardSession);
      setAllSurfaces("active", id);
    } else {
      setAllSurfaces("paused", id);
    }
  } catch (err) {
    handleStreamStartError(err, id);
  } finally {
    if (state.startingFor === id) state.startingFor = null;
  }
}

function onTrackPaused() {
  if (state.rewardState !== "active") return; // don't overwrite earned / earned-today / capped
  stopRewardTimer();
  const id = state.currentTrack?.id;
  if (id) setAllSurfaces("paused", id);
}

// Fired on ENDED before playNext(). The session is captured by completeStream,
// so playNext() wiping state can't lose the reward (a bug in the GrowthHaven version).
function onTrackEnded() {
  stopRewardTimer();
  const session = state.rewardSession;
  if (session && !session.completing && state.rewardState !== "earned") completeStream(session);
}

function resetRewardSession() {
  stopRewardTimer();

  // The card of the track we're leaving must not stay stuck on "active"/"paused".
  const prevId = state.currentTrack?.id;
  state.rewardSession = null;
  state.startingFor = null;
  state.rewardElapsed = 0;
  state.rewardState = "idle";
  if (prevId) setCardState(prevId, baselineStatus(prevId));

  setPillState("idle");
  setTrackerState("idle");
}

function handleStreamStartError(err, trackId) {
  const msg = err?.message || "";
  console.warn("[stream] start_stream:", msg);

  if (msg.includes("Already rewarded")) {
    state.rewardedSongs.add(trackId);
    setAllSurfaces("already_earned_today", trackId);
    return;
  }
  if (msg.includes("Daily stream limit")) {
    state.isCapped = true;
    setAllSurfaces("capped", trackId);
    applyInitialCardStates();
    showToast("Daily limit reached. Come back tomorrow!", "warning");
    return;
  }
  setAllSurfaces("idle", trackId);
  if (msg.includes("not eligible")) showToast("This track doesn't have a reward.", "info");
  else if (msg.includes("Not authenticated")) showToast("Session expired. Refresh the page.", "error");
  else showToast("Couldn't start reward tracking for this track.", "warning");
}

// ─── STREAM REWARDS: TIMER + COMPLETION ───────────────────────────

function startRewardTimer(session) {
  stopRewardTimer();
  updateTrackerTime(session);

  state.rewardTimer = setInterval(() => {
    if (!state.playing) return;
    state.rewardElapsed++;

    const pct = Math.min((state.rewardElapsed / session.requiredSeconds) * 100, 100);
    document
      .querySelectorAll(`.music-song-card[data-track-id="${session.trackId}"] .music-reward-strip`)
      .forEach((strip) => strip.style.setProperty("--progress", `${pct}%`));
    updateTrackerTime(session);

    if (state.rewardElapsed >= session.requiredSeconds) {
      stopRewardTimer();
      completeStream(session);
    }
  }, 1000);
}

function stopRewardTimer() {
  if (state.rewardTimer) clearInterval(state.rewardTimer);
  state.rewardTimer = null;
}

function updateTrackerTime(session) {
  const el = document.getElementById("rewardTrackerTime");
  if (el) el.textContent = `${fmtTime(state.rewardElapsed)} / ${fmtTime(session.requiredSeconds)}`;
}

async function completeStream(session, attempt = 0) {
  if (session.completing && attempt === 0) return;
  session.completing = true;

  try {
    const { data, error } = await supabase.rpc("complete_stream", { p_session_id: session.sessionId });
    if (error) throw error;
    handleRewardComplete(session, Array.isArray(data) ? data[0] : data);
  } catch (err) {
    const msg = err?.message || "";
    const stillCurrent = state.rewardSession?.sessionId === session.sessionId;

    // Local ticks can only lag the server clock, but retry gently in case of drift.
    if (msg.includes("Too early") && stillCurrent && attempt < 2) {
      setTimeout(() => completeStream(session, attempt + 1), 2000);
      return;
    }
    session.completing = false;
    handleCompleteError(msg, session);
  }
}

function handleRewardComplete(session, result) {
  const id = session.trackId;
  const points = Number(result?.points_earned) || session.rewardPoints || state.rewardPoints;

  state.rewardedSongs.add(id);
  state.lastEarned = points;
  if (state.rewardSession?.sessionId === session.sessionId) state.rewardSession = null;

  setAllSurfaces("earned", id);
  spawnEarnFloat(id, points);
  if (result?.balance != null) setBalance(result.balance);
  showToast(`+${formatNaira(points * 10)} added to your balance!`, "success");
  refreshTodayStatus();
}

function handleCompleteError(msg, session) {
  const id = session.trackId;
  console.warn("[stream] complete_stream:", msg);
  if (state.rewardSession?.sessionId === session.sessionId) state.rewardSession = null;

  if (msg.includes("Already rewarded")) {
    state.rewardedSongs.add(id);
    setAllSurfaces("already_earned_today", id);
    return;
  }
  if (msg.includes("Daily stream limit")) {
    state.isCapped = true;
    setAllSurfaces("capped", id);
    applyInitialCardStates();
    showToast("Daily limit reached. Come back tomorrow!", "warning");
    return;
  }
  // Session not found (cancelled by a newer stream), or Too early on an abandoned session.
  setAllSurfaces(baselineStatus(id), id);
}

async function refreshTodayStatus() {
  const s = await loadTodayStatus(); // also redraws the "today" strip
  if (!s) return;
  state.isCapped = Number(s.today_points) >= Number(s.daily_cap_points);
  if (state.isCapped) applyInitialCardStates();
}

// ─── STREAM REWARDS: SURFACES ─────────────────────────────────────

function pillLabel(status) {
  return {
    idle: "",
    active: "Earning",
    paused: "Paused",
    earned: `+${formatNaira(state.lastEarned * 10)}!`,
    capped: "Cap reached",
    already_earned_today: "Earned today",
  }[status] ?? "";
}

function trackerLabel(status) {
  return {
    idle: "",
    active: "Earning reward",
    paused: "Timer paused",
    earned: `+${formatNaira(state.lastEarned * 10)} added`,
    capped: "Daily limit reached",
    already_earned_today: "Already earned today",
  }[status] ?? "";
}

// Card always updates; the mini pill and tracker only reflect the track that is playing now.
function setAllSurfaces(status, trackId) {
  setCardState(trackId, status);
  if (state.currentTrack?.id !== trackId) return;
  state.rewardState = status;
  setPillState(status);
  setTrackerState(status);
}

function setCardState(trackId, status) {
  document.querySelectorAll(`.music-song-card[data-track-id="${trackId}"]`).forEach((card) => {
    card.dataset.rewardState = status;
    const strip = card.querySelector(".music-reward-strip");
    if (!strip) return;
    strip.dataset.rewardState = status;
    if (["earned", "already_earned_today", "capped"].includes(status)) strip.style.setProperty("--progress", "100%");
    if (status === "idle") strip.style.setProperty("--progress", "0%");
  });
}

function setPillState(status) {
  const pill = document.getElementById("rewardPill");
  if (!pill) return;
  pill.dataset.rewardState = status;
  const mini = document.getElementById("musicMiniPlayer");
  if (mini) mini.dataset.rewardState = status;
  const label = pill.querySelector(".music-reward-pill__label");
  if (label) label.textContent = pillLabel(status);
}

function setTrackerState(status) {
  const tracker = document.getElementById("rewardTracker");
  if (!tracker) return;
  tracker.dataset.rewardState = status;
  const label = tracker.querySelector(".music-reward-tracker__label");
  if (label) label.textContent = trackerLabel(status);
  const time = document.getElementById("rewardTrackerTime");
  if (time && status !== "active" && status !== "paused") time.textContent = "";
}

function spawnEarnFloat(trackId, points) {
  const wrap = document.querySelector(`.music-song-card[data-track-id="${trackId}"] .music-song-card__thumb-wrap`);
  if (!wrap) return;
  const el = document.createElement("div");
  el.className = "music-earn-float";
  el.textContent = `+${formatNaira(points * 10)}`;
  wrap.appendChild(el);
  el.addEventListener("animationend", () => el.remove(), { once: true });
}

// ─── UTILS ────────────────────────────────────────────────────────

function formatNaira(amount) {
  return window.ArcadiaWallet.formatNaira(amount);
}

function fmtTime(sec) {
  if (!sec || isNaN(sec)) return "0:00";
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
