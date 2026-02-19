// Tech Icons Mapping
const techIcons = {
  'Unity': '🎮',
  'C++': '⚙️',
  'SFML': '🎨',
  'x86 Assembly': '🔧',
  'Figma': '🎯',
  'UI Design': '✨',
  'Physics': '⚛️',
  '2D': '📐',
  'Roguelike': '🗡️',
  'Procedural': '🌀',
  'Multiplayer': '🌐',
  'Networking': '🔗',
  'C#': '💻'
};

// Smooth scroll to section
function scrollToSection(id) {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
}

// Projects Data
const projects = [
  {
    title: 'Chess',
    description: 'Semester 2 End of Term project featuring a fully functional chess game with move validation and complete game logic.',
    link: 'https://github.com/Ali-Yousaf/chess',
    tags: ['C++', 'SFML'],
    category: 'Games'
  },
  {
    title: 'Gem Odyssey',
    description: 'Engaging puzzle adventure game with gems, obstacles, and progressive levels.',
    link: 'https://github.com/Ali-Yousaf/Gem-Odyssey',
    tags: ['C++', 'SFML'],
    category: 'Games'
  },
  {
    title: 'Maze Runner',
    description: 'Low-level systems project in x86 Assembly demonstrating direct hardware interaction.',
    link: '#',
    tags: ['x86 Assembly'],
    category: 'Games'
  },
  {
    title: 'Pet Tracker App',
    description: 'Mobile app with UI in Figma and functionality in Unity.',
    link: '#',
    tags: ['Unity', 'Figma', 'UI Design'],
    category: 'Tools'
  },
  {
    title: 'Box Collider 2D',
    description: 'Physics-based puzzle game exploring collision mechanics.',
    link: 'https://monsterduke.itch.io/box-collider-2d',
    tags: ['Unity', 'Physics', '2D'],
    category: 'Games'
  },
  {
    title: 'Dungeon Crawler',
    description: 'Classic roguelike adventure with procedural generation, combat, inventory.',
    link: 'https://monsterduke.itch.io/dungeon-crawler',
    tags: ['Unity', 'Roguelike', 'Procedural'],
    category: 'Games'
  },
  {
    title: 'Tic Tac Toe (Multiplayer)',
    description: 'Real-time multiplayer with networking and matchmaking.',
    link: 'https://monsterduke.itch.io/tictactoe',
    tags: ['Unity', 'Multiplayer', 'Networking'],
    category: 'Games'
  },
  {
    title: 'Flappy Bird (But Better)',
    description: 'Modern take with upgrades and power-ups.',
    link: 'https://monsterduke.itch.io/',
    tags: ['Unity', '2D'],
    category: 'Games'
  },
  {
    title: 'Rocket League Auto Chat Plugin',
    description: 'Custom plugin that auto-sends chat messages.',
    link: 'https://github.com/Ali-Yousaf/',
    tags: ['C++'],
    category: 'Tools'
  },
  {
    title: 'Pixelated UI Button Pack',
    description: 'Pixel-art UI pack with buttons and color variants.',
    link: 'https://monsterduke.itch.io/',
    tags: ['UI Design', '2D'],
    category: 'Assets'
  }
];

// Render Projects
const projectsGrid = document.getElementById('projects-grid');

function renderProjects(category = 'All') {
  projectsGrid.innerHTML = '';
  
  const filteredProjects = category === 'All' 
    ? projects 
    : projects.filter(p => p.category === category);

  filteredProjects.forEach(p => {
    const card = document.createElement('div');
    card.className = 'project-card';
    
    const playableProjects = ['Box Collider 2D', 'Dungeon Crawler', 'Tic Tac Toe (Multiplayer)'];
    const buttonText = playableProjects.includes(p.title) ? 'Play Game' : 'View Project';

    const tagsHTML = p.tags
      .map(t => `<span class="project-tag"><span class="tag-icon">${techIcons[t] || '💻'}</span>${t}</span>`)
      .join('');

    card.innerHTML = `
      <div class="project-content">
        <h3 class="project-title">${p.title}</h3>
        <p class="project-description">${p.description}</p>
        <div class="project-tags">${tagsHTML}</div>
      </div>
      <a href="${p.link}" target="_blank" rel="noopener noreferrer" class="project-link">${buttonText}</a>
    `;
    
    projectsGrid.appendChild(card);
  });
}

// Initial render
renderProjects();

// Filter Button Event Listeners
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    // Remove active class from all buttons
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    
    // Add active class to clicked button
    btn.classList.add('active');
    
    // Render projects for selected category
    renderProjects(btn.dataset.category);
  });
});

// Render Skills
const skillsGrid = document.getElementById('skills-grid');

const skillIcons = {
  'Unity': '🎮',
  'C# / C++': '💻',
  'Gameplay Systems': '🧩',
  'AI / FSMs': '🤖',
  'Physics & Animation': '⚛️',
  'UI / UX': '✨',
  '2D / 3D Games': '📐',
  'Shader Graph / VFX (basic)': '🌈',
  'Git': '⎇',
  'Aseprite': '🟪',
  'Blender (Low Poly)': '⬡',
  'Basics of Multiplayer': '🌐',
  'Python (basic)': '🐍'
};


const skillCategories = [
  {
    title: 'Game Development',
    subtitle: 'Core gameplay engineering',
    skills: [
      { name: 'Unity', tier: 'Expert' },
      { name: 'Gameplay Systems', tier: 'Advanced' },
      { name: 'AI / FSMs', tier: 'Intermediate' },
      { name: 'Physics & Animation', tier: 'Advanced' },
      { name: '2D / 3D Games', tier: 'Advanced' },
      { name: 'Shader Graph / VFX (basic)', tier: 'Basic' }
    ]
  },
  {
    title: 'Programming',
    subtitle: 'Languages & architecture',
    skills: [
      { name: 'C# / C++', tier: 'Advanced' },
      { name: 'Python (basic)', tier: 'Basic' }
    ]
  },
  {
    title: 'Design & Tools',
    subtitle: 'Production workflow',
    skills: [
      { name: 'UI / UX', tier: 'Intermediate' },
      { name: 'Git', tier: 'Intermediate' },
      { name: 'Aseprite', tier: 'Intermediate' },
      { name: 'Blender (Low Poly)', tier: 'Intermediate' }
    ]
  },
  {
    title: 'Networking',
    subtitle: 'Multiplayer fundamentals',
    skills: [
      { name: 'Basics of Multiplayer', tier: 'Intermediate' }
    ]
  }
];


function renderSkills() {
  skillsGrid.innerHTML = '';

  skillCategories.forEach(category => {
    const group = document.createElement('div');
    group.className = 'skill-group';

    const skillsHTML = category.skills
      .map(s => {
        const icon = skillIcons[s.name] || '•';

        return `
          <div class="skill-chip">
            <span class="skill-chip-icon">${icon}</span>
            <span class="skill-chip-name">${s.name}</span>
            <span class="skill-chip-tier tier-${s.tier.toLowerCase()}">
              ${s.tier}
            </span>
          </div>
        `;
      })
      .join('');

    group.innerHTML = `
      <div class="skill-group-title">${category.title}</div>
      <div class="skill-group-subtitle">${category.subtitle}</div>
      <div class="skill-chip-wrapper">
        ${skillsHTML}
      </div>
    `;

    skillsGrid.appendChild(group);
  });
}


renderSkills();

// Render Social Links
const socialLinksDiv = document.getElementById('social-links');
const socialLinks = [
  { name: 'GitHub', url: 'https://github.com/Ali-Yousaf/' },
  { name: 'Fiverr', url: 'https://www.fiverr.com/ali_yousaf121?public_mode=true' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/ali-yousaf-duke/' },
  { name: 'YouTube', url: 'https://www.youtube.com/channel/UC7KITlQNDJzdMbTiUMZ_K3A' },
  { name: 'Itch.io', url: 'https://monsterduke.itch.io/' },
  { name: 'Instagram', url: 'https://www.instagram.com/dukelabs1/' }
];

socialLinks.forEach(s => {
  const link = document.createElement('a');
  link.className = 'social-link';
  link.href = s.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.innerHTML = `<span class="social-name">${s.name}</span>`;
  socialLinksDiv.appendChild(link);
});
