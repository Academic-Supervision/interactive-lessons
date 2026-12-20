/* Portal words, video and timings for this lesson. The portal page itself (intro.html) is shared:
   edit .agents/skills/lab-module-skill/assets/intro/intro.html and run scripts/sync_shared.py. */
window.INTRO = {
  lang: "en",
  subject: "English World 5",
  unit: "Unit 3 · Tunnels and Bridges",
  kind: "Grammar",
  title: "Present Simple Passive",
  tapLabel: "Start",
  skipLabel: "Skip Intro ⏭",
  warpLabel: "✨ Entering Stone Bridge World...",
  cta: "🚀 Start My Journey",
  autoEnterAfterVideo: true,
  videoSrc: "ajyal_portal.mp4",
  worldImage: "../assets/story_omar_dad.jpg",
  // Scene emerge window on the video clock (seconds): the opening at the end of the tunnel widens
  // until the lesson's first picture is fully revealed in its own place (it never moves or resizes).
  emergeStart: 5.6,
  emergeFull: 8.6,
  finishAt: 9.0,
  // Where the tunnel ends in the video frame (0–1). The opening starts here.
  tunnelEnd: { x: 0.5, y: 0.47 }
};
