// Gobble Escape — tuning constants. One place for every number that
// decides how the game feels, so balancing never means hunting
// through the physics code.
export const CFG = {
  width: 960,
  height: 540,
  groundY: 470,

  // Turkey physics
  gravity: 2100,
  jumpVel: -780,
  dashSpeed: 620, // burst speed while dashing
  dashTime: 0.45, // seconds a dash lasts
  dashCooldown: 2.2, // seconds between dashes

  // Run pacing
  baseSpeed: 250,
  maxSpeed: 540,
  speedRamp: 0.22, // extra px/s per metre travelled
  escapeDistance: 1000, // metres to the gate: escape and win
  startLives: 3,

  // The farmer behind you
  farmerStartGap: 170, // px behind the turkey
  farmerCatchGap: 26, // px: closer than this and you are caught
  farmerMaxGap: 420, // px: further than this and he gives up a little
  stumbleGain: 78, // px the farmer gains when you hit something
  cornPushback: 10, // px the farmer loses per corn kernel eaten
  hidePushback: 150, // px the farmer loses when you hide in a haystack
  searchEvery: 24, // seconds between the farmer's searching pauses
  searchTime: 2.2, // seconds a searching pause lasts

  // Scoring
  cornScore: 50,
  dodgeScore: 10, // clean jump over an obstacle
  hideScore: 100,
  stageBonus: 250, // reaching a new stage
  escapeScore: 1000,

  // Stages: farmyard -> barn -> kitchen, harder as you run
  stages: [
    { name: 'FARMYARD', from: 0, to: 300, gapMin: 300, gapMax: 520, oven: 0, knife: 0.12, bale: 0.5, hay: 0.22 },
    { name: 'BARN', from: 300, to: 650, gapMin: 260, gapMax: 460, oven: 0.22, knife: 0.2, bale: 0.42, hay: 0.18 },
    { name: 'KITCHEN', from: 650, to: 1000, gapMin: 220, gapMax: 400, oven: 0.34, knife: 0.3, bale: 0.3, hay: 0.12 },
  ],
};
