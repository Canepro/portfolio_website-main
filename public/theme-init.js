(function () {
  try {
    // Class-based theming:
    // - Tailwind/shadcn: `html.dark`
    // - Legacy CSS variables: `html.light-theme`
    var theme = null;
    try {
      theme = localStorage.getItem('theme'); // 'dark' | 'light' | null
    } catch (e) {
      theme = null;
    }
    // Dark-first by default; only switch to light when the reader explicitly chose light.
    var isDark = theme !== 'light';
    var root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.classList.remove('light-theme');
    } else {
      root.classList.remove('dark');
      root.classList.add('light-theme');
    }
  } catch (e) {}
})();
