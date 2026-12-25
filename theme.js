// Sets the light or dark look before the page is drawn, and adds the button that switches it.
const saved = (() => { try { return localStorage.getItem("theme"); } catch { return null; } })();
document.documentElement.dataset.theme = saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
addEventListener("DOMContentLoaded", () => {
  const button = document.createElement("button");
  const label = () => { const dark = document.documentElement.dataset.theme === "dark", ar = document.documentElement.lang === "ar"; button.textContent = ar ? (dark ? "الوضع الفاتح" : "الوضع الداكن") : dark ? "Light mode" : "Dark mode"; };
  button.className = "switch"; button.type = "button"; label();
  button.onclick = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* The choice just isn't remembered. */ }
    label();
  };
  addEventListener("languagechange-site", label);
  document.querySelector("header nav")?.append(button);
});
