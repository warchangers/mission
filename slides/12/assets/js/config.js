/* =========================================================================
   MISSION — slide 12 · One tablet (standalone)
   Figma: file WxzAsoZQ8CmHBqvVZWXG76, frame 166:876 (Normal), state 117:3759 (Crisis).
   Same format as the shared deck's config.js (guide §9.6.2):
     { a: "<data-a>", type: "fadeUp|fade|drawX|drawY|count|light|slideIn|…", at: ms, dur?, stagger? }
   Slide-specific loops (pulse, Normal ⇄ Crisis, parallax) live in slide-12.js → S12_CONFIG.
   ========================================================================= */
window.DECK_CONFIG = {
  transitionMs: 700,
  countDurMs: 1200,
  standalone: true,          // one slide: Next → event "deck:next", Back → "deck:prev"

  slides: [
    {
      id: "one-tablet",
      figma: "166:876",
      intro: [
        { a: "label",    type: "fade",    at: 0 },
        { a: "title",    type: "fadeUp",  at: 0 },
        { a: "tablet",   type: "slideIn", at: 200 },              // tablet drives in from the right (1.4 s)
        { a: "tag",      type: "fadeUp",  at: 500,  stagger: 120 },
        { a: "lead",     type: "fadeUp",  at: 850 },
        { a: "mapGrid",  type: "fade",    at: 1100 },
        { a: "coverage", type: "fade",    at: 1300, dur: 800 },
        { a: "objects",  type: "fade",    at: 1500 },
        { a: "legend",   type: "fade",    at: 1550, stagger: 100 },
        { a: "card",     type: "fadeUp",  at: 1400, stagger: 120 },
        { a: "val",      type: "count",   at: 1500, stagger: 120 }  // last value ≈ 2.9 s
      ],
      videos: []
    }
  ]
};

/* Slide 12 behaviour (read by slide-12.js) */
window.S12_CONFIG = {
  cycleMs: 4000,            // every 4 s: Peace → Crisis → Peace …
  flightMs: 2200,           // one pass of a shahed along its track; repeats for the whole Crisis
  numberTweenMs: 800,
  clockStart: "13:48:28",  // tablet clock starts at the Figma time and runs
  parallax: { tabletPx: 16, tabletPy: 10, tiltY: 5, tiltX: 4, ease: 0.08 },   // whole tablet incl. map icons & zones
  normal: {
    status: "● live · Normal",
    units: 86, sites: 312,
    ai: ["Radar: two legacy stations need maintenance this week."]
  },
  crisis: {                 // texts from Figma 117:3759
    status: "● ALERT · REGION NORTH",
    units: 97, sites: 338,
    ai: ["Drone activity near Region North. Recommended: ", "raise air defense readiness and alert", "3 critical sites."]
  }
};
