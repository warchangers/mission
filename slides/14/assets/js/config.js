/* =========================================================================
   MISSION — slide 14 · Mission Protocol (standalone)
   Figma: file WxzAsoZQ8CmHBqvVZWXG76, frame 117:3092.
   Left column: deck intro (guide §9.6.2). Scheme on the right: slide-14.js → S14_CONFIG.
   ========================================================================= */
window.DECK_CONFIG = {
  transitionMs: 700,
  countDurMs: 1200,
  standalone: true,          // one slide: Next → event "deck:next", Back → "deck:prev"

  slides: [
    {
      id: "mission-protocol",
      figma: "117:3092",
      intro: [
        { a: "title", type: "fadeUp", at: 0 },
        { a: "sub",   type: "fadeUp", at: 250 },
        { a: "lead",  type: "fadeUp", at: 450 },
        { a: "rule",  type: "drawX",  at: 600, stagger: 120 },
        { a: "step",  type: "fadeUp", at: 700, stagger: 60 },
        { a: "tag",   type: "fadeUp", at: 1500, stagger: 120 }
      ],
      videos: []
    }
  ]
};

/* Scheme (Figma 117:3092, updated layout).
   1) Dot sphere: points from the outer layers flow into the centre and back out, in 3D; it turns towards
      the cursor and the points move aside around it.
   2) Systems exactly as in Figma (one of each). They float gently and grow a little on hover; their lines
      follow them: from the inner end at MISSION PROTOCOL (Figma) towards the centre of the picture.
   3) Impulses run from every system along its line into MISSION PROTOCOL, which pulses on arrival.
   Positions = Figma: node x/y = top-left of the label; w/h = picture; core = inner end of the Figma line. */
window.S14_CONFIG = {
  sphere: {
    cx: 481, cy: 462, r: 375,        // inside the 976×967 canvas placed at (914, 113)
    points: 110000, gain: 85,         // number of points, brightness of one point
    streams: 14, streamShare: 0.35, // part of the points travel in bands → bright streaks into the centre
    focal: 1400,                     // perspective
    twist: 2.0,                      // how much points curl on their way to the centre (rad)
    dive: 3.5,                       // larger = points spend longer on the surface
    cycleSec: [9, 18],               // one surface → centre → surface trip, s (random per point)
    spinY: 0.06, tiltX: 0.25,        // slow rotation of the whole sphere (rad/s), fixed tilt (rad)
    formAt: 200, formMs: 1600        // intro: the sphere unfolds from the centre
  },
  cursor: { turn: 0.55, tilt: 0.35, follow: 0.06, reach: 120, push: 38 },   // sphere turns towards the cursor (rad at the edge), points near it move aside (px)
  intro: { coreAt: 300, nodesAt: 1800, stagger: 90, lineMs: 450, nodeFadeMs: 350 },
  float: { amp: 14, scaleAmp: 0.04, hoverScale: 1.08 },                     // gentle drift (px), breathing scale, hover zoom
  pulse: { every: [1800, 3600], durMs: 1300, coreScale: 0 },             // impulses node → MISSION PROTOCOL (the title stays still)
  nodes: [   // in the order they appear
    { label: "Satellites",  img: "satellites",  x: 1160, y: 177, w: 149, h: 120, core: [1341, 525.5] },
    { label: "Drones",      img: "drones",      x: 1349, y: 241, w: 138, h: 111, core: [1373.5, 526] },
    { label: "Radars",      img: "radars",      x: 1597, y: 280, w: 146, h: 144, core: [1480, 492] },
    { label: "Acoustic",    img: "acoustic",    x: 1591, y: 531, w: 111, h: 147, core: [1522, 553] },
    { label: "Air defense", img: "air-defense", x: 1591, y: 776, w: 152, h: 132, core: [1484, 628.5] },
    { label: "EW",          img: "ew",          x: 1352, y: 754, w: 148, h: 132, core: [1406.5, 629] },
    { label: "Robots",      img: "robots",      x: 1114, y: 846, w: 165, h: 132, core: [1343.5, 637.5] },
    { label: "Sea",         img: "sea",         x: 1008, y: 645, w: 174, h: 117, core: [1276, 607.5] },
    { label: "Units",       img: "units",       x: 1095, y: 400, w: 132, h: 126, core: [1316.5, 532] }
  ]
};
