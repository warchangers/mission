/* =========================================================================
   MISSION — slide 11 · Mission centre (standalone)
   Figma: file WxzAsoZQ8CmHBqvVZWXG76, frame 117:3047.
   Format is the same as the shared deck's config.js (guide §9.6.2):
     { a: "<data-a>", type: "fadeUp|fade|drawX|drawY|count|light|openL|openR|widen", at: ms, dur?, stagger? }
   To add to the shared deck: copy this slide object into DECK_CONFIG.slides.
   ========================================================================= */
window.DECK_CONFIG = {
  transitionMs: 700,
  countDurMs: 1200,
  standalone: true,          // one slide: Next → event "deck:next", Back → "deck:prev"

  slides: [
    {
      id: "mission-centre",
      figma: "117:3047",
      intro: [
        { a: "label",   type: "fade",   at: 0 },
        { a: "title",   type: "fadeUp", at: 0 },
        { a: "eyebrow", type: "fadeUp", at: 300 },
        { a: "media",   type: "fade",   at: 500, dur: 600 },
        { a: "gridV",   type: "drawY",  at: 300,  stagger: 50, dur: 500 },   // grid appears narrow…
        { a: "gridH",   type: "drawX",  at: 350,  stagger: 40, dur: 500 },
        { a: "brL",     type: "openL",  at: 700 },               // …brackets open to Figma positions
        { a: "brR",     type: "openR",  at: 700 },
        { a: "gridOpen",type: "widen",  at: 700 },               // …and the grid widens with them (same 700 ms, same easing)
        { a: "pRule",   type: "drawX",  at: 1300, stagger: 250 },
        { a: "pTitle",  type: "fadeUp", at: 1400, stagger: 250 },
        { a: "pDesc",   type: "fadeUp", at: 1550, stagger: 250 },
        { a: "section", type: "fadeUp", at: 2300 }               // last element ≈ 2.9 s
      ],
      videos: [
        {
          id: "mission-centre",
          fit: "cover",
          position: "50% 50%",
          start: 0, end: null,
          muted: true,              // source track is silent (−91 dB) → no sound button
          loop: true,
          trigger: "enter"
        }
      ]
    }
  ]
};
