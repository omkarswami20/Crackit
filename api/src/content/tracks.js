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
      { slug: 'warm-up', title: 'Warm-up (Coding)', description: 'Start here. Tiny problems, one idea each: functions, conditions, loops and arrays.' },
      { slug: 'basics', title: 'Basics (Concepts)', description: 'Variables, equality, loops and core ideas explained.' },
      { slug: 'loops-and-logic', title: 'Loops & Logic (Coding)', description: 'Manual coding with loops, conditions and numbers.' },
      { slug: 'strings', title: 'Strings (Coding)', description: 'Manual coding with strings and characters.' },
      { slug: 'depth', title: 'Depth (Concepts)', description: 'Promises, this, call/apply/bind, prototypes, debounce, event delegation.' },
      { slug: 'depth-coding', title: 'Depth (Coding)', description: 'Data-shaping utilities written by hand: flatten, clone, group, chunk.' },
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
  {
    slug: 'logic-building',
    title: 'Logic Building',
    description: 'Patterns, output prediction and dry runs to train your thinking.',
    topics: [
      { slug: 'patterns', title: 'Pattern Printing (Coding)', description: 'Build star, number and shape patterns as strings.' },
      { slug: 'output-prediction', title: 'Output Prediction', description: 'Read the code and say what it prints, then see why.' },
      { slug: 'dry-run', title: 'Dry Run', description: 'Trace variables step by step like an interviewer expects.' },
    ],
  },
  {
    slug: 'dsa',
    title: 'DSA',
    description: 'Data structures and algorithms, written by hand.',
    topics: [
      { slug: 'arrays', title: 'Arrays', description: 'Traversal, prefix sums, in-place tricks.' },
      { slug: 'strings-and-hashing', title: 'Strings & Hashing', description: 'Frequency maps, anagrams, sets.' },
      { slug: 'two-pointers', title: 'Two Pointers', description: 'Sorted arrays, pairs, partitions.' },
      { slug: 'sliding-window', title: 'Sliding Window', description: 'Fixed and variable windows.' },
      { slug: 'trees', title: 'Trees', description: 'Binary trees given as level-order arrays.' },
      { slug: 'stack-and-queue', title: 'Stack & Queue', description: 'LIFO, FIFO, matching brackets, monotonic stacks.' },
      { slug: 'linked-lists', title: 'Linked Lists', description: 'Lists given as arrays: reverse, merge, cycles, middle.' },
      { slug: 'binary-search', title: 'Binary Search', description: 'Sorted arrays, boundaries, search on the answer.' },
      { slug: 'recursion', title: 'Recursion & Backtracking', description: 'Base case, subsets, permutations, combinations.' },
      { slug: 'graphs', title: 'Graphs', description: 'Adjacency lists and grids with BFS and DFS.' },
      { slug: 'sorting', title: 'Sorting', description: 'Write the classic sorts and use sorting to solve problems.' },
    ],
  },
  {
    slug: 'react',
    title: 'React & React Native',
    description: 'Hooks, rendering, state, React Native and machine-coding rounds.',
    topics: [
      { slug: 'react-basics', title: 'React Basics', description: 'JSX, props, state, rendering, keys.' },
      { slug: 'hooks', title: 'Hooks', description: 'useState, useEffect, useMemo, useRef and custom hooks.' },
      { slug: 'react-native', title: 'React Native', description: 'Core components, layout, lists, navigation, performance.' },
      { slug: 'machine-coding', title: 'Machine Coding', description: 'How to approach UI build rounds: todo, autocomplete, pagination.' },
    ],
  },
  {
    slug: 'node',
    title: 'Node.js',
    description: 'Event loop, async, streams, Express/Fastify and production habits.',
    topics: [
      { slug: 'node-core', title: 'Node Core', description: 'Event loop, modules, streams, async patterns.' },
      { slug: 'node-backend', title: 'Backend with Node', description: 'Middleware, errors, auth, performance.' },
      { slug: 'project-structure', title: 'Folder Structure & Architecture', description: 'Controller, service, repository, middleware, DTOs and how to lay out a project.' },
      { slug: 'express', title: 'Express.js', description: 'Routing, middleware, error handling and structure for Express apps.' },
      { slug: 'fastify', title: 'Fastify', description: 'Plugins, encapsulation, schemas, hooks, decorators and performance.' },
      { slug: 'nestjs', title: 'NestJS', description: 'Modules, controllers, providers, DI, pipes, guards and interceptors.' },
    ],
  },
  {
    slug: 'sql',
    title: 'SQL, PostgreSQL & MySQL',
    description: 'Queries, joins, indexes, transactions and the differences between engines.',
    topics: [
      { slug: 'sql-basics', title: 'SQL Basics', description: 'SELECT, joins, grouping, subqueries.' },
      { slug: 'sql-advanced', title: 'Indexes & Transactions', description: 'Indexes, ACID, isolation, normalization, window functions.' },
      { slug: 'postgresql', title: 'PostgreSQL', description: 'JSONB, MVCC, EXPLAIN, extensions.' },
      { slug: 'mysql', title: 'MySQL', description: 'Engines, InnoDB, replication, differences from Postgres.' },
    ],
  },
  {
    slug: 'mongodb',
    title: 'MongoDB',
    description: 'Documents, queries, aggregation, indexing and schema design.',
    topics: [
      { slug: 'mongo-basics', title: 'MongoDB Basics', description: 'Documents, CRUD, operators.' },
      { slug: 'mongo-advanced', title: 'Aggregation & Design', description: 'Aggregation pipeline, indexes, embedding vs referencing, sharding.' },
    ],
  },
];

module.exports = { tracks };
