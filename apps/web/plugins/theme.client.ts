const STORAGE_KEY = "blog-theme";

export default defineNuxtPlugin(() => {
  const saved = localStorage.getItem(STORAGE_KEY);
  let dark = false;
  if (saved === "dark") {
    dark = true;
  } else if (saved === "light") {
    dark = false;
  } else {
    dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  document.documentElement.classList.toggle("dark", dark);
});
