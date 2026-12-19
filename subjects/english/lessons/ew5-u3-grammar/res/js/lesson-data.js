/**
 * Declarative Micro-Screen Blueprint (v3.0) — EW5 Unit 3 Grammar (PB p.43 + WB p.24/30)
 * - Responsive widescreen 1-focus / 1-question micro-screens (zero vertical scroll)
 * - Rich Pixar-style 3D illustrations + interactive hotspots
 * - True Flying + Letter-Morphing Active -> Passive Simulation Machine
 * - Embedded Situational Interactive Documentary Video (Authentic British studio audio + checkpoints)
 * - Adaptive Scaffolding Boosters + HOTS + Objective Telemetry (no on-screen scores; stars only on mastery)
 */
(function (global) {
  'use strict';

  global.LESSON_DATA = {
    meta: {
      id: 'EW5.U3.GRAM.P43',
      subject: 'English Language — Grade 5',
      unit: 'Unit 3: Tunnels and Bridges',
      branch: 'Grammar',
      title: 'Present Simple Passive',
      lang: 'en',
      subtitle: "Pupil's Book p. 43 • Workbook pp. 24 & 30",
      status: 'draft'   // voice clips still being recorded (ARCHITECTURE §4.20); set to 'ready' when lesson_check has 0 errors
    },

    objectives: [
      {
        id: 'EW5.U3.GRAM.O1',
        code: 'O1',
        type: 'cognitive',
        title_en: 'Choose "is" (singular / uncountable) vs. "are" (plural) accurately'
      },
      {
        id: 'EW5.U3.GRAM.O2',
        code: 'O2',
        type: 'skill',
        title_en: 'Use the correct Past Participle (V3) in passive sentences'
      },
      {
        id: 'EW5.U3.GRAM.O3',
        code: 'O3',
        type: 'skill',
        title_en: 'Construct and sequence passive statements about real processes'
      },
      {
        id: 'EW5.U3.GRAM.O4',
        code: 'O4',
        type: 'skill',
        title_en: 'Form and answer Wh- questions in Present Simple Passive'
      },
      {
        id: 'EW5.U3.GRAM.A1',
        code: 'A1',
        type: 'affective',
        title_en: 'Value engineering precision, safety honesty, and teamwork'
      }
    ],

    adaptiveBoosters: {
      boost_o1: {
        id: 'boost_o1',
        type: 'adaptive_sorter',
        pathType: 'remedial',
        objective_id: 'EW5.U3.GRAM.O1',
        badge: '💛 Guided Support • Helper Check (is / are)',
        title: 'Practise is and are',
        cue: 'Sort each noun card into the right box.',
        guideIntro: 'Quick helper power-up! Look at the noun card and choose whether it takes is or are.',
        items: [
          { id: 'bs_1', label: 'a stone bridge', answer: 'is', why: '1 bridge = singular → is' },
          { id: 'bs_2', label: 'huge tunnels', answer: 'are', why: '2+ tunnels = plural → are' },
          { id: 'bs_3', label: 'wood', answer: 'is', why: 'Uncountable material → is' },
          { id: 'bs_4', label: 'apples', answer: 'are', why: '2+ apples = plural → are' }
        ]
      },
      boost_o2: {
        id: 'boost_o2',
        type: 'adaptive_v3_match',
        pathType: 'remedial',
        objective_id: 'EW5.U3.GRAM.O2',
        badge: '💛 Guided Support • V3 Builder',
        title: 'Match verbs to their V3',
        cue: 'Tap a base verb, then tap its V3 form.',
        guideIntro: 'Time for a V3 power-up! Tap a green base verb on the left, then tap its matching third form on the right!',
        pairs: [
          { v1: 'fly', v3: 'flown', audio: 'v3_fly' },
          { v1: 'dig', v3: 'dug', audio: 'v3_dig' },
          { v1: 'build', v3: 'built', audio: 'v3_build' },
          { v1: 'grow', v3: 'grown', audio: 'v3_grow' }
        ]
      },
      challenge_o3: {
        id: 'challenge_o3',
        type: 'adaptive_challenge',
        pathType: 'challenge',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: '🌟 Challenge Unlocked • Stretch Mission',
        title: 'Think like an editor',
        cue: 'Choose the best sentence in two editor puzzles.',
        guideIntro: 'Great work! You unlocked a Gold Challenge Mission!',
        guideAudio: 'challenge_unlock_praise',
        audio: 'challenge_unlock_praise',
        tasks: [
          {
            id: 'ch_t1',
            prompt: 'A reporter wrote: "Someone checks safety ropes every morning." Which sentence works best on an engineering safety board?',
            options: [
              { text: 'Safety ropes are checked every morning.', isCorrect: true, feedback: 'Brilliant! Removing "by someone" keeps the safety notice crisp and natural.' },
              { text: 'Safety ropes is checked by someone every day.', isCorrect: false, hint: 'Check two things: plural "ropes" needs a plural helper, and "by someone" adds nothing.' },
              { text: 'Someone checking safety ropes every morning.', isCorrect: false, hint: 'To highlight what happens to the ropes regularly, lead with "Safety ropes" + are + V3!' }
            ]
          },
          {
            id: 'ch_t2',
            prompt: 'Which passive question and answer pair is correct?',
            options: [
              { text: 'Where is rice grown? — Rice is grown in warm countries.', isCorrect: true, feedback: 'Spot on! Uncountable "rice" stays singular with "is" + V3 "grown"!' },
              { text: 'Where are rice grew? — Rice are grown in warm countries.', isCorrect: false, hint: '"Rice" is uncountable (takes "is"), and the V3 of grow is "grown"!' }
            ]
          }
        ]
      }
    },

    screens: [
      // 1. Real-Life Natural Situation (Opens full-slide after the space tunnel portal!)
      {
        id: 'scr_situation_1',
        type: 'situation_trip',
        stage_id: 'stage_1_hook',
        pathType: 'core',
        badge: 'Story Opener • Notice & Discover',
        title: 'A drive past the stone bridge',
        cue: 'Listen to Omar and Dad, then tap the roadside sign.',
        noGuide: 'story dialogue: Omar and Dad speak, then the sign screen gives the guide line',
        image: 'assets/story_omar_dad.jpg',
        dialogue: [
          {
            id: 'turn_1',
            speaker: 'omar',
            role: 'kid',
            label: '👦 Omar (Grade 5)',
            line: 'Whoa, Dad! Look out the window! That stone bridge is huge! Who built all of this?',
            audio: 'sit_omar_1'
          },
          {
            id: 'turn_2',
            speaker: 'dad',
            role: 'dad',
            label: '👨 Dad',
            line: 'Engineers and workers, Omar! Wait till you see how giant stone bridges are built.',
            audio: 'sit_dad_1'
          },
          {
            id: 'turn_3',
            speaker: 'omar',
            role: 'kid',
            label: '👦 Omar',
            line: 'Really? Even those heavy stone arches? Where can we learn about it?',
            audio: 'sit_omar_2'
          },
          {
            id: 'turn_4',
            speaker: 'dad',
            role: 'dad',
            label: '👨 Dad',
            line: 'Right ahead of us! Look at that green Stone Bridge sign!',
            audio: 'sit_dad_2'
          }
        ],
        signInstruction: 'Tap the green STONE BRIDGE sign ahead to step closer and read it!',
        signInstructionShort: 'Tap the green STONE BRIDGE sign on the roadside!',
        signInstructionAudio: 'sit_instr',
        omarLine: 'Whoa, Dad! Look out the window! That stone bridge is huge! Who built all of this?',
        dadLine: 'Engineers and workers, Omar! Wait till you see how giant stone bridges are built.',
        omarAudio: 'sit_omar_1',
        dadAudio: 'sit_dad_1',
        signBadge: 'Roadside Discovery • Look Closer',
        signTitle: 'Which words come first?',
        signCue: 'Tap a line to hear it.',
        signGuideIntro: 'Look closely at the Stone Bridge sign! Notice what comes first in every sentence. Tap any sentence to hear it!',
        signGuideAudio: 'guide_scr_situation_2',
        models: [
          {
            plain: 'This bridge is made of stone.',
            detailBadge: '🏛️ Material: Sandstone',
            detailNote: 'Focus on WHAT the bridge is made of (carved stone).',
            parts: [
              { text: 'This bridge', role: 'obj' },
              { text: 'is', role: 'be' },
              { text: 'made', role: 'v3' },
              { text: 'of stone.', role: 'rest' }
            ],
            audio: 'pb_model_1'
          },
          {
            plain: 'Large stones are cut by workers.',
            detailBadge: '🪨 Cut Masonry Blocks',
            detailNote: 'Notice "Large stones" comes first — workers cut them!',
            parts: [
              { text: 'Large stones', role: 'obj' },
              { text: 'are', role: 'be' },
              { text: 'cut', role: 'v3' },
              { text: 'by workers.', role: 'agent' }
            ],
            audio: 'pb_stone_cut'
          },
          {
            plain: 'Large bridges are designed by engineers.',
            detailBadge: '📐 Arch Engineering',
            detailNote: 'Focus on the grand arched structure spanning the canyon.',
            parts: [
              { text: 'Large bridges', role: 'obj' },
              { text: 'are', role: 'be' },
              { text: 'designed', role: 'v3' },
              { text: 'by engineers.', role: 'agent' }
            ],
            audio: 'pb_model_3'
          }
        ]
      },

      // 3. Warm-Up CCQ (Meaning Before Form)
      {
        id: 'scr_warmup_ccq',
        type: 'concept',
        stage_id: 'stage_1_hook',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Quick Check • Focus & Meaning',
        cue: 'Choose the card that answers the question.',
        guideIntro: 'Let\'s think. In the sentence This bridge is made of stone, what matters most? Choose a card.',
        image: 'assets/hero_stone_bridge.jpg',
        sentence: [
          { text: 'This bridge', role: 'obj' }, { text: 'is', role: 'be' }, { text: 'made', role: 'v3' }, { text: 'of stone.', role: 'rest' }
        ],
        sentenceAudio: 'pb_model_1',
        sentencePlain: 'This bridge is made of stone.',
        question: 'What matters most here?',
        audio: 'pb_model_1',
        maxAttempts: 2,
        options: [
          { iconKey: 'bridge', text: 'The bridge and its stone', isCorrect: true, feedback: 'Yes! The bridge comes first.' },
          { iconKey: 'workers', text: "The workers' names", isCorrect: false, misconception: 'ERR_PASSIVE_FOCUS_MISCONCEPTION', hint: 'Look at the first words: "This bridge…"' }
        ]
      },

      // 4. Flying + Letter-Morphing Machine #1 (Plural)
      {
        id: 'scr_machine_1',
        type: 'machine',
        stageTitle: 'From Active to Passive',
        beTag: 'bridges = more than one → are',
        v3Tag: 'regular verb: add -ed',
        guideAudio: 'guide_scr_stage_1',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Grammar Discovery',
        title: 'From active to passive',
        cue: 'Tap Next step to see each move.',
        guideIntro: 'Here is an active sentence. Tap Next step to see how it becomes passive, one move at a time.',
        media: { type: 'video', src: 'assets/video/bridge_build.mp4', label: 'Engineers design → Bridges are designed!' },
        activeFocus: 'Engineers (DOER) are highlighted first.',
        passiveFocus: 'Large bridges (RECEIVER) move to the front spotlight!',
        doerCaseNote: '"Engineers" → "by engineers" (lowercase)',
        active: {
          subject: 'Engineers',
          verb: 'design',
          object: 'large bridges',
          audio: 'lab_act_1'
        },
        passive: {
          object: 'Large bridges',
          capFrom: 'l',
          capTo: 'L',
          be: 'are',
          beReason: 'Plural (2+ bridges) → ARE',
          v3: 'designed',
          morph: {
            kind: 'append',
            baseLetters: ['d', 'e', 's', 'i', 'g', 'n'],
            removed: [],
            added: ['e', 'd'],
            ruleLabel: 'Regular verb: add -ed at the end'
          },
          agent: 'by engineers',
          audio: 'lab_pas_1',
          full: 'Large bridges are designed by engineers.'
        }
      },

      // 5. Clever CCQ #1
      {
        id: 'scr_ccq_1',
        type: 'concept',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Concept Check',
        cue: 'Choose the card that answers the question.',
        guideIntro: 'Brain Spark check! In the passive sentence, Large bridges are designed by engineers, who becomes the star at the front?',
        image: 'assets/suspension_bridge.jpg',
        contextLine: { tag: 'Active', parts: [{ text: 'Engineers', role: 'agent' }, { text: 'design', role: 'rest' }, { text: 'large bridges.', role: 'obj' }] },
        sentence: [
          { text: 'Large bridges', role: 'obj' }, { text: 'are', role: 'be' }, { text: 'designed', role: 'v3' }, { text: 'by engineers.', role: 'agent' }
        ],
        sentenceAudio: 'lab_pas_1',
        sentencePlain: 'Large bridges are designed by engineers.',
        question: 'Who is the star at the front?',
        audio: 'ccq_1',
        maxAttempts: 2,
        options: [
          { iconKey: 'bridge', text: 'Large bridges', isCorrect: true, feedback: 'Yes! The receiver moves to the front.' },
          { iconKey: 'workers', text: 'Engineers', isCorrect: false, misconception: 'ERR_WORD_ORDER', hint: 'Look at the first words of the passive sentence.' }
        ]
      },

      // 6. 3rd Form Machine #2 (Singular + Laser Forge build -> built!)
      {
        id: 'scr_machine_2',
        type: 'machine',
        stageTitle: 'An Irregular Verb: build → built',
        beTag: 'one stone bridge → is',
        v3Tag: 'irregular: d becomes t',
        guideAudio: 'guide_scr_stage_2',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O2',
        badge: 'Grammar Discovery',
        title: 'Irregular verbs: build → built',
        cue: 'Tap Next step to see each move.',
        guideIntro: 'Now an irregular verb. Tap Next step and watch build become built.',
        media: { type: 'video', src: 'assets/video/forge_build_built.mp4', hasSfx: true, label: '3D 3rd Form Machine: build → built!' },
        activeFocus: 'Workers (DOER) start the active sentence.',
        passiveFocus: 'A stone bridge (RECEIVER) leads the passive sentence!',
        doerCaseNote: '"Workers" → "by workers" (lowercase)',
        active: {
          subject: 'Workers',
          verb: 'build',
          object: 'a stone bridge',
          audio: 'lab_act_2'
        },
        passive: {
          object: 'A stone bridge',
          capFrom: 'a',
          capTo: 'A',
          be: 'is',
          beReason: 'Singular (1 stone bridge) → IS',
          v3: 'built',
          morph: {
            kind: 'swap_end',
            prefix: ['b', 'u', 'i', 'l'],
            oldEnd: ['d'],
            newEnd: ['t'],
            ruleLabel: 'Laser zaps "d" away → molten bronze "t" locks in (build → built)!'
          },
          agent: 'by workers',
          audio: 'lab_pas_2',
          full: 'A stone bridge is built by workers.'
        }
      },

      // 7. Clever CCQ #2
      {
        id: 'scr_ccq_2',
        type: 'concept',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Concept Check',
        cue: 'Choose the card that answers the question.',
        guideIntro: 'Quick check! Does a stone bridge build itself?',
        image: 'assets/hero_stone_bridge.jpg',
        sentence: [
          { text: 'A stone bridge', role: 'obj' }, { text: 'is', role: 'be' }, { text: 'built', role: 'v3' }, { text: 'by workers.', role: 'agent' }
        ],
        sentenceAudio: 'lab_pas_2',
        sentencePlain: 'A stone bridge is built by workers.',
        question: 'Does the bridge build itself?',
        audio: 'ccq_2',
        maxAttempts: 2,
        options: [
          { iconKey: 'workers', text: 'No — workers build it', isCorrect: true, feedback: 'Right! The bridge receives the action.' },
          { iconKey: 'bridge', text: 'Yes — it builds itself', isCorrect: false, misconception: 'ERR_PASSIVE_FOCUS_MISCONCEPTION', hint: 'Who does the work? Look at "by workers".' }
        ]
      },

      // 8. Flying + Letter-Morphing Machine #3 (Uncountable + Suffix Swap ke -> de)
      {
        id: 'scr_machine_3',
        type: 'machine',
        stageTitle: 'Uncountable Nouns: Bread → is',
        beTag: 'bread is uncountable → is',
        v3Tag: 'irregular: ke becomes de',
        guideAudio: 'guide_scr_stage_3',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O1',
        badge: 'Grammar Discovery',
        title: 'Uncountable nouns: make → made',
        cue: 'Tap Next step to see each move.',
        guideIntro: 'Watch out for uncountable nouns like bread. Tap Next step to see whether it takes is or are.',
        media: { type: 'image', src: 'assets/scene_bread_basket.jpg', gauge: '🍞 Bread = Uncountable (No "-s") → ALWAYS IS!', label: 'Uncountable Material Rule → IS' },
        activeFocus: 'Bakers (DOER) come first in Active voice.',
        passiveFocus: 'Bread (UNCOUNTABLE RECEIVER) always takes IS!',
        doerCaseNote: '"Bakers" → "by bakers" (lowercase)',
        active: {
          subject: 'Bakers',
          verb: 'make',
          object: 'bread',
          audio: 'lab_act_3'
        },
        passive: {
          object: 'Bread',
          capFrom: 'b',
          capTo: 'B',
          be: 'is',
          beReason: 'Uncountable (no plural -s) → IS',
          v3: 'made',
          morph: {
            kind: 'swap_end',
            prefix: ['m', 'a'],
            oldEnd: ['k', 'e'],
            newEnd: ['d', 'e'],
            ruleLabel: 'Irregular verb: "-ke" swaps to "-de"!'
          },
          agent: 'by bakers',
          audio: 'lab_pas_3',
          full: 'Bread is made by bakers.'
        }
      },

      // 9. Clever CCQ #3 (The Uncountable Trap)
      {
        id: 'scr_ccq_3',
        type: 'concept',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O1',
        badge: 'Concept Check',
        cue: 'Choose the card that answers the question.',
        guideIntro: 'Imagine a giant basket with lots of bread! Should we write is or are?',
        image: 'assets/scene_bread_basket.jpg',
        sentence: [
          { text: 'Bread', role: 'obj' }, { text: '___', role: 'blank' }, { text: 'made', role: 'v3' }, { text: 'by bakers.', role: 'agent' }
        ],
        sentenceAudio: 'lab_pas_3',
        sentencePlain: 'Bread is made by bakers.',
        question: 'is or are?',
        audio: 'ccq_3',
        maxAttempts: 2,
        options: [
          { iconKey: 'one', text: 'is', blankText: 'is', isCorrect: true, feedback: 'Yes! Bread is uncountable → is.' },
          { iconKey: 'many', text: 'are', blankText: 'are', isCorrect: false, misconception: 'ERR_UNCOUNTABLE_ARE', hint: 'We never say "breads". Bread is one thing, not many.' }
        ]
      },

      // 9b. Receptive Grammar Interpretation Task (Thornbury Ch. 6 / passive-voice.md)
      {
        id: 'scr_interpret_1',
        type: 'concept',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Meaning Check • Who Does It?',
        title: 'Who does the action?',
        cue: 'Read the passive sentence and choose what really happens.',
        guideIntro: 'Read the passive sentence carefully. Even though large stones come first, who really does the cutting?',
        image: 'assets/hero_stone_bridge.jpg',
        sentence: [
          { text: 'Large stones', role: 'obj' }, { text: 'are', role: 'be' }, { text: 'cut', role: 'v3' }, { text: 'by workers.', role: 'agent' }
        ],
        sentenceAudio: 'pb_stone_cut',
        sentencePlain: 'Large stones are cut by workers.',
        question: 'What really happens in this sentence?',
        audio: 'pb_stone_cut',
        maxAttempts: 2,
        options: [
          { iconKey: 'workers', text: 'Workers cut the large stones.', isCorrect: true, feedback: 'Yes! The stones come first, and workers do the cutting.' },
          { iconKey: 'bridge', text: 'Large stones cut the workers.', isCorrect: false, misconception: 'ERR_PASSIVE_AGENT_SWAP', hint: 'Look at "by workers" — who does the action, and what receives it?' }
        ]
      },

      // 9c. Say the marker sentences (Meaning → PRONUNCIATION → Form; subjects/english/knowledge/standards/grammar-teaching-principles.md §4)
      // Listen 3 times → record → on-device pronunciation match (SpeechEngineRouter, ARCHITECTURE §4.15).
      // keyWords = the target form that must be said clearly (be + V3), so "design" never passes for "designed".
      {
        id: 'scr_say_marker',
        type: 'speak',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        badge: 'Say It • Marker Sentences',
        title: 'Say the bridge sentences',
        cue: 'Listen three times, then record the sentence.',
        guideIntro: 'Listen to the teacher three times. Notice how are and by are short and light. Then tap Record me and say it.',
        guideAudio: 'guide_scr_say_marker',
        retryAudio: 'hint_say_again',
        listenTimes: 3,
        autoCheck: true,
        items: [
          { text: 'Large bridges are designed by engineers.', audio: 'lab_pas_1', image: 'assets/suspension_bridge.jpg',
            keyWords: ['are', 'designed'],
            stressTip: 'Say "are" and "by" short and light. Finish "designed" with a clear d.',
            stressWords: [
              { text: 'Large', strong: true }, { text: 'BRIDges', strong: true }, { text: 'are', strong: false },
              { text: 'deSIGNED', strong: true }, { text: 'by', strong: false }, { text: 'engiNEERS.', strong: true }
            ],
            parts: [{ text: 'Large bridges', role: 'obj' }, { text: 'are', role: 'be' }, { text: 'designed', role: 'v3' }, { text: 'by engineers.', role: 'agent' }] },
          { text: 'This bridge is made of stone.', audio: 'pb_model_1', image: 'assets/hero_stone_bridge.jpg',
            keyWords: ['is', 'made'],
            stressTip: 'Say "is" and "of" short and light. Stress BRIDGE, MADE and STONE.',
            stressWords: [
              { text: 'This', strong: false }, { text: 'BRIDGE', strong: true }, { text: 'is', strong: false },
              { text: 'MADE', strong: true }, { text: 'of', strong: false }, { text: 'STONE.', strong: true }
            ],
            parts: [{ text: 'This bridge', role: 'obj' }, { text: 'is', role: 'be' }, { text: 'made', role: 'v3' }, { text: 'of stone.', role: 'rest' }] }
        ]
      },

      // 10. Interactive Grammar Rule Builder (Arrange 4 blocks first + Live Simulation + 6 Verbs)
      {
        id: 'scr_rule_anchor',
        type: 'rule_anchor',
        stage_id: 'stage_3_anchor',
        pathType: 'core',
        badge: 'Build the Grammar Rule',
        title: 'Build the passive recipe',
        cue: 'Order the four blocks, then explore the third forms.',
        guideIntro: 'Put the four passive building blocks in order first, then check your recipe!',
        guideAudio: 'formula_arrange_instr',
        demoAudio: 'formula_arrange_demo',
        demoSentence: {
          active: 'Engineers design bridges.',
          words: ['Bridges', 'are', 'designed', 'by engineers.']
        },
        formula: [
          { id: 'f_obj', part: 'Thing / Receiver', role: 'Moves First', sample: 'Bridges', cls: 'm-obj' },
          { id: 'f_be', part: 'is / are', role: 'Helper "be"', sample: 'are', cls: 'm-be' },
          { id: 'f_v3', part: 'Verb (V3)', role: 'Past Participle', sample: 'designed', cls: 'm-v3' },
          { id: 'f_agent', part: '(by ... / place)', role: 'Drop "by someone"', sample: 'by engineers.', cls: 'm-agent' }
        ],
        verbs: [
          { v1: 'design', v2: 'designed', v3: 'designed', reg: true, audio: 'v3_design' },
          { v1: 'build', v2: 'built', v3: 'built', reg: false, audio: 'v3_build' },
          { v1: 'make', v2: 'made', v3: 'made', reg: false, audio: 'v3_make' },
          { v1: 'dig', v2: 'dug', v3: 'dug', reg: false, audio: 'v3_dig' },
          { v1: 'fly', v2: 'flew', v3: 'flown', reg: false, audio: 'v3_fly' },
          { v1: 'grow', v2: 'grew', v3: 'grown', reg: false, audio: 'v3_grow' }
        ]
      },

      // 11. Real Bridges Interactive Documentary & Video Explorer (Genuine Bridge Scenes!)
      {
        id: 'scr_interactive_video',
        type: 'interactive_video',
        stage_id: 'stage_3_anchor',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: '🎬 Real-World Video • Bridge Engineering',
        title: 'How real bridges are built',
        cue: 'Watch the film and answer when it stops.',
        guideIntro: 'Watch how real engineers build bridges! Listen for the passive sentence about strong cables, then answer on the right.',
        youtube: {
          videoId: 'oVOnRPefcno',
          videoTitle: 'What Makes Bridges So Strong? (SciShow Kids)',
          channel: 'SciShow Kids',
          duration: '3:45',
          phrases: [
            '"...the cities we live in are all built using the same rules."',
            '"One simple kind of bridge is called a beam bridge."',
            '"Suspension bridges are made of a deck... cables are supported by tall towers."'
          ],
          question: 'Listen around 2:45 — How does Jessi describe suspension bridge cables?',
          prompt: 'These strong cables ___ by tall towers.',
          audio: 'yt_bridges_q',
          options: [
            { iconKey: 'bridge', text: 'are supported', isCorrect: true, feedback: 'Great listening! Plural "cables" → "are supported by tall towers"!' },
            { iconKey: 'gear', text: 'is support', isCorrect: false, hint: 'Count "cables" (plural) and check V3 (+ed) after are!' },
            { iconKey: 'workers', text: 'supported', isCorrect: false, hint: 'Remember passive always needs helper "is / are" before V3!' }
          ]
        },
        scenes: [
          {
            id: 'vs_1',
            mode: 'image',
            animType: 'stone_bridge',
            durationSec: 5.5,
            image: 'assets/hero_stone_bridge.jpg',
            zoomCls: 'kb-left',
            caption: 'Strong stone arches are built across the river.',
            audio: 'bridge_b1_line',
            checkpoint: {
              id: 'vcp_1',
              objective_id: 'EW5.U3.GRAM.O3',
              question: '⏸ Video Paused! What are built across the river?',
              options: [
                { text: 'Strong stone arches are built across the river.', isCorrect: true, feedback: 'Spot on! Watch steel bridge beams rise next!' },
                { text: 'Strong wooden boats are painted green.', isCorrect: false, hint: 'Look at the carved sandstone arches spanning the river!' }
              ]
            }
          },
          {
            id: 'vs_2',
            mode: 'video',
            videoSrc: 'assets/video/bridge_build.mp4',
            animType: 'video',
            durationSec: 8.5,
            image: 'assets/hero_stone_bridge.jpg',
            caption: 'Giant steel beams are lifted high above the water.',
            audio: 'bridge_b2_line',
            checkpoint: {
              id: 'vcp_2',
              objective_id: 'EW5.U3.GRAM.O1',
              question: '⏸ Video Paused! Look at "beams" (plural): Giant steel beams ___ lifted high.',
              options: [
                { text: 'are', isCorrect: true, feedback: 'Yes! Plural "beams" takes "are"!' },
                { text: 'is', isCorrect: false, hint: 'More than one beam → plural! Choose "are".' }
              ]
            }
          },
          {
            id: 'vs_3',
            mode: 'image',
            animType: 'harbor_bridge',
            durationSec: 5.5,
            image: 'assets/suspension_bridge.jpg',
            zoomCls: 'kb-right',
            caption: 'Long steel cables are held tight by tall towers.',
            audio: 'bridge_b3_line',
            checkpoint: null
          },
          {
            id: 'vs_4',
            mode: 'image',
            animType: 'bridge_train',
            durationSec: 6.5,
            image: 'assets/hero_bridge_tunnel.jpg',
            zoomCls: 'kb-wide',
            caption: 'Heavy trains are carried across the bridge every hour.',
            audio: 'bridge_b4_line',
            checkpoint: {
              id: 'vcp_3',
              objective_id: 'EW5.U3.GRAM.O2',
              question: '⏸ Final Check! How are heavy trains moved across the bridge?',
              options: [
                { text: 'Heavy trains are carried across the bridge every hour.', isCorrect: true, feedback: 'Awesome! You completed the Real Bridges mission!' },
                { text: 'Heavy trains is carry under the river.', isCorrect: false, hint: 'Check both helper verb (are) and third form verb (carried)!' }
              ]
            }
          }
        ]
      },

      // 13–16. Guided Practice — 1 Question Per Screen + Adaptive Routing
      {
        id: 'scr_p1',
        type: 'mcq',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O1',
        adaptiveGroup: 'o1',
        badge: 'Guided Practice',
        cue: 'Choose the right verb form.',
        guideIntro: 'Look at the picture! Complete the sentence: This suspension bridge... of metal.',
        image: 'assets/suspension_bridge.jpg',
        animPreset: 'harbor_bridge',
        prompt: 'This suspension bridge ___ of metal.',
        audio: 'prac_1',
        maxAttempts: 3,
        options: [
          {
            iconKey: 'arch1',
            text: 'is made',
            isCorrect: true,
            feedback: 'Spot on! "This suspension bridge" is singular (1 bridge) → is made.'
          },
          {
            iconKey: 'arches2',
            text: 'are made',
            isCorrect: false,
            misconception: 'ERR_SINGULAR_ARE_INSTEAD_OF_IS',
            hint: 'Count the bridge: "This suspension bridge" = 1 bridge! Should it be "is" or "are"?'
          },
          {
            iconKey: 'gear',
            text: 'made',
            isCorrect: false,
            misconception: 'ERR_MISSING_BE_VERB',
            hint: 'The bridge receives the action — add is or are before made!'
          }
        ]
      },
      {
        id: 'scr_p2',
        type: 'mcq',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O2',
        adaptiveGroup: 'o2',
        badge: 'Guided Practice',
        cue: 'Choose the right verb form.',
        guideIntro: 'Look carefully at the subject: Small bridges... across streams. Check plural and V3!',
        image: 'assets/scene_stream_bridge.jpg',
        animPreset: 'stream_bridge',
        prompt: 'Small bridges ___ across streams.',
        audio: 'prac_2',
        maxAttempts: 3,
        options: [
          {
            iconKey: 'gear',
            text: 'are build',
            isCorrect: false,
            misconception: 'ERR_V1_INSTEAD_OF_V3',
            hint: '"are" is right for plural, but "build" is V1! What is V3 of build?'
          },
          {
            iconKey: 'arches2',
            text: 'are built',
            isCorrect: true,
            feedback: 'Awesome! Plural "bridges" + "are" + V3 "built".'
          },
          {
            iconKey: 'arch1',
            text: 'is built',
            isCorrect: false,
            misconception: 'ERR_PLURAL_IS_INSTEAD_OF_ARE',
            hint: 'Notice "-s" in "Small bridges" (more than 1!). Pick the plural helper.'
          }
        ]
      },
      {
        id: 'scr_p3',
        type: 'mcq',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O1',
        adaptiveGroup: 'o1',
        badge: 'Guided Practice',
        cue: 'Choose the right verb form.',
        guideIntro: 'Careful with uncountable materials! Wood... to make some bridges.',
        image: 'assets/scene_wood_bridge.jpg',
        animPreset: 'wood_bridge',
        prompt: 'Wood ___ to make some bridges.',
        audio: 'prac_3',
        maxAttempts: 3,
        options: [
          {
            text: 'is used',
            isCorrect: true,
            feedback: 'Nice! Uncountable "Wood" always uses "is used".'
          },
          {
            text: 'are used',
            isCorrect: false,
            misconception: 'ERR_UNCOUNTABLE_ARE',
            hint: '"Wood" is uncountable, like "bread". Is it one thing or many?'
          },
          {
            text: 'used',
            isCorrect: false,
            misconception: 'ERR_MISSING_BE_VERB',
            hint: 'Passive needs two parts: add is or are before used!'
          }
        ]
      },
      {
        // Production upgrade (PEDAGOGY B1): learner TYPES the V3 instead of choosing it
        id: 'scr_p4',
        type: 'check',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O2',
        adaptiveGroup: 'o2',
        badge: 'Guided Practice',
        cue: 'Type the third form of the verb.',
        guideIntro: 'Time for an irregular verb! Planes... by pilots. Think: fly, flew, and third form!',
        image: 'assets/scene_plane_sky.jpg',
        animPreset: 'plane_flight',
        audio: 'prac_4',
        maxAttempts: 3,
        item: {
          kind: 'type',
          before: 'Planes are',
          after: 'by pilots.',
          base: 'fly',
          answer: 'flown',
          v2: 'flew',
          full: 'Planes are flown by pilots.'
        }
      },

      // 17. Reading & Sequencing Tunnel Construction (PB p.43 Ex.2)
      {
        id: 'scr_tunnel_seq',
        type: 'tunnel_match',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: "Reading & Matching • Pupil's Book p. 43 Ex. 2",
        title: 'How a tunnel is built',
        cue: 'Match each beginning to its ending.',
        guideIntro: 'Let\'s build the tunnel! Tap a numbered beginning on the left, then tap the ending that matches it.',
        image: 'assets/tunnel_construction.jpg',
        pins: [
          { stage: 1, x: 86, y: 60, label: '1. Tunnel' },
          { stage: 2, x: 16, y: 50, label: '2. Diggers' },
          { stage: 3, x: 46, y: 58, label: '3. Cranes' },
          { stage: 4, x: 63, y: 43, label: '4. Bulldozers' },
          { stage: 5, x: 80, y: 22, label: '5. Mountain' },
          { stage: 6, x: 30, y: 72, label: '6. Cut Rock' }
        ],
        items: [
          { id: 'tun_m1', left: '1. This is how a tunnel ...', rightId: 'C', rightText: 'C) ... is built.', full: 'This is how a tunnel is built.', audio: 'tun_1', svgStage: 1 },
          { id: 'tun_m2', left: '2. First a trench is dug ...', rightId: 'F', rightText: 'F) ... by diggers.', full: 'First a trench is dug by diggers.', audio: 'off_tunnel_step1', svgStage: 2 },
          { id: 'tun_m3', left: '3. Next huge tubes are lowered ...', rightId: 'D', rightText: 'D) ... into the trench by cranes.', full: 'Next huge tubes are lowered into the trench by cranes.', audio: 'off_tunnel_step2', svgStage: 3 },
          { id: 'tun_m4', left: '4. Finally the tubes are covered with earth ...', rightId: 'A', rightText: 'A) ... by bulldozers.', full: 'Finally the tubes are covered with earth by bulldozers.', audio: 'off_tunnel_step3', svgStage: 4 },
          { id: 'tun_m5', left: '5. Sometimes deep tunnels are built ...', rightId: 'B', rightText: 'B) ... through mountains.', full: 'Sometimes deep tunnels are built through mountains.', audio: 'tun_5', svgStage: 5 },
          { id: 'tun_m6', left: '6. Enormous machines are used ...', rightId: 'E', rightText: 'E) ... to cut into the earth and rock.', full: 'Enormous machines are used to cut into the earth and rock.', audio: 'tun_6', svgStage: 6 }
        ]
      },

      // 17b. Arabic-L1 Preposition Trap: by (doer) vs with (material/tool)
      {
        id: 'scr_by_with',
        type: 'mcq',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Guided Practice • by vs with',
        title: 'Doer or material?',
        cue: 'Choose the right word before earth.',
        guideIntro: 'Watch closely! Use by for the doer, and with for the material or tool. Choose the right word.',
        image: 'assets/tunnel_construction.jpg',
        prompt: 'The huge tubes are covered ___ earth by bulldozers.',
        audio: 'off_tunnel_step3',
        hideAudioUntilSolved: true,
        maxAttempts: 3,
        options: [
          {
            text: 'with',
            isCorrect: true,
            feedback: 'Spot on! Use "with" for the material (earth) and "by" for the doer (bulldozers).'
          },
          {
            text: 'by',
            isCorrect: false,
            misconception: 'ERR_BY_INSTEAD_OF_WITH',
            hint: 'Bulldozers are the doer ("by bulldozers"). Which small word goes before a tool or material?'
          },
          {
            text: 'from',
            isCorrect: false,
            misconception: 'ERR_WRONG_PREPOSITION',
            hint: 'Think of the tunnel sentence: the tubes are covered ___ earth.'
          }
        ]
      },

      // 18. Word-Tile Sentence Builder + V3 Discovery Check
      {
        id: 'scr_tile_builder',
        type: 'tile_builder',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Word Order Practice • Workbook p. 30',
        title: 'Order the words, spot the V3',
        cue: 'Put the words in order, then find the V3 verb.',
        guideIntro: 'Put the word tiles in order to build the passive sentence, then tap Check sentence.',
        shuffled: ['people', 'is', 'English', 'by', 'spoken', 'many'],
        target: 'English is spoken by many people',
        v3Word: 'spoken',
        v3Rule: 'Past Participle (V3): speak → spoke → spoken',
        audio: 'ord_1',
        hint: 'Follow the recipe: thing + is or are + V3 + by who.'
      },

      // 19. Inspector Q&A #1 (PB p.43 Ex.3)
      {
        id: 'scr_qa_1',
        type: 'qa_workshop',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O4',
        badge: "Passive Questions (PB p. 43)",
        clue: 'Where – bridges – built?',
        cue: 'Build the passive question from the tiles.',
        questionTiles: ['bridges', 'are', 'Where', 'built?', 'is'],
        questionTarget: ['Where', 'are', 'bridges', 'built?'],
        questionTraps: {
          is: { misconception: 'ERR_PLURAL_IS_INSTEAD_OF_ARE', hintAudio: 'hint_check_be_v3', hint: '"Bridges" is plural (more than one), so use "are" instead of "is".' }
        },
        guideIntro: 'Site Inspector challenge! Use the clue Where, bridges, built, and pick the correct passive question.',
        questionAudio: 'qa_q1',
        answerAudio: 'qa_a1',
        questionOptions: [
          { text: 'Where are bridges built?', isCorrect: true },
          { text: 'Where bridges are built?', isCorrect: false, misconception: 'ERR_Q_AUX_ORDER', hintAudio: 'hint_question_order', hint: 'In a passive question, put the helper verb ("are") BEFORE the thing ("bridges").' },
          { text: 'Where is bridges built?', isCorrect: false, misconception: 'ERR_PLURAL_IS_INSTEAD_OF_ARE', hintAudio: 'hint_check_be_v3', hint: '"Bridges" is plural (more than one), so use "are" instead of "is".' }
        ],
        answerBox: ['across rivers', 'by engineers', 'for lifting things', 'in a bakery'],
        answerHints: {
          'by engineers': '"By engineers" tells WHO builds bridges, not WHERE they are built.',
          'for lifting things': '"For lifting things" tells WHAT something is used for, not WHERE bridges are built.',
          'in a bakery': 'That is a place, but bread is baked in a bakery — think of where bridges are built!'
        },
        correctPhrase: 'across rivers',
        fullAnswer: 'Bridges are built across rivers.'
      },

      // 20. Inspector Q&A #2 (PB p.43 Ex.3)
      {
        id: 'scr_qa_2',
        type: 'qa_workshop',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O4',
        badge: "Passive Questions (PB p. 43)",
        clue: 'What – a crane – used for?',
        cue: 'Build the passive question from the tiles.',
        questionTiles: ['a crane', 'is', 'What', 'used', 'for?', 'are'],
        questionTarget: ['What', 'is', 'a crane', 'used', 'for?'],
        questionTraps: {
          are: { misconception: 'ERR_SINGULAR_ARE_INSTEAD_OF_IS', hintAudio: 'hint_check_be_v3', hint: '"A crane" is singular (one machine), so use "is" instead of "are".' }
        },
        guideIntro: 'Second Inspector challenge! Use What, a crane, used for to choose the right passive question.',
        questionAudio: 'qa_q3',
        answerAudio: 'qa_a3',
        questionOptions: [
          { text: 'What is a crane used for?', isCorrect: true },
          { text: 'What are a crane used for?', isCorrect: false, misconception: 'ERR_SINGULAR_ARE_INSTEAD_OF_IS', hintAudio: 'hint_check_be_v3', hint: '"A crane" is singular (one machine), so use "is" instead of "are".' },
          { text: 'What is a crane used?', isCorrect: false, misconception: 'ERR_MISSING_PREPOSITION_BY_FOR', hintAudio: 'hint_question_order', hint: 'Keep "for" at the end — "used for" asks about the purpose of a crane.' }
        ],
        answerBox: ['across rivers', 'by engineers', 'for lifting things', 'in a bakery'],
        answerHints: {
          'across rivers': '"Across rivers" tells WHERE something is, not WHAT a crane is used for.',
          'by engineers': '"By engineers" tells WHO does it, not WHAT a crane is used for.',
          'in a bakery': '"In a bakery" tells WHERE bread is baked, not WHAT a crane is used for.'
        },
        correctPhrase: 'for lifting things',
        fullAnswer: 'A crane is used for lifting things.'
      },

      // 21. HOTS #1 (Analyze & Fix TWO Mistakes!)
      {
        id: 'scr_hots_fix',
        type: 'mcq',
        stage_id: 'stage_5_hots',
        pathType: 'challenge',
        objective_id: 'EW5.U3.GRAM.O2',
        isHots: true,
        badge: '🟣 Challenge Mission • Error Analysis',
        cue: 'Choose the repair that fixes both mistakes.',
        guideIntro: 'Spot the mistakes on the construction site sign! An apprentice wrote two errors on that metal sign. Look closely: which repair fixes both?',
        image: 'assets/site_sign_real.jpg',
        animPreset: 'site_sign',
        signBrokenText: 'Huge tubes is lower into the trench by cranes.',
        signFixedText: 'Huge tubes are lowered into the trench by cranes.',
        prompt: 'An apprentice engineer made two mistakes in that sign. Which repair fixes both?',
        audio: 'hots_fixed',
        hideAudioUntilSolved: true,
        maxAttempts: 2,
        options: [
          {
            text: 'Huge tubes are lowered into the trench by cranes.',
            isCorrect: true,
            feedback: 'Master engineer! You caught both: plural "tubes → are" and V3 "lower → lowered".'
          },
          {
            text: 'Huge tubes are lower into the trench by cranes.',
            isCorrect: false,
            misconception: 'ERR_V1_INSTEAD_OF_V3',
            hint: 'You fixed "is → are", nice! Now check "lower" — does passive take V1 or V3?'
          },
          {
            text: 'Huge tubes is lowered into the trench by cranes.',
            isCorrect: false,
            misconception: 'ERR_PLURAL_IS_INSTEAD_OF_ARE',
            hint: 'You fixed "lower → lowered"! Now look at "Huge tubes" — singular or plural?'
          }
        ]
      },

      // 22. HOTS #2 (Evaluate Communicative Purpose)
      {
        id: 'scr_hots_eval',
        type: 'mcq',
        stage_id: 'stage_5_hots',
        pathType: 'challenge',
        objective_id: 'EW5.U3.GRAM.O3',
        isHots: true,
        badge: '🟣 Challenge Mission • Purpose & Style',
        cue: 'Choose the best caption for a museum poster.',
        guideIntro: 'Think like a museum designer! Which caption sounds clearest and puts the focus on the bridge?',
        image: 'assets/hero_bridge_tunnel.jpg',
        animPreset: 'museum_frame',
        prompt: 'You are designing a museum poster under a giant bridge photo. Which caption sounds most professional and clear?',
        audio: 'hots_eval',
        hideAudioUntilSolved: true,
        maxAttempts: 2,
        options: [
          {
            text: 'The bridge is supported by strong steel cables.',
            isCorrect: true,
            feedback: 'Smart judgment! Passive keeps the spotlight cleanly on the bridge in the photo.'
          },
          {
            text: 'Some unknown workers put strong cables on it.',
            isCorrect: false,
            misconception: 'ERR_PASSIVE_FOCUS_MISCONCEPTION',
            hint: 'On a bridge poster, visitors want to read about the bridge first — not "some unknown workers"!'
          }
        ]
      },

      // 23. HOTS #3 (Genuine Higher-Order Sentence Transformation + V3 + Agent Justification)
      {
        id: 'scr_hots_create',
        type: 'create_sentence',
        stage_id: 'stage_5_hots',
        pathType: 'challenge',
        objective_id: 'EW5.U3.GRAM.O3',
        isHots: true,
        badge: '🟣 Challenge Mission • Writer’s Studio',
        title: 'Change active to passive',
        cue: 'Build the passive sentence step by step.',
        guideIntro: 'Level up your grammar! Build the complete passive sentence step by step, and decide if we need by or not.',
        audio: 'hots_create_instr',
        missions: [
          {
            id: 'hm_bread',
            label: '🥖 Mission 1: Food Museum Sign',
            activeSentence: 'Chefs bake fresh bread in ovens every morning.',
            receiverChoices: [
              { text: 'Fresh bread', isCorrect: true },
              { text: 'Chefs', isCorrect: false, hint: 'Who receives the baking action? Put the food first, not the chefs!' },
              { text: 'Ovens', isCorrect: false, hint: 'Ovens hold the heat — what thing is baked?' }
            ],
            beChoices: [
              { text: 'is', isCorrect: true },
              { text: 'are', isCorrect: false, hint: '"Bread" is uncountable (never "breads") → always use "is"!' }
            ],
            v3Choices: [
              { text: 'baked', isCorrect: true },
              { text: 'bake', isCorrect: false, hint: '"bake" is V1. Passive needs V3 (add -d/-ed)!' },
              { text: 'baking', isCorrect: false, hint: 'Passive does NOT use -ing! Choose V3.' }
            ],
            agentChoices: [
              {
                text: 'in ovens every morning. (Omit "by chefs" — obvious doer!)',
                shortEnding: 'in ovens every morning.',
                isCorrect: true,
                reason: 'Sharp writer! Everyone knows bakers/chefs bake bread, so omitting "by chefs" makes the sign concise.'
              },
              {
                text: 'by chefs in ovens every morning. (Keep "by chefs" anyway)',
                shortEnding: 'by chefs in ovens every morning.',
                isCorrect: false,
                hint: 'Wait! Is "chefs" a surprising doer on a bread bakery sign, or obvious? Keep the focus on the bread and the morning routine.'
              }
            ],
            full: 'Fresh bread is baked in ovens every morning.'
          },
          {
            id: 'hm_maps',
            label: '🗺️ Mission 2: Art Exhibition Wall',
            activeSentence: 'Talented Grade 5 students draw these colourful maps.',
            receiverChoices: [
              { text: 'These colourful maps', isCorrect: true },
              { text: 'Talented Grade 5 students', isCorrect: false, hint: 'Make the artwork the star first in Passive!' }
            ],
            beChoices: [
              { text: 'are', isCorrect: true },
              { text: 'is', isCorrect: false, hint: 'Count "maps" — plural (-s) takes "are"!' }
            ],
            v3Choices: [
              { text: 'drawn', isCorrect: true },
              { text: 'drew', isCorrect: false, hint: '"drew" is V2 past! Passive uses V3: draw → drew → ___.' },
              { text: 'draw', isCorrect: false, hint: '"draw" is V1 base verb. Pick the irregular V3!' }
            ],
            agentChoices: [
              {
                text: 'by talented Grade 5 students. (Keep "by..." — celebrates the artists!)',
                shortEnding: 'by talented Grade 5 students.',
                isCorrect: true,
                reason: 'Expert judgment! On a school gallery label, credit the young artists with "by..."!'
              },
              {
                text: 'by someone. (Leave out who drew them)',
                shortEnding: 'by someone.',
                isCorrect: false,
                hint: 'Think of the parents visiting the gallery! Should we give credit to "talented Grade 5 students"?'
              }
            ],
            full: 'These colourful maps are drawn by talented Grade 5 students.'
          }
        ]
      },

      // 24. Affective Engineering Value Moment (A1)
      {
        id: 'scr_value',
        type: 'value',
        stage_id: 'stage_6_value',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.A1',
        badge: 'Values in Action • Engineering Safety',
        title: 'Safety and honesty first',
        cue: 'Choose what a caring engineer would do.',
        guideIntro: 'Think like a caring engineer! School buses will cross your bridge tomorrow. What is the honest and safe choice?',
        image: 'assets/team_engineers.jpg',
        scenario:
          'School buses will cross your new bridge tomorrow. Your team finished early, and someone says: "Let\'s skip the last cable safety check to go home!"',
        quote: 'Safe bridges are built by honest, careful teams.',
        sign: 'Bridge Rule: Every cable is checked before the bridge is opened.',
        quoteAudio: 'val_quote',
        choices: [
          {
            id: 'val_inspect',
            title: 'Check every cable carefully before opening the bridge.',
            tag: 'Integrity & Care',
            response: 'Wonderful! Careful, honest workers protect lives every day.'
          },
          {
            id: 'val_team',
            title: 'Divide the checklist with teammates so nothing is missed.',
            tag: 'Teamwork',
            response: 'Great leadership! Great work is done when teams care together.'
          }
        ]
      },

      // 25–27. Independent Mastery Checks (Emerald Mastery Path — 1 Question Per Screen, No Hints)
      {
        id: 'scr_mast_1',
        type: 'mcq',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        objective_id: 'EW5.U3.GRAM.O1',
        isMastery: true,
        badge: '🟢 Mastery Check (No Hints)',
        cue: 'Choose the right verb form.',
        guideIntro: 'Final mastery check one! Choose cleanly without hints: Tigers... in India.',
        image: 'assets/scene_tigers_india.jpg',
        animPreset: 'india_tigers',
        prompt: 'Tigers ___ in India.',
        audio: 'mast_1',
        hideAudioUntilSolved: true,
        maxAttempts: 1,
        options: [
          { text: 'are found', isCorrect: true },
          { text: 'is found', isCorrect: false, misconception: 'ERR_PLURAL_IS_INSTEAD_OF_ARE' },
          { text: 'found', isCorrect: false, misconception: 'ERR_MISSING_BE_VERB' }
        ]
      },
      {
        id: 'scr_mast_2',
        type: 'mcq',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        objective_id: 'EW5.U3.GRAM.O1',
        isMastery: true,
        badge: '🟢 Mastery Check (No Hints)',
        cue: 'Choose the right verb form.',
        guideIntro: 'Final check two! Think about uncountable nouns: Milk... in all supermarkets.',
        image: 'assets/scene_milk_market.jpg',
        animPreset: 'milk_market',
        prompt: 'Milk ___ in all supermarkets.',
        audio: 'mast_3',
        hideAudioUntilSolved: true,
        maxAttempts: 1,
        options: [
          { text: 'is sold', isCorrect: true },
          { text: 'are sold', isCorrect: false, misconception: 'ERR_UNCOUNTABLE_ARE' },
          { text: 'sold', isCorrect: false, misconception: 'ERR_MISSING_BE_VERB' }
        ]
      },
      {
        id: 'scr_mast_3',
        type: 'mcq',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        objective_id: 'EW5.U3.GRAM.O4',
        isMastery: true,
        badge: '🟢 Mastery Check (No Hints)',
        cue: 'Choose the right answer to the question.',
        guideIntro: 'Last mastery check! Answer the question clearly: Who is food grown by?',
        image: 'assets/scene_farm_crops.jpg',
        animPreset: 'farm_crops',
        prompt: 'Who is food grown by?',
        audio: 'mast_5',
        hideAudioUntilSolved: true,
        maxAttempts: 1,
        options: [
          { text: 'Food is grown by farmers.', isCorrect: true },
          { text: 'Food are grown by farmers.', isCorrect: false, misconception: 'ERR_UNCOUNTABLE_ARE' },
          { text: 'Farmers is grown food.', isCorrect: false, misconception: 'ERR_WORD_ORDER' }
        ]
      },

      // 28. Mastery Verification Action Gate (Triggers Praise OR Remedial Review -> Second Check)
      {
        id: 'scr_mastery_gate',
        type: 'mastery_gate',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        badge: '🟢 Mastery Check • Next Step',
        title: 'Ready for your next step?',
        cue: 'Tap Check my mastery to see your next step.',
        guideIntro: 'Final checkpoint! Tap Check my mastery to see your next step.',
        guideAudio: 'mast_gate_prompt',
        audio: 'mast_gate_prompt',
        passAudio: 'mast_pass_praise',
        passThreshold: 'all'
      },

      // 29. Conditional Remedial Video + Step-by-Step Guide (Injected only if initial mastery < 3/3)
      {
        id: 'scr_mastery_remedial',
        type: 'mastery_remedial',
        stage_id: 'stage_7_mastery',
        pathType: 'remedial',
        dynamicOnly: true,
        badge: '💛 Remedial Coaching • 4-Step Guide',
        title: 'Four steps to a passive sentence',
        cue: 'Watch the four steps, then tap I\'m ready.',
        guideIntro: 'Watch closely! Receiver first, then is or are, then V3, and by the doer. Look how it builds our sentence!',
        audio: 'formula_arrange_demo',
        videoSrc: 'assets/video/forge_build_built.mp4',
        steps: [
          { num: 1, title: 'Put the Receiver / Thing first', detail: 'Example: "The bridge" — who receives the action.', cls: 'm-obj' },
          { num: 2, title: 'Add Helper "is" or "are"', detail: '1 item or uncountable (milk, bread, wood) → is. 2+ items → are.', cls: 'm-be' },
          { num: 3, title: 'Use Past Participle (V3)', detail: 'Regular verbs add -ed (designed). Irregular verbs change form (build → built).', cls: 'm-v3' },
          { num: 4, title: 'Add "(by doer)" only if needed', detail: 'Keep "by engineers" when naming who did it helps the reader.', cls: 'm-agent' }
        ]
      },

      // 30. Conditional Second Mastery Check (Injected after scr_mastery_remedial)
      {
        id: 'scr_mastery_recheck',
        type: 'mastery_recheck',
        stage_id: 'stage_7_mastery',
        pathType: 'remedial',
        dynamicOnly: true,
        objective_id: 'EW5.U3.GRAM.O3',
        badge: '💛 Second Mastery Check • Rematch',
        title: 'One more check',
        cue: 'Choose the sentence that follows all four steps.',
        guideIntro: 'One more check! Use the steps you just reviewed.',
        guideAudio: 'guide_recheck_intro',
        prompt: 'Active: "Engineers design the bridge." → Which passive sentence follows all 4 steps?',
        options: [
          { text: 'The bridge is designed by engineers.', isCorrect: true, feedback: 'Yes! Receiver ("The bridge") + is + V3 ("designed") + by engineers. Mastery achieved!' },
          { text: 'The bridge are designed by engineers.', isCorrect: false, misconception: 'ERR_SINGULAR_ARE_INSTEAD_OF_IS' },
          { text: 'The bridge is design by engineers.', isCorrect: false, misconception: 'ERR_V1_INSTEAD_OF_V3' },
          { text: 'Engineers is designed the bridge.', isCorrect: false, misconception: 'ERR_WORD_ORDER' }
        ]
      },

      // 31. Celebratory Mastery Map & Performance Report (with explicit Mastery Status)
      {
        id: 'scr_finale',
        type: 'finale',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        badge: 'Mission Complete',
        title: 'Mission complete',
        guideIntro: 'Mission complete! Well done for your hard work today.'
      },

      // ===== v1.5 additions (PEDAGOGY v1.4 alignment) — order is set by screenOrder below =====

      // Mission break: save point between Mission 1 (Discover & Practise) and Mission 2 (Apply & Master)
      {
        id: 'scr_mission_break',
        type: 'mission_break',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        badge: 'Mission 1 Complete',
        title: 'Mission 1 complete',
        guideIntro: 'Mission one complete! You discovered how passive sentences are built. Take a short break, or continue to mission two.',
        guideAudio: 'guide_scr_mission_break',
        recap: [
          { cls: 'm-obj', text: 'The thing comes first: "The bridge…"' },
          { cls: 'm-be', text: 'One thing or uncountable → is. Two or more → are.' },
          { cls: 'm-v3', text: 'Then the third form (V3): built, made, designed.' },
          { cls: 'm-agent', text: 'Add "by…" only when we need to say who.' }
        ]
      },

      // Mission 2 opener: spaced retrieval of Mission 1 (PEDAGOGY A5 recycling)
      {
        id: 'scr_retrieval',
        type: 'quick_round',
        mode: 'retrieval',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        badge: 'Mission 2 • Quick Memory Check',
        title: 'Do you remember?',
        cue: 'Tap the right answer.',
        guideIntro: 'Welcome to mission two! Let\'s remember what you learned. Tap the right answer.',
        guideAudio: 'guide_scr_retrieval',
        items: [
          { objective_id: 'EW5.U3.GRAM.O1', prompt: 'The bridge ___ made of stone.', options: ['is', 'are'], answer: 'is' },
          { objective_id: 'EW5.U3.GRAM.O1', prompt: 'Bridges ___ built by engineers.', options: ['are', 'is'], answer: 'are' },
          { objective_id: 'EW5.U3.GRAM.O2', prompt: 'build → V3 ?', options: ['builded', 'built'], answer: 'built' },
          { objective_id: 'EW5.U3.GRAM.O1', prompt: 'Wood ___ used to make bridges.', options: ['are', 'is'], answer: 'is' }
        ]
      },

      // O4 discovery: statement → question transformation (before the Q&A practice)
      {
        id: 'scr_q_morph',
        type: 'question_morph',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O4',
        badge: 'Grammar Discovery • Passive Questions',
        title: 'From sentence to question',
        cue: 'Tap Next step to see each move.',
        guideIntro: 'Watch how a passive sentence turns into a question. Tap Next step to see each move.',
        guideAudio: 'guide_scr_q_morph',
        examples: [
          {
            statement: ['Bread', 'is', 'baked', 'in ovens', '.'],
            roles: ['obj', 'be', 'v3', 'rest', 'punct'],
            answerIdx: 3,
            qWord: 'Where',
            qWhy: '"in ovens" is a place → Where',
            question: 'Where is bread baked?',
            statementAudio: null,
            questionAudio: 'qm_bread_q'
          },
          {
            statement: ['Large stones', 'are', 'cut', 'by workers', '.'],
            roles: ['obj', 'be', 'v3', 'agent', 'punct'],
            answerIdx: 3,
            qWord: 'Who',
            qWhy: '"by workers" is a person → Who … by?',
            keepBy: true,
            question: 'Who are large stones cut by?',
            statementAudio: 'pb_stone_cut',
            questionAudio: 'qm_stones_q'
          }
        ],
        stepCaptions: [
          'Step 1: Find the answer part of the sentence.',
          'Step 2: Swap it for a question word at the front.',
          'Step 3: "is / are" jumps to the front, after the question word.',
          'Step 4: The thing gets a small letter, and "." becomes "?".'
        ],
        ccq: {
          prompt: 'In a passive question, where does "is / are" go?',
          options: [
            { text: 'Right after the question word (Where is…)', isCorrect: true, feedback: 'Exactly! Question word + is / are + thing + V3 ?' },
            { text: 'At the end of the question', isCorrect: false, hint: 'Look again at step 3: is / are jumps near the front.' },
            { text: 'After the 3rd form (V3)', isCorrect: false, hint: 'The 3rd form stays near the end. Watch where is / are moved in step 3.' }
          ]
        }
      },

      // Freer production (PEDAGOGY A3 stage 5 + B1): build sentences that are correct AND make sense
      {
        id: 'scr_factory',
        type: 'factory',
        stage_id: 'stage_5_hots',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Your Turn • Sentence Factory',
        title: 'The passive sentence factory',
        cue: 'Build three different sentences that make sense.',
        guideIntro: 'Welcome to the Passive Sentence Factory! Choose a thing, is or are, a verb and an ending. Build three different sentences that make sense.',
        guideAudio: 'guide_scr_factory',
        goal: 3,
        receivers: [
          { text: 'Bread', number: 'uncountable' },
          { text: 'Cakes', number: 'plural' },
          { text: 'The bridge', number: 'singular' },
          { text: 'Tunnels', number: 'plural' }
        ],
        verbs: [
          { text: 'baked' }, { text: 'made' }, { text: 'built' }, { text: 'dug' }, { text: 'designed' },
          { text: 'build', isV1: true, v3: 'built' }
        ],
        endings: ['in ovens.', 'by engineers.', 'under the river.', 'of stone.'],
        valid: {
          'Bread': { verbs: ['baked', 'made'], endings: { baked: ['in ovens.'], made: ['in ovens.'] } },
          'Cakes': { verbs: ['baked', 'made'], endings: { baked: ['in ovens.'], made: ['in ovens.'] } },
          'The bridge': { verbs: ['built', 'designed', 'made'], endings: { built: ['by engineers.', 'of stone.'], designed: ['by engineers.'], made: ['of stone.'] } },
          'Tunnels': { verbs: ['dug', 'built', 'designed'], endings: { dug: ['under the river.', 'by engineers.'], built: ['under the river.', 'by engineers.'], designed: ['by engineers.'] } }
        }
      },

      // v2 speaking practice: record → compare with the teacher → self-check (nothing is saved)
      {
        id: 'scr_speak',
        type: 'speak',
        stage_id: 'stage_5_hots',
        pathType: 'core',
        badge: 'Your Voice • Speaking Practice',
        title: 'Say it like the teacher',
        cue: 'Listen, record yourself, then compare.',
        guideIntro: 'Now it\'s your turn to speak! Listen to the teacher, record yourself, then compare the two.',
        guideAudio: 'guide_scr_speak',
        retryAudio: 'hint_say_again',
        autoCheck: true,
        items: [
          { text: 'Large stones are cut by workers.', audio: 'pb_stone_cut', image: 'assets/hero_stone_bridge.jpg',
            keyWords: ['are', 'cut'],
            stressTip: 'Keep "are" and "by" light and quick — stress the bold words.',
            stressWords: [
              { text: 'Large', strong: true }, { text: 'STONES', strong: true }, { text: 'are', strong: false },
              { text: 'CUT', strong: true }, { text: 'by', strong: false }, { text: 'WORKers.', strong: true }
            ],
            parts: [{ text: 'Large stones', role: 'obj' }, { text: 'are', role: 'be' }, { text: 'cut', role: 'v3' }, { text: 'by workers.', role: 'agent' }] },
          { text: 'Large bridges are designed by engineers.', audio: 'lab_pas_1', image: 'assets/suspension_bridge.jpg',
            keyWords: ['are', 'designed'],
            stressTip: 'Keep "are" and "by" light and quick — stress the bold words.',
            stressWords: [
              { text: 'Large', strong: true }, { text: 'BRIDges', strong: true }, { text: 'are', strong: false },
              { text: 'deSIGNED', strong: true }, { text: 'by', strong: false }, { text: 'engiNEERS.', strong: true }
            ],
            parts: [{ text: 'Large bridges', role: 'obj' }, { text: 'are', role: 'be' }, { text: 'designed', role: 'v3' }, { text: 'by engineers.', role: 'agent' }] },
          { text: 'Bread is made by bakers.', audio: 'lab_pas_3', image: 'assets/scene_bread_basket.jpg',
            keyWords: ['is', 'made'],
            stressTip: 'Keep "is" and "by" light and quick — stress the bold words.',
            stressWords: [
              { text: 'BREAD', strong: true }, { text: 'is', strong: false }, { text: 'MADE', strong: true },
              { text: 'by', strong: false }, { text: 'BAKers.', strong: true }
            ],
            parts: [{ text: 'Bread', role: 'obj' }, { text: 'is', role: 'be' }, { text: 'made', role: 'v3' }, { text: 'by bakers.', role: 'agent' }] }
        ]
      },

      // Mission 1 Game: Noro's Luminous Quest — Past Participle Diamonds
      {
        id: 'scr_game_diamonds',
        type: 'game_embed',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O2',
        badge: '🎮 Mission 1 Game • Past Participle Diamonds',
        title: "Noro's luminous quest",
        cue: 'Find the third-form diamonds and dodge Smogblot.',
        noGuide: 'embedded game: its rules are shown inside the game frame (guide line to add with the next voice batch)',
        gameId: 'past-participle-quest',
        gameSrc: 'games/past-participle-quest.html'
      },

      // Mission 2 Fluency Game: Noro's Verb-Gate Runner (Present Simple Passive Edition)
      {
        id: 'scr_game_runner',
        type: 'game_embed',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O2',
        badge: '🎮 Mission 2 Fluency Game • Verb-Gate Runner',
        title: "Noro's verb-gate runner",
        cue: 'Tap each third-form gate and collect passive orbs.',
        noGuide: 'embedded game: its rules are shown inside the game frame (guide line to add with the next voice batch)',
        gameId: 'verb-gate-runner',
        gameSrc: 'games/verb-gate-runner.html'
      },

      // Mastery O2: typed V3 (no hints, one attempt)
      {
        id: 'scr_mast_v3',
        type: 'check',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        objective_id: 'EW5.U3.GRAM.O2',
        isMastery: true,
        badge: '🟢 Mastery Check (No Hints)',
        cue: 'Type the third form of the verb.',
        guideIntro: 'Type the third form of grow: Vegetables are… on farms.',
        guideAudio: 'guide_scr_mast_v3',
        image: 'assets/scene_farm_crops.jpg',
        animPreset: 'farm_crops',
        maxAttempts: 1,
        item: { kind: 'type', before: 'Vegetables are', after: 'on farms.', base: 'grow', answer: 'grown', v2: 'grew', full: 'Vegetables are grown on farms.' }
      },

      // Mastery O3: build the sentence with extra (distractor) tiles
      {
        id: 'scr_mast_build',
        type: 'check',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        objective_id: 'EW5.U3.GRAM.O3',
        isMastery: true,
        badge: '🟢 Mastery Check (No Hints)',
        cue: 'Build the passive sentence without the extra tiles.',
        guideIntro: 'Build the passive sentence. Be careful: some tiles are extra.',
        guideAudio: 'guide_scr_mast_build',
        image: 'assets/tunnel_construction.jpg',
        maxAttempts: 1,
        item: {
          kind: 'build',
          tiles: ['by big machines.', 'The tunnel', 'dug', 'are', 'is', 'dig'],
          target: ['The tunnel', 'is', 'dug', 'by big machines.'],
          traps: { are: 'ERR_SINGULAR_ARE_INSTEAD_OF_IS', dig: 'ERR_V1_INSTEAD_OF_V3' },
          full: 'The tunnel is dug by big machines.'
        }
      }
    ],

    // v1.5: explicit lesson order (two missions). Screens not listed keep their array order after these.
    screenOrder: [
      // Mission 1 — Discover & Practise
      'scr_situation_1', 'scr_warmup_ccq',
      'scr_machine_1', 'scr_ccq_1', 'scr_machine_2', 'scr_ccq_2', 'scr_machine_3', 'scr_ccq_3',
      'scr_interpret_1', 'scr_say_marker', 'scr_rule_anchor', 'scr_game_diamonds', 'scr_p1', 'scr_p2', 'scr_p3', 'scr_p4', 'scr_tile_builder',
      'scr_mission_break',
      // Mission 2 — Apply & Master
      'scr_retrieval', 'scr_interactive_video', 'scr_tunnel_seq', 'scr_by_with',
      'scr_q_morph', 'scr_qa_1', 'scr_qa_2',
      'scr_factory', 'scr_game_runner', 'scr_speak',
      'scr_hots_fix', 'scr_hots_eval', 'scr_hots_create',
      'scr_value',
      'scr_mast_1', 'scr_mast_2', 'scr_mast_v3', 'scr_mast_build', 'scr_mast_3',
      'scr_mastery_gate', 'scr_mastery_remedial', 'scr_mastery_recheck', 'scr_finale'
    ],
    mission2Start: 'scr_retrieval',
    // Progress without numbers (PEDAGOGY A6): four named stops on the mission map; the label turns to Mission 2 after the break
    progressMap: {
      stops: [
        { label: 'Discover', start: 'scr_situation_1' },
        { label: 'Practise', start: 'scr_rule_anchor' },
        { label: 'Use', start: 'scr_factory' },
        { label: 'Check', start: 'scr_mast_1' }
      ],
      missionBreak: 'scr_mission_break',
      missions: ['Mission 1', 'Mission 2']
    },

    // v1.5: second-check bank — one NEW item per objective, used only for objectives missed in the final check
    recheckBank: {
      'EW5.U3.GRAM.O1': {
        objective_id: 'EW5.U3.GRAM.O1', kind: 'choose', image: 'assets/scene_bread_basket.jpg',
        prompt: 'Cakes ___ in this bakery.',
        options: [
          { text: 'are made', isCorrect: true },
          { text: 'is made', isCorrect: false, misconception: 'ERR_PLURAL_IS_INSTEAD_OF_ARE' },
          { text: 'make', isCorrect: false, misconception: 'ERR_MISSING_BE_VERB' }
        ],
        full: 'Cakes are made in this bakery.'
      },
      'EW5.U3.GRAM.O2': {
        objective_id: 'EW5.U3.GRAM.O2', kind: 'type', image: 'assets/scene_stream_bridge.jpg',
        before: 'Bridges are', after: 'across rivers.', base: 'build', answer: 'built', v2: 'built',
        full: 'Bridges are built across rivers.'
      },
      'EW5.U3.GRAM.O3': {
        objective_id: 'EW5.U3.GRAM.O3', kind: 'build', image: 'assets/hero_stone_bridge.jpg',
        tiles: ['by engineers.', 'designed', 'The bridge', 'are', 'is', 'design'],
        target: ['The bridge', 'is', 'designed', 'by engineers.'],
        traps: { are: 'ERR_SINGULAR_ARE_INSTEAD_OF_IS', design: 'ERR_V1_INSTEAD_OF_V3' },
        full: 'The bridge is designed by engineers.', audio: 'off_bridge_designed'
      },
      'EW5.U3.GRAM.O4': {
        objective_id: 'EW5.U3.GRAM.O4', kind: 'choose', image: 'assets/scene_bread_basket.jpg',
        prompt: 'Which question is correct?',
        options: [
          { text: 'Where is bread baked?', isCorrect: true },
          { text: 'Where bread is baked?', isCorrect: false, misconception: 'ERR_Q_AUX_ORDER' },
          { text: 'Where are bread baked?', isCorrect: false, misconception: 'ERR_UNCOUNTABLE_ARE' }
        ],
        full: 'Where is bread baked?'
      }
    }
  };
})(window);