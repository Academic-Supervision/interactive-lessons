/**
 * Exploring Modern Lifestyles — the lesson data (EB11.U1.READ.P21). Contract: .agents/skills/lab-module-skill/contract/.
 * Plan: ../../PLAN.md (approved 2026-12-22). Student Book pp. 21–25; the article is copied letter by letter from
 * source/book.md (fidelity_check). Performance Tasks and Assessments pp. 4–7 kept out (source/workbook.md, A2.2).
 *
 * Mission 1 (Read for meaning): scr_hook … scr_who_purpose, save point after it.
 * Mission 2 (Think with the text): scr_review … scr_value. Then the final check (scr_fc1 … scr_fc9), the gate,
 * the reteach and second check (only after a missed objective) and the finale.
 * Own screen types (ownTypes): vocab_flip, ccq_ladder, jre_talk — drawn by res/js/lesson-player.js.
 */
(function (global) {
  'use strict';

  // ---- The article, one sentence per entry, exactly as printed (Student Book pp. 21–22) ----
  const S = {
    p1s1: 'Health experts regularly recommend that teenagers do at least 60 minutes of moderate-to-hard physical activity every day.',
    p1s2: 'This doesn’t necessarily mean competitive sport.',
    p1s3: 'Activities such as cycling to school, swimming, or even a brisk walk, all count towards the daily target.',
    p1s4: 'What makes exercise particularly powerful is its effect on the brain: physical activity causes the release of endorphins, chemicals that reduce feelings of stress and anxiety at the same time as boosting mood and self-confidence.',
    p1s5: 'Furthermore, teenagers who exercise regularly tend to sleep more deeply and report higher levels of concentration during school hours.',
    p1s6: 'Despite these well-documented benefits, a landmark WHO-led study found that more than 80% of teenagers worldwide fail to meet the recommended daily activity levels, largely due to sedentary screen-based habits.',
    p2s1: 'A balanced diet is widely seen as the foundation of physical and mental well-being.',
    p2s2: 'Nutritionists advise that teenagers consume a varied range of fruits, vegetables, whole grains, lean proteins, and healthy fats, while limiting their intake of processed foods, too much sugar, and high-caffeine drinks.',
    p2s3: 'Poor nutrition has been directly linked to fatigue, difficulty concentrating, and mood changes, all of which affect academic performance.',
    p2s4: 'Sleep is equally important, but it is often underestimated.',
    p2s5: 'Teenagers require from eight to ten hours of sleep per night to support brain development, emotional control, and physical recovery.',
    p2s6: 'Research published in the journal Sleep Medicine found that teenagers who slept fewer than seven hours per night were more likely to report symptoms of anxiety and depression.',
    p2s7: 'Setting up a regular bedtime routine, such as avoiding screens for one hour before sleeping, has been shown to improve sleep quality.',
    p3s1: 'In recent years, mindfulness has moved from specialist wellness programs into common education.',
    p3s2: 'Mindfulness involves paying deliberate attention to the present moment, and can take many forms: meditation, slow breathing exercises, yoga, or simply sitting quietly without a device.',
    p3s3: 'Studies suggest that even ten minutes of daily mindfulness practice leads to measurable reductions in stress hormones over a period of four to six weeks.',
    p3s4: 'Alongside mindfulness, social connection plays a very important role in emotional health.',
    p3s5: 'Spending quality time with friends and family — face to face rather than through screens — has been shown to reduce loneliness and build the emotional resilience needed to cope with life’s pressures.',
    p3s6: 'Finally, many psychologists advise us to be conscious not only of what we eat, but also of the media, products, and information we absorb daily.'
  };
  const PARTS = {
    p1: { id: 'sec_p1', tabLabel: 'Part 1', heading: 'Exercise and Physical Activity', image: 'assets/banner_p1.jpg', audioId: 'read_p1', audio: 'audio/read_p1.mp3', ids: ['p1s1', 'p1s2', 'p1s3', 'p1s4', 'p1s5', 'p1s6'] },
    p2: { id: 'sec_p2', tabLabel: 'Part 2', heading: 'Nutrition, Sleep, and Recovery', image: 'assets/banner_p2.jpg', audioId: 'read_p2', audio: 'audio/read_p2.mp3', ids: ['p2s1', 'p2s2', 'p2s3', 'p2s4', 'p2s5', 'p2s6', 'p2s7'] },
    p3: { id: 'sec_p3', tabLabel: 'Part 3', heading: 'Mindfulness, Social Connection, and Mindful Consumption', image: 'assets/banner_p3.jpg', audioId: 'read_p3', audio: 'audio/read_p3.mp3', ids: ['p3s1', 'p3s2', 'p3s3', 'p3s4', 'p3s5', 'p3s6'] }
  };
  // One reader section of a part, with this screen's tasks (and, if given, another picture)
  // A part of the article beside a final-check question (LessonEngine mcq `passage`, v1.8.0)
  function passage(...keys) {
    return { heading: keys.length === 1 ? PARTS[keys[0]].heading : 'The article', sentences: [].concat(...keys.map((k) => PARTS[k].ids.map((id) => S[id]))) };
  }

  function part(key, tasks, image) {
    const p = PARTS[key];
    return {
      id: p.id, tabLabel: p.tabLabel, heading: p.heading, image: image || p.image, audioId: p.audioId, audio: p.audio,
      sentences: p.ids.map((id) => ({ id, text: S[id] })),
      tasks
    };
  }

  // ---- Glossary (G.9): the four pre-taught words and six blockers. The three words worked out from context
  // (nutritionist, underestimated, measurable) are never glossed, so screen 15 can ask for them.
  const GLOSSARY = {
    wellbeing: { word: 'well-being', gloss: 'healthy, comfortable and happy', image: 'assets/card_wellbeing.jpg' },
    sedentary: { word: 'sedentary', gloss: 'with little physical movement', image: 'assets/card_sedentary.jpg' },
    mindfulness: { word: 'mindfulness', gloss: 'careful attention to the present moment', image: 'assets/card_mindfulness.jpg' },
    processed: { word: 'processed food', gloss: 'food changed with sugar, salt or chemicals', image: 'assets/card_processed.jpg' },
    brisk: { word: 'brisk', gloss: 'quick and full of energy', image: 'assets/gloss_brisk.jpg', tier: 'blocker' },
    endorphins: { word: 'endorphins', gloss: 'body chemicals that make you feel good', image: 'assets/gloss_endorphins.jpg', tier: 'blocker' },
    fatigue: { word: 'fatigue', gloss: 'a feeling of being very tired', image: 'assets/gloss_fatigue.jpg', tier: 'blocker' },
    proteins: { word: 'lean proteins', gloss: 'meat, fish or beans with little fat', image: 'assets/gloss_lean_proteins.jpg', tier: 'blocker' },
    resilience: { word: 'resilience', gloss: 'the strength to recover from problems', image: 'assets/gloss_resilience.jpg', tier: 'blocker' },
    face: { word: 'face to face', gloss: 'together in the same place', image: 'assets/gloss_face_to_face.jpg', tier: 'blocker' }
  };
  const READER = { pbRef: 'Student Book pp. 21–22', showFocus: true, glossary: GLOSSARY };

  const O = (n) => 'EB11.U1.READ.O' + n;
  const TFNG = (right, wrong) => ['True', 'False', 'Not Given'].map((t) => (t === right
    ? { text: t, isCorrect: true }
    : Object.assign({ text: t, isCorrect: false }, wrong[t])));

  global.LESSON_DATA = {
    meta: {
      id: 'EB11.U1.READ.P21',
      title: 'Exploring Modern Lifestyles',
      lang: 'en',
      subject: 'English, Egyptian Baccalaureate, 2nd Year',
      status: 'draft',
      unit: 'Unit 1: Living Well in a Complex World',
      branch: 'Reading',
      subtitle: 'Student Book pp. 21–25'
    },

    objectives: [
      { id: O(1), code: 'O1', type: 'cognitive', title_en: 'I can say what a part of an article is mainly about and choose the sentence that sums it up.' },
      { id: O(2), code: 'O2', type: 'cognitive', title_en: 'I can find details in the text and say what words like this and which refer to.' },
      { id: O(3), code: 'O3', type: 'cognitive', title_en: 'I can decide whether a statement is true, false or not given, and show the sentence that decides it.' },
      { id: O(4), code: 'O4', type: 'cognitive', title_en: 'I can explain why the writer mentions an example or a fact, and infer what the text means but does not say.' },
      { id: O(5), code: 'O5', type: 'cognitive', title_en: 'I can understand and use well-being, sedentary, mindfulness, nutritionist, underestimated, measurable and processed food.' },
      { id: O(6), code: 'O6', type: 'skill', title_en: 'I can give my view on a healthy habit with a claim, a reason and evidence from the text.' },
      { id: 'EB11.U1.READ.A1', code: 'A1', type: 'affective', title_en: 'I take responsibility for my own sleep and screen habits, and help a friend do the same.' }
    ],

    ownTypes: {
      vocab_flip: { reason: 'B2.3 asks for one 3D card with four gated beats (meaning, sound squares, listen and record, flip with a CCQ); no core type draws it.', approved: '2026-12-22' },
      ccq_ladder: { reason: 'G.12 asks for four rungs on one screen with a breadcrumb that keeps each answer; the core concept type holds one CCQ only.', approved: '2026-12-22' },
      jre_talk: { reason: 'The speaking task needs the learner’s own claim, reason and an evidence line tapped in the text, then a free recording; core speak repeats a fixed sentence.', approved: '2026-12-22' }
    },

    // The article as one object, for the screens of the lesson's own that show it beside their questions
    article: Object.keys(PARTS).map((k) => ({ id: PARTS[k].id, heading: PARTS[k].heading, sentences: PARTS[k].ids.map((id) => ({ id, text: S[id] })) })),

    mission2Start: 'scr_review',
    progressMap: {
      stops: [
        { label: 'Start', start: 'scr_hook' },
        { label: 'Words', start: 'scr_card_wellbeing' },
        { label: 'Read', start: 'scr_gist' },
        { label: 'Think', start: 'scr_review' },
        { label: 'Speak', start: 'scr_jre_build' },
        { label: 'Check', start: 'scr_fc1' }
      ],
      missionBreak: 'scr_who_purpose',
      missions: ['Mission 1: Read for meaning', 'Mission 2: Think with the text']
    },

    screens: [
      /* ================= MISSION 1 — READ FOR MEANING ================= */
      {
        id: 'scr_hook', type: 'mcq', stage_id: 'stage_1_hook', pathType: 'core', objective_id: O(1),
        badge: 'Before reading', title: 'Habits for modern life',
        cue: 'Choose what the article will mainly be about.',
        guideIntro: 'Modern life moves faster than ever. Look at the three pictures and the title. Choose what the article will mainly be about.',
        guideAudio: 'guide_scr_hook',
        image: 'assets/hook_strip.jpg',
        prompt: 'Look at the pictures and the title, Habits for a Healthy Lifestyle. What will the article mainly be about?',
        options: [
          { text: 'Everyday habits that keep teenagers healthy', isCorrect: true, feedback: 'Yes. Exercise, food and sleep are everyday habits.' },
          { text: 'How social media changes the way we see ourselves', isCorrect: false, misconception: 'ERR_PREVIOUS_TOPIC', hint: 'That was the last section. Which word in the title names this topic?' },
          { text: 'How to train hard for a sports competition', isCorrect: false, misconception: 'ERR_PICTURE_ONLY', hint: 'Look at all three pictures. Do they all show sport?' }
        ]
      },

      // ---- Pre-teach: four key words, one card each (B2.3, Ladder 3) ----
      {
        id: 'scr_card_wellbeing', type: 'vocab_flip', stage_id: 'stage_2_vocab', pathType: 'core', objective_id: O(5),
        badge: 'Vocabulary', title: 'Key word 1',
        cue: 'Tap the answer that matches the picture.',
        guideIntro: 'Look at Ali with his family by the Nile. He walks, eats well and feels calm and happy. Tap the answer that matches the picture.',
        guideAudio: 'guide_scr_card_wellbeing',
        image: 'assets/card_wellbeing.jpg', imageAlt: 'A teenage boy walking with his family by the Nile at sunset, relaxed and smiling',
        word: 'well-being', meaning: 'a state of being comfortable, healthy and happy',
        wordAudio: 'word_wellbeing', soundAudio: 'card_wellbeing_sound',
        squares: [
          { text: 'well-being', audio: 'word_wellbeing', isTarget: true },
          { text: 'welcome', audio: 'word_welcome' },
          { text: 'wedding', audio: 'word_wedding' }
        ],
        syllables: [{ text: 'well', strong: false }, { text: 'be', strong: true }, { text: 'ing', strong: false }],
        soundTip: 'Stress the middle: well-BE-ing.',
        anchor: {
          question: 'Ali walks, eats well and feels calm and happy. How is he?',
          options: [
            { text: 'He feels good in body and mind', isCorrect: true, feedback: 'Yes. Body and mind both feel good.' },
            { text: 'He is very rich', isCorrect: false, misconception: 'ERR_VOCAB_WEALTH', hint: 'Look at the picture again. Is it about money, or about how he feels?', hintAudio: 'hint_wellbeing_anchor' }
          ]
        },
        boundary: {
          question: 'Is well-being only about the body?', highlight: 'well-being', questionAudio: 'card_wellbeing_ccq',
          options: [
            { text: 'No', isCorrect: true, feedback: 'Right. It is body and mind: healthy, comfortable and happy.' },
            { text: 'Yes', isCorrect: false, misconception: 'ERR_VOCAB_BODY_ONLY', hint: 'Remember the meaning: healthy, comfortable and happy. Is happy about the body?', hintAudio: 'hint_wellbeing_boundary' }
          ]
        }
      },
      {
        id: 'scr_card_sedentary', type: 'vocab_flip', stage_id: 'stage_2_vocab', pathType: 'core', objective_id: O(5),
        badge: 'Vocabulary', title: 'Key word 2',
        cue: 'Tap the answer that matches the picture.',
        guideIntro: 'Look at Karim on the sofa and at the clock. He sits there for six hours a day. Tap the answer that matches the picture.',
        guideAudio: 'guide_scr_card_sedentary',
        image: 'assets/card_sedentary.jpg', imageAlt: 'A teenage boy on a sofa with a games controller in front of the TV; the clock and the night sky show the hours have passed',
        word: 'sedentary', meaning: 'involving little physical movement',
        wordAudio: 'word_sedentary', soundAudio: 'card_sedentary_sound',
        squares: [
          { text: 'sedentary', audio: 'word_sedentary', isTarget: true },
          { text: 'secondary', audio: 'word_secondary' },
          { text: 'century', audio: 'word_century' }
        ],
        syllables: [{ text: 'sed', strong: true }, { text: 'en', strong: false }, { text: 'tary', strong: false }],
        soundTip: 'Stress the first part: SED-en-tary.',
        anchor: {
          question: 'Karim sits on the sofa for six hours a day. His day has…',
          options: [
            { text: 'little movement', isCorrect: true, feedback: 'Yes. He hardly moves all day.' },
            { text: 'a lot of movement', isCorrect: false, misconception: 'ERR_VOCAB_OPPOSITE', hint: 'Look at the clock and the sofa. Is Karim moving much?', hintAudio: 'hint_sedentary_anchor' }
          ]
        },
        boundary: {
          question: 'Sami rests for ten minutes after football. Is his lifestyle sedentary?', highlight: 'sedentary', questionAudio: 'card_sedentary_ccq',
          options: [
            { text: 'No', isCorrect: true, feedback: 'Right. One short rest after sport is not a habit of sitting.' },
            { text: 'Yes', isCorrect: false, misconception: 'ERR_VOCAB_ONE_REST', hint: 'Think of Karim on the sofa all day. Is Sami’s day like Karim’s?', hintAudio: 'hint_sedentary_boundary' }
          ]
        }
      },
      {
        id: 'scr_card_mindfulness', type: 'vocab_flip', stage_id: 'stage_2_vocab', pathType: 'core', objective_id: O(5),
        badge: 'Vocabulary', title: 'Key word 3',
        cue: 'Tap the answer that matches the picture.',
        guideIntro: 'Look at Youssef by the window. His phone is face down, and he notices only his breathing. Tap the answer that matches the picture.',
        guideAudio: 'guide_scr_card_mindfulness',
        image: 'assets/card_mindfulness.jpg', imageAlt: 'A teenage boy sitting quietly by a window with his eyes closed and his phone face down',
        word: 'mindfulness', meaning: 'paying careful attention to the present moment',
        wordAudio: 'word_mindfulness', soundAudio: 'card_mindfulness_sound',
        squares: [
          { text: 'mindfulness', audio: 'word_mindfulness', isTarget: true },
          { text: 'kindness', audio: 'word_kindness' },
          { text: 'carefulness', audio: 'word_carefulness' }
        ],
        syllables: [{ text: 'mind', strong: true }, { text: 'ful', strong: false }, { text: 'ness', strong: false }],
        soundTip: 'Three parts only: MIND-ful-ness, with no extra vowels.',
        anchor: {
          question: 'Youssef sits quietly and notices only his breathing. He is thinking about…',
          options: [
            { text: 'this moment', isCorrect: true, feedback: 'Yes. His mind is on now.' },
            { text: 'tomorrow’s test', isCorrect: false, misconception: 'ERR_VOCAB_FUTURE', hint: 'Look at the picture. Is his mind on now, or on later?', hintAudio: 'hint_mindfulness_anchor' }
          ]
        },
        boundary: {
          question: 'Is scrolling on your phone while you eat mindful?', highlight: 'mindful', questionAudio: 'card_mindfulness_ccq',
          options: [
            { text: 'No', isCorrect: true, feedback: 'Right. Your attention is on the screen, not on now.' },
            { text: 'Yes', isCorrect: false, misconception: 'ERR_VOCAB_BUSY_MIND', hint: 'Where is your attention when you scroll? On your food, or on the screen?', hintAudio: 'hint_mindfulness_boundary' }
          ]
        }
      },
      {
        id: 'scr_card_processed', type: 'vocab_flip', stage_id: 'stage_2_vocab', pathType: 'core', objective_id: O(5),
        badge: 'Vocabulary', title: 'Key word 4',
        cue: 'Tap the answer that matches the picture.',
        guideIntro: 'Look at the packets on the shelf. A factory made these foods and added sugar and salt. Tap the answer that matches the picture.',
        guideAudio: 'guide_scr_card_processed',
        image: 'assets/card_processed.jpg', imageAlt: 'Packets of crisps, sweets and fizzy drinks on a shop shelf',
        word: 'processed food', meaning: 'food changed from its natural state, often with sugar, salt or chemicals added',
        wordAudio: 'word_processed_food', soundAudio: 'card_processed_sound',
        squares: [
          { text: 'processed food', audio: 'word_processed_food', isTarget: true },
          { text: 'fast food', audio: 'word_fast_food' },
          { text: 'seafood', audio: 'word_seafood' }
        ],
        syllables: [{ text: 'pro', strong: true }, { text: 'cessed', strong: false }, { text: 'food', strong: false }],
        soundTip: 'Start with a p sound, a puff of air, not b: PRO-cessed food.',
        anchor: {
          question: 'Which food has been changed in a factory?',
          options: [
            { text: 'a packet of crisps', isCorrect: true, feedback: 'Yes. A factory changed the potatoes and added salt.' },
            { text: 'a fresh apple', isCorrect: false, misconception: 'ERR_VOCAB_OPPOSITE', hint: 'Was the apple changed, or does it come from the tree as it is?', hintAudio: 'hint_processed_anchor' }
          ]
        },
        boundary: {
          question: 'Is a fresh tomato processed food?', highlight: 'processed food', questionAudio: 'card_processed_ccq',
          options: [
            { text: 'No', isCorrect: true, feedback: 'Right. Nobody has changed it. It is fresh.' },
            { text: 'Yes', isCorrect: false, misconception: 'ERR_VOCAB_ANY_FOOD', hint: 'Processed food has been changed. Has anyone changed the tomato?', hintAudio: 'hint_processed_boundary' }
          ]
        }
      },

      // ---- Gist read: the whole article, silent first (B3.3) ----
      {
        id: 'scr_gist', type: 'ajyal_reader', stage_id: 'stage_3_gist', pathType: 'core', objective_id: O(1),
        badge: 'While reading • First read', title: 'Read for the main ideas',
        cue: 'Read each part quickly, then choose its main idea.',
        guideIntro: 'Read each part quickly and silently. Then choose its main idea. You can listen to the part after you answer.',
        guideAudio: 'guide_scr_gist',
        readerConfig: Object.assign({}, READER, {
          sections: [
            part('p1', [{
              id: 'g1', kind: 'mcq', stageTag: 'Main idea', prompt: 'What is part 1 mainly about?', evidenceId: 'p1s4',
              options: [
                { text: 'How exercise helps body and brain', isCorrect: true, feedback: 'Yes. Every sentence links activity to health.' },
                { text: 'How many hours teens spend on screens', isCorrect: false, misconception: 'ERR_DETAIL_AS_MAIN', hint: 'Screens appear in the last sentence only. What do most sentences talk about?' },
                { text: 'Why cycling is better than swimming', isCorrect: false, misconception: 'ERR_EXAMPLE_AS_MAIN', hint: 'Cycling and swimming are examples in one sentence. Does the part compare them?' }
              ]
            }]),
            part('p2', [{
              id: 'g2', kind: 'mcq', stageTag: 'Main idea', prompt: 'What is part 2 mainly about?', evidenceId: 'p2s4',
              options: [
                { text: 'How food and sleep affect health', isCorrect: true, feedback: 'Yes. Food first, then sleep, and both affect school.' },
                { text: 'Which drinks have too much caffeine', isCorrect: false, misconception: 'ERR_DETAIL_AS_MAIN', hint: 'Drinks are in one list. What two big topics does this part cover?' },
                { text: 'How many hours teenagers should sleep', isCorrect: false, misconception: 'ERR_DETAIL_AS_MAIN', hint: 'Sleep hours are one detail. Does the part also talk about food?' }
              ]
            }]),
            part('p3', [{
              id: 'g3', kind: 'mcq', stageTag: 'Main idea', prompt: 'What is part 3 mainly about?', evidenceId: 'p3s4',
              options: [
                { text: 'How mind and friends affect health', isCorrect: true, feedback: 'Yes. Mindfulness, friends and family, and what we take in.' },
                { text: 'How to do yoga and slow breathing', isCorrect: false, misconception: 'ERR_EXAMPLE_AS_MAIN', hint: 'Yoga is one form in a list. Does the part teach you how to do it?' },
                { text: 'Why schools now run wellness programs', isCorrect: false, misconception: 'ERR_TOO_NARROW', hint: 'Schools appear in the first sentence only. What does the rest of the part talk about?' }
              ]
            }])
          ]
        })
      },
      {
        id: 'scr_summary_p1', type: 'mcq', stage_id: 'stage_3_gist', pathType: 'core', objective_id: O(1),
        badge: 'After the first read', title: 'Sum up part 1',
        cue: 'Choose the sentence that sums up part 1.',
        guideIntro: 'The book asks for one sentence that sums up part 1. Choose the sentence that covers the whole part, not one example.',
        guideAudio: 'guide_scr_summary_p1',
        prompt: 'Which sentence sums up part 1 best?',
        options: [
          { text: 'Daily exercise helps teens’ bodies and minds, but most do not get enough.', isCorrect: true, feedback: 'Yes. It covers the benefits and the study.' },
          { text: 'Teenagers should cycle or swim to school instead of taking the school bus.', isCorrect: false, misconception: 'ERR_SUMMARY_DETAIL', hint: 'Cycling is one example. Does your choice cover the study at the end too?' },
          { text: 'Most teenagers around the world now exercise for sixty minutes every day.', isCorrect: false, misconception: 'ERR_SUMMARY_DISTORT', hint: 'Check the last sentence. Do most teenagers meet the target, or fail to?' }
        ]
      },

      // ---- Detail reads (B3.3, B3.5) ----
      {
        id: 'scr_read_p1', type: 'ajyal_reader', stage_id: 'stage_4_while', pathType: 'core', objective_id: O(2),
        badge: 'While reading • Part 1', title: 'Find details in part 1',
        cue: 'Read part 1 again and answer each question.',
        guideIntro: 'Read part 1 again, more slowly. Answer each question, and tap the sentence in the text when you are asked.',
        guideAudio: 'guide_scr_read_p1',
        readerConfig: Object.assign({}, READER, {
          sections: [part('p1', [
            {
              id: 'd1a', kind: 'tap_evidence', stageTag: 'Tap the evidence',
              prompt: 'Tap the sentence that names three activities that count.', evidenceId: 'p1s3',
              feedback: 'Yes. Cycling to school, swimming and a brisk walk all count.',
              hint: 'Look for the words such as. They come before a list.'
            },
            {
              id: 'd1b', kind: 'mcq', stageTag: 'What does it refer to?', evidenceId: 'p1s1',
              prompt: 'In “This doesn’t necessarily mean competitive sport”, what does This refer to?',
              options: [
                { text: 'At least 60 minutes of activity a day', isCorrect: true, feedback: 'Yes. This points back to the 60 minutes in the sentence before.' },
                { text: 'The release of endorphins in the brain', isCorrect: false, misconception: 'ERR_REF_FORWARD', hint: 'This points back, not forward. Read the sentence just before it.' },
                { text: 'The health experts who give the advice', isCorrect: false, misconception: 'ERR_REF_NEAREST_NOUN', hint: 'Can experts mean a sport? Look for an activity, not people.' }
              ]
            },
            {
              id: 'd1c', kind: 'mcq', stageTag: 'Detail', evidenceId: 'p1s4',
              prompt: 'What does exercise do to the brain?',
              options: [
                { text: 'It releases chemicals that lower stress and lift mood.', isCorrect: true, feedback: 'Yes. Endorphins lower stress and boost mood.' },
                { text: 'It makes the brain need many more hours of sleep at night.', isCorrect: false, misconception: 'ERR_WRONG_LINK', hint: 'Sleep comes later, for the body. Which sentence names the brain?' },
                { text: 'It makes teenagers more competitive in sport and at school.', isCorrect: false, misconception: 'ERR_WORLD_KNOWLEDGE', hint: 'Is that in the text? Find the sentence with the word brain.' }
              ]
            }
          ])]
        })
      },
      {
        id: 'scr_read_p2', type: 'ajyal_reader', stage_id: 'stage_4_while', pathType: 'core', objective_id: O(2),
        badge: 'While reading • Part 2', title: 'Find details in part 2',
        cue: 'Read part 2 again and answer each question.',
        guideIntro: 'Read part 2 again, more slowly. Answer each question, and tap the sentence in the text when you are asked.',
        guideAudio: 'guide_scr_read_p2',
        readerConfig: Object.assign({}, READER, {
          sections: [part('p2', [
            {
              id: 'd2a', kind: 'mcq', stageTag: 'What does it refer to?', evidenceId: 'p2s3',
              prompt: 'In “…mood changes, all of which affect academic performance”, what does which refer to?',
              options: [
                { text: 'Fatigue, difficulty concentrating and mood changes', isCorrect: true, feedback: 'Yes. All three problems affect schoolwork.' },
                { text: 'Fruits, vegetables, whole grains and lean proteins', isCorrect: false, misconception: 'ERR_REF_FAR', hint: 'Which points to the nearest list. What does poor nutrition cause?' },
                { text: 'Processed foods, too much sugar and caffeine drinks', isCorrect: false, misconception: 'ERR_REF_WRONG_LIST', hint: 'Those foods are in the sentence before. Which list comes just before all of which?' }
              ]
            },
            {
              id: 'd2b', kind: 'tap_evidence', stageTag: 'Tap the evidence',
              prompt: 'Tap the sentence that says how long teenagers should sleep.', evidenceId: 'p2s5',
              feedback: 'Yes. Teenagers need eight to ten hours a night.',
              hint: 'Look for the hours teenagers need, not the hours some of them slept.'
            },
            {
              id: 'd2c', kind: 'mcq', stageTag: 'Detail', evidenceId: 'p2s7',
              prompt: 'Which habit improves sleep quality?',
              options: [
                { text: 'No screens for an hour before bed', isCorrect: true, feedback: 'Yes. A bedtime routine without screens improves sleep.' },
                { text: 'Going to bed after midnight at weekends', isCorrect: false, misconception: 'ERR_INVENTED_DETAIL', hint: 'Find the words bedtime routine. What does the text say to avoid?' },
                { text: 'A big meal just before sleeping', isCorrect: false, misconception: 'ERR_WORLD_KNOWLEDGE', hint: 'Is food in the sleep sentences? Read the last sentence of part 2.' }
              ]
            }
          ], 'assets/fact_sleep_clock.svg')]
        })
      },

      // ---- Discovery: why the writer mentions a detail (G.12, Ladder 2) ----
      {
        id: 'scr_ladder_function', type: 'ccq_ladder', stage_id: 'stage_4_discover', pathType: 'core', objective_id: O(4),
        badge: 'Discover • Why this detail?', title: 'Why mention cycling?',
        cue: 'Answer each question to build the idea.',
        guideIntro: 'Why does the writer mention cycling, swimming and walking? Answer each short question. Your answers build the idea, step by step.',
        guideAudio: 'guide_scr_ladder_function',
        textIds: ['p1s1', 'p1s2', 'p1s3'],
        rungs: [
          {
            id: 'lf1', rung: 'anchor', question: 'What do experts say teenagers need every day?', questionAudio: 'ccq_lf1', evidenceId: 'p1s1',
            crumb: 'Teenagers need 60 minutes of activity a day.',
            options: [
              { text: '60 minutes of activity', isCorrect: true, feedback: 'Right. At least 60 minutes of physical activity.' },
              { text: 'a competitive sport', isCorrect: false, misconception: 'ERR_FUNCTION_SPORT', hint: 'Read the first sentence. Does it say sport, or physical activity?', hintAudio: 'hint_lf1' }
            ]
          },
          {
            id: 'lf2', rung: 'contrast', question: 'Does that activity have to be a competitive sport?', questionAudio: 'ccq_lf2', evidenceId: 'p1s2',
            crumb: 'It does not have to be sport.',
            options: [
              { text: 'No', isCorrect: true, feedback: 'Right. The next sentence says it doesn’t necessarily mean sport.' },
              { text: 'Yes', isCorrect: false, misconception: 'ERR_MISREAD_NEGATION', hint: 'Read the sentence that starts with This. What does doesn’t necessarily mean tell you?', hintAudio: 'hint_lf2' }
            ]
          },
          {
            id: 'lf3', rung: 'bridge', question: 'The words such as tell us the activities are…', questionAudio: 'ccq_lf3', evidenceId: 'p1s3',
            crumb: 'Such as brings examples.',
            options: [
              { text: 'examples', isCorrect: true, feedback: 'Right. Such as introduces examples.' },
              { text: 'reasons', isCorrect: false, misconception: 'ERR_FUNCTION_EVIDENCE', hint: 'Reasons answer why. Do these three activities explain why, or show what counts?', hintAudio: 'hint_lf3' }
            ]
          },
          {
            id: 'lf4', rung: 'lock', question: 'So the writer mentions them to show that…', questionAudio: 'ccq_lf4',
            crumb: 'Everyday activity counts too.',
            options: [
              { text: 'everyday activity counts too', isCorrect: true, feedback: 'Yes. Ordinary activity counts towards the daily target.' },
              { text: 'teenagers like swimming', isCorrect: false, misconception: 'ERR_FUNCTION_TOPIC', hint: 'Does the text tell us what teenagers like? Why would the writer choose ordinary activities?', hintAudio: 'hint_lf4' }
            ]
          }
        ],
        rule: '60 minutes a day → not only sport → such as brings examples → everyday activity counts.',
        ruleAudio: 'rule_lf'
      },
      {
        id: 'scr_who_purpose', type: 'mcq', stage_id: 'stage_4_practice', pathType: 'core', objective_id: O(4),
        badge: 'Practice • The writer’s purpose', title: 'Why mention the study?',
        cue: 'Choose why the writer mentions the study.',
        guideIntro: 'Part 1 gives the benefits of exercise, then a big study. Choose why the writer mentions the study straight after the benefits.',
        guideAudio: 'guide_scr_who_purpose',
        prompt: 'Why does the writer mention the landmark study straight after the benefits?',
        options: [
          { text: 'To show a gap between what helps teenagers and what they do', isCorrect: true, feedback: 'Yes. Despite turns the idea: the benefits are clear, but most fail.' },
          { text: 'To give one more benefit that regular exercise brings to teenagers', isCorrect: false, misconception: 'ERR_FUNCTION_ADD', hint: 'Look at the word Despite. Does it add more of the same, or turn the idea?' },
          { text: 'To prove that most teenagers around the world dislike sport', isCorrect: false, misconception: 'ERR_OVER_INFERENCE', hint: 'The text gives a reason for the low numbers. Is it dislike, or something else?' }
        ]
      },

      /* ================= MISSION 2 — THINK WITH THE TEXT ================= */
      {
        id: 'scr_review', type: 'mcq', stage_id: 'stage_5_review', pathType: 'core', objective_id: O(2),
        badge: 'Mission 2 • Quick look back', title: 'A quick look back',
        cue: 'Choose the answer from part 2.',
        guideIntro: 'Welcome back. Here is a quick look back at part 2 before we go on. Choose what the sleep study found.',
        guideAudio: 'guide_scr_review',
        prompt: 'Teenagers who slept fewer than seven hours a night were more likely to report…',
        options: [
          { text: 'anxiety and depression', isCorrect: true, feedback: 'Yes. Less sleep, more anxiety and depression.' },
          { text: 'better concentration at school', isCorrect: false, misconception: 'ERR_DETAIL_SWAP', hint: 'Concentration was about exercise. What did the sleep study find?' },
          { text: 'more energy in the morning', isCorrect: false, misconception: 'ERR_WORLD_KNOWLEDGE', hint: 'Is that in part 2? Find the journal Sleep Medicine.' }
        ]
      },

      // ---- Discovery: True, False or Not Given (G.12, Ladder 1) ----
      {
        id: 'scr_ladder_tfng', type: 'ccq_ladder', stage_id: 'stage_5_discover', pathType: 'core', objective_id: O(3),
        badge: 'Discover • True, False or Not Given', title: 'Three kinds of answer',
        cue: 'Answer each question to build the rule.',
        guideIntro: 'True, false or not given? Answer each short question about the text. Your answers build the rule, step by step.',
        guideAudio: 'guide_scr_ladder_tfng',
        textIds: ['p1s1', 'p1s2', 'p1s3', 'p1s4', 'p1s5', 'p1s6', 'p2s1', 'p2s2', 'p2s3', 'p2s4', 'p2s5', 'p2s6', 'p2s7', 'p3s1', 'p3s2', 'p3s3', 'p3s4', 'p3s5', 'p3s6'],
        rungs: [
          {
            id: 'lt1', rung: 'anchor', statement: 'Teenagers need eight to ten hours of sleep a night.', statementAudio: 'stmt_lt1',
            question: 'Does the text say the same thing, in other words?', questionAudio: 'ccq_lt1', evidenceId: 'p2s5',
            crumb: 'Same idea in other words → True',
            options: [
              { text: 'Yes', isCorrect: true, feedback: 'Right. Need and require mean the same here.' },
              { text: 'No', isCorrect: false, misconception: 'ERR_PARAPHRASE_MISS', hint: 'Need and require are different words. Do they mean the same here?', hintAudio: 'hint_lt1' }
            ]
          },
          {
            id: 'lt2', rung: 'contrast', statement: 'Most teenagers worldwide do enough exercise every day.', statementAudio: 'stmt_lt2',
            question: 'Does the text agree, or say the opposite?', questionAudio: 'ccq_lt2', evidenceId: 'p1s6',
            crumb: 'Opposite idea → False',
            options: [
              { text: 'It says the opposite', isCorrect: true, feedback: 'Right. More than 80% fail to meet the levels.' },
              { text: 'It agrees', isCorrect: false, misconception: 'ERR_KEYWORD_MATCH', hint: 'The words teenagers and worldwide match. Read on: do they meet the levels, or fail to?', hintAudio: 'hint_lt2' }
            ]
          },
          {
            id: 'lt3', rung: 'bridge', statement: 'Boys exercise more than girls.', statementAudio: 'stmt_lt3',
            question: 'Find the sentence about boys and girls. Is there one?', questionAudio: 'ccq_lt3',
            crumb: 'No sentence about it at all',
            options: [
              { text: 'There is none', isCorrect: true, feedback: 'Right. The text never compares boys and girls.' },
              { text: 'There is one', isCorrect: false, misconception: 'ERR_WORLD_KNOWLEDGE', hint: 'Is that in the article, or something you have heard? Search the text for boys or girls.', hintAudio: 'hint_lt3' }
            ]
          },
          {
            id: 'lt4', rung: 'lock', question: 'When the text says nothing about it, the answer is…', questionAudio: 'ccq_lt4',
            crumb: 'No sentence → Not Given',
            options: [
              { text: 'Not Given', isCorrect: true, feedback: 'Yes. No sentence at all means Not Given.' },
              { text: 'False', isCorrect: false, misconception: 'ERR_NG_AS_FALSE', hint: 'What did you find when you searched the text for boys or girls?', hintAudio: 'hint_lt4' }
            ]
          }
        ],
        rule: 'True: the text says it · False: the text says the opposite · Not Given: the text says nothing.',
        ruleAudio: 'rule_lt',
        example: {
          label: 'The book’s first statement, done for you',
          statement: 'Teenagers are advised to exercise daily, even if only for a short time.',
          answer: 'False',
          why: 'Health experts recommend that teenagers do at least 60 minutes of moderate to hard physical activity every day.'
        }
      },
      {
        id: 'scr_tfng', type: 'ajyal_reader', stage_id: 'stage_5_practice', pathType: 'core', objective_id: O(3),
        badge: 'Practice • True, False or Not Given', title: 'True, false or not given?',
        cue: 'Read each statement and choose True, False or Not Given.',
        guideIntro: 'Read each statement from the book. Choose True, False or Not Given, then tap the sentence that decides it.',
        guideAudio: 'guide_scr_tfng',
        readerConfig: Object.assign({}, READER, {
          sections: [
            part('p1', [
              {
                id: 'tf2', kind: 'mcq', stageTag: 'True, False or Not Given', fixedOrder: true,
                prompt: 'Teenagers who exercise regularly tend to concentrate better at school.',
                options: TFNG('True', {
                  False: { misconception: 'ERR_PARAPHRASE_MISS', hint: 'Read the sentence that starts with Furthermore. Is higher concentration the opposite idea?' },
                  'Not Given': { misconception: 'ERR_PARAPHRASE_MISS', hint: 'The words are different, but is the idea there? Read the sentence that starts with Furthermore.' }
                }).map((o) => (o.isCorrect ? Object.assign(o, { feedback: 'Yes. Higher concentration during school hours says the same.' }) : o))
              },
              { id: 'tf2e', kind: 'tap_evidence', stageTag: 'Tap the evidence', prompt: 'Tap the sentence that decides it.', evidenceId: 'p1s5', feedback: 'Yes. This sentence says the same thing in other words.', hint: 'Find the sentence about concentration during school hours.' },
              {
                id: 'tf3', kind: 'mcq', stageTag: 'True, False or Not Given', fixedOrder: true,
                prompt: 'According to the WHO, most teenagers worldwide meet the recommended activity levels.',
                options: TFNG('False', {
                  True: { misconception: 'ERR_KEYWORD_MATCH', hint: 'WHO and worldwide match the text. Do teenagers meet the levels, or fail to?' },
                  'Not Given': { misconception: 'ERR_FALSE_AS_NG', hint: 'There is a sentence about this study. What does it say about meeting the levels?' }
                }).map((o) => (o.isCorrect ? Object.assign(o, { feedback: 'Yes. More than 80% fail to meet them: the opposite.' }) : o))
              },
              { id: 'tf3e', kind: 'tap_evidence', stageTag: 'Tap the evidence', prompt: 'Tap the sentence that decides it.', evidenceId: 'p1s6', feedback: 'Yes. This sentence says the opposite of the statement.', hint: 'Find the sentence with the study and the number of teenagers.' }
            ]),
            part('p2', [
              {
                id: 'tf4', kind: 'mcq', stageTag: 'True, False or Not Given', fixedOrder: true,
                prompt: 'Sleep has little connection to emotional wellbeing in teenagers.',
                options: TFNG('False', {
                  True: { misconception: 'ERR_KEYWORD_MATCH', hint: 'Find the sleep sentences. Do they link sleep to emotions, or not?' },
                  'Not Given': { misconception: 'ERR_FALSE_AS_NG', hint: 'Two sentences link sleep to feelings. Read about emotional control and anxiety.' }
                }).map((o) => (o.isCorrect ? Object.assign(o, { feedback: 'Yes. Less sleep is linked to anxiety and depression.' }) : o))
              },
              { id: 'tf4e', kind: 'tap_evidence', stageTag: 'Tap the evidence', prompt: 'Tap the study that links less sleep to anxiety.', evidenceId: 'p2s6', feedback: 'Yes. This study links little sleep to anxiety and depression.', hint: 'Find the journal Sleep Medicine.' },
              {
                id: 'tfng', kind: 'mcq', stageTag: 'True, False or Not Given', fixedOrder: true,
                prompt: 'Teenagers in Egypt sleep fewer hours than teenagers in the USA.',
                options: TFNG('Not Given', {
                  True: { misconception: 'ERR_WORLD_KNOWLEDGE', hint: 'Does the text name Egypt or the USA? Answer from the text, not from what you think.' },
                  False: { misconception: 'ERR_NG_AS_FALSE', hint: 'Look for a sentence about these two countries. Is there any sentence at all?' }
                }).map((o) => (o.isCorrect ? Object.assign(o, { feedback: 'Yes. No sentence compares the two countries.' }) : o))
              },
              {
                id: 'tfng2', kind: 'mcq', stageTag: 'Not Given', prompt: 'What would the text need to say for us to decide?',
                options: [
                  { text: 'A comparison of sleep hours in the two countries', isCorrect: true, feedback: 'Yes. Without that sentence, the answer stays Not Given.' },
                  { text: 'The number of hours of sleep that teenagers need', isCorrect: false, misconception: 'ERR_NG_REASON_GIVEN', hint: 'The text gives that already. What is missing to compare Egypt and the USA?' },
                  { text: 'How little sleep affects teenagers’ mood and feelings', isCorrect: false, misconception: 'ERR_NG_REASON_GIVEN', hint: 'The text gives that too. What would let us compare two countries?' }
                ]
              }
            ], 'assets/fact_sleep_clock.svg'),
            part('p3', [
              {
                id: 'tf5', kind: 'mcq', stageTag: 'True, False or Not Given', fixedOrder: true,
                prompt: 'Mindful consumption only refers to food choices.',
                options: TFNG('False', {
                  True: { misconception: 'ERR_KEYWORD_MATCH', hint: 'Consume makes us think of food. Read to the end: what else do we absorb?' },
                  'Not Given': { misconception: 'ERR_FALSE_AS_NG', hint: 'The last sentence talks about this. Does it say only food?' }
                }).map((o) => (o.isCorrect ? Object.assign(o, { feedback: 'Yes. It also means media, products and information.' }) : o))
              },
              { id: 'tf5e', kind: 'tap_evidence', stageTag: 'Tap the evidence', prompt: 'Tap the sentence that decides it.', evidenceId: 'p3s6', feedback: 'Yes. Not only what we eat, but also media and products.', hint: 'Find the sentence about what psychologists advise.' }
            ], 'assets/fact_timeline.svg')
          ]
        })
      },

      // ---- Vocabulary from context (R.VOCINFER) and in use (B2.5) ----
      {
        id: 'scr_context_words', type: 'ajyal_reader', stage_id: 'stage_5_vocab', pathType: 'core', objective_id: O(5),
        badge: 'Vocabulary from context', title: 'Work out three words',
        cue: 'Read the sentence and choose what the word means.',
        guideIntro: 'Three more words are in bold in your book. Read the sentence around each one and choose what it means.',
        guideAudio: 'guide_scr_context_words',
        readerConfig: Object.assign({}, READER, {
          sections: [
            part('p2', [
              {
                id: 'v1', kind: 'mcq', stageTag: 'Word from context', evidenceId: 'p2s2',
                prompt: 'Nutritionists advise that teenagers consume… What is a nutritionist?',
                options: [
                  { text: 'An expert who advises on what to eat', isCorrect: true, feedback: 'Yes. Nutritionists advise on food.' },
                  { text: 'A cook who works in a busy restaurant', isCorrect: false, misconception: 'ERR_VOCAB_WRONG_FIELD', hint: 'In the sentence, do nutritionists cook, or advise?' },
                  { text: 'A shop that sells fresh and healthy food', isCorrect: false, misconception: 'ERR_VOCAB_PERSON_THING', hint: 'The ending -ist names a person. Who advises in the sentence?' }
                ]
              },
              {
                id: 'v2', kind: 'mcq', stageTag: 'Word from context', evidenceId: 'p2s4',
                prompt: 'Sleep is equally important, but it is often underestimated. What does underestimated mean?',
                options: [
                  { text: 'Not valued enough', isCorrect: true, feedback: 'Yes. Sleep is important, but people do not value it enough.' },
                  { text: 'Measured very carefully', isCorrect: false, misconception: 'ERR_FALSE_FRIEND_ESTIMATE', hint: 'Read but before it: important, but… Is sleep given enough value?' },
                  { text: 'Talked about too much', isCorrect: false, misconception: 'ERR_PREFIX_UNDER', hint: 'Under- means too little. Too little of what?' }
                ]
              }
            ]),
            part('p3', [
              {
                id: 'v3', kind: 'mcq', stageTag: 'Word from context', evidenceId: 'p3s3',
                prompt: '…leads to measurable reductions in stress hormones. What does measurable mean?',
                options: [
                  { text: 'Able to be counted', isCorrect: true, feedback: 'Yes. Studies could count the change.' },
                  { text: 'Very large in size', isCorrect: false, misconception: 'ERR_VOCAB_SIZE', hint: 'Studies counted the hormones. Is the point size, or that it can be counted?' },
                  { text: 'Too small to notice', isCorrect: false, misconception: 'ERR_VOCAB_OPPOSITE', hint: 'The ending -able means it can be done. Can these changes be measured?' }
                ]
              }
            ])
          ]
        })
      },
      {
        id: 'scr_type_sedentary', type: 'check', stage_id: 'stage_5_vocab', pathType: 'core', objective_id: O(5),
        badge: 'Practice • Use the word', title: 'Use a new word',
        cue: 'Type the missing word.',
        guideIntro: 'Karim spends six hours a day on the sofa. Type the missing word that describes his lifestyle.',
        guideAudio: 'guide_scr_type_sedentary',
        item: {
          kind: 'type',
          full: 'Karim spends six hours a day on the sofa. His doctor says his lifestyle is too sedentary.',
          before: 'Karim spends six hours a day on the sofa. His doctor says his lifestyle is too',
          after: '.',
          answer: 'sedentary',
          misconception: 'ERR_VOCAB_RECALL',
          hint: 'Think of the word for a day with very little movement.',
          feedback: 'Yes. A sedentary lifestyle has very little movement.',
          modelAudio: 'model_sedentary',
          wrong: [
            { text: 'processed', misconception: 'ERR_VOCAB_COLLOCATION', hint: 'Processed describes food. Which word describes a life with little movement?' },
            { text: 'mindful', misconception: 'ERR_VOCAB_MEANING', hint: 'Mindful is about attention. Is Karim’s problem attention, or movement?' }
          ]
        }
      },

      // ---- After reading: inference (B3.4) ----
      {
        id: 'scr_infer', type: 'mcq', stage_id: 'stage_6_after', pathType: 'core', objective_id: O(4),
        badge: 'After reading • Infer', title: 'What does the writer mean?',
        cue: 'Choose what the last sentence of part 3 suggests.',
        guideIntro: 'The last sentence asks us to be conscious of what we absorb. Choose why psychologists might call mindful consumption an important skill.',
        guideAudio: 'guide_scr_infer',
        prompt: 'Why might psychologists call mindful consumption an important skill?',
        options: [
          { text: 'What we read, watch and buy each day affects our well-being too.', isCorrect: true, feedback: 'Yes. We absorb media, products and information, not only food.' },
          { text: 'Eating less food every day makes everyone much healthier.', isCorrect: false, misconception: 'ERR_KEYWORD_MATCH', hint: 'Consume makes us think of food. What else does the last sentence say we take in?' },
          { text: 'Psychologists want everyone to buy far fewer products and devices.', isCorrect: false, misconception: 'ERR_OVER_INFERENCE', hint: 'Does the text say what psychologists want people to buy? Stay with the last sentence.' }
        ]
      },

      // ---- Speaking: model, controlled, purposeful (B5.1–B5.3) ----
      {
        id: 'scr_jre_build', type: 'check', stage_id: 'stage_6_speaking', pathType: 'core', objective_id: O(6),
        badge: 'Speaking • Build an answer', title: 'Claim, reason, evidence',
        cue: 'Build the answer: claim, reason, evidence.',
        guideIntro: 'Which habit matters most? Build a strong answer in three parts: your claim, your reason, then evidence from the text.',
        guideAudio: 'guide_scr_jre_build',
        item: {
          kind: 'build',
          prompt: 'Use the frames: I believe… · This is because… · The text shows that…',
          full: 'I believe sleep is the most important habit. This is because it supports the brain and emotions. The text shows that teenagers who sleep less report more anxiety.',
          tiles: [
            'This is because it supports the brain and emotions.',
            'Many teenagers enjoy staying up late.',
            'I believe sleep is the most important habit.',
            'The text shows that teenagers who sleep less report more anxiety.'
          ],
          target: [
            'I believe sleep is the most important habit.',
            'This is because it supports the brain and emotions.',
            'The text shows that teenagers who sleep less report more anxiety.'
          ],
          traps: { 'Many teenagers enjoy staying up late.': 'ERR_EVIDENCE_NOT_IN_TEXT' },
          hints: {
            ERR_EVIDENCE_NOT_IN_TEXT: 'Is that sentence in the article? Evidence must come from the text.',
            ERR_WORD_ORDER: 'Start with your opinion. What does the reason explain?',
            ERR_INCOMPLETE: 'A full answer has three parts: claim, reason and evidence.'
          },
          feedback: 'Yes. Claim, then reason, then evidence from the text.',
          modelAudio: 'model_jre_sleep'
        }
      },
      {
        id: 'scr_speak_jre', type: 'speak', stage_id: 'stage_6_speaking', pathType: 'core', objective_id: O(6),
        badge: 'Speaking • Say it', title: 'Say the model answer',
        cue: 'Listen three times, then record each sentence.',
        guideIntro: 'Listen to the teacher three times, then record each sentence. Stress the key words: believe, because and shows.',
        guideAudio: 'guide_scr_speak_jre',
        listenTimes: 3,
        items: [
          {
            text: 'I believe sleep is the most important habit.', audio: 'speak_jre_1', keyWords: ['believe', 'sleep', 'important'],
            stressWords: [{ text: 'I' }, { text: 'believe', strong: true }, { text: 'sleep', strong: true }, { text: 'is the most' }, { text: 'important', strong: true }, { text: 'habit.' }],
            stressTip: 'Stress believe, sleep and important.'
          },
          {
            text: 'This is because it supports the brain and emotions.', audio: 'speak_jre_2', keyWords: ['because', 'brain', 'emotions'],
            stressWords: [{ text: 'This is' }, { text: 'because', strong: true }, { text: 'it supports the' }, { text: 'brain', strong: true }, { text: 'and' }, { text: 'emotions.', strong: true }],
            stressTip: 'Stress because, brain and emotions.'
          },
          {
            text: 'The text shows that teenagers who sleep less report more anxiety.', audio: 'speak_jre_3', keyWords: ['shows', 'sleep', 'anxiety'],
            stressWords: [{ text: 'The text' }, { text: 'shows', strong: true }, { text: 'that teenagers who' }, { text: 'sleep less', strong: true }, { text: 'report more' }, { text: 'anxiety.', strong: true }],
            stressTip: 'Stress shows, sleep less and anxiety.'
          }
        ]
      },
      {
        id: 'scr_jre_talk', type: 'jre_talk', stage_id: 'stage_6_speaking', pathType: 'core', objective_id: O(6),
        badge: 'Speaking • Your view', title: 'Which habit matters most?',
        cue: 'Choose a habit, then give your view aloud.',
        guideIntro: 'Which habit is most important for teenagers today? Choose a habit, a reason and a sentence from the text. Then give your view aloud to a classmate who disagrees.',
        guideAudio: 'guide_scr_jre_talk',
        question: 'Which of the habits do you think is most important for teenagers today?',
        taskLines: {
          habit: 'Choose the habit you think matters most.',
          reason: 'Choose a reason for your choice.',
          evidence: 'Tap a sentence in the text that proves it.',
          record: 'Record your answer for your classmate.',
          check: 'Tick what your answer did.'
        },
        habits: [
          { id: 'exercise', label: 'Exercise', reasons: ['it lowers stress and lifts our mood', 'it helps us sleep well and concentrate'], lines: ['p1s4', 'p1s5'], rival: 'sleep' },
          { id: 'food', label: 'Healthy food', reasons: ['it is the base of physical and mental well-being', 'poor food makes us tired and moody'], lines: ['p2s1', 'p2s3'], rival: 'exercise' },
          { id: 'sleep', label: 'Sleep', reasons: ['it supports the brain and emotions', 'too little sleep is linked to anxiety'], lines: ['p2s5', 'p2s6'], rival: 'exercise' },
          { id: 'mind', label: 'Mindfulness', reasons: ['it lowers stress over a few weeks', 'it keeps our attention on the present'], lines: ['p3s2', 'p3s3'], rival: 'food' },
          { id: 'others', label: 'Time with others', reasons: ['it reduces loneliness', 'it builds the strength to cope'], lines: ['p3s5'], rival: 'sleep' }
        ],
        textIds: ['p1s4', 'p1s5', 'p2s1', 'p2s3', 'p2s5', 'p2s6', 'p3s2', 'p3s3', 'p3s5'],
        frames: ['I believe … is the most important habit.', 'This is because …', 'The text shows that …'],
        rivalLine: 'Your classmate thinks {rival} matters more. Give your view and answer them.',
        lineHint: 'That sentence is about another habit. Find a sentence about {habit}.',
        recordSeconds: 45,
        checklist: ['I gave my opinion: my claim.', 'I gave a reason for it.', 'I used a sentence from the text as evidence.']
      },

      // ---- Values (A1) ----
      {
        id: 'scr_value', type: 'value', stage_id: 'stage_6_value', pathType: 'core', objective_id: 'EB11.U1.READ.A1',
        badge: 'Values • Your choice', title: 'One more episode?',
        cue: 'Choose what you would do.',
        guideIntro: 'It is one o’clock at night, and you have a test tomorrow. Your friend messages you: one more episode? Choose what you would do.',
        guideAudio: 'guide_scr_value',
        image: 'assets/value_1am.jpg', imageAlt: 'A phone glowing in a dark bedroom at one o’clock at night',
        quote: 'It is 1 a.m., and you have a test tomorrow. Your friend messages: “One more episode?”',
        praise: 'Thank you for thinking it through.',
        choices: [
          { id: 'sleep', tag: 'A caring friend', title: 'Suggest that you both stop now and sleep.', response: 'Kind and wise. Sleep helps your brain and feelings, and your friend gets the same care.' },
          { id: 'coffee', tag: 'A quick fix', title: 'Watch one more, then drink strong coffee in the morning.', response: 'Think again: the text warns about high-caffeine drinks, and coffee cannot replace sleep.' },
          { id: 'scroll', tag: 'A silent scroller', title: 'Say nothing and keep scrolling on your phone.', response: 'Your friend still needs you. Screens before bed lower sleep quality for you both.' }
        ]
      },

      /* ================= FINAL CHECK (one try each, no hints: A5.3) ================= */
      {
        id: 'scr_fc1', type: 'mcq', stage_id: 'stage_7_mastery', pathType: 'mastery', objective_id: O(1), isMastery: true, maxAttempts: 1,
        badge: 'Final check', title: 'The main idea',
        cue: 'Choose the sentence that best sums up part 3.',
        guideIntro: 'This is the final check: one try for each question, and no hints. Choose the sentence that best sums up part 3.',
        guideAudio: 'guide_scr_fc1',
        prompt: 'Which sentence best sums up part 3?',
        options: [
          { text: 'Caring for mind, friends and what we take in protects health.', isCorrect: true },
          { text: 'Yoga is the best way for teenagers to reduce stress and feel calm.', isCorrect: false, misconception: 'ERR_EXAMPLE_AS_MAIN' },
          { text: 'Every school should teach mindfulness lessons to all of its students.', isCorrect: false, misconception: 'ERR_OVER_INFERENCE' },
          { text: 'Talking to friends online is just as good as meeting them face to face.', isCorrect: false, misconception: 'ERR_SUMMARY_DISTORT' }
        ]
      },
      {
        id: 'scr_fc2', type: 'mcq', stage_id: 'stage_7_mastery', pathType: 'mastery', objective_id: O(2), isMastery: true, maxAttempts: 1,
        badge: 'Final check', title: 'What does it refer to?',
        cue: 'Choose what can take many forms.',
        guideIntro: 'Part 3 says: mindfulness involves paying deliberate attention to the present moment, and can take many forms. Choose what can take many forms.',
        guideAudio: 'guide_scr_fc2',
        passage: passage('p3'),
        prompt: 'Look at the second sentence of part 3. What can take many forms?',
        options: [
          { text: 'mindfulness', isCorrect: true },
          { text: 'the present moment', isCorrect: false, misconception: 'ERR_REF_NEAREST_NOUN' },
          { text: 'deliberate attention', isCorrect: false, misconception: 'ERR_REF_OBJECT' },
          { text: 'wellness programs', isCorrect: false, misconception: 'ERR_REF_FAR' }
        ]
      },
      {
        id: 'scr_fc3', type: 'mcq', stage_id: 'stage_7_mastery', pathType: 'mastery', objective_id: O(2), isMastery: true, maxAttempts: 1, fixedOrder: true,
        badge: 'Final check', title: 'A detail from part 2',
        cue: 'Choose the missing word.',
        guideIntro: 'Here is a sentence from part 2 with one word missing. Read part 2 and choose the missing word.',
        guideAudio: 'guide_scr_fc3',
        passage: passage('p2'),
        prompt: 'Teenagers who slept fewer than ___ hours per night were more likely to report anxiety and depression.',
        options: [
          { text: 'seven', isCorrect: true },
          { text: 'eight', isCorrect: false, misconception: 'ERR_DETAIL_SWAP' },
          { text: 'ten', isCorrect: false, misconception: 'ERR_DETAIL_SWAP' }
        ]
      },
      {
        id: 'scr_fc4', type: 'mcq', stage_id: 'stage_7_mastery', pathType: 'mastery', objective_id: O(3), isMastery: true, maxAttempts: 1, fixedOrder: true,
        badge: 'Final check', title: 'True, false or not given?',
        cue: 'Choose True, False or Not Given.',
        guideIntro: 'Read the statement and think about part 3. Choose True, False or Not Given.',
        guideAudio: 'guide_scr_fc4',
        passage: passage('p3'),
        prompt: 'Ten minutes of mindfulness a day lowers stress hormones within one week.',
        options: TFNG('False', { True: { misconception: 'ERR_KEYWORD_MATCH' }, 'Not Given': { misconception: 'ERR_FALSE_AS_NG' } })
      },
      {
        id: 'scr_fc4e', type: 'mcq', stage_id: 'stage_7_mastery', pathType: 'mastery', objective_id: O(3), isMastery: true, maxAttempts: 1,
        badge: 'Final check', title: 'Show the sentence',
        cue: 'Choose the sentence that decides it.',
        guideIntro: 'Now show the evidence. Choose the sentence from part 3 that decides it.',
        guideAudio: 'guide_scr_fc4e',
        passage: passage('p3'),
        prompt: '“Ten minutes of mindfulness a day lowers stress hormones within one week.” Which sentence decides it?',
        options: [
          { text: 'Studies suggest that even ten minutes…', isCorrect: true },
          { text: 'Mindfulness involves paying deliberate…', isCorrect: false, misconception: 'ERR_EVIDENCE_TOPIC_ONLY' },
          { text: 'In recent years, mindfulness has moved…', isCorrect: false, misconception: 'ERR_EVIDENCE_TOPIC_ONLY' }
        ]
      },
      {
        id: 'scr_fc5', type: 'mcq', stage_id: 'stage_7_mastery', pathType: 'mastery', objective_id: O(3), isMastery: true, maxAttempts: 1, fixedOrder: true,
        badge: 'Final check', title: 'True, false or not given?',
        cue: 'Choose True, False or Not Given.',
        guideIntro: 'Read the next statement and think about the whole article. Choose True, False or Not Given.',
        guideAudio: 'guide_scr_fc5',
        passage: passage('p1', 'p2', 'p3'),
        prompt: 'Teenagers who eat processed foods sleep fewer hours.',
        options: TFNG('Not Given', { True: { misconception: 'ERR_KEYWORD_MATCH' }, False: { misconception: 'ERR_NG_AS_FALSE' } })
      },
      {
        id: 'scr_fc6', type: 'mcq', stage_id: 'stage_7_mastery', pathType: 'mastery', objective_id: O(4), isMastery: true, maxAttempts: 1,
        badge: 'Final check', title: 'Why this list?',
        cue: 'Choose why the writer gives this list.',
        guideIntro: 'Part 3 lists meditation, slow breathing exercises, yoga and sitting quietly. Choose why the writer gives this list.',
        guideAudio: 'guide_scr_fc6',
        prompt: 'Why does the writer list meditation, slow breathing exercises, yoga and sitting quietly?',
        options: [
          { text: 'To show the forms mindfulness can take', isCorrect: true },
          { text: 'To rank the best ways to relax after school', isCorrect: false, misconception: 'ERR_FUNCTION_RANK' },
          { text: 'To prove that mindfulness lowers stress hormones', isCorrect: false, misconception: 'ERR_FUNCTION_EVIDENCE' },
          { text: 'To show that mindfulness is only for specialists', isCorrect: false, misconception: 'ERR_SUMMARY_DISTORT' }
        ]
      },
      {
        id: 'scr_fc7', type: 'check', stage_id: 'stage_7_mastery', pathType: 'mastery', objective_id: O(5), isMastery: true, maxAttempts: 1,
        badge: 'Final check', title: 'Use a key word',
        cue: 'Type the missing word.',
        guideIntro: 'A health expert gave the swimming team some advice about food. Type the missing word.',
        guideAudio: 'guide_scr_fc7',
        item: {
          kind: 'type',
          full: 'A nutritionist told the swimming team to eat more vegetables and lean proteins.',
          before: 'A',
          after: 'told the swimming team to eat more vegetables and lean proteins.',
          answer: 'nutritionist',
          misconception: 'ERR_VOCAB_RECALL',
          wrong: [
            { text: 'nutrition', misconception: 'ERR_WORD_FORM' },
            { text: 'mindfulness', misconception: 'ERR_VOCAB_MEANING' }
          ]
        }
      },
      {
        id: 'scr_fc8', type: 'mcq', stage_id: 'stage_7_mastery', pathType: 'mastery', objective_id: O(5), isMastery: true, maxAttempts: 1,
        badge: 'Final check', title: 'A word in a new sentence',
        cue: 'Choose what the sentence means.',
        guideIntro: 'Read the sentence about a regular bedtime. Choose what the sentence means.',
        guideAudio: 'guide_scr_fc8',
        prompt: 'The value of a regular bedtime is often underestimated. This means people…',
        options: [
          { text: 'do not see how much it helps', isCorrect: true },
          { text: 'think it is much too hard to keep', isCorrect: false, misconception: 'ERR_VOCAB_GUESS' },
          { text: 'measure it very carefully each night', isCorrect: false, misconception: 'ERR_FALSE_FRIEND_ESTIMATE' },
          { text: 'talk about it too often', isCorrect: false, misconception: 'ERR_PREFIX_UNDER' }
        ]
      },
      {
        id: 'scr_fc9', type: 'check', stage_id: 'stage_7_mastery', pathType: 'mastery', objective_id: O(6), isMastery: true, maxAttempts: 1,
        badge: 'Final check', title: 'Your view on time with others',
        cue: 'Build the answer: claim, reason, evidence.',
        guideIntro: 'Last one. Build a three-part answer about time with others: your claim, your reason, then evidence from the text.',
        guideAudio: 'guide_scr_fc9',
        item: {
          kind: 'build',
          full: 'I believe time with others matters most. This is because it builds strength to cope. The text shows that face-to-face time reduces loneliness.',
          tiles: [
            'The text shows that face-to-face time reduces loneliness.',
            'I believe time with others matters most.',
            'Many people prefer to chat online.',
            'This is because it builds strength to cope.'
          ],
          target: [
            'I believe time with others matters most.',
            'This is because it builds strength to cope.',
            'The text shows that face-to-face time reduces loneliness.'
          ],
          traps: { 'Many people prefer to chat online.': 'ERR_EVIDENCE_NOT_IN_TEXT' }
        }
      },

      /* ================= GATE, RETEACH, SECOND CHECK, FINALE ================= */
      {
        id: 'scr_mastery_gate', type: 'mastery_gate', stage_id: 'stage_7_mastery', pathType: 'mastery',
        badge: 'Final check', title: 'Ready for your next step?',
        cue: 'Tap Check My Mission to see your next step.',
        guideIntro: 'You finished the final check. Tap Check My Mission to see your next step.',
        guideAudio: 'gate_intro',
        // 9 of 10, and every objective at least half right (PLAN §5, review round 1 F3)
        passThreshold: 9, objectiveMin: 0.5,
        text: {
          intro: 'You finished the final check. Tap Check My Mission to see your next step.',
          passTitle: 'Well done!', passBody: 'You showed every reading skill. Tap Continue.',
          almostTitle: 'Almost there!', almostBody: 'Let’s look at the six reading keys together, then try one more check.'
        },
        passAudio: 'gate_pass',
        remedialAudio: 'gate_remedial'
      },
      {
        id: 'scr_mastery_remedial', type: 'mastery_remedial', stage_id: 'stage_7_mastery', pathType: 'remedial', dynamicOnly: true,
        badge: 'Step-by-step review', title: 'Six reading keys',
        cue: 'Read the keys, then tap Check again.',
        guideIntro: 'Let’s look at the keys again. Read the key for each skill, then tap Check again for one more check.',
        text: { ready: 'Check again', readyDone: 'Ready. Tap Continue for one more check.' },
        guideAudio: 'guide_scr_mastery_remedial',
        steps: [
          { num: 1, cls: 'm-obj', title: 'Main idea, not one example', detail: 'The main idea covers the whole part, not one sentence.' },
          { num: 2, cls: 'm-obj', title: 'This and which point back', detail: 'Read the sentence just before, and find what fits.' },
          { num: 3, cls: 'm-obj', title: 'Opposite or not there', detail: 'Opposite sentence: False. No sentence at all: Not Given.' },
          { num: 4, cls: 'm-obj', title: 'Signal words show purpose', detail: 'Such as brings examples. Despite turns the idea.' },
          { num: 5, cls: 'm-obj', title: 'Clues around a new word', detail: 'Use but, -ist, -able and under- as clues.' },
          { num: 6, cls: 'm-obj', title: 'Claim, reason, evidence', detail: 'I believe… This is because… The text shows that…' }
        ]
      },
      {
        id: 'scr_mastery_recheck', type: 'mastery_recheck', stage_id: 'stage_7_mastery', pathType: 'remedial', dynamicOnly: true, objective_id: O(1),
        badge: 'Second check', title: 'One more check',
        cue: 'Choose the right answer.',
        guideIntro: 'One more check for each skill you missed. Choose the right answer.',
        guideAudio: 'recheck_guide',
        passAudio: 'recheck_pass', notYetAudio: 'recheck_not_yet',
        text: {
          pass: 'Well done. You used the reading keys. Tap Continue.',
          notYet: 'Good try. You worked hard today. Your teacher will help you practise the reading keys. Tap Continue.'
        },
        prompt: 'Which sentence sums up part 2 best?',
        options: [
          { text: 'Good food and sleep support health, mood and school.', isCorrect: true },
          { text: 'Teenagers should drink fewer high-caffeine drinks at night.', isCorrect: false, misconception: 'ERR_SUMMARY_DETAIL' },
          { text: 'Sleep matters much less than a balanced diet for teenagers.', isCorrect: false, misconception: 'ERR_SUMMARY_DISTORT' }
        ]
      },
      {
        id: 'scr_finale', type: 'finale', stage_id: 'stage_7_finale', pathType: 'mastery',
        badge: 'Mission complete', title: 'Mission complete',
        cue: 'Open Performance Tasks and Assessments, Lesson 2, next.',
        guideIntro: 'Well done. You read for the main ideas, found evidence and gave your view. Open Performance Tasks and Assessments, Lesson 2, next.',
        guideAudio: 'finale_celebrate', notYetAudio: 'finale_keep_going',
        sourceNote: 'Student Book pp. 21–25',
        workbook: { label: 'Next practice:', book: 'Performance Tasks and Assessments', task: 'Lesson 2, pages 4 and 5.' },
        canDoSummary: [
          'I can say what a part of an article is mainly about.',
          'I can find details and say what this and which refer to.',
          'I can decide True, False or Not Given and show the sentence.',
          'I can explain why the writer mentions an example or a fact.',
          'I can use seven new words about healthy living.',
          'I can give my view with a claim, a reason and evidence.'
        ]
      }
    ],

    // Boosters the player adds after a screen (A5.2): a False-or-Not-Given pair under 80 % on screens 13–14,
    // and a challenge when every first try on screens 12–17 was right
    adaptiveBoosters: {
      boost_tfng_a: {
        id: 'boost_tfng_a', type: 'mcq', stage_id: 'stage_5_practice', pathType: 'remedial', objective_id: O(3), fixedOrder: true,
        badge: 'Extra practice', title: 'One more statement',
        cue: 'Choose True, False or Not Given.',
        guideIntro: 'Here is one more pair to practise. Think about part 2. Choose True, False or Not Given.',
        guideAudio: 'guide_boost_tfng_a',
        prompt: 'Most teenagers get enough sleep every night.',
        options: TFNG('Not Given', {
          True: { misconception: 'ERR_WORLD_KNOWLEDGE', hint: 'Is that in the text, or something you have heard? Look for a sentence about most teenagers and sleep.' },
          False: { misconception: 'ERR_NG_AS_FALSE', hint: 'Look for a sentence that says the opposite. Does any sentence say how much most teenagers sleep?' }
        }).map((o) => (o.isCorrect ? Object.assign(o, { feedback: 'Yes. The text says what teenagers need, not what most get.' }) : o))
      },
      boost_tfng_b: {
        id: 'boost_tfng_b', type: 'mcq', stage_id: 'stage_5_practice', pathType: 'remedial', objective_id: O(3), fixedOrder: true,
        badge: 'Extra practice', title: 'And one more',
        cue: 'Choose True, False or Not Given.',
        guideIntro: 'Now the second statement of the pair. Think about part 2 again. Choose True, False or Not Given.',
        guideAudio: 'guide_boost_tfng_b',
        prompt: 'Poor nutrition has no effect on schoolwork.',
        options: TFNG('False', {
          True: { misconception: 'ERR_KEYWORD_MATCH', hint: 'Poor nutrition is in the text. Does it say no effect, or that it affects performance?' },
          'Not Given': { misconception: 'ERR_FALSE_AS_NG', hint: 'Part 2 has a sentence about poor nutrition. What does it say about school?' }
        }).map((o) => (o.isCorrect ? Object.assign(o, { feedback: 'Yes. Poor nutrition affects academic performance.' }) : o))
      },
      challenge_despite: {
        id: 'challenge_despite', type: 'mcq', stage_id: 'stage_6_after', pathType: 'challenge', objective_id: O(4), isHots: true,
        badge: 'Challenge', title: 'A word that turns the idea',
        cue: 'Choose the word that shows a surprising result.',
        guideIntro: 'A challenge for you. Read the sentence from part 1 again. Choose the word that shows the result is surprising after the benefits.',
        guideAudio: 'guide_challenge_despite',
        prompt: 'Despite these well-documented benefits, a landmark study found that more than 80% of teenagers fail to meet the levels, largely due to screen-based habits. Which word shows a surprising result?',
        options: [
          { text: 'Despite', isCorrect: true, feedback: 'Yes. Despite sets the result against the benefits.' },
          { text: 'Furthermore', isCorrect: false, misconception: 'ERR_CONNECTOR_ADD', hint: 'Furthermore adds more of the same. Which word turns the idea?' },
          { text: 'largely', isCorrect: false, misconception: 'ERR_CONNECTOR_DEGREE', hint: 'Largely tells us how much. Which word sets the result against the benefits?' }
        ]
      }
    },

    // Second check: one new item per objective (no hints: A5.3, C12)
    recheckBank: {
      'EB11.U1.READ.O1': {
        objective_id: O(1), prompt: 'Which sentence sums up part 2 best?',
        options: [
          { text: 'Good food and sleep support health, mood and school.', isCorrect: true },
          { text: 'Teenagers should drink fewer high-caffeine drinks at night.', isCorrect: false, misconception: 'ERR_SUMMARY_DETAIL' },
          { text: 'Sleep matters much less than a balanced diet for teenagers.', isCorrect: false, misconception: 'ERR_SUMMARY_DISTORT' }
        ]
      },
      'EB11.U1.READ.O2': {
        objective_id: O(2), prompt: 'Spending time with family face to face reduces loneliness. This also builds resilience. What does This refer to?',
        options: [
          { text: 'spending time with family', isCorrect: true },
          { text: 'the feeling of loneliness', isCorrect: false, misconception: 'ERR_REF_NEAREST_NOUN' },
          { text: 'screens and phones at home', isCorrect: false, misconception: 'ERR_REF_OUTSIDE' }
        ]
      },
      'EB11.U1.READ.O3': {
        objective_id: O(3), fixedOrder: true, prompt: 'Teenagers need less than six hours of sleep a night.',
        options: TFNG('False', { True: { misconception: 'ERR_KEYWORD_MATCH' }, 'Not Given': { misconception: 'ERR_FALSE_AS_NG' } })
      },
      'EB11.U1.READ.O4': {
        objective_id: O(4), prompt: 'Why does the writer add such as avoiding screens for one hour before sleeping?',
        options: [
          { text: 'To give an example of a routine', isCorrect: true },
          { text: 'To give a reason why teenagers sleep badly', isCorrect: false, misconception: 'ERR_FUNCTION_EVIDENCE' },
          { text: 'To show that every screen is dangerous', isCorrect: false, misconception: 'ERR_OVER_INFERENCE' }
        ]
      },
      'EB11.U1.READ.O5': {
        objective_id: O(5), prompt: 'After a month, the change in his sleep was measurable. This means the change…',
        options: [
          { text: 'could be counted', isCorrect: true },
          { text: 'was very large in size', isCorrect: false, misconception: 'ERR_VOCAB_SIZE' },
          { text: 'was too small to notice', isCorrect: false, misconception: 'ERR_VOCAB_OPPOSITE' }
        ]
      },
      'EB11.U1.READ.O6': {
        objective_id: O(6), prompt: 'Which sentence is good evidence for the claim that sleep matters most?',
        options: [
          { text: 'The text shows sleep helps the brain grow.', isCorrect: true },
          { text: 'Many of my friends go to bed very late.', isCorrect: false, misconception: 'ERR_EVIDENCE_NOT_IN_TEXT' },
          { text: 'I believe sleep is the most important habit.', isCorrect: false, misconception: 'ERR_CLAIM_AS_EVIDENCE' }
        ]
      }
    }
  };
})(window);
