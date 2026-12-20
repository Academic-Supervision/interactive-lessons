/* Portal words, video and timings for this lesson. The portal page itself (intro.html) is shared:
   edit .agents/skills/lab-module-skill/assets/intro/intro.html and run scripts/sync_shared.py. */
window.INTRO = {
  lang: "{{LANG}}",
  subject: "{{SUBJECT}}",
  unit: "{{UNIT}}",
  kind: "{{BRANCH}}",
  title: "{{TITLE}}",
  tapLabel: "{{T_START}}",
  skipLabel: "{{T_SKIP}}",
  warpLabel: "✨",
  cta: "🚀 {{T_START}}",
  autoEnterAfterVideo: true,
  videoSrc: "bayan_portal.mp4",
  // Bayan portal timings (seconds on the video clock) and where its tunnel ends (0–1)
  emergeStart: 8.15,
  emergeFull: 9.40,
  finishAt: 9.55,
  tunnelEnd: { x: 0.5, y: 0.50 }
};
