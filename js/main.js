// Shared behavior for every page

// Nav: solid background after scrolling
const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Nav: mobile menu toggle
const toggle = document.querySelector(".nav__toggle");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", open);
  document.body.style.overflow = open ? "hidden" : "";
});
document.querySelectorAll(".nav__menu a").forEach((link) =>
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    document.body.style.overflow = "";
  })
);

// Fade elements in as they scroll into view
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }),
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Current year in footer
const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();
