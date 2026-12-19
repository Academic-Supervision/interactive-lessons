/**
 * Declarative Micro-Screen Blueprint — EW5 Unit 3 Lesson 1: Reading & Vocabulary ("Building for travel")
 * Pupil's Book pp. 40–42 (Workbook pp. 22–23 strictly isolated per PEDAGOGY.md A2)
 * Step 1 Rewrite (PEDAGOGY.md A7, A8, A9 + subjects/english/knowledge/standards/):
 *   - English-only objectives (A7)
 *   - Sentence-case titles (<= 6 words, no ! or &) and verb-first task lines (<= 10 words, full stop) (A8)
 *   - 3 balanced, text-grounded options per choose item with realistic learner-error distractors (A9)
 *   - Textbook answer-key leaks and ALL CAPS removed; objective-keyed recheckBank prepared for Step 2
 *   - Zero existing audio IDs broken
 */
(function (global) {
  'use strict';

  global.LESSON_DATA = {
    meta: {
      id: 'EW5.U3.READ.P40',
      subject: 'English Language — Grade 5',
      unit: 'Unit 3: Tunnels and Bridges',
      branch: 'Reading & Vocabulary',
      title: 'Building for Travel',
      lang: 'en',
      subtitle: "Pupil's Book pp. 40–42 • Workbook pp. 22–23"
    },

    objectives: [
      {
        id: 'EW5.U3.READ.O1',
        code: 'O1',
        type: 'cognitive',
        title_en: 'Identify explanation purpose and diagram features (diagram, labels, caption)'
      },
      {
        id: 'EW5.U3.READ.O2',
        code: 'O2',
        type: 'cognitive',
        title_en: 'Understand and use blocking travel engineering words (enormous, bore, piers, arch, cables)'
      },
      {
        id: 'EW5.U3.READ.O3',
        code: 'O3',
        type: 'skill',
        title_en: 'Locate sequenced facts about tunnels, TBMs, and bridges with read-along support'
      },
      {
        id: 'EW5.U3.READ.O4',
        code: 'O4',
        type: 'cognitive',
        title_en: 'Evaluate crossing designs for real geography using text evidence'
      },
      {
        id: 'EW5.U3.READ.A1',
        code: 'A1',
        type: 'affective',
        title_en: 'Appreciate engineering care, safety, and lasting cultural craftsmanship'
      }
    ],

    adaptiveBoosters: {
      boost_scan: {
        id: 'boost_scan',
        type: 'adaptive_scanner',
        pathType: 'remedial',
        stage_id: 'stage_5_adaptive',
        objective_id: 'EW5.U3.READ.O3',
        badge: 'Reading Boost • Keyword Scanner',
        title: 'Scan for key facts',
        cue: 'Tap the exact number or phrase in each line.',
        guideIntro: 'Let us sharpen our scanning superpower! Spot the exact number or keyword inside each short clue.',
        guideAudio: 'boost_scan_intro',
        items: [
          {
            id: 'sc_1',
            question: 'How long is a tunnel dug each day by one Tunnel Boring Machine?',
            clueTokens: [
              { text: 'It can cut and clear a', isTarget: false },
              { text: '25–30 metre', isTarget: true },
              { text: 'length of tunnel', isTarget: false },
              { text: 'each hour', isTarget: false },
              { text: 'each day.', isTarget: false }
            ],
            exactAnswer: '25–30 metre',
            why: 'One machine cuts and clears 25 to 30 metres each day.'
          },
          {
            id: 'sc_2',
            question: 'Where are the piers placed on a long beam bridge?',
            clueTokens: [
              { text: 'A long beam bridge', isTarget: false },
              { text: 'is supported by piers', isTarget: false },
              { text: 'in the middle.', isTarget: false },
              { text: 'at each end.', isTarget: true }
            ],
            exactAnswer: 'at each end.',
            why: 'Long beam bridges stand on piers at each end.'
          },
          {
            id: 'sc_3',
            question: 'How many levels of arches does the Bridge of 33 Arches have?',
            clueTokens: [
              { text: 'This fascinating bridge', isTarget: false },
              { text: 'has arches on', isTarget: false },
              { text: 'one wide level.', isTarget: false },
              { text: 'two levels.', isTarget: true }
            ],
            exactAnswer: 'two levels.',
            why: 'The Bridge of 33 Arches in Iran has arches on two levels.'
          }
        ]
      },

      challenge_crossing: {
        id: 'challenge_crossing',
        type: 'adaptive_challenge',
        pathType: 'challenge',
        stage_id: 'stage_5_adaptive',
        objective_id: 'EW5.U3.READ.O4',
        badge: 'Challenge Mission • Geography Design',
        title: 'Choose the best crossing',
        cue: 'Read each terrain clue and choose the best design.',
        guideIntro: 'Brilliant reading! You unlocked the Master Engineer crossing challenge. Choose the best structure for each real geography puzzle!',
        guideAudio: 'challenge_intro',
        tasks: [
          {
            id: 'ch_1',
            prompt: 'Engineers need a road 4 metres under soft soil near the surface. Which method fits best?',
            options: [
              {
                text: 'Cut-and-cover, because the tunnel is shallow and easy to dig from above.',
                icon: 'tunnel',
                isCorrect: true,
                feedback: 'Smart engineering! Shallow tunnels near the surface suit cut-and-cover best.'
              },
              {
                text: 'Four Tunnel Boring Machines, because every road tunnel must be bored deeply.',
                icon: 'tbm',
                isCorrect: false,
                misconceptionCode: 'METHOD_DEPTH_MISMATCH',
                hint: 'TBMs are for deep rock or undersea tunnels. Check the depth here.'
              },
              {
                text: 'A tall suspension bridge, because cables work best under soft soil.',
                icon: 'cables',
                isCorrect: false,
                misconceptionCode: 'BRIDGE_VS_TUNNEL',
                hint: 'The road goes under the soil, not across water.'
              }
            ]
          },
          {
            id: 'ch_2',
            prompt: 'A busy railway must cross 1,800 metres of deep sea water between two ports. Which plan works?',
            options: [
              {
                text: 'Build a suspension bridge or a deep undersea tunnel cut by TBMs.',
                icon: 'bridge',
                isCorrect: true,
                feedback: 'Spot on! Both designs handle very wide, deep sea channels.'
              },
              {
                text: 'Build a long beam bridge supported by one pier in the middle.',
                icon: 'beam',
                isCorrect: false,
                misconceptionCode: 'SPAN_LIMIT_ERR',
                hint: 'Check Part 3: can a beam bridge cross a very wide river or sea?'
              },
              {
                text: 'Dig a shallow cut-and-cover trench across the top of the sea.',
                icon: 'gear',
                isCorrect: false,
                misconceptionCode: 'METHOD_DEPTH_MISMATCH',
                hint: 'Cut-and-cover is for shallow ground, not deep sea water.'
              }
            ]
          }
        ]
      }
    },

    screens: [
      /* ================= STAGE 1: BEFORE READING — STORY HOOK & PREDICTION ================= */
      {
        id: 'scr_hook_trip',
        type: 'hook_valley',
        stage_id: 'stage_1_hook',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O1',
        badge: 'Before Reading • Beat the Clock',
        title: 'Build a fast route',
        cue: 'Choose crossings for both barriers, then tap Test route.',
        guideIntro: 'Here is an engineering challenge. Town A and Town B need a route under one hour. Choose how to cross the mountain and the wide sea bay, then tap Test route.',
        guideAudio: 'sim_intro',
        factBadge: 'World Record Fact',
        factImage: 'assets/norway_laerdal_tunnel.jpg',
        factImageCaption: 'Lærdal Tunnel, Norway',
        factText: 'The longest road tunnel in the world is in Norway. It is 24.5 km long!',
        factAudio: 'read_norway_fact',
        routes: [
          { id: 'road', label: 'Mountain Road (Car)', time: '4 hours', note: 'Slow zig-zag climb over steep peaks.', status: 'slow' },
          { id: 'ferry', label: 'Sea Ferry (Boat)', time: '3 hours', note: 'Long crossing over choppy bay water.', status: 'slow' },
          { id: 'shortcut', label: 'Engineering Shortcut', time: '45 mins', note: 'Tunnel under the mountain + bridge across the bay!', status: 'fast' }
        ]
      },

      {
        id: 'scr_hook_predict',
        type: 'hook_sign_predict',
        stage_id: 'stage_1_hook',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O1',
        badge: 'Before Reading • Predict',
        title: 'What is the text about?',
        cue: 'Read the title and fact, then choose your prediction.',
        image: 'assets/travel_sign_front.jpg',
        guideIntro: 'Before we read the whole passage, look at the title Building for travel. What do you predict engineers build to make long journeys quicker?',
        guideAudio: 'hook_predict',
        factBadge: 'World Record Fact',
        factImage: 'assets/norway_laerdal_tunnel.jpg',
        factImageCaption: 'Lærdal Tunnel, Norway',
        factText: 'The longest road tunnel in the world is in Norway. It is 24.5 km long!',
        factAudio: 'read_norway_fact',
        prompt: 'How do engineers make mountain and water journeys faster?',
        options: [
          {
            id: 'pred_fast',
            icon: 'tunnelBridge',
            label: 'They dig tunnels and build bridges across wide gaps.',
            isSensible: true,
            feedback: 'Prediction saved! Let us read and check how tunnels and bridges work.'
          },
          {
            id: 'pred_roads',
            icon: 'map',
            label: 'They build faster roads that wind around the mountains.',
            isSensible: true,
            feedback: 'Interesting idea! Let us read the text to see what engineers build.'
          },
          {
            id: 'pred_boats',
            icon: 'boat',
            label: 'They use larger ferries to carry cars across water.',
            isSensible: true,
            feedback: 'Prediction saved! Keep it in mind as we read Building for travel.'
          }
        ]
      },

      /* ================= STAGE 2: BEFORE READING — PRE-TEACH <= 5 BLOCKING WORDS (B2) ================= */
      {
        id: 'scr_vocab_enormous',
        type: 'vocab_mpf_card',
        stage_id: 'stage_2_vocab',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O2',
        badge: 'Key Word 1',
        title: 'Key word 1',
        cue: 'Look closely at the picture and choose the meaning.',
        noGuide: true,
        card: {
          id: 'w_enormous',
          word: 'enormous',
          image: 'assets/vocab_enormous_tunnel.jpg',
          audio: 'voc_enormous',
          step1Audio: 'mpf_enormous_step1',
          visualCues: [
            { t: 700,  x: 39, y: 78, size: 74, label: 'Tiny workers' },
            { t: 2500, x: 62, y: 75, size: 78, label: 'Small car' },
            { t: 4400, x: 56, y: 42, size: 150, label: 'Giant tunnel' }
          ],
          meaningQuestion: 'What size is this tunnel?',
          cline: [
            { label: 'small', level: 1, active: false },
            { label: 'big', level: 2, active: false },
            { label: '?', level: 3, active: true }
          ],
          meaningChoices: [
            { text: 'Extremely huge', isCorrect: true, confirm: 'Yes! Extremely huge.' },
            { text: 'Small and narrow', isCorrect: false, hint: 'Compare the tiny red car and workers to the giant tunnel opening!' }
          ],
          soundQuiz: {
            question: 'Which word means extremely huge?',
            meaningPhrase: 'extremely huge',
            promptAudio: 'mpf_enormous_prompt',
            revealAudio: 'mpf_enormous_reveal',
            correctIdx: 1,
            options: [
              { audio: 'mpf_enormous_opt0', color: 'blue', shape: '●', label: 'Blue square' },
              { audio: 'mpf_enormous_opt1', color: 'teal', shape: '▲', label: 'Teal square' },
              { audio: 'mpf_enormous_opt2', color: 'coral', shape: '◆', label: 'Coral square' }
            ]
          },
          syllableParts: [
            { text: 'e', strong: false },
            { text: 'NOR', strong: true },
            { text: 'mous', strong: false }
          ],
          ccq: {
            question: 'Could an enormous tunnel fit a giant truck inside?',
            options: [
              { text: 'Yes', isCorrect: true, feedback: 'Yes! Enormous means huge — extremely large.' },
              { text: 'No', isCorrect: false, hint: 'Think of how tiny the car looked inside that massive tunnel opening.' }
            ]
          }
        }
      },

      {
        id: 'scr_vocab_bore',
        type: 'vocab_mpf_card',
        stage_id: 'stage_2_vocab',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O2',
        badge: 'Key Word 2',
        title: 'Key word 2',
        cue: 'Look closely at the picture and choose the meaning.',
        noGuide: true,
        card: {
          id: 'w_bore',
          word: 'bore',
          image: 'assets/tbm_machine.jpg',
          audio: 'voc_bore',
          step1Audio: 'mpf_bore_step1',
          visualCues: [
            { t: 700,  x: 82, y: 46, size: 120, label: 'Spinning wheel' },
            { t: 2900, x: 91, y: 26, size: 84,  label: 'Solid rock' },
            { t: 4900, x: 86, y: 74, size: 84,  label: 'Broken rock' }
          ],
          meaningQuestion: 'What is this machine doing to the rock?',
          meaningChoices: [
            { text: 'Drilling a deep round hole', isCorrect: true, confirm: 'Yes! Drilling a deep round hole.' },
            { text: 'Painting the tunnel wall', isCorrect: false, hint: 'Look at the broken rock falling from the sharp spinning teeth.' }
          ],
          soundQuiz: {
            question: 'Which word means to drill a deep round hole?',
            meaningPhrase: 'drill a deep round hole',
            promptAudio: 'mpf_bore_prompt',
            revealAudio: 'mpf_bore_reveal',
            correctIdx: 0,
            options: [
              { audio: 'mpf_bore_opt0', color: 'blue', shape: '●', label: 'Blue square' },
              { audio: 'mpf_bore_opt1', color: 'teal', shape: '▲', label: 'Teal square' },
              { audio: 'mpf_bore_opt2', color: 'coral', shape: '◆', label: 'Coral square' }
            ]
          },
          syllableParts: [
            { text: 'bore', strong: true }
          ],
          ccq: {
            question: 'When a machine bores a tunnel, does it drill through rock or paint it?',
            options: [
              { text: 'Drill through rock', isCorrect: true, feedback: 'Spot on! To bore means to drill a deep round hole.' },
              { text: 'Paint the rock', isCorrect: false, hint: 'Look at the sharp cutting wheel cutting straight into solid rock.' }
            ]
          }
        }
      },

      {
        id: 'scr_vocab_piers',
        type: 'vocab_mpf_card',
        stage_id: 'stage_2_vocab',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O2',
        badge: 'Key Word 3',
        title: 'Key word 3',
        cue: 'Look closely at the picture and choose the meaning.',
        noGuide: true,
        card: {
          id: 'w_piers',
          word: 'piers',
          image: 'assets/vocab_bridge_piers.jpg',
          audio: 'voc_piers',
          step1Audio: 'mpf_piers_step1',
          visualCues: [
            { t: 700,  x: 42, y: 24, size: 110, label: 'Flat roadway' },
            { t: 3500, x: 37, y: 58, size: 120, label: 'Tall pillars' },
            { t: 5600, x: 66, y: 56, size: 110, label: 'Deep in river' }
          ],
          meaningQuestion: 'What stands in the river to hold up the bridge?',
          meaningChoices: [
            { text: 'Tall strong pillars', isCorrect: true, confirm: 'Yes! Tall strong pillars.' },
            { text: 'Hanging steel ropes', isCorrect: false, hint: 'Look below the flat roadway — solid upright columns stand in the river.' }
          ],
          soundQuiz: {
            question: 'Which word means tall strong pillars under a bridge?',
            meaningPhrase: 'tall strong pillars',
            promptAudio: 'mpf_piers_prompt',
            revealAudio: 'mpf_piers_reveal',
            correctIdx: 2,
            options: [
              { audio: 'mpf_piers_opt0', color: 'blue', shape: '●', label: 'Blue square' },
              { audio: 'mpf_piers_opt1', color: 'teal', shape: '▲', label: 'Teal square' },
              { audio: 'mpf_piers_opt2', color: 'coral', shape: '◆', label: 'Coral square' }
            ]
          },
          syllableParts: [
            { text: 'piers', strong: true }
          ],
          ccq: {
            question: 'Do piers stand underneath a bridge to hold it up?',
            options: [
              { text: 'Yes', isCorrect: true, feedback: 'Correct! Piers are tall, strong pillars that hold up a bridge.' },
              { text: 'No', isCorrect: false, hint: 'Check the picture — those thick upright pillars carry the bridge deck.' }
            ]
          }
        }
      },

      {
        id: 'scr_vocab_arch',
        type: 'vocab_mpf_card',
        stage_id: 'stage_2_vocab',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O2',
        badge: 'Key Word 4',
        title: 'Key word 4',
        cue: 'Look closely at the picture and choose the meaning.',
        noGuide: true,
        card: {
          id: 'w_arch',
          word: 'arch',
          image: 'assets/hero_stone_bridge.jpg',
          audio: 'voc_arch',
          step1Audio: 'mpf_arch_step1',
          visualCues: [
            { t: 800,  x: 56, y: 55, size: 110, label: 'Stone bridge' },
            { t: 3600, x: 63, y: 58, size: 135, label: 'Curved shape' },
            { t: 5700, x: 40, y: 68, size: 95,  label: 'Carries weight' }
          ],
          meaningQuestion: 'What shape underneath carries the heavy weight?',
          meaningChoices: [
            { text: 'A strong curved shape', isCorrect: true, confirm: 'Yes! A strong curved shape.' },
            { text: 'A thin flat wire', isCorrect: false, hint: 'Trace the smooth half-circle stone curve over the water.' }
          ],
          soundQuiz: {
            question: 'Which word means a strong curved shape under a bridge?',
            meaningPhrase: 'strong curved shape',
            promptAudio: 'mpf_arch_prompt',
            revealAudio: 'mpf_arch_reveal',
            correctIdx: 1,
            options: [
              { audio: 'mpf_arch_opt0', color: 'blue', shape: '●', label: 'Blue square' },
              { audio: 'mpf_arch_opt1', color: 'teal', shape: '▲', label: 'Teal square' },
              { audio: 'mpf_arch_opt2', color: 'coral', shape: '◆', label: 'Coral square' }
            ]
          },
          syllableParts: [
            { text: 'arch', strong: true }
          ],
          ccq: {
            question: 'Is an arch curved, or is it flat and straight?',
            options: [
              { text: 'Curved', isCorrect: true, feedback: 'Yes! An arch is a strong curved support under a bridge.' },
              { text: 'Flat and straight', isCorrect: false, hint: 'Trace the smooth half-circle curve underneath the stone bridge.' }
            ]
          }
        }
      },

      {
        id: 'scr_vocab_cables',
        type: 'vocab_mpf_card',
        stage_id: 'stage_2_vocab',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O2',
        badge: 'Key Word 5',
        title: 'Key word 5',
        cue: 'Look closely at the picture and choose the meaning.',
        noGuide: true,
        card: {
          id: 'w_cables',
          word: 'cables',
          image: 'assets/suspension_bridge.jpg',
          audio: 'voc_cables',
          step1Audio: 'mpf_cables_step1',
          visualCues: [
            { t: 800,  x: 66, y: 34, size: 115, label: 'Tall towers' },
            { t: 3500, x: 48, y: 48, size: 130, label: 'Steel ropes' },
            { t: 5900, x: 80, y: 54, size: 110, label: 'Hold the deck' }
          ],
          meaningQuestion: 'What hangs from the tall towers to hold up the bridge?',
          meaningChoices: [
            { text: 'Strong steel ropes', isCorrect: true, confirm: 'Yes! Strong steel ropes.' },
            { text: 'Short wooden logs', isCorrect: false, hint: 'Follow the thick silver lines sweeping down from the tall towers.' }
          ],
          soundQuiz: {
            question: 'Which word means strong steel ropes holding up a bridge?',
            meaningPhrase: 'strong steel ropes',
            promptAudio: 'mpf_cables_prompt',
            revealAudio: 'mpf_cables_reveal',
            correctIdx: 0,
            options: [
              { audio: 'mpf_cables_opt0', color: 'blue', shape: '●', label: 'Blue square' },
              { audio: 'mpf_cables_opt1', color: 'teal', shape: '▲', label: 'Teal square' },
              { audio: 'mpf_cables_opt2', color: 'coral', shape: '◆', label: 'Coral square' }
            ]
          },
          syllableParts: [
            { text: 'CA', strong: true },
            { text: 'bles', strong: false }
          ],
          ccq: {
            question: 'Do cables hang from tall towers to hold up a suspension bridge?',
            options: [
              { text: 'Yes', isCorrect: true, feedback: 'Right! Strong steel cables hang from tall towers to support the bridge.' },
              { text: 'No', isCorrect: false, hint: 'Look at the thick steel ropes stretching down from the two tall towers.' }
            ]
          }
        }
      },


      /* ================= STAGE 3: WHILE READING — GIST SCAN (TASK BEFORE TEXT) ================= */
      {
        id: 'scr_gist',
        type: 'gist_scan',
        stage_id: 'stage_3_gist',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O1',
        badge: 'While Reading • Skim for Gist',
        title: 'Why did the author write this?',
        cue: 'Skim the headings, then choose the main purpose.',
        guideIntro: 'Skim the headings and photos first! Look quickly, do not read every word yet. Why did the writer write Building for travel?',
        guideAudio: 'gist_task',
        prompt: 'What is the main purpose of Building for travel?',
        skimTiles: [
          { head: '1. Main Title and Intro', note: 'Building for travel • Norway longest road tunnel (24.5 km)' },
          { head: '2. Tunnels (p. 40)', note: 'Method 1 and Method 2 diagrams • TBM cutaway • Channel Tunnel' },
          { head: '3. Bridges (p. 41)', note: 'Beam bridge • Arch bridge (Iran) • Suspension bridge diagrams' }
        ],
        options: [
          {
            text: 'To explain how engineers build tunnels and bridges.',
            icon: 'tunnelBridge',
            isCorrect: true,
            feedback: 'Great gist reading! Labelled diagrams explain how structures are built.'
          },
          {
            text: 'To tell a true story about a family trip to Norway.',
            icon: 'book',
            isCorrect: false,
            misconceptionCode: 'GENRE_CONFUSION',
            hint: 'Look at the labelled diagrams. Do they tell a story or explain how things work?'
          },
          {
            text: 'To compare ticket prices for trains, cars and boats.',
            icon: 'map',
            isCorrect: false,
            misconceptionCode: 'PURPOSE_CONFUSION',
            hint: 'Check the headings again. Are they about travel prices or building methods?'
          }
        ]
      },

      /* ================= STAGE 4: WHILE READING — SEQUENCED PASSAGES + SIMS + TEXT-ORDER Qs ================= */
      {
        id: 'scr_read_passage',
        type: 'ajyal_reader',
        stage_id: 'stage_4_while',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O3',
        adaptiveGroup: 'read',
        badge: 'While Reading • Building for Travel',
        title: 'Read and find the evidence',
        cue: 'Read each part silently, answer, then listen along.',
        noGuide: true,
        readerConfig: {
          pbRef: 'PB pp. 40–42',
          showFocus: true,
          glossary: {
            enormous: { word: 'enormous', gloss: 'extremely huge in size', image: 'assets/vocab_enormous_tunnel.jpg', audio: 'audio/mpf_enormous_opt1.mp3' },
            bore: { word: 'bore', gloss: 'drill a deep round hole', image: 'assets/tbm_machine.jpg', audio: 'audio/mpf_bore_opt0.mp3' },
            piers: { word: 'piers', gloss: 'tall strong bridge pillars', image: 'assets/vocab_bridge_piers.jpg', audio: 'audio/mpf_piers_opt2.mp3' },
            arch: { word: 'arch', gloss: 'strong curved bridge support', image: 'assets/hero_stone_bridge.jpg', audio: 'audio/mpf_arch_opt1.mp3' },
            cables: { word: 'cables', gloss: 'strong steel ropes on towers', image: 'assets/suspension_bridge.jpg', audio: 'audio/mpf_cables_opt0.mp3' }
          },
          sections: [
            {
              id: 'sec_tunnels',
              tabLabel: '1. Tunnels',
              heading: 'Why Engineers Build Tunnels',
              image: 'assets/vocab_enormous_tunnel.jpg',
              audioId: 'read_ar_tunnels',
              audio: 'audio/read_ar_tunnels.mp3',
              sentences: [
                { id: 's1', start: 0.0, end: 7.46, text: 'People cross mountains by car or train and they cross water by boat, but these journeys take time.' },
                { id: 's2', start: 8.12, end: 14.28, text: 'Tunnels can go under mountains and under water. They make journeys much quicker.' },
                { id: 's3', start: 14.8, end: 20.26, text: 'A tunnel is an enormous tube and a tube is a very strong shape.' },
                { id: 's4', start: 21.04, end: 27.9, text: 'If the tunnel is not deep, the work is easier. Engineers use two cut-and-cover methods.' }
              ],
              tasks: [
                {
                  id: 't_tun_1', kind: 'mcq', stageTag: 'First Read • Gist',
                  prompt: 'Why do engineers build tunnels under mountains and water?', evidenceId: 's2',
                  options: [
                    { text: 'To make journeys much quicker.', isCorrect: true, feedback: 'Spot on! Look at the highlighted sentence in the passage.' },
                    { text: 'Because boats cannot cross water.', isCorrect: false, hint: 'Boats can cross water — check sentence 2 for the real advantage of tunnels.' },
                    { text: 'Because mountain roads are always closed.', isCorrect: false, hint: 'Look at how tunnels compare in travel time.' }
                  ]
                },
                {
                  id: 't_tun_2', kind: 'tap_evidence', stageTag: 'Second Read • Tap the Evidence',
                  prompt: 'Tap the sentence in the passage that explains WHY a tunnel is shaped like a tube.',
                  evidenceId: 's3', feedback: 'Great detective reading! A tube is a very strong shape.',
                  hint: 'Look for the sentence with the key word enormous.'
                }
              ]
            },
            {
              id: 'sec_tbm',
              tabLabel: '2. The TBM',
              heading: 'Deep Tunnels & The TBM',
              image: 'assets/tbm_machine.jpg',
              audioId: 'read_ar_tbm',
              audio: 'audio/read_ar_tbm.mp3',
              sentences: [
                { id: 'm1', start: 0.0, end: 7.78, text: 'If the tunnel is deep, the engineers use an enormous machine to bore into the earth and rock.' },
                { id: 'm2', start: 8.48, end: 16.74, text: 'It is called a Tunnel Boring Machine (TBM). It cuts rock and clears it away at the same time.' },
                { id: 'm3', start: 17.4, end: 24.0, text: 'A TBM can cut and clear a 25–30 metre length of tunnel each day.' },
                { id: 'm4', start: 24.7, end: 31.34, text: 'Cutting edges turn and break the rock, and the pieces are carried away by a moving belt.' }
              ],
              tasks: [
                {
                  id: 't_tbm_1', kind: 'mcq', stageTag: 'Scan • Specific Number',
                  prompt: 'How many metres of tunnel can a TBM cut and clear each day?', evidenceId: 'm3',
                  options: [
                    { text: '25–30 metres each day', isCorrect: true, feedback: 'Fast scanning! The text states 25–30 metres each day.' },
                    { text: '5–10 metres each day', isCorrect: false, hint: 'Scan the passage quickly for numbers!' },
                    { text: '100 metres each day', isCorrect: false, hint: 'Check the exact number right before the word metre.' }
                  ]
                },
                {
                  id: 't_tbm_2', kind: 'tap_evidence', stageTag: 'Detail • Tap the Evidence',
                  prompt: 'Tap the sentence that explains HOW broken rock is removed from the tunnel.',
                  evidenceId: 'm4', feedback: 'Exactly right! A moving belt carries the broken rock pieces away.',
                  hint: 'Look near the end of the passage for the word carried.'
                }
              ]
            },
            {
              id: 'sec_bridges',
              tabLabel: '3. Bridges',
              heading: 'Three Types of Bridges',
              image: 'assets/suspension_bridge.jpg',
              audioId: 'read_ar_bridges',
              audio: 'audio/read_ar_bridges.mp3',
              sentences: [
                { id: 'b1', start: 0.0, end: 6.94, text: 'The beam bridge is the simplest kind of bridge. A long beam bridge is supported by piers at each end.' },
                { id: 'b2', start: 7.34, end: 11.52, text: 'A beam bridge cannot cross a very wide river.' },
                { id: 'b3', start: 11.94, end: 18.0, text: 'The curved shape of an arch can support a lot of weight for a longer, heavier bridge.' },
                { id: 'b4', start: 18.34, end: 26.78, text: 'A suspension bridge is held up by strong steel cables hanging from tall towers, so it can cross very wide water.' }
              ],
              tasks: [
                {
                  id: 't_br_1', kind: 'mcq', stageTag: 'Inference • Engineering Choice',
                  prompt: 'Which bridge is best for crossing a very wide sea channel?', evidenceId: 'b4',
                  options: [
                    { text: 'A suspension bridge held by cables', isCorrect: true, feedback: 'Right! Strong cables on tall towers let it cross very wide water.' },
                    { text: 'A simple beam bridge on piers', isCorrect: false, hint: 'Check sentence 2 — what can a beam bridge NOT cross?' },
                    { text: 'A short log across a stream', isCorrect: false, hint: 'Look at the last sentence for crossing very wide water.' }
                  ]
                },
                {
                  id: 't_br_2', kind: 'tap_evidence', stageTag: 'Detail • Tap the Evidence',
                  prompt: 'Tap the sentence that explains WHY an arch bridge can be longer and heavier.',
                  evidenceId: 'b3', feedback: 'Spot on! The curved shape of an arch supports a lot of weight.',
                  hint: 'Find the sentence with the key word arch.'
                }
              ]
            }
          ]
        }
      },

      {
        id: 'scr_icq_diagram',
        type: 'mcq',
        stage_id: 'stage_4_diagram',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O1',
        badge: 'Quick Check • Diagram Parts',
        title: 'Labels and captions',
        cue: 'Choose the sentence that describes a caption.',
        guideIntro: 'Before you label the diagram on page forty-two, quick check! What is the difference between labels and a caption?',
        guideAudio: 'icq_diagram',
        prompt: 'What is a caption in an explanation diagram?',
        options: [
          {
            text: 'A sentence below the picture explaining what it shows.',
            icon: 'caption',
            isCorrect: true,
            feedback: 'Crystal clear! A caption explains the diagram in a full sentence.'
          },
          {
            text: 'A short word tag with an arrow pointing to a part.',
            icon: 'label',
            isCorrect: false,
            misconceptionCode: 'CAPTION_LABEL_SWAP',
            hint: 'Short word tags with arrows are labels. What sits below the picture?'
          },
          {
            text: 'The large drawing showing the crane and the trench.',
            icon: 'tunnel',
            isCorrect: false,
            misconceptionCode: 'CAPTION_DIAGRAM_SWAP',
            hint: 'The drawing itself is the diagram. What explains it in a sentence?'
          }
        ]
      },

      {
        id: 'scr_diagram_lab',
        type: 'diagram_matcher',
        stage_id: 'stage_4_diagram',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O1',
        adaptiveGroup: 'read',
        badge: 'Diagram Literacy • Match',
        title: 'Match the diagram parts',
        cue: 'Tap a number, then tap the matching word.',
        guideIntro: 'Look closely at the picture from page forty-two. Match diagram, labels, and caption in order!',
        guideAudio: 'diagram_lab',
        words: ['diagram', 'labels', 'caption'],
        slots: [
          {
            num: 1,
            desc: 'Points to the whole explanatory drawing (crane lowering a tube into a trench)',
            answer: 'diagram',
            feedback: 'Part 1 is the diagram, the drawing itself.'
          },
          {
            num: 2,
            desc: 'Points to the two tag boxes [ crane ] and [ tube ] with arrows',
            answer: 'labels',
            feedback: 'Part 2 is labels, the short word tags with arrows.'
          },
          {
            num: 3,
            desc: 'Points to the sentence below: "The tubes are carefully lowered by crane."',
            answer: 'caption',
            feedback: 'Part 3 is the caption, the sentence below the drawing.'
          }
        ]
      },

      /* ================= STAGE 5: FLUENCY — TWO TRUTHS & A BLUFF (32-bluff-and-two-truths) ================= */
      {
        id: 'scr_fluency_tf',
        type: 'bluff_detector',
        stage_id: 'stage_5_fluency',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O3',
        badge: 'Fluency Game • Spot the Bluff',
        title: 'Two truths and a bluff',
        cue: 'Find the one false statement in each round.',
        guideIntro: 'Time for Two Truths and a Bluff! Two statements match the text and one is a bluff. Tap the bluff in each round.',
        guideAudio: 'fluency_guide',
        rounds: [
          {
            id: 'bl_1',
            label: 'Round 1: Tunnels and TBMs',
            clue: 'The Norway road tunnel is 24.5 km long. One TBM cuts 25 to 30 metres each day.',
            statements: [
              { text: 'Norway has the longest road tunnel in the world at 24.5 km.', isBluff: false },
              { text: 'One Tunnel Boring Machine cuts 25 to 30 metres each hour.', isBluff: true, why: 'Bluff caught! One TBM cuts 25 to 30 metres each day, not each hour.' },
              { text: 'Building a shallow tunnel is easier than building a deep tunnel.', isBluff: false }
            ]
          },
          {
            id: 'bl_2',
            label: 'Round 2: Bridges',
            clue: 'Long beam bridges stand on piers at each end. The Bridge of 33 Arches is 400 years old.',
            statements: [
              { text: 'A log or plank across a stream is a short beam bridge.', isBluff: false },
              { text: 'The Bridge of 33 Arches in Iran has arches on two levels.', isBluff: false },
              { text: 'A long beam bridge is supported by one pier in the middle.', isBluff: true, why: 'Bluff caught! A long beam bridge is supported by piers at each end.' }
            ]
          }
        ]
      },

      /* ================= STAGE 6: AFTER READING — 2x2 TERRAIN MATRIX + HOTS + VALUES ================= */
      {
        id: 'scr_hots_matrix',
        type: 'matrix_classifier',
        stage_id: 'stage_6_after',
        pathType: 'challenge',
        isHots: true,
        objective_id: 'EW5.U3.READ.O4',
        badge: 'After Reading • Engineering Matrix',
        title: 'Match terrain to design',
        cue: 'Tap a terrain card, then tap its matching box.',
        guideIntro: 'Sort four real journeys into the engineering matrix! Decide whether each goes under ground or over water, and shallow or deep.',
        guideAudio: 'hots_guide',
        quadrants: [
          { id: 'q_shallow_under', title: 'Shallow + Underground', design: 'Cut-and-cover tunnel', icon: 'tunnel' },
          { id: 'q_deep_under', title: 'Deep + Under Rock or Sea', design: 'Tunnel Boring Machine', icon: 'tbm' },
          { id: 'q_narrow_over', title: 'Narrow + Over Stream', design: 'Beam bridge', icon: 'beam' },
          { id: 'q_wide_over', title: 'Wide + Over Sea Channel', design: 'Suspension bridge', icon: 'cables' }
        ],
        cards: [
          { id: 'mc_1', text: 'Road 4 metres under soft soil', target: 'q_shallow_under', hint: '4 metres under soil is shallow and underground.' },
          { id: 'mc_2', text: 'Undersea railway joining two countries', target: 'q_deep_under', hint: 'Deep under the sea needs a Tunnel Boring Machine.' },
          { id: 'mc_3', text: 'Footpath across a narrow forest stream', target: 'q_narrow_over', hint: 'A narrow stream only needs a simple beam bridge.' },
          { id: 'mc_4', text: 'Busy highway across a wide sea channel', target: 'q_wide_over', hint: 'Very wide sea water needs tall towers and cables.' }
        ]
      },

      {
        id: 'scr_hots_journey',
        type: 'hots_decision',
        stage_id: 'stage_6_after',
        pathType: 'challenge',
        isHots: true,
        objective_id: 'EW5.U3.READ.O4',
        badge: 'After Reading • Higher-Order Thinking',
        title: 'Choose the right design',
        cue: 'Compare each journey and choose the best reason.',
        guideIntro: 'Think like a traveller and an engineer! Look back at your prediction, compare two real journeys, and choose the reason with strong text evidence!',
        guideAudio: 'hots_guide',
        tasks: [
          {
            id: 'hd_1',
            prompt: 'A mountain road takes 4 hours, while a tunnel takes 1 hour. Which is better and why?',
            options: [
              {
                text: 'The tunnel, because it goes straight through the mountain and saves time.',
                icon: 'tunnel',
                isCorrect: true,
                feedback: 'Well reasoned! You linked your choice directly to paragraph 1.'
              },
              {
                text: 'The tunnel, because tunnels are always easier to dig than building roads.',
                icon: 'gear',
                isCorrect: false,
                misconceptionCode: 'HOTS_REASON_ERR',
                hint: 'The text says deep tunnels need huge machines. Focus on journey time.'
              },
              {
                text: 'The mountain road, because tunnels can only carry trains, not cars.',
                icon: 'map',
                isCorrect: false,
                misconceptionCode: 'HOTS_FACT_ERR',
                hint: 'Check paragraph 1 and the Norway fact: can cars also use tunnels?'
              }
            ]
          },
          {
            id: 'hd_2',
            prompt: 'Engineers must cross a very wide sea channel. Why choose a suspension bridge over a beam bridge?',
            options: [
              {
                text: 'Tall towers and strong cables support much longer spans than piers alone.',
                icon: 'cables',
                isCorrect: true,
                feedback: 'Superb evaluation! You matched the wide sea channel to the strongest span.'
              },
              {
                text: 'Beam bridges can only be built from wooden planks, never concrete.',
                icon: 'beam',
                isCorrect: false,
                misconceptionCode: 'BRIDGE_COMP_ERR',
                hint: 'Long beam bridges use piers, but check their limit over very wide rivers.'
              },
              {
                text: 'Suspension bridges do not need any towers or supports in the water.',
                icon: 'bridge',
                isCorrect: false,
                misconceptionCode: 'ARCH_VS_SUSP',
                hint: 'Check Part 3: what holds up the cables on a suspension bridge?'
              }
            ]
          }
        ]
      },
{
        id: 'scr_vocab_personalise',
        type: 'vocab_personalise',
        stage_id: 'stage_5_hots',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O2',
        badge: 'Post-Reading • Use Your Words',
        title: 'Build your travel explorer card',
        cue: 'Complete both choices, then match each word.',
        guideIntro: 'Now make these five words your own! Choose your dream crossing, then match each word to its engineering job.',
        guideAudio: 'voc_ccq2',
        frames: [
          {
            id: 'pf_1',
            prompt: 'To cross a wide sea channel, I would choose:',
            options: [
              'a suspension bridge held by strong cables',
              'an enormous tunnel bored under the sea'
            ]
          },
          {
            id: 'pf_2',
            prompt: 'The bridge support I find most interesting is:',
            options: [
              'a curved stone arch',
              'tall piers at each end',
              'steel cables on high towers'
            ]
          }
        ],
        matchPairs: [
          { word: 'enormous', clue: 'extremely large in size' },
          { word: 'bore', clue: 'drill a deep round tunnel' },
          { word: 'piers', clue: 'tall pillars at each end' },
          { word: 'arch', clue: 'curved shape carrying heavy weight' },
          { word: 'cables', clue: 'strong steel ropes on tall towers' }
        ]
      },


      {
        id: 'scr_value',
        type: 'value',
        stage_id: 'stage_6_value',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.A1',
        badge: 'Values • Engineering Care',
        title: 'Building safely for generations',
        cue: 'Choose why engineers take such care.',
        image: 'assets/arch_33_iran.jpg',
        imageAlt: 'Historic 33-arch stone bridge across sunlit shallow river',
        praise: 'Heart of a Careful Engineer!',
        quote: '“The Bridge of 33 Arches has stood strong for 400 years — and modern tunnels safely connect whole nations every day.”',
        guideIntro: 'Great bridges carry families for hundreds of years! Think carefully: why do engineers put safety and lasting care into every bridge and tunnel?',
        guideAudio: 'value_guide',
        choices: [
          {
            id: 'val_safety',
            tag: 'Safety First',
            title: 'Checking rocks, concrete, and strong cables carefully keeps thousands of families safe every day.',
            response: 'True engineering spirit! Care in every detail protects every traveller.'
          },
          {
            id: 'val_heritage',
            tag: 'Lasting Craftsmanship',
            title: 'Building with skill creates useful landmarks that serve communities for centuries.',
            response: 'Inspiring perspective! Just like the 400-year-old Bridge of 33 Arches, good craft endures.'
          },
          {
            id: 'val_teamwork',
            tag: 'Planning Together',
            title: 'Choosing the right method for each mountain or river shows respect for nature and people’s time.',
            response: 'Wise thinking! Smart planning turns hard barriers into safe, quick journeys.'
          }
        ]
      },

      /* ================= STAGE 7: INDEPENDENT MASTERY CHECK (HINT-FREE, maxAttempts: 1) ================= */
      {
        id: 'scr_mast_1',
        type: 'mcq',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        isMastery: true,
        maxAttempts: 1,
        objective_id: 'EW5.U3.READ.O2',
        badge: 'Mastery Check • Independent',
        title: 'Vocabulary check',
        cue: 'Choose the meaning of both words.',
        guideIntro: 'Final Mastery Check! No hints this time. Read carefully and show everything you learned today!',
        guideAudio: 'mastery_intro',
        prompt: 'In "an enormous machine to bore into the earth", what do enormous and bore mean?',
        options: [
          { text: 'huge / drill a deep hole', icon: 'tbm', isCorrect: true },
          { text: 'heavy / cover with earth', icon: 'gear', isCorrect: false, misconceptionCode: 'MAST_VOCAB_MISS' },
          { text: 'tall / lift up with cables', icon: 'cables', isCorrect: false, misconceptionCode: 'MAST_VOCAB_MISS' }
        ]
      },

      {
        id: 'scr_mast_2',
        type: 'mcq',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        isMastery: true,
        maxAttempts: 1,
        objective_id: 'EW5.U3.READ.O3',
        badge: 'Mastery Check • Independent',
        title: 'Deep undersea tunnels',
        cue: 'Choose the sentence that matches the text.',
        guideIntro: 'Check two: choose the completely accurate statement from the passage.',
        guideAudio: 'mastery_intro',
        prompt: 'Which fact matches Building for travel?',
        options: [
          { text: 'Four TBMs cut the undersea Channel Tunnel between England and France.', icon: 'tunnel', isCorrect: true },
          { text: 'One TBM cuts and clears 25 to 30 metres of tunnel each hour.', icon: 'speed', isCorrect: false, misconceptionCode: 'MAST_DETAIL_ERR' },
          { text: 'Engineers use cut-and-cover trenches for deep undersea tunnels.', icon: 'gear', isCorrect: false, misconceptionCode: 'MAST_DETAIL_ERR' }
        ]
      },

      {
        id: 'scr_mast_3',
        type: 'mcq',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        isMastery: true,
        maxAttempts: 1,
        objective_id: 'EW5.U3.READ.O1',
        badge: 'Mastery Check • Independent',
        title: 'Diagram parts',
        cue: 'Choose the name for the sentence below a drawing.',
        guideIntro: 'Check three: combine diagram literacy and bridge comparison accurately.',
        guideAudio: 'mastery_intro',
        prompt: 'What do we call the sentence beneath a diagram that explains what it shows?',
        options: [
          { text: 'a caption', icon: 'caption', isCorrect: true },
          { text: 'a label', icon: 'label', isCorrect: false, misconceptionCode: 'MAST_DIAGRAM_ERR' },
          { text: 'a diagram', icon: 'book', isCorrect: false, misconceptionCode: 'MAST_DIAGRAM_ERR' }
        ]
      },

      /* ================= ACTION GATE + CONDITIONAL REMEDIAL & RECHECK ================= */
      {
        id: 'scr_mastery_gate',
        type: 'mastery_gate',
        stage_id: 'stage_7_mastery',
        pathType: 'mastery',
        passThreshold: 3,
        objective_id: 'EW5.U3.READ.O3',
        badge: 'Mastery Check • Next Step',
        title: 'Ready for your next step?',
        cue: 'Tap Check my mastery to see your next step.',
        guideIntro: 'Tap Verify My Reading Mission to check whether you are ready for celebration or a quick review!',
        guideAudio: 'mastery_intro',
        passAudio: 'gate_pass',
        remedialAudio: 'gate_remedial',
        text: {
          intro: 'You finished all three independent reading checks! Tap below to verify your mission and unlock your next step.',
          checkLabel: 'Verify My Reading Mission',
          passTitle: 'Fantastic Mastery!',
          passBody: 'You nailed every reading skill today — click Continue for your celebration!',
          almostTitle: 'Almost there!',
          almostBody: 'Let us review three quick reading keys together, then try one rematch check!'
        }
      },

      {
        id: 'scr_mastery_remedial',
        type: 'mastery_remedial',
        dynamicOnly: true,
        stage_id: 'stage_7_mastery',
        pathType: 'remedial',
        objective_id: 'EW5.U3.READ.O3',
        badge: 'Blueprint Review • Three Keys',
        title: 'Three reading keys',
        text: {
          videoTag: 'Unit 3 Crossing Blueprint',
          hearLabel: 'Hear Blueprint Guide',
          ready: 'I Reviewed All 3 Keys — Ready for Rematch!',
          readyDone: 'Ready! Click Continue for Rematch →'
        },
        cue: "Review the three keys, then tap I'm ready.",
        videoSrc: 'assets/video/bridge_build.mp4',
        guideIntro: 'No problem! Every engineer checks the blueprint carefully. Review these three simple reading keys, then try one quick rematch!',
        guideAudio: 'gate_remedial',
        steps: [
          {
            num: 1,
            cls: 'm-obj',
            title: 'Key 1 — Words Match Jobs',
            detail: 'enormous = huge | bore = drill deep | piers = pillars at ends | arch = strong curve | cables = ropes on tall towers'
          },
          {
            num: 2,
            cls: 'm-be',
            title: 'Key 2 — Depth and Width Decide',
            detail: 'Shallow = cut and cover | Deep or undersea = TBM (25–30 m each day; 4 TBMs for Channel Tunnel) | Wide sea = suspension bridge'
          },
          {
            num: 3,
            cls: 'm-v3',
            title: 'Key 3 — Diagram Parts',
            detail: 'Drawing = diagram | Arrow word box = labels | Full sentence below = caption'
          }
        ]
      },

      {
        id: 'scr_mastery_recheck',
        type: 'mastery_recheck',
        dynamicOnly: true,
        stage_id: 'stage_7_mastery',
        pathType: 'remedial',
        objective_id: 'EW5.U3.READ.O4',
        badge: 'Second Check • Rematch',
        title: 'One more check',
        cue: 'Choose the answer using the three keys.',
        text: {
          pass: 'Well done! Reviewing the three keys helped you master every missed skill.',
          notYet: 'Great effort today! Keep practising with the three keys and your Workbook.'
        },
        guideIntro: 'Now apply our three reading keys carefully in one quick check!',
        guideAudio: 'recheck_guide',
        prompt: 'Which bridge crosses the widest sea channel, and what supports its cables?',
        options: [
          {
            text: 'A suspension bridge — tall towers support its cables.',
            icon: 'cables',
            isCorrect: true,
            feedback: 'Well done! Tall towers hold the strong cables of a suspension bridge.'
          },
          {
            text: 'A beam bridge — piers at each end support its cables.',
            icon: 'beam',
            isCorrect: false,
            feedback: ''
          },
          {
            text: 'An arch bridge — two levels of arches support its cables.',
            icon: 'arch',
            isCorrect: false,
            feedback: ''
          }
        ]
      },

      {
        id: 'scr_finale',
        type: 'finale',
        stage_id: 'stage_7_finale',
        pathType: 'mastery',
        badge: 'Mission Complete',
        title: 'Mission complete',
        cue: 'Open your Workbook to pages 22 and 23 next.',
        guideIntro: 'Bravo, young engineer! You completed Building for travel! Open your Workbook to pages twenty-two and twenty-three to practise even more!',
        guideAudio: 'finale_celebrate',
        sourceNote: 'Pupil’s Book pp. 40–42',
        workbook: { label: 'Next Practice Mission:', book: 'English World 5 Workbook pp. 22 & 23', task: 'to apply your reading & diagram skills independently!' },
        canDoSummary: [
          'Identified why engineers bore tunnels and build bridges for faster travel',
          'Used key travel words: enormous, bore, piers, arch, and cables',
          'Matched diagram parts cleanly: diagram, labels, and caption',
          'Compared beam, arch, and suspension spans for real geography'
        ]
      }
    ],

    // Prepared for Step 2 (objective-targeted second check in SCORM v2 / Lesson Kit runtime)
    recheckBank: {
      'EW5.U3.READ.O1': {
        objective_id: 'EW5.U3.READ.O1',
        kind: 'choose',
        prompt: 'On a beam-bridge diagram, what do we call the short word tags with arrows?',
        options: [
          { text: 'labels', icon: 'label', isCorrect: true },
          { text: 'captions', icon: 'caption', isCorrect: false, misconceptionCode: 'CAPTION_LABEL_SWAP' },
          { text: 'diagrams', icon: 'book', isCorrect: false, misconceptionCode: 'CAPTION_DIAGRAM_SWAP' }
        ]
      },
      'EW5.U3.READ.O2': {
        objective_id: 'EW5.U3.READ.O2',
        kind: 'choose',
        prompt: 'Which word names the strong pillars that hold up a long beam bridge at each end?',
        options: [
          { text: 'piers', icon: 'beam', isCorrect: true },
          { text: 'cables', icon: 'cables', isCorrect: false, misconceptionCode: 'VOC_PIERS_VS_CABLES' },
          { text: 'arches', icon: 'arch', isCorrect: false, misconceptionCode: 'VOC_ARCH_VS_CABLES' }
        ]
      },
      'EW5.U3.READ.O3': {
        objective_id: 'EW5.U3.READ.O3',
        kind: 'choose',
        prompt: 'When do engineers choose a Tunnel Boring Machine instead of cut-and-cover?',
        options: [
          { text: 'When the tunnel is deep underground or under the sea.', icon: 'tbm', isCorrect: true },
          { text: 'When the tunnel is shallow and close to the surface.', icon: 'tunnel', isCorrect: false, misconceptionCode: 'METHOD_DEPTH_MISMATCH' },
          { text: 'When they are building a short beam bridge over a stream.', icon: 'beam', isCorrect: false, misconceptionCode: 'BRIDGE_VS_TUNNEL' }
        ]
      }
    }
  };
})(window);