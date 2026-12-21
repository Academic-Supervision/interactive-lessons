/**
 * The Channel Tunnel Feature — EW5 Unit 3 Writing (Pupil's Book p. 46). Lesson data for the shared engine.
 * Moved onto the toolbox in stage 5 (PLAN.md, approved 2026-12-21); what the lesson teaches is unchanged.
 * Shape: contract/lesson.schema.json; own screen types in ownTypes, drawn by js/lesson-player.js.
 */
window.LESSON_DATA = {
  "meta": {
    "id": "EW5.U3.WRITING.P46",
    "subject": "English Language — Grade 5",
    "unit": "Unit 3: Tunnels and Bridges",
    "branch": "Writing",
    "title": "The Channel Tunnel Feature",
    "lang": "en",
    "subtitle": "Pupil's Book p. 46 • Writing a Factual Explanation",
    "status": "draft"
  },
  "objectives": [
    {
      "id": "EW5.U3.WRIT.O1",
      "code": "O1",
      "type": "cognitive",
      "title_en": "Identify 2-paragraph factual explanation structure and model features",
      "title": "Identify 2-paragraph factual explanation structure and model features"
    },
    {
      "id": "EW5.U3.WRIT.O2",
      "code": "O2",
      "type": "skill",
      "title_en": "Combine clauses cleanly using capitals, full stops, linkers, and passive voice",
      "title": "Combine clauses cleanly using capitals, full stops, linkers, and passive voice"
    },
    {
      "id": "EW5.U3.WRIT.O3",
      "code": "O3",
      "type": "cognitive",
      "title_en": "Spot and repair punctuation (P), spelling (SP), and grammar (G) errors",
      "title": "Spot and repair punctuation (P), spelling (SP), and grammar (G) errors"
    },
    {
      "id": "EW5.U3.WRIT.O4",
      "code": "O4",
      "type": "skill",
      "title_en": "Plan, draft, revise, and publish a 2-paragraph Channel Tunnel feature",
      "title": "Plan, draft, revise, and publish a 2-paragraph Channel Tunnel feature"
    },
    {
      "id": "EW5.U3.WRIT.A1",
      "code": "A1",
      "type": "affective",
      "title_en": "Practise care, accuracy, and engineering craftsmanship in writing",
      "title": "Practise care, accuracy, and engineering craftsmanship in writing"
    }
  ],
  "passThreshold": 4,
  "guideForms": {
    "audience_guide": "insight",
    "audience_purpose": "question",
    "para_guide": "insight",
    "passive_guide": "question",
    "punct_guide": "encourage",
    "red_pen_guide": "insight",
    "ww_revise_guide": "speaking",
    "value_craft": "question",
    "mast_1_guide": "question",
    "mast_2_guide": "speaking",
    "mast_3_guide": "speaking",
    "mast_4_guide": "speaking",
    "mast_gate_guide": "encourage",
    "gate_pass": "praise",
    "gate_remedial": "encourage",
    "recheck_guide": "encourage",
    "finale_celebrate": "mastery"
  },
  "screens": [
    {
      "id": "scr_hook_channel",
      "stage_id": "stage_1_context",
      "pathType": "core",
      "objective_id": "EW5.U3.WRIT.O1",
      "badge": "Stage 1 • Watch & Discover",
      "title": "Watch how the tunnel works",
      "type": "interactive_video",
      "cue": "Watch the film and answer the three checks.",
      "guideIntro": "Watch the film about the Channel Tunnel and answer the three checks.",
      "noGuide": true,
      "scenes": [
        {
          "id": "vs_1",
          "videoSrc": "video/channel_tunnel_hook.mp4",
          "start": 0,
          "end": 19.39,
          "captions": "video/channel_tunnel_hook.vtt",
          "checkpoint": {
            "id": "vc1",
            "question": "Which two countries does the Channel Tunnel join under the sea?",
            "options": [
              {
                "text": "England and France",
                "isCorrect": true,
                "feedback": "Spot on! It joins England and France under the English Channel."
              },
              {
                "text": "England and Belgium",
                "isCorrect": false,
                "misconception": "ERR_FACT_COUNTRIES",
                "hint": "Watch the map at the start again: where does the tunnel come out on the other side?"
              },
              {
                "text": "France and Spain",
                "isCorrect": false,
                "misconception": "ERR_FACT_COUNTRIES",
                "hint": "The tunnel goes under the sea. Watch the map at the start again: where does it begin?"
              }
            ]
          }
        },
        {
          "id": "vs_2",
          "videoSrc": "video/channel_tunnel_hook.mp4",
          "start": 19.39,
          "end": 41.82,
          "captions": "video/channel_tunnel_hook.vtt"
        },
        {
          "id": "vs_3",
          "videoSrc": "video/channel_tunnel_hook.mp4",
          "start": 41.82,
          "end": 60.07,
          "captions": "video/channel_tunnel_hook.vtt",
          "checkpoint": {
            "id": "vc2",
            "question": "How many tunnels run side by side beneath the seabed?",
            "options": [
              {
                "text": "Three: two train tunnels and a service tunnel",
                "isCorrect": true,
                "feedback": "Yes! Two train tunnels, with a smaller service tunnel in the middle."
              },
              {
                "text": "Two: one train tunnel for each direction",
                "isCorrect": false,
                "misconception": "ERR_FACT_TUNNEL_COUNT",
                "hint": "Count the round tunnels in the seabed picture. Look in the middle too."
              },
              {
                "text": "One: a wide road tunnel for cars",
                "isCorrect": false,
                "misconception": "ERR_FACT_TUNNEL_COUNT",
                "hint": "Cars ride on trains here. Count the round tunnels in the seabed picture."
              }
            ]
          }
        },
        {
          "id": "vs_4",
          "videoSrc": "video/channel_tunnel_hook.mp4",
          "start": 60.07,
          "end": 81.77,
          "captions": "video/channel_tunnel_hook.vtt"
        },
        {
          "id": "vs_5",
          "videoSrc": "video/channel_tunnel_hook.mp4",
          "start": 81.77,
          "end": 102.53,
          "captions": "video/channel_tunnel_hook.vtt",
          "checkpoint": {
            "id": "vc3",
            "question": "Why did engineers build cross-passages every 375 metres from the middle tunnel?",
            "options": [
              {
                "text": "So engineers can reach the train tunnels quickly",
                "isCorrect": true,
                "feedback": "Brilliant! Engineers use the middle tunnel and the cross-passages for fresh air, checks and quick help."
              },
              {
                "text": "So passengers can walk from England to France",
                "isCorrect": false,
                "misconception": "ERR_FACT_SERVICE_TUNNEL",
                "hint": "Passengers stay on the trains. Who uses the middle tunnel in the film?"
              },
              {
                "text": "So lorries can drive through on their own",
                "isCorrect": false,
                "misconception": "ERR_FACT_SERVICE_TUNNEL",
                "hint": "Lorries ride on trains here. Who drives the small van in the middle tunnel?"
              }
            ]
          }
        },
        {
          "id": "vs_6",
          "videoSrc": "video/channel_tunnel_hook.mp4",
          "start": 102.53,
          "end": 117.6,
          "captions": "video/channel_tunnel_hook.vtt"
        }
      ]
    },
    {
      "id": "scr_audience_check",
      "type": "mcq",
      "stage_id": "stage_1_context",
      "pathType": "core",
      "objective_id": "EW5.U3.WRIT.O1",
      "badge": "Stage 1 • Purpose & Audience",
      "title": "Choose your magazine audience",
      "cue": "Choose who reads your writing and why.",
      "guideIntro": "Choose who will read your Channel Tunnel feature so you pick the right style and accurate facts.",
      "guideAudio": "audience_purpose",
      "prompt": "Your class is making a school science magazine. What will you write, and who will read it?",
      "options": [
        {
          "text": "A factual feature that explains the tunnel to Grade 5 classmates.",
          "icon": "mag",
          "isCorrect": true,
          "feedback": "Exactly! Real facts in two clear paragraphs help your classmates learn."
        },
        {
          "text": "A personal story about my own trip through the tunnel for my family.",
          "icon": "chat",
          "isCorrect": false,
          "misconception": "ERR_GENRE_PERSONAL_NOTE",
          "hint": "Who reads the school science magazine, and what do they want to learn?"
        },
        {
          "text": "A list of tunnel facts with no paragraphs, for my own notebook.",
          "icon": "spark",
          "isCorrect": false,
          "misconception": "ERR_GENRE_FACT_LIST",
          "hint": "Look at the task again: how many paragraphs will you write, and who will read them?"
        }
      ]
    },
    {
      "id": "scr_model_read",
      "type": "ajyal_reader",
      "stage_id": "stage_2_model",
      "pathType": "core",
      "objective_id": "EW5.U3.WRIT.O1",
      "badge": "Stage 2 • Model Feature",
      "title": "Read the Lærdal model",
      "cue": "Read silently, answer, then listen along.",
      "noGuide": true,
      "readerConfig": {
        "pbRef": "Writing Model • The Lærdal Tunnel",
        "showFocus": true,
        "glossary": {
          "total": {
            "word": "total",
            "tier": "blocker",
            "gloss": "all parts added together",
            "image": "assets/blocker_total.jpg"
          },
          "instead": {
            "word": "instead",
            "tier": "blocker",
            "gloss": "in place of another choice",
            "image": "assets/blocker_instead.jpg"
          },
          "caves": {
            "word": "caves",
            "tier": "blocker",
            "gloss": "huge rock rooms inside a mountain",
            "image": "assets/blocker_caves.jpg"
          },
          "emergency": {
            "word": "emergency",
            "tier": "blocker",
            "gloss": "fast help when danger happens",
            "image": "assets/blocker_emergency.jpg"
          }
        },
        "sections": [
          {
            "id": "sec_laerdal",
            "tabLabel": "Model Feature",
            "heading": "The Lærdal Tunnel",
            "image": "assets/norway_laerdal_tunnel.jpg",
            "audioId": "model_laerdal",
            "audio": "audio/model_laerdal.mp3",
            "sentences": [
              {
                "id": "s1",
                "start": 0,
                "end": 2.42,
                "text": "The Lærdal Tunnel is in Norway."
              },
              {
                "id": "s2",
                "start": 2.87,
                "end": 10.1,
                "text": "It is the longest road tunnel in the world, and its total length is 24.5 kilometres."
              },
              {
                "id": "s3",
                "start": 10.74,
                "end": 16.22,
                "text": "Cars drive straight through the mountain instead of climbing high, snowy roads."
              },
              {
                "id": "s4",
                "paraBreakBefore": true,
                "start": 16.85,
                "end": 22.35,
                "text": "There are three huge caves inside the tunnel with bright blue and yellow lights."
              },
              {
                "id": "s5",
                "start": 22.77,
                "end": 26.02,
                "text": "These caves help drivers stay awake and safe."
              },
              {
                "id": "s6",
                "start": 26.82,
                "end": 33.65,
                "text": "Emergency phones and fire stations are placed along the tunnel so engineers can help drivers quickly."
              }
            ],
            "tasks": [
              {
                "id": "t_mod_1",
                "kind": "mcq",
                "stageTag": "Read 1 • Focus",
                "prompt": "How are the two paragraphs organised?",
                "evidenceId": "s4",
                "options": [
                  {
                    "text": "Paragraph 1: place and length. Paragraph 2: caves and safety.",
                    "isCorrect": true,
                    "feedback": "Sharp noticing! Paragraph 1 is about the tunnel; Paragraph 2 shows how it works and keeps drivers safe."
                  },
                  {
                    "text": "Paragraph 1: caves and safety. Paragraph 2: place and length.",
                    "isCorrect": false,
                    "misconception": "ERR_PARA_JOB_SWAP",
                    "hint": "Read sentence 1 again. What does it tell you about the tunnel?"
                  },
                  {
                    "text": "Paragraph 1: place and caves. Paragraph 2: length and safety.",
                    "isCorrect": false,
                    "misconception": "ERR_PARA_MIXED_FACTS",
                    "hint": "Find the sentence about the caves. Which paragraph is it in?"
                  }
                ]
              },
              {
                "id": "t_mod_2",
                "kind": "tap_evidence",
                "stageTag": "Read 2 • Tap the Evidence",
                "prompt": "Tap the sentence in Paragraph 2 with a passive verb.",
                "evidenceId": "s6",
                "feedback": "Spot on! \"are placed\" is a passive verb: we care about the phones, not who put them there.",
                "hint": "Which sentence in Paragraph 2 has are + a past participle?"
              }
            ]
          }
        ]
      }
    },
    {
      "id": "scr_para_architect",
      "type": "para_architect",
      "stage_id": "stage_2_model",
      "pathType": "core",
      "objective_id": "EW5.U3.WRIT.O1",
      "badge": "Stage 2 • Paragraph Builder",
      "title": "Build two Seikan Tunnel paragraphs",
      "cue": "Drag each sentence into the right paragraph.",
      "cueStep2": "Drag each job label onto its sentence.",
      "guideIntro": "Drag each sentence into the right paragraph to build two clear paragraphs about the Seikan Tunnel.",
      "guideAudio": "para_guide",
      "items": [
        {
          "id": "b1",
          "order": 1,
          "para": 1,
          "slot": 0,
          "role": "Where it is",
          "text": "The Seikan Tunnel is an undersea rail tunnel in Japan.",
          "roleHint": "Read the sentence again: does it tell you a place?",
          "orderHint": "Which sentence names the tunnel? A paragraph starts by saying what it is about."
        },
        {
          "id": "b2",
          "order": 2,
          "para": 1,
          "slot": 1,
          "role": "How long it is",
          "text": "It is 53.85 kilometres long, and 23.3 kilometres of it are under the sea.",
          "roleHint": "Look for the numbers in this sentence. What do they measure?",
          "orderHint": "Who is \"It\"? This sentence must come after the one that names the tunnel."
        },
        {
          "id": "b3",
          "order": 3,
          "para": 2,
          "role": "How deep the trains go",
          "text": "Trains travel through the tunnel 240 metres below the sea.",
          "roleHint": "Look for the number in this sentence. Is it a length, or how far down?",
          "orderHint": "Is this about the tunnel itself, or about how it works inside?"
        },
        {
          "id": "b4",
          "order": 4,
          "para": 2,
          "role": "How it keeps people safe",
          "text": "Two emergency stations are built inside it, so passengers can escape safely.",
          "roleHint": "What happens in an emergency? Read the end of the sentence.",
          "orderHint": "Is this about the tunnel itself, or about how it works inside?"
        }
      ],
      "roleOptions": [
        "Where it is",
        "How long it is",
        "How deep the trains go",
        "How it keeps people safe"
      ],
      "paraHeads": [
        "Paragraph 1: About the tunnel",
        "Paragraph 2: How the tunnel works"
      ],
      "roleMisconception": "ERR_PARA_JOB_SWAP",
      "sourceNote": "Seikan Tunnel facts: length 53.85 km, 23.3 km under the seabed, track 240 m below sea level, two former stations kept as emergency exits (Japan Atlas, web-japan.org; Wikipedia, Seikan Tunnel).",
      "image": "assets/seikan_cutaway.png",
      "imageAlt": "A drawing of the Seikan Tunnel under the Tsugaru Strait in Japan: 53.85 km long, 23.3 km under the sea, the trains 240 m below the sea, with two emergency stations."
    },
    {
      "id": "scr_passive_micro",
      "type": "mcq",
      "stage_id": "stage_3_language",
      "pathType": "core",
      "objective_id": "EW5.U3.WRIT.O2",
      "badge": "Stage 3 • Passive Focus",
      "title": "Choose the passive verb",
      "cue": "Choose the sentence that builds the passive cleanly.",
      "guideIntro": "Choose the sentence with a correct passive verb.",
      "guideAudio": "passive_guide",
      "prompt": "Which sentence tells how cars and buses go through the tunnel?",
      "options": [
        {
          "text": "Cars and buses are carried through the tunnel by shuttle trains.",
          "icon": "train",
          "isCorrect": true,
          "feedback": "Well done! Plural subject + \"are\" + past participle \"carried\" builds clean Present Simple Passive."
        },
        {
          "text": "Cars and buses carried through the tunnel by shuttle trains.",
          "icon": "warn",
          "isCorrect": false,
          "hint": "Cars and buses do not carry themselves. What helper verb comes before carried?",
          "misconception": "ERR_MISSING_BE_VERB"
        },
        {
          "text": "Cars and buses are carry through the tunnel by shuttle trains.",
          "icon": "warn",
          "isCorrect": false,
          "hint": "Look at the verb after are. Is it the base form or the past participle?",
          "misconception": "ERR_PASSIVE_BASE_VERB"
        }
      ]
    },
    {
      "id": "scr_passive_build",
      "type": "check",
      "stage_id": "stage_3_language",
      "pathType": "core",
      "objective_id": "EW5.U3.WRIT.O2",
      "badge": "Stage 3 • Build It",
      "title": "Build a passive sentence",
      "cue": "Tap the tiles in order to build the sentence.",
      "guideIntro": "Tap the tiles in order to build one passive sentence about the tunnel.",
      "guideAudio": "build_guide",
      "maxAttempts": 3,
      "item": {
        "kind": "build",
        "prompt": "Build one sentence: what happens to lorries in the tunnel?",
        "full": "Lorries are carried under the sea.",
        "tiles": [
          "carried",
          "under the sea.",
          "Lorries",
          "carry",
          "are"
        ],
        "target": [
          "Lorries",
          "are",
          "carried",
          "under the sea."
        ],
        "traps": {
          "carry": "ERR_PASSIVE_BASE_VERB"
        },
        "hints": {
          "ERR_PASSIVE_BASE_VERB": "Look at the verb after are. Is it the base form or the past participle?",
          "ERR_INCOMPLETE": "Read your sentence aloud. Is a word missing?",
          "ERR_WORD_ORDER": "Who or what is carried? Start with it, then the two verb parts."
        },
        "feedback": "Well built! Lorries are carried: the lorries do not move by themselves."
      }
    },
    {
      "id": "scr_punct_lab",
      "type": "clause_combiner",
      "stage_id": "stage_3_language",
      "pathType": "core",
      "objective_id": "EW5.U3.WRIT.O2",
      "badge": "Stage 3 • Sentence Repair Lab",
      "title": "Repair and join sentences",
      "cue": "Tap each word that needs a capital or full stop.",
      "guideIntro": "Tap the words that need a capital letter or a full stop. Leave the right words as they are.",
      "guideAudio": "punct_guide",
      "rounds": [
        {
          "id": "r1",
          "mode": "repair",
          "instruction": "Make two sentences. Tap only the words that need a change:",
          "tokens": [
            {
              "id": "t1",
              "bad": "the",
              "good": "The",
              "needsFix": true,
              "hint": "How does every sentence start?"
            },
            {
              "id": "t2",
              "bad": "channel",
              "good": "Channel",
              "needsFix": true,
              "hint": "Channel Tunnel is a name. How do names start?"
            },
            {
              "id": "t3",
              "bad": "tunnel",
              "good": "Tunnel",
              "needsFix": true,
              "hint": "Channel Tunnel is a name. How do names start?"
            },
            {
              "id": "t4",
              "bad": "joins",
              "good": "joins",
              "alt": "Joins",
              "needsFix": false,
              "hint": "This word is in the middle of a sentence. Does it need a capital?"
            },
            {
              "id": "t5",
              "bad": "england",
              "good": "England",
              "needsFix": true,
              "hint": "Which words are names of countries? How do names start?"
            },
            {
              "id": "t6",
              "bad": "and",
              "good": "and",
              "alt": "and.",
              "needsFix": false,
              "hint": "Read on: is the first idea finished after and?"
            },
            {
              "id": "t7",
              "bad": "france",
              "good": "France.",
              "needsFix": true,
              "hint": "Where does the first idea end? And how does a country name start?"
            },
            {
              "id": "t8",
              "bad": "and its",
              "good": "Its",
              "needsFix": true,
              "hint": "Does a new sentence need and at its start?"
            },
            {
              "id": "t9",
              "bad": "length is 50.450 km",
              "good": "length is 50.450 km.",
              "needsFix": true,
              "hint": "How does every sentence end?"
            }
          ]
        },
        {
          "id": "r2",
          "mode": "repair",
          "instruction": "Make two sentences. Tap only the words that need a change:",
          "tokens": [
            {
              "id": "u1",
              "bad": "shuttle",
              "good": "Shuttle",
              "needsFix": true,
              "hint": "How does every sentence start?"
            },
            {
              "id": "u2",
              "bad": "trains",
              "good": "trains",
              "alt": "Trains",
              "needsFix": false,
              "hint": "Is trains the first word of its sentence?"
            },
            {
              "id": "u3",
              "bad": "carry",
              "good": "carry",
              "alt": "carry.",
              "needsFix": false,
              "hint": "Is the idea finished after carry? Carry what?"
            },
            {
              "id": "u4",
              "bad": "lorries under the sea",
              "good": "lorries under the sea.",
              "needsFix": true,
              "hint": "Where does the first idea end?"
            },
            {
              "id": "u5",
              "bad": "the",
              "good": "The",
              "needsFix": true,
              "hint": "How does a new sentence start?"
            },
            {
              "id": "u6",
              "bad": "crossing",
              "good": "crossing",
              "alt": "Crossing",
              "needsFix": false,
              "hint": "Is crossing the first word of its sentence?"
            },
            {
              "id": "u7",
              "bad": "takes 35 minutes",
              "good": "takes 35 minutes.",
              "needsFix": true,
              "hint": "How does every sentence end?"
            }
          ]
        },
        {
          "id": "r3",
          "mode": "combine",
          "instruction": "Choose the best linker to join these two diagram facts into one smooth sentence:",
          "factA": "A service tunnel runs between the two train tunnels",
          "factB": "engineers can reach passengers quickly through cross-passages.",
          "options": [
            {
              "linker": "so",
              "isCorrect": true,
              "preview": "A service tunnel runs between the two train tunnels, so engineers can reach passengers quickly through cross-passages.",
              "feedback": "Spot on! \"so\" shows the result: the service tunnel helps engineers reach people quickly."
            },
            {
              "linker": "but",
              "isCorrect": false,
              "misconception": "ERR_LINKER_CONTRAST",
              "preview": "A service tunnel runs between the two train tunnels, but engineers can reach passengers quickly through cross-passages.",
              "hint": "\"but\" joins two ideas that disagree. Do these two ideas disagree?"
            },
            {
              "linker": "because",
              "isCorrect": false,
              "misconception": "ERR_LINKER_CAUSE_RESULT",
              "preview": "A service tunnel runs between the two train tunnels, because engineers can reach passengers quickly through cross-passages.",
              "hint": "Read it aloud: does the second idea explain why there is a service tunnel?"
            }
          ],
          "cue": "Choose the linker that joins the two facts."
        }
      ]
    },
    {
      "id": "scr_red_pen",
      "type": "red_pen_clinic",
      "stage_id": "stage_3_language",
      "pathType": "core",
      "objective_id": "EW5.U3.WRIT.O3",
      "badge": "Stage 3 • Red-Pen Detective",
      "title": "Hunt and fix three mistakes",
      "cue": "Find and fix each highlighted mistake.",
      "guideIntro": "Find each highlighted mistake for punctuation, spelling, or grammar, then choose the clean fix.",
      "guideAudio": "red_pen_guide",
      "sentenceParts": [
        {
          "type": "text",
          "text": "There are three "
        },
        {
          "type": "error",
          "id": "e1",
          "bad": "tunnel",
          "hint": "Watch the noun after the number \"three\"."
        },
        {
          "type": "text",
          "text": " between England and "
        },
        {
          "type": "error",
          "id": "e2",
          "bad": "france.",
          "hint": "Check how country names start."
        },
        {
          "type": "text",
          "text": " Fast trains carry thousands of "
        },
        {
          "type": "error",
          "id": "e3",
          "bad": "pasengers",
          "hint": "Sound out the middle consonants carefully."
        },
        {
          "type": "text",
          "text": " safely every day."
        }
      ],
      "bugs": [
        {
          "id": "e1",
          "bad": "tunnel",
          "code": "G",
          "options": [
            {
              "text": "tunnels",
              "isCorrect": true,
              "feedback": "Clean! Numbers above one take plural \"tunnels\"."
            },
            {
              "text": "tunnelling",
              "isCorrect": false,
              "hint": "Check the plural noun form after \"three\".",
              "misconception": "ERR_WRONG_WORD_FORM"
            },
            {
              "text": "tunnel",
              "isCorrect": false,
              "hint": "There are three of them. How does the noun change after three?",
              "misconception": "ERR_PLURAL_AFTER_NUMBER"
            }
          ],
          "codeHints": {
            "P": "The capitals and full stops are fine here. Look at the word after three.",
            "SP": "Every letter of the word is right. Is it the right form after three?"
          }
        },
        {
          "id": "e2",
          "bad": "france.",
          "code": "P",
          "options": [
            {
              "text": "France.",
              "isCorrect": true,
              "feedback": "Spot on! Always capitalize country names and keep the full stop."
            },
            {
              "text": "france,",
              "isCorrect": false,
              "hint": "Country names need a capital letter, and this sentence ends here.",
              "misconception": "ERR_CAPITAL_PROPER_NOUN"
            },
            {
              "text": "Frence.",
              "isCorrect": false,
              "hint": "Say the country slowly. Which vowel comes after Fr-?",
              "misconception": "ERR_SPELLING_PROPER_NOUN"
            }
          ],
          "codeHints": {
            "SP": "Every letter is spelt right. Look at the first letter of the country name.",
            "G": "The word form is right. Look at the first letter of the country name."
          }
        },
        {
          "id": "e3",
          "bad": "pasengers",
          "code": "SP",
          "options": [
            {
              "text": "passengers",
              "isCorrect": true,
              "feedback": "Sharp eyes! \"passengers\" has a double s."
            },
            {
              "text": "passngers",
              "isCorrect": false,
              "hint": "Say it slowly in three parts. Is a vowel missing?",
              "misconception": "ERR_SPELLING_MISSING_VOWEL"
            },
            {
              "text": "pasenger",
              "isCorrect": false,
              "hint": "Is it one person, or thousands of them? And count the s letters.",
              "misconception": "ERR_SPELLING_DOUBLE_LETTER"
            }
          ],
          "codeHints": {
            "P": "The capitals and full stops are fine here. Say the word slowly: are all its letters there?",
            "G": "The word is already plural. Say it slowly: are all its letters there?"
          }
        }
      ]
    },
    {
      "id": "scr_writing_workshop",
      "type": "writing_workshop",
      "stage_id": "stage_4_writing",
      "pathType": "core",
      "objective_id": "EW5.U3.WRIT.O4",
      "badge": "Stages 4–6 • Writing Studio",
      "title": "Write your two-paragraph feature",
      "cue": "Write and check your two paragraphs.",
      "guideIntro": "Write two clear paragraphs from your diagram facts for the school science magazine, then check punctuation, spelling, and grammar.",
      "guideAudio": "ww_revise_guide",
      "cueSteps": [
        "Sort the six facts into the two paragraphs.",
        "Write two sentences in each paragraph.",
        "Tap each highlight and fix it.",
        "Compare your feature with the model."
      ]
    },
    {
      "id": "scr_value",
      "type": "value",
      "stage_id": "stage_5_values",
      "pathType": "core",
      "objective_id": "EW5.U3.WRIT.A1",
      "badge": "Values • Care & Excellence",
      "title": "Write with accuracy and care",
      "cue": "Choose why accuracy matters in engineering writing.",
      "guideIntro": "Choose thoughtfully: engineers never take shortcuts, and writers check every detail so their work is clear, accurate, and proud to share.",
      "guideAudio": "value_craft",
      "quote": "“Careful engineers keep a tunnel safe. Careful writers keep facts clear.”",
      "choices": [
        {
          "id": "val_check_facts",
          "tag": "Accuracy First",
          "title": "I check every number, like 50.450 km and 35 minutes.",
          "response": "Yes! Right numbers help your readers learn true facts."
        },
        {
          "id": "val_proofread",
          "tag": "Craft & Pride",
          "title": "I fix spelling, capitals and grammar before I share.",
          "response": "Yes! Checking your work makes you proud to share it."
        },
        {
          "id": "val_team_clarity",
          "tag": "Clear Structure",
          "title": "I put my ideas in two clear paragraphs.",
          "response": "Yes! Clear paragraphs help every reader follow your ideas."
        }
      ]
    },
    {
      "id": "scr_mast_1",
      "type": "mcq",
      "stage_id": "stage_6_mastery",
      "pathType": "mastery",
      "isMastery": true,
      "maxAttempts": 1,
      "objective_id": "EW5.U3.WRIT.O1",
      "badge": "Mastery Check • Structure",
      "title": "Check paragraph two focus",
      "cue": "Choose the detail that belongs in paragraph two.",
      "guideIntro": "Choose carefully without hints: which fact fits paragraph two rather than paragraph one?",
      "guideAudio": "mast_1_guide",
      "prompt": "Which Channel Tunnel detail belongs in Paragraph 2 (how the tunnel works)?",
      "options": [
        {
          "text": "Cross-passages link the service tunnel to the train tunnels.",
          "icon": "tunnel",
          "isCorrect": true
        },
        {
          "text": "The Channel Tunnel is 50.450 km long and joins England and France together.",
          "icon": "map",
          "isCorrect": false,
          "misconception": "ERR_PARA_OVERVIEW_FACT"
        },
        {
          "text": "Fast Eurostar passenger trains reach central Paris from London in 2½ hours.",
          "icon": "train",
          "isCorrect": false,
          "misconception": "ERR_PARA_OVERVIEW_FACT"
        }
      ]
    },
    {
      "id": "scr_mast_2",
      "type": "check",
      "stage_id": "stage_6_mastery",
      "pathType": "mastery",
      "isMastery": true,
      "maxAttempts": 1,
      "objective_id": "EW5.U3.WRIT.O2",
      "badge": "Mastery Check • Build",
      "title": "Build a passive sentence",
      "cue": "Tap the tiles in order to build the sentence.",
      "guideIntro": "Tap the tiles in order to build one passive sentence. There are no hints in this check.",
      "guideAudio": "mast_2_guide",
      "item": {
        "kind": "build",
        "full": "Cars and buses are carried through the tunnel.",
        "tiles": [
          "the tunnel.",
          "carried",
          "Cars and buses",
          "through",
          "are",
          "carry"
        ],
        "target": [
          "Cars and buses",
          "are",
          "carried",
          "through",
          "the tunnel."
        ],
        "traps": {
          "carry": "ERR_PASSIVE_BASE_VERB"
        },
        "prompt": "Build one sentence: what happens to cars and buses?"
      }
    },
    {
      "id": "scr_mast_3",
      "type": "mcq",
      "stage_id": "stage_6_mastery",
      "pathType": "mastery",
      "isMastery": true,
      "maxAttempts": 1,
      "objective_id": "EW5.U3.WRIT.O3",
      "badge": "Mastery Check • Proofread",
      "title": "Spot and fix mistakes",
      "cue": "Choose the sentence that fixes every mistake.",
      "guideIntro": "Choose the clean sentence that repairs every capital, plural, and passive mistake.",
      "guideAudio": "mast_3_guide",
      "prompt": "Read: \"the tunnel go under the sea and 35 minute are needed for lorrie.\" Which repair fixes every mistake?",
      "options": [
        {
          "text": "The tunnel goes under the sea, and 35 minutes are needed for lorries.",
          "icon": "check",
          "isCorrect": true
        },
        {
          "text": "The tunnel goes under the sea, and 35 minute are needed for lorries.",
          "icon": "warn",
          "isCorrect": false,
          "misconception": "ERR_PLURAL_AFTER_NUMBER"
        },
        {
          "text": "the tunnel goes under the sea, and 35 minutes are needed for lorrie.",
          "icon": "warn",
          "isCorrect": false,
          "misconception": "ERR_CAPITAL_AND_SPELLING"
        }
      ]
    },
    {
      "id": "scr_mast_4",
      "type": "mast_type",
      "stage_id": "stage_6_mastery",
      "pathType": "mastery",
      "isMastery": true,
      "maxAttempts": 1,
      "objective_id": "EW5.U3.WRIT.O4",
      "badge": "Mastery Check • Edit",
      "title": "Write a sentence from a note",
      "cue": "Type one sentence from the plan note.",
      "guideIntro": "Type one sentence from the plan note, as you did in the workshop. There are no hints in this check.",
      "guideAudio": "mast_4_guide",
      "prompt": "Turn this plan note into one sentence for your feature, with a capital letter, a verb and a full stop:",
      "roughNote": "3 tunnels / under the sea",
      "examplePlaceholder": "Type your sentence here...",
      "noteLabel": "Plan note:",
      "scoring": {
        "needs": [
          "a capital letter at the start",
          "the number of tunnels (3 or three)",
          "a verb that agrees",
          "a full stop at the end"
        ],
        "accepts": "Any agreeing verb: are, were built, run, lie, has, go… Example: \"There are three tunnels under the sea.\"",
        "rejects": "Two verbs together (are go), a verb at the very end (under the sea are.), or the note copied with a slash."
      }
    },
    {
      "id": "scr_mastery_gate",
      "type": "mastery_gate",
      "stage_id": "stage_6_mastery",
      "pathType": "mastery",
      "passThreshold": 4,
      "objective_id": "EW5.U3.WRIT.O4",
      "badge": "Mastery Check • Next Step",
      "title": "Ready for your next step?",
      "cue": "Tap below to check your next step.",
      "guideIntro": "Tap the button below to verify your four writing checks and unlock your next step.",
      "guideAudio": "mast_gate_guide",
      "passAudio": "gate_pass",
      "remedialAudio": "gate_remedial"
    },
    {
      "id": "scr_mastery_remedial",
      "type": "mastery_remedial",
      "dynamicOnly": true,
      "stage_id": "stage_6_mastery",
      "pathType": "remedial",
      "objective_id": "EW5.U3.WRIT.O4",
      "badge": "Review • Four keys",
      "title": "Four writing keys",
      "cue": "Review the four keys, then tap below.",
      "guideIntro": "Review these four writing keys closely, then tap below for one quick rematch check.",
      "guideAudio": "gate_remedial",
      "steps": [
        {
          "num": 1,
          "cls": "m-p",
          "title": "Two paragraphs",
          "detail": "Paragraph 1 tells about the tunnel itself. Paragraph 2 tells what happens inside it."
        },
        {
          "num": 2,
          "cls": "m-g",
          "title": "Capitals, full stops and the passive",
          "detail": "Capitals for names: England, France. A full stop after each idea. Passive: are carried."
        },
        {
          "num": 3,
          "cls": "m-sp",
          "title": "P, SP and G",
          "detail": "P: capitals and full stops. SP: spelling. G: grammar (three tunnels)."
        },
        {
          "num": 4,
          "cls": "m-v3",
          "title": "From a note to a sentence",
          "detail": "2½ hours / London to Paris → The train from London to Paris takes 2½ hours."
        }
      ]
    },
    {
      "id": "scr_mastery_recheck",
      "type": "mastery_recheck",
      "dynamicOnly": true,
      "stage_id": "stage_6_mastery",
      "pathType": "remedial",
      "objective_id": "EW5.U3.WRIT.O4",
      "badge": "Second Check • Rematch",
      "title": "One more check",
      "cue": "Choose the answer using the four keys.",
      "guideIntro": "Choose the best answer carefully using the four writing keys.",
      "guideAudio": "recheck_guide",
      "prompt": "Which two sentences fit Paragraph 1 (about the tunnel)?",
      "options": [
        {
          "text": "It joins England and France. Its length is 50.450 kilometres.",
          "icon": "map",
          "isCorrect": true
        },
        {
          "text": "Cross-passages are every 375 metres. Engineers use the middle tunnel.",
          "icon": "tunnel",
          "isCorrect": false,
          "misconception": "ERR_PARA_SAFETY_FACT"
        },
        {
          "text": "It joins England and France. Engineers use the middle tunnel.",
          "icon": "warn",
          "isCorrect": false,
          "misconception": "ERR_PARA_MIXED_FACTS"
        }
      ],
      "passAudio": "recheck_pass",
      "notYetAudio": "recheck_not_yet"
    },
    {
      "id": "scr_finale",
      "type": "finale",
      "stage_id": "stage_7_finale",
      "pathType": "mastery",
      "badge": "Mission Complete",
      "title": "Mission complete",
      "cue": "Try the Unit 3 writing page in your Workbook.",
      "guideIntro": "Try the Unit 3 writing page in your Workbook next. Your Channel Tunnel magazine feature is published and ready to share.",
      "guideAudio": "finale_celebrate",
      "canDoSummary": [
        "Organised an explanation clearly across two purposeful paragraphs",
        "Joined engineering facts cleanly with capitals, full stops, and passive verbs",
        "Edited spelling (SP), punctuation (P), and grammar (G) with detective eyes",
        "Planned, drafted, revised, and published a Channel Tunnel feature"
      ],
      "notYetAudio": "finale_keep_going"
    }
  ],
  "recheckBank": {
    "EW5.U3.WRIT.O1": {
      "objective_id": "EW5.U3.WRIT.O1",
      "kind": "choose",
      "prompt": "Which facts belong in Paragraph 1 (about the tunnel)?",
      "options": [
        {
          "text": "Where it goes, how long it is, and the travel time.",
          "icon": "map",
          "isCorrect": true
        },
        {
          "text": "Fire alarms and the cross-passages of the service tunnel.",
          "icon": "tunnel",
          "isCorrect": false,
          "misconception": "ERR_PARA_SAFETY_FACT"
        },
        {
          "text": "Emergency phones and the coloured lights in the caves.",
          "icon": "warn",
          "isCorrect": false,
          "misconception": "ERR_OFF_TOPIC_FACT"
        }
      ]
    },
    "EW5.U3.WRIT.O2": {
      "objective_id": "EW5.U3.WRIT.O2",
      "kind": "choose",
      "prompt": "Which sentence joins two facts correctly?",
      "options": [
        {
          "text": "There are three tunnels, and cars are carried on shuttle trains.",
          "icon": "train",
          "isCorrect": true
        },
        {
          "text": "There are three tunnels, and cars carried on shuttle trains.",
          "icon": "warn",
          "isCorrect": false,
          "misconception": "ERR_MISSING_BE_VERB"
        },
        {
          "text": "There are three tunnel, and cars are carried on shuttle trains.",
          "icon": "warn",
          "isCorrect": false,
          "misconception": "ERR_PLURAL_AFTER_NUMBER"
        }
      ]
    },
    "EW5.U3.WRIT.O3": {
      "objective_id": "EW5.U3.WRIT.O3",
      "kind": "choose",
      "prompt": "What kind of mistake is \"paris\" without a capital?",
      "options": [
        {
          "text": "P — Capital / Punctuation",
          "icon": "check",
          "isCorrect": true
        },
        {
          "text": "SP — Spelling error",
          "icon": "warn",
          "isCorrect": false,
          "misconception": "ERR_CODE_SP_FOR_P"
        },
        {
          "text": "G — Plural noun grammar",
          "icon": "warn",
          "isCorrect": false,
          "misconception": "ERR_CODE_G_FOR_P"
        }
      ]
    },
    "EW5.U3.WRIT.O4": {
      "objective_id": "EW5.U3.WRIT.O4",
      "kind": "choose",
      "prompt": "Which sentence turns the note \"38 km / under the sea\" into a sentence?",
      "options": [
        {
          "text": "Thirty-eight kilometres of the tunnel go under the sea.",
          "icon": "tunnel",
          "isCorrect": true
        },
        {
          "text": "Thirty-eight kilometre of the tunnel go under the sea.",
          "icon": "warn",
          "isCorrect": false,
          "misconception": "ERR_PLURAL_AFTER_NUMBER"
        },
        {
          "text": "thirty-eight kilometres of the tunnel go under the sea.",
          "icon": "warn",
          "isCorrect": false,
          "misconception": "ERR_NOTE_NOT_SENTENCE"
        }
      ]
    }
  },
  "ownTypes": {
    "para_architect": {
      "reason": "Two-step drag: sentences into the two paragraphs, then job labels onto sentences (B6.1, notice); no core type sorts into slots.",
      "approved": "2026-12-21"
    },
    "clause_combiner": {
      "reason": "Repair and join clauses in place, round by round; no core type edits a sentence in place.",
      "approved": "2026-12-21"
    },
    "red_pen_clinic": {
      "reason": "Find each marked error, name its P / SP / G code and choose its fix (G.6); no core type marks errors in a text.",
      "approved": "2026-12-21"
    },
    "writing_workshop": {
      "reason": "Mounts the shared Writing Workshop for the two-paragraph feature (G.6); not yet a core type.",
      "approved": "2026-12-21"
    },
    "mast_type": {
      "reason": "Final-check rewrite of a rough note as one whole sentence; the core check types one missing word only.",
      "approved": "2026-12-21"
    }
  }
};
