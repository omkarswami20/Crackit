// Concept questions for the Hosting & Deployment track.

const host = (q) => ({ type: 'concept', topic: 'hosting/hosting-basics', tags: ['hosting', 'deployment'], ...q });
const ops = (q) => ({ type: 'concept', topic: 'hosting/deploy-and-operate', tags: ['hosting', 'deployment', 'devops'], ...q });

const questions = [
  host({
    id: 'host-types',
    difficulty: 'easy',
    title: 'Types of hosting',
    prompt: 'What are shared hosting, VPS, dedicated server, PaaS and static hosting?',
    shortAnswer: 'Shared: many sites on one server. VPS: your own virtual machine. Dedicated: a whole physical server. PaaS: you push code, provider runs it. Static: files served from a CDN.',
    answer:
      'Shared hosting is cheapest but you share resources and have little control. A VPS gives you a virtual machine with root access, so you install and manage everything. A dedicated server is a full physical machine for maximum performance and control. PaaS (Render, Railway, Heroku) builds and runs your code and handles scaling and TLS. Static hosting (Vercel, Netlify, GitHub Pages, S3 + CloudFront) serves prebuilt HTML, JS and CSS from a CDN, which is fast and cheap. Which to use depends on control needed, traffic, cost and how much operations work you want.',
    example: 'React build output (dist/) -> static hosting.\nNode API + database -> PaaS or a VPS.\nLarge game server -> dedicated or cloud VM.',
    useCase: 'Crackit can host the React frontend on static hosting and the Fastify API on a small VPS or PaaS, since the two are separate.',
    followUp: 'When would you choose a VPS over a PaaS? What are the downsides of shared hosting?',
    hints: ['Order them by how much you control and how much you must manage.'],
  }),

  host({
    id: 'host-dns-domain',
    difficulty: 'easy',
    title: 'Domains, DNS records and how a site loads',
    prompt: 'How do you point a domain to your server? Explain A, CNAME and the DNS lookup.',
    shortAnswer: 'Buy a domain, then add DNS records: an A record points the name to an IP address, a CNAME points it to another name.',
    answer:
      'When you type a domain, the browser asks DNS to turn it into an IP address, then connects to that IP. You control this by adding records at your DNS provider. An A record maps a name to an IPv4 address (AAAA for IPv6). A CNAME maps a name to another name, for example www to your PaaS hostname, but cannot be used on the bare root domain. MX records route email, TXT records hold verification and SPF data. Each record has a TTL that says how long resolvers may cache it, so changes can take minutes or hours to spread (propagation).',
    example: 'A      crackit.app      203.0.113.10\nCNAME  www              crackit.app\nCNAME  api              my-app.onrender.com\nTXT    crackit.app      "v=spf1 include:_spf.example.com ~all"',
    useCase: 'The frontend lives at crackit.app and the API at api.crackit.app, each record pointing to a different host.',
    followUp: 'What is TTL and why lower it before a migration? What is the difference between an A record and a CNAME?',
    hints: ['A name needs to end up as an IP address. Which record does that directly?'],
  }),

  host({
    id: 'host-https-tls',
    difficulty: 'medium',
    title: 'HTTPS, TLS certificates and Let\'s Encrypt',
    prompt: 'How do you enable HTTPS on your server and what does a TLS certificate do?',
    shortAnswer: 'A TLS certificate proves the server owns the domain and enables encryption. Get a free one from Let\'s Encrypt with certbot and renew it automatically.',
    answer:
      'A certificate, signed by a trusted certificate authority, binds your domain to a public key. During the TLS handshake the browser verifies it, then both sides agree on keys to encrypt the traffic. Let\'s Encrypt issues free 90-day certificates and the certbot tool obtains them and installs them in Nginx, and a timer renews them automatically. PaaS and CDN providers usually issue and renew certificates for you. After enabling HTTPS, redirect HTTP to HTTPS and consider HSTS so browsers always use HTTPS.',
    example: '$ sudo apt install certbot python3-certbot-nginx\n$ sudo certbot --nginx -d crackit.app -d www.crackit.app\n$ sudo certbot renew --dry-run',
    useCase: 'Without HTTPS, passwords and tokens travel in plain text on public Wi-Fi, and browsers show a "Not secure" warning.',
    followUp: 'What is HSTS? What happens when a certificate expires? What is a wildcard certificate?',
    hints: ['Who vouches that the server really owns the domain?'],
  }),

  ops({
    id: 'host-reverse-proxy-nginx',
    difficulty: 'medium',
    title: 'Nginx as a reverse proxy',
    prompt: 'What is a reverse proxy and why put Nginx in front of a Node.js app?',
    shortAnswer: 'A reverse proxy receives requests from the internet and forwards them to your app. Nginx adds HTTPS, compression, caching, static files and load balancing.',
    answer:
      'Node listens on a local port such as 7777 and should not be exposed directly. Nginx listens on ports 80 and 443, terminates TLS, serves static files quickly, compresses responses, applies limits, and forwards the rest to the app with proxy_pass. It can balance across several app instances and hide their internal addresses. The app should read the client IP from the X-Forwarded-For header, so you must enable trust proxy in the framework.',
    example: 'server {\n  listen 443 ssl;\n  server_name api.crackit.app;\n  location / {\n    proxy_pass http://127.0.0.1:7777;\n    proxy_set_header Host $host;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n    proxy_set_header X-Forwarded-Proto $scheme;\n  }\n}',
    useCase: 'One server runs the API on port 7777 and another app on port 8000. Nginx routes api.crackit.app and other.crackit.app to the right one, both over HTTPS on port 443.',
    followUp: 'What is the difference between a forward proxy and a reverse proxy? Why must the app trust X-Forwarded-For only from the proxy?',
    hints: ['Who talks to the internet: Node or Nginx?'],
  }),

  ops({
    id: 'host-env-secrets',
    difficulty: 'easy',
    title: 'Environment variables and secrets',
    prompt: 'How should configuration and secrets be handled when deploying an app?',
    shortAnswer: 'Keep config in environment variables, never commit secrets to Git, and use a different value per environment.',
    answer:
      'The twelve-factor approach stores configuration (database URL, JWT secret, allowed origins) in environment variables, so the same code runs in development, staging and production with different settings. A .env file is fine locally but must be in .gitignore. On servers, use the platform\'s secret store, a systemd EnvironmentFile with 600 permissions, or a secrets manager. Commit only a .env.example with placeholder values. The app should check required variables at startup and fail fast with a clear message. If a secret is ever pushed to Git, treat it as leaked and rotate it, because deleting the commit is not enough.',
    example: '# .env.example\nPORT=7777\nJWT_SECRET=change-me-to-48-random-chars\nTURSO_DATABASE_URL=file:./data/crackit.db\nCORS_ORIGINS=https://crackit.app',
    useCase: 'The production JWT secret differs from the development one, so a leaked dev .env gives nobody access to production.',
    followUp: 'Why do frontend (Vite) env variables become public in the bundle? How do you rotate a leaked secret?',
    hints: ['Code is shared with everyone. Which things must not be?'],
  }),

  ops({
    id: 'host-ci-cd',
    difficulty: 'medium',
    title: 'CI/CD pipeline',
    prompt: 'What is a CI/CD pipeline and how would you deploy a Node app automatically on every push?',
    shortAnswer: 'CI builds and tests every change automatically. CD deploys it automatically when the checks pass.',
    answer:
      'Continuous Integration runs install, lint and tests on every push or pull request so broken code is caught early. Continuous Delivery or Deployment then ships the passing build: it connects to the server (for example over SSH with a deploy key kept in repository secrets) or tells a PaaS to deploy, runs database migrations, restarts the service and checks the health endpoint. A good pipeline can roll back quickly if the new version fails the check. Common tools are GitHub Actions, GitLab CI and Jenkins.',
    example: '# .github/workflows/deploy.yml (outline)\non: { push: { branches: [main] } }\njobs:\n  test:   { steps: [checkout, setup-node, npm ci, npm test] }\n  deploy: { needs: test, steps: [ssh to server, git pull, npm ci, npm run migrate, systemctl restart crackit-api] }',
    useCase: 'A merged pull request reaches production in minutes with no manual copying of files, and a failing test blocks the release.',
    followUp: 'What is the difference between continuous delivery and continuous deployment? How would you do a zero-downtime deploy or rollback?',
    hints: ['Which steps would you otherwise do by hand after every change?'],
  }),

  ops({
    id: 'host-deploy-checklist',
    difficulty: 'hard',
    title: 'Deploying a full-stack app to a Linux VPS',
    prompt: 'Walk through deploying a React + Node app to a fresh Ubuntu VPS from start to finish.',
    shortAnswer: 'Secure SSH, install Node, copy the code, set env vars, run the API under systemd, serve the React build and proxy the API with Nginx, then add HTTPS.',
    answer:
      '1) Create the VM, point the domain with an A record and SSH in with a key. 2) Harden: sudo user, disable root and password login, enable ufw. 3) Install Node (LTS), Nginx and Git. 4) Clone the repo, run npm ci, create the .env with production values, run the migrations and seed. 5) Run the API as a systemd service under a non-root user. 6) Build the React app (npm run build) and serve its dist folder with Nginx, with a fallback to index.html for client-side routes. 7) Configure Nginx to proxy /api to the Node port. 8) Get a TLS certificate with certbot. 9) Check the health endpoint, logs and backups, and add monitoring. 10) Automate future deploys with CI/CD.',
    example: 'location / { root /var/www/crackit/dist; try_files $uri /index.html; }\nlocation /api/ { proxy_pass http://127.0.0.1:7777; }',
    useCase: 'This is the manual version of what a PaaS does for you, and knowing it makes you able to debug any hosting problem.',
    followUp: 'Why does a single-page app need try_files fallback? How would you back up the database and test the restore?',
    hints: ['Order matters: secure first, then install, then run, then expose, then encrypt.'],
  }),

  ops({
    id: 'host-monitoring-logging',
    difficulty: 'medium',
    title: 'Health checks, logging and monitoring',
    prompt: 'How do you know your deployed app is healthy, and how do you investigate a problem?',
    shortAnswer: 'Expose health endpoints, write structured logs, collect metrics and alerts, and keep backups.',
    answer:
      'A liveness endpoint (/health) says the process is up, and a readiness endpoint (/ready) also checks dependencies such as the database. Load balancers and orchestrators use them to route traffic and restart failures. Write structured JSON logs with a request id and read them with journalctl or a log service. Track metrics like request rate, error rate, latency and CPU, memory and disk, and alert on thresholds. Uptime monitors check from outside. Plan backups and test restoring them, because an untested backup is a hope, not a backup.',
    example: 'GET /health -> 200 {"status":"ok"}\nGET /ready  -> 503 {"status":"not-ready"}   // database unreachable\n$ journalctl -u crackit-api --since "10 min ago" | grep ERROR',
    useCase: 'An alert fires because the error rate jumped after a deploy, so the team reads the logs for that time window and rolls back.',
    followUp: 'What is the difference between liveness and readiness? What are the four golden signals?',
    hints: ['You need to find out about a problem before your users tell you.'],
  }),
];

module.exports = { questions };
