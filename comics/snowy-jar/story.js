/* The Snowy Thankful Jar: one timeline for animation, read-along text and the narration script.
   Times are seconds from the moment the page opens. Box = [x, y, w, h] on the 900x1200 page art.
   Motions: push, pull, panL, panR, bob, sway. Beats: shake, pop, hop, glint.
   FX: snow, fire, glow (x, y, r are panel-local), lamp. Lines: say = spoken or read aloud, note = stage note (not read aloud). */
(function (root) {
  var S = {
    id: "the-snowy-thankful-jar",
    title: "The Snowy Thankful Jar",
    art: "../assets/the-snowy-thankful-jar/",
    w: 900, h: 1200,
    pages: [
      { n: 1, dur: 8, panels: [
        { box: [0, 0, 900, 1200], at: 0, motion: ["soft", "50% 50%"], fx: [{ t: "snow" }],
          lines: [
            { t: 0.8, who: "Narrator", say: "The Urwins.", note: "Slow and warm." },
            { t: 2.2, who: "Narrator", say: "The Snowy Thankful Jar." },
            { t: 4.6, who: "Narrator", say: "Thanksgiving Edition.", note: "Snow drifts. Pause, then turn the page." }
          ] }
      ] },
      { n: 2, dur: 31, panels: [
        { box: [29, 29, 842, 396], at: 0.5, motion: ["panR", "50% 50%"], fx: [{ t: "snow" }],
          beats: [{ t: 5.4, type: "shake" }, { t: 6.3, type: "shake" }],
          lines: [
            { t: 1.0, who: "Caption", say: "Massillon, Ohio. Thanksgiving Day." },
            { t: 4.0, who: "Narrator", say: "The whole family tromps through the snow.", note: "Stomp, stomp on the beat." }
          ] },
        { box: [29, 438, 415, 360], at: 8.5, motion: ["push", "40% 50%"], fx: [],
          beats: [{ t: 9.3, type: "pop" }],
          lines: [
            { t: 9.0, who: "Grandpa", say: "Happy Thanksgiving!", note: "Wave along." },
            { t: 11.0, who: "Narrator", say: "Grandma Tina stands beside him in the doorway." }
          ] },
        { box: [456, 438, 415, 360], at: 14.0, motion: ["bob", "50% 60%"], fx: [],
          lines: [{ t: 14.5, who: "Caption", say: "The whole family comes to Grandma Tina's house." }] },
        { box: [29, 811, 415, 360], at: 18.5, motion: ["sway", "30% 60%"], fx: [],
          beats: [{ t: 19.6, type: "pop" }],
          lines: [
            { t: 19.0, who: "Narrator", say: "A salute beside four pies.", note: "Salute!" },
            { t: 21.0, who: "Pie Guard", say: "Pie guard duty! No pie goes missing this year!" }
          ] },
        { box: [456, 811, 415, 360], at: 25.5, motion: ["push", "50% 70%"], fx: [],
          lines: [{ t: 26.0, who: "Logan", say: "Is it pie time yet?", note: "Hopeful, hands together." }] }
      ] },
      { n: 3, dur: 29, panels: [
        { box: [29, 29, 842, 372], at: 0.5, motion: ["panL", "50% 50%"], fx: [],
          beats: [{ t: 2.6, type: "pop" }, { t: 4.4, type: "pop" }],
          lines: [{ t: 1.0, who: "Narrator", say: "In Grandma Tina's kitchen, the turkey sizzles and the pot goes pop." }] },
        { box: [29, 414, 415, 372], at: 7.0, motion: ["bob", "50% 60%"], fx: [],
          lines: [{ t: 7.5, who: "Logan", say: "Is it pie time yet?", note: "Bigger grin this time." }] },
        { box: [456, 414, 415, 372], at: 10.5, motion: ["push", "40% 40%"], fx: [],
          beats: [{ t: 11.3, type: "pop" }],
          lines: [
            { t: 11.0, who: "Grandma Tina", say: "Not yet!" },
            { t: 12.6, who: "Narrator", say: "Grandma Tina holds up one finger." }
          ] },
        { box: [29, 799, 510, 372], at: 15.5, motion: ["pull", "55% 50%"], fx: [{ t: "glow", x: 70, y: 40, r: 70, c: "255,190,90" }],
          lines: [{ t: 16.0, who: "Grandpa", say: "Long ago, the Pilgrims had a harvest feast. They thanked God for food and friends." }] },
        { box: [551, 799, 320, 372], at: 23.0, motion: ["push", "40% 40%"], fx: [],
          lines: [{ t: 23.5, who: "Savannah", say: "We still thank God today!" }] }
      ] },
      { n: 4, dur: 30, panels: [
        { box: [29, 29, 842, 335], at: 0.5, motion: ["push", "50% 40%"], fx: [],
          beats: [{ t: 1.1, type: "pop" }],
          lines: [
            { t: 1.0, who: "Narrator", say: "Grandma Tina gasps.", note: "A small gasp." },
            { t: 2.6, who: "Grandma Tina", say: "Where is the Thankful Jar?" }
          ] },
        { box: [29, 377, 842, 335], at: 6.0, motion: ["pull", "50% 60%"], fx: [{ t: "fire", x: 88, y: 215 }, { t: "snow", rect: [592, 10, 140, 120] }],
          lines: [{ t: 6.5, who: "Caption", say: "Each year the family fills it with thank-you notes. They read the notes before pie." }] },
        { box: [29, 725, 272, 446], at: 14.0, motion: ["sway", "50% 80%"], fx: [],
          beats: [{ t: 16.0, type: "shake" }, { t: 16.8, type: "shake" }],
          lines: [{ t: 14.5, who: "Logan", say: "No jar means no pie?", note: "Flop on the couch. Thump, thump." }] },
        { box: [314, 725, 272, 446], at: 18.0, motion: ["push", "45% 40%"], fx: [],
          lines: [{ t: 18.5, who: "Narrator", say: "Savannah thinks hard and looks at the coats in the closet." }] },
        { box: [599, 725, 272, 446], at: 24.0, motion: ["bob", "40% 60%"], fx: [],
          beats: [{ t: 24.6, type: "pop" }],
          lines: [
            { t: 24.5, who: "Pie Guard", say: "Not me this time!" },
            { t: 26.6, who: "Narrator", say: "He holds up both hands." }
          ] }
      ] },
      { n: 5, dur: 30, panels: [
        { box: [29, 29, 415, 360], at: 0.5, motion: ["push", "35% 50%"], fx: [],
          lines: [{ t: 1.0, who: "Savannah", say: "Who went outside today?", note: "Curious. Finger on chin." }] },
        { box: [456, 29, 415, 360], at: 4.0, motion: ["bob", "40% 60%"], fx: [],
          lines: [
            { t: 4.5, who: "Grandpa", say: "I got chairs from the garage." },
            { t: 7.3, who: "Savannah", say: "Let's go look!" }
          ] },
        { box: [29, 402, 842, 396], at: 10.0, motion: ["panR", "50% 50%"], fx: [{ t: "snow" }],
          beats: [{ t: 14.3, type: "shake" }, { t: 15.3, type: "shake" }, { t: 16.3, type: "shake" }],
          lines: [
            { t: 10.5, who: "Narrator", say: "The bearded dad crouches and points at the footprints." },
            { t: 14.0, who: "Narrator", say: "Crunch! Crunch! Crunch!", note: "Three crunchy steps." },
            { t: 17.0, who: "Narrator", say: "The Pie Guard waits by the garage." }
          ] },
        { box: [29, 811, 415, 360], at: 20.0, motion: ["panL", "40% 50%"], fx: [{ t: "snow" }],
          beats: [{ t: 20.5, type: "hop" }],
          lines: [{ t: 20.5, who: "Narrator", say: "Whoosh! Logan runs and throws a snowball.", note: "Quick and bright." }] },
        { box: [456, 811, 415, 360], at: 24.0, motion: ["push", "50% 50%"], fx: [{ t: "snow" }],
          beats: [{ t: 24.6, type: "shake" }],
          lines: [{ t: 24.5, who: "Narrator", say: "The snowball hits the Pie Guard right in the chest!" }] }
      ] },
      { n: 6, dur: 32, panels: [
        { box: [29, 29, 415, 360], at: 0.5, motion: ["push", "35% 45%"], fx: [{ t: "snow" }],
          lines: [{ t: 1.0, who: "Dad", say: "Slow down, buddy. Slow eyes see more.", note: "Kind and steady." }] },
        { box: [456, 29, 415, 361], at: 5.0, motion: ["pull", "50% 50%"], fx: [{ t: "snow" }],
          lines: [{ t: 5.5, who: "Caption", say: "Logan looks slowly at the porch.", note: "Breathe out slowly." }] },
        { box: [29, 402, 842, 396], at: 9.0, motion: ["push", "55% 55%"], fx: [{ t: "snow" }, { t: "glow", x: 533, y: 137, r: 42, c: "255,255,255" }],
          beats: [{ t: 14.0, type: "glint" }],
          lines: [{ t: 9.5, who: "Narrator", say: "A snowy shape sits on the porch rail. It has a red bow.", note: "Hushed. Something is hiding." }] },
        { box: [29, 811, 415, 360], at: 16.0, motion: ["sway", "40% 50%"], fx: [{ t: "snow" }],
          beats: [{ t: 16.8, type: "shake" }, { t: 17.6, type: "shake" }],
          lines: [{ t: 16.5, who: "Narrator", say: "Swish, swish! Logan brushes the snow away and finds notes inside." }] },
        { box: [456, 811, 415, 360], at: 22.0, motion: ["pull", "50% 60%"], fx: [{ t: "snow" }, { t: "glow", x: 206, y: 90, r: 60, c: "255,214,120" }],
          beats: [{ t: 22.6, type: "hop" }, { t: 24.6, type: "glint" }],
          lines: [
            { t: 22.5, who: "Logan", say: "I found it!", note: "Triumphant." },
            { t: 24.5, who: "Narrator", say: "He lifts the Thankful Jar high over his head." }
          ] }
      ] },
      { n: 7, dur: 29, panels: [
        { box: [29, 29, 842, 372], at: 0.5, motion: ["push", "50% 50%"], fx: [{ t: "glow", x: 358, y: 252, r: 80, c: "255,214,120" }, { t: "lamp", x: 760, y: 90 }],
          lines: [{ t: 1.0, who: "Narrator", say: "Savannah holds the jar. Logan grins beside her, and the pies wait on the table." }] },
        { box: [29, 414, 415, 372], at: 8.0, motion: ["bob", "40% 50%"], fx: [],
          beats: [{ t: 8.8, type: "pop" }],
          lines: [{ t: 8.5, who: "Grandpa", say: "I set it down to carry chairs!", note: "Laughing." }] },
        { box: [456, 414, 415, 372], at: 12.5, motion: ["push", "55% 40%"], fx: [],
          beats: [{ t: 17.8, type: "pop" }],
          lines: [
            { t: 13.0, who: "Narrator", say: "The Pie Guard has whipped cream on his nose." },
            { t: 17.7, who: "Pie Guard", say: "Just a tiny taste test.", note: "Finger up, very innocent." }
          ] },
        { box: [29, 799, 842, 372], at: 21.0, motion: ["bob", "40% 50%"], fx: [{ t: "lamp", x: 760, y: 90 }],
          beats: [{ t: 21.8, type: "hop" }],
          lines: [{ t: 21.5, who: "Narrator", say: "Savannah and Logan laugh so hard they cover their faces.", note: "Giggle if you can." }] }
      ] },
      { n: 8, dur: 33, panels: [
        { box: [29, 29, 842, 372], at: 0.5, motion: ["pull", "50% 50%"], fx: [{ t: "glow", x: 809, y: 117, r: 50, c: "255,214,120" }],
          lines: [
            { t: 1.0, who: "Caption", say: "The family sits at the long table." },
            { t: 4.2, who: "Narrator", say: "Everyone is there, and the turkey sits in the middle. The Thankful Jar waits on the shelf at the right." }
          ] },
        { box: [29, 414, 386, 372], at: 12.0, motion: ["push", "50% 50%"], fx: [],
          lines: [{ t: 12.5, who: "Narrator", say: "Logan bows his head. Everyone holds hands.", note: "Quiet." }] },
        { box: [427, 414, 444, 372], at: 16.5, motion: ["push", "40% 40%"], fx: [],
          lines: [{ t: 17.0, who: "Dad", say: "Thank you, God, for food, family, and snow. Amen!", note: "Warm, like a real prayer." }] },
        { box: [29, 799, 842, 372], at: 22.0, motion: ["pull", "50% 55%"], fx: [{ t: "glow", x: 809, y: 109, r: 50, c: "255,214,120" }],
          lines: [{ t: 22.5, who: "Narrator", say: "Grandma Tina, the Pie Guard, Savannah, Logan, and Grandpa all smile at the turkey." }] }
      ] },
      { n: 9, dur: 31, panels: [
        { box: [29, 29, 842, 360], at: 0.5, motion: ["panR", "50% 50%"], fx: [{ t: "glow", x: 463, y: 264, r: 70, c: "255,214,120" }],
          lines: [
            { t: 1.0, who: "Caption", say: "After dinner they read the notes from the jar." },
            { t: 5.3, who: "Narrator", say: "Savannah holds a note over the jar." }
          ] },
        { box: [29, 402, 272, 414], at: 9.0, motion: ["push", "40% 50%"], fx: [],
          lines: [{ t: 9.5, who: "Savannah", say: "I am thankful for my family.", note: "Read the note slowly." }] },
        { box: [314, 402, 272, 414], at: 13.0, motion: ["bob", "50% 55%"], fx: [],
          beats: [{ t: 13.6, type: "pop" }],
          lines: [{ t: 13.5, who: "Pie Guard", say: "I am thankful for whipped cream!", note: "Hand on heart." }] },
        { box: [599, 402, 272, 414], at: 17.0, motion: ["push", "40% 50%"], fx: [],
          lines: [{ t: 17.5, who: "Logan", say: "I am thankful for snow, family, and God." }] },
        { box: [29, 829, 842, 342], at: 22.0, motion: ["pull", "35% 50%"], fx: [{ t: "glow", x: 463, y: 226, r: 70, c: "255,214,120" }, { t: "lamp", x: 744, y: 26 }],
          beats: [{ t: 25.0, type: "glint" }],
          lines: [
            { t: 22.5, who: "Logan", say: "And pie can wait.", note: "Gentle smile." },
            { t: 24.8, who: "Narrator", say: "The pies sit beside the jar, and Logan smiles." }
          ] }
      ] },
      { n: 10, dur: 38, panels: [
        { box: [29, 29, 308, 413], at: 0.5, motion: ["push", "50% 40%"], fx: [],
          beats: [{ t: 1.2, type: "shake" }],
          lines: [
            { t: 1.0, who: "Pie Guard", say: "Pie can wait?", note: "Shocked." },
            { t: 2.8, who: "Narrator", say: "The Pie Guard looks shocked." }
          ] },
        { box: [349, 29, 522, 413], at: 6.5, motion: ["pull", "50% 40%"], fx: [{ t: "glow", x: 400, y: 330, r: 50, c: "255,214,120" }],
          lines: [
            { t: 7.0, who: "Narrator", say: "Grandpa stands with an open book and reads." },
            { t: 10.7, who: "Caption", say: "O give thanks unto the Lord, for he is good: for his mercy endureth for ever. Psalm 107:1.", note: "Read it clearly and slowly." }
          ] },
        { box: [29, 455, 842, 298], at: 18.0, motion: ["push", "50% 50%"], fx: [],
          lines: [{ t: 18.5, who: "Narrator", say: "Mom, Dad, and Savannah close their eyes and listen.", note: "Quiet." }] },
        { box: [29, 766, 842, 405], at: 24.0, motion: ["pull", "50% 50%"], fx: [{ t: "glow", x: 434, y: 318, r: 70, c: "255,214,120" }],
          beats: [{ t: 27.2, type: "pop" }, { t: 28.0, type: "pop" }, { t: 28.8, type: "pop" }, { t: 32.0, type: "glint" }],
          lines: [
            { t: 24.5, who: "Caption", say: "At last, it is pie time." },
            { t: 27.2, who: "Narrator", say: "Yum! Yum! Yum! Everyone digs into the pie.", note: "Big and happy." },
            { t: 31.5, who: "Caption", say: "Slow down and see all the good things God gives.", note: "Let this one land. The end." }
          ] }
      ] }
    ]
  };
  S.pages.forEach(function (p) {
    p.panels.forEach(function (pn, i) {
      pn.i = i + 1;
      pn.end = i + 1 < p.panels.length ? p.panels[i + 1].at : p.dur;
    });
  });
  root.JAR_STORY = S;
  if (typeof module !== "undefined") module.exports = S;
})(typeof window !== "undefined" ? window : globalThis);
