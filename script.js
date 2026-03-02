// ========================
// Custom Cursor
// ========================
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX; mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

// ========================
// Smooth Scroll
// ========================
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// ========================
// Scroll Reveal
// ========================
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = (i * 0.05) + 's';
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
);

// ========================
// Tech Icons
// ========================
const techIcons = {
  'Unity': '🎮', 'C++': '⚙️', 'SFML': '🎨', 'x86 Assembly': '🔧',
  'Figma': '🎯', 'UI Design': '✨', 'Physics': '⚛️', '2D': '📐',
  'Roguelike': '🗡️', 'Procedural': '🌀', 'Multiplayer': '🌐',
  'Networking': '🔗', 'C#': '💻'
};

// ========================
// Projects Data (updated)
// ========================
const projects = [
  { title: 'Chess', description: 'Semester 2 End of Term project featuring a fully functional chess game with move validation and complete game logic.', link: 'https://github.com/Ali-Yousaf/chess', tags: ['C++', 'SFML'], category: 'Games' },
  { title: 'Gem Odyssey', description: 'Engaging puzzle adventure game with gems, obstacles, and progressive levels.', link: 'https://github.com/Ali-Yousaf/Gem-Odyssey', tags: ['C++', 'SFML'], category: 'Games' },
  { title: 'Maze Runner', description: 'Low-level systems project in x86 Assembly demonstrating direct hardware interaction.', link: '#', tags: ['x86 Assembly'], category: 'Games' },
  { title: 'Pet Tracker App', description: 'Mobile app with UI in Figma and functionality in Unity.', link: '#', tags: ['Unity', 'Figma', 'UI Design'], category: 'Tools' },
  { title: 'Box Collider 2D', description: 'Physics-based puzzle game exploring collision mechanics.', link: 'https://monsterduke.itch.io/box-collider-2d', tags: ['Unity', 'Physics', '2D'], category: 'Games' },
  { title: 'Dungeon Crawler', description: 'Classic roguelike adventure with procedural generation, combat, inventory.', link: 'https://monsterduke.itch.io/dungeon-crawler', tags: ['Unity', 'Roguelike', 'Procedural'], category: 'Games' },
  { title: 'Tic Tac Toe (Multiplayer)', description: 'Real-time multiplayer with networking and matchmaking.', link: 'https://monsterduke.itch.io/tictactoe', tags: ['Unity', 'Multiplayer', 'Networking'], category: 'Games' },
  { title: 'Better Flappy Bird', description: 'Modern take with upgrades and power-ups.', link: 'https://monsterduke.itch.io/better-flappy-bird', tags: ['Unity', '2D'], category: 'Games' },
  { title: 'Blade in the Storm', description: 'A fast-paced game jam entry for Chill Jam #14 built around the theme of constant chaos. Slash through relentless waves of enemies in a storm of nonstop action.', link: 'https://monsterduke.itch.io/blade-in-the-storm', tags: ['Unity', '2D'], category: 'Games' },
  { title: 'Overdrive', description: 'Minimalist game with shapes as enemies where you progress by kills, unlock upgrades, and keep advancing through increasingly challenging waves.', link: 'https://monsterduke.itch.io/overdrive', tags: ['Unity', '2D', 'Gameplay Systems'], category: 'Games' },
  { title: 'Rocket League Auto Chat Plugin', description: 'Custom plugin that auto-sends chat messages.', link: 'https://github.com/Ali-Yousaf/', tags: ['C++'], category: 'Tools' },
  { title: 'Pixelated UI Button Pack', description: 'Pixel-art UI pack with buttons and color variants.', link: 'https://monsterduke.itch.io/', tags: ['UI Design', '2D'], category: 'Assets' }
];

// ========================
// Render Projects
// ========================
const projectsGrid = document.getElementById('projects-grid');

function renderProjects(category = 'All') {
  projectsGrid.innerHTML = '';

  const playableProjects = ['Box Collider 2D', 'Dungeon Crawler', 'Tic Tac Toe (Multiplayer)', 'Better Flappy Bird', 'Blade in the Storm', 'Overdrive'];

  const filteredProjects = (category === 'All'
    ? projects
    : projects.filter(p => p.category === category))
    .slice()
    .sort((a, b) => {
      const aP = playableProjects.includes(a.title) ? 0 : 1;
      const bP = playableProjects.includes(b.title) ? 0 : 1;
      return aP - bP;
    });

  filteredProjects.forEach((p, index) => {
    const card = document.createElement('div');
    card.className = 'project-card fade-in';
    card.style.animationDelay = (index * 0.07) + 's';

    const isPlayable = playableProjects.includes(p.title);
    const buttonText = isPlayable ? '▶ Play Game' : '→ View Project';
    const tagsHTML = p.tags.map(t => `<span class="project-tag"><span class="tag-icon">${techIcons[t] || '💻'}</span>${t}</span>`).join('');

    card.innerHTML = `
      <div class="project-content">
        <h3 class="project-title">${p.title}</h3>
        <p class="project-description">${p.description}</p>
        <div class="project-tags">${tagsHTML}</div>
      </div>
      <a href="${p.link}" target="_blank" rel="noopener noreferrer" class="project-link">${buttonText}</a>
    `;
    projectsGrid.appendChild(card);
    setTimeout(() => revealObserver.observe(card), 0);
  });
}

renderProjects();

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProjects(btn.dataset.category);
  });
});

// ========================
// Game Jams Data (updated)
// ========================
const gameJams = [
  {
    name: 'Chill Jam #14',
    theme: 'Constant Chaos',
    game: 'Blade in the Storm',
    gameLink: 'https://monsterduke.itch.io/blade-in-the-storm',
    resultsLink: 'https://itch.io/jam/chill-jam-14'
  },
  {
    name: 'Mini Jam 54',
    theme: 'Duality',
    game: 'Box Collider 2D',
    gameLink: 'https://monsterduke.itch.io/box-collider-2d',
    resultsLink: 'https://itch.io/jam/mini-jam-187-duality/rate/3665266'
  },
  {
    name: 'Minimalist Game Jam',
    theme: 'Minimalist Challenge',
    game: 'Overdrive',
    gameLink: 'https://monsterduke.itch.io/overdrive',
    resultsLink: 'https://itch.io/jam/minimalist-game-jam1'
  }
];

// ========================
// Render Game Jams
// ========================
const jamsList = document.getElementById('jams-list');

function renderJams() {
  jamsList.innerHTML = '';

  gameJams.forEach(jam => {
    const row = document.createElement('div');
    row.className = 'jam-row fade-in';

    row.innerHTML = `
      <div class="jam-left">
        <div class="jam-name">${jam.name}</div>
        <div class="jam-meta">
          <span class="jam-theme">
            <span class="jam-theme-quote">"</span>${jam.theme}<span class="jam-theme-quote">"</span>
          </span>
          <span class="jam-game">
            <span class="jam-game-sep"></span>
            <span class="jam-game-arrow">→</span>
            ${jam.game}
          </span>
        </div>
      </div>
      <div class="jam-right">
        <a href="${jam.gameLink}" target="_blank" rel="noopener noreferrer" class="jam-link">
          Play Entry <span class="jam-link-arrow">↗</span>
        </a>
        <a href="${jam.resultsLink}" target="_blank" rel="noopener noreferrer" class="jam-link">
          View Jam <span class="jam-link-arrow">↗</span>
        </a>
      </div>
    `;

    jamsList.appendChild(row);
    setTimeout(() => revealObserver.observe(row), 50);
  });
}

renderJams();

// ========================
// Skills Data
// ========================
const skillIcons = {
  'Unity': '🎮', 'C# / C++': '💻', 'Gameplay Systems': '🧩',
  'AI / FSMs': '🤖', 'Physics & Animation': '⚛️', 'UI / UX': '✨',
  '2D / 3D Games': '📐', 'Shader Graph / VFX (basic)': '🌈',
  'Git': '⎇', 'Aseprite': '🟪', 'Blender (Low Poly)': '⬡',
  'Basics of Multiplayer': '🌐', 'Python (basic)': '🐍'
};

const skillCategories = [
  { title: 'Game Development', subtitle: 'Core gameplay engineering', skills: [
    { name: 'Unity', tier: 'Expert' }, { name: 'Gameplay Systems', tier: 'Advanced' },
    { name: 'AI / FSMs', tier: 'Intermediate' }, { name: 'Physics & Animation', tier: 'Advanced' },
    { name: '2D / 3D Games', tier: 'Advanced' }, { name: 'Shader Graph / VFX (basic)', tier: 'Basic' }
  ]},
  { title: 'Programming', subtitle: 'Languages & architecture', skills: [
    { name: 'C# / C++', tier: 'Advanced' }, { name: 'Python (basic)', tier: 'Basic' }
  ]},
  { title: 'Design & Tools', subtitle: 'Production workflow', skills: [
    { name: 'UI / UX', tier: 'Intermediate' }, { name: 'Git', tier: 'Intermediate' },
    { name: 'Aseprite', tier: 'Intermediate' }, { name: 'Blender (Low Poly)', tier: 'Intermediate' }
  ]},
  { title: 'Networking', subtitle: 'Multiplayer fundamentals', skills: [
    { name: 'Basics of Multiplayer', tier: 'Intermediate' }
  ]}
];

// ========================
// Render Skills
// ========================
const skillsGrid = document.getElementById('skills-grid');

function renderSkills() {
  skillsGrid.innerHTML = '';
  skillCategories.forEach(category => {
    const group = document.createElement('div');
    group.className = 'skill-group fade-in';
    const skillsHTML = category.skills.map(s => `
      <div class="skill-chip">
        <span class="skill-chip-icon">${skillIcons[s.name] || '•'}</span>
        <span class="skill-chip-name">${s.name}</span>
        <span class="skill-chip-tier tier-${s.tier.toLowerCase()}">${s.tier}</span>
      </div>`).join('');
    group.innerHTML = `
      <div class="skill-group-header">
        <div class="skill-group-title">${category.title}</div>
        <div class="skill-group-subtitle">${category.subtitle}</div>
      </div>
      <div class="skill-chip-wrapper">${skillsHTML}</div>`;
    skillsGrid.appendChild(group);
    setTimeout(() => revealObserver.observe(group), 50);
  });
}

renderSkills();

// ========================
// Render Social Links
// ========================
const socialLinksDiv = document.getElementById('social-links');
const socialLinks = [
  { name: 'GitHub',    url: 'https://github.com/Ali-Yousaf/' },
  { name: 'Fiverr',    url: 'https://www.fiverr.com/ali_yousaf121?public_mode=true' },
  { name: 'LinkedIn',  url: 'https://www.linkedin.com/in/ali-yousaf-duke/' },
  { name: 'YouTube',   url: 'https://www.youtube.com/channel/UC7KITlQNDJzdMbTiUMZ_K3A' },
  { name: 'Itch.io',   url: 'https://monsterduke.itch.io/' },
  { name: 'Instagram', url: 'https://www.instagram.com/dukelabs1/' }
];

socialLinks.forEach(s => {
  const link = document.createElement('a');
  link.className = 'social-link fade-in';
  link.href = s.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.innerHTML = `<span class="social-name">${s.name}</span>`;
  socialLinksDiv.appendChild(link);
  setTimeout(() => revealObserver.observe(link), 50);
});

// Static scroll reveals
document.querySelectorAll('.about-inner, .section-tag, .section-title, .section-subtitle').forEach(el => {
  el.classList.add('fade-in');
  revealObserver.observe(el);
});