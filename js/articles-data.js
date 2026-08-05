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
     html: `<h5>What I worked on</h5><p>...manually written HTML...</p>`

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
      date: '2026-08-04',
      displayDate: 'Aug 4, 2026',
      author: 'Duke',
      featured: false,
      coverImage: null,
      tags: ['Devlog', 'Unity', 'Dungeon Crawler'],
      devlogs: [
        {
          id: 'devlog-1',
          title: 'Devlog #1: Added player movement and animations',
          date: '2026-08-04',
          displayDate: 'August 4, 2026',
          readTime: '4 min read',
          html:
            '<h5>What I worked on</h5>' +
            '<p>Implemented player movement, input handling, and basic animations for walking, running, and attacking to validate the feel of the core loop.</p>' +
            '<h5>What changed</h5>' +
            '<ul><li>Added player movement controller with acceleration and dodge roll</li><li>Hooked up walk/run/attack animation states</li></ul>' +
            '<h5>Problems I hit</h5>' +
            '<p>Smooth acceleration felt off at higher speeds; attack collision missed fast-moving enemies.</p>' +
            '<h5>What I learned</h5>' +
            '<p>Simpler, deterministic movement produces more reliable combat hits; small hitboxes and consistent frame-based checks improved responsiveness.</p>' +
            '<h5>Next devlog</h5>' +
            '<p>Polish combat feedback with particles and sound, and add one enemy type with patrol behavior.</p>'
        },
        {
          id: 'devlog-2',
          title: 'Devlog #2: Added tilemaps and created a map',
          date: '2026-08-04',
          displayDate: 'August 4, 2026',
          readTime: '3 min read',
          html:
            '<h5>What I worked on</h5>' +
            '<p>Built a modular tilemap system and sketched the first playable level to test navigation and room flow.</p>' +
            '<h5>What changed</h5>' +
            '<ul><li>Implemented tilemap renderer and collision layers</li><li>Created a starter map with rooms and corridor transitions</li></ul>' +
            '<h5>Problems I hit</h5>' +
            '<p>Tile collisions occasionally caused the player to snag on corners; some tiles needed separate collision shapes.</p>' +
            '<h5>What I learned</h5>' +
            '<p>Separate collision geometry for walkable and blocking tiles simplified movement fixes and allowed visual-only tiles for decoration.</p>' +
            '<h5>Next devlog</h5>' +
            '<p>Iterate on tile collision and add props that affect player movement.</p>'
        },
        {
          id: 'devlog-3',
          title: 'Devlog #3: Added enemy and enemy AI behaviour',
          date: '2026-08-04',
          displayDate: 'August 4, 2026',
          readTime: '4 min read',
          html:
            '<h5>What I worked on</h5>' +
            '<p>Implemented an enemy entity with basic AI: idle, patrol, chase, and attack states to test combat interactions.</p>' +
            '<h5>What changed</h5>' +
            '<ul><li>Added enemy prefab with state machine for AI</li><li>Created basic pathing and line-of-sight checks</li></ul>' +
            '<h5>Problems I hit</h5>' +
            '<p>Pathing jittered in tight corridors and chasing could push enemies through thin walls if not clamped.</p>' +
            '<h5>What I learned</h5>' +
            '<p>Simple state machines are sufficient early on; later iterations can add smoother steering and A* for more complex maps.</p>' +
            '<h5>Next devlog</h5>' +
            '<p>Refine enemy pathing, add patrol variations, and tune combat balance.</p>'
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
            '<h5>What I worked on</h5><p>...</p>' +
            '<h5>What changed</h5><ul><li>...</li></ul>' +
            '<h5>Problems I hit</h5><p>...</p>' +
            '<h5>What I learned</h5><p>...</p>' +
            '<h5>Next devlog</h5><p>...</p>'
        }
        ------------------------------------------------------------------ */
      ]
    }

    /* ------------------------------------------------------------------------
       EXAMPLE — ADD A BRAND NEW ARTICLE
       Copy this whole block, paste it above this comment (or anywhere in the
       ARTICLES array, order doesn't matter), fill it in, and:
         - it appears as a new Article Card on journal.html automatically
         - it becomes viewable at article.html?slug=your-new-slug
         - it shows up under the matching filter chip automatically
       That's the entire process — one object, one file.
    ------------------------------------------------------------------------
    ,{
      slug: 'your-new-project',                 // must be unique + URL-safe
      title: 'Your New Project — Devlogs',
      excerpt: 'A one or two sentence summary shown on the card.',
      category: 'devlog',                       // all | devlog | unity-tips | shaders | postmortem | tutorial
      categoryLabel: 'Devlog',
      date: '2026-09-01',                       // most recent devlog date — controls grid ordering
      displayDate: 'Sep 1, 2026',
      author: 'Duke',
      featured: false,
      coverImage: null,                         // or 'assets/your-project-cover.jpg'
      tags: ['Devlog', 'Unity'],
      devlogs: [
        {
          id: 'devlog-1',
          title: 'Devlog #1: Short descriptive title',
          date: '2026-09-01',
          displayDate: 'September 1, 2026',
          readTime: '3 min read',
          html: '<h5>What I worked on</h5><p>...</p>'
        }
      ]
    }
    ------------------------------------------------------------------------ */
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
