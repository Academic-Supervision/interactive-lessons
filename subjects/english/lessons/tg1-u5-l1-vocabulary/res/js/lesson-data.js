/**
 * Places in Nature — the lesson data (TG1.U5.VOCAB.P58). Contract: .agents/skills/lab-module-skill/contract/.
 * Plan: PLAN.md (approved 2026-12-22). The chant is the book's, line by line (source/book.md).
 * The voice lines in voice_lines.json are these same words: change a line here, then change it there (F12).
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
      "branch": "Vocabulary",
      "subtitle": "Student Book pp. 58–59",
      "properNouns": [
        "Earth",
        "Saudi",
        "Arabia",
        "Workbook"
      ]
    },
    "objectives": [
      {
        "id": "TG1.U5.VOCAB.O1",
        "code": "O1",
        "type": "cognitive",
        "title_en": "Name twelve places in nature"
      },
      {
        "id": "TG1.U5.VOCAB.O2",
        "code": "O2",
        "type": "skill",
        "title_en": "Write the names of places in nature"
      },
      {
        "id": "TG1.U5.VOCAB.O3",
        "code": "O3",
        "type": "skill",
        "title_en": "Follow a short text and show where each place is on a map"
      },
      {
        "id": "TG1.U5.VOCAB.O4",
        "code": "O4",
        "type": "skill",
        "title_en": "Ask Is it a …? to guess a place"
      },
      {
        "id": "TG1.U5.VOCAB.A1",
        "code": "A1",
        "type": "affective",
        "title_en": "Take care of the places we share"
      }
    ],
    "ownTypes": {
      "explore_scene": {
        "reason": "Several places live in one picture and depend on each other; no core type asks about parts of a picture.",
        "approved": "2026-12-22"
      },
      "word_card": {
        "reason": "The four-beat vocabulary card (B2.3), from the shared English component subjects/english/components/word-card/.",
        "approved": "2026-12-22"
      },
      "place_map": {
        "reason": "The chant describes a map; putting its places on the map proves understanding without translation.",
        "approved": "2026-12-22"
      },
      "chant_along": {
        "reason": "The book’s two steps, complete the chant and then chant it, on one screen.",
        "approved": "2026-12-22"
      },
      "draw_guess": {
        "reason": "The book’s partner game (p. 59, exercise 6), playable alone with a classmate who draws.",
        "approved": "2026-12-22"
      },
      "my_place": {
        "reason": "A personal answer that is said aloud; no choice is wrong.",
        "approved": "2026-12-22"
      }
    },
    "mission2Start": "scr_review",
    "progressMap": {
      "stops": [
        {
          "label": "Trip",
          "start": "scr_hook_trip"
        },
        {
          "label": "Places",
          "start": "scr_scene_water"
        },
        {
          "label": "Key words",
          "start": "scr_word_island"
        },
        {
          "label": "Game",
          "start": "scr_memory"
        },
        {
          "label": "Chant",
          "start": "scr_review"
        },
        {
          "label": "Write",
          "start": "scr_write_island"
        },
        {
          "label": "Ask",
          "start": "scr_draw_guess"
        },
        {
          "label": "Check",
          "start": "scr_mast_1"
        }
      ],
      "missionBreak": "scr_memory",
      "missions": [
        "Mission 1",
        "Mission 2"
      ]
    },
    "adaptiveBoosters": {},
    "screens": [
      {
        "id": "scr_hook_trip",
        "type": "interactive_video",
        "stage_id": "stage_1_hook",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "The trip",
        "title": "Two friends and a trip",
        "cue": "Watch the story and answer one question.",
        "guideIntro": "Watch two friends get ready for a trip. Then answer one question: where are they going?",
        "scenes": [
          {
            "id": "sc_pack",
            "image": "assets/hook_pack.jpg",
            "alt": "Two boys put a bottle and a map into their backpacks outside a house.",
            "durationSec": 5,
            "caption": "Two friends are going on a trip today. They have water, a rope, and a map.",
            "audio": "hook_1",
            "checkpoint": {
              "id": "cp_predict",
              "question": "Where are the two friends going?",
              "maxAttempts": 2,
              "options": [
                {
                  "text": "Out in nature",
                  "isCorrect": true,
                  "feedback": "Yes. They need a rope and a map there."
                },
                {
                  "text": "To their school",
                  "isCorrect": false,
                  "misconception": "ERR_TRIP_AS_SCHOOL",
                  "hint": "The story says they have a rope. Do you need a rope in class?",
                  "hintAudio": "h_hook_trip_1"
                },
                {
                  "text": "To the shops",
                  "isCorrect": false,
                  "misconception": "ERR_TRIP_AS_CITY",
                  "hint": "The story says they have a rope. Do you need a rope in a shop?",
                  "hintAudio": "h_hook_trip_2"
                }
              ]
            }
          },
          {
            "id": "sc_walk",
            "image": "assets/hook_walk.jpg",
            "alt": "The two boys walk along a path in the green.",
            "durationSec": 5,
            "caption": "They walk and walk. There is no city here.",
            "audio": "hook_2"
          },
          {
            "id": "sc_look",
            "image": "assets/hook_look.jpg",
            "alt": "The two boys stand on a high rock and look far away.",
            "durationSec": 5,
            "caption": "Then they stop and look. Wow! What a view!",
            "audio": "hook_3"
          }
        ],
        "guideAudio": "hook_trip_guide"
      },
      {
        "id": "scr_scene_water",
        "type": "explore_scene",
        "stage_id": "stage_2_vocab",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "First stop",
        "title": "By the water",
        "cue": "Tap a glowing ring in the picture.",
        "guideIntro": "Here is their first stop. Tap a glowing ring, and look closely at that place.",
        "wait": "Each ring is a place. Which one will you look at first?",
        "image": "assets/scene_water.jpg",
        "imageAlt": "White water comes down tall rocks into still blue water with a yellow boat.",
        "spots": [
          {
            "id": "waterfall",
            "word": "waterfall",
            "show": "a waterfall",
            "x": 16,
            "y": 42,
            "audio": "w_waterfall",
            "syllables": [
              {
                "strong": true
              },
              {},
              {}
            ],
            "done": "Yes. This place is a waterfall.",
            "steps": [
              {
                "role": "meaning_anchor",
                "question": "Is the white water moving?",
                "audio": "q_waterfall_1",
                "fact": "The water goes down",
                "options": [
                  {
                    "text": "Yes, it goes down.",
                    "isCorrect": true,
                    "feedback": "Yes. Now listen to its name."
                  },
                  {
                    "text": "No, it stays there.",
                    "isCorrect": false,
                    "misconception": "ERR_WATERFALL_AS_LAKE",
                    "hint": "Look at the water on the rocks. Which way does it go?",
                    "hintAudio": "h_scene_water_1"
                  }
                ]
              },
              {
                "role": "boundary",
                "question": "Is the white water fast?",
                "audio": "q_waterfall_2",
                "fact": "The water is very fast",
                "options": [
                  {
                    "text": "Yes, it is very fast.",
                    "isCorrect": true,
                    "feedback": "Right. A boat can’t stay on it."
                  },
                  {
                    "text": "No, it is slow.",
                    "isCorrect": false,
                    "misconception": "ERR_WATERFALL_AS_RIVER",
                    "hint": "Look at the bottom of the rocks. Is the water calm there?",
                    "hintAudio": "h_scene_water_2"
                  }
                ]
              }
            ]
          },
          {
            "id": "lake",
            "word": "lake",
            "show": "a lake",
            "x": 50,
            "y": 68,
            "audio": "w_lake",
            "syllables": [
              {
                "strong": true
              }
            ],
            "done": "Yes. This place is a lake.",
            "steps": [
              {
                "role": "meaning_anchor",
                "question": "Is the boat on quiet water?",
                "audio": "q_lake_1",
                "fact": "The water is quiet",
                "options": [
                  {
                    "text": "Yes, it is.",
                    "isCorrect": true,
                    "feedback": "Yes. Now listen to its name."
                  },
                  {
                    "text": "No, it isn’t.",
                    "isCorrect": false,
                    "misconception": "ERR_LAKE_AS_WATERFALL",
                    "hint": "Find the yellow boat. Is it going down the rocks?",
                    "hintAudio": "h_scene_water_3"
                  }
                ]
              },
              {
                "role": "boundary",
                "question": "What is behind the quiet water?",
                "audio": "q_lake_2",
                "fact": "There is land on the other side",
                "options": [
                  {
                    "text": "Trees and rocks",
                    "isCorrect": true,
                    "feedback": "Right. You can see the other side."
                  },
                  {
                    "text": "Only more water",
                    "isCorrect": false,
                    "misconception": "ERR_LAKE_AS_SEA",
                    "hint": "Look past the boat. Can you see the other side?",
                    "hintAudio": "h_scene_water_4"
                  }
                ]
              }
            ]
          }
        ],
        "guideAudio": "scene_water_guide"
      },
      {
        "id": "scr_scene_high",
        "type": "explore_scene",
        "stage_id": "stage_2_vocab",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Second stop",
        "title": "High and low",
        "cue": "Tap a glowing ring in the picture.",
        "guideIntro": "The two friends walk on. Tap a ring, and see how high each place is.",
        "wait": "Which place is a long walk to the top?",
        "image": "assets/scene_high.jpg",
        "imageAlt": "A tall rocky place on the left, a small green place on the right, and many trees behind it.",
        "spots": [
          {
            "id": "mountain",
            "word": "mountain",
            "show": "a mountain",
            "x": 20,
            "y": 48,
            "audio": "w_mountain",
            "syllables": [
              {
                "strong": true
              },
              {}
            ],
            "done": "Yes. This place is a mountain.",
            "steps": [
              {
                "role": "meaning_anchor",
                "question": "Which place is near the clouds?",
                "audio": "q_mountain_1",
                "fact": "It is near the clouds",
                "options": [
                  {
                    "text": "The rocky one",
                    "isCorrect": true,
                    "feedback": "Yes. Now listen to its name."
                  },
                  {
                    "text": "The green one",
                    "isCorrect": false,
                    "misconception": "ERR_HILL_AS_MOUNTAIN",
                    "hint": "Put your finger on a cloud. Which top is close to it?",
                    "hintAudio": "h_scene_high_1"
                  }
                ]
              },
              {
                "role": "boundary",
                "question": "Does it take hours to get to the top?",
                "audio": "q_mountain_2",
                "fact": "It takes hours to go up",
                "options": [
                  {
                    "text": "Yes, it takes hours.",
                    "isCorrect": true,
                    "feedback": "Right. It is a long way up."
                  },
                  {
                    "text": "No, it is quick.",
                    "isCorrect": false,
                    "misconception": "ERR_MOUNTAIN_AS_HILL",
                    "hint": "Look how small the friends are. How far is the top?",
                    "hintAudio": "h_scene_high_2"
                  }
                ]
              }
            ]
          },
          {
            "id": "hill",
            "word": "hill",
            "show": "a hill",
            "x": 68,
            "y": 80,
            "audio": "w_hill",
            "syllables": [
              {
                "strong": true
              }
            ],
            "done": "Yes. This place is a hill.",
            "steps": [
              {
                "role": "meaning_anchor",
                "question": "Is the green place flat?",
                "audio": "q_hill_1",
                "fact": "It goes up a little",
                "options": [
                  {
                    "text": "No, it goes up a little.",
                    "isCorrect": true,
                    "feedback": "Yes. Now listen to its name."
                  },
                  {
                    "text": "Yes, it is all flat.",
                    "isCorrect": false,
                    "misconception": "ERR_HILL_AS_FIELD",
                    "hint": "Look at its two sides. Where do they go?",
                    "hintAudio": "h_scene_high_3"
                  }
                ]
              },
              {
                "role": "boundary",
                "question": "Is it as high as the rocky place?",
                "audio": "q_hill_2",
                "fact": "It is not very high",
                "options": [
                  {
                    "text": "No, it isn’t.",
                    "isCorrect": true,
                    "feedback": "Right. You can walk up it."
                  },
                  {
                    "text": "Yes, it is.",
                    "isCorrect": false,
                    "misconception": "ERR_HILL_MOUNTAIN_SAME",
                    "hint": "Look at the sky above each top. Which has more sky?",
                    "hintAudio": "h_scene_high_4"
                  }
                ]
              }
            ]
          },
          {
            "id": "forest",
            "word": "forest",
            "show": "a forest",
            "x": 92,
            "y": 72,
            "audio": "w_forest",
            "syllables": [
              {
                "strong": true
              },
              {}
            ],
            "done": "Yes. This place is a forest.",
            "steps": [
              {
                "role": "meaning_anchor",
                "question": "What do you see the most here?",
                "audio": "q_forest_1",
                "fact": "There are tall trees",
                "options": [
                  {
                    "text": "Tall trees",
                    "isCorrect": true,
                    "feedback": "Yes. Now listen to its name."
                  },
                  {
                    "text": "Small flowers",
                    "isCorrect": false,
                    "misconception": "ERR_FOREST_AS_FIELD",
                    "hint": "Look up, not down. What do you see again and again?",
                    "hintAudio": "h_scene_high_5"
                  }
                ]
              },
              {
                "role": "boundary",
                "question": "Are there too many to count?",
                "audio": "q_forest_2",
                "fact": "There are too many to count",
                "options": [
                  {
                    "text": "Yes, there are too many.",
                    "isCorrect": true,
                    "feedback": "Right. They go on and on."
                  },
                  {
                    "text": "No, there are only three.",
                    "isCorrect": false,
                    "misconception": "ERR_FOREST_AS_GARDEN",
                    "hint": "Start counting from the left. Can you finish?",
                    "hintAudio": "h_scene_high_6"
                  }
                ]
              }
            ]
          }
        ],
        "guideAudio": "scene_high_guide"
      },
      {
        "id": "scr_scene_earth",
        "type": "explore_scene",
        "stage_id": "stage_2_vocab",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Third stop",
        "title": "A very big place",
        "cue": "Tap a glowing ring in the picture.",
        "guideIntro": "Now look from very far away. Tap a ring, and tell me what you see.",
        "wait": "This is a real photo. Where was the camera?",
        "image": "assets/earth.jpg",
        "imageAlt": "A round ball in a black sky, blue and brown with white clouds.",
        "spots": [
          {
            "id": "earth",
            "word": "Earth",
            "show": "Earth",
            "x": 72,
            "y": 40,
            "audio": "w_earth",
            "syllables": [
              {
                "strong": true
              }
            ],
            "done": "Yes. This is Earth, our home.",
            "steps": [
              {
                "role": "meaning_anchor",
                "question": "Where are we looking from?",
                "audio": "q_earth_1",
                "fact": "We are looking from space",
                "options": [
                  {
                    "text": "From space",
                    "isCorrect": true,
                    "feedback": "Yes. Now listen to its name."
                  },
                  {
                    "text": "From a plane",
                    "isCorrect": false,
                    "misconception": "ERR_EARTH_AS_GROUND",
                    "hint": "Look at the black sky. Can a plane go that far?",
                    "hintAudio": "h_scene_earth_1"
                  }
                ]
              },
              {
                "role": "boundary",
                "question": "Does everyone live here?",
                "audio": "q_earth_2",
                "fact": "Everyone lives here",
                "options": [
                  {
                    "text": "Yes, all of us do.",
                    "isCorrect": true,
                    "feedback": "Right. All the countries are here."
                  },
                  {
                    "text": "No, just one country.",
                    "isCorrect": false,
                    "misconception": "ERR_EARTH_AS_COUNTRY",
                    "hint": "Find Saudi Arabia. What else can you see?",
                    "hintAudio": "h_scene_earth_2"
                  }
                ]
              }
            ]
          },
          {
            "id": "land",
            "word": "land",
            "show": "land",
            "x": 38,
            "y": 20,
            "audio": "w_land",
            "syllables": [
              {
                "strong": true
              }
            ],
            "done": "Yes. This part is land.",
            "steps": [
              {
                "role": "meaning_anchor",
                "question": "What is the blue part?",
                "audio": "q_land_1",
                "fact": "The blue part is the sea",
                "options": [
                  {
                    "text": "The sea",
                    "isCorrect": true,
                    "feedback": "Yes. Now listen to the name of the other part."
                  },
                  {
                    "text": "The sky",
                    "isCorrect": false,
                    "misconception": "ERR_SEA_AS_SKY",
                    "hint": "Boats go on the blue part. What do boats go on?",
                    "hintAudio": "h_scene_earth_3"
                  }
                ]
              },
              {
                "role": "boundary",
                "question": "Which part can you walk on?",
                "audio": "q_land_2",
                "fact": "We walk on the brown part",
                "options": [
                  {
                    "text": "The brown part",
                    "isCorrect": true,
                    "feedback": "Right. Your feet stay dry there."
                  },
                  {
                    "text": "The blue part",
                    "isCorrect": false,
                    "misconception": "ERR_LAND_AS_WATER",
                    "hint": "Think about your feet. Where do they stay dry?",
                    "hintAudio": "h_scene_earth_4"
                  }
                ]
              }
            ]
          }
        ],
        "guideAudio": "scene_earth_guide"
      },
      {
        "id": "scr_word_island",
        "type": "word_card",
        "stage_id": "stage_2_vocab",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Key Word 1",
        "title": "Key word 1",
        "cue": "Look at the picture and choose the answer.",
        "noGuide": "The card speaks each of its own steps.",
        "card": {
          "word": "island",
          "audio": "w_island",
          "image": "assets/island.jpg",
          "imageAlt": "A small green place in the middle of blue sea water.",
          "cues": [
            {
              "t": 900,
              "x": 50,
              "y": 45,
              "size": 150
            },
            {
              "t": 2600,
              "x": 18,
              "y": 72,
              "size": 110
            },
            {
              "t": 3900,
              "x": 84,
              "y": 72,
              "size": 110
            }
          ],
          "meaning": {
            "question": "How do people get here?",
            "audio": "wc_island_look",
            "phrase": "a piece of land in the sea",
            "options": [
              {
                "text": "By boat",
                "isCorrect": true,
                "feedback": "Yes. The sea is on every side."
              },
              {
                "text": "By car",
                "isCorrect": false,
                "misconception": "ERR_ISLAND_AS_LAND",
                "hint": "Look for a road on the water. Can you find one?",
                "hintAudio": "h_word_island_1"
              }
            ]
          },
          "sound": {
            "askAudio": "wc_island_ask",
            "revealAudio": "wc_island_reveal",
            "others": [
              {
                "word": "orange",
                "audio": "w_orange"
              },
              {
                "word": "pencil",
                "audio": "w_pencil"
              }
            ]
          },
          "syllables": [
            {
              "text": "is",
              "strong": true
            },
            {
              "text": "land"
            }
          ],
          "form": {
            "chunk": "on an island",
            "note": "You don’t hear the s."
          },
          "ccq": {
            "question": "Can you walk from an island to a city and stay dry?",
            "audio": "wc_island_ccq",
            "options": [
              {
                "text": "No, you can’t.",
                "isCorrect": true,
                "feedback": "Right. There is sea on every side."
              },
              {
                "text": "Yes, you can.",
                "isCorrect": false,
                "misconception": "ERR_ISLAND_AS_COAST",
                "hint": "Look at each side of the picture. What do you see there?",
                "hintAudio": "h_word_island_2"
              }
            ]
          }
        }
      },
      {
        "id": "scr_word_cave",
        "type": "word_card",
        "stage_id": "stage_2_vocab",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Key Word 2",
        "title": "Key word 2",
        "cue": "Look at the picture and choose the answer.",
        "noGuide": "The card speaks each of its own steps.",
        "card": {
          "word": "cave",
          "audio": "w_cave",
          "image": "assets/cave.jpg",
          "imageAlt": "A big dark opening in a wall of rock.",
          "cues": [
            {
              "t": 900,
              "x": 50,
              "y": 55,
              "size": 160
            },
            {
              "t": 2600,
              "x": 14,
              "y": 40,
              "size": 110
            }
          ],
          "meaning": {
            "question": "Is it dark inside?",
            "audio": "wc_cave_look",
            "phrase": "a dark, open place in the rock",
            "options": [
              {
                "text": "Yes, it is.",
                "isCorrect": true,
                "feedback": "Yes. The sun can’t get in."
              },
              {
                "text": "No, it isn’t.",
                "isCorrect": false,
                "misconception": "ERR_CAVE_AS_OUTSIDE",
                "hint": "Look at the black part. Can you see the back?",
                "hintAudio": "h_word_cave_1"
              }
            ]
          },
          "sound": {
            "askAudio": "wc_cave_ask",
            "revealAudio": "wc_cave_reveal",
            "others": [
              {
                "word": "apple",
                "audio": "w_apple"
              },
              {
                "word": "table",
                "audio": "w_table"
              }
            ]
          },
          "syllables": [
            {
              "text": "cave",
              "strong": true
            }
          ],
          "form": {
            "chunk": "in a cave",
            "note": "It ends like the word five."
          },
          "ccq": {
            "question": "Do people build a cave?",
            "audio": "wc_cave_ccq",
            "options": [
              {
                "text": "No, it is in the rock.",
                "isCorrect": true,
                "feedback": "Right. Nature made it."
              },
              {
                "text": "Yes, just like a house.",
                "isCorrect": false,
                "misconception": "ERR_CAVE_AS_BUILDING",
                "hint": "Look at the walls. What are they made of?",
                "hintAudio": "h_word_cave_2"
              }
            ]
          }
        }
      },
      {
        "id": "scr_word_desert",
        "type": "word_card",
        "stage_id": "stage_2_vocab",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Key Word 3",
        "title": "Key word 3",
        "cue": "Look at the picture and choose the answer.",
        "noGuide": "The card speaks each of its own steps.",
        "card": {
          "word": "desert",
          "audio": "w_desert",
          "image": "assets/desert.jpg",
          "imageAlt": "Brown and orange ground in soft waves under a clear sky.",
          "cues": [
            {
              "t": 900,
              "x": 50,
              "y": 74,
              "size": 150
            },
            {
              "t": 2600,
              "x": 60,
              "y": 22,
              "size": 120
            }
          ],
          "meaning": {
            "question": "What is on the ground?",
            "audio": "wc_desert_look",
            "phrase": "a hot place with a lot of sand",
            "options": [
              {
                "text": "Sand",
                "isCorrect": true,
                "feedback": "Yes. It is hot and dry here."
              },
              {
                "text": "Grass",
                "isCorrect": false,
                "misconception": "ERR_DESERT_AS_FIELD",
                "hint": "Look at the color of the ground. What has that color?",
                "hintAudio": "h_word_desert_1"
              }
            ]
          },
          "sound": {
            "askAudio": "wc_desert_ask",
            "revealAudio": "wc_desert_reveal",
            "others": [
              {
                "word": "teacher",
                "audio": "w_teacher"
              },
              {
                "word": "window",
                "audio": "w_window"
              }
            ]
          },
          "syllables": [
            {
              "text": "des",
              "strong": true
            },
            {
              "text": "ert"
            }
          ],
          "form": {
            "chunk": "in the desert",
            "note": "One s in the middle."
          },
          "ccq": {
            "question": "Is it hard to find water in a desert?",
            "audio": "wc_desert_ccq",
            "options": [
              {
                "text": "Yes, it is hard.",
                "isCorrect": true,
                "feedback": "Right. It is hot, and it almost never rains."
              },
              {
                "text": "No, it is easy.",
                "isCorrect": false,
                "misconception": "ERR_DESERT_WITH_WATER",
                "hint": "Look for trees, grass, or a lake. What do you find?",
                "hintAudio": "h_word_desert_2"
              }
            ]
          }
        }
      },
      {
        "id": "scr_word_field",
        "type": "word_card",
        "stage_id": "stage_2_vocab",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Key Word 4",
        "title": "Key word 4",
        "cue": "Look at the picture and choose the answer.",
        "noGuide": "The card speaks each of its own steps.",
        "card": {
          "word": "field",
          "audio": "w_field",
          "image": "assets/field.jpg",
          "imageAlt": "Cows stand on flat green ground under a wide sky.",
          "cues": [
            {
              "t": 900,
              "x": 50,
              "y": 62,
              "size": 150
            },
            {
              "t": 2600,
              "x": 80,
              "y": 80,
              "size": 110
            }
          ],
          "meaning": {
            "question": "What are the cows eating?",
            "audio": "wc_field_look",
            "phrase": "open, flat ground with grass",
            "options": [
              {
                "text": "Grass",
                "isCorrect": true,
                "feedback": "Yes. The ground is flat and green."
              },
              {
                "text": "Leaves",
                "isCorrect": false,
                "misconception": "ERR_FIELD_AS_FOREST",
                "hint": "Look at their heads. Are they up or down?",
                "hintAudio": "h_word_field_1"
              }
            ]
          },
          "sound": {
            "askAudio": "wc_field_ask",
            "revealAudio": "wc_field_reveal",
            "others": [
              {
                "word": "house",
                "audio": "w_house"
              },
              {
                "word": "chair",
                "audio": "w_chair"
              }
            ]
          },
          "syllables": [
            {
              "text": "field",
              "strong": true
            }
          ],
          "form": {
            "chunk": "in a field",
            "note": "Write i, then e."
          },
          "ccq": {
            "question": "Is a field full of tall trees?",
            "audio": "wc_field_ccq",
            "options": [
              {
                "text": "No, it is open.",
                "isCorrect": true,
                "feedback": "Right. You can see a long way."
              },
              {
                "text": "Yes, it is full.",
                "isCorrect": false,
                "misconception": "ERR_FIELD_FOREST_SAME",
                "hint": "Look around the cows. How far can you see?",
                "hintAudio": "h_word_field_2"
              }
            ]
          }
        }
      },
      {
        "id": "scr_word_countryside",
        "type": "word_card",
        "stage_id": "stage_2_vocab",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Key Word 5",
        "title": "Key word 5",
        "cue": "Look at the picture and choose the answer.",
        "noGuide": "The card speaks each of its own steps.",
        "card": {
          "word": "countryside",
          "audio": "w_countryside",
          "image": "assets/countryside.jpg",
          "imageAlt": "Wide green land with trees and small farms, far from any city.",
          "cues": [
            {
              "t": 900,
              "x": 28,
              "y": 62,
              "size": 140
            },
            {
              "t": 2300,
              "x": 58,
              "y": 48,
              "size": 140
            },
            {
              "t": 3700,
              "x": 82,
              "y": 60,
              "size": 120
            }
          ],
          "meaning": {
            "question": "Can you see tall buildings?",
            "audio": "wc_countryside_look",
            "phrase": "wide green land far from the city",
            "options": [
              {
                "text": "No, I can’t.",
                "isCorrect": true,
                "feedback": "Yes. The city is far away."
              },
              {
                "text": "Yes, I can.",
                "isCorrect": false,
                "misconception": "ERR_COUNTRYSIDE_AS_CITY",
                "hint": "Look from left to right. What is there between the trees?",
                "hintAudio": "h_word_countryside_1"
              }
            ]
          },
          "sound": {
            "askAudio": "wc_countryside_ask",
            "revealAudio": "wc_countryside_reveal",
            "others": [
              {
                "word": "basketball",
                "audio": "w_basketball"
              },
              {
                "word": "computer",
                "audio": "w_computer"
              }
            ]
          },
          "syllables": [
            {
              "text": "coun",
              "strong": true
            },
            {
              "text": "try"
            },
            {
              "text": "side"
            }
          ],
          "form": {
            "chunk": "in the countryside",
            "note": "We say the, not a."
          },
          "ccq": {
            "question": "Is the countryside only one field?",
            "audio": "wc_countryside_ccq",
            "options": [
              {
                "text": "No, it has many places.",
                "isCorrect": true,
                "feedback": "Right. Fields, hills, and trees are all there."
              },
              {
                "text": "Yes, it is only one.",
                "isCorrect": false,
                "misconception": "ERR_COUNTRYSIDE_AS_FIELD",
                "hint": "Look near, then look far. How many places can you name?",
                "hintAudio": "h_word_countryside_2"
              }
            ]
          }
        }
      },
      {
        "id": "scr_memory",
        "type": "game_embed",
        "stage_id": "stage_4_practice",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Memory game",
        "title": "Find the pairs",
        "cue": "Match each word to its picture.",
        "guideIntro": "Turn two cards. Match each word to its picture, and take all the time you need.",
        "gameId": "places_memory",
        "gameSrc": "games/places-memory.html",
        "guideAudio": "memory_guide"
      },
      {
        "id": "scr_review",
        "type": "mcq",
        "stage_id": "stage_4_practice",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Mission 2",
        "title": "Do you remember?",
        "cue": "Look at the picture and choose its name.",
        "guideIntro": "Welcome back! Look at the picture, and choose the name of this place.",
        "image": "assets/mountain.jpg",
        "prompt": "What is this place?",
        "promptAudio": "ask_what_place",
        "maxAttempts": 2,
        "options": [
          {
            "text": "It is a mountain.",
            "isCorrect": true,
            "feedback": "Yes. It is very high, and the top is near the clouds."
          },
          {
            "text": "It is a hill.",
            "isCorrect": false,
            "misconception": "ERR_MOUNTAIN_AS_HILL",
            "hint": "Look at the top. Is it a short walk or a long climb?",
            "hintAudio": "h_review_1"
          },
          {
            "text": "It is a field.",
            "isCorrect": false,
            "misconception": "ERR_MOUNTAIN_AS_FIELD",
            "hint": "Look at the ground. Is it flat?",
            "hintAudio": "h_review_2"
          }
        ],
        "guideAudio": "review_guide"
      },
      {
        "id": "scr_chant_read",
        "type": "ajyal_reader",
        "stage_id": "stage_2_input",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O3",
        "badge": "The chant",
        "title": "A tour of the Earth",
        "cue": "Read the chant and answer the questions.",
        "guideIntro": "Read the chant quietly and answer the questions. After that, you can listen to every line.",
        "readerConfig": {
          "pbRef": "Student Book p. 59",
          "showFocus": true,
          "glossary": {
            "tour": {
              "word": "tour",
              "tier": "blocker",
              "gloss": "a trip to see many places",
              "image": "assets/gloss_tour.svg",
              "audio": "audio/g_tour.mp3"
            },
            "above": {
              "word": "above",
              "tier": "blocker",
              "gloss": "higher than something",
              "image": "assets/gloss_above.svg",
              "audio": "audio/g_above.mp3"
            },
            "below": {
              "word": "below",
              "tier": "blocker",
              "gloss": "lower than something",
              "image": "assets/gloss_below.svg",
              "audio": "audio/g_below.mp3"
            },
            "behind": {
              "word": "behind",
              "tier": "blocker",
              "gloss": "at the back of something",
              "image": "assets/gloss_behind.svg",
              "audio": "audio/g_behind.mp3"
            },
            "through": {
              "word": "through",
              "tier": "blocker",
              "gloss": "in one side and out the other",
              "image": "assets/gloss_through.svg",
              "audio": "audio/g_through.mp3"
            }
          },
          "sections": [
            {
              "id": "s1",
              "tabLabel": "North",
              "audioId": "chant_s1",
              "audio": "audio/chant_s1.mp3",
              "sentences": [
                {
                  "id": "v1_1",
                  "text": "All around the Earth."
                },
                {
                  "id": "v1_2",
                  "text": "In the east, north, west, and south."
                },
                {
                  "id": "v1_3",
                  "text": "Let’s take a tour,"
                },
                {
                  "id": "v1_4",
                  "text": "and find out what it’s about."
                },
                {
                  "id": "v2_1",
                  "text": "In the north we see a high mountain",
                  "paraBreakBefore": true
                },
                {
                  "id": "v2_2",
                  "text": "where a waterfall runs from above,"
                },
                {
                  "id": "v2_3",
                  "text": "into the lake below"
                },
                {
                  "id": "v2_4",
                  "text": "where flowers and trees grow."
                }
              ],
              "tasks": [
                {
                  "id": "t_gist",
                  "kind": "mcq",
                  "stageTag": "Read 1",
                  "prompt": "What is this chant about?",
                  "evidenceId": "v1_3",
                  "options": [
                    {
                      "text": "A tour of many places",
                      "isCorrect": true,
                      "feedback": "Yes. It says: Let’s take a tour."
                    },
                    {
                      "text": "A trip to one city",
                      "isCorrect": false,
                      "misconception": "ERR_GIST_ONE_PLACE",
                      "hint": "Read line 2. How many directions does it name?"
                    },
                    {
                      "text": "A day at the beach",
                      "isCorrect": false,
                      "misconception": "ERR_GIST_WRONG_TOPIC",
                      "hint": "Read the last four lines. Which places can you find?"
                    }
                  ]
                }
              ]
            },
            {
              "id": "s2",
              "tabLabel": "South",
              "audioId": "chant_s2",
              "audio": "audio/chant_s2.mp3",
              "sentences": [
                {
                  "id": "v3_1",
                  "text": "In the south there is an island."
                },
                {
                  "id": "v3_2",
                  "text": "There is a big forest, too."
                },
                {
                  "id": "v4_1",
                  "text": "Behind the forest, there is a hill",
                  "paraBreakBefore": true
                },
                {
                  "id": "v4_2",
                  "text": "with a cave you can walk through."
                }
              ],
              "tasks": [
                {
                  "id": "t_behind",
                  "kind": "mcq",
                  "stageTag": "Read 2",
                  "prompt": "What is behind the forest?",
                  "evidenceId": "v4_1",
                  "options": [
                    {
                      "text": "A hill with a cave",
                      "isCorrect": true,
                      "feedback": "Yes. The hill is behind the forest."
                    },
                    {
                      "text": "An island in the sea",
                      "isCorrect": false,
                      "misconception": "ERR_READ_WRONG_LINE",
                      "hint": "Find the word behind. What comes after it?"
                    },
                    {
                      "text": "A high mountain",
                      "isCorrect": false,
                      "misconception": "ERR_READ_OTHER_PART",
                      "hint": "Look for that place in this part. Is it here?"
                    }
                  ]
                }
              ]
            },
            {
              "id": "s3",
              "tabLabel": "East and west",
              "audioId": "chant_s3",
              "audio": "audio/chant_s3.mp3",
              "sentences": [
                {
                  "id": "v5_1",
                  "text": "Look at the desert in the east."
                },
                {
                  "id": "v5_2",
                  "text": "There is just sand."
                },
                {
                  "id": "v5_3",
                  "text": "No forest or lake, no hill or cave."
                },
                {
                  "id": "v5_4",
                  "text": "Nothing grows on that land."
                },
                {
                  "id": "v6_1",
                  "text": "Over in the west,",
                  "paraBreakBefore": true
                },
                {
                  "id": "v6_2",
                  "text": "I can see lots of fields there."
                },
                {
                  "id": "v6_3",
                  "text": "It’s the green countryside,"
                },
                {
                  "id": "v6_4",
                  "text": "a place we can enjoy and share."
                }
              ],
              "tasks": [
                {
                  "id": "t_dry",
                  "kind": "mcq",
                  "stageTag": "Read 3",
                  "prompt": "Which place has no plants?",
                  "evidenceId": "v5_4",
                  "options": [
                    {
                      "text": "The desert",
                      "isCorrect": true,
                      "feedback": "Yes. Nothing grows there."
                    },
                    {
                      "text": "The fields",
                      "isCorrect": false,
                      "misconception": "ERR_READ_WRONG_VERSE",
                      "hint": "Read the last two lines. What color is that place?"
                    },
                    {
                      "text": "The countryside",
                      "isCorrect": false,
                      "misconception": "ERR_READ_OPPOSITE",
                      "hint": "It is green there. Can plants grow in a green place?"
                    }
                  ]
                }
              ]
            }
          ]
        },
        "guideAudio": "chant_read_guide"
      },
      {
        "id": "scr_chant_map",
        "type": "place_map",
        "stage_id": "stage_4_practice",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O3",
        "badge": "Map",
        "title": "Build the map",
        "cue": "Drag each place to its part of the map.",
        "guideIntro": "Read or listen to the lines. Then drag each place to its part of the map: north, south, east, or west.",
        "places": [
          {
            "id": "mountain",
            "label": "mountain",
            "art": "mountain",
            "zone": "north",
            "right": "Yes. The mountain is in the north.",
            "hint": "Find the word high. Which direction is in the same line?",
            "audio": "w_mountain",
            "hintAudio": "h_map_mountain"
          },
          {
            "id": "waterfall",
            "label": "waterfall",
            "art": "waterfall",
            "zone": "north",
            "right": "Yes. It runs down the mountain.",
            "hint": "This water runs from the mountain. Where is the mountain?",
            "audio": "w_waterfall",
            "hintAudio": "h_map_waterfall"
          },
          {
            "id": "lake",
            "label": "lake",
            "art": "lake",
            "zone": "north",
            "right": "Yes. It is below the waterfall.",
            "hint": "The waterfall runs into it. Where is the waterfall?",
            "audio": "w_lake",
            "hintAudio": "h_map_lake"
          },
          {
            "id": "island",
            "label": "island",
            "art": "island",
            "zone": "south",
            "right": "Yes. The island is in the south.",
            "hint": "Find the word an. Which direction is in that line?",
            "audio": "w_island",
            "hintAudio": "h_map_island"
          },
          {
            "id": "forest",
            "label": "forest",
            "art": "forest",
            "zone": "south",
            "right": "Yes. The forest is in the south, too.",
            "hint": "The line ends with too. Which place is in the line before it?",
            "audio": "w_forest",
            "hintAudio": "h_map_forest"
          },
          {
            "id": "hill",
            "label": "hill",
            "art": "hill",
            "zone": "south",
            "right": "Yes. It is behind the forest.",
            "hint": "It is behind the forest. Where is the forest on your map?",
            "audio": "w_hill",
            "hintAudio": "h_map_hill"
          },
          {
            "id": "cave",
            "label": "cave",
            "art": "cave",
            "zone": "south",
            "right": "Yes. The cave is in the hill.",
            "hint": "It is in the hill. Where is the hill?",
            "audio": "w_cave",
            "hintAudio": "h_map_cave"
          },
          {
            "id": "desert",
            "label": "desert",
            "art": "desert",
            "zone": "east",
            "right": "Yes. The desert is in the east.",
            "hint": "Read its line to the end. Which direction do you find?",
            "audio": "w_desert",
            "hintAudio": "h_map_desert"
          },
          {
            "id": "fields",
            "label": "fields",
            "art": "field",
            "zone": "west",
            "right": "Yes. The fields are in the west.",
            "hint": "Find the words lots of. Which direction is in the line before?",
            "audio": "w_fields",
            "hintAudio": "h_map_fields"
          }
        ],
        "rounds": [
          {
            "verses": [
              {
                "audio": "map_v2",
                "lines": [
                  "In the north we see a high mountain",
                  "where a waterfall runs from above,",
                  "into the lake below"
                ]
              },
              {
                "audio": "chant_v3",
                "lines": [
                  "In the south there is an island.",
                  "There is a big forest, too."
                ]
              }
            ],
            "tiles": [
              "island",
              "mountain",
              "forest",
              "lake",
              "waterfall"
            ]
          },
          {
            "verses": [
              {
                "audio": "chant_v4",
                "lines": [
                  "Behind the forest, there is a hill",
                  "with a cave you can walk through."
                ]
              },
              {
                "audio": "map_v5",
                "lines": [
                  "Look at the desert in the east."
                ]
              },
              {
                "audio": "map_v6",
                "lines": [
                  "Over in the west,",
                  "I can see lots of fields there."
                ]
              }
            ],
            "tiles": [
              "desert",
              "cave",
              "fields",
              "hill"
            ]
          }
        ],
        "guideAudio": "chant_map_guide"
      },
      {
        "id": "scr_chant_along",
        "type": "chant_along",
        "stage_id": "stage_4_practice",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Chant",
        "title": "Chant it with me",
        "cue": "Tap the word that fits the glowing space.",
        "guideIntro": "Some words are missing. Tap the word that fits each space, and then we’ll chant it together.",
        "chantNote": "The pictures are your words now. Chant every line aloud.",
        "parts": [
          {
            "extra": [
              {
                "id": "land",
                "word": "land"
              }
            ],
            "verses": [
              {
                "audio": "chant_v1",
                "lines": [
                  [
                    "All around the",
                    {
                      "id": "earth",
                      "art": "earth",
                      "word": "Earth",
                      "after": ".",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "We go all around it. What is round and very, very big?",
                      "hintAudio": "h_chant_earth",
                      "near": {
                        "land": {
                          "misconception": "ERR_EARTH_AS_LAND",
                          "hint": "Land is only one part. What has all the land and all the sea?",
                          "hintAudio": "h_chant_earth_land"
                        }
                      }
                    }
                  ],
                  [
                    "In the east, north, west, and south."
                  ],
                  [
                    "Let’s take a tour,"
                  ],
                  [
                    "and find out what it’s about."
                  ]
                ]
              },
              {
                "audio": "chant_v2",
                "lines": [
                  [
                    "In the north we see a high",
                    {
                      "id": "mountain",
                      "art": "mountain",
                      "word": "mountain",
                      "after": "",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "The line says high. Which place goes up to the clouds?",
                      "hintAudio": "h_chant_mountain",
                      "near": {
                        "waterfall": {
                          "misconception": "ERR_MOUNTAIN_WATERFALL_SWAP",
                          "hint": "That one is water, and it goes down. Which place is high and rocky?",
                          "hintAudio": "h_chant_mountain_waterfall"
                        }
                      }
                    }
                  ],
                  [
                    "where a",
                    {
                      "id": "waterfall",
                      "art": "waterfall",
                      "word": "waterfall",
                      "after": "",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "It runs from above. What can run down the rocks?",
                      "hintAudio": "h_chant_waterfall",
                      "near": {
                        "lake": {
                          "misconception": "ERR_WATERFALL_AS_LAKE",
                          "hint": "A lake is quiet. What comes down fast from above?",
                          "hintAudio": "h_chant_waterfall_lake"
                        },
                        "mountain": {
                          "misconception": "ERR_MOUNTAIN_WATERFALL_SWAP",
                          "hint": "A mountain can’t run. What can run down the rocks?",
                          "hintAudio": "h_chant_waterfall_mountain"
                        }
                      }
                    },
                    "runs from above,"
                  ],
                  [
                    "into the",
                    {
                      "id": "lake",
                      "art": "lake",
                      "word": "lake",
                      "after": "",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "It is below, and it is quiet. Where does the water stop?",
                      "hintAudio": "h_chant_lake",
                      "near": {
                        "waterfall": {
                          "misconception": "ERR_LAKE_AS_WATERFALL",
                          "hint": "This water is below, and it is quiet. Which place is it?",
                          "hintAudio": "h_chant_lake_waterfall"
                        },
                        "land": {
                          "misconception": "ERR_LAKE_AS_LAND",
                          "hint": "Water runs into this place. Is it wet or dry?",
                          "hintAudio": "h_chant_lake_land"
                        }
                      }
                    },
                    "below"
                  ],
                  [
                    "where flowers and trees grow."
                  ]
                ]
              },
              {
                "audio": "chant_v3",
                "lines": [
                  [
                    "In the south there is an",
                    {
                      "id": "island",
                      "art": "island",
                      "word": "island",
                      "after": ".",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "Look at the small word an. Which sound comes after an?",
                      "hintAudio": "h_chant_island",
                      "near": {
                        "land": {
                          "misconception": "ERR_ISLAND_AS_LAND",
                          "hint": "Say an land. Does it sound right? Look for a longer word.",
                          "hintAudio": "h_chant_island_land"
                        }
                      }
                    }
                  ],
                  [
                    "There is a big",
                    {
                      "id": "forest",
                      "art": "forest",
                      "word": "forest",
                      "after": ", too.",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "It is big and green. Which place has trees you can’t count?",
                      "hintAudio": "h_chant_forest",
                      "near": {
                        "land": {
                          "misconception": "ERR_FOREST_AS_LAND",
                          "hint": "Land is a big idea. Which word tells you about the trees?",
                          "hintAudio": "h_chant_forest_land"
                        }
                      }
                    }
                  ]
                ]
              }
            ]
          },
          {
            "extra": [
              {
                "id": "mountain",
                "word": "mountain"
              }
            ],
            "verses": [
              {
                "audio": "chant_v4",
                "lines": [
                  [
                    "Behind the forest, there is a",
                    {
                      "id": "hill",
                      "art": "hill",
                      "word": "hill",
                      "after": "",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "It goes up, but not to the clouds. Which place is it?",
                      "hintAudio": "h_chant_hill",
                      "near": {
                        "mountain": {
                          "misconception": "ERR_HILL_AS_MOUNTAIN",
                          "hint": "A mountain is very high. Which place goes up only a little?",
                          "hintAudio": "h_chant_hill_mountain"
                        }
                      }
                    }
                  ],
                  [
                    "with a",
                    {
                      "id": "cave",
                      "art": "cave",
                      "word": "cave",
                      "after": "",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "You can walk through it. Which place is dark inside?",
                      "hintAudio": "h_chant_cave",
                      "near": {
                        "desert": {
                          "misconception": "ERR_CAVE_AS_DESERT",
                          "hint": "This place is in the hill. Can a hill have a desert in it?",
                          "hintAudio": "h_chant_cave_desert"
                        }
                      }
                    },
                    "you can walk through."
                  ]
                ]
              },
              {
                "audio": "chant_v5",
                "lines": [
                  [
                    "Look at the",
                    {
                      "id": "desert",
                      "art": "desert",
                      "word": "desert",
                      "after": "",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "Read the next line. Which place has just sand?",
                      "hintAudio": "h_chant_desert",
                      "near": {
                        "fields": {
                          "misconception": "ERR_DESERT_AS_FIELD",
                          "hint": "Grass grows in fields. Which place has just sand?",
                          "hintAudio": "h_chant_desert_fields"
                        },
                        "land": {
                          "misconception": "ERR_DESERT_AS_LAND",
                          "hint": "Land can be green. Which word tells you about sand?",
                          "hintAudio": "h_chant_desert_land"
                        }
                      }
                    },
                    "in the east."
                  ],
                  [
                    "There is just sand."
                  ],
                  [
                    "No forest or lake, no hill or cave."
                  ],
                  [
                    "Nothing grows on that",
                    {
                      "id": "land",
                      "art": "land",
                      "word": "land",
                      "after": ".",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "It is the ground, not the sea. Which short word is it?",
                      "hintAudio": "h_chant_land",
                      "near": {
                        "desert": {
                          "misconception": "ERR_LAND_AS_DESERT",
                          "hint": "You used that word in line one. Which short word means any dry ground?",
                          "hintAudio": "h_chant_land_desert"
                        }
                      }
                    }
                  ]
                ]
              },
              {
                "audio": "chant_v6",
                "lines": [
                  [
                    "Over in the west,"
                  ],
                  [
                    "I can see lots of",
                    {
                      "id": "fields",
                      "art": "field",
                      "word": "fields",
                      "after": "",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "The line says lots of. Is it one place or many?",
                      "hintAudio": "h_chant_fields",
                      "near": {
                        "countryside": {
                          "misconception": "ERR_FIELD_COUNTRYSIDE_SWAP",
                          "hint": "The line says lots of. Which word ends in s?",
                          "hintAudio": "h_chant_fields_countryside"
                        }
                      }
                    },
                    "there."
                  ],
                  [
                    "It’s the green",
                    {
                      "id": "countryside",
                      "art": "countryside",
                      "word": "countryside",
                      "after": ",",
                      "misconception": "ERR_CHANT_OTHER_PLACE",
                      "hint": "It is wide and far from the city. Which word is it?",
                      "hintAudio": "h_chant_countryside",
                      "near": {
                        "fields": {
                          "misconception": "ERR_FIELD_COUNTRYSIDE_SWAP",
                          "hint": "The line says it’s. Is that one place or many?",
                          "hintAudio": "h_chant_countryside_fields"
                        },
                        "land": {
                          "misconception": "ERR_COUNTRYSIDE_AS_LAND",
                          "hint": "It is green and far from the city. Which longer word says that?",
                          "hintAudio": "h_chant_countryside_land"
                        }
                      }
                    }
                  ],
                  [
                    "a place we can enjoy and share."
                  ]
                ]
              }
            ]
          }
        ],
        "guideAudio": "chant_along_guide"
      },
      {
        "id": "scr_write_island",
        "type": "check",
        "stage_id": "stage_4_practice",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O2",
        "badge": "Write",
        "title": "Write it: the south",
        "cue": "Type the missing word.",
        "guideIntro": "Look at the picture, then type the missing word. One letter in it is quiet.",
        "image": "assets/island.jpg",
        "imageAlt": "A small green place in the middle of blue sea water.",
        "item": {
          "kind": "type",
          "full": "In the south there is an island.",
          "before": "In the south there is an",
          "after": ".",
          "answer": "island",
          "feedback": "Yes. You remembered the quiet s.",
          "hint": "Say the word in two parts. The second part is land. What is before it?",
          "hintAudio": "h_write_island_any",
          "modelAudio": "m_island",
          "wrong": [
            {
              "text": "iland",
              "misconception": "ERR_SILENT_S",
              "hint": "One letter is quiet. Which letter don’t you hear?",
              "hintAudio": "h_write_island_1"
            },
            {
              "text": "ailand",
              "misconception": "ERR_SPELL_AS_HEARD",
              "hint": "You wrote what you hear. The word starts with only one vowel. Which one?",
              "hintAudio": "h_write_island_2"
            },
            {
              "text": "aisland",
              "misconception": "ERR_SPELL_AS_HEARD",
              "hint": "Look at the start. It has only one vowel. Which one?",
              "hintAudio": "h_write_island_3"
            },
            {
              "text": "islnd",
              "misconception": "ERR_VOWEL_OMITTED",
              "hint": "Say the second part slowly. Which vowel is missing?",
              "hintAudio": "h_write_island_4"
            },
            {
              "text": "islan",
              "misconception": "ERR_FINAL_LETTER",
              "hint": "Say the end of the word. Which letter is missing?",
              "hintAudio": "h_write_island_5"
            },
            {
              "text": "islend",
              "misconception": "ERR_VOWEL_CHOICE",
              "hint": "Look at the second part. Can you see another place word in it?",
              "hintAudio": "h_write_island_6"
            }
          ]
        },
        "guideAudio": "write_island_guide"
      },
      {
        "id": "scr_write_fields",
        "type": "check",
        "stage_id": "stage_4_practice",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O2",
        "badge": "Write",
        "title": "Write it: the west",
        "cue": "Type the missing word.",
        "guideIntro": "Read the line and type the missing word. Look at the words just before it.",
        "image": "assets/field.jpg",
        "imageAlt": "Cows stand on flat green ground under a wide sky.",
        "item": {
          "kind": "type",
          "full": "I can see lots of fields there.",
          "before": "I can see lots of",
          "after": "there.",
          "answer": "fields",
          "feedback": "Yes. Lots of them, so it ends in s.",
          "hint": "Say the word slowly. It starts with f and it has a long vowel.",
          "hintAudio": "h_write_fields_any",
          "modelAudio": "m_field",
          "wrong": [
            {
              "text": "field",
              "misconception": "ERR_SINGULAR_AFTER_LOTS_OF",
              "hint": "Read lots of again. Is it one place or many?",
              "hintAudio": "h_write_fields_1"
            },
            {
              "text": "feilds",
              "misconception": "ERR_IE_ORDER",
              "hint": "Look at the two letters after f. Which one comes first?",
              "hintAudio": "h_write_fields_2"
            },
            {
              "text": "filds",
              "misconception": "ERR_VOWEL_OMITTED",
              "hint": "The sound is long. Which letter is missing after i?",
              "hintAudio": "h_write_fields_3"
            },
            {
              "text": "feild",
              "misconception": "ERR_IE_ORDER",
              "hint": "Look at the two letters after f. Which one comes first?",
              "hintAudio": "h_write_fields_4"
            },
            {
              "text": "fild",
              "misconception": "ERR_VOWEL_OMITTED",
              "hint": "The sound is long, and there are lots of them. Which two letters are missing?",
              "hintAudio": "h_write_fields_5"
            },
            {
              "text": "filed",
              "misconception": "ERR_LETTER_ORDER",
              "hint": "You have the right letters. Which letter comes just after i?",
              "hintAudio": "h_write_fields_6"
            },
            {
              "text": "fileds",
              "misconception": "ERR_LETTER_ORDER",
              "hint": "You have the right letters. Which letter comes just after i?",
              "hintAudio": "h_write_fields_7"
            },
            {
              "text": "feelds",
              "misconception": "ERR_SPELL_AS_HEARD",
              "hint": "You wrote what you hear. This word has two different vowels. Which ones?",
              "hintAudio": "h_write_fields_8"
            },
            {
              "text": "feeld",
              "misconception": "ERR_SPELL_AS_HEARD",
              "hint": "You wrote what you hear. This word has two different vowels. Which ones?",
              "hintAudio": "h_write_fields_9"
            },
            {
              "text": "felds",
              "misconception": "ERR_VOWEL_OMITTED",
              "hint": "The sound is long. Which letter is missing before e?",
              "hintAudio": "h_write_fields_10"
            }
          ]
        },
        "guideAudio": "write_fields_guide"
      },
      {
        "id": "scr_write_desert",
        "type": "check",
        "stage_id": "stage_4_practice",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O2",
        "badge": "Write",
        "title": "Write it: the east",
        "cue": "Type the missing word.",
        "guideIntro": "Look at the picture and type the missing word. Think about how many times you write s.",
        "image": "assets/desert.jpg",
        "imageAlt": "Brown and orange ground in soft waves under a clear sky.",
        "item": {
          "kind": "type",
          "full": "Look at the desert in the east.",
          "before": "Look at the",
          "after": "in the east.",
          "answer": "desert",
          "feedback": "Yes. One s for the hot place.",
          "hint": "Say the word in two parts. Write one part, then the other.",
          "hintAudio": "h_write_desert_any",
          "modelAudio": "m_desert",
          "wrong": [
            {
              "text": "dessert",
              "misconception": "ERR_DESERT_DESSERT",
              "hint": "You can eat this word! How many times did you write s?",
              "hintAudio": "h_write_desert_1"
            },
            {
              "text": "desrt",
              "misconception": "ERR_VOWEL_OMITTED",
              "hint": "Say it slowly. Which vowel is missing before r?",
              "hintAudio": "h_write_desert_2"
            },
            {
              "text": "dezert",
              "misconception": "ERR_SPELL_AS_HEARD",
              "hint": "You hear z, but we write another letter. Which one?",
              "hintAudio": "h_write_desert_3"
            },
            {
              "text": "disert",
              "misconception": "ERR_VOWEL_CHOICE",
              "hint": "Listen to the first part. Is the vowel like bed or like big?",
              "hintAudio": "h_write_desert_4"
            },
            {
              "text": "desart",
              "misconception": "ERR_VOWEL_CHOICE",
              "hint": "Look at the second part. The vowel is the same as in the first part.",
              "hintAudio": "h_write_desert_5"
            },
            {
              "text": "desirt",
              "misconception": "ERR_VOWEL_CHOICE",
              "hint": "Look at the second part. The vowel is the same as in the first part.",
              "hintAudio": "h_write_desert_6"
            }
          ]
        },
        "guideAudio": "write_desert_guide"
      },
      {
        "id": "scr_draw_guess",
        "type": "draw_guess",
        "stage_id": "stage_5_use",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O4",
        "badge": "Guess",
        "title": "Draw and guess",
        "cue": "Build a question to guess the drawing.",
        "guideIntro": "Your friend is drawing a place. Build a question, tap Ask, and guess what it is.",
        "friendSays": "Guess what I’m drawing.",
        "friendNo": "No, it isn’t. Guess again.",
        "friendYes": "Yes, it is!",
        "friendAudio": [
          "dg_guess",
          "dg_no",
          "dg_yes"
        ],
        "hints": {
          "ERR_DO_FOR_BE": {
            "text": "Think of the answer: Yes, it is. Which word do you hear in it?",
            "audio": "h_dg_1"
          },
          "ERR_STATEMENT_AS_QUESTION": {
            "text": "You are asking, not telling. Which word starts your question?",
            "audio": "h_dg_2"
          },
          "ERR_MISSING_ARTICLE": {
            "text": "It is one place. Which small word comes before it?",
            "audio": "h_dg_3"
          },
          "ERR_A_BEFORE_VOWEL": {
            "text": "Listen to the first sound of the place. Is it a vowel sound?",
            "audio": "h_dg_4"
          },
          "ERR_AN_BEFORE_CONSONANT": {
            "text": "Say the two words together. Do they sound easy to say?",
            "audio": "h_dg_5"
          },
          "ERR_TWO_ARTICLES": {
            "text": "You used a and an. Which one does this place need?",
            "audio": "h_dg_8"
          },
          "ERR_EXTRA_WORD": {
            "text": "Your question has one word too many. Which word can go?",
            "audio": "h_dg_9"
          },
          "ERR_INCOMPLETE": {
            "text": "Your question needs one more word. What is missing?",
            "audio": "h_dg_6"
          },
          "ERR_WORD_ORDER": {
            "text": "You have the right words. Which one comes first, second, and third?",
            "audio": "h_dg_7"
          }
        },
        "rounds": [
          {
            "place": "mountain",
            "guesses": [
              "hill",
              "waterfall",
              "mountain"
            ],
            "right": "You asked: Is it a mountain? There is snow on the top."
          },
          {
            "place": "island",
            "guesses": [
              "lake",
              "island",
              "waterfall"
            ],
            "right": "You asked: Is it an island? The sea is on every side."
          },
          {
            "place": "cave",
            "guesses": [
              "cave",
              "forest",
              "hill"
            ],
            "right": "You asked: Is it a cave? It is dark inside."
          }
        ],
        "guideAudio": "draw_guess_guide"
      },
      {
        "id": "scr_my_place",
        "type": "my_place",
        "stage_id": "stage_5_use",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "About you",
        "title": "Which places do you like?",
        "cue": "Choose a place you like visiting.",
        "guideIntro": "Which places in nature do you like visiting? Choose one, listen to your sentence, and say it.",
        "frame": "I like visiting the",
        "places": [
          {
            "id": "mountain",
            "line": "I like visiting the mountain.",
            "audio": "like_mountain"
          },
          {
            "id": "desert",
            "line": "I like visiting the desert.",
            "audio": "like_desert"
          },
          {
            "id": "forest",
            "line": "I like visiting the forest.",
            "audio": "like_forest"
          },
          {
            "id": "lake",
            "line": "I like visiting the lake.",
            "audio": "like_lake"
          },
          {
            "id": "island",
            "line": "I like visiting the island.",
            "audio": "like_island"
          },
          {
            "id": "countryside",
            "line": "I like visiting the countryside.",
            "audio": "like_countryside"
          }
        ],
        "guideAudio": "my_place_guide"
      },
      {
        "id": "scr_value",
        "type": "value",
        "stage_id": "stage_6_values",
        "pathType": "core",
        "objective_id": "TG1.U5.VOCAB.A1",
        "badge": "Our places",
        "title": "A place we share",
        "cue": "Choose one thing you do in nature.",
        "guideIntro": "Nature is a place we can enjoy and share. Choose one thing you do to take care of it.",
        "image": "assets/value_picnic.jpg",
        "imageAlt": "A clean wooden table and a green bin beside a lake.",
        "quote": "A place we can enjoy and share.",
        "quoteAudio": "value_quote",
        "praise": "Thank you!",
        "choices": [
          {
            "id": "trash",
            "title": "I take my trash with me.",
            "tag": "You care",
            "response": "The next family finds a clean place."
          },
          {
            "id": "flowers",
            "title": "I leave the flowers there.",
            "tag": "You share",
            "response": "Everyone can enjoy them after you."
          },
          {
            "id": "path",
            "title": "I walk on the path.",
            "tag": "You are careful",
            "response": "The small plants beside it can grow."
          }
        ],
        "guideAudio": "value_guide"
      },
      {
        "id": "scr_mast_1",
        "type": "mcq",
        "stage_id": "stage_7_mastery",
        "pathType": "mastery",
        "isMastery": true,
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Final Check",
        "title": "Name the place",
        "cue": "Look at the picture and choose its name.",
        "guideIntro": "Now show what you know. Look at the picture and choose its name. You have one try.",
        "image": "assets/hill.jpg",
        "prompt": "What is this place?",
        "promptAudio": "ask_what_place",
        "maxAttempts": 1,
        "options": [
          {
            "text": "It is a hill.",
            "isCorrect": true
          },
          {
            "text": "It is a mountain.",
            "isCorrect": false,
            "misconception": "ERR_HILL_AS_MOUNTAIN"
          },
          {
            "text": "It is a field.",
            "isCorrect": false,
            "misconception": "ERR_HILL_AS_FIELD"
          }
        ],
        "guideAudio": "mast_1_guide"
      },
      {
        "id": "scr_mast_2",
        "type": "mcq",
        "stage_id": "stage_7_mastery",
        "pathType": "mastery",
        "isMastery": true,
        "objective_id": "TG1.U5.VOCAB.O1",
        "badge": "Final Check",
        "title": "Which place fits?",
        "cue": "Read the sentence and choose the missing word.",
        "guideIntro": "Read both sentences and choose the word that fits.",
        "prompt": "The boat stopped. We got off on a small ___ in the sea.",
        "promptAudio": "ask_mast_2",
        "maxAttempts": 1,
        "options": [
          {
            "text": "island",
            "isCorrect": true
          },
          {
            "text": "lake",
            "isCorrect": false,
            "misconception": "ERR_ISLAND_LAKE_SWAP"
          },
          {
            "text": "cave",
            "isCorrect": false,
            "misconception": "ERR_ISLAND_AS_CAVE"
          }
        ],
        "guideAudio": "mast_2_guide"
      },
      {
        "id": "scr_mast_3",
        "type": "check",
        "stage_id": "stage_7_mastery",
        "pathType": "mastery",
        "isMastery": true,
        "objective_id": "TG1.U5.VOCAB.O2",
        "badge": "Final Check",
        "title": "Write the place",
        "cue": "Type the missing word.",
        "guideIntro": "Read the sentence and type the missing word. Check your spelling before you finish.",
        "item": {
          "kind": "type",
          "full": "It is hot, and there is just sand in the desert.",
          "before": "It is hot, and there is just sand in the",
          "after": ".",
          "answer": "desert",
          "wrong": [
            {
              "text": "dessert",
              "misconception": "ERR_DESERT_DESSERT"
            },
            {
              "text": "desrt",
              "misconception": "ERR_VOWEL_OMITTED"
            },
            {
              "text": "dezert",
              "misconception": "ERR_SPELL_AS_HEARD"
            }
          ]
        },
        "guideAudio": "mast_3_guide"
      },
      {
        "id": "scr_mast_4",
        "type": "place_map",
        "stage_id": "stage_7_mastery",
        "pathType": "mastery",
        "isMastery": true,
        "objective_id": "TG1.U5.VOCAB.O3",
        "badge": "Final Check",
        "title": "A new map",
        "cue": "Drag each place to its part of the map.",
        "guideIntro": "Here is a new text and a new map. Drag each place to its part of the map, and then save your map.",
        "places": [
          {
            "id": "lake",
            "label": "lake",
            "art": "lake",
            "zone": "west"
          },
          {
            "id": "hill",
            "label": "hill",
            "art": "hill",
            "zone": "south"
          },
          {
            "id": "cave",
            "label": "cave",
            "art": "cave",
            "zone": "east"
          }
        ],
        "rounds": [
          {
            "verses": [
              {
                "audio": "mast_map",
                "lines": [
                  "In the west there is a big lake.",
                  "There is a green hill in the south.",
                  "Go to the east and you can see a cave."
                ]
              }
            ],
            "tiles": [
              "cave",
              "lake",
              "hill"
            ]
          }
        ],
        "guideAudio": "mast_4_guide"
      },
      {
        "id": "scr_mast_5",
        "type": "check",
        "stage_id": "stage_7_mastery",
        "pathType": "mastery",
        "isMastery": true,
        "objective_id": "TG1.U5.VOCAB.O4",
        "badge": "Final Check",
        "title": "Ask your friend",
        "cue": "Build the question to guess the place.",
        "guideIntro": "Look at your guess, and build your question. Two of the words do not belong.",
        "prompt": "Your guess: island. Ask your friend.",
        "item": {
          "kind": "build",
          "full": "Is it an island?",
          "tiles": [
            "an",
            "island?",
            "Does",
            "it",
            "a",
            "Is"
          ],
          "target": [
            "Is",
            "it",
            "an",
            "island?"
          ],
          "traps": {
            "Does": "ERR_DO_FOR_BE",
            "a": "ERR_A_BEFORE_VOWEL"
          }
        },
        "guideAudio": "mast_5_guide"
      },
      {
        "id": "scr_mastery_gate",
        "type": "mastery_gate",
        "stage_id": "stage_7_mastery",
        "pathType": "mastery",
        "badge": "Final Check",
        "title": "Ready for your next step?",
        "cue": "Tap Check My Mission to see your next step.",
        "guideIntro": "You finished the final check. Tap Check My Mission to see your next step.",
        "passThreshold": 4,
        "passAudio": "gate_pass",
        "remedialAudio": "gate_review",
        "text": {
          "intro": "You answered every question. Tap the button to see your next step.",
          "passTitle": "Fantastic!",
          "passBody": "You know your places in nature. Tap Continue.",
          "almostTitle": "Almost there!",
          "almostBody": "Let’s look at the key ideas together, and then try again."
        },
        "guideAudio": "mastery_gate_guide"
      },
      {
        "id": "scr_mastery_remedial",
        "type": "mastery_remedial",
        "stage_id": "stage_7_mastery",
        "pathType": "remedial",
        "dynamicOnly": true,
        "badge": "Step-by-Step Review",
        "title": "Four keys to help you",
        "cue": "Read the four keys, then tap the button.",
        "guideIntro": "Read the four keys slowly. Each key helps you with one thing. Then tap the button.",
        "text": {
          "ready": "I read the keys",
          "readyDone": "Ready! Tap Continue"
        },
        "steps": [
          {
            "num": 1,
            "cls": "",
            "title": "Look for one big clue",
            "detail": "Water, sand, rock, grass, or trees? High or low? The clue tells you the place."
          },
          {
            "num": 2,
            "cls": "",
            "title": "Say it, then write it",
            "detail": "Say each part of the word slowly. Write one part, and then write the next one."
          },
          {
            "num": 3,
            "cls": "",
            "title": "Find the direction word",
            "detail": "Read one sentence at a time. Put your finger on north, south, east, or west."
          },
          {
            "num": 4,
            "cls": "",
            "title": "Ask with Is it",
            "detail": "Is it a cave? Is it a mountain? Start with Is, and keep the small word before the place."
          }
        ],
        "guideAudio": "mastery_remedial_guide"
      },
      {
        "id": "scr_mastery_recheck",
        "type": "mastery_recheck",
        "stage_id": "stage_7_mastery",
        "pathType": "remedial",
        "dynamicOnly": true,
        "badge": "Second Check",
        "title": "One more check",
        "cue": "Choose the right answer.",
        "guideIntro": "Here is one more check. Think of the keys, and choose the right answer.",
        "passAudio": "recheck_pass",
        "notYetAudio": "recheck_not_yet",
        "text": {
          "pass": "Well done! The keys helped you.",
          "notYet": "Good try. You worked hard today."
        },
        "objective_id": "TG1.U5.VOCAB.O1",
        "prompt": "We walked into a dark place in the rock. It was a ___.",
        "options": [
          {
            "text": "cave",
            "isCorrect": true
          },
          {
            "text": "field",
            "isCorrect": false,
            "misconception": "ERR_CAVE_AS_FIELD"
          },
          {
            "text": "lake",
            "isCorrect": false,
            "misconception": "ERR_CAVE_AS_LAKE"
          }
        ],
        "guideAudio": "mastery_recheck_guide"
      },
      {
        "id": "scr_finale",
        "type": "finale",
        "stage_id": "stage_7_mastery",
        "pathType": "mastery",
        "badge": "Mission Complete",
        "title": "You finished the tour",
        "guideIntro": "You finished the tour! You can name places in nature, write them, find them on a map, and ask about them. Now open your Workbook.",
        "notYetAudio": "finale_keep_going",
        "canDoSummary": [
          "I can name places in nature.",
          "I can write their names.",
          "I can find them on a map.",
          "I can ask: Is it a lake?"
        ],
        "workbook": {
          "label": "Next:",
          "book": "your Workbook",
          "task": "at pages 172 and 173."
        },
        "guideAudio": "finale_guide"
      }
    ],
    "recheckBank": {
      "TG1.U5.VOCAB.O1": {
        "objective_id": "TG1.U5.VOCAB.O1",
        "prompt": "We walked into a dark place in the rock. It was a ___.",
        "options": [
          {
            "text": "cave",
            "isCorrect": true
          },
          {
            "text": "field",
            "isCorrect": false,
            "misconception": "ERR_CAVE_AS_FIELD"
          },
          {
            "text": "lake",
            "isCorrect": false,
            "misconception": "ERR_CAVE_AS_LAKE"
          }
        ]
      },
      "TG1.U5.VOCAB.O2": {
        "objective_id": "TG1.U5.VOCAB.O2",
        "prompt": "Which spelling is right? We walked across a green ___.",
        "options": [
          {
            "text": "field",
            "isCorrect": true
          },
          {
            "text": "feild",
            "isCorrect": false,
            "misconception": "ERR_IE_ORDER"
          },
          {
            "text": "fild",
            "isCorrect": false,
            "misconception": "ERR_VOWEL_OMITTED"
          }
        ]
      },
      "TG1.U5.VOCAB.O3": {
        "objective_id": "TG1.U5.VOCAB.O3",
        "prompt": "In the west there is a forest. The desert is in the north. Where is the desert?",
        "options": [
          {
            "text": "In the north",
            "isCorrect": true
          },
          {
            "text": "In the west",
            "isCorrect": false,
            "misconception": "ERR_DIRECTION_NEAR_WORD"
          },
          {
            "text": "In the south",
            "isCorrect": false,
            "misconception": "ERR_DIRECTION_OPPOSITE"
          }
        ]
      },
      "TG1.U5.VOCAB.O4": {
        "objective_id": "TG1.U5.VOCAB.O4",
        "prompt": "Which question is right?",
        "options": [
          {
            "text": "Is it a lake?",
            "isCorrect": true
          },
          {
            "text": "It is a lake?",
            "isCorrect": false,
            "misconception": "ERR_STATEMENT_AS_QUESTION"
          },
          {
            "text": "Is it lake?",
            "isCorrect": false,
            "misconception": "ERR_MISSING_ARTICLE"
          }
        ]
      }
    }
  };
})(window);
