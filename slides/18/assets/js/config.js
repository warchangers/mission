/* =========================================================================
   MISSION — slide 18 · Capabilities (standalone)
   Figma: file WxzAsoZQ8CmHBqvVZWXG76, frame 117:3381.
   Format as in the shared deck (guide §9.6.2):
     { a: "<data-a>", type: "...", at: ms, dur?, stagger?, easing? }
   Task 03.12: 1) the brackets open first, then everything else appears; the scheme itself
   (lines, plexus, impulses, attached text blocks) is driven by slide-18.js.
   ========================================================================= */
window.DECK_CONFIG = {
  transitionMs: 700,
  countDurMs: 1200,
  standalone: true,          // one slide: Next → event "deck:next", Back → "deck:prev"

  slides: [
    {
      id: "capabilities",
      figma: "117:3381",
      intro: [
        // 1) brackets open from the middle
        { a: "brL",   type: "centerOpenL", at: 0 },
        { a: "brR",   type: "centerOpenR", at: 0 },
        // 2) everything else
        { a: "title", type: "fadeUp", at: 1100 },
        { a: "sub",   type: "fadeUp", at: 1250 },
        { a: "label", type: "fade",   at: 1250 },
        { a: "m",     type: "grow",   at: 1300, dur: 700 },
        // scheme lines draw out from 1.4 s (slide-18.js)
        { a: "blk",   type: "fadeUp", at: 1750, stagger: 90 }   // last block ≈ 3.2 s; impulses from ≈ 2.9 s
      ],
      videos: []
    }
  ]
};
