/* =========================================================================
   MISSION — slide 19 · innovation cycle loop (task 03.12)
   After the entrance, quadrants 1 → 2 → 3 → 4 take turns: the active one grows (scale 1.035
   around the circle centre) and turns blue. Then it repeats.
   The arrow circle rotates on its own (CSS). Loaded BEFORE deck.js.
   ========================================================================= */
(function () {
  const START = 3200, HOLD = 1700;
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function stop() {
    timers.forEach(clearTimeout); timers = [];
    document.querySelectorAll(".s19-qi").forEach((q) => q.classList.remove("is-on"));
  }

  function step(k) {
    const qs = document.querySelectorAll(".s19-qi");
    qs.forEach((q, i) => q.classList.toggle("is-on", i === k));
    later(() => step((k + 1) % 4), HOLD);
  }

  window.addEventListener("slide:enter", (e) => {
    if (e.detail.id !== "different") return;
    stop();
    if (e.detail.reduced) return;
    later(() => step(0), START);
  });
  window.addEventListener("slide:leave", (e) => { if (e.detail.id === "different") stop(); });
})();
