// Runs before first paint so the chosen theme does not flash.
(function () {
  var theme = null
  try { theme = localStorage.getItem('theme') } catch (e) {}
  var dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.classList.toggle('dark', dark)
})()
