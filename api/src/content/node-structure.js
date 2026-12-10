// Concept questions for Node.js project structure and architecture.

const st = (q) => ({ type: 'concept', topic: 'node/project-structure', tags: ['node', 'architecture', 'structure'], ...q });

const questions = [
  st({
    id: 'nst-why-structure',
    difficulty: 'easy',
    title: 'Why structure a backend project at all?',
    prompt: 'Express lets you put everything in one file. Why should you structure a backend project into folders and layers?',
    shortAnswer: 'Structure separates concerns so code is easy to find, test, change and share between people without breaking other parts.',
    answer:
      'A single file works for a demo, but real apps grow. When routing, validation, business rules and SQL are mixed together, every change touches many things, bugs hide, and tests need a real server and database. Structure gives each kind of code one home and one reason to change. A change in the database does not force a change in the HTTP layer. New team members know where to look. You can unit test business rules without starting a server. Structure also stops copy-paste, because shared logic lives in one place. The goal is not many folders for their own sake, but low coupling and high cohesion, so the project stays cheap to change as it grows.',
    example: 'Bad: app.js with 2000 lines holding routes, SQL, validation and email code.\nGood:\nsrc/\n  routes/\n  controllers/\n  services/\n  repositories/',
    useCase: 'A team of five works on an e-commerce API. With clear layers, one person changes the pricing rules while another changes the database, with few merge conflicts.',
    followUp: 'Can you over-structure a small project? How do you decide how many layers are enough?',
    hints: ['Think: one reason to change per file.', 'Testability is a big benefit.'],
  }),

  st({
    id: 'nst-layered-architecture',
    difficulty: 'medium',
    title: 'Layered architecture: route/controller, service, repository',
    prompt: 'Explain layered architecture in a Node API. What may and may not each layer do?',
    shortAnswer: 'Controller handles HTTP, service holds business rules, repository talks to the database. Each layer only calls the one below it.',
    answer:
      'The route/controller layer deals with HTTP: it reads the request, calls a service, and shapes the response and status code. It must not contain business rules or SQL. The service layer holds business logic such as pricing, permissions rules and workflows. It must not know about req, res, headers or status codes, and it should not write SQL. The repository layer is the only place that talks to the database or an external store. It must not contain business decisions. Calls flow one way: controller to service to repository, never upward or skipping layers. This is why you can swap Express for Fastify, or Postgres for Mongo, by changing only one layer, and why each layer can be tested alone with the layer below mocked.',
    example: 'POST /orders\n  orders.controller.js  -> parse req, call service, res.status(201).json(order)\n  orders.service.js     -> check stock, compute total, apply discount\n  orders.repository.js  -> INSERT INTO orders ...',
    useCase: 'A discount rule changes from 10 to 15 percent. Only the service changes. The route, the SQL and the response format stay the same.',
    followUp: 'Where would you put a rule like "a user can only cancel their own order"? What if a service needs data from two repositories?',
    hints: ['Dependencies point downward only.', 'HTTP types stop at the controller.'],
  }),

  st({
    id: 'nst-controller-thin',
    difficulty: 'easy',
    title: 'What is a controller and why keep it thin?',
    prompt: 'What does a controller do, and why should controllers stay thin?',
    shortAnswer: 'A controller translates HTTP into a service call and the result back into HTTP. Business logic in it is hard to reuse and test.',
    answer:
      'A controller is the entry point for a route handler. It extracts input from req (params, query, body, user), passes plain values to a service, and turns the result or error into a response with the right status code. It should not contain business rules, loops over data, or database calls. Keeping it thin matters because logic stuck in a handler is tied to Express: you cannot reuse it from a cron job, a queue worker or a CLI, and testing it needs fake req and res objects. Thin controllers are also easy to read, since each one is a few lines, and the real behavior lives in services that are plain functions.',
    example: 'async function createOrder(req, res) {\n  const order = await orderService.create(req.user.id, req.body);\n  res.status(201).json(order);\n}',
    useCase: 'The same "create order" logic is needed by an HTTP endpoint and by a nightly import job. Because it lives in a service, both call it.',
    followUp: 'Is it okay to do validation in the controller? How do you handle async errors in controllers in Express 4 vs 5?',
    hints: ['Controller = translate, not decide.'],
  }),

  st({
    id: 'nst-service-layer',
    difficulty: 'medium',
    title: 'What is a service and what does it own?',
    prompt: 'What is the service layer, and why must it not use req or res?',
    shortAnswer: 'The service holds business rules and workflows as plain functions that know nothing about HTTP, so they are reusable and easy to test.',
    answer:
      'A service implements what the application actually does: validate business rules, coordinate several repositories, run transactions, call other services or external APIs, and decide when to throw a domain error such as NotFoundError or ConflictError. It takes plain arguments and returns plain data. It must not use req, res, cookies or status codes, because then it is bound to HTTP and cannot be called from a worker, a script or a unit test without faking Express. Keeping it framework free also means that switching web frameworks does not touch business logic. A good test is whether you could call the service from a Node REPL with no server running.',
    example: 'async function transfer(fromId, toId, amount) {\n  if (amount <= 0) throw new BadRequestError("amount must be positive");\n  const from = await accounts.findById(fromId);\n  if (from.balance < amount) throw new ConflictError("insufficient funds");\n  return accounts.transfer(fromId, toId, amount); // one DB transaction\n}',
    useCase: 'A banking API enforces "no overdraft" in the service. The rule applies whether the request comes from REST, a queue message or an admin script.',
    followUp: 'Where do transactions belong? What is an anemic service and is it a problem?',
    hints: ['No req, res or status codes.', 'Throw domain errors, let the error handler map them to HTTP.'],
  }),

  st({
    id: 'nst-repository-layer',
    difficulty: 'medium',
    title: 'What is a repository (DAO) and why does SQL live only there?',
    prompt: 'What is a repository or DAO, and why should all SQL or database calls live only in it?',
    shortAnswer: 'A repository hides how data is stored behind simple methods like findById, so the rest of the app is independent of the database.',
    answer:
      'A repository exposes data access as a small set of methods such as findById, create or listByUser. Inside, it holds the SQL, ORM calls or driver code. Putting all queries there gives one place to optimize, secure (parameterized queries against injection) and change. Services depend on the method names, not on table names or query syntax, so you can swap Postgres for another store, add caching, or mock the repository in tests without a database. It should return plain objects and contain no business rules. If SQL is scattered across controllers and services, a schema change means hunting through the whole codebase and tests become slow and brittle.',
    example: 'class UserRepository {\n  constructor(db) { this.db = db; }\n  async findByEmail(email) {\n    const { rows } = await this.db.query("SELECT id, email FROM users WHERE email = $1", [email]);\n    return rows[0] || null;\n  }\n}',
    useCase: 'A column is renamed from name to full_name. Only the repository changes, and its returned objects keep the same shape for the services.',
    followUp: 'Repository vs DAO vs using an ORM directly: what is the difference? Where do you start a transaction that spans two repositories?',
    hints: ['Always use parameterized queries.', 'Tests can replace it with an in-memory fake.'],
  }),

  st({
    id: 'nst-middleware-pipeline',
    difficulty: 'medium',
    title: 'Middleware and the request pipeline',
    prompt: 'What is middleware, how does the request pipeline work, and what are typical examples?',
    shortAnswer: 'Middleware are functions that run in order on each request, and each can handle it, change it, or pass it on with next().',
    answer:
      'Middleware is a function (req, res, next) that sits between the incoming request and the final handler. Express runs them in the order they were registered. Each one can read or modify req and res, end the response, or call next() to continue, or next(err) to jump to the error handler. This pipeline lets you apply cross-cutting concerns once instead of in every handler. Order matters: body parsing must come before code that reads req.body, auth before protected routes, and the error handler last. Common examples are request logging, CORS, rate limiting, authentication, authorization, input validation, and the centralized error handler, which has four arguments (err, req, res, next).',
    example: 'app.use(express.json());\napp.use(requestLogger);\napp.use("/orders", authenticate, ordersRouter);\napp.use(notFound);\napp.use(errorHandler); // last',
    useCase: 'An authenticate middleware verifies the JWT once and sets req.user, so every protected route can trust it without repeating the check.',
    followUp: 'What happens if you forget to call next()? How does Express handle a rejected promise in a handler in v4 versus v5?',
    hints: ['Order of app.use matters.', 'Four arguments make an error middleware.'],
  }),

  st({
    id: 'nst-dto-validation',
    difficulty: 'medium',
    title: 'DTOs, validation schemas and validating at the edge',
    prompt: 'What is a DTO and a validation schema (Zod or Joi)? Why validate input at the edge of the app?',
    shortAnswer: 'A DTO is the defined shape of data crossing a boundary. A schema checks it at the edge so inner layers can trust the data.',
    answer:
      'Data from outside (body, query, params, headers) is untrusted and its type is unknown at runtime. A DTO describes the expected shape of request or response data, and a schema library such as Zod or Joi enforces it: required fields, types, ranges, formats, and unknown fields stripped. Validating at the edge, ideally in a middleware before the controller, means bad input is rejected early with a clear 400 and the services and repositories can assume clean, correctly typed data. This avoids repeated defensive checks, reduces injection and crash risk, and gives consistent error messages. Response DTOs also prevent leaking internal fields such as password hashes by returning only chosen fields. With Zod you can infer TypeScript types from the same schema, so runtime checks and types never drift.',
    example: 'const createUser = z.object({\n  email: z.string().email(),\n  age: z.number().int().min(18)\n});\nconst validate = (schema) => (req, res, next) => {\n  const r = schema.safeParse(req.body);\n  if (!r.success) return next(new ValidationError(r.error.issues));\n  req.body = r.data; next();\n};',
    useCase: 'A signup endpoint rejects a missing email with a 400 before touching the database, and strips an unexpected isAdmin field.',
    followUp: 'Why is TypeScript alone not enough for validation? Should services validate again?',
    hints: ['Types vanish at runtime.', 'Reject early, trust later.'],
  }),

  st({
    id: 'nst-config-module',
    difficulty: 'medium',
    title: 'A config/env module that fails fast',
    prompt: 'Why centralize configuration in one module, and what does failing fast mean?',
    shortAnswer: 'Read and validate process.env once at startup in one module, and crash immediately if something is missing or wrong.',
    answer:
      'Reading process.env all over the code scatters magic strings, gives you only strings (not numbers or booleans), and hides missing values until the code path runs in production. A config module loads environment variables once, validates them with a schema, converts types, applies defaults, and exports a frozen object. If DATABASE_URL or JWT_SECRET is missing, the process throws at startup and refuses to run. Failing fast is good because a crash at deploy time is found at once by your orchestrator and fixed, while a missing value found hours later under traffic causes confusing partial failures. Secrets stay in the environment and out of git, and tests can supply their own config.',
    example: 'const { z } = require("zod");\nconst env = z.object({\n  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),\n  PORT: z.coerce.number().default(3000),\n  DATABASE_URL: z.string().url(),\n  JWT_SECRET: z.string().min(32)\n}).parse(process.env); // throws on bad config\nmodule.exports = Object.freeze(env);',
    useCase: 'A deployment forgets JWT_SECRET. The container exits at boot with a clear message instead of signing tokens with undefined.',
    followUp: 'How do you handle different environments? Why not commit a .env file?',
    hints: ['Parse once, export a frozen object.', 'Env values are always strings.'],
  }),

  st({
    id: 'nst-centralized-errors',
    difficulty: 'medium',
    title: 'Centralized error handling with custom error classes',
    prompt: 'How do you do centralized error handling in an Express API using custom error classes?',
    shortAnswer: 'Throw typed errors (NotFoundError, ValidationError) anywhere and let one error middleware map them to status codes and a consistent JSON body.',
    answer:
      'Define a base AppError that extends Error with a statusCode, a machine readable code and an isOperational flag, then subclasses like NotFoundError (404), ValidationError (400) and ConflictError (409). Services and repositories throw these without knowing about HTTP details beyond the meaning. One error-handling middleware, registered last, receives every error passed to next(err): known operational errors become their status and message, while unknown errors are logged with a stack trace and returned as a generic 500 so internals do not leak. This removes try/catch response code from every controller, makes error format consistent for clients, and gives one place for logging and monitoring. Wrap async handlers (or use Express 5, which forwards rejections) so thrown errors reach it.',
    example: 'class AppError extends Error {\n  constructor(message, statusCode = 500, code = "INTERNAL") {\n    super(message); this.statusCode = statusCode; this.code = code;\n  }\n}\nclass NotFoundError extends AppError { constructor(what) { super(what + " not found", 404, "NOT_FOUND"); } }\n\napp.use((err, req, res, next) => {\n  const status = err.statusCode || 500;\n  if (status === 500) logger.error(err);\n  res.status(status).json({ error: { code: err.code || "INTERNAL", message: status === 500 ? "Server error" : err.message } });\n});',
    useCase: 'A service throws NotFoundError("order"). The client gets a clean 404 JSON, and no controller wrote any error code.',
    followUp: 'What is the difference between operational and programmer errors? When should the process crash?',
    hints: ['Error middleware has 4 arguments and goes last.', 'Never leak stack traces to clients.'],
  }),

  st({
    id: 'nst-feature-vs-layer-folders',
    difficulty: 'medium',
    title: 'Feature-based folders vs technical-layer folders',
    prompt: 'Compare organizing by technical layer (controllers/, services/) with organizing by feature (users/, orders/). When do you choose each?',
    shortAnswer: 'Layer folders are simple for small apps. Feature folders keep related code together and scale better as the app and team grow.',
    answer:
      'Layer-based layout groups files by type: all controllers together, all services together. It is easy to learn and fine for small projects, but a single feature is spread across many folders, so working on orders means jumping between four directories, and unrelated features get coupled by shared folders. Feature (module) based layout groups everything for one business area in one folder: routes, controller, service, repository and schema for orders. It gives high cohesion, makes it easy to see a feature boundary, lets teams own modules, and makes it simple to extract a module into its own service later. The trade-off is deciding where truly shared code goes, usually a shared or common folder. Choose layers for small apps and prototypes, and feature folders once you have many domains or several developers. Both can keep layered rules inside each feature.',
    example: 'By layer:               By feature:\nsrc/                    src/\n  controllers/            modules/\n    users.js                users/\n    orders.js                 users.routes.js\n  services/                   users.service.js\n    users.js                  users.repository.js\n    orders.js               orders/\n  repositories/               orders.routes.js ...',
    useCase: 'A growing marketplace API has users, orders, payments and catalog. Feature folders let the payments team work only inside modules/payments.',
    followUp: 'Can one module import another module internals? How would you expose a module public API?',
    hints: ['Cohesion: things that change together live together.', 'Shared code needs a clear home.'],
  }),

  st({
    id: 'nst-mvc-layered-clean',
    difficulty: 'hard',
    title: 'MVC vs layered vs clean/hexagonal architecture',
    prompt: 'At a high level, how do MVC, layered architecture and clean (hexagonal) architecture differ?',
    shortAnswer: 'MVC splits UI concerns, layered splits by responsibility top-down, and clean/hexagonal puts business logic in the center with dependencies pointing inward.',
    answer:
      'MVC separates Model, View and Controller; it comes from UI apps. In a JSON API the view is just the response format, so people often use it loosely as controller plus model. Layered architecture stacks controller, service and repository where each layer depends on the one below, so business logic ends up depending on the data layer. Clean and hexagonal (ports and adapters) architecture invert this: the domain and use cases sit in the center and define interfaces (ports) for what they need, like a UserRepository or an EmailSender. Outer adapters, such as an Express controller or a Postgres repository, implement or call those ports. Dependencies point inward, so the core has no import of Express or the database and is easy to test and to move to other tech. Cost: more files and indirection. For most CRUD APIs, layered with dependency injection is enough; use clean/hexagonal when the domain is complex or long lived.',
    example: 'Layered:   controller -> service -> repository -> DB\nHexagonal: HTTP adapter -> use case (core) <- DB adapter\n           (core owns the port interface; adapters implement it)',
    useCase: 'A payments core must run behind HTTP, queues and a CLI, and swap providers. Hexagonal ports make that straightforward.',
    followUp: 'What is the dependency inversion principle? Why can hexagonal be overkill for a simple CRUD app?',
    hints: ['Direction of dependencies is the key difference.', 'Ports are interfaces, adapters are implementations.'],
  }),

  st({
    id: 'nst-dependency-injection',
    difficulty: 'medium',
    title: 'Dependency injection and testing',
    prompt: 'What is dependency injection in Node, and how does it make testing easier?',
    shortAnswer: 'Pass dependencies (db, logger, services) in from outside instead of importing them inside, so tests can pass in fakes.',
    answer:
      'Dependency injection means a component receives what it needs rather than creating or requiring it itself. In Node this is usually done with factory functions or constructor arguments, no framework needed. A buildApp({ db }) function creates repositories with the db, services with the repositories, and controllers with the services, then returns an Express app. In production you pass a real database pool. In tests you pass an in-memory fake or a test database, so tests are fast, isolated and need no module mocking tricks. It also makes dependencies explicit and avoids hidden global singletons and circular imports. Frameworks like NestJS automate wiring with a container, but manual injection at a single composition root is simple and fully valid.',
    example: 'function buildApp({ db, logger }) {\n  const repo = createUserRepository(db);\n  const service = createUserService(repo);\n  const app = express();\n  app.use("/users", createUserRouter(service));\n  return app;\n}\n// test\nconst app = buildApp({ db: fakeDb, logger: silent });',
    useCase: 'A test for "register user" passes a fake repository that returns an existing email, and asserts the service throws ConflictError, with no database.',
    followUp: 'What is a composition root? When is a DI container worth it?',
    hints: ['Wire everything in one place.', 'Fakes replace real db in tests.'],
  }),

  st({
    id: 'nst-app-vs-server',
    difficulty: 'easy',
    title: 'Separating app creation from server start (app.js vs index.js)',
    prompt: 'Why split app creation (app.js) from starting the server (index.js or server.js)?',
    shortAnswer: 'app.js builds and exports the Express app, index.js calls listen, so tests can import the app without opening a port.',
    answer:
      'If the file that creates the app also calls app.listen, importing it in a test starts a real server, binds a port, and can cause port conflicts and open handles that keep the test process alive. By exporting a configured app from app.js (or a buildApp function) and calling listen only in index.js, tests can use a tool like supertest to send requests straight to the app in memory, with no port. The entry file is also the right place for process-level concerns: loading config, connecting to the database, listening, handling SIGTERM for graceful shutdown, and unhandledRejection logging. This keeps app construction pure and repeatable, and makes it easy to create many app instances with different dependencies.',
    example: '// app.js\nfunction buildApp({ db }) { const app = express(); /* ... */ return app; }\nmodule.exports = { buildApp };\n\n// index.js\nconst app = buildApp({ db: pool });\nconst server = app.listen(config.PORT);\nprocess.on("SIGTERM", () => server.close());\n\n// test\nawait request(buildApp({ db: fake })).get("/health").expect(200);',
    useCase: 'The CI test suite runs hundreds of API tests in parallel without any port clashes.',
    followUp: 'How do you do a graceful shutdown? What are open handles in Jest?',
    hints: ['listen only in the entry file.', 'Supertest takes an app, not a port.'],
  }),

  st({
    id: 'nst-recommended-folder-tree',
    difficulty: 'hard',
    title: 'Recommended folder structure for a medium REST API',
    prompt: 'Draw a recommended folder structure for a medium-sized Node REST API and explain what every folder and file is for.',
    shortAnswer: 'Entry and app split, config, feature modules with routes/controller/service/repository/schema, shared middleware and errors, plus tests and migrations.',
    answer:
      'Top level: package.json and lockfile, .env.example (documented variables, no secrets), .gitignore, README, and a Dockerfile. In src: index.js starts the server and handles shutdown; app.js builds the Express app and wires middleware and routes. config/ validates env and exports settings. db/ creates the connection pool and holds migrations and seeds. modules/ holds one folder per feature, each with routes (URL to controller map), controller (HTTP only), service (business rules), repository (SQL), and schema (Zod validation and DTOs). middleware/ has shared pieces: authenticate, validate, rateLimit, requestLogger, notFound and errorHandler. errors/ has AppError and its subclasses. lib or utils/ has small helpers such as a logger. tests/ mirrors modules with unit tests for services and integration tests using supertest. Every layer has one job, dependencies point down, and new features are added as new module folders.',
    example: 'my-api/\n  package.json\n  .env.example\n  Dockerfile\n  README.md\n  src/\n    index.js              start server, graceful shutdown\n    app.js                buildApp({ db }): middleware + routes\n    config/\n      index.js            validate env, export frozen config\n    db/\n      pool.js             connection pool\n      migrations/         schema changes in order\n      seeds/              dev data\n    modules/\n      users/\n        users.routes.js       URL -> controller\n        users.controller.js   HTTP in/out only\n        users.service.js      business rules\n        users.repository.js   all SQL\n        users.schema.js       Zod schemas / DTOs\n      orders/\n        ...same shape\n    middleware/\n      authenticate.js\n      validate.js\n      requestLogger.js\n      notFound.js\n      errorHandler.js\n    errors/\n      AppError.js         base + NotFound, Validation, Conflict\n    lib/\n      logger.js\n  tests/\n    unit/                 services with fake repositories\n    integration/          supertest against buildApp',
    useCase: 'A new developer adds a "payments" feature by copying the module shape, and knows exactly where each kind of code goes.',
    followUp: 'Where would you put shared code used by two modules? How would this change in a TypeScript or monorepo setup?',
    hints: ['index.js starts, app.js builds.', 'One folder per feature, same shape each time.', 'Shared middleware and errors live outside modules.'],
  }),
];

module.exports = { questions };
