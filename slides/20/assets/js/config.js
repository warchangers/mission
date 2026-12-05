/* =========================================================================
   MISSION — slide 20 · Why Mission (standalone)
   Figma: file WxzAsoZQ8CmHBqvVZWXG76, frame 117:3213.
   Format as in the shared deck (guide §9.6.2):
     { a: "<data-a>", type: "...", at: ms, dur?, stagger?, easing? }
   Entrance: label & logo → thesis → table rows strictly one by one, each revealed like a ribbon from left to right (header first, then rows 1 → 6).
   Task 03.12: on hover a table row is highlighted with a background (CSS).
   ========================================================================= */
window.DECK_CONFIG = {
  transitionMs: 700,
  countDurMs: 1200,
  standalone: true,          // one slide: Next → event "deck:next", Back → "deck:prev"

  slides: [
    {
      id: "why-mission",
      figma: "117:3213",
      intro: [
        { a: "label", type: "fade",   at: 0,   stagger: 80 },
        { a: "title", type: "fadeUp", at: 150 },
        { a: "row",   type: "wipeX",  at: 500, stagger: 100, dur: 380, easing: "cubic-bezier(.65,0,.35,1)" }   // fast ribbon L→R, a new row every 0.1 s (cascade); last ≈ 1.5 s
      ],
      videos: []
    }
  ]
};
