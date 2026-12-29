// Applies the saved/system theme before paint to avoid a flash of the
// wrong theme. Runs as an inline script since it must execute pre-hydration.
const themeInitScript = `
(function () {
  document.documentElement.classList.add("js");
  try {
    var stored = localStorage.getItem("theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (stored ? stored === "dark" : prefersDark) {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {}
})();
`;

export function ThemeInit() {
  return <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />;
}
