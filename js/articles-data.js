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
      coverImage: 'assets/icons/dungeoncrawler.png',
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
  slug: 'Pakistan Game Jam',
  title: 'Pakistan Game Jam — Devlogs',
  excerpt: 'Building a desktop game where you play as a Dinosaur having a 9-5 job.',
  category: 'devlog',
  categoryLabel: 'Devlog',
  date: '2026-08-11',
  displayDate: 'Aug 11, 2026',
  author: 'Duke',
  featured: false,
  coverImage: null,
  tags: ['Unity', 'DOTween', 'UI', 'Game Jam'],
  devlogs: [
    {
      id: 'devlog-1',
      title: 'Devlog #1: Built the Desktop System',
      date: '2026-08-11',
      displayDate: 'August 11, 2026',
      readTime: '3 min read',
      html:
        '<h3>What I worked on</h3>' +
        '<p>Today I focused on building the computer desktop that will serve as the main interface for my dinosaur-themed 9-to-5 game.</p>' +
        '<p>I added the taskbar, app icons, reusable app windows, and a system for opening and closing applications. Windows can also be minimized, maximized, restored, and brought to the front.</p>' +
        '<h3>Small details</h3>' +
        '<p>I added DOTween animations for opening and minimizing windows, randomized their spawn positions, and created a taskbar system that lets the player switch between open apps.</p>' +
        '<p>I also added an in-game clock displaying both the time and date, which will later drive the workday and task deadlines.</p>' +
        '<h3>Next</h3>' +
        '<p>Next I will start building the individual office applications and connect them to a central task system.</p>'
    }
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
    coverImage: 'assets/devlog-cover-imgs/co-op horror game.png',
    tags: ['Devlog', 'Unity', 'Co-op Horror', 'Netcode'],
    devlogs: [
          {
          id: 'devlog-1',
          title: 'Devlog #1: Built the Player Status System',
          date: '2026-08-05',
          displayDate: 'August 5, 2026',
          readTime: '2 min read',
          html:
          '<h3>What I worked on</h3>' +
          '<p>Built the foundation of the survival system with Hunger, Thirst, and Stamina. I also switched interactions from an overlap sphere to a camera raycast for more precise interaction.</p>' +
          '<h3>What changed</h3>' +
          '<ul><li>Added Hunger, Thirst, and Stamina.</li><li>Added stamina drain and regeneration.</li><li>Created reusable stat drain/restore functions.</li><li>Replaced sphere interactions with raycasts.</li><li>Started a generic consumable system.</li></ul>' +
          '<h3>Problems I hit</h3>' +
          '<p>Networked pickups need to be handled by the host rather than individual clients to keep everything synchronized.</p>' +
          '<h3>What I learned</h3>' +
          '<p>Planning multiplayer systems early helps avoid major refactoring later.</p>' +
          '<h3>Next devlog</h3>' +
          '<p>Finish the consumable system and add more items.</p>'
          },

          {
          id: 'devlog-2',
          title: 'Devlog #2: Multiplayer Item Pickups and Usable Items',
          date: '2026-08-06',
          displayDate: 'August 6, 2026',
          readTime: '2 min read',
          html:
          '<h3>What I worked on</h3>' +
          '<p>Expanded the multiplayer interaction system with synchronized pickupable and usable items.</p>' +
          '<h3>What changed</h3>' +
          '<ul><li>Added a generic <code>PickupItem</code> system.</li><li>Implemented networked pickup and drop.</li><li>Added <code>PickupType</code> and <code>IUsable</code>.</li><li>Added a synchronized flashlight.</li><li>Separated held items from active interactables.</li></ul>' +
          '<h3>Problems I hit</h3>' +
          '<p>Held items and interactables were sharing the same state, causing conflicts with RV interactions. Separating the states fixed the issue.</p>' +
          '<h3>What I learned</h3>' +
          '<p>Interfaces and separated responsibilities make adding new multiplayer items much easier.</p>' +
          '<h3>Next devlog</h3>' +
          '<p>Add fuel cans, batteries, medkits, and start the inventory system.</p>'
          },

          {
            id: 'devlog-3',
            title: 'Devlog #3: 3D Models',
            date: '2026-08-07',
            displayDate: 'August 7, 2026',
            readTime: '1 min read',
            html:
            '<h3>What I worked on</h3>' +
            '<p>Fixed the previous camper model and added in game assets/objects.</p>' +
            '<h3>Next devlog</h3>' +
            '<p>No idea for now :)</p>'
          },
          
          {
            id: 'devlog-5',
            title: 'Devlog #5: Chest Loot System and Audio Manager',
            date: '2026-08-22',
            displayDate: 'August 22, 2026',
            readTime: '3 min read',
            html:
            '<h3>What I worked on</h3>' +
            '<p>Built a random loot system for chests, plus assorted audio hooks for the flashlight and door/chest interactions and more.</p>' +
            '<h3>What changed</h3>' +
            '<ul><li>AudioManager singleton with positional SFX playback via PlayClipAtPoint.</li>' +
            '<li>Flashlight now plays a toggle sound on both on and off through its existing NetworkVariable callback.</li>' +
            '<li>Added debug logging across ChestObject for lock, unlock, and open state transitions.</li>' +
            '<li>Copied the door/key unlock pattern onto a new ChestObject and Item_ChestKey.</li>' +
            '<li>Built ChestRewardDispenser: server picks a random reward index and spawns the real networked item at a holder position.</li>' +
            '<li>Iterated the reward reveal from a full spinning roulette display down to a simple direct spawn, once the added complexity wasn\'t worth it.</li></ul>' +
            '<h3>What I learned</h3>' +
            '<p>Random outcomes in coop always need to be decided on the server first and broadcast, never rolled independently per client. Also, cosmetic flourishes are easy to over-build - (simpler is often the better call).</p>' +
            '<h3>Next devlog</h3>' +
            '<p>WEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE.</p>'
            },

            {
                id: 'devlog-6',
                title: 'Devlog #6: Added KeyBindsManager.cs and GunSystem.cs',
                date: '2026-08-26',
                displayDate: 'August 26, 2026',
                readTime: '3 min read',
                html:
                '<h3>What I worked on</h3>' +
                '<p>This update focused on improving input management and continuing work on the multiplayer gun system. I added a centralized keybind manager so gameplay scripts no longer need to rely on hardcoded keys.</p>' +
                '<h3>What changed</h3>' +
                '<ul><li>Added KeyBindsManager.cs to store and manage the game\'s keybinds from a single place.</li>' +
                '<li>Added getter and setter methods for gameplay actions such as interact, drop item, sprint, RV controls, and item usage.</li>' +
                '<li>Added support for mouse buttons as keybinds, including left click through KeyCode.Mouse0.</li>' +
                '<li>Updated item interaction code to use the KeyBindsManager instead of hardcoded Q and mouse button inputs.</li>' +
                '<li>Added GunSystem.cs for handling the core weapon functionality.</li>' +
                '<li>Started integrating the gun system with Unity Netcode so weapon actions can work correctly in multiplayer.</li></ul>' +
                '<h3>What I learned</h3>' +
                '<p>Centralizing keybinds makes input changes much easier and prevents gameplay scripts from becoming filled with hardcoded keys. I also got a better understanding of how important it is to separate local input from networked gameplay logic when working with multiplayer weapons.</p>' +
                '<h3>Next devlog</h3>' +
                '<p>More multiplayer systems, more weapons RAHHHHHHH.</p>'
            },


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
      coverImage: 'assets/icons/betterflappybird.png',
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
  slug: 'minimalist-game-jam',
  title: 'Minimalist Game Jam — Devlogs',
  excerpt: 'Building a top-down survival shooter for a game jam in Unity — enemy variety, boss fights, powerup unlocks, and a maze finale.',
  category: 'devlog',
  categoryLabel: 'Devlog',
  date: '2026-04-27',
  displayDate: 'Apr 27, 2026',
  author: 'Duke',
  featured: true,
  coverImage: 'assets/icons/overdrive.png',
  tags: ['Devlog', 'Unity', 'Game Jam', 'Survival Shooter'],
  devlogs: [
    {
      id: 'devlog-1',
      title: 'Devlog #1: Core Shooting Loop and Enemy Variety',
      date: '2026-02-28',
      displayDate: 'February 28, 2026',
      readTime: '2 min read',
      html:
        '<h3>What I worked on</h3>' +
        '<p>Kicked off the jam project with the core gameplay loop — shooting and enemies to shoot at. Got the base movement and shooting working first, then layered enemy variety on top.</p>' +
        '<h3>What changed</h3>' +
        '<ul><li>Set up the initial project and shooting mechanic.</li><li>Added multiple enemy types with distinct behavior.</li><li>Added upgrade milestones tied to progression.</li><li>Added sound effects and particle effects for feedback.</li><li>Added an enemy spawner and did an early polish pass.</li></ul>' +
        '<h3>Problems I hit</h3>' +
        '<p>Getting the spawner to scale enemy variety without overwhelming the player early on took some tuning.</p>' +
        '<h3>What I learned</h3>' +
        '<p>Adding audio and particles early, even placeholder ones, makes it much easier to judge if a mechanic actually feels good.</p>' +
        '<h3>Next devlog</h3>' +
        '<p>Add UI, scoring, and push toward a shippable first build.</p>'
    },
    {
      id: 'devlog-2',
      title: 'Devlog #2: Stats, Scoring, and First Ship',
      date: '2026-03-03',
      displayDate: 'March 3, 2026',
      readTime: '2 min read',
      html:
        '<h3>What I worked on</h3>' +
        '<p>Focused on wrapping the core loop into an actual playable build — stats, a pause menu, scoring, and a satisfying &quot;clear the screen&quot; moment.</p>' +
        '<h3>What changed</h3>' +
        '<ul><li>Added a stats display and pause menu.</li><li>Added a highscore and per-enemy-type kill counter.</li><li>Added a rocket ability that kills all enemies on screen.</li><li>Ran several polish passes and fixed a small upgrade manager bug.</li><li>Shipped the first playable version.</li></ul>' +
        '<h3>Problems I hit</h3>' +
        '<p>The upgrade manager had an edge case that only showed up after multiple upgrade milestones stacked — took a couple passes to track down.</p>' +
        '<h3>What I learned</h3>' +
        '<p>&quot;Final polish&quot; is never actually final — better to timebox it and ship than keep chasing small tweaks.</p>' +
        '<h3>Next devlog</h3>' +
        '<p>Start layering in powerups, beginning with a player shield.</p>'
    },
    {
      id: 'devlog-3',
      title: 'Devlog #3: Player Shield Powerup',
      date: '2026-03-23',
      displayDate: 'March 23, 2026',
      readTime: '1 min read',
      html:
        '<h3>What I worked on</h3>' +
        '<p>Added the first defensive powerup — a player shield — and got it fully hooked into the existing damage pipeline.</p>' +
        '<h3>What changed</h3>' +
        '<ul><li>Added a player shield powerup.</li><li>Fixed shield activation and damage-absorption logic.</li><li>Hooked the shield into the player&apos;s existing health and damage flow.</li></ul>' +
        '<h3>Problems I hit</h3>' +
        '<p>The shield initially absorbed damage in the wrong order relative to other damage modifiers, which needed a logic fix.</p>' +
        '<h3>What I learned</h3>' +
        '<p>Defensive powerups need to plug into a single, well-defined damage pipeline — bolting them on separately causes ordering bugs.</p>' +
        '<h3>Next devlog</h3>' +
        '<p>Introduce a new enemy type with area-of-effect explosions.</p>'
    },
    {
      id: 'devlog-4',
      title: 'Devlog #4: Bomber Enemy and Explosive Bullets',
      date: '2026-03-26',
      displayDate: 'March 26, 2026',
      readTime: '2 min read',
      html:
        '<h3>What I worked on</h3>' +
        '<p>Built a new bomber enemy type along with an explosive bullet variant, both centered around area damage and proximity-based tension.</p>' +
        '<h3>What changed</h3>' +
        '<ul><li>Added the bomber enemy with movement and explosion logic.</li><li>Added proximity ticking so the bomber telegraphs its explosion.</li><li>Built explosive bullets end-to-end: canvas feedback, core logic, and directional explosion effects.</li><li>Fixed a bug in the bomber&apos;s behavior and cleaned up audio issues.</li></ul>' +
        '<h3>Problems I hit</h3>' +
        '<p>Getting the bomber&apos;s proximity ticking to feel threatening without being unfair required several iterations on timing.</p>' +
        '<h3>What I learned</h3>' +
        '<p>Telegraphing enemy attacks (audio and visual ticking) matters as much as the mechanic itself — players need to see danger coming.</p>' +
        '<h3>Next devlog</h3>' +
        '<p>Add a dash ability and start work on a proper boss encounter.</p>'
    },
    {
      id: 'devlog-5',
      title: 'Devlog #5: Dash Movement and Tank Boss',
      date: '2026-03-28',
      displayDate: 'March 28, 2026',
      readTime: '2 min read',
      html:
        '<h3>What I worked on</h3>' +
        '<p>Added a dash movement option for the player and introduced the first boss encounter — a tank enemy with its own health system and spawner.</p>' +
        '<h3>What changed</h3>' +
        '<ul><li>Added dash movement for more mobility options.</li><li>Added the tank boss and a dedicated spawner for it.</li><li>Built a tank health bar and wired up tank health tracking.</li><li>Fixed tank movement and enemy spawning issues.</li></ul>' +
        '<h3>Problems I hit</h3>' +
        '<p>Tank movement initially fought with the spawner&apos;s placement logic, causing it to occasionally spawn stuck against level geometry.</p>' +
        '<h3>What I learned</h3>' +
        '<p>Boss enemies benefit from their own dedicated spawner and health system rather than reusing the generic enemy pipeline — it is worth the extra setup.</p>' +
        '<h3>Next devlog</h3>' +
        '<p>Finish the tank boss and add unlockable powerups.</p>'
    },
    {
      id: 'devlog-6',
      title: 'Devlog #6: Tank Boss Complete and Unlockable Powerups',
      date: '2026-04-01',
      displayDate: 'April 1, 2026',
      readTime: '2 min read',
      html:
        '<h3>What I worked on</h3>' +
        '<p>Closed out the tank boss with a rocket attack and a difficulty manager, then shifted focus to a progression system built around unlockable powerups.</p>' +
        '<h3>What changed</h3>' +
        '<ul><li>Added a tank rocket attack.</li><li>Built a difficulty manager to scale challenge over time.</li><li>Added a testing script and fixed audio issues.</li><li>Marked the tank boss as complete.</li><li>Added unlockable powerups and fixed the unlocking logic.</li></ul>' +
        '<h3>Problems I hit</h3>' +
        '<p>The unlocking logic had a state bug where powerups could unlock out of order under certain conditions.</p>' +
        '<h3>What I learned</h3>' +
        '<p>Writing a small testing script early made it much faster to verify boss attack patterns without playtesting the whole loop each time.</p>' +
        '<h3>Next devlog</h3>' +
        '<p>Build a proper entry scene and sequence for the unlock system.</p>'
    },
    {
      id: 'devlog-7',
      title: 'Devlog #7: Tank Entry Scene and Unlock Sequence',
      date: '2026-04-12',
      displayDate: 'April 12, 2026',
      readTime: '2 min read',
      html:
        '<h3>What I worked on</h3>' +
        '<p>Built a dedicated entry scene for the tank encounter and got the full powerup unlock sequence working end-to-end.</p>' +
        '<h3>What changed</h3>' +
        '<ul><li>Added a tank entry scene and fixed issues within it.</li><li>Fixed tank movement carried over from the boss work.</li><li>Implemented the unlocking sequence for powerups.</li><li>Fixed unlocking logic bugs and got the full sequence working reliably.</li></ul>' +
        '<h3>Problems I hit</h3>' +
        '<p>The unlock sequence needed several passes before state transitions (locked to unlocking to unlocked) were consistent across replays.</p>' +
        '<h3>What I learned</h3>' +
        '<p>Sequenced UI and gameplay moments like unlocks are much more reliable as an explicit state machine than as a chain of flags.</p>' +
        '<h3>Next devlog</h3>' +
        '<p>Polish the unlock sequence and build out the maze section.</p>'
    },
    {
      id: 'devlog-8',
      title: 'Devlog #8: Maze Section, Dialogue, and Reward Unlocking',
      date: '2026-04-27',
      displayDate: 'April 27, 2026',
      readTime: '3 min read',
      html:
        '<h3>What I worked on</h3>' +
        '<p>Polished the unlock sequence and then built out an entirely new maze section — including lighting, dialogue, and a reward-unlocking flow to cap it off.</p>' +
        '<h3>What changed</h3>' +
        '<ul><li>Polished the powerup unlock sequence.</li><li>Added the maze using a tile map, with darkness and a global URP lighting variable for atmosphere.</li><li>Switched maze lighting from a point light to a spot light and fixed camera size issues.</li><li>Added flares, music, and a dialogue manager for the maze section.</li><li>Added a new boss and fixed minor maze issues.</li><li>Got reward unlocking fully working, then fixed the maze manager and added entry, exit, and ending triggers.</li></ul>' +
        '<h3>Problems I hit</h3>' +
        '<p>The maze manager had a bug where the ending trigger could fire before the reward-unlocking sequence had finished, so I had to add an explicit check to gate it.</p>' +
        '<h3>What I learned</h3>' +
        '<p>Atmosphere-heavy sections like a dark maze need lighting decisions (point vs spot, global URP settings) made early — retrofitting them after gameplay is built is much more disruptive.</p>' +
        '<h3>Next devlog</h3>' +
        '<p>Final testing pass and wrap-up before submission.</p>'
    }
  ]
},
    // UNITY TIPS ----------------------------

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

    {
    slug: 'unity-centralized-update-system',
    title: 'Stop Putting Update() on Everything',
    excerpt: 'A scalable Unity architecture for reducing unnecessary Update() calls and gaining better control over large gameplay systems.',
    category: 'unity-tips',
    categoryLabel: 'Unity Tip',
    date: '2026-08-16',
    displayDate: 'Aug 16, 2026',
    author: 'Duke',
    featured: false,
    coverImage: null,
    tags: ['Unity', 'Performance', 'C#', 'Architecture', 'Optimization'],
    devlogs: [
        {
            id: 'tip-2',
            title: 'Unity Tip #2: Stop Putting Update() on Everything',
            date: '2026-08-16',
            displayDate: 'August 16, 2026',
            readTime: '5 min read',
            html:
                '<h3>The Problem</h3>' +
                '<p>One common scalability issue in Unity projects is having hundreds of gameplay objects each running their own <code>Update()</code> method. Enemies, projectiles, pickups, interactables, and other systems may all be receiving an Update call every frame, even when they do not actually need to perform any work.</p>' +

                '<pre><code>public class Enemy : MonoBehaviour\n{\n    private void Update()\n    {\n        CheckForPlayer();\n        UpdateMovement();\n        UpdateTarget();\n    }\n}</code></pre>' +

                '<p>A single Update call is usually cheap, but unnecessary per-frame work can become significant when multiplied across hundreds or thousands of objects.</p>' +

                '<h3>A Better Approach</h3>' +
                '<p>For larger systems, you can centralize your update logic and allow only registered objects to receive a custom tick. An interface is a simple way to define this behaviour.</p>' +

                '<pre><code>public interface ITickable\n{\n    void Tick(float deltaTime);\n}</code></pre>' +

                '<p>Your gameplay objects can then implement the interface instead of relying directly on <code>MonoBehaviour.Update()</code>.</p>' +

                '<pre><code>public class Enemy : MonoBehaviour, ITickable\n{\n    public void Tick(float deltaTime)\n    {\n        CheckForPlayer();\n        UpdateMovement(deltaTime);\n    }\n}</code></pre>' +

                '<h3>Centralized Tick Manager</h3>' +
                '<p>A manager can maintain a list of active tickable objects and update them from one central loop.</p>' +

                '<pre><code>public class TickManager : MonoBehaviour\n{\n    private readonly List&lt;ITickable&gt; tickables = new();\n\n    private void Update()\n    {\n        float deltaTime = Time.deltaTime;\n\n        for (int i = 0; i &lt; tickables.Count; i++)\n        {\n            tickables[i].Tick(deltaTime);\n        }\n    }\n\n    public void Register(ITickable tickable)\n    {\n        if (!tickables.Contains(tickable))\n            tickables.Add(tickable);\n    }\n\n    public void Unregister(ITickable tickable)\n    {\n        tickables.Remove(tickable);\n    }\n}</code></pre>' +

                '<h3>Why It Matters</h3>' +
                '<p>The biggest advantage is not simply reducing the number of <code>Update()</code> methods. A centralized system gives you control over <strong>when</strong> and <strong>how often</strong> different gameplay systems are updated.</p>' +

                '<ul><li>Register only active gameplay objects.</li><li>Unregister objects that no longer need updates.</li><li>Update distant AI less frequently.</li><li>Skip unnecessary processing for objects outside the gameplay area.</li><li>Centralize and profile gameplay update logic more easily.</li></ul>' +

                '<h3>Updating Distant Objects Less Frequently</h3>' +
                '<p>You can take this concept further by changing the update frequency based on distance or importance. For example, an enemy far away from the player might not need to perform expensive AI calculations every frame.</p>' +

                '<pre><code>if (distanceToPlayer &gt; 30f)\n{\n    // Update AI less frequently.\n}</code></pre>' +

                '<p>This approach can be especially useful for games with large numbers of enemies, NPCs, projectiles, environmental systems, or simulated objects.</p>' +

                '<h3>Do not Over-Optimize</h3>' +
                '<p>This does not mean every Unity project needs a custom update manager. If your game only has a few dozen active objects, normal <code>Update()</code> methods are usually perfectly reasonable.</p>' +

                '<p>The important lesson is to optimize based on an actual performance problem rather than removing Unity features simply because they might be inefficient.</p>' +

                '<h3>Takeaway</h3>' +
                '<p><code>Update()</code> is convenient, but convenience does not always scale. For larger systems, a centralized tick architecture can give you much more control over what gets updated, when it gets updated, and how frequently it runs.</p>'
        }
    ]
},
  
];

  /* ------------------- NOTHING TO BE CHANGED UNDER THIS LINE --------------------------------------------------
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
