/* ---------- SETTINGS: fill these in ---------- */
const CONFIG = {
  // Free key from https://web3forms.com (enter your email there, they mail you the key)
  web3formsKey: "",
  // Optional. Leave "" to hide.
  email: "",
  linkedin: "",
  instagram: ""
};
/* --------------------------------------------- */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

$("#year").textContent = new Date().getFullYear();

/* mobile menu */
const menuBtn = $(".menu-toggle"), links = $("#nav-links");
const setMenu = (open) => {
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  links.classList.toggle("open", open);
  document.body.style.overflow = open ? "hidden" : "";
};
menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
$$(".nav-link").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
window.addEventListener("resize", () => innerWidth > 760 && setMenu(false));

/* theme */
const themeBtn = $(".theme-toggle");
const syncTheme = () => themeBtn.setAttribute("aria-label", root.dataset.theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
syncTheme();
themeBtn.addEventListener("click", () => {
  const dark = root.dataset.theme !== "dark";
  root.dataset.theme = dark ? "dark" : "light";
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
  syncTheme();
});

/* reveal on scroll + active nav link */
$$(".section-title, .skill, .project, .goals li, .contact-form, .contact-copy, .about-body, .hero-copy, .hero-photo").forEach((el) => el.classList.add("reveal"));
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
  }), { threshold: 0.1 });
  $$(".reveal").forEach((el) => io.observe(el));

  const nav = $$(".nav-link");
  const so = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) nav.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  $$("main section[id]").forEach((s) => so.observe(s));
} else {
  $$(".reveal").forEach((el) => el.classList.add("is-visible"));
}

/* optional contact links */
const box = $("#contact-links");
const addLink = (label, href) => { const a = document.createElement("a"); a.textContent = label; a.href = href; if (!href.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener noreferrer"; } box.append(a); };
if (CONFIG.email) addLink("Email ↗", "mailto:" + CONFIG.email);
if (CONFIG.linkedin) addLink("LinkedIn ↗", CONFIG.linkedin);
if (CONFIG.instagram) addLink("Instagram ↗", CONFIG.instagram);

/* contact form */
const form = $("#contact-form"), note = $("#form-note");
const say = (msg, type) => { note.textContent = msg; note.className = "form-note " + (type || ""); };
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const { name, email, message, botcheck } = form.elements;
  if (botcheck.value) return;
  if (!name.value.trim() || !email.value.trim() || !message.value.trim()) return say("Please fill in all three fields.", "error");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { email.focus(); return say("That email doesn't look right.", "error"); }

  if (!CONFIG.web3formsKey) {
    return say("The form isn't switched on yet. Please message me on GitHub for now.", "error");
  }
  const btn = $("button[type=submit]", form);
  btn.disabled = true; say("Sending...");
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: CONFIG.web3formsKey, subject: "New message from your portfolio", name: name.value.trim(), email: email.value.trim(), message: message.value.trim() })
    });
    const data = await res.json();
    if (!data.success) throw new Error();
    form.reset(); say("Thanks! Your message is on its way.", "success");
  } catch (err) {
    say("Couldn't send that. Please try again or message me on GitHub.", "error");
  } finally { btn.disabled = false; }
});
