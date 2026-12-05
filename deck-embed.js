/* MISSION deck — bridge inside every slide (added only in the assembled presentation).
   Hides the slide's own global navigation (Back / Next / Fullscreen / counter), routes ← → Space to the shell
   (one press = one action), keeps the slide's own steps: "next" first clicks the slide's own Next (its steps), the slide
   itself signals the end with deck:next. Does nothing when the slide is opened on its own. */
(function () {
  'use strict';
  if (window.parent === window) return;
  var post = function (m) { try { window.parent.postMessage(m, '*'); } catch (e) {} };
  var NEXT = ['#next', '#btn-next', '#btnNext'];
  var HIDE = ['.controls', '.replay', '#replay', '#restart', '#prev', '#next', '#fs', '#btn-next', '#btn-back', '#btn-full', '#btn-fs',
              '#btnNext', '#btnBack', '#btnFs', '#btnFull', '.deck-ctrl', '.ctrl', '#back', 'nav#nav'];
  var st = document.createElement('style');
  st.textContent = HIDE.join(',') + '{display:none!important}';
  (document.head || document.documentElement).appendChild(st);
  function hideStrips() {   // leftover strips of the own navigation (counter "1 / 1", wrappers)
    HIDE.forEach(function (s) { document.querySelectorAll(s).forEach(function (el) {
      var p = el.parentElement;
      if (p && p !== document.body && !p.querySelector('img,canvas,video,h1,h2,h3,p,.tile') && (p.textContent || '').replace(/\s+/g, '').length < 40) p.style.setProperty('display', 'none', 'important');
    }); });
  }
  document.addEventListener('DOMContentLoaded', hideStrips); setTimeout(hideStrips, 300); setTimeout(hideStrips, 1500);

  function next() {
    for (var k = 0; k < NEXT.length; k++) { var b = document.querySelector(NEXT[k]); if (b && !b.disabled) { b.click(); return; } }
    post({ type: 'deck:next' });
  }
  ['deck:next'].forEach(function (t) { var f = function () { post({ type: 'deck:next' }); }; window.addEventListener(t, f); document.addEventListener(t, f); });
  ['deck:prev', 'deck:back'].forEach(function (t) { var f = function () { post({ type: 'deck:prev' }); }; window.addEventListener(t, f); document.addEventListener(t, f); });
  window.addEventListener('message', function (e) { if (e.data && e.data.type === 'deck:cmd') { if (e.data.dir > 0) next(); else post({ type: 'deck:prev' }); } });

  window.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;   // native typing
    var k = e.key, fwd = k === 'ArrowRight' || k === 'PageDown' || k === ' ', back = k === 'ArrowLeft' || k === 'PageUp';
    if (k === ' ' && t && t.closest && t.closest('button,a,[role="button"],[role="tab"]')) return;       // Space activates the focused control
    if (k === 'f' || k === 'F') { e.preventDefault(); e.stopImmediatePropagation(); post({ type: 'deck:fs' }); return; }
    if (!fwd && !back) return;
    e.preventDefault(); e.stopImmediatePropagation();   // the slide's own key handlers do not run → no double step, no scroll
    if (e.repeat) return;
    if (fwd) next(); else post({ type: 'deck:prev' });
  }, true);
  window.focus();
})();
