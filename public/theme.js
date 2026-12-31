// Runs before first paint: sets the theme, and hides the prerendered English while another language loads.
(function () {
  var root = document.documentElement
  var theme = null, lang = null
  try { theme = localStorage.getItem('theme'); lang = localStorage.getItem('lang') } catch (e) {}
  var dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  root.classList.toggle('dark', dark)
  root.dataset.theme = dark ? 'dark' : 'light'
  var known = ['en', 'ru', 'uz', 'uz_new', 'tg']
  var wanted = [new URLSearchParams(location.search).get('lang'), lang, navigator.language.slice(0, 2)]
  for (var i = 0; i < wanted.length; i++) if (known.indexOf(wanted[i]) >= 0) { if (wanted[i] !== 'en') root.dataset.l10n = ''; return }
})()
