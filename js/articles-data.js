/* ==========================================================================
   articles-data.js
   --------------------------------------------------------------------------
   THE SINGLE REGISTRATION POINT for the Dev Journal.

   Every project write-up ("Article") and every update inside it ("Devlog")
   lives in the ARTICLES array below. journal.html renders the article-card
   grid from this file, and article.html renders a single article's devlogs
   from this file. Nothing else needs to change when you add content.

   --------------------------------------------------------------------------
   ARTICLE shape
   --------------------------------------------------------------------------
   {
     slug:          'unique-url-safe-id'      // used as article.html?slug=...
     title:         'Display title'
     excerpt:       'One or two sentences shown on the card + <head> meta'
     category:      'devlog' | 'unity-tips' | 'shaders' | 'postmortem' | 'tutorial'
                     // MUST match a data-filter value on the chips in journal.html
     categoryLabel: 'Devlog'                  // human label shown on the tag pill
     date:          'YYYY-MM-DD'               // ISO — used for sorting only
     displayDate:   'Aug 4, 2026'              // human string shown in the UI
     author:        'Duke'
     featured:      true | false               // true = shown in the hero slot
     coverImage:    'assets/foo.jpg' | null     // null -> placeholder box
     tags:          ['Unity', 'DOTween']        // shown at the bottom of the article page
     devlogs: [ DEVLOG, DEVLOG, ... ]           // see shape below, any order
   }

   --------------------------------------------------------------------------
   DEVLOG shape — content can be supplied EITHER way:
   --------------------------------------------------------------------------
   {
     id:          'unique-within-the-article'
     title:       'Devlog #1: Added player movement and animations'
     date:        'YYYY-MM-DD'          // used to sort devlogs chronologically
     displayDate: 'August 4, 2026'
     readTime:    '4 min read'

     // OPTION A — write the HTML straight into the registry (recommended,
     // works with zero setup, no server required):
     html: `<h3>What I worked on</h3><p>...manually written HTML...</p>`

     // OPTION B — keep the devlog in its own .html file (handy if you're
     // already running a local server / editing in an HTML-aware tool) and
     // just point to it. The loader below fetches it on demand.
     // file: 'devlogs/dungeon-crawler/devlog-04.html'
   }

   Only one of `html` / `file` is required per devlog.
   ========================================================================== */

(function () {
  var ARTICLES = [

    /* ----------------------------------------------------------------------
       ARTICLE: Whisker & Hearth postmortem
       A single-devlog article — proves the system works fine for a one-off
       write-up too, not just multi-part devlog series.
       ---------------------------------------------------------------------- */
       
    /* ----------------------------------------------------------------------
       ARTICLE: Dungeon Crawler devlogs
       A real multi-devlog series, rendered chronologically on article.html.
       ---------------------------------------------------------------------- */
    {
      slug: 'dungeon-crawler',
      title: 'Dungeon Crawler — Devlogs',
      excerpt: 'Building a top-down dungeon crawler in Unity: movement, tilemaps, and enemy AI, one session at a time.',
      category: 'devlog',
      categoryLabel: 'Devlog',
      date: '2026-01-14',
      displayDate: 'Jan 1, 2026',
      author: 'Duke',
      featured: false,
      coverImage: null,
      tags: ['Devlog', 'Unity', 'Dungeon Crawler'],
      devlogs: [
        {
            id: 'devlog-1',
            title: 'Devlog #1: Building the Player Foundation',
            date: '2026-01-14',
            displayDate: 'Jan 1, 2026',
            readTime: '4 min read',
            html:
                '<h3>What I worked on</h3>' +
                '<p>Today was all about creating the core player systems. I implemented eight-directional movement and animations, making the character feel responsive from every angle. I also created the first version of the player status system, including a health bar and a menu controller to manage the in-game UI.</p>' +
                '<h3>What changed</h3>' +
                '<ul><li>Implemented 8-directional player movement.</li><li>Added animations for all movement directions.</li><li>Created a player health system with a health bar.</li><li>Added a basic menu controller for the UI.</li></ul>' +
                '<h3>Problems I hit</h3>' +
                '<p>Synchronizing movement with directional animations required some tweaking to ensure the correct animation always played without noticeable delays.</p>' +
                '<h3>What I learned</h3>' +
                '<p>Building the player controller first provides a solid foundation for every other gameplay system that comes later.</p>' +
                '<h3>Next devlog</h3>' +
                '<p>Begin building the world using Unity Tilemaps and start creating the first playable dungeon.</p>'
        },
        {
            id: 'devlog-2',
            title: 'Devlog #2: Creating the Dungeon',
            date: '2026-04-04',
            displayDate: 'April 4, 2026',
            readTime: '3 min read',
            html:
                '<h3>What I worked on</h3>' +
                '<p>With the player systems complete, I shifted my focus to building the game world. I set up Unity Tilemaps to make level creation easier and started designing the first dungeon layout. I also introduced interactable objects and traps to make exploration more engaging.</p>' +
                '<h3>What changed</h3>' +
                '<ul><li>Implemented Unity Tilemaps for map creation.</li><li>Built the first playable dungeon layout.</li><li>Added interactable objects.</li><li>Implemented environmental traps.</li></ul>' +
                '<h3>Problems I hit</h3>' +
                '<p>Configuring tile collisions correctly took some iteration, especially around corners and narrow pathways.</p>' +
                '<h3>What I learned</h3>' +
                '<p>Using Tilemaps makes it much faster to iterate on level layouts while keeping collision handling organized.</p>' +
                '<h3>Next devlog</h3>' +
                '<p>Add collectible items, player pickups, and the first weapon.</p>'
        },
        {
            id: 'devlog-4',
            title: 'Devlog #4: Enemy AI and Behaviour',
            date: '2026-04-07',
            displayDate: 'August 7, 2026',
            readTime: '4 min read',
            html:
                '<h3>What I worked on</h3>' +
                '<p>To bring the dungeon to life, I implemented the first enemy along with its movement and AI behaviour. Enemies can now navigate the map, detect the player, and react accordingly, making the dungeon feel much more interactive.</p>' +
                '<h3>What changed</h3>' +
                '<ul><li>Implemented enemy movement.</li><li>Added basic enemy AI behaviour.</li><li>Integrated enemies into the dungeon environment.</li></ul>' +
                '<h3>Problems I hit</h3>' +
                '<p>Fine-tuning enemy movement around obstacles took several iterations before the behaviour felt natural.</p>' +
                '<h3>What I learned</h3>' +
                '<p>Even simple AI dramatically improves gameplay by making exploration and combat feel rewarding.</p>' +
                '<h3>Next devlog</h3>' +
                '<p>Expand enemy variety, improve combat mechanics, and begin adding progression systems.</p>'
        }

        /* ------------------------------------------------------------------
           EXAMPLE — ADD A NEW DEVLOG TO AN EXISTING ARTICLE
           Copy the block below, paste it above this comment (or anywhere in
           the array), fill it in, and it appears automatically — sorted by
           date — the next time article.html?slug=dungeon-crawler loads.
           No other file needs to change.
        ------------------------------------------------------------------
        ,{
          id: 'devlog-4',
          title: 'Devlog #4: Short descriptive title',
          date: '2026-08-11',                    // YYYY-MM-DD, controls ordering
          displayDate: 'August 11, 2026',
          readTime: '3 min read',
          html:
            '<h3>What I worked on</h3><p>...</p>' +
            '<h3>What changed</h3><ul><li>...</li></ul>' +
            '<h3>Problems I hit</h3><p>...</p>' +
            '<h3>What I learned</h3><p>...</p>' +
            '<h3>Next devlog</h3><p>...</p>'
        }
        ------------------------------------------------------------------ */
      ]
    },
    
    {
    slug: 'co-op-horror-game',
    title: 'Co-op Horror Game — Devlogs',
    excerpt: 'Developing a multiplayer co-op horror survival game in Unity, focusing on networking, survival mechanics, and immersive gameplay.',
    category: 'devlog',
    categoryLabel: 'Devlog',
    date: '2026-08-05',
    displayDate: 'Aug 5, 2026',
    author: 'Duke',
    featured: true,
    coverImage: null,
    tags: ['Devlog', 'Unity', 'Co-op Horror', 'Netcode'],
    devlogs: [
      {
        id: 'devlog-1',
        title: 'Devlog #1: Built the Player Status System',
        date: '2026-08-05',
        displayDate: 'August 5, 2026',
        readTime: '5 min read',
        html:
          '<h3>What I worked on</h3>' +
          '<p>Today was focused on laying the foundation for the survival mechanics. I implemented a complete player status system with Hunger, Thirst, and Stamina, each featuring configurable drain and recovery rates. I also improved the interaction system by switching from an overlap sphere to a raycast, making interactions much more intuitive in first-person.</p>' +
          '<h3>What changed</h3>' +
          '<ul><li>Implemented Hunger, Thirst, and Stamina status bars.</li><li>Added stamina drain while sprinting and automatic regeneration when resting.</li><li>Disabled sprinting when stamina becomes too low and re-enabled it after recovering.</li><li>Added reusable functions to restore or drain player stats for future consumable items.</li><li>Replaced sphere-based interaction detection with a camera raycast.</li><li>Designed the foundation for a generic consumable item system using enums for different item types.</li><li>Set up a Git feature branch workflow for multiplayer development.</li></ul>' +
          '<h3>Problems I hit</h3>' +
          '<p>While designing consumable items, I realized that networked objects cannot simply be destroyed from a client. Since the game uses Unity Netcode, pickups will need to be handled by the host to keep all players synchronized.</p>' +
          '<h3>What I learned</h3>' +
          '<p>Planning systems with multiplayer in mind from the beginning prevents major refactoring later. Building reusable status functions and generic consumable logic will make adding new survival mechanics much easier as the project grows.</p>' +
          '<h3>Next devlog</h3>' +
          '<p>Probably finish the multiplayer-safe consumable item system, and add more consumeables.</p>'
      },

      {
      id: 'devlog-2',
      title: 'Devlog #2: Multiplayer item pickups and usable items',
      date: '2026-08-06',
      displayDate: 'August 6, 2026',
      readTime: '5 min read',
      html:
        '<h3>What I worked on</h3>' +
        '<p>Today I focused on expanding the multiplayer interaction system by introducing networked pickupable items. Players can now pick up and drop items that stay synchronized between the host and connected clients. I also started building a scalable item system that separates generic pickup logic from item-specific behavior.</p>' +
        '<h3>What changed</h3>' +
        '<ul><li>Implemented a generic <code>PickupItem</code> system for multiplayer pickups.</li><li>Added networked pickup and drop functionality using Unity Netcode.</li><li>Created a reusable <code>PickupType</code> enum for different pickupable items.</li><li>Introduced an <code>IUsable</code> interface, allowing each item to define its own behavior when used.</li><li>Added the first usable item: a flashlight with synchronized on/off functionality across the network.</li><li>Improved the interaction system by separating held items from active interactables, preventing conflicts between carrying items and interacting with the RV.</li></ul>' +
        '<h3>Problems I hit</h3>' +
        '<p>One issue I encountered was that picked-up items and active interactables were sharing the same interaction state. This caused exiting the RV and dropping a held item to conflict, requiring multiple key presses. Refactoring the interaction flow so these states are handled independently resolved the problem and simplified the interaction system.</p>' +
        '<h3>What I learned</h3>' +
        '<p>Designing systems around interfaces and keeping responsibilities separate makes it much easier to expand gameplay. New pickupable and usable items can now be added without modifying the core pickup system, making the codebase far more maintainable.</p>' +
        '<h3>Next devlog</h3>' +
        '<p>Continue expanding the survival mechanics by adding more usable items such as fuel cans, batteries, and medkits, while also beginning work on an inventory system and additional multiplayer interactions.</p>'
    }
  ]
    },

    {
      slug: 'better-flappy-bird',
      title: 'Better Flappy Bird — Devlogs',
      excerpt: 'Developing a modern take on Flappy Bird in Unity with progression, power-ups, upgrades, monetization, and polished gameplay.',
      category: 'devlog',
      categoryLabel: 'Devlog',
      date: '2026-07-23',
      displayDate: 'Jul 23, 2026',
      author: 'Duke',
      featured: false,
      coverImage: null,
      tags: ['Devlog', 'Unity', 'Mobile', '2D', 'Better Flappy Bird'],
    devlogs: [
    {
        id: 'devlog-1',
        title: 'Devlog #1: Building the Core Gameplay',
        date: '2026-01-22',
        displayDate: 'January 22, 2026',
        readTime: '4 min read',
        html:
            '<h3>What I worked on</h3>' +
            '<p>The project officially began today. I focused on recreating the core mechanics of Flappy Bird while laying a clean foundation for future improvements. By the end of the session, the base gameplay loop was fully functional and playable.</p>' +
            '<h3>What changed</h3>' +
            '<ul><li>Created the initial Unity project.</li><li>Implemented bird movement and flap mechanics.</li><li>Added obstacle spawning and scoring.</li><li>Completed the first playable version of the game.</li></ul>' +
            '<h3>Problems I hit</h3>' +
            '<p>Finding the right balance between gravity and flap force took several iterations before the controls felt responsive.</p>' +
            '<h3>What I learned</h3>' +
            '<p>Getting the gameplay feel right early makes every future feature much easier to test and balance.</p>' +
            '<h3>Next devlog</h3>' +
            '<p>Add collectible coins, power-ups, and improve the overall progression system.</p>'
    },
    {
        id: 'devlog-2',
        title: 'Devlog #2: Coins, Power-ups and Upgrades',
        date: '2026-01-30',
        displayDate: 'January 30, 2026',
        readTime: '5 min read',
        html:
            '<h3>What I worked on</h3>' +
            '<p>With the gameplay complete, I started expanding the game by introducing progression mechanics. Coins can now be collected during gameplay and spent on permanent upgrades. I also added the first power-ups to make each run more dynamic.</p>' +
            '<h3>What changed</h3>' +
            '<ul><li>Added collectible coins.</li><li>Implemented PlayerPrefs saving.</li><li>Created upgrade and upgrade panel UI.</li><li>Added multiple power-ups including the magnet upgrade.</li><li>Improved object spawning and polished gameplay.</li></ul>' +
            '<h3>Problems I hit</h3>' +
            '<p>Keeping upgrades persistent while ensuring values updated correctly between runs required reorganizing how player data was saved.</p>' +
            '<h3>What I learned</h3>' +
            '<p>Separating permanent upgrades from temporary power-ups creates a much cleaner and scalable progression system.</p>' +
            '<h3>Next devlog</h3>' +
            '<p>Improve the interface and give players more feedback through menus and information panels.</p>'
    },
    {
        id: 'devlog-3',
        title: 'Devlog #3: UI Improvements and Game Polish',
        date: '2026-05-01',
        displayDate: 'May 1, 2026',
        readTime: '5 min read',
        html:
            '<h3>What I worked on</h3>' +
            '<p>After the core gameplay and progression systems were in place, I shifted my attention to improving the overall player experience. I designed a dedicated information panel, refined the upgrade interface, added sound effects, fixed numerous UI issues, and performed several visual polish passes to make the game feel much more complete.</p>' +
            '<h3>What changed</h3>' +
            '<ul><li>Created an information panel.</li><li>Improved the upgrade interface.</li><li>Added sound effects.</li><li>Fixed multiple UI and layout issues.</li><li>Improved fonts and overall visual consistency.</li><li>Performed a complete gameplay polish pass.</li></ul>' +
            '<h3>Problems I hit</h3>' +
            '<p>Keeping every menu visually consistent across different screen sizes required several iterations. Small layout issues also became more noticeable as additional UI panels were introduced.</p>' +
            '<h3>What I learned</h3>' +
            '<p>Presentation is just as important as gameplay. Small improvements to the interface, audio, and overall polish significantly improve how professional the final game feels.</p>' +
            '<h3>Next devlog</h3>' +
            '<p>Integrate advertisements to support monetization while keeping the player experience seamless.</p>'
    },
    {
        id: 'devlog-4',
        title: 'Devlog #5: Advertisement Integration',
        date: '2026-05-02',
        displayDate: 'May 2, 2026',
        readTime: '5 min read',
        html:
            '<h3>What I worked on</h3>' +
            '<p>Today I implemented the monetization systems for the game. Players can now watch rewarded advertisements for bonus rewards while banner advertisements were integrated into the menus. Multiple fixes were made to ensure advertisements behaved correctly across different scenarios.</p>' +
            '<h3>What changed</h3>' +
            '<ul><li>Implemented Ads Manager.</li><li>Added rewarded advertisements.</li><li>Added double coin rewarded ads.</li><li>Integrated banner advertisements into menus.</li><li>Fixed multiple advertisement related issues.</li></ul>' +
            '<h3>Problems I hit</h3>' +
            '<p>Ensuring rewards were only granted after successfully completing an advertisement required careful event handling.</p>' +
            '<h3>What I learned</h3>' +
            '<p>Separating advertisement logic into a dedicated manager makes future monetization features much easier to maintain.</p>' +
            '<h3>Next devlog</h3>' +
            '<p>Finalize the remaining gameplay improvements and prepare the project for release.</p>'
    },
    {
        id: 'devlog-5',
        title: 'Devlog #6: Final Gameplay Polish',
        date: '2026-07-08',
        displayDate: 'July 8, 2026',
        readTime: '3 min read',
        html:
            '<h3>What I worked on</h3>' +
            '<p>The focus shifted entirely toward polishing the game. I fixed remaining spawning issues, balanced gameplay, removed minor bugs, and performed several final optimization passes before release.</p>' +
            '<h3>What changed</h3>' +
            '<ul><li>Fixed spawner issues.</li><li>Improved gameplay balancing.</li><li>Performed optimization and bug fixes.</li><li>Completed the final polish pass.</li></ul>' +
            '<h3>Problems I hit</h3>' +
            '<p>Many bugs only appeared after long play sessions, making them difficult to consistently reproduce.</p>' +
            '<h3>What I learned</h3>' +
            '<p>Final polishing often takes longer than implementing the original gameplay features, but greatly improves player experience.</p>' +
            '<h3>Next devlog</h3>' +
            '<p>Add one final feature before considering the project complete.</p>'
    },
    {
        id: 'devlog-6',
        title: 'Devlog #7: Day & Night Cycle',
        date: '2026-07-23',
        displayDate: 'July 23, 2026',
        readTime: '3 min read',
        html:
            '<h3>What I worked on</h3>' +
            '<p>As a final update, I implemented a dynamic day and night cycle to make each play session feel more alive. The changing environment gives the game additional visual variety without affecting the core gameplay.</p>' +
            '<h3>What changed</h3>' +
            '<ul><li>Implemented a complete day and night cycle.</li><li>Improved environmental visuals.</li><li>Performed final testing and cleanup.</li></ul>' +
            '<h3>Problems I hit</h3>' +
            '<p>Balancing the lighting so gameplay remained readable during nighttime required several adjustments.</p>' +
            '<h3>What I learned</h3>' +
            '<p>Even simple environmental effects can significantly improve the overall presentation and replayability of an otherwise straightforward game.</p>' +
            '<h3>Next devlog</h3>' +
            '<p>The project is feature complete. Future updates, if any, will focus on new content and additional quality-of-life improvements.</p>'
    }
  ]
    },

    {
    slug: 'unity-component-caching',
    title: 'Stop Calling GetComponent() Every Frame',
    excerpt: 'A simple optimization that improves performance and keeps your Unity code cleaner by caching component references.',
    category: 'unity-tips',
    categoryLabel: 'Unity Tip',
    date: '2026-08-06',
    displayDate: 'Aug 6, 2026',
    author: 'Duke',
    featured: false,
    coverImage: null,
    tags: ['Unity', 'Performance', 'C#', 'Optimization'],
    devlogs: [
        {
            id: 'tip-1',
            title: 'Unity Tip #1: Cache Your Components',
            date: '2026-08-06',
            displayDate: 'August 6, 2026',
            readTime: '3 min read',
            html:
                '<h3>The Problem</h3>' +
                '<p>One of the most common mistakes beginners make is calling <code>GetComponent&lt;T&gt;()</code> inside <code>Update()</code>. Although Unity has optimized it over the years, it is still an unnecessary lookup that happens every frame.</p>' +

                '<h3>The Wrong Way</h3>' +
                '<pre><code>void Update()\n{\n    GetComponent&lt;Rigidbody&gt;().AddForce(Vector3.forward);\n}</code></pre>' +

                '<h3>The Better Way</h3>' +
                '<p>Cache the component once in <code>Awake()</code> or <code>Start()</code> and reuse the reference.</p>' +

                '<pre><code>private Rigidbody rb;\n\nvoid Awake()\n{\n    rb = GetComponent&lt;Rigidbody&gt;();\n}\n\nvoid Update()\n{\n    rb.AddForce(Vector3.forward);\n}</code></pre>' +

                '<h3>Why It Matters</h3>' +
                '<ul><li>Reduces unnecessary component lookups.</li><li>Improves performance when used across many GameObjects.</li><li>Makes your code cleaner and easier to read.</li><li>Creates a good habit for larger projects.</li></ul>' +

                '<h3>When Is It Okay?</h3>' +
                '<p>If you only call <code>GetComponent()</code> once during initialization, there is nothing to worry about. The issue comes from repeatedly calling it every frame or inside frequently executed loops.</p>' +

                '<h3>Takeaway</h3>' +
                '<p>Cache component references whenever you use them repeatedly. It is a small habit that scales well as your project grows.</p>'
        }
    ]
    },
  
];

  /* ---------------------------------------------------------------------
     Helpers — everything journal.html / article.html need. Nothing below
     this line needs to change when you add content above.
     --------------------------------------------------------------------- */

  function entryCountLabel(article) {
    var n = (article.devlogs || []).length;
    return n + (n === 1 ? ' entry' : ' entries');
  }

  function getAll() {
    // Most recently updated article first.
    return ARTICLES.slice().sort(function (a, b) {
      return (b.date || '').localeCompare(a.date || '');
    });
  }

  function getFeatured() {
    var explicit = ARTICLES.find(function (a) { return a.featured; });
    return explicit || getAll()[0] || null;
  }

  function getGrid() {
    // Everything that isn't the featured slot, for the card grid.
    var featured = getFeatured();
    return getAll().filter(function (a) { return !featured || a.slug !== featured.slug; });
  }

  function getBySlug(slug) {
    return ARTICLES.find(function (a) { return a.slug === slug; }) || null;
  }

  function getSortedDevlogs(article) {
    return (article.devlogs || []).slice().sort(function (a, b) {
      return (a.date || '').localeCompare(b.date || '');
    });
  }

  // Resolves a devlog's HTML regardless of whether it was authored inline
  // (`html`) or as a separate fragment file (`file`).
  function resolveDevlogHtml(devlog) {
    if (devlog.html != null) return Promise.resolve(devlog.html);
    if (devlog.file) {
      return fetch(devlog.file).then(function (res) {
        if (!res.ok) throw new Error('Failed to load ' + devlog.file);
        return res.text();
      });
    }
    return Promise.resolve('<p><em>This devlog has no content yet.</em></p>');
  }

  window.ArticleStore = {
    getAll: getAll,
    getFeatured: getFeatured,
    getGrid: getGrid,
    getBySlug: getBySlug,
    getSortedDevlogs: getSortedDevlogs,
    resolveDevlogHtml: resolveDevlogHtml,
    entryCountLabel: entryCountLabel
  };
})();
