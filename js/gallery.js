// Portfolio page: category filters + full-screen lightbox

const items = [...document.querySelectorAll(".gallery__item")];
const filterButtons = [...document.querySelectorAll(".filters button")];

// ---------- Filters ----------
function applyFilter(category) {
  filterButtons.forEach((btn) =>
    btn.classList.toggle("is-active", btn.dataset.filter === category)
  );
  items.forEach((item) => {
    const show = category === "all" || item.dataset.category === category;
    item.classList.toggle("is-hidden", !show);
    // restart the fade-in so the grid animates on each change
    item.style.animation = "none";
    item.offsetHeight;
    item.style.animation = "";
  });
}

filterButtons.forEach((btn) =>
  btn.addEventListener("click", () => {
    applyFilter(btn.dataset.filter);
    history.replaceState(null, "", btn.dataset.filter === "all" ? location.pathname : "#" + btn.dataset.filter);
  })
);

// Open a category straight from a link like gallery.html#weddings
const fromHash = location.hash.slice(1);
if (filterButtons.some((b) => b.dataset.filter === fromHash)) applyFilter(fromHash);

// ---------- Lightbox ----------
const lightbox = document.querySelector(".lightbox");
const lightboxImg = lightbox.querySelector(".lightbox__img");
const caption = lightbox.querySelector(".lightbox__caption");
let current = 0;
let lastFocused = null;

const visibleItems = () => items.filter((i) => !i.classList.contains("is-hidden"));

function show(index) {
  const list = visibleItems();
  current = (index + list.length) % list.length;
  const item = list[current];
  const img = item.querySelector("img");
  lightboxImg.src = item.dataset.full || img.src;
  lightboxImg.alt = img.alt;
  caption.textContent = `${img.alt}  ·  ${current + 1} / ${list.length}`;
}

function open(item) {
  lastFocused = document.activeElement;
  show(visibleItems().indexOf(item));
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightbox.querySelector(".lightbox__close").focus();
}

function close() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (lastFocused) lastFocused.focus();
}

items.forEach((item) => item.addEventListener("click", () => open(item)));
lightbox.querySelector(".lightbox__close").addEventListener("click", close);
lightbox.querySelector(".lightbox__prev").addEventListener("click", () => show(current - 1));
lightbox.querySelector(".lightbox__next").addEventListener("click", () => show(current + 1));

// Click the dark background to close
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) close();
});

// Keyboard: Esc, ← →
document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("is-open")) return;
  if (e.key === "Escape") close();
  if (e.key === "ArrowLeft") show(current - 1);
  if (e.key === "ArrowRight") show(current + 1);
});

// Swipe on phones
let touchX = null;
lightbox.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
lightbox.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  touchX = null;
});
