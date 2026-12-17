

import "./variables.css";
import "./assets/style/arcadia-tokens.css";
import "./assets/style/music.css";
import "./style.css";

import { ensureSession } from "./assets/js/auth.js";

const app = document.querySelector("#app");

app.innerHTML = `
  <header class="fixed inset-x-0 top-0 z-50 glass-card border-b border-white/10 shadow-2xl">
    <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
      <a href="/" class="flex items-center gap-3.5 group" aria-label="Arcadia home">
        <div class="logo-mark relative w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
          <div class="w-full h-full bg-arcadia-deepRed rounded-full flex items-center justify-center">
            <svg viewBox="0 0 100 100" class="w-6 h-6 fill-arcadia-gold"><path d="M50 5 L95 50 L50 95 L5 50 Z"/></svg>
          </div>
        </div>
        <span class="text-3xl font-tech font-extrabold tracking-tighter text-white drop-shadow-md">ARCADIA</span>
      </a>

      <nav class="hidden md:flex items-center gap-10 font-semibold text-sm text-gray-100">
        <a href="#about" class="hover:text-arcadia-gold transition-colors">About</a>
        <a href="#features" class="hover:text-arcadia-gold transition-colors">Earning Channels</a>
        <a href="#packages" class="hover:text-arcadia-gold transition-colors">Tiers</a>
        <a href="#faq" class="hover:text-arcadia-gold transition-colors">FAQ &amp; Ideas</a>
      </nav>

      <div class="hidden md:flex items-center gap-4">
        <a href="/src/login/index.html" class="text-sm font-semibold text-gray-200 hover:text-white transition-colors">Login</a>
        <a href="/src/signup/index.html" class="w-full sm:w-auto px-10 py-5 rounded-full font-extrabold text-xl bg-gradient-to-r from-arcadia-gold to-amber-500 text-black hover:opacity-90 shadow-xl shadow-amber-500/40 transition-all text-center">
          Get Access <i class="fa-solid fa-unlock"></i>
        </a>
      </div>

      <button id="mobileMenuBtn" class="md:hidden text-2xl text-white focus:outline-none p-2" aria-expanded="false" aria-controls="mobileMenu" aria-label="Open menu">
        <i class="fa-solid fa-bars-staggered"></i>
      </button>
    </div>

    <div id="mobileMenu" class="hidden md:hidden glass-card border-t border-white/10 px-6 py-8 space-y-6 shadow-2xl">
      <a href="#about" class="block font-semibold text-lg text-white hover:text-arcadia-gold">About</a>
      <a href="#features" class="block font-semibold text-lg text-white hover:text-arcadia-gold">Earning Channels</a>
      <a href="#packages" class="block font-semibold text-lg text-white hover:text-arcadia-gold">Tiers</a>
      <a href="#faq" class="block font-semibold text-lg text-white hover:text-arcadia-gold">FAQ &amp; Ideas</a>
      <div class="pt-6 border-t border-white/10 flex flex-col gap-4">
        <a href="/src/login/index.html" class="text-center py-3.5 rounded-full font-semibold border border-white/20 text-white">Login</a>
        <a href="/src/signup/index.html" class="text-center py-4 rounded-full text-lg font-extrabold bg-gradient-to-r from-arcadia-gold to-amber-500 text-black shadow-lg">Get Started Now</a>
      </div>
    </div>
  </header>

  <main>
    <section class="relative pt-48 pb-24 md:pt-56 md:pb-40 overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
        <div class="lg:col-span-7 space-y-10 text-center lg:text-left relative z-10">
          <div class="inline-flex items-center gap-3 px-5 py-2 rounded-full glass-card border-arcadia-gold text-arcadia-gold text-sm font-bold tracking-tight shadow-lg">
            <i class="fa-solid fa-certificate text-arcadia-gold animate-spin-slow"></i>
            Certified in over 78 Countries Worldwide
          </div>

          <h1 class="font-tech text-5xl md:text-7xl font-extrabold leading-[0.95] tracking-tighter text-white">
            Ignite Your <span class="text-neon-gold text-arcadia-gold">High-Yield</span> Streak with <span class="text-arcadia-gold">ARCADIA</span>
          </h1>

          <p class="text-gray-200 text-lg md:text-xl max-w-2xl mx-auto lg:mx-0 font-light leading-relaxed">
            Welcome to the nexus of high-velocity profit. A premier multinational bureau—a global trading ecosystem focused entirely on engineered experiences built on innovation, security, and trust.
          </p>

          <div class="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-5 pt-6">
            <a href="/src/signup/index.html" class="w-full sm:w-auto px-10 py-5 rounded-full font-extrabold text-xl bg-gradient-to-r from-arcadia-gold to-amber-500 text-black hover:opacity-90 shadow-xl shadow-amber-500/40 transition-all text-center">
              Register Your Account Now <i class="fa-solid fa-arrow-right ml-2"></i>
            </a>
            <a href="#packages" class="w-full sm:w-auto px-10 py-5 rounded-full font-bold text-lg glass-card border border-white/20 hover:bg-white/10 transition-all text-center">Explore Wealth Tiers</a>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-4 gap-6 pt-10 border-t border-white/15 max-w-2xl mx-auto lg:mx-0 text-center lg:text-left">
            <div class="glass-card p-6 rounded-2xl"><p class="text-2xl font-tech font-extrabold text-arcadia-gold">78+</p><p class="text-xs text-gray-300 uppercase">Countries</p></div>
            <div class="glass-card p-6 rounded-2xl"><p class="text-2xl font-tech font-extrabold text-arcadia-gold">50M+</p><p class="text-xs text-gray-300 uppercase">Reserve</p></div>
            <div class="glass-card p-6 rounded-2xl"><p class="text-2xl font-tech font-extrabold text-arcadia-gold">24/7</p><p class="text-xs text-gray-300 uppercase">Payouts</p></div>
            <div class="glass-card p-6 rounded-2xl"><p class="text-2xl font-tech font-extrabold text-arcadia-gold">Compound</p><p class="text-xs text-gray-300 uppercase">High-Yield</p></div>
          </div>
        </div>

        <div class="lg:col-span-5 relative flex justify-center items-center">
          <div class="relative w-full max-w-sm">
            <div class="absolute -inset-2 rounded-3xl bg-gradient-to-r from-arcadia-gold to-amber-600 opacity-40 blur-2xl"></div>
            <div class="relative bg-arcadia-card rounded-3xl p-4 glass-card shadow-2xl">
              <img src="/arcadia01.jpg" alt="Arcadia promotional artwork" class="rounded-2xl border border-white/15 object-cover w-full aspect-[3/4]">
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="about" class="py-24 relative bg-black/30">
      <div class="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <div class="relative flex justify-center md:justify-end">
          <div class="relative w-full max-w-md overflow-hidden rounded-3xl glass-card">
            <img src="/arcadia_faq.jpg" alt="About Arcadia" class="rounded-3xl shadow-2xl w-full object-cover">
          </div>
        </div>

        <div class="space-y-8">
          <span class="font-tech text-arcadia-gold font-bold text-sm tracking-widest uppercase">The Next Evolution</span>
          <h2 class="text-4xl md:text-5xl font-black font-tech leading-tight text-white">The Brand <span class="text-arcadia-gold">"ARCADIA"</span> is The Future</h2>
          <p class="text-gray-200 leading-relaxed font-light text-lg">
            <strong class="text-white">ARCADIA</strong> is a global trading ecosystem engineered to maximize your experience through a coalition of allied high-velocity enterprises. We operate as a high-security hub redirecting sponsored ads, OTT streaming traffic, and international AI engagement channels directly to users.
          </p>
          <div class="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div class="flex items-center gap-3"><i class="fa-solid fa-lock text-arcadia-gold text-xl"></i> Bank-Grade Security</div>
            <div class="flex items-center gap-3"><i class="fa-solid fa-server text-arcadia-gold text-xl"></i> Ad Centralized Hub</div>
          </div>
        </div>
      </div>
    </section>

    <section id="features" class="py-28 relative">
      <div class="max-w-7xl mx-auto px-6">
        <div class="text-center max-w-3xl mx-auto mb-20 space-y-6">
          <span class="font-tech text-arcadia-gold font-bold text-sm tracking-widest uppercase">Engineered Channels</span>
          <h2 class="text-4xl md:text-6xl font-black font-tech leading-tight text-white">Ignite Your <span class="text-arcadia-gold">Earning Pulse</span></h2>
          <p class="text-gray-200 text-lg">ARCADIA streamlines massive high-yield channels into one ultra-sleek, automated dashboard.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          <article class="glass-card p-10 rounded-3xl flex flex-col justify-between shadow-xl">
            <div><div class="w-16 h-16 rounded-2xl feature-icon flex items-center justify-center text-black text-3xl mb-8 shadow-xl"><i class="fa-solid fa-receipt"></i></div><h3 class="font-tech text-2xl font-extrabold text-white mb-4">Instant Loans</h3><p class="text-gray-200 text-sm leading-relaxed font-light">Access liquid capital—₦200,000 <strong class="text-white">to ₦50 MILLION—seamlessly </strong> with direct integration into your account.</p></div>
          </article>
          <article class="glass-card p-10 rounded-3xl flex flex-col justify-between shadow-xl">
            <div><div class="w-16 h-16 rounded-2xl feature-icon flex items-center justify-center text-black text-3xl mb-8 shadow-xl"><i class="fa-solid fa-tower-broadcast"></i></div><h3 class="font-tech text-2xl font-extrabold text-white mb-4">OTT Streaming Pulse</h3><p class="text-gray-200 text-sm leading-relaxed font-light">Get paid streaming film clips, skits, and music through direct alliances with top global OTT streaming brands.</p></div>
          </article>
          <article class="glass-card p-10 rounded-3xl flex flex-col justify-between shadow-xl sm:col-span-2 lg:col-span-1">
            <div><div class="w-16 h-16 rounded-2xl feature-icon flex items-center justify-center text-black text-3xl mb-8 shadow-xl"><i class="fa-solid fa-chart-line"></i></div><h3 class="font-tech text-2xl font-extrabold text-white mb-4">Daily Menial Comp</h3><p class="text-gray-200 text-sm leading-relaxed font-light">Instant daily compound growth from simple tasks like chatting with foreigners, weekly tournaments, and ad clicks.</p></div>
          </article>
        </div>
      </div>
    </section>

    <section id="packages" class="py-28 bg-black/40 relative">
      <div class="max-w-7xl mx-auto px-6">
        <div class="text-center max-w-3xl mx-auto mb-20 space-y-6">
          <span class="font-tech text-arcadia-gold font-bold text-sm tracking-widest uppercase">Ecosystem Access</span>
          <h2 class="text-4xl md:text-6xl font-black font-tech leading-tight text-white">Wealth <span class="text-arcadia-gold">Tiers</span></h2>
          <p class="text-gray-200 text-lg">Select your activation tier and immediately ignite your engineered compound growth stream.</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-10 items-stretch">
          <article class="glass-card rounded-3xl p-8 flex flex-col justify-between border-t-4 border-amber-500 shadow-2xl">
            <div>
              <h3 class="font-tech text-3xl font-extrabold text-white mb-2">Mogul Cipher</h3>
              <div class="flex items-baseline gap-2 mb-8 p-4 rounded-2xl bg-black/40 border border-amber-500/30"><span class="text-4xl font-extrabold font-tech text-amber-400">₦15,000</span><span class="text-sm text-gray-300 line-through">₦30,000</span></div>
              <ul class="space-y-3 text-gray-100 text-sm font-light mb-8">
                <li><i class="fa-solid fa-check text-amber-400 mr-2"></i> Instant Bonus: <strong> ₦20,000</strong></li>
                <li><i class="fa-solid fa-check text-amber-400 mr-2"></i> Stream Pulse: <strong>₦700/stream</strong></li>
                <li><i class="fa-solid fa-check text-amber-400 mr-2"></i> Monthly Allowance: <strong> ₦300,000</strong></li>
              </ul>
            </div>
            <a href="/src/signup/index.html" class="block w-full py-4 rounded-2xl font-extrabold text-lg bg-amber-500 hover:bg-amber-400 text-black text-center shadow-lg">Activate Mogul</a>
          </article>

          <article class="glass-card rounded-3xl p-8 flex flex-col justify-between border-t-4 border-arcadia-gold scale-105 z-10 shadow-2xl border-2 border-arcadia-gold/40 relative">
            <div class="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-arcadia-gold to-amber-500 text-black font-black text-xs uppercase rounded-full shadow-lg">Most Popular</div>
            <div>
              <img src="/supernova30k.jpg" alt="Supernova tier promotional artwork" class="rounded-2xl w-full mb-8 shadow-lg object-cover">
              <h3 class="font-tech text-3xl font-extrabold text-white mb-2">Supernova Cipher</h3>
              <div class="flex items-baseline gap-2 mb-8 p-4 rounded-2xl bg-black/40 border border-arcadia-gold/30"><span class="text-4xl font-extrabold font-tech text-arcadia-gold">₦30,000</span><span class="text-sm text-gray-300 line-through">₦100,000</span></div>
              <ul class="space-y-3 text-gray-100 text-sm font-light mb-8">
                <li><i class="fa-solid fa-check text-arcadia-gold mr-2"></i> Instant Bonus: <strong>₦150,000</strong></li>
                <li><i class="fa-solid fa-check text-arcadia-gold mr-2"></i> Stream Pulse: <strong>₦7,000/stream</strong></li>
                <li><i class="fa-solid fa-check text-arcadia-gold mr-2"></i> Monthly Allowance: <strong> ₦5,000,000</strong></li>
              </ul>
            </div>
            <a href="/src/signup/index.html" class="block w-full py-4 rounded-2xl font-extrabold text-lg bg-gradient-to-r from-arcadia-gold to-amber-500 text-black hover:opacity-90 text-center shadow-xl">Activate Supernova</a>
          </article>

          <article class="tier-spacer glass-card rounded-3xl p-8 hidden lg:flex flex-col justify-end" aria-hidden="true">
            <p class="text-sm text-gray-300">Lorem Ipsum</p>
          </article>
        </div>
      </div>
    </section>

    <section id="faq" class="py-24 relative bg-black/50">
      <div class="max-w-5xl mx-auto px-6 space-y-12">
        <div class="text-center">
          <span class="font-tech text-arcadia-gold font-bold text-sm tracking-widest uppercase mb-2 block">Support &amp; Strategic Insights</span>
          <h2 class="text-4xl font-black font-tech text-white">Frequently Asked Questions &amp; Strategy Ideas</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <article class="glass-card p-8 rounded-3xl shadow-xl"><h4 class="font-tech text-xl font-bold text-white mb-3"><i class="fa-solid fa-question-circle text-arcadia-gold mr-2"></i> What is the Activation Cipher for?</h4><p class="text-gray-200 text-sm leading-relaxed">Your one-time Activation Cipher purchases your unique authentication credentials to unlock automated dashboard monetization tools.</p></article>
          <article class="glass-card p-8 rounded-3xl shadow-xl"><h4 class="font-tech text-xl font-bold text-white mb-3"><i class="fa-solid fa-question-circle text-arcadia-gold mr-2"></i> How are earnings generated?</h4><p class="text-gray-200 text-sm leading-relaxed">ARCADIA serves as a redirection hub partnering with global OTT streaming brands and ad networks to distribute earnings directly to users.</p></article>
          <article class="glass-card p-8 rounded-3xl shadow-xl"><h4 class="font-tech text-xl font-bold text-white mb-3"><i class="fa-solid fa-globe text-arcadia-gold mr-2"></i> Can I participate from outside Nigeria?</h4><p class="text-gray-200 text-sm leading-relaxed">Yes! ARCADIA is certified across 78+ countries. While payouts in Nigeria route instantly via local bank rails, international users can withdraw via multi-currency digital gateways.</p></article>
          <article class="glass-card p-8 rounded-3xl shadow-xl"><h4 class="font-tech text-xl font-bold text-white mb-3"><i class="fa-solid fa-bolt text-arcadia-gold mr-2"></i> How do weekly tournaments work?</h4><p class="text-gray-200 text-sm leading-relaxed">Active members gain entry into global multiplayer brackets every weekend. Winners collect direct cash awards or choose from luxury asset pools.</p></article>
          <article class="glass-card p-8 rounded-3xl shadow-xl"><h4 class="font-tech text-xl font-bold text-white mb-3"><i class="fa-solid fa-shield-halved text-arcadia-gold mr-2"></i> Are withdrawals truly instant?</h4><p class="text-gray-200 text-sm leading-relaxed">Absolutely. Our automated banking API connects directly with local clearing houses to guarantee 24/7 instant crediting with zero lag.</p></article>
          <article class="glass-card p-8 rounded-3xl shadow-xl"><h4 class="font-tech text-xl font-bold text-white mb-3"><i class="fa-solid fa-comments text-arcadia-gold mr-2"></i> How does chatting with others work safely?</h4><p class="text-gray-200 text-sm leading-relaxed">The platform integrates AI-guided translation and moderation tools to connect users securely with international partners for conversational engagement tasks.</p></article>
        </div>
      </div>
    </section>
  </main>

  <footer class="py-12 bg-arcadia-deepRed border-t border-white/10 text-gray-300 text-sm">
    <div class="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
      <div class="flex items-center gap-3"><div class="w-8 h-8 rounded-full bg-amber-500 p-1 flex items-center justify-center shadow-md"><svg viewBox="0 0 100 100" class="w-full h-full fill-black"><path d="M50 5 L95 50 L50 95 L5 50 Z"/></svg></div><span class="font-tech font-bold text-white text-lg">ARCADIA</span></div>
      <p class="text-xs text-gray-400">© 2026 ARCADIA. All Rights Reserved.</p>
    </div>
  </footer>

  <div id="earnPopup" class="fixed bottom-6 left-6 z-[60] transform transition-all duration-700 ease-out max-w-sm w-[calc(100%-3rem)] translate-y-40 opacity-0">
    <div class="glass-card p-4 rounded-2xl border border-arcadia-gold/40 shadow-2xl flex items-center gap-4 bg-arcadia-deepRed/95">
      <div class="w-12 h-12 rounded-full bg-gradient-to-br from-arcadia-gold to-amber-600 flex items-center justify-center font-bold text-black shrink-0 text-xs shadow-lg"><i id="popupIcon" class="fa-solid fa-circle-info text-xl"></i></div>
      <div class="flex-1 min-w-0"><p class="text-xs font-bold text-white truncate" id="popupTitle"><span class="text-arcadia-gold">Sample Member</span> selected an account tier</p><p class="text-[11px] text-arcadia-gold font-semibold" id="popupDesc">Neutral demonstration update</p></div>
      <button id="dismissPopup" class="text-gray-400 hover:text-white text-xs p-1" aria-label="Dismiss notification"><i class="fa-solid fa-xmark"></i></button>
    </div>
  </div>
`;

const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileMenu = document.getElementById("mobileMenu");

mobileMenuBtn?.addEventListener("click", () => {
  const isOpen = !mobileMenu.classList.contains("hidden");
  mobileMenu.classList.toggle("hidden");
  mobileMenuBtn.setAttribute("aria-expanded", String(!isOpen));
  mobileMenuBtn.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
});

mobileMenu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.classList.add("hidden");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
    mobileMenuBtn.setAttribute("aria-label", "Open menu");
  });
});

const popup = document.getElementById("earnPopup");
const popupTitle = document.getElementById("popupTitle");
const popupDesc = document.getElementById("popupDesc");
const popupIcon = document.getElementById("popupIcon");
const dismissPopup = document.getElementById("dismissPopup");
let popupTimer;
let lastUpdateIndex = -1;

const demoMembers = [
  "Chioma Chukwuma",
  "Chinedu Okafor",
  "Adebayo Adeleke",
  "Fatima Bello",
  "Blessing Udo",
  "Ifeanyi Eze",
  "Zainab Musa",
  "Tunde Bakare",
  "Nkechi Okonkwo",
  "Suleiman Yusuf",
  "Damilola Ogunleye",
  "Victor Adeyemi",
  "Ama Serwaa",
  "Kofi Mensah",
  "Naa Dedei",
  "Kwame Asante",
  "Akosua Boateng",
  "Yaw Ofori",
  "Efua Mensah",
  "Abena Owusu",
];

const demoUpdates = [
  {
    text: "selected the Mogul Cipher tier",
    description: "Demo account status updated",
    icon: "fa-solid fa-user-check",
  },
  {
    text: "received a ₦20,000 demonstration credit",
    description: "Amount credit: ₦20,000",
    icon: "fa-solid fa-coins",
  },
  {
    text: "received a ₦75,500 demonstration credit",
    description: "Amount credit: ₦75,500",
    icon: "fa-solid fa-coins",
  },
  {
    text: "upgraded to the Supernova Cipher",
    description: "Demo tier upgrade completed",
    icon: "fa-solid fa-crown",
  },
  {
    text: "recorded a ₦320,000 demo payout",
    description: "Account payout: ₦320,000",
    icon: "fa-solid fa-money-check-dollar",
  },
  {
    text: "recorded a ₦850,000 demo payout",
    description: "Account payout: ₦850,000",
    icon: "fa-solid fa-money-check-dollar",
  },
  {
    text: "completed a ₦1,250,000 demo activity",
    description: "Account activity total: ₦1,250,000",
    icon: "fa-solid fa-chart-line",
  },
  {
    text: "completed a ₦2,000,000 demo activity",
    description: "Account activity total: ₦2,000,000",
    icon: "fa-solid fa-chart-line",
  },
  {
    text: "joined the weekly demo challenge",
    description: "Challenge registration confirmed",
    icon: "fa-solid fa-trophy",
  },
];

function getRandomIndex(length, previousIndex) {
  if (length < 2) return 0;

  let index;
  do {
    index = Math.floor(Math.random() * length);
  } while (index === previousIndex);

  return index;
}

function hidePopup() {
  popup?.classList.add("translate-y-40", "opacity-0");
}

function showPopup() {
  const member = demoMembers[getRandomIndex(demoMembers.length, -1)];
  const updateIndex = getRandomIndex(demoUpdates.length, lastUpdateIndex);
  const update = demoUpdates[updateIndex];

  lastUpdateIndex = updateIndex;
  popupTitle.innerHTML = `<span class="text-arcadia-gold">${member}</span> ${update.text}`;
  popupDesc.textContent = update.description;
  popupIcon.className = `${update.icon} text-xl`;

  popup?.classList.remove("translate-y-40", "opacity-0");
  clearTimeout(popupTimer);
  popupTimer = setTimeout(hidePopup, 5000);
}

dismissPopup?.addEventListener("click", hidePopup);
setTimeout(showPopup, 2500);
setInterval(showPopup, 9000);

ensureSession()
  .then((s) => console.log("[auth] session ready, user:", s.user.id))
  .catch((e) => console.error("[auth] failed:", e.message));

console.log("[VITE]: Status 200");
