/* Rezerva start-up: loads the saved language's pack (lang/<code>.js) before app.js runs, so the first screen is
   already in that language. English, Irish, Romanian, Polish and Ukrainian are built into app.js. */
(function () {
  var PACKS = ['cs', 'cy', 'da', 'de', 'et', 'es', 'fr', 'gd', 'hr', 'it', 'lv', 'lt', 'hu', 'nl', 'nb', 'pt', 'sq', 'sk', 'sl', 'fi', 'sv', 'tr', 'el', 'bg', 'ru', 'sr'];
  var lang = null;
  try { lang = localStorage.getItem('rz_lang'); } catch (e) {}
  if (!lang) {
    // First start after an update: read the language from the saved data instead.
    try {
      var raw = window.AndroidBridge ? window.AndroidBridge.load() : localStorage.getItem('plan180_state_v1');
      if (raw && raw.charAt(0) === '{') lang = (JSON.parse(raw) || {}).lang;
    } catch (e) {}
  }
  if (lang && PACKS.indexOf(lang) >= 0) document.write('<script src="lang/' + lang + '.js"><\/script>');
})();
