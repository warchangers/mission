/* =========================================================================
   MISSION — slide 13 · One system (standalone)
   Figma: file WxzAsoZQ8CmHBqvVZWXG76, frame 117:3559.
   Same format as the shared deck's config.js (guide §9.6.2):
     { a: "<data-a>", type: "fadeUp|fade|drawX|drawY|count|light|centerOpenL|centerOpenR|drawPath", at: ms, dur?, stagger? }
   ========================================================================= */
window.DECK_CONFIG = {
  transitionMs: 700,
  countDurMs: 1200,
  standalone: true,          // one slide: Next → event "deck:next", Back → "deck:prev"

  slides: [
    {
      id: "one-system",
      figma: "117:3559",
      intro: [
        { a: "brL",      type: "centerOpenL", at: 0 },   // brackets meet in the middle and open out (1.1 s)
        { a: "brR",      type: "centerOpenR", at: 0 },
        { a: "label",    type: "fade",     at: 700 },
        { a: "title",    type: "fadeUp",   at: 800 },
        { a: "sub",      type: "fadeUp",   at: 1050 },
        { a: "legend",   type: "fade",     at: 1250, stagger: 100 },
        // the table
        { a: "tblH",     type: "drawX",    at: 1350 },
        { a: "tblV",     type: "drawY",    at: 1450, stagger: 80 },
        { a: "tag",      type: "fadeUp",   at: 1550, stagger: 120 },
        { a: "list",     type: "fadeUp",   at: 1650, stagger: 120 },
        { a: "media",    type: "fade",     at: 1750, stagger: 120 },
        // after the table: lines down to MISSION centre …
        { a: "lineTop",  type: "drawPath", at: 2450, dur: 700, stagger: 60 },
        { a: "centre",   type: "fadeUp",   at: 3050 },
        { a: "protocol", type: "fade",     at: 3150 },
        // … then lines to the three targets
        { a: "lineBot",  type: "drawPath", at: 3300, dur: 550, stagger: 60 },
        { a: "box",      type: "fadeUp",   at: 3700, stagger: 100 }   // last element ≈ 4.5 s
      ],
      videos: [
        { id: "air",  fit: "cover", position: "50% 50%", start: 0, end: null, muted: true, loop: true, trigger: "enter" },
        { id: "sea",  fit: "cover", position: "50% 50%", start: 0, end: null, muted: true, loop: true, trigger: "enter" },
        { id: "land", fit: "cover", position: "50% 50%", start: 0, end: null, muted: true, loop: true, trigger: "enter" },
        { id: "data", fit: "cover", position: "50% 50%", start: 0, end: null, muted: true, loop: true, trigger: "enter" }
      ]
    }
  ]
};
