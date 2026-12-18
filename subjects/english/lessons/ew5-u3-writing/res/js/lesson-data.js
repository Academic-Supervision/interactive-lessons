/**
 * Declarative Lesson Blueprint — EW5 Unit 3 Writing (PB p. 46: The Channel Tunnel Feature)
 * 6-Stage Arc: Audience/Schema -> Model Reading & Paragraph Architect -> Micro-Focus (Passive,
 * Clause Combiner & Punctuation Lab, Red-Pen Error Clinic) -> Writing Workshop v1.3 ->
 * Affective Craftsmanship -> Mixed-Format Hint-Free Mastery Check + Targeted Remedial + Finale.
 */
(function (global) {
  'use strict';

  global.LESSON_DATA = {
    meta: {
      id: 'EW5.U3.WRITING.P46',
      subject: 'English Language — Grade 5',
      unit: 'Unit 3: Tunnels and Bridges',
      branch: 'Writing',
      title: 'The Channel Tunnel Feature',
      lang: 'en',
      subtitle: "Pupil's Book p. 46 • Writing a Factual Explanation",
      status: 'draft'   // voice clips still being recorded (ARCHITECTURE §4.20); set to 'ready' when lesson_check has 0 errors
    },

    objectives: [
      {
        id: 'EW5.U3.WRIT.O1',
        code: 'O1',
        type: 'cognitive',
        title_en: 'Identify 2-paragraph factual explanation structure and model features',
        title: 'Identify 2-paragraph factual explanation structure and model features'
      },
      {
        id: 'EW5.U3.WRIT.O2',
        code: 'O2',
        type: 'skill',
        title_en: 'Combine clauses cleanly using capitals, full stops, linkers, and passive voice',
        title: 'Combine clauses cleanly using capitals, full stops, linkers, and passive voice'
      },
      {
        id: 'EW5.U3.WRIT.O3',
        code: 'O3',
        type: 'cognitive',
        title_en: 'Spot and repair punctuation (P), spelling (SP), and grammar (G) errors',
        title: 'Spot and repair punctuation (P), spelling (SP), and grammar (G) errors'
      },
      {
        id: 'EW5.U3.WRIT.O4',
        code: 'O4',
        type: 'skill',
        title_en: 'Plan, draft, revise, and publish a 2-paragraph Channel Tunnel feature',
        title: 'Plan, draft, revise, and publish a 2-paragraph Channel Tunnel feature'
      },
      {
        id: 'EW5.U3.WRIT.A1',
        code: 'A1',
        type: 'affective',
        title_en: 'Practise care, accuracy, and engineering craftsmanship in writing',
        title: 'Practise care, accuracy, and engineering craftsmanship in writing'
      }
    ],

    passThreshold: 4,

    guideForms: {
      audience_guide: 'insight',
      audience_purpose: 'question',
      para_guide: 'insight',
      passive_guide: 'question',
      punct_guide: 'encourage',
      red_pen_guide: 'insight',
      ww_revise_guide: 'speaking',
      value_craft: 'question',
      mast_1_guide: 'question',
      mast_2_guide: 'speaking',
      mast_3_guide: 'speaking',
      mast_4_guide: 'speaking',
      mast_gate_guide: 'encourage',
      gate_pass: 'praise',
      gate_remedial: 'encourage',
      recheck_guide: 'encourage',
      finale_celebrate: 'mastery'
    },

    screens: [
      /* ================= STAGE 1: 3D HOOK + AUDIENCE ACTIVATION ================= */
      {
        id: 'scr_hook_channel',
        type: 'hook_tunnel',
        stage_id: 'stage_1_context',
        pathType: 'core',
        objective_id: 'EW5.U3.WRIT.O1',
        badge: 'Stage 1 • Watch & Discover',
        title: 'Watch how the tunnel works',
        cue: 'Watch the video, then complete three checks.',
        guideIntro: 'Tap each of the three tunnels in the 3D cutaway to discover how trains cross under the sea between England and France.',
        noGuide: true
      },

      {
        id: 'scr_audience_check',
        type: 'mcq',
        stage_id: 'stage_1_context',
        pathType: 'core',
        objective_id: 'EW5.U3.WRIT.O1',
        badge: 'Stage 1 • Purpose & Audience',
        title: 'Choose your magazine audience',
        cue: 'Choose who reads your writing and why.',
        guideIntro: 'Choose who will read your Channel Tunnel feature so you pick the right style and accurate facts.',
        guideAudio: 'audience_purpose',
        prompt: 'What are you writing today, and who will read it?',
        options: [
          {
            text: 'A factual science feature explaining tunnel details for Grade 5 classmates.',
            icon: 'mag',
            isCorrect: true,
            feedback: 'Exact match! Clear headings, two paragraphs, and accurate diagram facts help classmates learn quickly.'
          },
          {
            text: 'A short birthday postcard telling a funny holiday joke to one best friend.',
            icon: 'chat',
            isCorrect: false,
            misconceptionCode: 'AUDIENCE_GENRE_ERR',
            hint: 'Check the engineering notes on your desk — is this a personal note or a science magazine explanation?'
          },
          {
            text: 'A fantasy adventure story about brave dragon riders under a hidden ocean castle.',
            icon: 'spark',
            isCorrect: false,
            misconceptionCode: 'AUDIENCE_FICTION_ERR',
            hint: 'An explanation uses real facts like 50.450 km and 35 minutes — not imaginary characters.'
          }
        ]
      },

      /* ================= STAGE 2: MODEL READING & PARAGRAPH ARCHITECT ================= */
      {
        id: 'scr_model_read',
        type: 'ajyal_reader',
        stage_id: 'stage_2_model',
        pathType: 'core',
        objective_id: 'EW5.U3.WRIT.O1',
        badge: 'Stage 2 • Model Feature',
        title: 'Read the Lærdal model',
        cue: 'Read silently, answer, then listen along.',
        noGuide: true,
        readerConfig: {
          pbRef: "Writing Model • The Lærdal Tunnel",
          showFocus: true,
          glossary: {
            total: { word: 'total', tier: 'blocker', gloss: 'all parts added together', image: 'assets/blocker_total.jpg' },
            instead: { word: 'instead', tier: 'blocker', gloss: 'in place of another choice', image: 'assets/blocker_instead.jpg' },
            caves: { word: 'caves', tier: 'blocker', gloss: 'huge rock rooms inside a mountain', image: 'assets/blocker_caves.jpg' },
            emergency: { word: 'emergency', tier: 'blocker', gloss: 'fast help when danger happens', image: 'assets/blocker_emergency.jpg' }
          },
          sections: [
            {
              id: 'sec_laerdal',
              tabLabel: 'Model Feature',
              heading: 'The Lærdal Tunnel',
              image: 'assets/norway_laerdal_tunnel.jpg',
              audioId: 'model_laerdal',
              audio: 'audio/model_laerdal.mp3',
              sentences: [
                { id: 's1', start: 0.0, end: 2.42, text: 'The Lærdal Tunnel is in Norway.' },
                { id: 's2', start: 2.87, end: 10.1, text: 'It is the longest road tunnel in the world, and its total length is 24.5 kilometres.' },
                { id: 's3', start: 10.74, end: 16.22, text: 'Cars drive straight through the mountain instead of climbing high, snowy roads.' },
                { id: 's4', paraBreakBefore: true, start: 16.85, end: 22.35, text: 'There are three huge caves inside the tunnel with bright blue and yellow lights.' },
                { id: 's5', start: 22.77, end: 26.02, text: 'These caves help drivers stay awake and safe.' },
                { id: 's6', start: 26.82, end: 33.65, text: 'Emergency phones and fire stations are placed along the tunnel so engineers can help drivers quickly.' }
              ],
              tasks: [
                {
                  id: 't_mod_1',
                  kind: 'mcq',
                  stageTag: 'Read 1 • Focus',
                  prompt: 'How are the two paragraphs organised?',
                  evidenceId: 's4',
                  options: [
                    {
                      text: 'Paragraph 1 covers place and length; Paragraph 2 covers caves and safety.',
                      isCorrect: true,
                      feedback: 'Sharp noticing! Group general location and length in Paragraph 1, then design and safety in Paragraph 2.'
                    },
                    {
                      text: 'Paragraph 1 lists fire stations; Paragraph 2 names Norway.',
                      isCorrect: false,
                      hint: 'Check sentence 1 in Paragraph 1 and sentences 4 to 6 in Paragraph 2.'
                    },
                    {
                      text: 'Both paragraphs repeat the same fact about snowy roads.',
                      isCorrect: false,
                      hint: 'Notice how each paragraph covers a new job: Overview first, Safety design second.'
                    }
                  ]
                },
                {
                  id: 't_mod_2',
                  kind: 'tap_evidence',
                  stageTag: 'Read 2 • Tap the Evidence',
                  prompt: 'Tap the sentence in Paragraph 2 that shows a passive safety verb and explains rapid help.',
                  evidenceId: 's6',
                  feedback: 'Spot on! "are placed" focuses on safety stations placed along the tunnel for drivers.',
                  hint: 'Look at the last sentence for "Emergency phones and fire stations".'
                }
              ]
            }
          ]
        }
      },

      {
        id: 'scr_para_architect',
        type: 'para_architect',
        stage_id: 'stage_2_model',
        pathType: 'core',
        objective_id: 'EW5.U3.WRIT.O1',
        badge: 'Stage 2 • Paragraph Builder',
        title: 'Build two Seikan Tunnel paragraphs',
        cue: 'Drag each sentence into the right paragraph.',
        cueStep2: 'Drag each job label onto its sentence.',
        guideIntro: 'Build two clear paragraphs about the Seikan Tunnel by placing each sentence in the right spot.',
        guideAudio: 'para_guide',
        items: [
          {
            id: 'b1',
            order: 1,
            slotHint: 'Where the tunnel is',
            role: 'Where it is',
            text: 'The Seikan Tunnel is an undersea rail tunnel in northern Japan.'
          },
          {
            id: 'b2',
            order: 2,
            slotHint: 'How long it is',
            role: 'Size and route',
            text: 'It is 53.85 kilometres long, and fast trains travel deep beneath the sea.'
          },
          {
            id: 'b3',
            order: 3,
            slotHint: 'Main design feature',
            role: 'Design and lights',
            text: 'Two strong tracks and bright safety lights keep every journey smooth.'
          },
          {
            id: 'b4',
            order: 4,
            slotHint: 'How it keeps people safe',
            role: 'How it keeps people safe',
            text: 'Heavy storms never stop passengers, because trains are protected safely underground.'
          }
        ],
        roleOptions: ['Where it is', 'Size and route', 'Design and lights', 'How it keeps people safe']
      },

      /* ================= STAGE 3: LANGUAGE MICRO-FOCUS & EDITING CLINIC ================= */
      {
        id: 'scr_passive_micro',
        type: 'mcq',
        stage_id: 'stage_3_language',
        pathType: 'core',
        objective_id: 'EW5.U3.WRIT.O2',
        badge: 'Stage 3 • Passive Focus',
        title: 'Choose the passive verb',
        cue: 'Choose the sentence that builds the passive cleanly.',
        guideIntro: 'Choose the sentence that uses Present Simple Passive with are and the past participle.',
        guideAudio: 'passive_guide',
        prompt: 'How should we explain shuttle transport inside your Channel Tunnel draft?',
        options: [
          {
            text: 'Cars and buses are carried through the tunnel by shuttle trains.',
            icon: 'train',
            isCorrect: true,
            feedback: 'Well done! Plural subject + "are" + past participle "carried" builds clean Present Simple Passive.'
          },
          {
            text: 'Cars and buses carried through the tunnel by shuttle trains.',
            icon: 'warn',
            isCorrect: false,
            misconceptionCode: 'ARABIC_PASSIVE_OMIT_BE',
            hint: 'Passive needs TWO parts: add "are" before the past participle "carried".'
          },
          {
            text: 'Cars and buses are carry through the tunnel with shuttle trains.',
            icon: 'warn',
            isCorrect: false,
            misconceptionCode: 'ARABIC_PASSIVE_BASE_V1',
            hint: 'After "are", change base verb "carry" to past participle "carried", and use "by" for the train.'
          }
        ]
      },

      {
        id: 'scr_punct_lab',
        type: 'clause_combiner',
        stage_id: 'stage_3_language',
        pathType: 'core',
        objective_id: 'EW5.U3.WRIT.O2',
        badge: 'Stage 3 • Sentence Repair Lab',
        title: 'Repair and join sentences',
        cue: 'Tap errors to repair and join each sentence.',
        guideIntro: 'Tap the underlined words and clause breaks to fix capitals, full stops, and linkers.',
        guideAudio: 'punct_guide',
        rounds: [
          {
            id: 'r1',
            mode: 'repair',
            instruction: 'Break this run-on sentence and fix all missing capitals and full stops:',
            tokens: [
              { id: 't1', bad: 'the', good: 'The', needsFix: true, hint: 'Start every sentence with a capital letter.' },
              { id: 't2', bad: 'channel', good: 'Channel', needsFix: true, hint: 'Capitalize landmark names like Channel Tunnel.' },
              { id: 't3', bad: 'tunnel', good: 'Tunnel', needsFix: true, hint: 'Tunnel is part of the name Channel Tunnel.' },
              { id: 't4', bad: 'joins', good: 'joins', needsFix: false },
              { id: 't5', bad: 'england', good: 'England', needsFix: true, hint: 'Always capitalize country names like England.' },
              { id: 't6', bad: 'and', good: 'and', needsFix: false },
              { id: 't7', bad: 'france', good: 'France.', needsFix: true, hint: 'Capitalize France and add a full stop before the new thought.' },
              { id: 't8', bad: 'and its', good: 'Its', needsFix: true, hint: 'Cut the extra "and" chain and start cleanly with "Its".' },
              { id: 't9', bad: 'length is 50.450 km', good: 'length is 50.450 km.', needsFix: true, hint: 'Finish the second sentence with a full stop (.).' }
            ]
          },
          {
            id: 'r2',
            mode: 'repair',
            instruction: 'Split the two joined clauses and fix capitals and end punctuation:',
            tokens: [
              { id: 'u1', bad: 'shuttle trains', good: 'Shuttle trains', needsFix: true, hint: 'Capitalize the first word of the sentence.' },
              { id: 'u2', bad: 'carry lorries under the sea', good: 'carry lorries under the sea.', needsFix: true, hint: 'End the first complete clause with a full stop (.).' },
              { id: 'u3', bad: 'the crossing takes 35 minutes', good: 'The crossing takes 35 minutes.', needsFix: true, hint: 'Start the new sentence with Capital T and finish with a full stop.' }
            ]
          },
          {
            id: 'r3',
            mode: 'combine',
            instruction: 'Choose the best linker to join these two diagram facts into one smooth sentence:',
            factA: 'A service tunnel runs between the two main tubes',
            factB: 'engineers can reach passengers quickly through cross-passages.',
            options: [
              {
                linker: 'so',
                isCorrect: true,
                preview: 'A service tunnel runs between the two main tubes, so engineers can reach passengers quickly through cross-passages.',
                feedback: 'Spot on! "so" shows the helpful result cleanly without repeating "and".'
              },
              {
                linker: 'but',
                isCorrect: false,
                preview: 'A service tunnel runs between the two main tubes, but engineers can reach passengers quickly through cross-passages.',
                hint: '"but" shows a contrast or problem — reaching passengers quickly is a positive result!'
              },
              {
                linker: 'although it',
                isCorrect: false,
                preview: 'A service tunnel runs between the two main tubes, although it engineers can reach passengers quickly.',
                hint: 'Adding "although it" repeats the subject and flips the meaning — choose the result linker.'
              }
            ]
          }
        ]
      },

      {
        id: 'scr_red_pen',
        type: 'red_pen_clinic',
        stage_id: 'stage_3_language',
        pathType: 'core',
        objective_id: 'EW5.U3.WRIT.O3',
        badge: 'Stage 3 • Red-Pen Detective',
        title: 'Hunt and fix three mistakes',
        cue: 'Find and fix each highlighted mistake.',
        guideIntro: 'Find each highlighted mistake for punctuation, spelling, or grammar, then choose the clean fix.',
        guideAudio: 'red_pen_guide',
        sentenceParts: [
          { type: 'text', text: 'There are three ' },
          { type: 'error', id: 'e1', bad: 'tunnel', hint: 'Watch the noun after the number "three".' },
          { type: 'text', text: ' between England and ' },
          { type: 'error', id: 'e2', bad: 'france.', hint: 'Check how country names start.' },
          { type: 'text', text: ' Fast trains carry thousands of ' },
          { type: 'error', id: 'e3', bad: 'pasengers', hint: 'Sound out the middle consonants carefully.' },
          { type: 'text', text: ' safely every day.' }
        ],
        bugs: [
          {
            id: 'e1',
            bad: 'tunnel',
            code: 'G',
            codeHint: 'Numbers greater than one need a plural noun (-s) — that is a Grammar (G) rule.',
            options: [
              { text: 'tunnels', isCorrect: true, feedback: 'Clean! Numbers above one take plural "tunnels".' },
              { text: 'tunnelling', isCorrect: false, hint: 'Check the plural noun form after "three".' },
              { text: 'tunnel', isCorrect: false, hint: 'Do not leave nouns singular after numbers like three or 35.' }
            ]
          },
          {
            id: 'e2',
            bad: 'france.',
            code: 'P',
            codeHint: 'Capital letters for countries are checked under Capital / Punctuation (P).',
            options: [
              { text: 'France.', isCorrect: true, feedback: 'Spot on! Always capitalize country names and keep the full stop.' },
              { text: 'france,', isCorrect: false, hint: 'Country names need a capital letter, and this sentence ends here.' },
              { text: 'Frence.', isCorrect: false, hint: 'Keep the correct spelling "France" with a capital F.' }
            ]
          },
          {
            id: 'e3',
            bad: 'pasengers',
            code: 'SP',
            codeHint: 'Missing a double consonant (-ss-) is a Spelling (SP) mistake.',
            options: [
              { text: 'passengers', isCorrect: true, feedback: 'Sharp eyes! "passengers" has a double s.' },
              { text: 'passngers', isCorrect: false, hint: 'Sound out every vowel: pass-en-gers needs an "e" after -ss-.' },
              { text: 'pasenger', isCorrect: false, hint: 'Keep the double -ss- and plural -s for "passengers".' }
            ]
          }
        ]
      },

      /* ================= STAGES 4-6: WRITING WORKSHOP V1.3 ================= */
      {
        id: 'scr_writing_workshop',
        type: 'writing_workshop',
        stage_id: 'stage_4_writing',
        pathType: 'core',
        objective_id: 'EW5.U3.WRIT.O4',
        badge: 'Stages 4–6 • Writing Studio',
        title: 'Write your two-paragraph feature',
        cue: 'Write and check your two paragraphs.',
        guideIntro: 'Write two clear paragraphs from your diagram facts for the school science magazine, then check punctuation, spelling, and grammar.',
        guideAudio: 'ww_revise_guide'
      },

      /* ================= AFFECTIVE VALUE REFLECTION ================= */
      {
        id: 'scr_value',
        type: 'value',
        stage_id: 'stage_5_values',
        pathType: 'core',
        objective_id: 'EW5.U3.WRIT.A1',
        badge: 'Values • Care & Excellence',
        title: 'Write with accuracy and care',
        cue: 'Choose why accuracy matters in engineering writing.',
        guideIntro: 'Choose thoughtfully: engineers never take shortcuts, and writers check every detail so their work is clear, accurate, and proud to share.',
        guideAudio: 'value_craft',
        quote: '“Care in every calculation keeps a tunnel safe; care in every sentence keeps an explanation clear.”',
        choices: [
          {
            id: 'val_check_facts',
            tag: 'Accuracy First',
            title: 'Checking numbers like 50.450 km and 35 minutes stops readers from learning wrong facts.',
            response: 'True engineering habit! Checking figures shows honesty and respect for your readers.'
          },
          {
            id: 'val_proofread',
            tag: 'Craft & Pride',
            title: 'Repairing spelling, capitals, and grammar shows care before publishing for classmates.',
            response: 'Excellent reflection! Proofreading turns a rough draft into work you are proud to share.'
          },
          {
            id: 'val_team_clarity',
            tag: 'Clear Structure',
            title: 'Organising ideas into two clear paragraphs helps everyone understand how the tunnel works.',
            response: 'Thoughtful choice! Clear structure helps every reader follow complex engineering safely.'
          }
        ]
      },

      /* ================= FINAL INDEPENDENT MASTERY CHECK (HINT-FREE, maxAttempts: 1) ================= */
      {
        id: 'scr_mast_1',
        type: 'mcq',
        stage_id: 'stage_6_mastery',
        pathType: 'mastery',
        isMastery: true,
        maxAttempts: 1,
        objective_id: 'EW5.U3.WRIT.O1',
        badge: 'Mastery Check • Structure',
        title: 'Check paragraph two focus',
        cue: 'Choose the detail that belongs in paragraph two.',
        guideIntro: 'Choose carefully without hints: which fact fits paragraph two rather than paragraph one?',
        guideAudio: 'mast_1_guide',
        prompt: 'Which Channel Tunnel detail belongs in Paragraph 2 (Design & Safety)?',
        options: [
          {
            text: 'Cross-passages link the service tunnel to the main tubes.',
            icon: 'tunnel',
            isCorrect: true
          },
          {
            text: 'The Channel Tunnel is 50.450 km long and joins England and France together.',
            icon: 'map',
            isCorrect: false,
            misconceptionCode: 'MAST_PARA_MIX'
          },
          {
            text: 'Fast Eurostar passenger trains reach central Paris from London in 2½ hours.',
            icon: 'train',
            isCorrect: false,
            misconceptionCode: 'MAST_PARA_MIX'
          }
        ]
      },

      {
        id: 'scr_mast_2',
        type: 'mast_order',
        stage_id: 'stage_6_mastery',
        pathType: 'mastery',
        isMastery: true,
        maxAttempts: 1,
        objective_id: 'EW5.U3.WRIT.O2',
        badge: 'Mastery Check • Build',
        title: 'Build a passive sentence',
        cue: 'Tap the word tiles in order.',
        guideIntro: 'Tap the word tiles in order to build one accurate passive sentence without hints.',
        guideAudio: 'mast_2_guide',
        prompt: 'Build one accurate Present Simple Passive sentence from these Channel Tunnel word tiles:',
        tokens: ['Cars and buses', 'are carried', 'through the tunnel', 'in 35 minutes.'],
        answer: 'Cars and buses are carried through the tunnel in 35 minutes.'
      },

      {
        id: 'scr_mast_3',
        type: 'mcq',
        stage_id: 'stage_6_mastery',
        pathType: 'mastery',
        isMastery: true,
        maxAttempts: 1,
        objective_id: 'EW5.U3.WRIT.O3',
        badge: 'Mastery Check • Proofread',
        title: 'Spot and fix mistakes',
        cue: 'Choose the sentence that fixes every mistake.',
        guideIntro: 'Choose the clean sentence that repairs every capital, plural, and passive mistake.',
        guideAudio: 'mast_3_guide',
        prompt: 'Read: "the tunnel go under the sea and 35 minute are needed for lorrie." Which repair fixes every mistake?',
        options: [
          {
            text: 'The tunnel goes under the sea, and 35 minutes are needed for lorries.',
            icon: 'check',
            isCorrect: true
          },
          {
            text: 'the undersea tunnel goes under water, and 35 minutes are needed for every lorrie.',
            icon: 'warn',
            isCorrect: false,
            misconceptionCode: 'MAST_EDIT_MISS'
          },
          {
            text: 'The tunnel go smoothly under water, and 35 minute is needed for the lorries.',
            icon: 'warn',
            isCorrect: false,
            misconceptionCode: 'MAST_EDIT_MISS'
          }
        ]
      },

      {
        id: 'scr_mast_4',
        type: 'mast_type',
        stage_id: 'stage_6_mastery',
        pathType: 'mastery',
        isMastery: true,
        maxAttempts: 1,
        objective_id: 'EW5.U3.WRIT.O4',
        badge: 'Mastery Check • Edit',
        title: 'Edit a tunnel fact sentence',
        cue: 'Type the corrected sentence with clean punctuation.',
        guideIntro: 'Type one clean corrected sentence about the Channel Tunnel with capitals and a full stop.',
        guideAudio: 'mast_4_guide',
        prompt: 'Rewrite this rough diagram note as one clean English sentence (fix capitals, plural noun, verb, and full stop):',
        roughNote: 'thirty-eight kilometre of the tunnel go under the sea',
        examplePlaceholder: 'Type your corrected sentence here...'
      },

      /* ================= ACTION GATE + CONDITIONAL REMEDIAL & RECHECK ================= */
      {
        id: 'scr_mastery_gate',
        type: 'mastery_gate',
        stage_id: 'stage_6_mastery',
        pathType: 'mastery',
        passThreshold: 4,
        objective_id: 'EW5.U3.WRIT.O4',
        badge: 'Mastery Check • Next Step',
        title: 'Ready for your next step?',
        cue: 'Tap below to check your next step.',
        guideIntro: 'Tap the button below to verify your four writing checks and unlock your next step.',
        guideAudio: 'mast_gate_guide',
        passAudio: 'gate_pass',
        remedialAudio: 'gate_remedial'
      },

      {
        id: 'scr_mastery_remedial',
        type: 'mastery_remedial',
        dynamicOnly: true,
        stage_id: 'stage_6_mastery',
        pathType: 'remedial',
        objective_id: 'EW5.U3.WRIT.O4',
        badge: 'Blueprint Review • Four Keys',
        title: 'Four writing keys',
        cue: 'Review the four keys, then tap below.',
        guideIntro: 'Review these four writing keys closely, then tap below for one quick rematch check.',
        guideAudio: 'gate_remedial',
        steps: [
          {
            num: 1,
            cls: 'm-p',
            title: 'Two-Paragraph Structure (O1)',
            detail: 'P1: Where, length & time. P2: Three tunnels & service safety.'
          },
          {
            num: 2,
            cls: 'm-g',
            title: 'Capitals, Full Stops & Passive (O2)',
            detail: 'Capitalize England, France, Paris. Break long chains; use are + V3.'
          },
          {
            num: 3,
            cls: 'm-sp',
            title: 'P, SP & G Proofreading (O3)',
            detail: 'Fix P (capitals, .), SP (passengers, engineers), G (three tunnels).'
          },
          {
            num: 4,
            cls: 'm-v3',
            title: 'Complete Fact Sentences (O4)',
            detail: 'Example: Thirty-eight kilometres of the tunnel go under the sea.'
          }
        ]
      },

      {
        id: 'scr_mastery_recheck',
        type: 'mastery_recheck',
        dynamicOnly: true,
        stage_id: 'stage_6_mastery',
        pathType: 'remedial',
        objective_id: 'EW5.U3.WRIT.O4',
        badge: 'Second Check • Rematch',
        title: 'One more check',
        cue: 'Choose the answer using the four keys.',
        guideIntro: 'Choose the best answer carefully using the four writing keys.',
        guideAudio: 'recheck_guide',
        prompt: 'Which two-sentence plan fits Paragraph 1 of a Channel Tunnel science magazine explanation?',
        options: [
          {
            text: 'It joins England and France. Its length is 50.450 kilometres.',
            icon: 'map',
            isCorrect: true
          },
          {
            text: 'Cross-passages sit every 375 metres. Engineers use the middle tunnel.',
            icon: 'tunnel',
            isCorrect: false
          },
          {
            text: 'three tunnel joins france. it crosses water in one minute.',
            icon: 'warn',
            isCorrect: false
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
        cue: 'Try the Unit 3 writing page in your Workbook.',
        guideIntro: 'Try the Unit 3 writing page in your Workbook next. Your Channel Tunnel magazine feature is published and ready to share.',
        guideAudio: 'finale_celebrate',
        canDoSummary: [
          'Organised an explanation clearly across two purposeful paragraphs',
          'Joined engineering facts cleanly with capitals, full stops, and passive verbs',
          'Edited spelling (SP), punctuation (P), and grammar (G) with detective eyes',
          'Planned, drafted, revised, and published a Channel Tunnel feature'
        ]
      }
    ],

    recheckBank: {
      'EW5.U3.WRIT.O1': {
        objective_id: 'EW5.U3.WRIT.O1',
        kind: 'choose',
        prompt: 'Which facts belong together inside Paragraph 1 of a Channel Tunnel explanation?',
        options: [
          { text: 'Location between England and France, total length, and journey time.', icon: 'map', isCorrect: true },
          { text: 'Safety fire alarms and service-tunnel cross-passages.', icon: 'tunnel', isCorrect: false },
          { text: 'Emergency phone numbers and Norway cave lighting.', icon: 'warn', isCorrect: false }
        ]
      },
      'EW5.U3.WRIT.O2': {
        objective_id: 'EW5.U3.WRIT.O2',
        kind: 'choose',
        prompt: 'Which sentence combines two Channel Tunnel facts with clean grammar and punctuation?',
        options: [
          { text: 'There are three tunnels, and cars are carried through on shuttle trains.', icon: 'train', isCorrect: true },
          { text: 'there are three tunnel and cars carried on shuttle train', icon: 'warn', isCorrect: false },
          { text: 'There is three tunnels, so cars is carry on shuttle trains.', icon: 'warn', isCorrect: false }
        ]
      },
      'EW5.U3.WRIT.O3': {
        objective_id: 'EW5.U3.WRIT.O3',
        kind: 'choose',
        prompt: 'What kind of error is missing the capital letter in "paris"?',
        options: [
          { text: 'P — Capital / Punctuation', icon: 'check', isCorrect: true },
          { text: 'SP — Spelling error', icon: 'warn', isCorrect: false },
          { text: 'G — Plural noun grammar', icon: 'warn', isCorrect: false }
        ]
      },
      'EW5.U3.WRIT.O4': {
        objective_id: 'EW5.U3.WRIT.O4',
        kind: 'choose',
        prompt: 'Which sentence correctly turns the note "38 km / under sea" into a finished factual sentence?',
        options: [
          { text: 'Thirty-eight kilometres of the tunnel go under the sea.', icon: 'tunnel', isCorrect: true },
          { text: 'thirty-eight kilometre of the tunnel goes under the sea', icon: 'warn', isCorrect: false },
          { text: 'It goes 38 km and under the sea and tunnel and water.', icon: 'warn', isCorrect: false }
        ]
      }
    }
  };
})(window);
