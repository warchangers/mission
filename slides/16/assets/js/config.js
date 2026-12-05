/* =========================================================================
   MISSION — slide 16 · How we build it (standalone)
   Figma: file WxzAsoZQ8CmHBqvVZWXG76, frame 117:3634.
   Format as in the shared deck (guide §9.6.2):
     { a: "<data-a>", type: "...", at: ms, dur?, stagger?, easing? }
   Task 03.12: the timeline points appear strictly one by one — 1, 2, 3, 4, 5. Each step fully appears
   (node pops, number, text), then the line segment runs on to the next node, and only then the next
   step appears (1 s per step). After step 05 the dashed tail draws and its dashes keep running.
   ========================================================================= */
window.DECK_CONFIG = {
  transitionMs: 700,
  countDurMs: 1200,
  standalone: true,          // one slide: Next → event "deck:next", Back → "deck:prev"

  slides: [
    {
      id: "how-we-build",
      figma: "117:3634",
      intro: [
        { a: "label", type: "fade",   at: 0,    stagger: 80 },
        { a: "title", type: "fadeUp", at: 150 },
        // timeline: steps 1 → 5 strictly one after another, 1 s per step
        { a: "node",  type: "pop",    at: 700,  stagger: 1000 },
        { a: "num",   type: "fadeUp", at: 780,  stagger: 1000 },
        { a: "step",  type: "fadeUp", at: 880,  stagger: 1000, dur: 650 },
        { a: "line",  type: "drawX",  at: 1150, stagger: 1000, dur: 550, easing: "cubic-bezier(.45,0,.55,1)" },
        { a: "tail",  type: "drawX",  at: 5150, dur: 900, easing: "cubic-bezier(.3,.6,.4,1)" },
        // summary
        { a: "sumH",  type: "drawX",  at: 5800 },
        { a: "sumV",  type: "drawY",  at: 5950 },
        { a: "sum",   type: "fadeUp", at: 6000, stagger: 150 }   // last element ≈ 6.75 s
      ],
      videos: []
    }
  ]
};
