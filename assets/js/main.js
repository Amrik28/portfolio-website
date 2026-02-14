const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

/* Mobile menu */
const navToggle = $(".nav-toggle");
const navMenu = $("#navMenu");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  $$(".nav-link", navMenu).forEach(link => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* Active nav link */
const sections = ["about","skills","projects","contact"]
  .map(id => document.getElementById(id))
  .filter(Boolean);

const navLinks = $$(".nav-link");

const setActiveLink = () => {
  const y = window.scrollY + 120;
  let currentId = "top";

  for (const sec of sections) {
    if (sec.offsetTop <= y) currentId = sec.id;
  }

  navLinks.forEach(a => {
    const href = a.getAttribute("href") || "";
    a.classList.toggle("active", href === `#${currentId}`);
  });
};
window.addEventListener("scroll", setActiveLink, { passive: true });
setActiveLink();

/* Dark/Light mode toggle (localStorage) */
const modeToggle = $(".mode-toggle");
const rootEl = document.documentElement;

const applyTheme = (theme) => {
  if (theme === "light") rootEl.setAttribute("data-theme", "light");
  else rootEl.removeAttribute("data-theme");
  localStorage.setItem("theme", theme);
};

const savedTheme = localStorage.getItem("theme");
if (savedTheme) applyTheme(savedTheme);

if (modeToggle) {
  modeToggle.addEventListener("click", () => {
    const isLight = rootEl.getAttribute("data-theme") === "light";
    applyTheme(isLight ? "dark" : "light");
  });
}

/* Reveal on scroll */
const revealEls = $$(".reveal");
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));

/* Projects: search + tag filter */
const projectGrid = $("#projectGrid");
const projectSearch = $("#projectSearch");
const tagFilter = $("#tagFilter");

const filterProjects = () => {
  const q = (projectSearch?.value || "").trim().toLowerCase();
  const tag = (tagFilter?.value || "all").toLowerCase();

  $$(".project-card", projectGrid).forEach(card => {
    const title = $("h3", card)?.textContent?.toLowerCase() || "";
    const text = $(".project-body p", card)?.textContent?.toLowerCase() || "";
    const tags = (card.getAttribute("data-tags") || "").toLowerCase();

    const matchesText = !q || title.includes(q) || text.includes(q) || tags.includes(q);
    const matchesTag = tag === "all" || tags.includes(tag);

    card.style.display = (matchesText && matchesTag) ? "" : "none";
  });
};

if (projectSearch) projectSearch.addEventListener("input", filterProjects);
if (tagFilter) tagFilter.addEventListener("change", filterProjects);

/* Contact form validation */
const form = $("#contactForm");
const statusEl = $("#formStatus");

const showError = (id, msg) => {
  const el = document.getElementById(id);
  if (el) el.textContent = msg || "";
};

const isEmailValid = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = $("#name")?.value.trim() || "";
    const email = $("#email")?.value.trim() || "";
    const message = $("#message")?.value.trim() || "";

    let ok = true;

    if (name.length < 2) { showError("nameError", "Name must be at least 2 characters."); ok = false; }
    else showError("nameError", "");

    if (!isEmailValid(email)) { showError("emailError", "Enter a valid email address."); ok = false; }
    else showError("emailError", "");

    if (message.length < 10) { showError("messageError", "Message must be at least 10 characters."); ok = false; }
    else showError("messageError", "");

    if (!ok) {
      if (statusEl) statusEl.textContent = "Please fix the errors above.";
      return;
    }

    if (statusEl) statusEl.textContent = "Message validated successfully. (Demo)";
    form.reset();
  });
}

/* Footer year */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
