---
trigger: always_on
description: "Interactive lesson audio principle: the teacher's studio voice guides the learner through instructions, CCQs, and guiding hints instead of synthetic browser reading."
---

# Interactive Lesson Teacher Voice Guidance

In every interactive lesson:

1. **Teacher Voice Leads Learning**: Use the recorded/studio Teacher voice to guide the learner throughout the lesson via:
   - Clear spoken **screen instructions** when entering activities
   - Spoken **Concept Checking Questions (CCQs)** to prompt active thinking
   - Contextual **guiding hints and praise** when the learner makes mistakes or unlocks discovery checkpoints
2. **Never Use Synthetic Browser Reading or Annoying FX**:
   - Do **not** rely on automatic browser `speechSynthesis` (`SpeechSynthesisUtterance`) reading or jarring synthetic Web Audio buzzer/oscillator SFX (`SND.*`) and distracting transition flashes.
   - Pre-generate crisp studio audio clips (via Google AI Studio Chrome Composer `Sulafat` voice or `elevenlabs` MCP) for reusable hints, CCQs, and feedback prompts alongside content items.
