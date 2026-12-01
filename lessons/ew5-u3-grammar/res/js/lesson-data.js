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
        objective_id: 'EW5.U3.GRAM.O1',
        badge: '⚡ Adaptive Boost • Helper Check',
        title: 'Quick Power-Up: IS or ARE?',
        cue: 'Tap each card into the right box!',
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
        objective_id: 'EW5.U3.GRAM.O2',
        badge: '⚡ Adaptive Boost • V3 Forge',
        title: 'Quick Power-Up: Match Base Verb → V3',
        cue: 'Tap a green verb, then tap its crimson V3 form!',
        guideIntro: 'Time for a V3 power-up! Tap a green base verb on the left, then tap its matching third form on the right!',
        pairs: [
          { v1: 'fly', v3: 'flown', audio: 'v3_fly' },
          { v1: 'dig', v3: 'dug', audio: 'v3_dig' },
          { v1: 'build', v3: 'built', audio: 'v3_build' },
          { v1: 'grow', v3: 'grown', audio: 'v3_grow' }
        ]
      }
    },

    screens: [
      // 1. Real-Life Natural Situation (Opens immediately after the 3D School Portal!)
      {
        id: 'scr_situation_1',
        type: 'situation_trip',
        stage_id: 'stage_1_hook',
        badge: 'Real-Life Story • Part 1',
        title: 'On the Way to School with Dad...',
        cue: 'Listen to Omar & Dad, then click the green STONE BRIDGE sign!',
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
        signInstruction: 'Your turn! Click the green Stone Bridge sign to zoom in and read it.',
        signInstructionShort: 'Your turn! Click the green STONE BRIDGE sign on the roadside to zoom in!',
        signInstructionAudio: 'sit_instr',
        omarLine: 'Whoa, Dad! Look out the window! That stone bridge is huge! Who built all of this?',
        dadLine: 'Engineers and workers, Omar! Wait till you see how giant stone bridges are built.',
        omarAudio: 'sit_omar_1',
        dadAudio: 'sit_dad_1'
      },

      // 3. Real-Life Situation Part 2 (Zoomed Stone Bridge + Green Heritage Signboard)
      {
        id: 'scr_situation_2',
        type: 'situation_sign',
        stage_id: 'stage_1_hook',
        badge: 'Roadside Bridge Sign • Zoomed View',
        title: 'Zoomed In: Stone Bridge Visitor Sign',
        cue: 'Notice what appears FIRST on every sentence!',
        guideIntro: 'Look closely at the Stone Bridge sign! Notice what comes first in every sentence. Tap any sentence to hear it!',
        image: 'assets/bridge_sign_zoom.jpg',
        models: [
          {
            plain: 'This bridge is made of stone.',
            detailBadge: '🏛️ Material: Sandstone',
            detailNote: 'Focus on WHAT the bridge is made of (carved stone).',
            pinLeft: '28%',
            pinTop: '48%',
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
            pinLeft: '21%',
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
            pinLeft: '36%',
            pinTop: '32%',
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

      // 4. Warm-Up CCQ (Meaning Before Form)
      {
        id: 'scr_warmup_ccq',
        type: 'mcq',
        stage_id: 'stage_1_hook',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Think About It',
        cue: 'Tap the best answer',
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

      // 5. Flying + Letter-Morphing Machine #1 (Plural)
      {
        id: 'scr_machine_1',
        type: 'machine',
        stage_id: 'stage_2_discovery',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Transformation Simulation • 1 of 3',
        title: 'Watch Words Move & Letters Transform!',
        cue: 'Press "Launch Simulation" or step manually (1 → 4)',
        guideIntro: 'Here is our transformation machine! Tap Launch Simulation to watch how the active sentence flips into passive.',
        media: { type: 'video', src: 'assets/video/bridge_build.mp4', label: 'Engineers design → Bridges are designed!' },
        activeFocus: 'Engineers (DOER) are highlighted first.',
        passiveFocus: 'Large bridges (RESULT) take the spotlight first!',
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

      // 6. Clever CCQ #1
      {
        id: 'scr_ccq_1',
        type: 'mcq',
        stage_id: 'stage_2_discovery',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Brain Spark • Check 1',
        cue: 'Compare both sentences',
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

      // 7. 3rd Form Machine #2 (Singular + Laser Forge build -> built!)
      {
        id: 'scr_machine_2',
        type: 'machine',
        stage_id: 'stage_2_discovery',
        objective_id: 'EW5.U3.GRAM.O2',
        badge: '3rd Form Machine • 2 of 3',
        title: 'Inside the 3rd Form Machine: build → built!',
        cue: 'Watch metallic "build" ride into the spark chamber and forge "built"!',
        guideIntro: 'Now watch an irregular verb inside the 3rd Form Machine! Tap Launch Simulation to see how build transforms!',
        media: { type: 'video', src: 'assets/video/forge_build_built.mp4', hasSfx: true, label: '3D 3rd Form Machine: build → built!' },
        activeFocus: 'Workers (DOER) start the active sentence.',
        passiveFocus: 'A stone bridge (RESULT) leads the passive sentence!',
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

      // 8. Clever CCQ #2
      {
        id: 'scr_ccq_2',
        type: 'mcq',
        stage_id: 'stage_2_discovery',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Brain Spark • Check 2',
        cue: 'Think carefully!',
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

      // 9. Flying + Letter-Morphing Machine #3 (Uncountable + Suffix Swap ke -> de)
      {
        id: 'scr_machine_3',
        type: 'machine',
        stage_id: 'stage_2_discovery',
        objective_id: 'EW5.U3.GRAM.O1',
        badge: 'Transformation Simulation • 3 of 3',
        title: 'Watch Uncountable Nouns & Letter Swaps!',
        cue: 'Watch "Bread" choose IS and "make" morph to "made"',
        guideIntro: 'Watch out for uncountable nouns like bread! Launch the simulation to see whether it takes is or are.',
        media: { type: 'image', src: 'assets/scene_bread_basket.jpg', gauge: '🍞 Bread = Uncountable (No "-s") → ALWAYS IS!', label: 'Uncountable Material Rule → IS' },
        activeFocus: 'Bakers (DOER) come first in Active voice.',
        passiveFocus: 'Bread (UNCOUNTABLE RESULT) always takes IS first!',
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

      // 10. Clever CCQ #3 (The Uncountable Trap)
      {
        id: 'scr_ccq_3',
        type: 'mcq',
        stage_id: 'stage_2_discovery',
        objective_id: 'EW5.U3.GRAM.O1',
        badge: 'Brain Spark • Check 3',
        cue: 'Solve the tricky puzzle!',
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

      // 11. Clean Pocket Blueprint (1 Formula + 6 Key Verbs)
      {
        id: 'scr_rule_anchor',
        type: 'rule_anchor',
        stage_id: 'stage_3_anchor',
        badge: 'Your Pocket Engineer Blueprint',
        title: 'The Passive Formula',
        cue: 'Tap any verb card to hear its V3 form',
        guideIntro: 'Awesome! Here is your pocket recipe: Thing, plus is or are, plus V3! Tap any verb card below to hear all three forms.',
        formula: [
          { part: 'Thing / Receiver', role: 'Moves First', cls: 'm-obj' },
          { part: 'is / are', role: 'Helper "be"', cls: 'm-be' },
          { part: 'Verb (V3)', role: 'Past Participle', cls: 'm-v3' },
          { part: '(by ... / place)', role: 'Optional', cls: 'm-agent' }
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

      // 11. Situational YouTube Explorer + Interactive Offline Book Documentary Switcher
      {
        id: 'scr_interactive_video',
        type: 'interactive_video',
        stage_id: 'stage_3_anchor',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: '🎬 Real-Life Video • STEAM Situation',
        title: 'See Real Bridges & Spot Passive Voice!',
        cue: 'Watch the situational clip, listen for passive phrases, then answer!',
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
            durationSec: 6.5,
            image: 'assets/tunnel_construction.jpg',
            zoomCls: 'kb-left',
            caption: 'First, the trench is dug by diggers.',
            audio: 'off_tunnel_step1',
            checkpoint: {
              id: 'vcp_1',
              objective_id: 'EW5.U3.GRAM.O3',
              question: '⏸ Video Paused! What happens FIRST to build a shallow tunnel?',
              options: [
                { text: 'The trench is dug by diggers.', isCorrect: true, feedback: 'Spot on! Watch step 2 next!' },
                { text: 'The tunnel is painted blue.', isCorrect: false, hint: 'Listen closely to what the yellow excavator just did!' }
              ]
            }
          },
          {
            id: 'vs_2',
            durationSec: 7.5,
            image: 'assets/tunnel_construction.jpg',
            zoomCls: 'kb-center',
            caption: 'Then, tubes are carefully lowered by cranes.',
            audio: 'off_tunnel_step2',
            checkpoint: {
              id: 'vcp_2',
              objective_id: 'EW5.U3.GRAM.O1',
              question: '⏸ Video Paused! Look at "tubes" (plural): Tubes ___ lowered by cranes.',
              options: [
                { text: 'are', isCorrect: true, feedback: 'Yes! Plural "tubes" takes "are"!' },
                { text: 'is', isCorrect: false, hint: 'More than one tube → plural! Choose "are".' }
              ]
            }
          },
          {
            id: 'vs_3',
            durationSec: 7.5,
            image: 'assets/tunnel_construction.jpg',
            zoomCls: 'kb-right',
            caption: 'Finally, the tubes are covered with earth by bulldozers.',
            audio: 'off_tunnel_step3',
            checkpoint: null
          },
          {
            id: 'vs_4',
            durationSec: 7.5,
            image: 'assets/tunnel_construction.jpg',
            zoomCls: 'kb-wide',
            caption: 'Sometimes deep tunnels are built through mountains.',
            audio: 'tun_5',
            checkpoint: {
              id: 'vcp_3',
              objective_id: 'EW5.U3.GRAM.O2',
              question: '⏸ Final Check! How are deep tunnels built?',
              options: [
                { text: 'Deep tunnels are built through mountains.', isCorrect: true, feedback: 'Awesome documentary mission completed!' },
                { text: 'Deep tunnels are build by wooden boats.', isCorrect: false, hint: 'Check both the third form verb (built) and where deep tunnels go!' }
              ]
            }
          }
        ]
      },

      // 13–16. Tier 1 Practice — 1 Question Per Screen + Triggers Adaptive Boosters on Mistake
      {
        id: 'scr_p1',
        type: 'mcq',
        stage_id: 'stage_4_practice',
        objective_id: 'EW5.U3.GRAM.O1',
        adaptiveGroup: 'o1',
        badge: 'Field Practice • 1 of 4',
        cue: 'Choose the right passive verb',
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
        objective_id: 'EW5.U3.GRAM.O2',
        adaptiveGroup: 'o2',
        badge: 'Field Practice • 2 of 4',
        cue: 'Check the plural & V3 form',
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
        objective_id: 'EW5.U3.GRAM.O1',
        adaptiveGroup: 'o1',
        badge: 'Field Practice • 3 of 4',
        cue: 'Watch out for uncountable materials!',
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
        objective_id: 'EW5.U3.GRAM.O2',
        adaptiveGroup: 'o2',
        badge: 'Field Practice • 4 of 4',
        cue: 'Careful with fly → flew → ___!',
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

      // 17. Rich 3D Tunnel Site Lab + Interactive Pins (PB p.43 Ex.2)
      {
        id: 'scr_tunnel_seq',
        type: 'tunnel_match',
        stage_id: 'stage_4_practice',
        objective_id: 'EW5.U3.GRAM.O3',
        badge: "Tunnel Site Lab • Pupil's Book p. 43 Ex. 2",
        title: 'Build the Tunnel Step by Step!',
        cue: 'Tap a start on the left, then its ending on the right — watch the 3D site light up!',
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
        objective_id: 'EW5.U3.GRAM.O3',
        badge: 'Sentence Builder • Workbook p. 30',
        title: 'Assemble & Spot the Past Participle',
        cue: '1) Arrange the sentence  2) Click the Past Participle (V3)',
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
        objective_id: 'EW5.U3.GRAM.O4',
        badge: "Site Inspector Q&A • 1 of 2 (PB p. 43)",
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
        objective_id: 'EW5.U3.GRAM.O4',
        badge: "Site Inspector Q&A • 2 of 2 (PB p. 43)",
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
        objective_id: 'EW5.U3.GRAM.O2',
        isHots: true,
        badge: '🧠 High-Level Challenge • Analyze & Repair',
        cue: 'Read the site sign carefully — find the ONLY option that fixes BOTH mistakes!',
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
        objective_id: 'EW5.U3.GRAM.O3',
        isHots: true,
        badge: '🧠 High-Level Challenge • Think Like a Writer',
        cue: 'Judge which sentence fits the purpose best',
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

      // 23. HOTS #3 (Create Your Own Real-World Passive Sentence!)
      {
        id: 'scr_hots_create',
        type: 'create_sentence',
        stage_id: 'stage_5_hots',
        objective_id: 'EW5.U3.GRAM.O3',
        isHots: true,
        badge: '🧠 High-Level Challenge • Create Your Own!',
        title: 'Build a True Passive Sentence From Your Own Life!',
        cue: 'Pick a Thing, match "is" or "are", and hear YOUR sentence read aloud!',
        guideIntro: 'Your turn to be an author! Pick an object card on top, then click is or are to complete your sentence!',
        templates: [
          { id: 'cr_bag', thing: 'My school bag', expectedBe: 'is', v3: 'made', ending: 'of strong cloth.' },
          { id: 'cr_shoes', thing: 'My running shoes', expectedBe: 'are', v3: 'worn', ending: 'every morning.' },
          { id: 'cr_pizza', thing: 'Pizza', expectedBe: 'is', v3: 'eaten', ending: 'all over the world.' }
        ]
      },

      // 24. Affective Engineering Value Moment with Rich Team Engineers Image (A1)
      {
        id: 'scr_value',
        type: 'value',
        stage_id: 'stage_6_value',
        objective_id: 'EW5.U3.GRAM.A1',
        badge: 'Engineering Heart • Team Value',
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

      // 25–27. Independent Mastery Check (1 Question Per Screen, No Hints)
      {
        id: 'scr_mast_1',
        type: 'mcq',
        stage_id: 'stage_7_mastery',
        objective_id: 'EW5.U3.GRAM.O1',
        isMastery: true,
        badge: 'Final Check • 1 of 3 (No Hints)',
        cue: 'Show what you learned!',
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
        objective_id: 'EW5.U3.GRAM.O1',
        isMastery: true,
        badge: 'Final Check • 2 of 3 (No Hints)',
        cue: 'Remember uncountable nouns!',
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
        objective_id: 'EW5.U3.GRAM.O4',
        isMastery: true,
        badge: 'Final Check • 3 of 3 (No Hints)',
        cue: 'Answer the passive question',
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

      // 28. Celebratory Mastery Map & Platform DB Sync
      {
        id: 'scr_finale',
        type: 'finale',
        stage_id: 'stage_7_mastery',
        badge: 'Mission Complete!',
        title: 'Congratulations, Junior Site Engineer!',
        guideIntro: 'Woohoo! Mission complete! Look at your engineering mastery report below!'
      }
    ]
  };
})(window);
