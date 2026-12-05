/* =========================================================================
   MISSION — slide 17 · Illustrative scenario: Poland (standalone)
   Figma: file WxzAsoZQ8CmHBqvVZWXG76, frame 117:3679.
   Format as in the shared deck (guide §9.6.2):
     { a: "<data-a>", type: "...", at: ms, dur?, stagger?, easing? }
   Task 03.12 — animation like the "UAV Search" reference: the map starts straight in its 3D view (04.12: no dive),
   the grid draws, the restricted zone is scanned in from north to south, sensors appear one by one
   and ping, data flows from [M] (the [M] and Warsaw plaques only fade in: their transform is driven by slide-17.js, which stands them upright); the map stays a 3D plane that can be rotated by dragging (slide-17.js).
   ========================================================================= */
window.DECK_CONFIG = {
  transitionMs: 700,
  countDurMs: 1200,
  standalone: true,          // one slide: Next → event "deck:next", Back → "deck:prev"

  slides: [
    {
      id: "poland",
      figma: "117:3679",
      intro: [
        { a: "logo",   type: "fade",   at: 0 },
        { a: "label",  type: "fadeUp", at: 100 },
        { a: "title",  type: "fadeUp", at: 250 },
        // map: starts straight in its 3D view (no dive), just fades in
        { a: "world",  type: "fade",   at: 0, dur: 600 },
        { a: "zone",   type: "wipeY",  at: 1300, dur: 1500, easing: "cubic-bezier(.45,0,.55,1)" },
        { a: "sn",     type: "pop",    at: 1700, stagger: 150 },
        { a: "m",      type: "fade",   at: 2100, dur: 700 },
        { a: "cn",     type: "fade",   at: 2350, stagger: 70 },
        { a: "wa",     type: "fade",   at: 2450 },
        { a: "lbl",    type: "fade",   at: 2500, stagger: 70 },
        { a: "cp",     type: "fade",   at: 2700, stagger: 60 },
        { a: "legend", type: "fadeUp", at: 2800 }   // last ≈ 3.5 s
      ],
      videos: []
    }
  ]
};
