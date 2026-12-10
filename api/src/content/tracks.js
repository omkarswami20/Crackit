const tracks = [
  {
    slug: 'flashcards',
    title: 'Flashcards & Full Forms',
    description: 'Full forms and one-line meanings you must be able to say instantly in an interview.',
    topics: [
      { slug: 'web-and-apis', title: 'Web & APIs', description: 'HTTP, REST, URLs, networking basics.' },
      { slug: 'databases', title: 'Databases', description: 'SQL, ACID, keys, NoSQL terms.' },
      { slug: 'javascript-and-frontend', title: 'JavaScript & Frontend', description: 'DOM, SPA, SSR, JSX and more.' },
      { slug: 'security-and-auth', title: 'Security & Auth', description: 'JWT, CORS, XSS, RBAC, OTP.' },
      { slug: 'tools-and-engineering', title: 'Tools & Engineering', description: 'CI/CD, SDLC, SOLID, UAT and team terms.' },
      { slug: 'cloud-linux-hosting', title: 'Cloud, Linux & Hosting', description: 'SSH, VPS, AWS, DNS, TLS, CI/CD and server terms.' },
      { slug: 'ai-and-modern-dev', title: 'AI & Modern Dev', description: 'LLM, RAG, MCP and AI tool terms.' },
    ],
  },
  {
    slug: 'javascript',
    title: 'JavaScript',
    description: 'Write it yourself: loops, basics and strings from the ground up.',
    topics: [
      { slug: 'basics', title: 'Basics (Concepts)', description: 'Variables, equality, loops and core ideas explained.' },
      { slug: 'loops-and-logic', title: 'Loops & Logic (Coding)', description: 'Manual coding with loops, conditions and numbers.' },
      { slug: 'strings', title: 'Strings (Coding)', description: 'Manual coding with strings and characters.' },
    ],
  },
  {
    slug: 'rest-api',
    title: 'REST API',
    description: 'HTTP methods, status codes, API design, security and caching, explained for interviews.',
    topics: [
      { slug: 'rest-basics', title: 'REST Basics', description: 'What REST is, methods, status codes, statelessness, security.' },
      { slug: 'design-and-practice', title: 'Design & Practice', description: 'URLs, pagination, versioning, errors, caching and CORS.' },
    ],
  },
  {
    slug: 'cloud',
    title: 'Cloud Computing',
    description: 'Cloud models, AWS core services, scaling, serverless, security and containers.',
    topics: [
      { slug: 'cloud-basics', title: 'Cloud Basics', description: 'IaaS, PaaS, SaaS, public and private cloud, regions.' },
      { slug: 'services-and-scaling', title: 'Services & Scaling', description: 'Core services, scaling, serverless, IAM and Docker.' },
    ],
  },
  {
    slug: 'linux-ssh',
    title: 'Linux & SSH',
    description: 'The Linux and remote-server skills every backend developer is asked about.',
    topics: [
      { slug: 'linux-essentials', title: 'Linux Essentials', description: 'Permissions, commands, pipes, services and users.' },
      { slug: 'ssh-and-remote', title: 'SSH & Remote Servers', description: 'Keys, config, tunnels and server hardening.' },
    ],
  },
  {
    slug: 'hosting',
    title: 'Hosting & Deployment',
    description: 'Domains, HTTPS, Nginx, CI/CD and deploying a full-stack app to a server.',
    topics: [
      { slug: 'hosting-basics', title: 'Hosting Basics', description: 'Hosting types, DNS, domains and HTTPS.' },
      { slug: 'deploy-and-operate', title: 'Deploy & Operate', description: 'Nginx, secrets, CI/CD, VPS deployment and monitoring.' },
    ],
  },
];

module.exports = { tracks };
