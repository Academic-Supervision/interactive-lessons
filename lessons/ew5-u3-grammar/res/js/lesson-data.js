/**
 * Declarative Micro-Screen Blueprint (v3.0) — EW5 Unit 3 Grammar (PB p.43 + WB p.24/30)
 * - Responsive widescreen 1-focus / 1-question micro-screens (zero vertical scroll)
 * - Rich Pixar-style 3D illustrations + interactive hotspots
 * - True Flying + Letter-Morphing Active -> Passive Simulation Machine
 * - Embedded Situational Interactive Documentary Video (Authentic British studio audio + checkpoints)
 * - Adaptive Scaffolding Boosters + HOTS + Stars/Likes/Streaks + Objective Telemetry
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
      subtitle: "Pupil's Book p. 43 • Workbook pp. 24 & 30"
    },

    objectives: [
      {
        id: 'EW5.U3.GRAM.O1',
        code: 'O1',
        type: 'cognitive',
        title_en: 'Choose "is" (singular / uncountable) vs. "are" (plural) accurately',
        title_ar: 'التمييز بين is (للمفرد وغير المعدود) و are (للجمع)'
      },
      {
        id: 'EW5.U3.GRAM.O2',
        code: 'O2',
        type: 'skill',
        title_en: 'Use the correct Past Participle (V3) in passive sentences',
        title_ar: 'استخدام التصريف الثالث الصحيح (V3) للأفعال القياسية والشاذة'
      },
      {
        id: 'EW5.U3.GRAM.O3',
        code: 'O3',
        type: 'skill',
        title_en: 'Construct and sequence passive statements about real processes',
        title_ar: 'تركيب وترتيب جمل المبني للمجهول في وصف خطوات العمل'
      },
      {
        id: 'EW5.U3.GRAM.O4',
        code: 'O4',
        type: 'skill',
        title_en: 'Form and answer Wh- questions in Present Simple Passive',
        title_ar: 'تكوين الأسئلة والإجابات بصيغة المبني للمجهول'
      },
      {
        id: 'EW5.U3.GRAM.A1',
        code: 'A1',
        type: 'affective',
        title_en: 'Value engineering precision, safety honesty, and teamwork',
        title_ar: 'تقدير إتقان العمل، الأمانة في السلامة، وتكامل أدوار الفريق'
      }
    ],

    adaptiveBoosters: {
      boost_o1: {
        id: 'boost_o1',
        type: 'adaptive_sorter',
        pathType: 'remedial',
        objective_id: 'EW5.U3.GRAM.O1',
        badge: '💛 Guided Support • Helper Check (is / are)',
        title: 'Let’s Practise IS vs. ARE Together',
        cue: 'Tap each noun card into the matching box!',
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
        title: 'Let’s Match Base Verbs → Past Participle (V3)',
        cue: 'Tap a green base verb, then match its crimson V3 form!',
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
        title: 'Think Like an Editor: Fix & Choose Passive Style',
        cue: 'Unlocked by your strong accuracy! Solve two higher-level editor puzzles.',
        guideIntro: 'Super streak! Because your score is strong, you unlocked a Gold Challenge Mission!',
        audio: 'challenge_unlock_praise',
        tasks: [
          {
            id: 'ch_t1',
            prompt: 'A reporter wrote: "Someone checks safety ropes every morning." Which sentence works BEST on an engineering safety board?',
            options: [
              { text: 'Safety ropes are checked every morning.', isCorrect: true, feedback: 'Brilliant! Removing "by someone" keeps the safety notice crisp and natural.' },
              { text: 'Safety ropes is checked by someone every day.', isCorrect: false, hint: 'Check TWO things: plural "ropes" needs "are", and vague "by someone" isn\'t helpful!' },
              { text: 'Someone checking safety ropes every morning.', isCorrect: false, hint: 'To highlight what happens to the ropes regularly, lead with "Safety ropes" + are + V3!' }
            ]
          },
          {
            id: 'ch_t2',
            prompt: 'Spot the ONLY grammatically accurate passive question & answer pair:',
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
        title: 'A Drive Past the Stone Bridge',
        cue: 'Listen to Omar and Dad, then tap the green roadside sign!',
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
        dadAudio: 'sit_dad_1'
      },

      // 2. Real-Life Situation Part 2 (Eye-level straight-on view in front of the green sign)
      {
        id: 'scr_situation_2',
        type: 'situation_sign',
        stage_id: 'stage_1_hook',
        pathType: 'core',
        badge: 'Roadside Discovery • Look Closer',
        title: 'Stone Bridge Visitor Sign',
        cue: 'Tap each notice line to listen — which words come FIRST?',
        guideIntro: 'Look closely at the Stone Bridge sign! Notice what comes first in every sentence. Tap any sentence to hear it!',
        image: 'assets/bridge_sign_front.jpg',
        models: [
          {
            plain: 'This bridge is made of stone.',
            detailBadge: '🏛️ Material: Sandstone',
            detailNote: 'Focus on WHAT the bridge is made of (carved stone).',
            pinLeft: '20%',
            pinTop: '44%',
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
            pinLeft: '14%',
            pinTop: '34%',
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
            pinLeft: '78%',
            pinTop: '38%',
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
        type: 'mcq',
        stage_id: 'stage_1_hook',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Quick Check • Focus & Meaning',
        cue: 'Think about what matters most in the sentence',
        guideIntro: 'Let us think! In the sentence, This bridge is made of stone, what do we care about MOST?',
        prompt: 'In "This bridge is made of stone.", what do we care about MOST?',
        audio: 'pb_model_1',
        maxAttempts: 2,
        options: [
          {
            iconKey: 'bridge',
            text: 'The bridge itself and what it is made of',
            isCorrect: true,
            feedback: 'Yes! When you look at a bridge, you notice the bridge first — not the workers\' names!'
          },
          {
            iconKey: 'workers',
            text: 'The names of the people who carried the stones',
            isCorrect: false,
            misconception: 'ERR_PASSIVE_FOCUS_MISCONCEPTION',
            hint: 'Look at the first two words: "This bridge...". Does the sign name any workers? Try again!'
          }
        ]
      },

      // 4. Flying + Letter-Morphing Machine #1 (Plural)
      {
        id: 'scr_machine_1',
        type: 'machine',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Grammar Discovery • Step 1 of 3',
        title: 'From Active to Passive: Watch Words Move!',
        cue: 'Press "Launch Simulation" to watch the receiver move & letters transform!',
        guideIntro: 'Here is our transformation machine! Tap Launch Simulation to watch how the active sentence flips into passive.',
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
        type: 'mcq',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Concept Check • 1 of 3',
        cue: 'Compare the active and passive sentences',
        guideIntro: 'Brain Spark check! In the passive sentence, Large bridges are designed by engineers, who becomes the star at the front?',
        contextBox: 'Active: Engineers design large bridges.  |  Passive: Large bridges are designed by engineers.',
        prompt: 'Both sentences are true! In the PASSIVE sentence, who becomes the STAR at the front?',
        audio: 'ccq_1',
        maxAttempts: 2,
        options: [
          {
            text: 'Large bridges (the receiver of the action)',
            isCorrect: true,
            feedback: 'Bullseye! The receiver flies to position #1 to become the star!'
          },
          {
            text: 'Engineers (the doer)',
            isCorrect: false,
            misconception: 'ERR_WORD_ORDER',
            hint: 'Remember which blue block flew across the machine to Slot #1!'
          }
        ]
      },

      // 6. 3rd Form Machine #2 (Singular + Laser Forge build -> built!)
      {
        id: 'scr_machine_2',
        type: 'machine',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O2',
        badge: 'Grammar Discovery • Step 2 of 3',
        title: 'Irregular Verb Morph: build → built',
        cue: 'Watch metallic "build" ride into the spark chamber and forge "built"!',
        guideIntro: 'Now watch an irregular verb inside the 3rd Form Machine! Tap Launch Simulation to see how build transforms!',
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
        type: 'mcq',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Concept Check • 2 of 3',
        cue: 'Who really does the action?',
        guideIntro: 'Quick check! A stone bridge is built by workers. Does a stone bridge build itself?',
        image: 'assets/hero_stone_bridge.jpg',
        animPreset: 'stone_bridge',
        contextBox: 'A stone bridge is built by workers.',
        prompt: 'Quick check! Does a stone bridge build itself?!',
        audio: 'ccq_2',
        maxAttempts: 2,
        options: [
          {
            text: 'No! Workers build it — the stone bridge RECEIVES the action.',
            isCorrect: true,
            feedback: 'Right! Even though "A stone bridge" is first, workers do the building!'
          },
          {
            text: 'Yes! The stones stack themselves into arches.',
            isCorrect: false,
            misconception: 'ERR_PASSIVE_FOCUS_MISCONCEPTION',
            hint: 'Imagine heavy stones climbing up by themselves! Look after "by" — who builds it?'
          }
        ]
      },

      // 8. Flying + Letter-Morphing Machine #3 (Uncountable + Suffix Swap ke -> de)
      {
        id: 'scr_machine_3',
        type: 'machine',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O1',
        badge: 'Grammar Discovery • Step 3 of 3',
        title: 'Uncountable Nouns & V3 Swap: make → made',
        cue: 'Watch why uncountable "Bread" chooses IS and "make" morphs to "made"',
        guideIntro: 'Watch out for uncountable nouns like bread! Launch the simulation to see whether it takes is or are.',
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
        type: 'mcq',
        stage_id: 'stage_2_discovery',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O1',
        badge: 'Concept Check • 3 of 3',
        cue: 'Check countable vs. uncountable nouns',
        guideIntro: 'Imagine a giant basket with lots of bread! Should we write is made or are made?',
        image: 'assets/scene_bread_basket.jpg',
        animPreset: 'bread_basket',
        contextBox: 'Bread ___ made by bakers.',
        prompt: 'Imagine a giant basket with LOTS of bread! Should we write "is" or "are"?',
        audio: 'ccq_3',
        maxAttempts: 2,
        options: [
          {
            text: 'is — because "bread" is uncountable (never "breads"!)',
            isCorrect: true,
            feedback: 'Genius! Uncountable things (bread, wood, milk, silk) ALWAYS take "is"!'
          },
          {
            text: 'are — because there is a lot of bread!',
            isCorrect: false,
            misconception: 'ERR_UNCOUNTABLE_ARE',
            hint: 'Careful! Can we count "1 bread, 2 breads"? No! Uncountable nouns always take "is".'
          }
        ]
      },

      // 10. Interactive Grammar Rule Builder (Arrange 4 blocks first + Live Simulation + 6 Verbs)
      {
        id: 'scr_rule_anchor',
        type: 'rule_anchor',
        stage_id: 'stage_3_anchor',
        pathType: 'core',
        badge: 'Build the Grammar Rule',
        title: 'Arrange the Passive Recipe!',
        cue: '1) Order the 4 building blocks  2) Check & explore V3 verbs',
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
          { id: 'f_agent', part: '(by ... / place)', role: 'Optional', sample: 'by engineers.', cls: 'm-agent' }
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
        title: 'How Real Bridges Are Built',
        cue: 'Watch the bridges in action and spot the passive voice!',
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
          prompt: 'These strong cables ________ by tall towers.',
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
        badge: 'Guided Practice • 1 of 4',
        cue: 'Choose the right passive verb form',
        guideIntro: 'Look at the picture! Complete the sentence: This suspension bridge... of metal.',
        image: 'assets/suspension_bridge.jpg',
        animPreset: 'harbor_bridge',
        prompt: 'This suspension bridge ________ of metal.',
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
            text: 'make',
            isCorrect: false,
            misconception: 'ERR_MISSING_BE_VERB',
            hint: 'A bridge cannot make itself! Use is / are + V3.'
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
        badge: 'Guided Practice • 2 of 4',
        cue: 'Check plural agreement & V3 form',
        guideIntro: 'Look carefully at the subject: Small bridges... across streams. Check plural and V3!',
        image: 'assets/scene_stream_bridge.jpg',
        animPreset: 'stream_bridge',
        prompt: 'Small bridges ________ across streams.',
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
        badge: 'Guided Practice • 3 of 4',
        cue: 'Check uncountable materials!',
        guideIntro: 'Careful with uncountable materials! Wood... to make some bridges.',
        image: 'assets/scene_wood_bridge.jpg',
        animPreset: 'wood_bridge',
        prompt: 'Wood ________ to make some bridges.',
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
            hint: '"Wood" is uncountable (like "bread") — use "is"!'
          },
          {
            text: 'using',
            isCorrect: false,
            misconception: 'ERR_MISSING_BE_VERB',
            hint: 'Don\'t forget the helper verb "is/are" + V3!'
          }
        ]
      },
      {
        id: 'scr_p4',
        type: 'mcq',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O2',
        adaptiveGroup: 'o2',
        badge: 'Guided Practice • 4 of 4',
        cue: 'Recall irregular V3: fly → flew → ___!',
        guideIntro: 'Time for an irregular verb! Planes... by pilots. Think: fly, flew, and third form!',
        image: 'assets/scene_plane_sky.jpg',
        animPreset: 'plane_flight',
        prompt: 'Planes ________ by pilots.',
        audio: 'prac_4',
        maxAttempts: 3,
        options: [
          {
            text: 'are flew',
            isCorrect: false,
            misconception: 'ERR_V2_INSTEAD_OF_V3',
            hint: '"flew" is V2 (Yesterday I flew). Passive uses V3: fly → flew → _____?'
          },
          {
            text: 'is flown',
            isCorrect: false,
            misconception: 'ERR_PLURAL_IS_INSTEAD_OF_ARE',
            hint: '"flown" is the right V3, but check "Planes" (plural)!'
          },
          {
            text: 'are flown',
            isCorrect: true,
            feedback: 'Super! "Planes are flown by pilots."'
          }
        ]
      },

      // 17. Reading & Sequencing Tunnel Construction (PB p.43 Ex.2)
      {
        id: 'scr_tunnel_seq',
        type: 'tunnel_match',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: "Reading & Matching • Pupil's Book p. 43 Ex. 2",
        title: 'Sequence How a Tunnel Is Built',
        cue: 'Match each sentence beginning on the left to its ending on the right!',
        guideIntro: 'Let us build the tunnel! First tap a numbered beginning on the left, then tap its matching ending on the right!',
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

      // 18. Word-Tile Sentence Builder + V3 Discovery Check
      {
        id: 'scr_tile_builder',
        type: 'tile_builder',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Word Order Practice • Workbook p. 30',
        title: 'Order the Words & Spot the V3 Verb',
        cue: '1) Put the passive sentence in order  2) Tap the Past Participle (V3)',
        guideIntro: 'Tap the word tiles in order to build the passive sentence, then click Check Sentence!',
        shuffled: ['people', 'is', 'English', 'by', 'spoken', 'many'],
        target: 'English is spoken by many people',
        v3Word: 'spoken',
        v3Rule: 'Past Participle (V3): speak → spoke → spoken',
        audio: 'ord_1',
        hint: 'Follow the order: [Thing: English] + [is] + [V3: spoken] + [by many people].'
      },

      // 19. Inspector Q&A #1 (PB p.43 Ex.3)
      {
        id: 'scr_qa_1',
        type: 'qa_workshop',
        stage_id: 'stage_4_practice',
        pathType: 'core',
        objective_id: 'EW5.U3.GRAM.O4',
        badge: "Passive Questions • 1 of 2 (PB p. 43)",
        clue: 'Where – bridges – built?',
        guideIntro: 'Site Inspector challenge! Use the clue Where, bridges, built, and pick the correct passive question.',
        questionAudio: 'qa_q1',
        answerAudio: 'qa_a1',
        questionOptions: [
          { text: 'Where are bridges built?', isCorrect: true },
          { text: 'Where bridges are built?', isCorrect: false, misconception: 'ERR_Q_AUX_ORDER', hint: 'In a question, "are" jumps BEFORE "bridges": Where + are + bridges...?' },
          { text: 'Where is bridges built?', isCorrect: false, misconception: 'ERR_PLURAL_IS_INSTEAD_OF_ARE', hint: '"bridges" is plural! Use "are".' }
        ],
        answerBox: ['across rivers', 'by engineers', 'for lifting things', 'in a bakery'],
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
        badge: "Passive Questions • 2 of 2 (PB p. 43)",
        clue: 'What – a crane – used for?',
        guideIntro: 'Second Inspector challenge! Use What, a crane, used for to choose the right passive question.',
        questionAudio: 'qa_q3',
        answerAudio: 'qa_a3',
        questionOptions: [
          { text: 'What is a crane used for?', isCorrect: true },
          { text: 'What are a crane used for?', isCorrect: false, misconception: 'ERR_SINGULAR_ARE_INSTEAD_OF_IS', hint: '"a crane" is ONE machine! Use "is".' },
          { text: 'What is a crane used?', isCorrect: false, misconception: 'ERR_MISSING_PREPOSITION_BY_FOR', hint: 'Keep "for" at the end — "used for" asks the purpose!' }
        ],
        answerBox: ['across rivers', 'by engineers', 'for lifting things', 'in a bakery'],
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
        cue: 'Spot and repair TWO grammar errors on the site notice!',
        guideIntro: 'Spot the mistakes on the construction site sign! An apprentice wrote TWO errors on that metal sign. Look closely: which repair fixes both?',
        image: 'assets/site_sign_real.jpg',
        animPreset: 'site_sign',
        signBrokenText: 'Huge tubes is lower into the trench by cranes.',
        signFixedText: 'Huge tubes are lowered into the trench by cranes.',
        prompt: 'An apprentice engineer made TWO mistakes in that sign. Which repair fixes BOTH?',
        audio: 'hots_fixed',
        hideAudioUntilSolved: true,
        maxAttempts: 2,
        options: [
          {
            text: 'Huge tubes are lowered into the trench by cranes.',
            isCorrect: true,
            feedback: 'Master Engineer! You caught BOTH: plural "tubes → are" AND V3 "lower → lowered"!'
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
        cue: 'Judge which sentence fits a museum poster best',
        guideIntro: 'Think like a museum designer! Which caption sounds clearest and puts the focus on the bridge?',
        image: 'assets/hero_bridge_tunnel.jpg',
        animPreset: 'museum_frame',
        prompt: 'You are designing a museum poster under a giant bridge photo. Which caption sounds MOST professional and clear?',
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
            hint: 'On a bridge poster, visitors want to read about the BRIDGE first — not "some unknown workers"!'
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
        title: 'Transform Active → Passive & Judge "by..."',
        cue: 'Step 1: Receiver  •  Step 2: is / are  •  Step 3: True V3  •  Step 4: Keep or omit "by..."',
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
                hint: 'Wait! Is "chefs" a surprising doer on a bread bakery sign, or obvious? Keep the focus on the bread & morning routine!'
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
        title: 'Safety & Honesty First!',
        cue: 'What would a caring engineer do?',
        guideIntro: 'Think like a caring engineer! School buses will cross your bridge tomorrow. What is the honest and safe choice?',
        image: 'assets/team_engineers.jpg',
        scenario:
          'School buses will cross your new bridge tomorrow. Your team finished early, and someone says: "Let\'s skip the last cable safety check to go home!"',
        quote: 'Safe bridges are built by honest, careful teams.',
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
        badge: '🟢 Mastery Check • 1 of 3 (No Hints)',
        cue: 'Show what you know independently!',
        guideIntro: 'Final mastery check one! Choose cleanly without hints: Tigers... in India.',
        image: 'assets/scene_tigers_india.jpg',
        animPreset: 'india_tigers',
        prompt: 'Tigers ________ in India.',
        audio: 'mast_1',
        hideAudioUntilSolved: true,
        maxAttempts: 1,
        options: [
          { text: 'are found', isCorrect: true },
          { text: 'is found', isCorrect: false, misconception: 'ERR_PLURAL_IS_INSTEAD_OF_ARE' },
          { text: 'find', isCorrect: false, misconception: 'ERR_MISSING_BE_VERB' }
        ]
      },
      {
        id: 'scr_mast_2',
        type: 'mcq',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        objective_id: 'EW5.U3.GRAM.O1',
        isMastery: true,
        badge: '🟢 Mastery Check • 2 of 3 (No Hints)',
        cue: 'Check countable vs. uncountable nouns',
        guideIntro: 'Final check two! Think about uncountable nouns: Milk... in all supermarkets.',
        image: 'assets/scene_milk_market.jpg',
        animPreset: 'milk_market',
        prompt: 'Milk ________ in all supermarkets.',
        audio: 'mast_3',
        hideAudioUntilSolved: true,
        maxAttempts: 1,
        options: [
          { text: 'is sold', isCorrect: true },
          { text: 'are sold', isCorrect: false, misconception: 'ERR_UNCOUNTABLE_ARE' },
          { text: 'sells', isCorrect: false, misconception: 'ERR_MISSING_BE_VERB' }
        ]
      },
      {
        id: 'scr_mast_3',
        type: 'mcq',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        objective_id: 'EW5.U3.GRAM.O4',
        isMastery: true,
        badge: '🟢 Mastery Check • 3 of 3 (No Hints)',
        cue: 'Answer the passive question accurately',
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
        badge: '🟢 Mastery Action Gate • Verify Score',
        title: 'Submit Your Mastery Check & Unlock Feedback!',
        cue: 'Press the action button to check your 3 mastery answers.',
        guideIntro: 'Final Checkpoint! Press Check My Mastery Score to unlock your badge or extra coaching.',
        audio: 'mast_gate_prompt',
        passAudio: 'mast_pass_praise',
        passThreshold: 3
      },

      // 29. Conditional Remedial Video + Step-by-Step Guide (Injected only if initial mastery < 3/3)
      {
        id: 'scr_mastery_remedial',
        type: 'mastery_remedial',
        stage_id: 'stage_7_mastery',
        pathType: 'remedial',
        dynamicOnly: true,
        badge: '💛 Remedial Coaching • 4-Step Guide',
        title: 'Quick Video & Step-by-Step Passive Guide',
        cue: 'Review each step or play the clip, then click Ready for Rematch Check!',
        guideIntro: 'Watch closely! Receiver first, then is or are, then V3, and by the doer. Look how it builds our sentence!',
        audio: 'formula_arrange_demo',
        videoSrc: 'assets/video/forge_build_built.mp4',
        steps: [
          { num: 1, title: 'Put the Receiver / Thing first', detail: 'Example: "The bridge" — who receives the action.', cls: 'm-obj' },
          { num: 2, title: 'Add Helper "is" or "are"', detail: '1 item or uncountable (milk, bread, wood) → IS. 2+ items → ARE.', cls: 'm-be' },
          { num: 3, title: 'Use Past Participle (V3)', detail: 'Regular verbs add -ed (designed). Irregular verbs change form (build → built).', cls: 'm-v3' },
          { num: 4, title: 'Add "(by doer)" only if needed', detail: 'Keep "by engineers" when naming WHO helps the reader.', cls: 'm-agent' }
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
        title: 'Apply the 4-Step Guide One More Time!',
        cue: 'Choose the exact passive sentence using your step-by-step guide.',
        guideIntro: 'The bridge is designed by engineers.',
        audio: 'off_bridge_designed',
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
        badge: 'Mission Summary & Performance Report',
        title: 'Your Present Simple Passive Report',
        guideIntro: 'Mission complete! Review your mastery stars, objective progress, and final report below!'
      }
    ]
  };
})(window);
