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
];

module.exports = { tracks };
