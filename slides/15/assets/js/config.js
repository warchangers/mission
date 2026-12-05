/* =========================================================================
   MISSION — slide 15 · Mission AI (standalone)
   Figma: file WxzAsoZQ8CmHBqvVZWXG76, frame 117:3174.
   Format as in the shared deck (guide §9.6.2):
     { a: "<data-a>", type: "...", at: ms, dur?, stagger? }
   Order: 1) background video fades in, 2) standard entrance of all elements,
   3) last: brackets open, the white card widens from a narrow strip, then its text appears.
   ========================================================================= */
window.DECK_CONFIG = {
  transitionMs: 700,
  countDurMs: 1200,
  standalone: true,          // one slide: Next → event "deck:next", Back → "deck:prev"

  slides: [
    {
      id: "mission-ai",
      figma: "117:3174",
      intro: [
        // 1) background video fades in (slowed down ×3, loops)
        { a: "bg",    type: "fade",    at: 0, dur: 1400 },
        // 2) standard entrance
        { a: "label", type: "fade",    at: 1300, stagger: 80 },
        { a: "title", type: "fadeUp",  at: 1400 },
        { a: "sub",   type: "fadeUp",  at: 1650 },
        { a: "tblH",  type: "drawX",   at: 1800 },
        { a: "tblV",  type: "drawY",   at: 1900, stagger: 80 },
        { a: "col",   type: "fadeUp",  at: 2000, stagger: 120 },
        // 3) last: brackets open from the middle, card widens, text appears
        { a: "brL",   type: "openL15", at: 2700 },
        { a: "brR",   type: "openR15", at: 2700 },
        { a: "card",  type: "widenX",  at: 2700 },
        { a: "pilot", type: "fadeUp",  at: 3400, stagger: 110 }   // last element ≈ 4.2 s
      ],
      videos: []
    }
  ]
};
