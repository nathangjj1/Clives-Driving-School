/**
 * ALL of Clive's dialogue lives here — edit freely, no other code changes
 * needed. Voice: UK street / roadman register, light and PG (see GAME_SPEC).
 *
 * Each beat is an array of VARIANTS. A variant is an array of lines shown
 * one after another (most are single-line). `pick()` chooses a random
 * variant and avoids repeating the last one.
 */

export const CLIVE = {
  global: {
    // First-ever Play press: the crash backstory.
    intro: [
      [
        "Yo, wagwan — name's Clive. I run tings on this forecourt, innit.",
        "Now yeah… I *may* have recently parked a iX through the showroom window. Big glass, lickle brakes. Don't watch that.",
        "Today it's YOU drivin', fam. Do what I say — not what I did. Let's move.",
      ],
    ],
  },

  forecourt: {
    intro: [
      [
        "Right, lesson one. See that empty bay glowin' green between them motors? Slide the iX in there nice and neat, innit.",
        "Watch my cones and do NOT touch the stock. Nathan's already on my case, swear down.",
      ],
      [
        "Easy start, big man ting: parking.",
        "The bay with the green glow, that's yours. In you go, straight and centred, no drama. And allow my cones, yeah?",
      ],
      [
        "Park it in the glowin' bay, fam. Simple. Allegedly.",
        "Clip a customer's motor and we're BOTH gettin' marched out by Ryan, no cap.",
      ],
    ],

    success: [
      ["Safe! Parked up neat, no dramas. Big man ting."],
      ["Ooooh that's COLD. Dead centre and that, you dun know!"],
      ["Calm. That's how we park in the ends. Nathan might even smile. Might."],
      ["Look at that. Straighter than my tie on interview day. Respect, fam."],
    ],

    // Short non-blocking quips when a cone gets punted mid-level.
    coneQuips: [
      "Oi! My cone, bruv!",
      "That cone had a family, y'know.",
      "Allow the cones, fam!",
      "PEAK. That's comin' out your wages.",
      "My cones! This ain't bowling, bruv!",
    ],

    failStock: [
      ["NAH not the stock! Nathan's gonna do me, swear down. Go again."],
      ["Bruv. BRUV. That's a customer's motor. We're finished, fam. …Again from the top."],
      ["You dinged the STOCK?! Wallahi, I can't look. Reverse, breathe, go again."],
    ],

    failCones: [
      ["That's bare cones down, fam. Massacre. Go again, gentle this time."],
      ["Cone count's gone long, bruv. They're traffic equipment, not skittles. Again."],
    ],

    failTimeout: [
      ["Time's gone, fam. My nan parks quicker, and she's got no licence."],
      ["Too long, bruv. We don't do ditherin' in the ends. Again."],
    ],

    // Mid-level hint when the car is almost in the bay but not fully inside.
    nearlyParkQuips: [
      "Ooooh you're CLOSE, fam! But not fully inside the lines yet.",
      "Nearly there, big man. All four corners in the bay, yeah?",
      "You're on the lines, bruv. Inch it in proper.",
      "So close I can smell the floor mats. Get it fully in the glow.",
      "You're basically in! Hold still and get every corner inside, innit.",
    ],
  },

  escape: {
    // Wired up in M5 — written now so the voice stays consistent.
    intro: [
      [
        "Right. Lickle problem. Manager's back in SIXTY seconds and this iX can't be in his showroom when he lands.",
        "See that gap between them display motors? Squeeze through nice and calm, innit. That's the safe play… allegedly.",
        "And whatever you do — do NOT touch the glass. …Whatever you do.",
      ],
    ],
    gapWin: [
      ["Cold. Threaded it like a G. Respect, fam."],
      ["Clean through the gap, no scratches. Calm. Sensible. …Bit boring, but calm."],
    ],
    glassWin: [
      [
        "AYYYY! You went STRAIGHT through the glass?! That's what I'm talkin' 'bout — maximum points, no cap!",
        "You're a menace an' I LOVE it. CLIVE APPROVED!",
      ],
      [
        "THE GLASS?! THE ACTUAL GLASS?! Wallahi that's the hardest ting I ever seen on this forecourt.",
        "Maximum points. Top marks. CLIVE APPROVED, you absolute menace!",
      ],
    ],
    timeout: [
      ["Bruv, you froze up. We don't do hesitation in the ends. Peak, that."],
      ["Time's DONE and you're still sat there?! We don't pay for hesitation, fam — we pay for drama."],
    ],
  },
};

let lastPick = null;

/** Random variant from a pool, avoiding an immediate repeat. */
export function pick(pool) {
  if (pool.length === 1) return pool[0];
  let choice;
  do {
    choice = pool[Math.floor(Math.random() * pool.length)];
  } while (choice === lastPick);
  lastPick = choice;
  return choice;
}
