/**
 * Declarative Micro-Screen Blueprint — EW5 Unit 3 Lesson 1: Reading & Vocabulary ("Building for travel")
 * Pupil's Book pp. 40–42 (Workbook pp. 22–23 strictly isolated per PEDAGOGY.md A2)
 * Pedagogical spine (PEDAGOGY.md v1.4.0):
 *   Before Reading (Hook + Prediction -> Pre-teach <= 5 Blocking Words + CCQ -> Gist Scan)
 *   -> While Reading (Sequenced Passages + Interactive Simulations + Read-Along + Text-Order Qs + Diagram ICQ & Match + Fluency)
 *   -> Adaptive Branch (Amber Support / Purple Challenge)
 *   -> After Reading (HOTS + Prediction Recall + Values)
 *   -> Mastery Assessment (3 Hint-Free Independent Checks -> Action Gate -> Conditional Remedial + Recheck -> Finale Celebration)
 * Zero live scores/counters/stars shown during the lesson (celebration stars on scr_finale only; detailed stats in Teacher Report).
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
      subtitle: "Pupil's Book pp. 40–42 • Workbook pp. 22–23 (Practice)"
    },

    objectives: [
      {
        id: 'EW5.U3.READ.O1',
        code: 'O1',
        type: 'cognitive',
        title_en: 'Identify explanation purpose and diagram features (diagram, labels, caption)',
        title_ar: 'تحديد الغرض من النص التفسيري ومكوّنات الرسم التوضيحي (الرسم، التسميات، الشرح)'
      },
      {
        id: 'EW5.U3.READ.O2',
        code: 'O2',
        type: 'cognitive',
        title_en: 'Understand and use blocking travel engineering words (enormous, bore, piers, arch, cables)',
        title_ar: 'فهم واستخدام المفردات الأساسية المرتبطة بالأنفاق والجسور'
      },
      {
        id: 'EW5.U3.READ.O3',
        code: 'O3',
        type: 'skill',
        title_en: 'Locate sequenced facts about tunnels, TBMs, and bridges with read-along support',
        title_ar: 'استخراج المعلومات التفصيلية المتسلسلة من فقرات الأنفاق وآلة الحفر والجسور'
      },
      {
        id: 'EW5.U3.READ.O4',
        code: 'O4',
        type: 'cognitive',
        title_en: 'Evaluate crossing designs for real geography using text evidence',
        title_ar: 'تقييم واختيار التصميم الهندسي الأنسب لتضاريس السفر بالاستناد إلى أدلة النص'
      },
      {
        id: 'EW5.U3.READ.A1',
        code: 'A1',
        type: 'affective',
        title_en: 'Appreciate engineering care, safety, and lasting cultural craftsmanship',
        title_ar: 'تقدير العناية الهندسية، السلامة، وبراعة البناء المتوارث عبر العصور'
      }
    ],

    adaptiveBoosters: {
      boost_scan: {
        id: 'boost_scan',
        type: 'adaptive_scanner',
        pathType: 'remedial',
        stage_id: 'stage_5_adaptive',
        objective_id: 'EW5.U3.READ.O3',
        badge: 'Reading Boost • Keyword & Number Scanner',
        title: 'Sharpen Your Scanning Superpower',
        cue: 'Tap the exact number or clue word in each short line!',
        guideIntro: 'Let us sharpen our scanning superpower! Spot the exact number or keyword inside each short clue.',
        guideAudio: 'boost_scan_intro',
        items: [
          {
            id: 'sc_1',
            question: 'How long is a tunnel dug each DAY by one Tunnel Boring Machine?',
            clueTokens: [
              { text: 'It can cut and clear a', isTarget: false },
              { text: '25–30 metre', isTarget: true },
              { text: 'length of tunnel', isTarget: false },
              { text: 'each hour', isTarget: false },
              { text: 'each day.', isTarget: false }
            ],
            exactAnswer: '25–30 metre',
            why: 'Look carefully at the number! It clears 25–30 metres each day.'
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
            why: 'Long beam bridges stand on piers at each end — not in the middle!'
          },
          {
            id: 'sc_3',
            question: 'How many levels of arches does the Bridge of 33 Arches in Iran have?',
            clueTokens: [
              { text: 'This fascinating bridge', isTarget: false },
              { text: 'has arches on', isTarget: false },
              { text: 'one wide level.', isTarget: false },
              { text: 'two levels.', isTarget: true }
            ],
            exactAnswer: 'two levels.',
            why: 'The historic Bridge of 33 Arches in Iran is built with arches on two levels!'
          }
        ]
      },

      challenge_crossing: {
        id: 'challenge_crossing',
        type: 'adaptive_challenge',
        pathType: 'challenge',
        stage_id: 'stage_5_adaptive',
        objective_id: 'EW5.U3.READ.O4',
        badge: 'Master Engineer • Geography Design Challenge',
        title: 'Match Each Real-World Terrain to the Smartest Crossing',
        cue: 'Strong accuracy unlocked two real engineering puzzles!',
        guideIntro: 'Brilliant reading! You unlocked the Master Engineer crossing challenge. Choose the best structure for each real geography puzzle!',
        guideAudio: 'challenge_intro',
        tasks: [
          {
            id: 'ch_1',
            prompt: 'Puzzle 1: Engineers need a road just 4 metres under soft soil near the surface. Which method works with the least heavy rock drilling?',
            options: [
              {
                text: 'Cut-and-cover method — dig from above, lower or cast concrete, then cover with earth.',
                icon: 'tunnel',
                isCorrect: true,
                feedback: 'Smart engineering! Because the tunnel is not deep, cut-and-cover is much easier.'
              },
              {
                text: 'Bring in four enormous sea TBMs to blast solid granite underneath.',
                icon: 'tbm',
                isCorrect: false,
                hint: 'Wait — TBMs are needed when a tunnel goes DEEP underground or under rock/sea!'
              }
            ]
          },
          {
            id: 'ch_2',
            prompt: 'Puzzle 2: A busy railway must cross 1,800 metres of deep stormy sea water between two ports. Which option is impossible, and which is right?',
            options: [
              {
                text: 'A simple beam bridge fails over very wide water; build a suspension bridge or deep undersea tunnel.',
                icon: 'bridge',
                isCorrect: true,
                feedback: 'Spot on! You combined facts from both parts of the text accurately!'
              },
              {
                text: 'Place one wooden plank across the sea supported by small stream rocks.',
                icon: 'log',
                isCorrect: false,
                hint: 'Check Part 3: a log or beam bridge cannot cross a very wide river or sea channel!'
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
        badge: 'Before Reading • Story Hook',
        title: 'Crossing Mountains & Wide Water',
        cue: 'Explore the valley scene, then tap the green TRAVEL GUIDE sign!',
        image: 'assets/story_travel_hook.jpg',
        welcomeLine: 'Welcome explorers! How do people travel quickly across deep seas and high mountains? Tap the green travel guide sign on the overlook!',
        guideAudio: 'hook_welcome',
        signInstruction: 'Tap the green TRAVEL GUIDE sign on the right overlook to inspect today’s mission!'
      },

      {
        id: 'scr_hook_predict',
        type: 'hook_sign_predict',
        stage_id: 'stage_1_hook',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O1',
        badge: 'Before Reading • Predict',
        title: 'What Is "Building for Travel" About?',
        cue: 'Look at the title and record fact, then choose your prediction!',
        image: 'assets/travel_sign_front.jpg',
        guideIntro: 'Before we read the whole passage, look at the title Building for travel. What do you predict engineers build to make long journeys quicker?',
        guideAudio: 'hook_predict',
        factBadge: 'World Record Fact (PB p. 40)',
        factText: 'The longest road tunnel in the world is in Norway. It is 24.5 km long!',
        factAudio: 'read_norway_fact',
        prompt: 'Looking at the title "Building for travel", how do you think engineers make mountain & water journeys faster?',
        options: [
          {
            id: 'pred_fast',
            icon: 'tunnelBridge',
            label: 'They build strong tunnels under mountains/water and long bridges across rivers and seas.',
            isSensible: true,
            feedback: 'Great prediction! Let us read and check how tunnels and three bridge types do this!'
          },
          {
            id: 'pred_boats',
            icon: 'boat',
            label: 'They replace every road with slow wooden rowboats.',
            isSensible: true,
            feedback: 'Interesting idea! Let us read the text to find out whether boats are fast enough or what engineers build instead.'
          },
          {
            id: 'pred_airplanes',
            icon: 'map',
            label: 'They close all mountain roads and stop people from travelling.',
            isSensible: true,
            feedback: 'Prediction saved! Keep it in mind as we read Building for travel and see what really happens!'
          }
        ]
      },

      /* ================= STAGE 2: BEFORE READING — PRE-TEACH <= 5 BLOCKING WORDS (B2) ================= */
      {
        id: 'scr_vocab_1',
        type: 'vocab_showcase',
        stage_id: 'stage_2_vocab',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O2',
        badge: 'Word Builder 1 • Key Words',
        title: 'Unlock 2 Key Tunnel Words Before Reading',
        cue: 'Explore Meaning, Form, and Use for each word and listen!',
        guideIntro: 'Tap Meaning, Form, and Use on each card and listen carefully before we read.',
        guideAudio: 'voc_enormous',
        cards: [
          {
            id: 'w_enormous',
            word: 'enormous',
            pos: 'adjective',
            syllables: 'e · nor · mous (3 syllables)',
            meaning: 'Huge — extremely large in size.',
            useSentence: 'A tunnel is an enormous tube under the earth.',
            image: 'assets/tunnel_construction.jpg',
            audio: 'voc_enormous'
          },
          {
            id: 'w_bore',
            word: 'bore',
            pos: 'verb',
            syllables: 'bore (1 syllable)',
            meaning: 'To dig or drill a deep round hole or tunnel into solid rock and earth.',
            useSentence: 'Engineers use a huge machine to bore into the earth and rock.',
            image: 'assets/tbm_machine.jpg',
            audio: 'voc_bore'
          }
        ]
      },

      {
        id: 'scr_vocab_ccq_1',
        type: 'mcq',
        stage_id: 'stage_2_vocab',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O2',
        adaptiveGroup: 'vocab',
        badge: 'Vocabulary Check • CCQ 1',
        title: 'Check Your Two New Tunnel Words',
        cue: 'Think of the meaning you just learned!',
        image: 'assets/tbm_machine.jpg',
        guideIntro: 'Quick check! If engineers need to drill an enormous tube deep under a mountain, which two words fit that job?',
        guideAudio: 'voc_ccq1',
        prompt: 'An engineer needs a giant round machine to drill deep through mountain rock. Which pair of words describes the machine and its action?',
        options: [
          {
            text: 'enormous + bore',
            icon: 'tbm',
            isCorrect: true,
            feedback: 'Spot on! An enormous machine can bore right through solid mountain rock!'
          },
          {
            text: 'tiny + sail',
            icon: 'boat',
            isCorrect: false,
            misconceptionCode: 'VOC_MEANING_SWAP',
            hint: 'Think again! Can a tiny machine drill deep into hard mountain rock?'
          },
          {
            text: 'short + paint',
            icon: 'map',
            isCorrect: false,
            misconceptionCode: 'VOC_MEANING_SWAP',
            hint: 'Look at how the red cutter breaks rock in the picture — which word means drill a deep round hole?'
          }
        ]
      },

      {
        id: 'scr_vocab_2',
        type: 'vocab_showcase',
        stage_id: 'stage_2_vocab',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O2',
        badge: 'Word Builder 2 • Bridge Words',
        title: 'Unlock 3 Key Bridge Support Words',
        cue: 'Tap Meaning, Form, and Use on each card and listen!',
        guideIntro: 'Now meet three bridge support words: piers, arch, and cables. Tap every tab and listen!',
        guideAudio: 'voc_piers',
        cards: [
          {
            id: 'w_piers',
            word: 'piers',
            pos: 'noun (plural)',
            syllables: 'piers (1 syllable)',
            meaning: 'Strong tall columns (pillars) standing in water or ground that hold up a bridge.',
            useSentence: 'A long beam bridge is supported by piers at each end.',
            image: 'assets/hero_bridge_tunnel.jpg',
            audio: 'voc_piers'
          },
          {
            id: 'w_arch',
            word: 'arch',
            pos: 'noun',
            syllables: 'arch (1 syllable • plural: arches)',
            meaning: 'A strong curved structure under a bridge that holds up heavy weight.',
            useSentence: 'The shape of the arch helps to support a longer, heavier bridge.',
            image: 'assets/hero_stone_bridge.jpg',
            audio: 'voc_arch'
          },
          {
            id: 'w_cables',
            word: 'cables',
            pos: 'noun (plural)',
            syllables: 'ca · bles (2 syllables)',
            meaning: 'Thick, very strong steel ropes hung from tall towers to hold up a long bridge.',
            useSentence: 'Suspension bridges are held up by strong cables.',
            image: 'assets/suspension_bridge.jpg',
            audio: 'voc_cables'
          }
        ]
      },

      {
        id: 'scr_vocab_ccq_2',
        type: 'mcq',
        stage_id: 'stage_2_vocab',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O2',
        adaptiveGroup: 'vocab',
        badge: 'Vocabulary Check • CCQ 2',
        title: 'Spot the Bridge Support Part',
        cue: 'Notice the difference between columns below and ropes above!',
        image: 'assets/suspension_bridge.jpg',
        guideIntro: 'Concept check! Look carefully at the meaning of piers and cables. Which bridge part hangs downwards from high towers to hold up a very long bridge?',
        guideAudio: 'voc_ccq2',
        prompt: 'Which bridge parts hang from tall towers down to the roadway to carry a very long suspension bridge?',
        options: [
          {
            text: 'cables',
            icon: 'cables',
            isCorrect: true,
            feedback: 'Yes! Strong steel cables hang from high towers to hold up long bridges!'
          },
          {
            text: 'piers',
            icon: 'beam',
            isCorrect: false,
            misconceptionCode: 'VOC_PIERS_VS_CABLES',
            hint: 'Careful! Piers stand underneath on the ground or river bed; which ropes hang from high towers above?'
          },
          {
            text: 'arches',
            icon: 'arch',
            isCorrect: false,
            misconceptionCode: 'VOC_ARCH_VS_CABLES',
            hint: 'An arch is a rigid curved stone or metal shape underneath — check the silver ropes above!'
          }
        ]
      },

      /* ================= STAGE 3: WHILE READING — GIST SCAN (TASK BEFORE TEXT) ================= */
      {
        id: 'scr_gist',
        type: 'gist_scan',
        stage_id: 'stage_3_gist',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O1',
        badge: 'While Reading • Skim for Gist',
        title: 'Task First: Why Did the Author Write This Text?',
        cue: 'Skim the headings & pictures first — do not read every word yet!',
        guideIntro: 'Skim the headings and photos first! Look quickly, do not read every word yet. Why did the writer write Building for travel?',
        guideAudio: 'gist_task',
        prompt: 'What is the main purpose of "Building for travel" (PB pp. 40–41)?',
        skimTiles: [
          { head: '1. Main Title & Intro', note: 'Building for travel • Norway longest road tunnel (24.5 km)' },
          { head: '2. Tunnels (p. 40)', note: 'Method 1 & Method 2 diagrams + TBM cutaway + Channel Tunnel' },
          { head: '3. Bridges (p. 41)', note: 'Beam bridge • Arch bridge (Iran) • Suspension bridge diagrams & captions' }
        ],
        options: [
          {
            text: 'To explain how engineers build tunnels and bridges to help people travel faster across difficult places.',
            icon: 'tunnelBridge',
            isCorrect: true,
            feedback: 'Excellent gist reading! Explanations with labelled diagrams tell us how structures work and why.'
          },
          {
            text: 'To tell an imaginary adventure story about two children lost in a cave.',
            icon: 'book',
            isCorrect: false,
            misconceptionCode: 'GENRE_CONFUSION',
            hint: 'Look at the labelled diagrams and real facts about Norway and Iran — is this a make-believe story or a real explanation?'
          },
          {
            text: 'To sell train tickets for weekend mountain holidays.',
            icon: 'map',
            isCorrect: false,
            misconceptionCode: 'PURPOSE_CONFUSION',
            hint: 'Notice the diagrams show HOW tunnels and bridges are constructed, not ticket prices!'
          }
        ]
      },

      /* ================= STAGE 4: WHILE READING — SEQUENCED PASSAGES + SIMS + TEXT-ORDER Qs ================= */
      {
        id: 'scr_read_tunnels',
        type: 'reading_lab',
        mode: 'tunnels',
        stage_id: 'stage_4_while',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O3',
        adaptiveGroup: 'read',
        badge: 'While Reading • Part 1: Tunnels',
        title: 'Why Tunnels? & Shallow Cut-and-Cover Methods',
        cue: 'Listen & read along, explore Method 1 & Method 2, and answer in order!',
        guideIntro: 'Listen and read along with Part One about tunnels. Then watch Method One and Method Two step by step, and answer the questions in order!',
        guideAudio: 'tunnels_guide',
        tabs: [
          {
            id: 'why_tunnels',
            label: 'Why Tunnels?',
            audio: 'read_tunnels_why',
            audioLabel: '🔊 Read-Along: Tunnels Intro',
            lines: [
              'People cross mountains by car or train and they cross water by boat, but these journeys take time.',
              'Tunnels can go under mountains and under water. They make journeys much quicker.',
              'A tunnel is an enormous tube and a tube is a very strong shape. When engineers build a tunnel, they make a tube shape in the ground.',
              'If the tunnel is not deep the work is easier. Engineers use two cut and cover methods.'
            ]
          },
          {
            id: 'method_1',
            label: 'Method 1 (Tubes)',
            audio: 'read_cut_cover',
            audioLabel: '🔊 Read-Along: Methods 1 & 2',
            simStep: 1,
            lines: [
              'Method 1 (shallow tunnel):',
              'First the trench is dug by diggers.',
              'Then tubes are carefully lowered by cranes.',
              'Finally the tubes are covered with earth by bulldozers.'
            ]
          },
          {
            id: 'method_2',
            label: 'Method 2 (Concrete)',
            audio: 'read_cut_cover',
            audioLabel: '🔊 Read-Along: Methods 1 & 2',
            simStep: 2,
            lines: [
              'Method 2 (shallow tunnel):',
              'First the walls are made in the ground with concrete.',
              'Then the roof is made and covered with earth.',
              'Finally, the tunnel is dug by machines.'
            ]
          }
        ],
        questions: [
          {
            id: 'rt_1',
            tabId: 'why_tunnels',
            clueIdx: 1,
            prompt: '1. According to paragraph 1, WHY do engineers build tunnels under mountains and water?',
            options: [
              { text: 'Tunnels make journeys much quicker.', icon: 'speed', isCorrect: true, feedback: 'Exact text match! Tunnels avoid winding over mountains or waiting for slow boats.' },
              { text: 'Tunnels are built so boats can sail inside mountains.', icon: 'boat', isCorrect: false, misconceptionCode: 'READ_LITERAL_ERROR', hint: 'Check line 2 of Why Tunnels: what happens to the journey time?' }
            ]
          },
          {
            id: 'rt_2',
            tabId: 'method_1',
            clueIdx: 2,
            prompt: '2. In Method 1 (not deep), what is carefully lowered into the trench by cranes?',
            options: [
              { text: 'Enormous tubes', icon: 'tunnel', isCorrect: true, feedback: 'Spot on! Diggers dig the trench, then cranes lower the strong tubes.' },
              { text: 'Tall bridge towers', icon: 'cables', isCorrect: false, misconceptionCode: 'READ_METHOD_CONFUSION', hint: 'Read Step 2 of Method 1 on the left panel!' }
            ]
          },
          {
            id: 'rt_3',
            tabId: 'method_2',
            clueIdx: 3,
            prompt: '3. Look at Method 2: when the walls and earth-covered roof are ready, what happens FINALLY?',
            options: [
              { text: 'The tunnel underneath is dug out by machines.', icon: 'gear', isCorrect: true, feedback: 'Yes! Concrete walls and roof go first, then machines dig the tunnel below!' },
              { text: 'The roof is lifted away by helicopters.', icon: 'map', isCorrect: false, misconceptionCode: 'READ_ORDER_ERROR', hint: 'Read the final bullet of Method 2: "Finally, the tunnel is..."' }
            ]
          }
        ]
      },

      {
        id: 'scr_read_tbm',
        type: 'reading_lab',
        mode: 'tbm',
        stage_id: 'stage_4_while',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O3',
        adaptiveGroup: 'read',
        badge: 'While Reading • Part 2: Deep Tunnels (TBM)',
        title: 'How Does a Tunnel Boring Machine Work?',
        cue: 'Tap the 3 machine hotspots, listen to Part 2, and answer in order!',
        guideIntro: 'Deep underground, cut and cover is not enough! Explore the giant Tunnel Boring Machine animation, listen to Part Two, and answer in text order.',
        guideAudio: 'tbm_guide',
        image: 'assets/tbm_machine.jpg',
        audio: 'read_part2_tbm',
        audioLabel: '🔊 Read-Along: TBM & Channel Tunnel',
        hotspots: [
          { id: 'hs_cut', left: 82, top: 44, label: '1. Cutting Wheel', partTitle: 'Spinning Cutting Edges', lineIdx: 2, detail: 'Cutting edges turn and break the hard rock into pieces.' },
          { id: 'hs_rods', left: 26, top: 45, label: '2. Thick Push Rods', partTitle: 'Strong Push Rods', lineIdx: 4, detail: 'Strong, thick rods push the enormous machine forwards.' },
          { id: 'hs_belt', left: 53, top: 53, label: '3. Moving Belt', partTitle: 'Rock Conveyor Belt', lineIdx: 3, detail: 'The broken rock pieces are carried away by a moving belt.' }
        ],
        lines: [
          'If the tunnel is deep the engineers must use another method. They use an enormous machine to bore into the earth and rock. It is called a Tunnel Boring Machine (TBM).',
          'It cuts rock and clears it away at the same time. It can cut and clear a 25–30 metre length of tunnel each day.',
          'Cutting edges turn and break the rock into pieces.',
          'The rock pieces are carried away by a moving belt.',
          'Strong, thick rods push the machine forwards.',
          'The Channel Tunnel joins England and France. It is a railway tunnel and it goes under the sea. Engineers used four TBMs at the same time to cut the tunnel.'
        ],
        questions: [
          {
            id: 'rtbm_1',
            clueIdx: 1,
            prompt: '1. Carefully check the time unit! How much tunnel can one TBM cut and clear?',
            options: [
              { text: '25–30 metres EACH DAY (False that it cuts 25–30 m each hour).', icon: 'tbm', isCorrect: true, feedback: 'Eagle eyes! PB p. 42 #3 tries to trick you with "each hour" — the text clearly says each DAY!' },
              { text: '25–30 metres EACH HOUR.', icon: 'speed', isCorrect: false, misconceptionCode: 'UNIT_TRAP_DAY_HOUR', hint: 'Watch closely! Re-read line 2: does it say each hour or each day?' }
            ]
          },
          {
            id: 'rtbm_2',
            clueIdx: 5,
            prompt: '2. Check PB p. 42 #4: What does the Channel Tunnel join, and what travels inside it?',
            options: [
              { text: 'It joins England and France — it is an undersea RAILWAY tunnel cut by four TBMs.', icon: 'tunnel', isCorrect: true, feedback: 'Accurate reading! Remember it joins England and France (the whole countries, not just "Paris"!).' },
              { text: 'It joins England and Paris — it is a car tunnel cut by two TBMs.', icon: 'map', isCorrect: false, misconceptionCode: 'FACT_CHECK_CHANNEL', hint: 'Check line 6! Does it say "Paris" or "France"? Car tunnel or railway tunnel?' }
            ]
          }
        ]
      },

      {
        id: 'scr_read_bridges',
        type: 'reading_lab',
        mode: 'bridges',
        stage_id: 'stage_4_while',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O3',
        adaptiveGroup: 'read',
        badge: 'While Reading • Part 3: Three Bridge Designs',
        title: 'Beam, Arch & Suspension Bridges Compared',
        cue: 'Switch bridge tabs to test span strength, listen, and answer in order!',
        guideIntro: 'Now compare beam, arch, and suspension bridges! Test each bridge on the strength simulator while you listen to Part Three.',
        guideAudio: 'bridges_guide',
        tabs: [
          {
            id: 'beam',
            label: '1. Beam Bridge',
            image: 'assets/scene_wood_bridge.jpg',
            audio: 'read_bridges_beam',
            audioLabel: '🔊 Read-Along: Beam Bridge',
            spanPct: 28,
            spanLabel: 'Short / Medium Stream Only',
            spanColor: '#e68a1e',
            lines: [
              'People have built bridges across rivers for thousands of years. There are many different kinds of bridge.',
              'The beam bridge is the simplest kind of bridge. A log or a plank across a stream is a short beam bridge.',
              'A long beam bridge is supported by piers at each end.',
              'This kind of bridge cannot cross a very wide river.'
            ]
          },
          {
            id: 'arch',
            label: '2. Arch Bridge',
            image: 'assets/arch_33_iran.jpg',
            audio: 'read_bridges_arch',
            audioLabel: '🔊 Read-Along: Arch Bridge & 33 Arches',
            spanPct: 62,
            spanLabel: 'Longer & Heavier River Crossing',
            spanColor: '#1d5bd6',
            lines: [
              'The shape of the arch helps to support a longer, heavier bridge.',
              'An arch can support a lot of weight so it can hold up a longer bridge. Some bridges are made of more than one arch. Bridges made by people long ago often had many arches.',
              'The Bridge of 33 Arches in Iran is four hundred years old.',
              'This fascinating bridge has arches on two levels. In summer, it is full of visitors and delighted children paddle in the shallow water underneath.'
            ]
          },
          {
            id: 'suspension',
            label: '3. Suspension Bridge',
            image: 'assets/suspension_bridge.jpg',
            audio: 'read_bridges_susp',
            audioLabel: '🔊 Read-Along: Suspension Bridge',
            spanPct: 96,
            spanLabel: 'Very Long Wide Rivers & Sea Channels',
            spanColor: '#138a5b',
            lines: [
              'This kind of bridge can be even longer.',
              'The bridge is supported by strong cables. The cables are supported by tall towers.',
              'Suspension bridges are designed by engineers to cross wide rivers and sea channels.'
            ]
          }
        ],
        questions: [
          {
            id: 'rbr_1',
            tabId: 'beam',
            clueIdx: 2,
            prompt: '1. Beam bridge check (PB p. 42 #5): Where are the piers placed on a long beam bridge?',
            options: [
              { text: 'At each end (False that there is just a pier in the middle).', icon: 'beam', isCorrect: true, feedback: 'Right! Check the words: "supported by piers at each end."' },
              { text: 'Only one pier right in the middle.', icon: 'log', isCorrect: false, misconceptionCode: 'FACT_CHECK_PIERS', hint: 'Look at line 3 of Beam Bridge: where are the piers?' }
            ]
          },
          {
            id: 'rbr_2',
            tabId: 'arch',
            clueIdx: 1,
            prompt: '2. Arch bridge comparison (PB p. 42 #6): True or False — An arch bridge can hold up a LONGER bridge than a beam bridge.',
            options: [
              { text: 'True — an arch supports a lot of weight for a longer, heavier bridge.', icon: 'arch', isCorrect: true, feedback: 'Spot on! Curves carry heavy weight better than a straight plank.' },
              { text: 'False — beam bridges are longer than arch bridges.', icon: 'beam', isCorrect: false, misconceptionCode: 'BRIDGE_COMP_ERR', hint: 'Compare the span meter above and check line 2 of Arch Bridge!' }
            ]
          },
          {
            id: 'rbr_3',
            tabId: 'arch',
            clueIdx: 3,
            prompt: '3. Historic fact: How are the arches arranged on the 400-year-old Bridge of 33 Arches in Iran?',
            options: [
              { text: 'It has arches on two levels across shallow water.', icon: 'arches2', isCorrect: true, feedback: 'Wonderful detail! Arches on two levels have stood strong for 400 years.' },
              { text: 'It uses modern steel cables and tall metal towers.', icon: 'cables', isCorrect: false, misconceptionCode: 'ARCH_VS_SUSP', hint: 'Read the paragraph under Arch Bridge carefully!' }
            ]
          },
          {
            id: 'rbr_4',
            tabId: 'suspension',
            clueIdx: 2,
            prompt: '4. Careful reading check (PB p. 42 #7): WHO designs suspension bridges across wide rivers and sea channels?',
            options: [
              { text: 'Engineers design them (False that "engine drivers" design them).', icon: 'workers', isCorrect: true, feedback: 'Sharp eye! Do not mix up "engineers" with "engine drivers"!' },
              { text: 'Train engine drivers design them.', icon: 'speed', isCorrect: false, misconceptionCode: 'ENGINEER_TRAP', hint: 'Re-read the very last sentence of Part 3 word for word!' }
            ]
          }
        ]
      },

      /* ================= STAGE 4B: DIAGRAM LITERACY (ICQ -> MATCHER PB P.42 EX.3) ================= */
      {
        id: 'scr_icq_diagram',
        type: 'mcq',
        stage_id: 'stage_4_diagram',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O1',
        badge: 'Quick Check (ICQ) • Diagram Parts',
        title: 'Before We Label: What Does a Caption Do?',
        cue: 'Check the difference between labels and a caption first!',
        guideIntro: 'Before you label the diagram on page forty-two, quick check! What is the difference between labels and a caption?',
        guideAudio: 'icq_diagram',
        prompt: 'In an information book, how is a CAPTION different from diagram LABELS?',
        options: [
          {
            text: 'A caption is a full sentence underneath explaining what the diagram shows; labels are short name tags with arrows.',
            icon: 'caption',
            isCorrect: true,
            feedback: 'Crystal clear! Knowing that difference makes PB p. 42 Ex. 3 super easy!'
          },
          {
            text: 'A caption is a one-word arrow pointer, and labels are long paragraphs.',
            icon: 'label',
            isCorrect: false,
            misconceptionCode: 'CAPTION_LABEL_SWAP',
            hint: 'Think of how "crane" / "tube" are 1-word tags, while "The tubes are carefully lowered by crane." is a full sentence below!'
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
        badge: 'Diagram Literacy • PB p. 42 Ex. 3',
        title: 'Match the 3 Explanation Diagram Parts',
        cue: 'Tap a numbered slot (1, 2, 3), then tap its exact word!',
        guideIntro: 'Look closely at the picture from page forty-two. Match diagram, labels, and caption in order!',
        guideAudio: 'diagram_lab',
        words: ['diagram', 'labels', 'caption'],
        slots: [
          {
            num: 1,
            desc: 'Points to the whole explanatory drawing (crane lowering a tube into a trench)',
            answer: 'diagram',
            feedback: 'Part 1 = diagram — the visual drawing itself!'
          },
          {
            num: 2,
            desc: 'Points to the two tag boxes [ crane ] and [ tube ] with arrows',
            answer: 'labels',
            feedback: 'Part 2 = labels — short word tags pointing to parts!'
          },
          {
            num: 3,
            desc: 'Points to the sentence below: "The tubes are carefully lowered by crane."',
            answer: 'caption',
            feedback: 'Part 3 = caption — the explanatory sentence beneath the picture!'
          }
        ]
      },

      /* ================= STAGE 5: QUICK FLUENCY SPEED ROUND + ADAPTIVE BRANCH TRIGGER ================= */
      {
        id: 'scr_fluency_tf',
        type: 'fluency_tf',
        stage_id: 'stage_5_fluency',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.O3',
        badge: 'Fluency Round • True or False',
        title: 'Quick True or False Recall (Familiar Facts)',
        cue: 'Answer smoothly — tap "Peek Clue" any time if unsure!',
        guideIntro: 'Quick true or false speed round! Think back to what you just read, or tap the text clue if you need to check!',
        guideAudio: 'fluency_guide',
        items: [
          {
            id: 'tf_1',
            statement: 'Norway is home to the world’s longest road tunnel at 24.5 km.',
            answer: true,
            clue: 'PB p. 40 top caption: "The longest road tunnel in the world is in Norway. It is 24.5 km long."'
          },
          {
            id: 'tf_2',
            statement: 'Building a shallow tunnel is easier than building a deep tunnel.',
            answer: true,
            clue: 'PB p. 40: "If the tunnel is not deep the work is easier." (So PB p. 42 #2 "more difficult" is False!)'
          },
          {
            id: 'tf_3',
            statement: 'A short log or plank across a stream is a suspension bridge.',
            answer: false,
            clue: 'PB p. 41: "A log or a plank across a stream is a short BEAM bridge."'
          },
          {
            id: 'tf_4',
            statement: 'Engineers build suspension bridges to cross wide rivers and sea channels.',
            answer: true,
            clue: 'PB p. 41: "Suspension bridges are designed by engineers to cross wide rivers and sea channels."'
          }
        ]
      },

      /* ================= STAGE 6: AFTER READING — HOTS (PB p. 42 EX. 2) + PREDICTION LINK + VALUES ================= */
      {
        id: 'scr_hots_journey',
        type: 'hots_decision',
        stage_id: 'stage_6_after',
        pathType: 'challenge',
        isHots: true,
        objective_id: 'EW5.U3.READ.O4',
        badge: 'After Reading • Higher-Order Thinking',
        title: 'Compare Real Journeys & Choose the Right Design',
        cue: 'Check your prediction from the start, then defend both choices using evidence!',
        guideIntro: 'Think like a traveller and an engineer! Look back at your prediction, compare two real journeys, and choose the reason with strong text evidence!',
        guideAudio: 'hots_guide',
        tasks: [
          {
            id: 'hd_1',
            prompt: 'PB p. 42 Ex. 2 (#2): You must travel across a mountain range — a 4-hour winding mountain car drive vs a 1-hour car drive through a tunnel. Which is better and WHY?',
            options: [
              {
                text: '1-hour tunnel journey — because tunnels cut straight through mountains and make journeys much quicker.',
                icon: 'tunnel',
                isCorrect: true,
                feedback: 'Well-reasoned! You linked your judgment directly to evidence in paragraph 1!'
              },
              {
                text: '1-hour tunnel journey — because tunnels float in the sky above mountains.',
                icon: 'map',
                isCorrect: false,
                hint: 'Wait — right conclusion, wrong reason! Why do tunnels save 3 hours in the text?'
              },
              {
                text: '4-hour mountain drive — because journeys taking more hours are always faster.',
                icon: 'speed',
                isCorrect: false,
                hint: 'Compare 4 hours vs 1 hour carefully! Which saves travel time?'
              }
            ]
          },
          {
            id: 'hd_2',
            prompt: 'Design Challenge: A city lies beside a VERY WIDE deep sea channel. Why should engineers choose a suspension bridge over a beam bridge?',
            options: [
              {
                text: 'Because beam bridges only work across streams/narrow rivers, whereas tall towers + cables hold long suspension spans.',
                icon: 'cables',
                isCorrect: true,
                feedback: 'Superb evaluation! You matched geography constraints with engineering evidence!'
              },
              {
                text: 'Because beam bridges are too shiny in sunlight.',
                icon: 'beam',
                isCorrect: false,
                hint: 'Look at Part 3: what is the true structural limit of a beam bridge over a very wide river?'
              }
            ]
          }
        ]
      },

      {
        id: 'scr_value',
        type: 'value',
        stage_id: 'stage_6_value',
        pathType: 'core',
        objective_id: 'EW5.U3.READ.A1',
        badge: 'Values • Engineering Care & Heritage',
        title: 'Building Safely for Generations',
        cue: 'Reflect on why builders invest such care into tunnels & bridges!',
        image: 'assets/arch_33_iran.jpg',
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
        badge: 'Mastery Check 1 of 3 • Independent',
        title: 'Independent Check: Vocabulary Meaning',
        cue: 'No hints — answer carefully on your own!',
        guideIntro: 'Final Mastery Check! No hints this time. Read carefully and show everything you learned today!',
        guideAudio: 'mastery_intro',
        prompt: 'In the sentence "Engineers use an enormous machine to bore into the earth and rock", what do "enormous" and "bore" mean?',
        options: [
          { text: 'huge / drill a deep hole into solid rock', icon: 'tbm', isCorrect: true },
          { text: 'tiny / cover softly with grass', icon: 'map', isCorrect: false, misconceptionCode: 'MAST_VOCAB_MISS' },
          { text: 'wooden / hang from high bridge towers', icon: 'cables', isCorrect: false, misconceptionCode: 'MAST_VOCAB_MISS' }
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
        badge: 'Mastery Check 2 of 3 • Independent',
        title: 'Independent Check: Deep Undersea Tunnels',
        cue: 'Read carefully — choose the only 100% accurate fact!',
        guideIntro: 'Check two: choose the completely accurate statement from the passage.',
        guideAudio: 'mastery_intro',
        prompt: 'Which statement accurately matches "Building for travel"?',
        options: [
          { text: 'The Channel Tunnel goes under the sea for railways between England and France, cut by four TBMs at the same time.', icon: 'tunnel', isCorrect: true },
          { text: 'A single TBM clears 25–30 metres each hour under Norway’s capital city.', icon: 'speed', isCorrect: false, misconceptionCode: 'MAST_DETAIL_ERR' },
          { text: 'Engineers only ever use cut-and-cover trenches even under deep oceans.', icon: 'gear', isCorrect: false, misconceptionCode: 'MAST_DETAIL_ERR' }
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
        badge: 'Mastery Check 3 of 3 • Independent',
        title: 'Independent Check: Diagram Literacy & Bridges',
        cue: 'Final independent check before unlocking your completion step!',
        guideIntro: 'Check three: combine diagram literacy and bridge comparison accurately.',
        guideAudio: 'mastery_intro',
        prompt: 'Look at a science drawing with arrow word tags like "arch" and a full sentence underneath explaining how it carries heavy weight. What is the sentence underneath called?',
        options: [
          { text: 'a caption', icon: 'caption', isCorrect: true },
          { text: 'a pier', icon: 'beam', isCorrect: false, misconceptionCode: 'MAST_DIAGRAM_ERR' },
          { text: 'a boring rod', icon: 'tbm', isCorrect: false, misconceptionCode: 'MAST_DIAGRAM_ERR' }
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
        badge: 'Completion Gate • Verify Mission',
        title: 'Ready to Complete Your Reading Mission?',
        cue: 'Tap the button below to verify your reading mastery!',
        guideIntro: 'Tap Verify My Reading Mission to check whether you are ready for celebration or a quick review!',
        guideAudio: 'mastery_intro',
        passAudio: 'gate_pass',
        remedialAudio: 'gate_remedial'
      },

      {
        id: 'scr_mastery_remedial',
        type: 'mastery_remedial',
        dynamicOnly: true,
        stage_id: 'stage_7_mastery',
        pathType: 'remedial',
        objective_id: 'EW5.U3.READ.O3',
        badge: 'Blueprint Review • 3 Simple Keys',
        title: 'Quick Reading Blueprint Before Rematch',
        cue: 'Review these 3 clear keys alongside the animation, then take one rematch!',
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
            title: 'Key 2 — Depth & Width Decide the Design',
            detail: 'Shallow = cut & cover | Deep / undersea = TBM (25–30m each DAY; 4 TBMs for Channel Tunnel) | Wide sea = suspension bridge'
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
        badge: 'Final Rematch Check • Show What You Know',
        title: 'Final Engineering Check After Review',
        cue: 'Use your 3 reading keys — no hints!',
        guideIntro: 'Now apply our three reading keys carefully in one quick check!',
        guideAudio: 'recheck_guide',
        prompt: 'An engineer must build across a wide sea channel for heavy traffic. Which bridge holds up the longest span, and what supports its strong cables?',
        options: [
          {
            text: 'A suspension bridge — tall towers support its strong cables.',
            icon: 'cables',
            isCorrect: true,
            feedback: 'Well done! Reviewing the blueprint helped you nail both the bridge type and how it works!'
          },
          {
            text: 'A short log beam bridge resting only on shallow stream stones.',
            icon: 'log',
            isCorrect: false,
            feedback: ''
          },
          {
            text: 'A cut-and-cover wooden wall without any towers.',
            icon: 'beam',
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
        badge: 'Mission Complete • Celebration',
        title: 'Celebration: Building for Travel!',
        cue: 'Open Workbook pp. 22 & 23 next to practise independently!',
        guideIntro: 'Bravo, young engineer! You completed Building for travel! Open your Workbook to pages twenty-two and twenty-three to practise even more!',
        guideAudio: 'finale_celebrate',
        canDoSummary: [
          'Identified why engineers bore tunnels and build bridges for faster travel',
          'Used key travel words: enormous, bore, piers, arch, and cables',
          'Matched diagram parts cleanly: diagram, labels, and caption',
          'Compared beam, arch, and suspension spans for real geography'
        ]
      }
    ]
  };
})(window);
