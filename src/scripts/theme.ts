export function initTheme(): void {
  if (typeof window === "undefined") return;

  const savedTheme = localStorage.getItem("theme");
  const systemPrefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches;

  const isDark = savedTheme ? savedTheme === "dark" : systemPrefersDark;

  if (isDark) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }

  const toggleBtn = document.getElementById("theme-toggle-btn");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const willBeDark = !document.documentElement.classList.contains("dark");
      if (willBeDark) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("theme", "light");
      }
      window.dispatchEvent(
        new CustomEvent("theme-changed", { detail: { isDark: willBeDark } })
      );
    });
  }
}

if (typeof window !== "undefined") {
  document.addEventListener("DOMContentLoaded", initTheme);
}
