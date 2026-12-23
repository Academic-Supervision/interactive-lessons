/* Portal words, video and timings for this lesson. The portal page itself (intro.html) is shared:
   edit .agents/skills/lab-module-skill/assets/intro/intro.html and run scripts/sync_shared.py. */
window.INTRO = {
  lang: "en",
  subject: "English Language — Grade 4",
  unit: "Unit 5: Outdoor Fun",
  kind: "Vocabulary",
  title: "Places in Nature",
  tapLabel: "Start",
  skipLabel: "Skip Intro ⏭",
  warpLabel: "✨",
  cta: "🚀 Start",
  autoEnterAfterVideo: true,
  videoSrc: "bayan_portal.mp4",
  // Bayan portal timings (seconds on the video clock) and where its tunnel ends (0–1)
  emergeStart: 8.15,
  emergeFull: 9.40,
  finishAt: 9.55,
  tunnelEnd: { x: 0.5, y: 0.50 }
};
