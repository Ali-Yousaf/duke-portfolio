/* ==========================================================================
   renders-data.js
   --------------------------------------------------------------------------
   REGISTRY FOR 3D MODELS, RENDERS & GAME ASSETS SHOWCASE.

   To add a new render or 3D model, simply add an object to the RENDERS array
   below. The gallery on projects.html and the lightbox inspector will update
   automatically.

   Shape:
   {
     id: 'unique-id',
     title: 'Title of the 3D Model or Render',
     category: '3D Models' | 'Game Assets' | 'Material/Shader' | 'Renders',
     categoryKey: '3d-models' | 'game-assets' | 'shaders' | 'renders',
     image: 'assets/your-image.png',
     aspect: '16/9' | '4/3' | '1/1' | 'wide',
     tools: ['Blender', 'Substance Painter', 'Unity'],
     specs: '89 Mesh Objects · PBR Textures',
     description: 'Detailed description of the 3D model, topology, shader, or workflow.',
     polycount: '14.2k tris' (optional),
     date: '2026'
   }
   ========================================================================== */

(function () {
  const RENDERS = [
    {
      id: 'render-rv',
      title: 'Class C RV — 3D Production Pipeline',
      category: '3D Models',
      categoryKey: '3d-models',
      image: 'assets/icons/lowpolytoolpack.png',
      aspect: '16/9',
      tools: ['Blender', 'MCP Scripting', 'PBR Shading'],
      specs: '~89 Mesh Objects · PBR Material Suite',
      polycount: '32k tris',
      description: 'A comprehensive Class C recreational vehicle modeled in Blender using scripted MCP integration with consistent PBR material application across exterior and interior fixtures.',
      date: '2026'
    },
    {
      id: 'render-singularity',
      title: 'Singularity — Sci-Fi Environment & Props',
      category: 'Renders',
      categoryKey: 'renders',
      image: 'assets/singularity.png',
      aspect: '16/9',
      tools: ['Blender', 'Cycles', 'Unity'],
      specs: 'Sci-Fi Props & Environmental Geometry',
      polycount: '24k tris',
      description: '3D environmental assets and high-tech props designed for the SOFTEC Game Jam entry Singularity, focused on hard-surface modeling and atmospheric lighting.',
      date: '2026'
    },
    {
      id: 'render-lowpoly-tools',
      title: 'Low Poly Tool & Prop Asset Pack',
      category: 'Game Assets',
      categoryKey: 'game-assets',
      image: 'assets/icons/lowpolytoolpack.png',
      aspect: '16/9',
      tools: ['Blender', 'Unity'],
      specs: 'Modular Low-Poly Kit · Shared Palette',
      polycount: '850 avg tris',
      description: 'Modular low-poly tools, weapons, and accessories designed for rapid prototyping, retro low-poly aesthetics, and lightweight mobile game rendering.',
      date: '2026'
    },
    {
      id: 'render-chess',
      title: 'Procedural Chess Pieces & Board Assets',
      category: '3D Models',
      categoryKey: '3d-models',
      image: 'assets/chess.png',
      aspect: '16/9',
      tools: ['Blender', 'SFML', 'C++'],
      specs: 'Geometric Hard-Surface Mesh Set',
      polycount: '8.4k tris',
      description: 'Full tournament-spec chess piece set featuring clean curvature, beveled edge topology, and custom board materials designed for game rendering.',
      date: '2025'
    },
    {
      id: 'render-flapbot',
      title: 'Flapbot Training Arena & Props',
      category: 'Game Assets',
      categoryKey: 'game-assets',
      image: 'assets/flapbot.png',
      aspect: '16/9',
      tools: ['Unity', 'Blender', 'C#'],
      specs: 'Stylized 2D/3D Hybrid Assets',
      polycount: 'Real-time Optimized',
      description: 'Environment assets and dynamic visual indicators for an autonomous AI reinforcement-learning simulation in Unity.',
      date: '2026'
    },
    {
      id: 'render-pet-tracker',
      title: 'Pet Care 3D Iconography & UI Assets',
      category: 'Material/Shader',
      categoryKey: 'shaders',
      image: 'assets/pettracker.png',
      aspect: '16/9',
      tools: ['Figma', 'Blender', 'Unity UI'],
      specs: 'Custom Shaders & Rendered Sprites',
      polycount: 'UI Asset Library',
      description: 'Clean rendered iconography, custom surface shaders, and modular components created for an interactive pet care system.',
      date: '2025'
    },
    {
      id: 'render-gem-odyssey',
      title: 'Gem Odyssey Adventure Assets',
      category: 'Game Assets',
      categoryKey: 'game-assets',
      image: 'assets/gemoddessy.png',
      aspect: '16/9',
      tools: ['Blender', 'SFML', 'Aseprite'],
      specs: 'Sprite & Model Hybrid Pipeline',
      polycount: 'Game Ready',
      description: 'Stylized item drops, crystals, and dungeon props constructed for compact isometric and top-down adventure loops.',
      date: '2025'
    },
    {
      id: 'render-mazerunner',
      title: 'Maze Runner Low-Level Grid Geometries',
      category: '3D Models',
      categoryKey: '3d-models',
      image: 'assets/mazerunner.png',
      aspect: '16/9',
      tools: ['Assembly x86', 'C++', 'Blender'],
      specs: 'Procedural Cell Architecture',
      polycount: 'Algorithmic Mesh',
      description: 'Low-level procedural maze structures and directional navigation meshes designed for algorithmic generation and solver logic.',
      date: '2025'
    }

    /* ------------------------------------------------------------------
       EXAMPLE — ADD A NEW RENDER:
       Copy the block below, paste it above this comment, fill in your
       details, and save. It will appear on projects.html and in the
       lightbox automatically!

    ,{
      id: 'render-my-new-model',
      title: 'Sci-Fi Plasma Rifle',
      category: '3D Models',               // '3D Models' | 'Game Assets' | 'Material/Shader' | 'Renders'
      categoryKey: '3d-models',            // '3d-models' | 'game-assets' | 'shaders' | 'renders'
      image: 'assets/images/my-rifle.png', // path to image
      aspect: '16/9',                      // '16/9' | '4/3' | '1/1' | 'wide'
      tools: ['Blender', 'Substance Painter'],
      specs: '12k Tris · 4K PBR Textures',
      polycount: '12,400 tris',
      description: 'High-poly to low-poly baking workflow with procedural wear and emission maps.',
      date: '2026'
    }
    ------------------------------------------------------------------ */
  ];

  window.RendersStore = {
    getAll: function () {
      return RENDERS.slice();
    },
    getByCategory: function (categoryKey) {
      if (!categoryKey || categoryKey === 'all') return RENDERS.slice();
      return RENDERS.filter(function (r) {
        return r.categoryKey === categoryKey;
      });
    },
    getById: function (id) {
      return RENDERS.find(function (r) {
        return r.id === id;
      }) || null;
    }
  };
})();
