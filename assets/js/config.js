/* =========================================================================
   MISSION deck — configuration
   - slides: order of slides. `id` = stable slide ID = section id in index.html = URL hash (#our-history).
   - intro: entrance timeline, runs automatically when the slide is entered.
       a      — value of data-a="..." attribute (all matching elements in the slide)
       type   — fadeUp | fade | drawX | drawY | count | light | grow
       at     — start, ms from slide entry
       dur    — duration, ms (optional)
       stagger— delay between matching elements, ms (optional)
   - videos: per-slide video settings (none in the current 3 slides — template below).
   Figma frames: 01 → 67:2, 02 → 68:2, 03 → 68:33 (file lRbzzhCVlOsigv0n0J49ap).
   ========================================================================= */
window.DECK_CONFIG = {
  transitionMs: 700,
  countDurMs: 1200,

  slides: [
    {
      id: "our-history",
      figma: "67:2",
      intro: [
        { a: "title",       type: "fadeUp", at: 0 },
        { a: "para",        type: "fadeUp", at: 300,  stagger: 250 },
        { a: "para",        type: "light",  at: 900,  stagger: 250 },   // bold phrases light up after their paragraph
        { a: "yearStart",   type: "fade",   at: 800 },
        { a: "trackFill",   type: "drawX",  at: 800,  dur: 2000 },
        { a: "yearEnd",     type: "fade",   at: 2600 },
        { a: "cellLine",    type: "drawX",  at: 900,  stagger: 600, dur: 600 },
        { a: "cellTag",     type: "fadeUp", at: 1050, stagger: 600 },
        { a: "before",      type: "fade",   at: 1200, stagger: 600 },
        { a: "link",        type: "drawX",  at: 1350, stagger: 600, dur: 400 },
        { a: "after",       type: "count",  at: 1500, stagger: 600 },
        { a: "cap",         type: "fade",   at: 1700, stagger: 600 },
        { a: "tri",         type: "count",  at: 2400, stagger: 150 }
      ],
      videos: []
    },
    {
      id: "drone-warfare",
      figma: "68:2",
      intro: [
        { a: "title",    type: "fadeUp", at: 0 },
        { a: "lead",     type: "fadeUp", at: 300 },
        { a: "gridH",    type: "drawX",  at: 600, dur: 700 },
        { a: "gridV",    type: "drawY",  at: 700, dur: 700, stagger: 80 },
        { a: "tileTop",  type: "fadeUp", at: 800, stagger: 150 }
      ],
      // Interactive tiles autoplay: descriptions open one by one.
      tiles: { startMs: 1400, intervalMs: 2500 },
      videos: []
    },
    {
      id: "the-threat",
      figma: "68:33",
      intro: [
        { a: "title",   type: "fadeUp", at: 0 },
        { a: "gridH",   type: "drawX",  at: 300, dur: 800 },
        { a: "gridV",   type: "drawY",  at: 450, dur: 700, stagger: 120 },
        { a: "rTag",    type: "fadeUp", at: 700,  stagger: 500 },
        { a: "rNum",    type: "count",  at: 850,  stagger: 500 },
        { a: "rText",   type: "fadeUp", at: 1100, stagger: 500 },
        { a: "rLine",   type: "drawX",  at: 1900, dur: 500 },
        { a: "rText2",  type: "fadeUp", at: 2100 },
        { a: "rText2",  type: "light",  at: 2600 },
        { a: "rText",   type: "light",  at: 2900 },   // "more than half" (Middle East) lights up last
        { a: "rSrc",    type: "fade",   at: 1400, stagger: 500 }
      ],
      videos: []
    }
  ]

  /* VIDEO TEMPLATE — add to a slide's `videos` array and place
     <video data-video="my-clip" src="assets/video/clip.mp4" playsinline preload="metadata"></video>
     inside the slide markup:
     {
       id: "my-clip",
       fit: "cover",            // cover | contain  (кадрування)
       position: "50% 50%",     // object-position  (позиція в рамці)
       start: 0, end: null,     // seconds; end = null → to the end
       muted: true,             // autoplay always forces mute
       loop: false,
       trigger: "enter",        // enter | click | delay | after
       delayMs: 0,              // for "delay"
       after: null              // id of another video for "after"
     }
  */
};
