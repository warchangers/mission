/* =========================================================================
   MISSION — slide 19 · What makes us different? (standalone)
   Figma: file WxzAsoZQ8CmHBqvVZWXG76, frame 117:3335.
   Format as in the shared deck (guide §9.6.2):
     { a: "<data-a>", type: "...", at: ms, dur?, stagger?, easing? }
   Entrance: label → thesis → list rows one by one. Innovation cycle (task 03.12):
   quadrants 1 → 2 → 3 → 4 appear one by one, each with its label and number; right after 4 the arrow
   circle fades in and keeps rotating; then (slide-19.js) quadrants 1 → 4 in turn grow and turn blue,
   in a loop.
   ========================================================================= */
window.DECK_CONFIG = {
  transitionMs: 700,
  countDurMs: 1200,
  standalone: true,          // one slide: Next → event "deck:next", Back → "deck:prev"

  slides: [
    {
      id: "different",
      figma: "117:3335",
      intro: [
        { a: "label", type: "fade",     at: 0,    stagger: 80 },
        { a: "title", type: "fadeUp",   at: 150 },
        { a: "sub",   type: "fadeUp",   at: 350 },
        // five principles
        { a: "row",   type: "fadeUp",   at: 550,  stagger: 120 },
        { a: "rowL",  type: "drawX",    at: 650,  stagger: 120 },
        // innovation cycle
        { a: "q",     type: "grow",     at: 800,  stagger: 350, dur: 700 },   // 1 → 4 (4 at 1850)
        { a: "ring",  type: "fade",     at: 2150, dur: 700 },                 // arrows: fade in, already rotating
        { a: "tag",   type: "widenX",   at: 2300 }                            // highlight loop starts ≈ 3.2 s
      ],
      videos: []
    }
  ]
};
