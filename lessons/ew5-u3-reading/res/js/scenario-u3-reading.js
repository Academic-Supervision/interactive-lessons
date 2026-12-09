/**
 * Scenario Config: EW5 Unit 3 Reading — "Building for Travel" 3D Diorama
 * Uses simple Grade 5 vocabulary + voice-synced visual cues.
 */
(function (global) {
  'use strict';

  global.SIM_SCENARIO_U3_READING = {
    id: 'ew5-u3-reading-3d',
    goalLabel: 'Target: Under 1 hour',
    audioBasePath: 'audio/',
    introAudioId: 'sim_intro',
    initialObservation: 'Tap High Mountain and Wide Sea on the 3D map to pick your route, then tap Test route.',

    // Exact waveform-timed highlights + guided 3D camera choreography for Sulafat's sim_intro.mp3 (15.50s)
    audioCues: {
      sim_intro: [
        // 3.44s–4.40s: "Town A" -> pan & focus on Town A
        { at: 3.44, end: 4.58, target: 'townA', camPos: [-23.0, 14.5, 25.0], camTarget: [-20.5, 1.4, 1.0] },
        // 4.64s–5.60s: "and Town B" -> sweep smoothly across to Town B
        { at: 4.64, end: 5.95, target: 'townB', camPos: [23.0, 14.5, 25.0], camTarget: [20.5, 1.4, 1.0] },
        // 6.08s–8.75s: "need a route under one hour." -> pull back to wide overview + goal pulse
        { at: 6.05, end: 8.75, target: 'goal', camPos: [0.0, 20.0, 42.5], camTarget: [0.0, 1.1, 0.4] },
        // 8.80s–11.20s: "Choose how to cross the mountain" -> rotate vertically upward over High Mountain!
        { at: 8.80, end: 11.20, target: 'mountain', camPos: [-10.0, 33.5, 17.5], camTarget: [-9.5, 1.2, -1.2] },
        // 11.20s–13.30s: "and the wide sea bay," -> glide vertically over the Wide Sea!
        { at: 11.20, end: 13.30, target: 'bay', camPos: [7.5, 32.5, 19.0], camTarget: [6.5, 0.6, 1.0] },
        // 13.35s–15.50s: "then tap Test route!" -> return smoothly to Hero Diorama + pulse Test route
        { at: 13.35, end: 15.50, target: 'runBtn', camPos: [0.0, 20.0, 42.5], camTarget: [0.0, 1.1, 0.4] }
      ]
    },

    barriers: [
      {
        id: 'mountain',
        shortTitle: '1. High Mountain',
        title: 'How will you cross the High Mountain?',
        defaultChoice: 'road',
        choices: [
          { id: 'road', label: 'Mountain road' },
          { id: 'tunnel', label: 'Tunnel' }
        ]
      },
      {
        id: 'bay',
        shortTitle: '2. Wide Sea',
        title: 'How will you cross the Wide Sea?',
        defaultChoice: 'ferry',
        choices: [
          { id: 'ferry', label: 'Boat' },
          { id: 'beam', label: 'Beam bridge' },
          { id: 'suspension', label: 'Suspension bridge' }
        ]
      }
    ],

    evaluate(sel) {
      if (sel.bay === 'beam') {
        return {
          status: 'fail',
          seg1Mins: sel.mountain === 'tunnel' ? 20 : 120,
          seg2Mins: 0, totalMins: 0,
          seg1Speed: sel.mountain === 'tunnel' ? 95 : 25,
          seg2Speed: 40, avgSpeed: 0,
          liveNote1: sel.mountain === 'tunnel' ? 'Driving straight through the tunnel...' : 'Climbing slowly up the mountain road...',
          liveNote2: 'Testing the beam bridge across the wide sea...',
          coaching: 'Too wide for a beam bridge! A beam bridge only has piers at each end. Try a stronger bridge.',
          audioId: 'sim_beam_limit'
        };
      }
      if (sel.mountain === 'tunnel' && sel.bay === 'suspension') {
        return {
          status: 'success',
          seg1Mins: 20, seg2Mins: 25, totalMins: 45,
          seg1Speed: 95, seg2Speed: 90, avgSpeed: 92,
          liveNote1: 'Going straight through the mountain tunnel at 95 km/h...',
          liveNote2: 'Crossing the wide sea on strong steel cables...',
          coaching: 'Brilliant! A tunnel and a suspension bridge cut the journey to just 45 minutes.',
          audioId: 'sim_success'
        };
      }
      const seg1Mins = sel.mountain === 'tunnel' ? 20 : 125;
      const seg2Mins = sel.bay === 'suspension' ? 25 : 105;
      const totalMins = seg1Mins + seg2Mins;
      const slowPart = sel.mountain === 'road' && sel.bay === 'ferry'
        ? 'Both the mountain road and the boat were too slow.'
        : sel.mountain === 'road'
          ? 'The mountain road slowed the car down to 25 km/h.'
          : 'The boat across the wide sea took nearly two hours.';
      return {
        status: 'slow',
        seg1Mins, seg2Mins, totalMins,
        seg1Speed: sel.mountain === 'tunnel' ? 95 : 25,
        seg2Speed: sel.bay === 'suspension' ? 90 : 30,
        avgSpeed: sel.mountain === 'tunnel' ? 62 : sel.bay === 'suspension' ? 58 : 27,
        liveNote1: sel.mountain === 'tunnel' ? 'Driving straight through the tunnel...' : 'Climbing slowly up the mountain road...',
        liveNote2: sel.bay === 'suspension' ? 'Crossing smoothly on the suspension bridge...' : 'Crossing slowly by boat...',
        coaching: `Over 1 hour! ${slowPart} Tap that spot on the map and try a faster way.`,
        audioId: 'sim_too_slow'
      };
    }
  };
})(window);
