/**
 * Places in Nature — the lesson data (TG1.U5.VOCAB.P58). Contract: .agents/skills/lab-module-skill/contract/.
 * Started by scripts/new_lesson.py: replace every «…» from PLAN.md and add the lesson's own screens
 * before the final check (scr_mast_1). Every objective needs a final-check item (C13); every wrong option
 * a misconception code (C10) and, in practice, its own hint (C11).
 */
(function (global) {
  global.LESSON_DATA = {
    "meta": {
      "id": "TG1.U5.VOCAB.P58",
      "title": "Places in Nature",
      "lang": "en",
      "subject": "English Language — Grade 4",
      "status": "draft",
      "unit": "Unit 5: Outdoor Fun",
      "branch": "Vocabulary"
    },
    "objectives": [
      {
        "id": "TG1.U5.VOCAB.O1",
        "code": "O1",
        "type": "cognitive",
        "title_en": "«Can-do statement for O1, from PLAN.md»"
      }
    ],
    "screens": [
      {
        "id": "scr_mast_1",
        "type": "mcq",
        "stage_id": "stage_7_mastery",
        "pathType": "mastery",
        "objective_id": "TG1.U5.VOCAB.O1",
        "isMastery": true,
        "badge": "Final Check",
        "cue": "Choose the right answer.",
        "guideIntro": "«Guide line for this item.»",
        "prompt": "«Question for O1»",
        "maxAttempts": 1,
        "options": [
          {
            "text": "«right answer»",
            "isCorrect": true
          },
          {
            "text": "«wrong answer 1»",
            "isCorrect": false,
            "misconception": "ERR_REPLACE_FROM_PLAN_1"
          },
          {
            "text": "«wrong answer 2»",
            "isCorrect": false,
            "misconception": "ERR_REPLACE_FROM_PLAN_2"
          }
        ]
      },
      {
        "id": "scr_mastery_gate",
        "type": "mastery_gate",
        "stage_id": "stage_7_mastery",
        "pathType": "mastery",
        "badge": "Final Check",
        "title": "Ready for your next step?",
        "cue": "Tap Check My Mission to see your next step.",
        "guideIntro": "Tap Check My Mission to see your next step.",
        "passThreshold": "all"
      },
      {
        "id": "scr_mastery_remedial",
        "type": "mastery_remedial",
        "stage_id": "stage_7_mastery",
        "pathType": "remedial",
        "dynamicOnly": true,
        "badge": "Step-by-Step Review",
        "title": "«Title of the reteach»",
        "cue": "Read the key, then tap Ready to Check Again.",
        "guideIntro": "«Guide line for the reteach.»",
        "steps": [
          {
            "num": 1,
            "title": "«Step one»",
            "detail": "«What the learner does in step one.»"
          }
        ]
      },
      {
        "id": "scr_mastery_recheck",
        "type": "mastery_recheck",
        "stage_id": "stage_7_mastery",
        "pathType": "remedial",
        "dynamicOnly": true,
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Second Check",
        "title": "One more check",
        "cue": "Choose the right answer.",
        "guideIntro": "One more check.",
        "prompt": "«Second-check question for O1»",
        "options": [
          {
            "text": "«right answer»",
            "isCorrect": true
          },
          {
            "text": "«wrong answer 1»",
            "isCorrect": false,
            "misconception": "ERR_REPLACE_FROM_PLAN_1"
          },
          {
            "text": "«wrong answer 2»",
            "isCorrect": false,
            "misconception": "ERR_REPLACE_FROM_PLAN_2"
          }
        ]
      },
      {
        "id": "scr_finale",
        "type": "finale",
        "stage_id": "stage_7_mastery",
        "pathType": "mastery",
        "badge": "Mission Complete",
        "title": "Mission complete",
        "guideIntro": "Mission complete! Well done."
      }
    ]
  };
})(window);
