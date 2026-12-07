/* Add the official store addresses here. Both download buttons on the page turn into links. */
const STORE_LINKS = {
  googlePlay: "",
  appStore: ""
};

document.querySelectorAll("[data-store]").forEach(el => {
  const url = STORE_LINKS[el.dataset.store];
  if (!url) return;
  const a = document.createElement("a");
  a.className = el.className;
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  a.innerHTML = el.innerHTML;
  const s = a.querySelector("small");
  if (s && s.dataset.ready) s.textContent = s.dataset.ready;
  el.replaceWith(a);
});

const header = document.querySelector(".site-header");
const menu = document.querySelector(".menu-btn");
const onScroll = () => header.classList.toggle("solid", scrollY > 24);
addEventListener("scroll", onScroll, { passive: true });
onScroll();
const setMenu = open => { header.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); };
menu.addEventListener("click", () => setMenu(!header.classList.contains("open")));
document.querySelectorAll("#nav a").forEach(a => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

/* ---------- Hero: looping ocean video + rotating tagline / phone screens ---------- */
const hero = document.querySelector(".hero");
const phrases = hero.querySelectorAll(".phrase");
const screens = hero.querySelectorAll(".swap img");
const video = hero.querySelector(".bg-video");

const SLIDE_MS = 7000;
const COUNT = phrases.length || 3;
const smallScreen = matchMedia("(max-width: 760px)");

let index = 0, timer, heroVisible = true, loadedSrc = "";

/* Text phrases and phone screens rotate automatically, always together. */
function show(n) {
  index = (n + COUNT) % COUNT;
  [phrases, screens].forEach(list => list.forEach((el, i) => el.classList.toggle("is-active", i === index)));
  schedule();
}

function schedule() {
  clearTimeout(timer);
  if (!document.hidden) timer = setTimeout(() => show(index + 1), SLIDE_MS);
}

/* Video: only ONE file is ever requested: mobile file on small screens, desktop file otherwise. */
function loadVideo() {
  if (!video) return;
  const src = smallScreen.matches ? video.dataset.srcMobile : video.dataset.srcDesktop;
  if (!src || src === loadedSrc) return;
  loadedSrc = src;
  video.classList.remove("is-ready");
  video.muted = true;                        /* must be set in JS too, or some browsers refuse autoplay */
  video.defaultMuted = true;
  video.playsInline = true;
  video.loop = true;
  video.src = src;                           /* the autoplay attribute starts it as soon as it can */
}

/* If a browser still blocks autoplay (battery saver, strict settings), start on the first touch, click, key or scroll. */
const RETRY_EVENTS = ["pointerdown", "touchstart", "keydown", "scroll"];
function retryOnInteraction() {
  RETRY_EVENTS.forEach(ev => removeEventListener(ev, retryOnInteraction));
  playVideo();
}
function armRetry() {
  RETRY_EVENTS.forEach(ev => addEventListener(ev, retryOnInteraction, { passive: true }));
}

function playVideo() {
  if (!video) return;
  if (!heroVisible || document.hidden) { video.pause(); return; }   /* saves battery and data while out of view */
  loadVideo();
  const p = video.play();
  if (p && p.catch) p.catch(err => { console.warn("MvuviApp hero video play blocked:", err && err.name); armRetry(); });       /* blocked: the still photo stays until the first interaction */
}

if (video) {
  video.addEventListener("playing", () => video.classList.add("is-ready"));
  video.addEventListener("error", () => {
    video.classList.remove("is-ready");
    console.warn("MvuviApp hero video failed to load:", video.currentSrc || loadedSrc, "error code", video.error && video.error.code);
  });   /* on any problem the still photo simply stays */
  video.addEventListener("loadeddata", playVideo);
  smallScreen.addEventListener("change", playVideo);                           /* rotated phone / resized window: swap to the right file */
  document.addEventListener("visibilitychange", () => { schedule(); playVideo(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; playVideo(); }, { threshold: 0.05 }).observe(hero);
  }
  playVideo();
} else {
  document.addEventListener("visibilitychange", schedule);
}
schedule();

/* ---------- Scroll reveals ---------- */
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.08 });
  reveals.forEach(el => io.observe(el));
} else reveals.forEach(el => el.classList.add("in"));

/* ---------- Highlight the current section in the menu ---------- */
if ("IntersectionObserver" in window) {
  const links = document.querySelectorAll("#nav ul a");
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const id = e.target.id === "safety" ? "safety" : e.target.closest("#how-it-works") ? "how-it-works" : e.target.id;
    links.forEach(a => a.setAttribute("aria-current", a.hash === "#" + id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("#top, #about, .how-head, .tutorial, #download").forEach(s => {
    if (s.classList.contains("how-head")) s = s.parentElement;
    if (s.id !== "how-it-works") spy.observe(s);
  });
}

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();