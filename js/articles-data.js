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
    coverImage: null,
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
            id: 'devlog-4',
            title: 'Devlog #4: Modular Interactions, Keys & Doors',
            date: '2026-08-19',
            displayDate: 'August 19, 2026',
            readTime: '3 min read',
            html:
            '<h3>What I worked on</h3>' +
            '<p>Added a throw force bar UI. Built a modular interaction framework using IInteractable, IPickupable, and IUsable.</p>' +
            '<h3>What changed</h3>' +
            '<ul><li>Charge-up throw bar with DOTween fade and color shift.</li>' +
            '<li>Unified pickup and interact under one E-press path.</li>' +
            '<li>Keys are now held items that unlock doors via left-click, like the flashlight.</li>' +
            '<li>Doors use an Animator trigger instead of a DOTween rotation.</li>' +
            '<li>Networked door lock/open state with NetworkVariables.</li>' +
            '<li>Added an IAutoInteractable interface so keyless doors open on sight.</li></ul>' +
            '<h3>Problems I hit</h3>' +
            '<p>A UI script disabled its own GameObject, killing its own Update loop. Fixed by using CanvasGroup alpha instead. Also avoided two components both implementing IPickupable on the same object.</p>' +
            '<h3>What I learned</h3>' +
            '<p>Small, composable interfaces made it easy to redesign how keys worked without touching the rest of the interaction code.</p>' +
            '<h3>Next devlog</h3>' +
            '<p>Only God knows.</p>'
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
