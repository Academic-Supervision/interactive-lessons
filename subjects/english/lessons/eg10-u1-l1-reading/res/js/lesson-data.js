/* EG10 Unit 1 Lesson 1 — Taking Pride in Our Beloved Egypt
   100% English · Passage U1.PRIDE verbatim · Approved Step 1 Plan + Locked Step 2 Updates */
window.LESSON_DATA = {
  id: 'eg10-u1-l1-reading',
  course: 'EG10 · First Secondary (Term 1)',
  unit: "Unit 1: Egypt's Heritage — Lesson 1 (Reading, SB p. 12)",
  title: 'Taking Pride in Our Beloved Egypt',

  objectives: [
    { id: 'O1', title: 'Main Idea (Gist & Paragraph Headings)', type: 'cognitive' },
    { id: 'O2', title: 'Specific Detail (Scanning & Evidence)', type: 'cognitive' },
    { id: 'O3', title: 'Meaning from Context & Collocations', type: 'cognitive' },
    { id: 'O4', title: "Inference & Writer's Purpose", type: 'cognitive' },
    { id: 'A1', title: 'Values & Civic Action (Protecting Heritage)', type: 'affective' }
  ],

  noroPraise: ['noro_praise_1', 'noro_praise_2', 'noro_praise_3', 'noro_praise_4'],

  passage: {
    id: 'U1.PRIDE',
    title: 'Taking Pride in Our Beloved Egypt',
    titleAudio: 'pass_title',
    paragraphs: [
      {
        num: 1,
        audio: 'pass_p1',
        sentences: [
          'Egypt is a land with a heart that has been beating for thousands of years.',
          'We are proud to call it our home.',
          'It is a place where the past and the present meet in harmony.'
        ]
      },
      {
        num: 2,
        audio: 'pass_p2',
        sentences: [
          'Egypt has always played an important role in the world.',
          'Our ancestors built one of the greatest civilizations in history.',
          'They gave the world knowledge in writing, mathematics, and medicine.',
          'The hieroglyphs carved into temple walls were not just beautiful art; they were a way to record history.',
          'The Library of Alexandria once gathered knowledge from all over the world, making Egypt a center of learning.'
        ],
        afterImage: {
          src: 'img/img_nile_feluccas.jpg',
          alt: 'Traditional wooden feluccas sailing on the Nile River in Egypt',
          caption: 'Real photograph: Traditional feluccas on the Nile River (Wikimedia Commons, CC BY 3.0).'
        },
        reconCard: {
          src: 'img/img_alexandria_recon.jpg',
          alt: 'Historical reconstruction illustration of the ancient Library of Alexandria interior',
          caption: 'Historical reconstruction illustration: The ancient Library of Alexandria (no photograph exists of the ancient building).'
        }
      },
      {
        num: 3,
        audio: 'pass_p3',
        sentences: [
          'Egypt was also a crossroads for trade.',
          'Merchants traveled along the Nile and across the deserts, carrying goods such as gold, spices, papyrus, and grain.',
          'Our land was a bridge where people met and exchanged ideas, making Egypt a source of inspiration for many civilizations.'
        ]
      },
      {
        num: 4,
        audio: 'pass_p4',
        sentences: [
          'Today, Egypt continues to grow.',
          'Our cities rise with modern buildings, while our historical monuments still stand with pride.',
          'We are building new roads, bridges, and neighborhoods that show the world our determination to progress.',
          'From the Pyramids of Giza to the Grand Egyptian Museum, we continue to honor our history while shaping our future.',
          'We take pride in our country, not only for its beauty, but also because we understand the sacrifices of our ancestors.'
        ],
        afterImage: {
          src: 'img/img_gem_pyramids.jpg',
          alt: 'The Grand Egyptian Museum entrance facade in Giza',
          caption: 'Real photograph: The Grand Egyptian Museum facade in Giza (Wikimedia Commons, Public domain).'
        }
      },
      {
        num: 5,
        audio: 'pass_p5',
        sentences: [
          'We work hard to make it greater for generations to come.',
          'Every citizen has a role to play — protecting our heritage, contributing to our economy, and sharing our culture with the world.'
        ]
      }
    ]
  },

  /* Popover glossary for all 5 blockers + 4 support words */
  glossary: {
    civilization: { word: 'civilization', forms: ['civilization', 'civilizations'], isBlocker: true, meaning: 'An advanced human society with its own culture, writing, and laws.', img: 'img/img_temple_hieroglyphs.jpg', wordAudio: 'v_civ_word', meanAudio: 'v_civ_mean' },
    crossroads: { word: 'crossroads', forms: ['crossroads'], isBlocker: true, meaning: 'A central place where different roads, routes, or cultures meet (singular even with -s).', img: 'img/img_crossroads_map.jpg', wordAudio: 'v_cross_word', meanAudio: 'v_cross_mean' },
    merchant: { word: 'merchant', forms: ['merchant', 'merchants'], isBlocker: true, meaning: 'A person whose job is buying and selling goods, often across long distances.', img: 'img/img_merchant_nile.jpg', wordAudio: 'v_merch_word', meanAudio: 'v_merch_mean' },
    monument: { word: 'monument', forms: ['monument', 'monuments'], isBlocker: true, meaning: 'An ancient building or statue built to honor a person or history.', img: 'img/img_pyramids_giza.jpg', wordAudio: 'v_mon_word', meanAudio: 'v_mon_mean' },
    heritage: { word: 'heritage', forms: ['heritage'], isBlocker: true, meaning: 'The traditions, monuments, and culture passed down from past generations.', img: 'img/img_temple_hieroglyphs.jpg', wordAudio: 'v_her_word', meanAudio: 'v_her_mean' },
    pride: { word: 'pride / proud', forms: ['pride', 'proud'], isBlocker: false, meaning: 'A deep feeling of satisfaction and respect for your country or achievements.', img: 'img/img_gem_pyramids.jpg', wordAudio: 'p_pride_word', meanAudio: 'p_pride_mean' },
    trade: { word: 'trade', forms: ['trade'], isBlocker: false, meaning: 'The activity of buying, selling, or exchanging goods between people or countries.', img: 'img/img_crossroads_map.jpg', wordAudio: 'p_trade_word', meanAudio: 'p_trade_mean' },
    neighborhood: { word: 'neighborhood', forms: ['neighborhood', 'neighborhoods'], isBlocker: false, meaning: 'A district or community area where people live within a town or city.', img: 'img/img_cairo_bridge.jpg', wordAudio: 'p_neigh_word', meanAudio: 'p_neigh_mean' },
    ancestors: { word: 'ancestors', forms: ['ancestors'], isBlocker: false, meaning: 'People in your family or nation who lived a very long time ago.', img: 'img/img_temple_hieroglyphs.jpg', wordAudio: 'p_anc_word', meanAudio: 'p_anc_mean' }
  },

  /* 5 Gated Pre-Teach Blockers (S02-S06) */
  blockers: [
    {
      screenId: 'S02', guideAudio: 'g_s02_v1', word: 'civilization', pos: 'noun',
      img: 'img/img_temple_hieroglyphs.jpg', imgAlt: 'Ancient Egyptian hieroglyphs carved into temple walls at Karnak',
      meaning: 'An advanced human society with its own culture, writing, and laws.',
      meanAudio: 'v_civ_mean', wordAudio: 'v_civ_word',
      syllables: ['civ', 'i', 'li', 'za', 'tion'],
      sounds: [
        { label: 'civilization', audio: 'v_civ_word', isCorrect: true },
        { label: 'city', audio: 'v_civ_snd_a', isCorrect: false },
        { label: 'celebration', audio: 'v_civ_snd_b', isCorrect: false }
      ],
      ccqAudio: 'v_civ_ccq',
      ccq: 'Does a civilization have organized writing, laws, and culture?',
      ccqOptions: [
        { label: 'Yes — it has writing, laws, and culture', isCorrect: true },
        { label: 'No — it means one ordinary person', isCorrect: false }
      ]
    },
    {
      screenId: 'S03', guideAudio: 'g_s03_v2', word: 'crossroads', pos: 'noun (singular)',
      img: 'img/img_crossroads_map.jpg', imgAlt: 'Illustrated map of trade routes meeting in ancient Egypt',
      meaning: 'A central place where different roads, routes, or cultures meet. Notice: "a crossroads" is singular even with -s!',
      meanAudio: 'v_cross_mean', wordAudio: 'v_cross_word',
      syllables: ['cross', 'roads'],
      sounds: [
        { label: 'crossroads', audio: 'v_cross_word', isCorrect: true },
        { label: 'roads', audio: 'v_cross_snd_a', isCorrect: false },
        { label: 'across', audio: 'v_cross_snd_b', isCorrect: false }
      ],
      ccqAudio: 'v_cross_ccq',
      ccq: 'In "Egypt was a crossroads for trade", is "a crossroads" singular?',
      ccqOptions: [
        { label: 'Yes — it takes "a" and stays singular with -s', isCorrect: true },
        { label: 'No — it is always plural', isCorrect: false }
      ]
    },
    {
      screenId: 'S04', guideAudio: 'g_s04_v3', word: 'merchant', pos: 'noun (person)',
      img: 'img/img_merchant_nile.jpg', imgAlt: 'Illustration of an ancient Egyptian merchant with spices, papyrus, and grain by the Nile',
      meaning: 'A person whose job is buying and selling goods, often across long distances (trap: merchandise = the goods).',
      meanAudio: 'v_merch_mean', wordAudio: 'v_merch_word',
      syllables: ['mer', 'chant'],
      sounds: [
        { label: 'merchant', audio: 'v_merch_word', isCorrect: true },
        { label: 'market', audio: 'v_merch_snd_a', isCorrect: false },
        { label: 'moment', audio: 'v_merch_snd_b', isCorrect: false }
      ],
      ccqAudio: 'v_merch_ccq',
      ccq: 'Is a merchant the person who trades, or the goods inside the boxes?',
      ccqOptions: [
        { label: 'The person who buys and sells goods', isCorrect: true },
        { label: 'The goods inside the boxes', isCorrect: false }
      ]
    },
    {
      screenId: 'S05', guideAudio: 'g_s05_v4', word: 'monument', pos: 'noun',
      img: 'img/img_pyramids_giza.jpg', imgAlt: 'The Great Pyramids of Giza in Egypt',
      meaning: 'An ancient building or statue built to honor a person or history.',
      meanAudio: 'v_mon_mean', wordAudio: 'v_mon_word',
      syllables: ['mon', 'u', 'ment'],
      sounds: [
        { label: 'monument', audio: 'v_mon_word', isCorrect: true },
        { label: 'mountain', audio: 'v_mon_snd_a', isCorrect: false },
        { label: 'moment', audio: 'v_mon_snd_b', isCorrect: false }
      ],
      ccqAudio: 'v_mon_ccq',
      ccq: 'Are the Pyramids of Giza historical monuments?',
      ccqOptions: [
        { label: 'Yes — they are iconic historical monuments', isCorrect: true },
        { label: 'No — monuments are only modern roads', isCorrect: false }
      ]
    },
    {
      screenId: 'S06', guideAudio: 'g_s06_v5', word: 'heritage', pos: 'noun (uncountable)',
      img: 'img/img_temple_hieroglyphs.jpg', imgAlt: 'Carved ancient Egyptian temple reliefs representing cultural heritage',
      meaning: 'The traditions, monuments, and culture passed down from past generations.',
      meanAudio: 'v_her_mean', wordAudio: 'v_her_word',
      syllables: ['her', 'i', 'tage'],
      sounds: [
        { label: 'heritage', audio: 'v_her_word', isCorrect: true },
        { label: 'history', audio: 'v_her_snd_a', isCorrect: false },
        { label: 'village', audio: 'v_her_snd_b', isCorrect: false }
      ],
      ccqAudio: 'v_her_ccq',
      ccq: "Does heritage belong to a whole nation's culture rather than just one person's bank account?",
      ccqOptions: [
        { label: "Yes — it is shared cultural heritage", isCorrect: true },
        { label: 'No — it only means personal money from a relative', isCorrect: false }
      ]
    }
  ],

  /* Documentary Video Bridge (S08b — between S08 and S09) */
  videoDoc: {
    src: 'video/vid_crossroads_doc.mp4',
    vtt: 'video/vid_crossroads_doc.vtt',
    checkpoints: [
      {
        id: 'cp1',
        pauseAt: 20.19,
        replayFrom: 0.0,
        question: 'Checkpoint 1: Which two natural routes did ancient Egyptian merchants use?',
        options: [
          { text: 'Along the Nile River and across the surrounding deserts', isCorrect: true },
          { text: 'Only across snow-covered mountains', isCorrect: false },
          { text: 'Only underground tunnels beneath cities', isCorrect: false }
        ],
        hint: 'Replay part 1 and listen for the two routes: water and sand.'
      },
      {
        id: 'cp2',
        pauseAt: 47.38,
        replayFrom: 20.99,
        question: 'Checkpoint 2: Besides goods like gold and spices, what did people exchange in Egypt?',
        options: [
          { text: 'Ideas, knowledge, and inspiration between civilizations', isCorrect: true },
          { text: 'Modern printed textbooks and smartphones', isCorrect: false },
          { text: 'Nothing — they only traded gold silently', isCorrect: false }
        ],
        hint: 'Replay part 2 and listen for what happened on the "bridge" where people met.'
      }
    ]
  },

  /* Guided Practice Questions */
  gp01: {
    id: 'GP-01', obj: 'O1',
    stem: 'Which sentence best summarizes the main idea of the whole passage?',
    options: [
      {
        text: "Egypt's glorious past, trade links, and modern progress inspire pride and a duty in every citizen.",
        isCorrect: true,
        feedback: "Correct. The passage moves from Egypt's ancient achievements (¶2) and role in trade (¶3) to today's modern projects (¶4) and ends with every citizen's duty (¶5), tying all five paragraphs together.",
        audio: 'fb_gp01_ok'
      },
      {
        text: 'Ancient Egyptian merchants traded gold, spices, and papyrus across the desert.',
        isCorrect: false,
        rootCause: 'missed_keyword',
        hint: 'That detail is true in paragraph 3, but check paragraphs 2, 4, and 5—does the whole text talk only about trade?',
        audio: 'fb_gp01_h1'
      },
      {
        text: 'Modern Egyptian buildings have completely replaced all historical monuments.',
        isCorrect: false,
        rootCause: 'misread_context',
        hint: 'Re-read paragraph 4 carefully: do modern buildings replace the monuments, or stand alongside them?',
        audio: 'fb_gp01_h2'
      }
    ]
  },

  gp02: {
    id: 'GP-02', obj: 'O1',
    headings: [
      { id: 'h1', text: 'A timeless homeland uniting past and present' },
      { id: 'h2', text: 'Ancient achievements in science, writing, and learning' },
      { id: 'h3', text: 'A meeting point for trade and ideas' },
      { id: 'h4', text: 'Modern development alongside historical pride' },
      { id: 'h5', text: "Every citizen's responsibility for the future" },
      { id: 'hd', text: 'How to build modern bridges and roads' }
    ],
    answers: { 1: 'h1', 2: 'h2', 3: 'h3', 4: 'h4', 5: 'h5' },
    distractorHint: 'Roads and bridges are only one example in paragraph 4, not the main idea of a whole paragraph.'
  },

  gp03: {
    id: 'GP-03', obj: 'O2',
    items: [
      {
        id: 'tf1',
        statement: 'Hieroglyphs on temple walls were created only as decoration.',
        answer: false,
        para: 2,
        evidenceIdx: 3,
        evidenceText: 'The hieroglyphs carved into temple walls were not just beautiful art; they were a way to record history.',
        rootCause: 'missed_keyword',
        hint: 'Check the words "not just" in paragraph 2—what else did hieroglyphs do besides being beautiful art?',
        hintAudio: 'fb_gp03_1h'
      },
      {
        id: 'tf2',
        statement: 'Merchants used both the Nile River and the deserts to transport goods.',
        answer: true,
        para: 3,
        evidenceIdx: 1,
        evidenceText: 'Merchants traveled along the Nile and across the deserts, carrying goods such as gold, spices, papyrus, and grain.',
        rootCause: 'misread_context',
        hint: 'Scan paragraph 3 for the word Merchants—which two routes did they travel?',
        hintAudio: 'fb_gp03_2h'
      },
      {
        id: 'tf3',
        statement: 'Egypt honors its history while building new roads, bridges, and neighborhoods.',
        answer: true,
        para: 4,
        evidenceIdx: 2,
        evidenceAltIdx: 3,
        evidenceText: 'We are building new roads, bridges, and neighborhoods that show the world our determination to progress. From the Pyramids of Giza to the Grand Egyptian Museum, we continue to honor our history while shaping our future.',
        rootCause: 'misread_context',
        hint: 'Look at paragraph 4: Egypt does both modern building and honoring history at the same time.',
        hintAudio: 'fb_gp03_3h'
      }
    ]
  },

  gp04: {
    id: 'GP-04', obj: 'O2',
    buckets: [
      { id: 'b1', title: 'Ancestors gave (¶2)' },
      { id: 'b2', title: 'Merchants carried (¶3)' },
      { id: 'b3', title: 'Egypt builds today (¶4)' },
      { id: 'trap', title: 'Not in the text (Trap)' }
    ],
    cards: [
      { id: 'c1', text: 'Knowledge in writing, mathematics, and medicine', bucket: 'b1' },
      { id: 'c2', text: 'Gold, spices, papyrus, and grain', bucket: 'b2' },
      { id: 'c3', text: 'New roads, bridges, and neighborhoods', bucket: 'b3' },
      { id: 'c4', text: 'Temple walls with carved hieroglyphs', bucket: 'b1' },
      { id: 'c5', text: 'Printed textbooks from Alexandria', bucket: 'trap', rootCause: 'misread_context', hint: 'Paragraph 2 says the Library gathered knowledge—it does not mention printed textbooks.' },
      { id: 'c6', text: 'Imported silk and modern cars', bucket: 'trap', rootCause: 'similar_words', hint: 'Check paragraphs 3 and 4: neither silk nor modern cars are listed in the passage.' }
    ]
  },

  gp05: [
    {
      id: 'GP-05a', obj: 'O4', spotlightPara: 3, spotlightSent: 2,
      stem: 'In paragraph 3, why does the writer call Egypt "a bridge"?',
      options: [
        {
          text: 'Because people from different places met there and shared ideas and goods.',
          isCorrect: true,
          feedback: 'Correct. Paragraph 3 states "Our land was a bridge where people met and exchanged ideas"—just as a bridge connects two sides, Egypt connected different cultures.',
          audio: 'fb_gp05a_ok'
        },
        {
          text: "Because ancient Egyptians built the world's longest stone bridges across the Nile.",
          isCorrect: false,
          rootCause: 'literal_translation',
          hint: 'Watch out for literal meaning! In paragraph 3, bridge is a metaphor—look at the clause right after it ("where people met...").',
          audio: 'fb_gp05a_h1'
        },
        {
          text: 'Because merchants could only cross the desert by walking over bridges.',
          isCorrect: false,
          rootCause: 'misread_context',
          hint: 'Re-read the sentence in paragraph 3: what happened on that "bridge"? People met and exchanged ideas.',
          audio: 'fb_gp05a_h2'
        }
      ]
    },
    {
      id: 'GP-05b', obj: 'O4', spotlightPara: 4, spotlightSent: 4,
      stem: "Which word best describes the writer's attitude toward Egypt throughout the passage?",
      options: [
        {
          text: 'Deeply proud and hopeful.',
          isCorrect: true,
          feedback: 'Correct. Phrases like "We are proud to call it our home" (¶1), "greatest civilizations" (¶2), and "make it greater for generations to come" (¶5) show pride in the past and hope for the future.',
          audio: 'fb_gp05b_ok'
        },
        {
          text: 'Doubtful and worried.',
          isCorrect: false,
          rootCause: 'misread_context',
          hint: "Check paragraphs 4 and 5: does the writer doubt Egypt's future, or express determination and pride?",
          audio: 'fb_gp05b_h1'
        },
        {
          text: 'Neutral and purely scientific.',
          isCorrect: false,
          rootCause: 'missed_keyword',
          hint: 'Look at words like beloved, proud, honor, and sacrifices—those are emotional, appreciative words, not neutral reporting.',
          audio: 'fb_gp05b_h2'
        }
      ]
    }
  ],

  gp06: [
    {
      id: 'GP-06a', obj: 'O3', targetWord: 'harmony',
      quote: '"It is a place where the past and the present meet in harmony." (¶1)',
      options: [
        { text: 'a peaceful, balanced combination without conflict', isCorrect: true },
        { text: 'a loud musical concert', isCorrect: false, rootCause: 'similar_words', hint: 'In music harmony means pleasant notes together, but here it describes how the past and the present fit together.' },
        { text: 'a sudden competition between old and new', isCorrect: false, rootCause: 'misread_context', hint: 'Look at "meet in..."—does the passage show conflict between past and present, or balance?' }
      ]
    },
    {
      id: 'GP-06b', obj: 'O3', targetWord: 'determination',
      quote: '"...new roads, bridges, and neighborhoods that show the world our determination to progress." (¶4)',
      options: [
        { text: 'strong will and firm decision to succeed', isCorrect: true },
        { text: 'hesitation and delay', isCorrect: false, rootCause: 'similar_words', hint: 'Building new roads, bridges, and neighborhoods shows action, not delay.' },
        { text: 'a written exam result', isCorrect: false, rootCause: 'literal_translation', hint: 'Check the words "to progress" right after determination—what quality drives a country to keep building?' }
      ]
    },
    {
      id: 'GP-06c', obj: 'O3', targetWord: 'sacrifices',
      quote: '"...because we understand the sacrifices of our ancestors." (¶4)',
      options: [
        { text: 'hard work and things given up for the good of future generations', isCorrect: true },
        { text: 'festivals and holiday celebrations', isCorrect: false, rootCause: 'misread_context', hint: "Think about why we respect our ancestors' effort—did they celebrate, or give up comfort and work hard for us?" },
        { text: 'ancient stone statues', isCorrect: false, rootCause: 'similar_words', hint: 'Statues are monuments; sacrifices refers to what people gave up or endured.' }
      ]
    },
    {
      id: 'GP-06d', obj: 'O3', targetWord: 'exchanged',
      quote: '"...where people met and exchanged ideas..." (¶3)',
      options: [
        { text: 'gave and received with one another', isCorrect: true },
        { text: 'kept secret from visitors', isCorrect: false, rootCause: 'missed_keyword', hint: 'When people meet at a crossroads, do they hide ideas or share them back and forth?' },
        { text: 'forgot over time', isCorrect: false, rootCause: 'similar_words', hint: 'Look at the result in the same sentence: "making Egypt a source of inspiration"—sharing ideas creates inspiration.' }
      ]
    }
  ],

  gp07: {
    id: 'GP-07', obj: 'O3',
    wordFamilies: [
      {
        root: 'PRIDE / PROUD',
        items: [
          'proud to + verb: "We are proud to call it our home."',
          'proud of + noun / -ing: "We are proud of our heritage."',
          'take pride in + noun: "We take pride in our country."'
        ]
      },
      {
        root: 'CIVILIZATION',
        items: [
          'civilization (n): an advanced society with culture and laws',
          'civilized (adj): cultured, well-developed, and polite',
          'civilian (n): an ordinary person not in the military (trap!)'
        ]
      },
      {
        root: 'HISTORY',
        items: [
          'history (n): past events and records',
          'historical (adj): related to history or past periods',
          'historic (adj): famous or decisive in history'
        ]
      }
    ],
    mnemonic: 'Ancestors come before; Descendants go down.',
    slots: [
      {
        id: 'GP-07a',
        sentence: 'We are proud ______ call Egypt our home.',
        options: [
          { text: 'to', isCorrect: true },
          { text: 'of', isCorrect: false, rootCause: 'literal_translation', hint: 'Use "proud of" before a noun or -ing, and "proud to" before a base verb (call).' },
          { text: 'in', isCorrect: false, rootCause: 'similar_words', hint: '"in" goes with "take pride in", not "proud ... call".' }
        ]
      },
      {
        id: 'GP-07b',
        sentence: "We take pride ______ our country's achievements.",
        options: [
          { text: 'in', isCorrect: true },
          { text: 'of', isCorrect: false, rootCause: 'similar_words', hint: 'Careful! We say "proud of", but "take pride in".' },
          { text: 'on', isCorrect: false, rootCause: 'literal_translation', hint: 'English uses "take pride in", not "on".' }
        ]
      },
      {
        id: 'GP-07c',
        sentence: 'Merchants sailed ______ the Nile and traveled ______ the deserts.',
        options: [
          { text: 'along / across', isCorrect: true },
          { text: 'across / along', isCorrect: false, rootCause: 'misread_context', hint: 'Boats move along the length of a river and caravans move across a wide desert.' },
          { text: 'in / on', isCorrect: false, rootCause: 'literal_translation', hint: 'Check paragraph 3 for the exact prepositions with the Nile and the deserts.' }
        ]
      }
    ]
  },

  gp08: {
    id: 'GP-08', obj: 'A1',
    stem: "Based on paragraph 5, which action best shows a young citizen protecting Egypt's heritage?",
    options: [
      {
        text: 'Keeping historical sites clean and sharing accurate stories about them with visitors.',
        isCorrect: true,
        feedback: 'Well chosen! Paragraph 5 says every citizen has a role to play—protecting our heritage and sharing our culture with the world.',
        audio: 'fb_gp08_ok'
      },
      {
        text: 'Leaving all responsibility to historians while ignoring local monuments.',
        isCorrect: false,
        rootCause: 'misread_context',
        hint: 'Paragraph 5 says "Every citizen has a role to play"—that includes students!',
        audio: 'fb_gp08_h'
      },
      {
        text: 'Carving your name onto an old temple wall to be remembered.',
        isCorrect: false,
        rootCause: 'missed_keyword',
        hint: 'Carving on a monument damages our heritage instead of protecting it.',
        audio: 'fb_gp08_h'
      }
    ]
  },

  /* Mastery Check (S16 — 8 Exam-Style Items, 4 options, no hints, 1 attempt) */
  masteryItems: [
    {
      id: 'MC-01', obj: 'O1', format: 'choose',
      stem: 'What is the main purpose of the passage "Taking Pride in Our Beloved Egypt"?',
      options: [
        { text: "To show how Egypt's rich heritage and modern achievements inspire national pride and civic duty.", isCorrect: true },
        { text: 'To compare ancient Egyptian medicine with modern hospital equipment.', isCorrect: false, rootCause: 'missed_keyword' },
        { text: 'To explain why merchants stopped using the Nile River for trade.', isCorrect: false, rootCause: 'misread_context' },
        { text: 'To describe the architectural design of the Library of Alexandria in detail.', isCorrect: false, rootCause: 'missed_keyword' }
      ]
    },
    {
      id: 'MC-02', obj: 'O2', format: 'choose',
      stem: 'According to paragraph 2, why did Egypt become a center of learning in the ancient world?',
      options: [
        { text: 'Because the Library of Alexandria collected knowledge from around the world.', isCorrect: true },
        { text: 'Because merchants sold papyrus and spices inside temple walls.', isCorrect: false, rootCause: 'misread_context' },
        { text: 'Because modern buildings were constructed around the Pyramids.', isCorrect: false, rootCause: 'similar_words' },
        { text: 'Because hieroglyphs were used only as decorative paintings.', isCorrect: false, rootCause: 'missed_keyword' }
      ]
    },
    {
      id: 'MC-03', obj: 'O3', format: 'choose',
      stem: 'In the ancient world, every ______ who traveled along the Nile carried valuable goods such as gold and spices.',
      options: [
        { text: 'merchant', isCorrect: true },
        { text: 'merchandise', isCorrect: false, rootCause: 'similar_words' },
        { text: 'civilian', isCorrect: false, rootCause: 'similar_words' },
        { text: 'monument', isCorrect: false, rootCause: 'similar_words' }
      ]
    },
    {
      id: 'MC-04', obj: 'O3', format: 'choose',
      stem: 'Because of its unique location, ancient Egypt was ______ for trade where cultures met and shared ideas.',
      options: [
        { text: 'a crossroads', isCorrect: true },
        { text: 'crossroad', isCorrect: false, rootCause: 'literal_translation' },
        { text: 'an inheritance', isCorrect: false, rootCause: 'similar_words' },
        { text: 'a neighborhood', isCorrect: false, rootCause: 'misread_context' }
      ]
    },
    {
      id: 'MC-05', obj: 'O3', format: 'type',
      stem: 'Type the single word from the passage that completes the sentence: "Every citizen must help protect our cultural ______ so future generations can enjoy it."',
      answer: 'heritage',
      rootCauseOnTrap: { inheritance: 'similar_words', legacy: 'similar_words' },
      defaultRootCause: 'similar_words'
    },
    {
      id: 'MC-06', obj: 'O4', format: 'choose',
      stem: 'What can be inferred from the writer calling Egypt "a source of inspiration for many civilizations" (¶3)?',
      options: [
        { text: "Other cultures learned from Egypt's ideas, knowledge, and achievements.", isCorrect: true },
        { text: 'Egypt copied all of its writing and mathematics from neighboring countries.', isCorrect: false, rootCause: 'misread_context' },
        { text: 'Merchants only traveled to Egypt to look at desert scenery.', isCorrect: false, rootCause: 'literal_translation' },
        { text: 'Ancient civilizations refused to trade with Egyptian merchants.', isCorrect: false, rootCause: 'missed_keyword' }
      ]
    },
    {
      id: 'MC-07', obj: 'O3', format: 'build',
      stem: "Arrange the tiles to form an accurate sentence matching the passage's grammar and collocations (watch out for 1 distractor tile):",
      tiles: ['We', 'take pride in', 'our ancestors', 'who built', 'a great civilization.', 'take proud of'],
      answer: 'We take pride in our ancestors who built a great civilization.',
      defaultRootCause: 'literal_translation'
    },
    {
      id: 'MC-08', obj: 'A1', format: 'choose',
      stem: 'Which statement best reflects the message of the final paragraph?',
      options: [
        { text: 'Protecting heritage and contributing to society is a shared duty for every citizen.', isCorrect: true },
        { text: "Only government officials and museum guides can protect Egypt's culture.", isCorrect: false, rootCause: 'misread_context' },
        { text: 'Economic growth is more important than preserving historical heritage.', isCorrect: false, rootCause: 'missed_keyword' },
        { text: 'Future generations will no longer need to care for ancient monuments.', isCorrect: false, rootCause: 'misread_context' }
      ]
    }
  ],

  /* S17 Remedial Mini-Lessons — 100% English ONLY (Locked Step 2 Policy) */
  remediationModules: {
    vocab_colloc: {
      title: 'Repair Focus: Vocabulary Distinctions & Collocations (O3)',
      intro: 'Compare these high-frequency exam pairs carefully before retrying:',
      table: [
        ['merchant', 'The person who buys and sells goods', 'merchandise', 'The goods themselves (uncountable)'],
        ['civilization', 'An advanced society with culture, writing, and laws', 'civilian', 'An ordinary person not in the military'],
        ['heritage', 'Shared cultural traditions and monuments passed down', 'inheritance', 'Money or property received from a relative'],
        ['a crossroads', 'Singular noun keeping -s even after "a"', 'crossroad (incorrect)', 'Avoid dropping -s in "a crossroads for trade"']
      ],
      proTip: 'Check whether the sentence needs a PERSON (-ant / -ian) or a THING/CONCEPT (-ise / -tion / -age), and remember "a crossroads" always keeps its -s. Also pair "take pride in" (never "take proud of").',
      micro: {
        stem: 'Quick Check: Choose the right word: "The museum protects Egypt\'s priceless cultural ______."',
        options: [
          { text: 'heritage', isCorrect: true },
          { text: 'merchant', isCorrect: false },
          { text: 'civilian', isCorrect: false }
        ]
      }
    },
    gist_detail: {
      title: 'Repair Focus: Main Idea & Scanning Paragraphs (O1 / O2)',
      intro: 'See how all five paragraphs fit together from past greatness to future duty:',
      skeleton: [
        '¶1: Egypt is a timeless homeland where past and present meet in harmony.',
        '¶2: Ancient achievements — writing, math, medicine, hieroglyphs, Library of Alexandria.',
        '¶3: Crossroads for trade — merchants along the Nile and across deserts; bridge of ideas.',
        '¶4: Modern progress alongside monuments — roads, bridges, Pyramids, Grand Egyptian Museum.',
        '¶5: Every citizen has a role — protecting heritage, economy, and culture.'
      ],
      proTip: 'Never pick a main-idea option that covers only one detail from a single paragraph. For detail questions, scan for the exact noun in the question stem.',
      micro: {
        stem: 'Quick Check: Which paragraph tells us what ancient Egyptian merchants carried?',
        options: [
          { text: 'Paragraph 3', isCorrect: true },
          { text: 'Paragraph 2', isCorrect: false },
          { text: 'Paragraph 5', isCorrect: false }
        ]
      }
    },
    infer_values: {
      title: 'Repair Focus: Inference & Shared Civic Duty (O4 / A1)',
      intro: 'Use Claim → Evidence → Reasoning to connect metaphors and attitudes to the text:',
      skeleton: [
        'Metaphor ("bridge" / "source of inspiration"): Look right after the metaphor in ¶3—"where people met and exchanged ideas".',
        'Civic duty (¶5): "Every citizen has a role to play" means students, families, and leaders all share responsibility.'
      ],
      proTip: 'When a writer uses a metaphor like "bridge", look immediately after the word for what connects two sides.',
      micro: {
        stem: 'Quick Check: Why does the writer mention "every citizen" in paragraph 5?',
        options: [
          { text: 'To show everyone shares responsibility for heritage and society', isCorrect: true },
          { text: 'To say only adults or government officials can help', isCorrect: false }
        ]
      }
    }
  }
};
