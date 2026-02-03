// Tech stack icons mapping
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
  'Networking': '🔗'
};
function scrollToSection(id) {
  const element = document.getElementById(id);
  if (element) element.scrollIntoView({ behavior: 'smooth' });
}

// Projects data
const projects = [
  {
    title: 'Chess',
    description: 'Semester 2 End of Term project featuring a fully functional chess game with move validation and complete game logic.',
    link: 'https://github.com/Ali-Yousaf/chess',
    tags: ['C++', 'SFML']
  },
  {
    title: 'Gem Odyssey',
    description: 'First semester End of Term project. An engaging puzzle adventure game with gems, obstacles, and progressive levels.',
    link: 'https://github.com/Ali-Yousaf/Gem-Odyssey',
    tags: ['C++', 'SFML']
  },
  {
    title: 'Maze Runner',
    description: 'A low-level systems project built in x86 Assembly language demonstrating direct hardware interaction and optimization.',
    link: '#',
    tags: ['x86 Assembly']
  },
  {
    title: 'Pet Tracker App',
    description: 'Mobile application with a professionally designed UI in Figma and fully implemented functionality in Unity.',
    link: '#',
    tags: ['Unity', 'Figma', 'UI Design']
  },
  {
    title: 'Box Collider 2D',
    description: 'A physics-based puzzle game exploring collision mechanics and spatial reasoning with precise 2D physics.',
    link: 'https://monsterduke.itch.io/box-collider-2d',
    tags: ['Unity', 'Physics', '2D']
  },
  {
    title: 'Dungeon Crawler',
    description: 'Classic roguelike adventure with procedural generation, combat systems, and inventory management.',
    link: 'https://monsterduke.itch.io/dungeon-crawler',
    tags: ['Unity', 'Roguelike', 'Procedural']
  },
  {
    title: 'Tic Tac Toe (Multiplayer)',
    description: 'Real-time multiplayer implementation with networking, matchmaking, and smooth player interactions.',
    link: 'https://monsterduke.itch.io/tictactoe',
    tags: ['Unity', 'Multiplayer', 'Networking']
  },

  // 🔥 NEW PROJECTS 🔥

  {
    title: 'Flappy Bird (But Better)',
    description: 'A modern take on the classic Flappy Bird with improved mechanics, upgrades, power-ups, and smoother gameplay feel.',
    link: 'https://monsterduke.itch.io/', // replace with exact link if you want
    tags: ['Unity', '2D']
  },
  {
    title: 'Rocket League Auto Chat Plugin',
    description: 'A custom Rocket League plugin that automatically sends “What a save!” in chat whenever a goal is scored.',
    link: 'https://github.com/Ali-Yousaf/', // replace with plugin repo if public
    tags: ['C++']
  },
  {
    title: 'Pixelated UI Button Pack',
    description: 'A pixel-art UI pack featuring Play, Pause, and Arrow buttons with four color variants, designed for indie and retro-style games.',
    link: 'https://monsterduke.itch.io/', // replace with asset page if uploaded
    tags: ['UI Design', '2D']
  }
];

// Skills data
const skills = [
  { name: 'C++' },
  { name: 'C#' },
  { name: 'Unity Game Engine' },
  { name: 'Gameplay Programming' },
  { name: 'UI Design' },
  { name: 'Multiplayer Basics' },
  { name: 'Git / Version Control' },
  { name: '3D Modelling' }
];

// Social links
const socialLinks = [
  { name: 'GitHub', url: 'https://github.com/Ali-Yousaf/' },
  { name: 'Fiverr', url: 'https://www.fiverr.com/ali_yousaf121?public_mode=true' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/ali-yousaf-duke/' },
  { name: 'YouTube', url: 'https://www.youtube.com/channel/UC7KITlQNDJzdMbTiUMZ_K3A' },
  { name: 'Itch.io', url: 'https://monsterduke.itch.io/' },
  { name: 'Instagram', url: 'https://www.instagram.com/dukelabs1/' }
];

// Render projects
const projectsGrid = document.getElementById('projects-grid');
projects.forEach(p => {
  const card = document.createElement('div');
  card.className = 'project-card';
  const buttonText = ['Box Collider 2D', 'Dungeon Crawler', 'Tic Tac Toe (Multiplayer)'].includes(p.title) ? 'Play Game' : 'View Project';
  card.innerHTML = `
    <div class="project-content">
      <h3 class="project-title">${p.title}</h3>
      <p class="project-description">${p.description}</p>
      <div class="project-tags">${p.tags.map(t => `<span class="project-tag"><span class="tag-icon">${techIcons[t] || '💻'}</span>${t}</span>`).join('')}</div>
    </div>
    <a href="${p.link}" target="_blank" class="project-link">${buttonText}</a>
  `;
  projectsGrid.appendChild(card);
});

// Render skills
const skillsGrid = document.getElementById('skills-grid');
skills.forEach(s => {
  const badge = document.createElement('div');
  badge.className = 'skill-badge';
  badge.innerHTML = `<span class="skill-name">${s.name}</span>`;
  skillsGrid.appendChild(badge);
});

// Render social links
const socialLinksDiv = document.getElementById('social-links');
socialLinks.forEach(s => {
  const link = document.createElement('a');
  link.className = 'social-link';
  link.href = s.url;
  link.target = '_blank';
  link.innerHTML = `<span class="social-name">${s.name}</span>`;
  socialLinksDiv.appendChild(link);
});