(function () {
  try {
    var saved = localStorage.getItem('msc_portfolio_theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  } catch (e) {}
})();
