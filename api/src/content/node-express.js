// Concept questions for Express.js (Node track).

const q = (o) => ({ type: 'concept', topic: 'node/express', tags: ['node', 'express'], ...o });
const L = (...lines) => lines.join('\n');

const questions = [
  q({
    id: 'exp-what-is-express',
    difficulty: 'easy',
    title: 'What is Express and why is it called minimal?',
    prompt: 'What is Express.js and what does it mean that it is a minimal, unopinionated framework?',
    shortAnswer: 'Express is a small web framework on top of Node http that gives routing and a middleware pipeline, and leaves everything else to you.',
    answer:
      'Express is a thin layer over the Node.js http module. It adds routing, a middleware system and helpers on req and res (like res.json). It does not include an ORM, validation, auth, folder structure or a template of how to build an app. That is what "minimal and unopinionated" means: you pick your own libraries and structure. The upside is flexibility and a huge ecosystem. The downside is that every team invents its own structure, so you need conventions yourself. Express 5 is the current major version and adds things like automatic handling of rejected promises in handlers.',
    example: L(
      "const express = require('express');",
      'const app = express();',
      "app.get('/health', (req, res) => res.json({ ok: true }));",
      'app.listen(3000);'
    ),
    useCase: 'Building a REST API quickly where you want to choose your own database layer, validation library and auth approach.',
    followUp: 'What does Express give you that plain http does not? What does NestJS add on top of it?',
    hints: ['Think routing plus middleware, and nothing else built in.'],
  }),

  q({
    id: 'exp-app-req-res',
    difficulty: 'easy',
    title: 'app, req and res basics',
    prompt: 'What are the app, req and res objects in Express and what do you commonly use on them?',
    shortAnswer: 'app is the Express application, req is the incoming request, res is the response you build and send back.',
    answer:
      'app is created with express() and holds routes, middleware and settings. You call app.use, app.get, app.post and app.listen on it. req is an extended Node IncomingMessage: req.params (route params), req.query (query string), req.body (parsed body, needs a parser), req.headers, req.method, req.path, req.ip. res is an extended ServerResponse: res.status(code), res.json(obj), res.send(data), res.redirect(url), res.set(header, value), res.cookie(). A request must end with exactly one response, otherwise it hangs; sending twice throws "headers already sent".',
    example: L(
      "app.post('/users', (req, res) => {",
      '  const { name } = req.body;',
      "  res.status(201).json({ id: 1, name });",
      '});'
    ),
    useCase: 'Reading a user id from the URL, a JSON body from the client, and replying with a status code and JSON.',
    followUp: 'What happens if you call res.json twice in one handler? How do you set a status code and send JSON together?',
    hints: ['res.status() returns res, so you can chain it.'],
  }),

  q({
    id: 'exp-routing-router',
    difficulty: 'easy',
    title: 'Routing, express.Router, params and query',
    prompt: 'How does routing work in Express, and how do you use express.Router, route params and query strings?',
    shortAnswer: 'You map method plus path to a handler. express.Router groups related routes into a mountable mini-app. Params come from req.params, query from req.query.',
    answer:
      'A route is app.METHOD(path, ...handlers). Route params are written with a colon (/users/:id) and read from req.params.id, always as strings. Query string values (?page=2&limit=10) are read from req.query, also strings, so convert and validate them. express.Router() creates a modular router with its own routes and middleware, which you mount with app.use("/users", router). Routes are matched in the order they are declared, so put specific routes before generic ones like /users/:id. Note: Express 5 changed path syntax (for example a bare * wildcard must be named, like /*splat), and req.query is a getter.',
    example: L(
      "const router = require('express').Router();",
      "router.get('/', (req, res) => {",
      '  const page = Number(req.query.page) || 1;',
      '  res.json({ page });',
      '});',
      "router.get('/:id', (req, res) => res.json({ id: req.params.id }));",
      "module.exports = router;",
      "// app.js:  app.use('/api/users', router);"
    ),
    useCase: 'Splitting a big API into users, orders and products routers, each mounted under its own prefix.',
    followUp: 'Why can route order cause bugs? How would you handle an unknown route (404)?',
    hints: ['Params are in the path, query is after the question mark.'],
  }),

  q({
    id: 'exp-middleware-next',
    difficulty: 'easy',
    title: 'Middleware, next() and why order matters',
    prompt: 'What is middleware in Express, what does next() do, and why does the order matter?',
    shortAnswer: 'Middleware is a function (req, res, next) that runs in a chain. It can change req/res, end the response, or call next() to pass control on.',
    answer:
      'Express handles a request by running middleware and route handlers in the order they were registered. Each one receives (req, res, next). It can do work (log, parse, authenticate), then either send a response, which ends the chain, or call next() to continue. If it does neither, the request hangs. Calling next(err) skips normal handlers and jumps to error-handling middleware. Order matters because a middleware only affects what is registered after it: express.json() must come before routes that read req.body, auth must come before protected routes, and the 404 handler and error handler must come last.',
    example: L(
      'app.use((req, res, next) => {',
      '  console.log(req.method, req.url);',
      '  next();',
      '});',
      'app.use(express.json());   // must be before routes that use req.body',
      "app.use('/api', apiRouter);",
      "app.use((req, res) => res.status(404).json({ error: 'Not found' }));"
    ),
    useCase: 'A request logger, then body parser, then auth check, then the route handler, then the error handler.',
    followUp: 'What happens if a middleware forgets to call next()? What does next("route") do?',
    hints: ['Think of an assembly line where each step either hands over or stops.'],
  }),

  q({
    id: 'exp-middleware-types',
    difficulty: 'medium',
    title: 'Application-level, router-level and error-handling middleware',
    prompt: 'What are application-level, router-level and error-handling middleware, and how do they differ?',
    shortAnswer: 'Application-level is bound to app, router-level to a Router, and error-handling middleware has four arguments (err, req, res, next).',
    answer:
      'Application-level middleware is registered with app.use or app.METHOD and applies to the whole app (or a path prefix). Router-level middleware works the same way but is bound to an express.Router instance, so it only runs for requests entering that router, which is good for things like "all /admin routes need an admin check". Error-handling middleware is recognised by having exactly four parameters (err, req, res, next). It runs when next(err) is called or a handler throws, and it must be registered after the routes. You can also attach middleware to a single route: app.get("/x", auth, handler).',
    example: L(
      "app.use(requestId);                         // application-level",
      "adminRouter.use(requireRole('admin'));      // router-level",
      "app.get('/me', auth, meHandler);            // route-level",
      'app.use((err, req, res, next) => {          // error-handling (4 args)',
      "  res.status(err.status || 500).json({ error: err.message });",
      '});'
    ),
    useCase: 'Global logging at app level, an admin-only guard at router level, and one central error handler at the end.',
    followUp: 'What happens if your error handler only declares three parameters? Can you have several error handlers?',
    hints: ['Express detects an error handler by the function length of 4.'],
  }),

  q({
    id: 'exp-common-middleware',
    difficulty: 'easy',
    title: 'Built-in and common middleware',
    prompt: 'Which built-in and third-party middleware do you use in almost every Express API, and what does each do?',
    shortAnswer: 'express.json and express.urlencoded parse bodies, cors handles cross-origin, helmet sets security headers, morgan logs requests, express-rate-limit throttles clients.',
    answer:
      'express.json() parses JSON bodies into req.body and express.urlencoded({ extended: true }) parses HTML form bodies. express.static serves files. Common third-party ones: cors adds Access-Control headers so browsers on other origins can call your API (configure an allowed origin list, do not leave it open in production); helmet sets safe HTTP headers; morgan logs each request; express-rate-limit limits requests per IP to slow brute force and abuse; compression gzips responses; cookie-parser reads cookies. Register them near the top, before the routes.',
    example: L(
      "app.use(helmet());",
      "app.use(cors({ origin: ['https://app.example.com'] }));",
      "app.use(morgan('combined'));",
      "app.use(express.json({ limit: '100kb' }));",
      "app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));"
    ),
    useCase: 'A public login endpoint gets a stricter rate limit than the rest of the API to block password guessing.',
    followUp: 'Why set a body size limit? What does CORS protect and what does it not protect?',
    hints: ['Most of these are one app.use line near the top of app.js.'],
  }),

  q({
    id: 'exp-error-handling',
    difficulty: 'medium',
    title: 'Error flow, async errors in Express 4 vs 5, central handler',
    prompt: 'How do errors flow in Express, how do async errors differ between Express 4 and 5, and how do you build a central error handler?',
    shortAnswer: 'Sync throws and next(err) go to error middleware. In Express 4 rejected promises are not caught unless you call next(err); Express 5 forwards them automatically.',
    answer:
      'When a sync handler throws, or any code calls next(err), Express skips normal middleware and runs the error-handling middleware (four args). In Express 4, an async handler that throws or rejects is NOT caught: the promise rejection is unhandled and the request hangs, so you must wrap with try/catch and call next(err), or use a small asyncHandler wrapper (or the express-async-errors package). Express 5 handles this: if a handler returns a rejected promise, it calls next(err) for you. The best practice is one central error handler at the end that maps known errors (custom AppError with status code) to responses, hides stack traces in production and logs the unexpected ones.',
    example: L(
      '// Express 4 wrapper (not needed in Express 5)',
      'const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);',
      '',
      "app.get('/users/:id', asyncHandler(async (req, res) => {",
      '  const user = await userService.get(req.params.id);',
      "  if (!user) throw new AppError(404, 'User not found');",
      '  res.json(user);',
      '}));',
      '',
      'app.use((err, req, res, next) => {',
      '  const status = err.status || 500;',
      "  if (status >= 500) console.error(err);",
      "  res.status(status).json({ error: status >= 500 ? 'Internal error' : err.message });",
      '});'
    ),
    useCase: 'Services throw AppError(404) or AppError(409); one handler turns them into consistent JSON error responses, so controllers stay free of try/catch.',
    followUp: 'What if the response headers were already sent when the error happens? Why not leak err.stack to clients?',
    hints: ['In Express 4 a rejected promise is invisible to Express.', 'The error handler must be registered last.'],
  }),

  q({
    id: 'exp-validation',
    difficulty: 'medium',
    title: 'Request validation (Zod, express-validator, Joi)',
    prompt: 'How do you validate incoming requests in Express, and where should that validation live?',
    shortAnswer: 'Validate body, params and query in a middleware using a schema library such as Zod, Joi or express-validator, and reject bad input with 400 or 422 before the controller runs.',
    answer:
      'Never trust client input. A schema describes the allowed shape and types, and a reusable validate(schema) middleware runs it on req.body, req.params or req.query. On failure it returns 400 or 422 with readable messages; on success it replaces req.body with the parsed, typed, cleaned value (unknown fields stripped). Zod and Joi are schema-first and reusable; express-validator is a chain of checks per field. Validation checks format and rules, while business rules (is the email already taken?) belong in the service layer. Keeping it in middleware means controllers only see valid data.',
    example: L(
      "const { z } = require('zod');",
      "const createUser = z.object({ name: z.string().min(2), email: z.string().email() });",
      '',
      'const validate = (schema) => (req, res, next) => {',
      '  const r = schema.safeParse(req.body);',
      "  if (!r.success) return res.status(422).json({ errors: r.error.issues });",
      '  req.body = r.data;',
      '  next();',
      '};',
      '',
      "router.post('/', validate(createUser), controller.create);"
    ),
    useCase: 'Signup endpoint that must reject missing emails and extra fields like isAdmin before they reach the database.',
    followUp: 'Why strip unknown fields? What is mass assignment and how does validation help prevent it?',
    hints: ['Validate at the edge, then trust the cleaned data inside.'],
  }),

  q({
    id: 'exp-auth-jwt-roles',
    difficulty: 'medium',
    title: 'Authentication middleware with JWT and a role guard',
    prompt: 'How do you protect Express routes with JWT authentication and role-based authorization?',
    shortAnswer: 'An auth middleware verifies the Bearer token and sets req.user; a second middleware checks req.user.role against the allowed roles.',
    answer:
      'Authentication answers "who are you" and authorization answers "what can you do". The auth middleware reads the Authorization header (Bearer token), verifies the signature and expiry with jwt.verify and the secret from config, then attaches the payload to req.user and calls next(). If the token is missing or bad it responds 401. A role guard is a middleware factory, requireRole(...roles), that returns 403 when req.user.role is not allowed. Keep secrets in environment variables, use short expiry, and never put sensitive data in the token payload because it is only signed, not encrypted.',
    example: L(
      "const jwt = require('jsonwebtoken');",
      'const auth = (req, res, next) => {',
      "  const token = (req.headers.authorization || '').replace('Bearer ', '');",
      "  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }",
      "  catch { res.status(401).json({ error: 'Unauthorized' }); }",
      '};',
      "const requireRole = (...roles) => (req, res, next) =>",
      "  roles.includes(req.user.role) ? next() : res.status(403).json({ error: 'Forbidden' });",
      '',
      "router.delete('/:id', auth, requireRole('admin'), controller.remove);"
    ),
    useCase: 'Any logged-in user can read their profile, but only admins can delete users.',
    followUp: 'How do refresh tokens work and why? Where should the token be stored on the client (header vs httpOnly cookie)?',
    hints: ['401 means not authenticated, 403 means authenticated but not allowed.'],
  }),

  q({
    id: 'exp-static-files',
    difficulty: 'easy',
    title: 'Serving static files',
    prompt: 'How do you serve static files such as images or a built frontend with Express?',
    shortAnswer: 'Use the built-in express.static middleware pointed at a folder, optionally with a URL prefix and cache options.',
    answer:
      'express.static(root) serves files from a directory, mapping the URL path to the file path, and sends index.html for directory requests. Use an absolute path built with path.join(__dirname, ...) so it does not depend on the working directory. You can mount it under a prefix (/assets) and set maxAge for browser caching. For a single page app, add a fallback route that sends index.html for unknown non-API paths (in Express 5 the wildcard must be named, for example "/*splat"). In production, a CDN or reverse proxy like Nginx is usually better for heavy static traffic.',
    example: L(
      "const path = require('path');",
      "app.use('/assets', express.static(path.join(__dirname, 'public'), { maxAge: '7d' }));",
      "app.use(express.static(path.join(__dirname, 'client/dist')));"
    ),
    useCase: 'Serving user avatars from a public folder, or serving a React build from the same server in a small deployment.',
    followUp: 'Why prefer a CDN or Nginx for static files? How would you avoid exposing private files by mistake?',
    hints: ['Always build the folder path with path.join and __dirname.'],
  }),

  q({
    id: 'exp-req-body-undefined',
    difficulty: 'easy',
    title: 'Why is req.body undefined?',
    prompt: 'Why is req.body undefined in an Express handler and how do you fix it?',
    shortAnswer: 'No body parser ran for that request: express.json() is missing, registered after the route, or the Content-Type header does not match.',
    answer:
      'Express does not parse request bodies by itself. Common causes: you forgot app.use(express.json()); you registered it after the routes; the client did not send Content-Type: application/json (the parser skips other types); you sent form data or a file, which needs express.urlencoded or a multipart parser such as multer; or you mounted the parser on a different router. Note that in Express 4 req.body defaults to {} once a parser ran, while in Express 5 it stays undefined when no parser handled the request, so guard against it. Also set a size limit on the parser.',
    example: L(
      "app.use(express.json());                      // before routes",
      "app.use(express.urlencoded({ extended: true })); // HTML forms",
      "app.use('/api', routes);",
      '',
      '// File upload needs multipart:',
      "const upload = require('multer')();",
      "app.post('/avatar', upload.single('file'), handler);"
    ),
    useCase: 'A POST /login works in Postman but fails from a form, because the form sends urlencoded and only express.json was registered.',
    followUp: 'How are JSON, urlencoded and multipart bodies different? How do you accept raw bodies for webhook signature checks?',
    hints: ['Check middleware order and the Content-Type header.'],
  }),

  q({
    id: 'exp-app-server-supertest',
    difficulty: 'medium',
    title: 'Separating app.js and server.js, and testing with supertest',
    prompt: 'Why split an Express project into app.js and server.js, and how do you test the API with supertest?',
    shortAnswer: 'app.js builds and exports the Express app without listening; server.js imports it and calls listen. Tests import app directly with supertest.',
    answer:
      'If app.listen is inside the same file as the app, importing the app in a test starts a real server on a port, causing port clashes and open handles. By exporting the app from app.js (middleware and routes only) and keeping listen, env loading, DB connection and graceful shutdown in server.js, tests can import app and make HTTP-like calls with supertest, which binds an ephemeral port internally. This makes tests fast and isolated, and you can mock the service or repository layer. It also lets you reuse the app in serverless handlers.',
    example: L(
      '// app.js',
      "const app = express(); app.use(express.json()); app.use('/api', routes);",
      'module.exports = app;',
      '',
      '// server.js',
      "const app = require('./app');",
      "app.listen(process.env.PORT || 3000);",
      '',
      '// users.test.js',
      "const request = require('supertest');",
      "const app = require('./app');",
      "it('returns 200', async () => {",
      "  const res = await request(app).get('/api/health');",
      '  expect(res.status).toBe(200);',
      '});'
    ),
    useCase: 'CI runs hundreds of API tests in parallel without any port conflicts.',
    followUp: 'How do you handle the database in tests? How do you shut a server down gracefully on SIGTERM?',
    hints: ['Export the app, do not listen in it.'],
  }),

  q({
    id: 'exp-folder-structure',
    difficulty: 'medium',
    title: 'Recommended Express folder structure',
    prompt: 'What folder structure do you recommend for a medium-sized Express API, and why does each folder exist? Show a controller, service and route sample.',
    shortAnswer: 'Layer by responsibility: routes, controllers, services, models or repositories, middlewares, utils and config, with app.js and server.js at the entry.',
    answer:
      'Express has no required structure, so a layered layout keeps code testable. routes/ maps URLs to controllers and attaches middleware (auth, validation). controllers/ handle HTTP only: read req, call a service, shape the response and status code. services/ hold business logic and are independent of Express, so they can be unit-tested and reused (cron jobs, queues). models/ or repositories/ talk to the database (schemas, queries) so SQL or ORM details stay in one place. middlewares/ holds auth, validation, error handler, rate limit. utils/ has small helpers (AppError, asyncHandler, logger). config/ reads environment variables once and exports typed settings. app.js builds the app, server.js starts it. The rule: dependencies point inward (route -> controller -> service -> repository); a service must never touch req or res.',
    example: L(
      'src/',
      '  app.js              # express app, global middleware, mounts routes',
      '  server.js           # listen, DB connect, graceful shutdown',
      '  config/',
      '    index.js          # env vars, validated once',
      '  routes/',
      '    index.js          # mounts all routers under /api',
      '    user.routes.js',
      '  controllers/',
      '    user.controller.js',
      '  services/',
      '    user.service.js',
      '  models/             # or repositories/',
      '    user.model.js',
      '  middlewares/',
      '    auth.js  validate.js  errorHandler.js  rateLimit.js',
      '  utils/',
      '    AppError.js  asyncHandler.js  logger.js',
      'tests/',
      '  user.test.js',
      '',
      '// routes/user.routes.js',
      "router.post('/', validate(createUser), userController.create);",
      '',
      '// controllers/user.controller.js',
      'exports.create = async (req, res) => {',
      '  const user = await userService.create(req.body);',
      '  res.status(201).json(user);',
      '};',
      '',
      '// services/user.service.js',
      'exports.create = async (data) => {',
      "  if (await userRepo.findByEmail(data.email)) throw new AppError(409, 'Email taken');",
      '  return userRepo.insert(data);',
      '};'
    ),
    useCase: 'When the team adds a queue worker that also creates users, it calls userService.create directly with no HTTP code involved.',
    followUp: 'When would you switch to feature folders (users/, orders/) instead of layer folders? Is a repository layer always needed?',
    hints: ['Controller = HTTP, service = business rules, repository = database.'],
  }),

  q({
    id: 'exp-controller-vs-route',
    difficulty: 'easy',
    title: 'Controller file vs route file',
    prompt: 'What is the difference between a route file and a controller file in Express?',
    shortAnswer: 'The route file declares which URL and method uses which middleware and handler; the controller file contains the handler functions themselves.',
    answer:
      'A route file is a map: HTTP method plus path, the middleware chain (auth, validation) and the controller function to call. It has almost no logic, so you can read the whole API surface in one place. A controller file holds the handler functions: it pulls data from req, calls a service, and writes the response with the right status code. Separating them keeps routes readable, lets you reuse a controller in several routes, and makes controllers easy to unit-test by passing mock req and res. Business logic should go one level deeper into a service, not in either of them.',
    example: L(
      '// user.routes.js  (what URL runs what)',
      "router.get('/:id', auth, userController.getOne);",
      '',
      '// user.controller.js  (what happens)',
      'exports.getOne = async (req, res) => {',
      '  res.json(await userService.getById(req.params.id));',
      '};'
    ),
    useCase: 'A new developer opens routes/ to see all endpoints and protections, then jumps to the controller only when they need details.',
    followUp: 'Is it wrong to write the handler inline in the route? What logic should never be in a controller?',
    hints: ['Routes decide where, controllers decide what happens.'],
  }),

  q({
    id: 'exp-vs-fastify-nest',
    difficulty: 'medium',
    title: 'Express vs Fastify vs NestJS',
    prompt: 'Compare Express, Fastify and NestJS. When would you choose each?',
    shortAnswer: 'Express is minimal and the most widely known, Fastify is faster with built-in schema validation and plugins, NestJS is an opinionated TypeScript framework with structure and dependency injection.',
    answer:
      'Express: simplest, biggest ecosystem and community, great for small to medium APIs and learning, but no structure and no built-in validation, and slower than Fastify. Fastify: designed for speed and low overhead, built-in JSON schema validation and serialization, a plugin and encapsulation system, good TypeScript support and native async handling; a smaller but healthy ecosystem. NestJS: a full framework with modules, controllers, providers, dependency injection, decorators and strong conventions; it runs on top of Express or Fastify. It suits large teams and big codebases where consistent structure matters, at the price of a steeper learning curve and more boilerplate. Choose based on team size, performance needs and how much structure you want.',
    example: L(
      '// Express: you wire everything yourself',
      "app.get('/hi', (req, res) => res.json({ hi: 1 }));",
      '',
      '// Fastify: schema built in',
      "fastify.get('/hi', { schema: { response: { 200: { type: 'object', properties: { hi: { type: 'number' } } } } } }, async () => ({ hi: 1 }));",
      '',
      '// NestJS: decorators and DI',
      "@Controller('hi') class HiController { @Get() get() { return { hi: 1 }; } }"
    ),
    useCase: 'A startup MVP uses Express; a high-throughput service picks Fastify; a 30-developer enterprise product picks NestJS.',
    followUp: 'Can you move an Express app to NestJS gradually? Does framework speed usually matter compared to database speed?',
    hints: ['Flexibility vs speed vs structure.'],
  }),

  q({
    id: 'exp-security-checklist',
    difficulty: 'medium',
    title: 'Express security checklist',
    prompt: 'What security measures would you apply to a production Express API?',
    shortAnswer: 'Use helmet, strict CORS, rate limiting, input validation, body size limits, safe auth and secrets, HTTPS, parameterised queries, updated dependencies and no stack traces in responses.',
    answer:
      'Checklist: 1) helmet for secure headers and app.disable("x-powered-by"). 2) CORS with an explicit origin allow-list. 3) express-rate-limit, with a tighter limit on login. 4) Validate and sanitise all input with a schema; set express.json({ limit }). 5) Use parameterised queries or an ORM to stop SQL injection, and avoid passing req.body directly into NoSQL queries. 6) Hash passwords with bcrypt or argon2; keep JWT secrets and keys in environment variables; use short expiry and httpOnly, secure, sameSite cookies. 7) Serve over HTTPS and set trust proxy correctly behind a load balancer. 8) Do not leak stack traces or internal errors. 9) Run npm audit and keep dependencies updated. 10) Log security events but never log passwords or tokens. 11) Use authorization checks on every resource (prevent access to other users data).',
    example: L(
      "app.disable('x-powered-by');",
      'app.use(helmet());',
      "app.set('trust proxy', 1);              // behind Nginx or a load balancer",
      "app.use(cors({ origin: process.env.ALLOWED_ORIGINS.split(',') }));",
      "app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 10 }));",
      "app.use(express.json({ limit: '100kb' }));"
    ),
    useCase: 'A pre-launch review where the team walks through this list to close easy holes before going public.',
    followUp: 'What is an IDOR bug? Why does trust proxy matter for rate limiting by IP?',
    hints: ['Think headers, input, auth, secrets, dependencies, errors.'],
  }),

  q({
    id: 'exp-performance-tips',
    difficulty: 'medium',
    title: 'Express performance tips',
    prompt: 'How do you improve the performance of an Express app in production?',
    shortAnswer: 'Never block the event loop, compress responses, cache, use a cluster or process manager to use all CPU cores, optimise database access and run with NODE_ENV=production.',
    answer:
      'Node runs your JavaScript on one thread, so one slow synchronous task (big JSON parse, crypto.pbkdf2Sync, readFileSync, heavy loops) blocks every request. Use async APIs, move CPU work to worker threads or a job queue. Add compression (or let Nginx do it), and set cache headers or use Redis for hot data. Use the cluster module or PM2 or run several containers to use all CPU cores. Most latency is the database: add indexes, avoid N+1 queries, use pooling and pagination. Set NODE_ENV=production (it enables view caching and less verbose errors), avoid heavy logging in hot paths, and put Nginx or a CDN in front for TLS and static files. Measure first with profiling and load tests.',
    example: L(
      "const cluster = require('cluster');",
      "const os = require('os');",
      'if (cluster.isPrimary) {',
      '  os.cpus().forEach(() => cluster.fork());',
      "  cluster.on('exit', () => cluster.fork());",
      '} else {',
      "  require('./server');   // each worker runs the Express app",
      '}',
      '',
      "app.use(require('compression')());"
    ),
    useCase: 'An endpoint that hashes passwords with a sync function freezes the whole API under load; switching to async bcrypt fixes it.',
    followUp: 'How do you detect event loop blocking? Why is cluster not a fix for a single slow request?',
    hints: ['One thread: anything synchronous and slow blocks everyone.'],
  }),
];

module.exports = { questions };
