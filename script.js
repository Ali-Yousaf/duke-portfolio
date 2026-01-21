// Scroll buttons
function scrollToSection(id) {
  const element = document.getElementById(id);
  if (element) element.scrollIntoView({ behavior: 'smooth' });
}

// Projects data
const projects = [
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
  }
];

// Skills data
const skills = [
  { name: 'Unity' },
  { name: 'C#' },
  { name: 'Gameplay Programming' },
  { name: 'UI Systems' },
  { name: 'Multiplayer Basics' },
  { name: 'Git / Version Control' }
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
  card.innerHTML = `
    <div class="project-content">
      <h3 class="project-title">${p.title}</h3>
      <p class="project-description">${p.description}</p>
      <div class="project-tags">${p.tags.map(t => `<span class="project-tag">${t}</span>`).join('')}</div>
    </div>
    <a href="${p.link}" target="_blank" class="project-link">Play Game</a>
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
