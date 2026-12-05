/* MISSION slide 15 · background = the client's Point Studio dot effect, with colours baked from EVERY frame of the
   original smooth LiDAR flyover video (361 frames, 24 fps, 15.04 s loop) — so it moves exactly like the video and,
   being plain data in a <script>, also works when index.html is opened by double-click (file://).
   Mounted once; restarts from frame 0 on every slide entry, paused on leave. Cursor/click reaction from the scene. */
(function () {
  const ID = "mission-ai", SCENE = "12fe2499-ec77-429f-83f2-b52d50ac261f";
  let vd = null, mounting = null, want = false, reduced = false;
  function mount() {
    if (!mounting && window.VideoDots) mounting = Promise.resolve(VideoDots.mount("#s15-dots", SCENE)).then(() => { vd = VideoDots.get("#s15-dots"); if (want) go(); }).catch((e) => console.error("[MISSION] dots", e));
    return mounting;
  }
  function go() { try { vd.jump(0); if (!reduced) vd.play(); } catch (e) {} }
  mount();
  window.addEventListener("slide:enter", (e) => { if (e.detail.id !== ID) return; want = true; reduced = !!e.detail.reduced; if (vd) go(); });
  window.addEventListener("slide:leave", (e) => { if (e.detail.id === ID) { want = false; if (vd) try { vd.pause(); } catch (x) {} } });
  window.s15dots = { get: () => vd };
})();
