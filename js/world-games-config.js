/* ==========================================================================
   Dukeelabs 3D World — Expanded Studio Lot & Interactive Toys Registry
   Bigger 72-unit studio playground with 9 booths, turbo strips, stunt ramps,
   aerial rings, soccer pitch, 10-pin bowling, smashable block pyramids & stars.
   ========================================================================== */

export const WORLD_CONFIG = {
  lotRadius: 72,
  groundSize: 220,
  spawn: { x: 0, z: 22, yaw: 0 }, // Faces -Z (North straight down Grand Ave)

  // Launch ramps (slope rises from local +Z entry to local -Z high lip)
  ramps: [
    // Two plaza stunt ramps flanking the central medallion
    { x: -14.5, z: 4.5, yaw: 0.16, width: 4.6, length: 6.8, height: 1.4, color: 0xF25C24, hasRing: true },
    { x: 14.5, z: 4.5, yaw: -0.16, width: 4.6, length: 6.8, height: 1.4, color: 0xFFCA28, hasRing: true },
    // Mega north-west & north-east jumps cleanly seated in the inner meadows
    { x: -21, z: -13.5, yaw: -0.58, width: 5.0, length: 7.6, height: 1.65, color: 0x2447E5, hasRing: true },
    { x: 21, z: -13.5, yaw: 0.58, width: 5.0, length: 7.6, height: 1.65, color: 0x5B2BE0, hasRing: true }
  ],

  // Glowing speed-boost pads embedded in the boulevard
  boostPads: [
    { x: 0, z: -15, yaw: 0, width: 4.4, length: 6.0 },
    { x: 0, z: 33, yaw: Math.PI, width: 4.4, length: 6.0 },
    { x: -33, z: 12, yaw: 0.25, width: 4.2, length: 5.6 },
    { x: 33, z: 12, yaw: -0.25, width: 4.2, length: 5.6 }
  ],

  // Mini Rocket-League inspired soccer pitch (SE Inner Meadow, clear of roads & ramps)
  soccer: {
    ballSpawn: { x: 15.6, z: 15.8 },
    goal: { x: 20.8, z: 19.2, yaw: -Math.PI * 0.68, width: 6.2, depth: 2.6, height: 3.3 }
  },

  // 10-Pin Studio Bowling Alley (SW Inner Meadow)
  bowling: {
    originX: -19.5,
    originZ: 16.5,
    yaw: 0.35
  },

  // 16 collectible spinning studio stars scattered across roads, jumps & corners
  stars: [
    [0, 1.2, 6],
    [0, 1.2, -23],
    [-15.6, 3.1, -2.5],   // Inside West plaza jump ring!
    [15.6, 3.1, -2.5],    // Inside East plaza jump ring!
    [-16.9, 3.4, -19.7],  // Inside NW mega jump ring!
    [16.9, 3.4, -19.7],   // Inside NE mega jump ring!
    [-33, 1.2, -12],
    [33, 1.2, -12],
    [-35, 1.2, 12],
    [35, 1.2, 12],
    [-25, 1.2, 34],
    [25, 1.2, 34],
    [0, 1.2, 41],
    [-15, 1.2, -39],
    [15, 1.2, -39],
    [0, 1.2, -49]
  ]
};

export const WORLD_BOOTHS = [
  {
    id: 'gravity-falls',
    title: 'Gravity Falls',
    shortTitle: 'GRAVITY FALLS',
    zone: 'arcade',
    playable: true,
    badge: 'Playable · 2D Puzzle',
    accent: '#2447E5',
    accentHex: 0x2447E5,
    topper: 'cube',
    x: 0,
    z: -41,
    rotY: 0,
    cover: 'assets/icons/gravityfalls.png',
    embedUrl: 'https://itch.io/embed-upload/18609576?color=16111f',
    aspect: '980 / 620',
    itchUrl: 'https://monsterduke.itch.io/gravity-falls',
    githubUrl: 'https://github.com/Ali-Yousaf/didzis-game-jam-1',
    tagline: 'Rotate gravity to guide a lone cube through spikes, switches, and stars.',
    controlsHint: 'Click inside game to focus · Rotate gravity with keyboard/mouse',
    tags: ['Unity', '2D Puzzle', 'Didzis Jam #1']
  },
  {
    id: 'overdrive',
    title: 'Overdrive',
    shortTitle: 'OVERDRIVE',
    zone: 'arcade',
    playable: true,
    badge: 'Playable · Survival Arena',
    accent: '#F25C24',
    accentHex: 0xF25C24,
    topper: 'ring',
    x: -31,
    z: -29,
    rotY: 0.58,
    cover: 'assets/icons/overdrive.png',
    embedUrl: 'https://itch.io/embed-upload/16678939?color=16111f',
    aspect: '980 / 620',
    itchUrl: 'https://monsterduke.itch.io/overdrive',
    githubUrl: 'https://github.com/Ali-Yousaf/minimalist-game-jam',
    tagline: 'Frantic geometric arena survival — dodge waves, upgrade weapons, chase high scores.',
    controlsHint: 'Click inside game to play · WASD / Mouse inside Unity player',
    tags: ['Unity', 'Survival', 'Arcade']
  },
  {
    id: 'blade-in-the-storm',
    title: 'Blade in the Storm',
    shortTitle: 'BLADE IN THE STORM',
    zone: 'arcade',
    playable: true,
    badge: 'Playable · Action Roguelite',
    accent: '#A61E3B',
    accentHex: 0xA61E3B,
    topper: 'blades',
    x: 31,
    z: -29,
    rotY: -0.58,
    cover: 'assets/icons/bladeinthestorm.png',
    embedUrl: 'https://itch.io/embed-upload/16539981?color=16111f',
    aspect: '980 / 620',
    itchUrl: 'https://monsterduke.itch.io/blade-in-the-storm',
    githubUrl: 'https://github.com/Ali-Yousaf/chill-jam-14',
    tagline: 'Fast melee survival with shifting controls, enemy waves, and campfire healing.',
    controlsHint: 'Click inside game to start · Adapt quickly as controls shift',
    tags: ['Unity', 'Melee', 'Chill Jam 14']
  },
  {
    id: 'dungeon-crawler',
    title: 'Dungeon Crawler',
    shortTitle: 'DUNGEON CRAWLER',
    zone: 'arcade',
    playable: true,
    badge: 'Playable · Action RPG',
    accent: '#5B2BE0',
    accentHex: 0x5B2BE0,
    topper: 'gem',
    x: 46,
    z: -1,
    rotY: -Math.PI / 2,
    cover: 'assets/icons/dungeoncrawler.png',
    embedUrl: 'https://itch.io/embed-upload/16100849?color=16111f',
    aspect: '16 / 9',
    itchUrl: 'https://monsterduke.itch.io/dungeon-crawler',
    githubUrl: 'https://github.com/Ali-Yousaf/dungeon-crawler',
    tagline: 'Top-down Tilemap exploration with enemy AI combat, quests, and progression.',
    controlsHint: 'Click inside game to play · Explore rooms and clear enemies',
    tags: ['Unity', 'Top-Down RPG', 'Tilemap']
  },
  {
    id: 'better-flappy-bird',
    title: 'Better Flappy Bird',
    shortTitle: 'BETTER FLAPPY BIRD',
    zone: 'arcade',
    playable: true,
    badge: 'Playable · Arcade Runner',
    accent: '#187846',
    accentHex: 0x187846,
    topper: 'wings',
    x: 38,
    z: 30,
    rotY: -Math.PI * 0.72,
    cover: 'assets/icons/betterflappybird.png',
    embedUrl: 'https://itch.io/embed-upload/16510411?color=16111f',
    aspect: '16 / 9',
    itchUrl: 'https://monsterduke.itch.io/better-flappy-bird',
    githubUrl: null,
    tagline: 'Classic flyer reimagined with powerups, coin progression, and day/night cycles.',
    controlsHint: 'Click / Space inside game to flap through gates',
    tags: ['Unity', 'Arcade', 'Power-Ups']
  },
  {
    id: 'box-collider-2d',
    title: 'Box Collider 2D',
    shortTitle: 'BOX COLLIDER 2D',
    zone: 'arcade',
    playable: true,
    badge: 'Playable · Action 2D',
    accent: '#E5A519',
    accentHex: 0xE5A519,
    topper: 'twinboxes',
    x: -46,
    z: -1,
    rotY: Math.PI / 2,
    cover: 'assets/icons/boxcollider2d.png',
    embedUrl: 'https://itch.io/embed-upload/15683452?color=16111f',
    aspect: '16 / 9',
    itchUrl: 'https://monsterduke.itch.io/box-collider-2d',
    githubUrl: 'https://github.com/Ali-Yousaf/box-collider-2d',
    tagline: 'Action 2D wave arena built around high-risk power-ups and trade-off upgrades.',
    controlsHint: 'Click inside game to focus · Survive escalating waves',
    tags: ['Unity', '2D Action', 'Jam Entry']
  },
  {
    id: 'success-prob-0',
    title: 'Success Probability 0',
    shortTitle: 'SUCCESS PROB. 0',
    zone: 'arcade',
    playable: true,
    badge: 'Playable · 4 Minigames',
    accent: '#F25C24',
    accentHex: 0xF25C24,
    topper: 'die',
    x: -38,
    z: 30,
    rotY: Math.PI * 0.72,
    cover: 'assets/icons/sucessprobability0.png',
    embedUrl: 'https://itch.io/embed-upload/18308229?color=16111f',
    aspect: '16 / 9',
    itchUrl: 'https://monsterduke.itch.io/success-probablity-0',
    githubUrl: 'https://github.com/Ali-Yousaf/success-probability-0',
    tagline: 'Four absurdly low-chance minigames testing luck, precision, and stubborn patience.',
    controlsHint: 'Click inside game to play all 4 minigames',
    tags: ['Unity', 'Minigames', 'Chaos']
  },
  {
    id: 'tictactoe',
    title: 'Tic Tac Toe Online',
    shortTitle: 'TIC TAC TOE ONLINE',
    zone: 'showcase',
    playable: false,
    kind: 'download',
    badge: 'Desktop Build · Multiplayer',
    accent: '#2447E5',
    accentHex: 0x2447E5,
    topper: 'grid',
    x: 18,
    z: 45,
    rotY: Math.PI,
    cover: 'assets/icons/tictactoe.png',
    itchWidgetUrl: 'https://itch.io/embed/4201020?border_width=0&bg_color=16111f&fg_color=fff4e4&link_color=ffca28&border_color=221b30',
    itchUrl: 'https://monsterduke.itch.io/tictactoe',
    githubUrl: 'https://github.com/Ali-Yousaf/tic-tac-toe',
    tagline: 'Networked Unity multiplayer using Unity Relay & Netcode for GameObjects with instant lobbies and rematches.',
    note: 'Desktop download only (Windows & Linux) because Unity Relay lobby sockets are packaged for native builds.',
    tags: ['Unity Relay', 'Netcode', 'Multiplayer']
  },
  {
    id: 'studio-garage',
    title: 'Studio Garage',
    shortTitle: 'STUDIO GARAGE',
    zone: 'studio',
    playable: false,
    kind: 'studio',
    badge: 'Studio Hub · Lahore',
    accent: '#FFCA28',
    accentHex: 0xFFCA28,
    topper: 'star',
    x: -18,
    z: 45,
    rotY: Math.PI,
    cover: 'assets/singularity.png',
    itchUrl: 'https://monsterduke.itch.io',
    githubUrl: 'https://github.com/Ali-Yousaf',
    tagline: 'I’m Duke — indie game developer in Lahore building Unity & C# games, Blender 3D pipelines, and tight game jam sprints.',
    tags: ['Unity & C#', 'Blender 3D', 'Available for Hire']
  }
];
