// Concept questions for Node.js / Fastify 5.

const f = (q) => ({ type: 'concept', topic: 'node/fastify', tags: ['fastify', 'node'], ...q });

const questions = [
  f({
    id: 'fas-what-is-fastify',
    difficulty: 'easy',
    title: 'What is Fastify and why is it fast?',
    prompt: 'What is Fastify, and what makes it faster than many other Node.js frameworks?',
    shortAnswer: 'A low-overhead Node.js web framework built around plugins and JSON Schema. It is fast because of schema-based serialization, a quick radix-tree router and little per-request work.',
    answer:
      'Fastify is a web framework focused on speed, low overhead and developer experience. Three things make it fast. First, if you give a response schema, Fastify compiles it with fast-json-stringify into a dedicated function, which is much quicker than the generic JSON.stringify. Second, it uses find-my-way, a radix-tree router, so route lookup stays fast even with many routes. Third, the core is small, hooks are run as simple arrays of async functions, and validation (Ajv) is compiled once at startup, not on every request. It also has a built-in pino logger and an encapsulated plugin system for structure.',
    example: `const app = require('fastify')({ logger: true });

app.get('/ping', {
  schema: { response: { 200: { type: 'object', properties: { ok: { type: 'boolean' } } } } },
}, async () => ({ ok: true }));

app.listen({ port: 3000, host: '0.0.0.0' });`,
    useCase: 'A high-traffic JSON API where throughput and low latency matter and you want validation and docs from the same schemas.',
    followUp: 'How much faster is it in real apps, where the database is usually the bottleneck? What does fast-json-stringify do with fields not in the schema?',
    hints: ['Think: compiled schemas, radix router, small core.'],
  }),

  f({
    id: 'fas-create-server-routes',
    difficulty: 'easy',
    title: 'Creating a server and basic routes',
    prompt: 'How do you create a Fastify 5 server and define basic routes?',
    shortAnswer: 'Call require("fastify")(options), add routes with app.get/post/etc. or app.route, then await app.listen({ port, host }).',
    answer:
      'You call the Fastify factory with options such as logger, then declare routes with shortcut methods (get, post, put, patch, delete) or the full app.route() form. A handler receives (request, reply). In Fastify 5, listen takes an options object, not positional arguments, and the default host is localhost, so in Docker you must pass host 0.0.0.0. Handlers can be async and simply return the value to send. Route params are in request.params, query in request.query, body in request.body. Always start the server with a try/catch or a callback so startup errors are visible.',
    example: `const fastify = require('fastify');
const app = fastify({ logger: true });

app.get('/users/:id', async (request) => {
  return { id: request.params.id, q: request.query.q };
});

app.post('/users', async (request, reply) => {
  reply.code(201);
  return request.body;
});

app.listen({ port: 3000, host: '0.0.0.0' }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});`,
    useCase: 'The first endpoints of any new service, like a health check and a simple CRUD resource.',
    followUp: 'What changed in Fastify 5 around listen() and the default host? Why use app.route() instead of the shortcuts?',
    hints: ['In Fastify 5 listen takes an object: { port, host }.'],
  }),

  f({
    id: 'fas-plugin-system',
    difficulty: 'medium',
    title: 'The plugin system and register()',
    prompt: 'How does the Fastify plugin system work? What does app.register() do?',
    shortAnswer: 'Everything is a plugin: an async function (app, opts). register() loads it into a new child context and awaits it before the server is ready.',
    answer:
      'A plugin is a function that receives the Fastify instance and an options object. You load it with app.register(plugin, opts). Fastify uses the avvio library to load plugins in order, so register is not run immediately: it is queued and resolved when you call ready() or listen(). Each registered plugin gets its own child instance (a new context), which inherits everything from its parent. Routes, hooks, decorators and other plugins are all added by plugins. Options such as prefix are passed in the opts object. This makes the app a tree of small, independent pieces that you can test and reuse.',
    example: `async function userRoutes(app, opts) {
  app.get('/', async () => [{ id: 1 }]);
}

app.register(userRoutes, { prefix: '/users' });
// GET /users/ now works

await app.ready(); // all plugins loaded`,
    useCase: 'Splitting an API into feature plugins (users, orders, auth), each with its own routes and hooks, loaded from one app.js.',
    followUp: 'Why is plugin loading asynchronous and ordered? What happens if a plugin throws while loading?',
    hints: ['The plugin signature is async (app, opts). Think of a tree of instances.'],
  }),

  f({
    id: 'fas-encapsulation-fp',
    difficulty: 'hard',
    title: 'Encapsulation and fastify-plugin',
    prompt: 'What is encapsulation in Fastify, and what does fastify-plugin (fp) change?',
    shortAnswer: 'Each plugin gets its own child scope, so decorators and hooks added inside are hidden from siblings and parents. fp skips that, so they are shared with the parent.',
    answer:
      'Fastify creates a new context for each registered plugin. Things a plugin adds (decorators, hooks, routes) live only in that context and its children, never in the parent or in sibling plugins. This stops one feature from leaking into another. But shared tools like a database connection or an auth decorator must be visible everywhere. Wrapping the plugin with fastify-plugin (fp) tells Fastify not to create a new scope, so what it adds lands on the parent instance. Rule of thumb: use fp for infrastructure plugins (db, jwt, config), and plain plugins for feature routes. fp can also declare a name and dependencies, and a minimum Fastify version.',
    example: `const fp = require('fastify-plugin');

// shared: visible to the whole app
module.exports = fp(async (app) => {
  app.decorate('db', createPool());
}, { name: 'db' });

// not wrapped: hook only applies to routes inside this plugin
async function adminRoutes(app) {
  app.addHook('onRequest', app.authenticate);
  app.get('/stats', async () => ({}));
}`,
    useCase: 'An admin-only plugin has an auth hook that must not affect public routes, while the db plugin is shared by all.',
    followUp: 'What happens if you forget fp on a plugin that decorates the app and a sibling tries to use the decorator? How do you list plugin dependencies?',
    hints: ['Without fp, decorators stay inside the child scope.'],
  }),

  f({
    id: 'fas-decorators',
    difficulty: 'medium',
    title: 'Decorators: decorate, decorateRequest, decorateReply',
    prompt: 'What are decorators in Fastify? Show how to add app.authenticate.',
    shortAnswer: 'Decorators add your own properties or methods to the app, request or reply objects, in a way Fastify can optimize and check.',
    answer:
      'decorate adds something to the Fastify instance (for example app.db or app.authenticate). decorateRequest and decorateReply add properties to every request or reply object. For request and reply, objects and arrays must not be passed as initial values because they would be shared between requests; use null as a placeholder, or the getter/setter form, and set the real value in a hook. Decorating up front keeps the object shape stable, which helps V8 performance. Fastify throws if you decorate the same name twice, and you can check with hasDecorator. Decorators are also scoped by encapsulation, so wrap with fp to share them.',
    example: `const fp = require('fastify-plugin');

module.exports = fp(async (app) => {
  app.decorateRequest('user', null);

  app.decorate('authenticate', async (request, reply) => {
    try {
      await request.jwtVerify(); // sets request.user
    } catch (err) {
      reply.send(err);
    }
  });
});

// usage
app.get('/me', { onRequest: [app.authenticate] }, async (req) => req.user);`,
    useCase: 'Sharing a database pool, a config object, or an auth guard across all route plugins without importing it everywhere.',
    followUp: 'Why should you not decorate a request with an object literal? What is the difference between decorate and a hook that sets a value?',
    hints: ['Use null as the initial value for request and reply decorators.'],
  }),

  f({
    id: 'fas-lifecycle-hooks',
    difficulty: 'hard',
    title: 'Request lifecycle and hook order',
    prompt: 'List the Fastify request lifecycle hooks in order and what each is for.',
    shortAnswer: 'onRequest, preParsing, preValidation, preHandler, handler, preSerialization, onSend, onResponse. onError and onTimeout run on failures, onClose at shutdown.',
    answer:
      'After routing, a request goes through: onRequest (first hook, body not parsed yet; good for auth and rate limits), preParsing (can change the raw payload stream), then body parsing, preValidation (before schema validation), validation, preHandler (after validation, before the handler; good for role checks and loading data), the handler itself, preSerialization (change the payload object before it becomes a string), onSend (change the final string or buffer, set headers), and onResponse (response already sent; for logging and metrics). onError runs when an error is thrown, before the error handler sends a reply. onTimeout and onRequestAbort cover timeouts and client aborts. onClose, onReady, onRoute and onRegister are application hooks, not request hooks. Hooks can be async, or take a done callback, but not both.',
    example: `app.addHook('onRequest', async (req) => { req.startedAt = Date.now(); });

app.addHook('preHandler', async (req, reply) => {
  if (!req.user) throw app.httpErrors.unauthorized();
});

app.addHook('onSend', async (req, reply, payload) => {
  reply.header('x-powered-by', 'crackit');
  return payload;
});

app.addHook('onResponse', async (req, reply) => {
  req.log.info({ ms: reply.elapsedTime }, 'done');
});`,
    useCase: 'Auth in onRequest, role checks in preHandler, response header changes in onSend and timing logs in onResponse.',
    followUp: 'Which hooks see the parsed body? Where would you compress or encrypt the response? What happens if a hook replies early?',
    hints: ['Body is parsed between preParsing and preValidation.'],
  }),

  f({
    id: 'fas-hooks-vs-middleware',
    difficulty: 'medium',
    title: 'Hooks vs Express middleware',
    prompt: 'How are Fastify hooks different from Express middleware?',
    shortAnswer: 'Hooks are attached to specific lifecycle stages and are scoped by encapsulation. Express middleware is one ordered chain that always runs by registration order.',
    answer:
      'In Express, everything is middleware (req, res, next) in one linear chain, and order of app.use calls decides everything. In Fastify, you hook into named stages (onRequest, preHandler and so on), so you choose exactly when code runs relative to parsing and validation. Hooks are scoped: a hook added inside a plugin only affects that plugin and its children. Hooks can be async functions, so you throw errors or return instead of calling next. Fastify also supports route-level hooks. If you really need Express-style middleware (for example an old library), @fastify/middie or @fastify/express add it, but native hooks and plugins are preferred.',
    example: `// Express
app.use((req, res, next) => { if (!req.headers.authorization) return res.sendStatus(401); next(); });

// Fastify
app.addHook('onRequest', async (req, reply) => {
  if (!req.headers.authorization) throw app.httpErrors.unauthorized();
});`,
    useCase: 'Migrating an Express auth middleware to a scoped onRequest hook that protects only the private route plugin.',
    followUp: 'What happens in Fastify if an async hook also calls done()? Can a hook stop the chain without throwing?',
    hints: ['Think scope and lifecycle stage, not just order.'],
  }),

  f({
    id: 'fas-json-schema-validation',
    difficulty: 'medium',
    title: 'JSON Schema validation for body, query, params and headers',
    prompt: 'How does Fastify validate requests, and what can you validate?',
    shortAnswer: 'Put a schema object on the route with body, querystring, params and headers keys. Fastify compiles them with Ajv and returns 400 on failure.',
    answer:
      'Fastify uses JSON Schema with Ajv. In route options, schema can have body, querystring, params, headers and response. Schemas are compiled once at startup, so validation at request time is fast. If validation fails Fastify sends a 400 error with a message like "body/email must match format email" before your handler runs. By default Ajv coerces types (for example the query string "5" becomes the number 5), removes additional properties only if you set removeAdditional, and applies defaults. You can reuse shared schemas with app.addSchema and $ref. Always set additionalProperties false for body schemas so clients cannot send surprise fields.',
    example: `app.post('/users', {
  schema: {
    body: {
      type: 'object',
      required: ['email', 'password'],
      additionalProperties: false,
      properties: {
        email: { type: 'string', format: 'email' },
        password: { type: 'string', minLength: 8 },
      },
    },
    querystring: { type: 'object', properties: { invite: { type: 'string' } } },
    params: { type: 'object', properties: { orgId: { type: 'integer' } } },
  },
}, async (req, reply) => reply.code(201).send({ ok: true }));`,
    useCase: 'Rejecting bad signup payloads automatically, and getting the same schema reused for Swagger docs.',
    followUp: 'What does type coercion do to query params? How do you customize the 400 error format?',
    hints: ['Schema keys: body, querystring, params, headers, response.'],
  }),

  f({
    id: 'fas-response-schema',
    difficulty: 'medium',
    title: 'Response schemas and serialization',
    prompt: 'What is a response schema in Fastify and why would you use it?',
    shortAnswer: 'A schema per status code that Fastify uses to serialize output fast and to drop fields you did not list, such as password hashes.',
    answer:
      'With schema.response you describe the shape of the output per status code, like 200 or 404. Fastify builds a fast serializer with fast-json-stringify. This gives two benefits: speed, and safety. Only properties in the schema are written, so a password_hash field returned by a database query will not leak. It also documents the API for Swagger. Types are enforced during serialization, for example a number is written as a number. If a required field is missing the serializer throws a 500. Response schemas are not validators for clients; they are for output, so keep them in sync with real data.',
    example: `app.get('/users/:id', {
  schema: {
    response: {
      200: {
        type: 'object',
        properties: { id: { type: 'integer' }, name: { type: 'string' } },
      },
    },
  },
}, async (req) => {
  // row also has passwordHash, it will NOT be sent
  return db.findUser(req.params.id);
});`,
    useCase: 'Making sure sensitive columns never reach the client even if a developer returns the whole DB row.',
    followUp: 'What happens to fields not in the schema? Can you use different schemas for 200 and 404?',
    hints: ['It is both a performance feature and a data-leak guard.'],
  }),

  f({
    id: 'fas-zod-typebox',
    difficulty: 'medium',
    title: 'Using Zod or TypeBox with Fastify',
    prompt: 'How can you use Zod or TypeBox instead of raw JSON Schema in Fastify?',
    shortAnswer: 'TypeBox builds real JSON Schema with TypeScript types. Zod needs a type provider (fastify-type-provider-zod) with its own validator and serializer compilers.',
    answer:
      'Fastify natively understands JSON Schema only. TypeBox creates plain JSON Schema objects with static TypeScript types, so it works with no extra layer (use @fastify/type-provider-typebox for types in handlers). Zod is not JSON Schema, so you set custom compilers with setValidatorCompiler and setSerializerCompiler, usually from fastify-type-provider-zod, which also converts Zod schemas to JSON Schema for Swagger. A simpler option in plain JavaScript is to keep Fastify schemas for the route and call zod inside the handler or a preValidation hook, but then you lose automatic docs and serializer speed. Pick one style across the project.',
    example: `// Zod with a type provider
const { serializerCompiler, validatorCompiler } = require('fastify-type-provider-zod');
const { z } = require('zod');

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.post('/users', {
  schema: { body: z.object({ email: z.string().email() }) },
}, async (req) => req.body.email);`,
    useCase: 'A team that already uses Zod on the front end shares the same schemas with the Fastify API.',
    followUp: 'What is the cost of validating inside the handler instead of the schema option? Why does Swagger need conversion for Zod?',
    hints: ['Zod needs custom validator and serializer compilers.'],
  }),

  f({
    id: 'fas-async-handlers-reply',
    difficulty: 'medium',
    title: 'Async handlers, reply.send and return values',
    prompt: 'What are the rules for sending a response in async handlers in Fastify?',
    shortAnswer: 'In an async handler, return the value or call reply.send, but not both. If you use reply.send in async code, return reply.',
    answer:
      'For an async handler, the returned value is sent as the response, so "return data" is enough. If you prefer reply.send(data), you must return reply (or await it) so Fastify knows the response is handled; otherwise it may log a warning about a promise resolving with undefined. Sending twice causes an error, and returning undefined without calling send leaves the request hanging. Use reply.code(201) before returning to change the status. If the handler throws or rejects, Fastify sends the error through the error handler. In callback-style (non-async) handlers you must call reply.send yourself and never return a promise. Do not mix callback and async styles.',
    example: `// good: return value
app.get('/a', async () => ({ ok: true }));

// good: reply.send with return
app.get('/b', async (req, reply) => {
  return reply.code(201).send({ created: true });
});

// bad: returns undefined and never sends, request hangs
app.get('/c', async (req, reply) => {
  setTimeout(() => reply.send('late'), 100);
});`,
    useCase: 'Choosing one clear style across the codebase so handlers never hang or double-send.',
    followUp: 'What if you need to send from a callback inside an async handler? How do you stream a response?',
    hints: ['Return the value, or return reply after send.'],
  }),

  f({
    id: 'fas-error-handling',
    difficulty: 'medium',
    title: 'Error handling: setErrorHandler, setNotFoundHandler, httpErrors',
    prompt: 'How do you handle errors and 404s in Fastify?',
    shortAnswer: 'Throw errors in handlers, format them in setErrorHandler, customize 404 with setNotFoundHandler, and create HTTP errors with @fastify/sensible httpErrors.',
    answer:
      'Any thrown or rejected error in a hook or handler goes to the error handler. By default Fastify uses the error statusCode (or 500) and sends a JSON body. You can set your own with app.setErrorHandler((error, request, reply) => ...) to log, hide internal messages and return one consistent format. Handlers are scoped, so a child plugin can have its own. setNotFoundHandler customizes the response for unknown routes, and it can have its own hooks. The @fastify/sensible plugin adds app.httpErrors (for example app.httpErrors.notFound("User not found")) and reply helpers. Validation errors have error.validation set, so you can map them to 400 or 422.',
    example: `app.register(require('@fastify/sensible'));

app.setErrorHandler((error, request, reply) => {
  request.log.error(error);
  const status = error.statusCode || 500;
  reply.code(status).send({
    error: status >= 500 ? 'Internal Server Error' : error.message,
    ...(error.validation && { details: error.validation }),
  });
});

app.setNotFoundHandler((req, reply) => {
  reply.code(404).send({ error: 'Route ' + req.url + ' not found' });
});

app.get('/users/:id', async (req) => {
  const user = await findUser(req.params.id);
  if (!user) throw app.httpErrors.notFound('User not found');
  return user;
});`,
    useCase: 'One JSON error shape for the whole API, with 500 details hidden from clients but logged.',
    followUp: 'Is the error handler encapsulated? How do you tell validation errors from other errors?',
    hints: ['error.statusCode and error.validation are the useful fields.'],
  }),

  f({
    id: 'fas-logging-pino',
    difficulty: 'easy',
    title: 'Logging with pino and request ids',
    prompt: 'How does logging work in Fastify, and how do request ids help?',
    shortAnswer: 'Fastify has pino built in: logger: true gives JSON logs, and request.log is a child logger that already includes a unique request id.',
    answer:
      'Pass logger: true or a pino options object when creating the server. Each request gets request.log, a child logger with a reqId field, so all lines of one request can be searched together. Fastify logs incoming request and completed response by default. Use genReqId to reuse an id from a header like x-request-id (set requestIdHeader) so ids follow a call across services. Use pino redact to remove secrets such as authorization headers. In development use pino-pretty as a transport; in production keep plain JSON for log tools. Use app.log outside requests and request.log inside them.',
    example: `const app = require('fastify')({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    redact: ['req.headers.authorization'],
  },
  requestIdHeader: 'x-request-id',
});

app.get('/orders', async (req) => {
  req.log.info({ userId: req.user?.id }, 'listing orders'); // includes reqId
  return [];
});`,
    useCase: 'Tracing one failed checkout through logs using its request id across API and worker services.',
    followUp: 'Why is pino fast? How do you stop tokens from appearing in logs?',
    hints: ['request.log is a child logger with reqId.'],
  }),

  f({
    id: 'fas-autoload-prefix',
    difficulty: 'medium',
    title: 'Autoloading routes and the prefix option',
    prompt: 'How do you organize and load many route modules in Fastify? What does prefix do?',
    shortAnswer: 'Register each route plugin with a prefix, or use @fastify/autoload to load a folder automatically. prefix is added in front of every route in that plugin.',
    answer:
      'The prefix option on register adds a path start to all routes inside the plugin, and prefixes nest, so registering a plugin with /api/v1 that registers another with /users gives /api/v1/users. You can write the register calls by hand in app.js (explicit and easy to read) or use @fastify/autoload, which scans a directory and registers every file as a plugin; folder names can become prefixes. Autoload removes boilerplate but hides what is loaded, so some teams prefer explicit registers. Remember that autoloaded files follow the same plugin rules, so infrastructure plugins that use fp should load before the routes that need them.',
    example: `const path = require('node:path');
const autoload = require('@fastify/autoload');

// explicit
app.register(require('./modules/users/routes'), { prefix: '/api/v1/users' });

// or automatic
app.register(autoload, { dir: path.join(__dirname, 'plugins') });
app.register(autoload, {
  dir: path.join(__dirname, 'modules'),
  options: { prefix: '/api/v1' },
});`,
    useCase: 'Adding a new feature folder and having its routes appear under /api/v1 without touching app.js.',
    followUp: 'What is the load order problem with autoload? How do you version an API with prefixes?',
    hints: ['Prefixes nest across registers.'],
  }),

  f({
    id: 'fas-folder-structure',
    difficulty: 'medium',
    title: 'Recommended Fastify folder structure',
    prompt: 'What folder structure do you recommend for a Fastify project, and why does each part exist?',
    shortAnswer: 'app.js builds the app, index.js starts it, plugins/ holds shared infrastructure, modules/<feature>/ holds routes, service, repository and schemas, plus config/, utils/ and tests/.',
    answer:
      'Group by feature, not by file type. app.js exports a function that builds and returns the Fastify instance without listening, so tests can import it. index.js (or server.js) only reads config, calls the builder, listens and handles shutdown. plugins/ has cross-cutting plugins wrapped with fp: db, auth/jwt, cors, rate limit, swagger. modules/<feature>/ has routes.js (HTTP only: schemas, status codes), service.js (business rules, no HTTP objects), repository.js (SQL or ORM calls) and schemas.js (JSON Schema or Zod). config/ loads and validates env variables once. utils/ holds small pure helpers and shared errors. tests/ mirrors modules and uses app.inject. This keeps layers separate, so you can test and change each one alone.',
    example: `src/
  index.js            # start: load config, build app, listen, shutdown
  app.js              # buildApp(opts): registers plugins and modules
  config/
    index.js          # read and validate env
  plugins/
    db.js             # fp: app.decorate('db')
    auth.js           # fp: jwt + app.authenticate
    cors.js
    rate-limit.js
    swagger.js
  modules/
    users/
      routes.js       # HTTP layer
      service.js      # business logic
      repository.js   # DB access
      schemas.js      # request and response schemas
    orders/
      ...
  utils/
    errors.js
    pagination.js
tests/
  users.test.js       # uses app.inject()`,
    useCase: 'A team of several developers adds features in separate folders without merge conflicts, and the same layout is used in every service.',
    followUp: 'Why must app.js not call listen? Where would you put code shared by two modules?',
    hints: ['app.js builds, index.js runs. Group by feature.'],
  }),

  f({
    id: 'fas-controller-vs-handler',
    difficulty: 'medium',
    title: 'Controllers vs route handlers in Fastify',
    prompt: 'Does Fastify use controller classes like Express or NestJS apps? How should handlers and services be split?',
    shortAnswer: 'Fastify does not need controller classes. Route handlers are plain functions that read the request, call a service and return data; business logic lives in services.',
    answer:
      'In Fastify the route file is the controller: it declares the schema, calls a handler function and sets the status. Classes are optional. A good rule is thin handlers: take values from request, call a service function, return the result or throw an HTTP error. The service has no knowledge of request or reply, so it can be tested without HTTP and reused by jobs or scripts. The repository talks to the database. If you want classes you can write them, but keep in mind that handlers lose the this binding unless you bind them, and Fastify binds this to the instance of the plugin context for normal functions. Functions and closures are the common style.',
    example: `// modules/users/routes.js
module.exports = async function (app) {
  const service = require('./service')(app.db);

  app.get('/:id', { schema: getUserSchema }, async (req) => {
    const user = await service.getById(req.params.id);
    if (!user) throw app.httpErrors.notFound('User not found');
    return user;
  });
};

// modules/users/service.js
module.exports = (db) => ({
  getById: (id) => db.query('select id, name from users where id = $1', [id]).then((r) => r.rows[0]),
});`,
    useCase: 'The same user service is used by an HTTP route and by a nightly cleanup script.',
    followUp: 'Where do you put validation, and where do you put business rules? What goes wrong if a service takes request and reply?',
    hints: ['Handlers translate HTTP, services hold the rules.'],
  }),

  f({
    id: 'fas-dependency-injection',
    difficulty: 'medium',
    title: 'Dependency injection with plugin options and decorators',
    prompt: 'How do you do dependency injection in Fastify without a DI container?',
    shortAnswer: 'Pass dependencies as plugin options or factory arguments, or read them from decorators like app.db. Tests then pass fakes.',
    answer:
      'Fastify does not ship a DI container. The simple pattern is: infrastructure is created once and decorated onto the app (app.db, app.mailer), and feature plugins either read the decorator or receive dependencies through the opts argument of register. Services are plain factory functions that take what they need: createUserService({ db, mailer }). In tests, you build the app with fake dependencies passed through buildApp({ db: fakeDb }). This is explicit and needs no decorators or reflection. If a project grows large, libraries like awilix or @fastify/awilix can add a container, or you can move to NestJS which has DI built in.',
    example: `// app.js
async function buildApp({ db } = {}) {
  const app = require('fastify')();
  app.decorate('db', db || (await createRealDb()));
  app.register(require('./modules/users/routes'), { prefix: '/users', mailer: realMailer });
  return app;
}

// routes.js
module.exports = async (app, opts) => {
  const service = createUserService({ db: app.db, mailer: opts.mailer });
};

// test
const app = await buildApp({ db: fakeDb });`,
    useCase: 'Running API tests against an in-memory fake instead of a real database.',
    followUp: 'When is a real DI container worth it? How is this different from importing a singleton module?',
    hints: ['Options in, fakes in tests.'],
  }),

  f({
    id: 'fas-testing-inject',
    difficulty: 'easy',
    title: 'Testing with app.inject()',
    prompt: 'How do you test a Fastify app without opening a port?',
    shortAnswer: 'Build the app without calling listen, then use app.inject({ method, url, payload }) which simulates an HTTP request in memory.',
    answer:
      'inject uses the light-my-request library to run a fake request through the full lifecycle (hooks, validation, handler, serialization) with no network. It is fast and has no port conflicts, so tests can run in parallel. It returns a response with statusCode, headers, body (string) and a json() helper. This is why app.js should export a builder and not call listen. Use the Node built-in test runner, Vitest or Jest; call await app.close() in an after hook to stop timers and DB connections. Use supertest only if you must test a real server. For integration tests, use a real test database or fake dependencies.',
    example: `const test = require('node:test');
const assert = require('node:assert');
const { buildApp } = require('../src/app');

test('GET /health', async (t) => {
  const app = await buildApp();
  t.after(() => app.close());

  const res = await app.inject({ method: 'GET', url: '/health' });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json(), { status: 'ok' });
});`,
    useCase: 'A CI pipeline that runs hundreds of endpoint tests in seconds without binding ports.',
    followUp: 'How do you send auth headers and JSON bodies with inject? Why call app.close() after tests?',
    hints: ['No listen, so no port. Use res.json().'],
  }),

  f({
    id: 'fas-official-plugins',
    difficulty: 'easy',
    title: 'Common official Fastify plugins',
    prompt: 'Name the main official @fastify plugins and what they do.',
    shortAnswer: 'cors, helmet, rate-limit, jwt, cookie, multipart, swagger, static and websocket cover most API needs.',
    answer:
      '@fastify/cors sets CORS headers. @fastify/helmet adds security headers. @fastify/rate-limit limits requests per client. @fastify/jwt signs and verifies JSON Web Tokens and adds request.jwtVerify. @fastify/cookie parses and sets cookies (and signed cookies). @fastify/multipart handles file uploads. @fastify/swagger generates an OpenAPI document from your route schemas, and @fastify/swagger-ui serves the docs page. @fastify/static serves files from a folder. @fastify/websocket adds WebSocket routes. Others: @fastify/sensible (httpErrors), @fastify/env (config), @fastify/autoload, @fastify/under-pressure (load protection), @fastify/compress. All are registered with app.register and many are wrapped with fp so they are available app-wide.',
    example: `app.register(require('@fastify/helmet'));
app.register(require('@fastify/cors'), { origin: ['https://app.example.com'], credentials: true });
app.register(require('@fastify/rate-limit'), { max: 100, timeWindow: '1 minute' });
app.register(require('@fastify/cookie'));
app.register(require('@fastify/jwt'), { secret: process.env.JWT_SECRET });
app.register(require('@fastify/multipart'), { limits: { fileSize: 5 * 1024 * 1024 } });`,
    useCase: 'Setting up a secure production API in minutes with maintained, well-tested building blocks.',
    followUp: 'Why is the order of registering plugins important? Which one would you use for API docs?',
    hints: ['All live under the @fastify scope on npm.'],
  }),

  f({
    id: 'fas-jwt-role-guard',
    difficulty: 'hard',
    title: 'JWT auth plugin and a role guard preHandler',
    prompt: 'How would you build JWT authentication and role-based access in Fastify?',
    shortAnswer: 'Register @fastify/jwt in an fp plugin, decorate app.authenticate to verify the token, and add a preHandler factory that checks request.user.role.',
    answer:
      'Create an infrastructure plugin wrapped with fp: register @fastify/jwt with a secret from config, then decorate app.authenticate, which calls request.jwtVerify() and puts the decoded payload on request.user. Protect routes with onRequest or preHandler: [app.authenticate]. For roles, write a function that returns a preHandler: it reads request.user.role and throws 403 if not allowed. Authentication answers "who are you" (401 on failure), authorization answers "are you allowed" (403 on failure). Keep tokens short-lived, use refresh tokens, and never put secrets in the payload. Use a plugin-level hook to protect a whole group of routes at once.',
    example: `// plugins/auth.js
module.exports = fp(async (app) => {
  app.register(require('@fastify/jwt'), { secret: app.config.JWT_SECRET });

  app.decorate('authenticate', async (req, reply) => {
    try { await req.jwtVerify(); }
    catch { throw app.httpErrors.unauthorized('Invalid or missing token'); }
  });
});

// utils/guards.js
const requireRole = (...roles) => async (req) => {
  if (!roles.includes(req.user.role)) throw httpErrors.forbidden('Not allowed');
};

// routes
app.delete('/users/:id', { onRequest: [app.authenticate], preHandler: [requireRole('admin')] }, handler);`,
    useCase: 'An admin-only delete endpoint where normal users get 403 and anonymous callers get 401.',
    followUp: 'Why 401 versus 403? Where would you check that the user still exists or is not blocked?',
    hints: ['A guard factory returns an async hook function.'],
  }),

  f({
    id: 'fas-rate-limit-route',
    difficulty: 'medium',
    title: 'Rate limiting per route',
    prompt: 'How do you set rate limits globally and per route in Fastify?',
    shortAnswer: 'Register @fastify/rate-limit with global defaults, then override with config.rateLimit on individual routes such as login.',
    answer:
      'Register @fastify/rate-limit once with a global max and timeWindow. The default key is the client IP, so set trustProxy correctly behind a load balancer, or use keyGenerator to limit by user id or API key. On a route, set config: { rateLimit: { max: 5, timeWindow: "1 minute" } } for a stricter limit, or rateLimit: false to skip it. The plugin adds headers such as x-ratelimit-remaining and replies with 429 when exceeded. By default counters are in memory, so with several instances you should use the redis option so the limit is shared. Strict limits on login and password reset slow brute-force attacks.',
    example: `await app.register(require('@fastify/rate-limit'), {
  global: true,
  max: 100,
  timeWindow: '1 minute',
});

app.post('/auth/login', {
  config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
}, loginHandler);

app.get('/health', { config: { rateLimit: false } }, async () => ({ ok: true }));`,
    useCase: 'Protecting the login endpoint from password guessing while allowing normal browsing traffic.',
    followUp: 'Why does an in-memory store fail with many instances? Why can the key be wrong behind a proxy?',
    hints: ['Per-route override goes in route config.'],
  }),

  f({
    id: 'fas-graceful-shutdown',
    difficulty: 'hard',
    title: 'Graceful shutdown and onClose',
    prompt: 'How do you shut a Fastify server down gracefully?',
    shortAnswer: 'On SIGTERM or SIGINT call await app.close(), which stops accepting requests, waits for in-flight ones and runs onClose hooks to release resources.',
    answer:
      'Container platforms send SIGTERM before killing a process. Listen for it and call app.close(). Fastify stops accepting new connections, lets running requests finish (with return503OnClosing and forceCloseConnections options to control idle keep-alive connections) and then runs onClose hooks in reverse order, where plugins close DB pools, queues or Redis clients. Put the cleanup inside the plugin that created the resource, with addHook("onClose"), so it cannot be forgotten. Add a hard timeout so a stuck connection cannot block exit forever. Also handle unhandled rejections by logging and exiting, and let the process manager restart.',
    example: `// plugins/db.js
module.exports = fp(async (app) => {
  const pool = createPool(app.config.DATABASE_URL);
  app.decorate('db', pool);
  app.addHook('onClose', async () => { await pool.end(); });
});

// index.js
const app = await buildApp();
await app.listen({ port: 3000, host: '0.0.0.0' });

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () => {
    app.log.info('shutting down');
    await app.close();
    process.exit(0);
  });
}`,
    useCase: 'A rolling deploy on Kubernetes where old pods finish current requests and close DB connections before exiting.',
    followUp: 'What does forceCloseConnections do? In what order do onClose hooks run?',
    hints: ['Close in the plugin that opened the resource.'],
  }),

  f({
    id: 'fas-trust-proxy',
    difficulty: 'medium',
    title: 'trustProxy',
    prompt: 'What is the trustProxy option in Fastify and when do you need it?',
    shortAnswer: 'It tells Fastify to trust X-Forwarded-* headers from a proxy, so request.ip, hostname and protocol show the real client values.',
    answer:
      'Behind Nginx, a cloud load balancer or a CDN, the TCP connection comes from the proxy, so request.ip would be the proxy address. The proxy adds X-Forwarded-For, X-Forwarded-Proto and X-Forwarded-Host. With trustProxy set, Fastify reads those headers to fill request.ip, request.protocol and request.hostname. You can set true (trust all, only safe if the app is reachable only through the proxy), a number of hops, an IP or CIDR list. Wrong settings let clients fake their IP by sending their own header, which breaks rate limiting and audit logs. Rate limiting and secure cookies depend on this setting.',
    example: `const app = require('fastify')({
  logger: true,
  trustProxy: 1, // trust one proxy hop (for example the load balancer)
});

app.get('/ip', async (req) => ({ ip: req.ip, protocol: req.protocol }));`,
    useCase: 'Per-client rate limiting and correct IP logs when the API runs behind Nginx or an AWS load balancer.',
    followUp: 'What can go wrong with trustProxy: true if the app is also reachable directly? How is X-Forwarded-For built with several proxies?',
    hints: ['Without it, request.ip is the proxy address.'],
  }),

  f({
    id: 'fas-body-limit',
    difficulty: 'easy',
    title: 'Body size limit',
    prompt: 'How do you limit the request body size in Fastify?',
    shortAnswer: 'Set bodyLimit in the server options (default 1 MiB) or per route; bigger bodies get a 413 error.',
    answer:
      'Fastify rejects bodies larger than bodyLimit bytes with 413 Payload Too Large. The default is 1 MiB (1048576). You can set a global value when creating the server and override it for a single route, for example a larger limit for an import endpoint and a tiny one for login. Keeping limits small protects memory and helps against abuse. For file uploads, do not raise bodyLimit; use @fastify/multipart with its own fileSize limit so files are streamed and not held in memory. The Content-Length header is checked early, before the body is read.',
    example: `const app = require('fastify')({ bodyLimit: 100 * 1024 }); // 100 KiB global

app.post('/import', { bodyLimit: 10 * 1024 * 1024 }, async (req) => {
  return { rows: req.body.length };
});`,
    useCase: 'Preventing a client from sending a huge JSON body that fills server memory.',
    followUp: 'Why use streaming for large uploads? What does the client see when the limit is exceeded?',
    hints: ['Default is 1 MiB and the error is 413.'],
  }),

  f({
    id: 'fas-content-type-parsers',
    difficulty: 'hard',
    title: 'Content type parsers',
    prompt: 'What are content type parsers in Fastify and when would you add one?',
    shortAnswer: 'They turn the raw request body into request.body based on Content-Type. Fastify has JSON and text built in, and you add others with addContentTypeParser.',
    answer:
      'By default Fastify parses application/json and text/plain. Other types, such as application/x-www-form-urlencoded (use @fastify/formbody), multipart (use @fastify/multipart) or custom types, return 415 Unsupported Media Type until you add a parser. addContentTypeParser(type, opts, fn) lets you handle a type, either with parseAs: "string" or "buffer" and a function, or as a raw stream. A common reason is webhook signature checking: you need the exact raw body to verify an HMAC, so you keep the raw buffer next to the parsed JSON. Parsers are scoped by encapsulation, and the JSON parser protects against prototype poisoning by default.',
    example: `// keep raw body for webhook signature checks
app.addContentTypeParser('application/json', { parseAs: 'buffer' }, (req, body, done) => {
  try {
    req.rawBody = body;
    done(null, JSON.parse(body.toString('utf8')));
  } catch (err) {
    err.statusCode = 400;
    done(err);
  }
});

// custom type
app.addContentTypeParser('application/x-ndjson', { parseAs: 'string' }, (req, body, done) => {
  done(null, body.split('\\n').filter(Boolean).map(JSON.parse));
});`,
    useCase: 'Verifying a Stripe or GitHub webhook signature, which needs the untouched raw body.',
    followUp: 'What status do you get for an unknown content type? How do you scope a parser to one plugin?',
    hints: ['Unknown content type gives 415.'],
  }),

  f({
    id: 'fas-serialization-performance',
    difficulty: 'hard',
    title: 'Serialization and performance tips',
    prompt: 'What practical tips make a Fastify app faster?',
    shortAnswer: 'Define response schemas, avoid blocking the event loop, keep hooks light, use pino without pretty printing in production, and reuse connections.',
    answer:
      'Add response schemas so fast-json-stringify is used instead of JSON.stringify; give schemas an $id and reuse them so they compile once. Return plain objects and avoid very large payloads; paginate and use streams for big data. Do not block the event loop with sync CPU work (move it to worker threads or a queue). Keep hooks small and avoid hooks that run on every request unless needed. Use async/await properly and avoid creating closures with large state per request. Decorate request and reply up front so objects keep a stable shape. In production, log JSON with pino and no pretty printing, lower the log level, and use a connection pool. Always measure with autocannon and a profiler (clinic.js) before optimizing.',
    example: `app.addSchema({
  $id: 'user',
  type: 'object',
  properties: { id: { type: 'integer' }, name: { type: 'string' } },
});

app.get('/users', {
  schema: { response: { 200: { type: 'array', items: { $ref: 'user#' } } } },
}, async () => db.listUsers());

// load test
// npx autocannon -c 100 -d 10 http://localhost:3000/users`,
    useCase: 'Tuning a hot list endpoint from thousands to tens of thousands of requests per second by adding response schemas and pagination.',
    followUp: 'How do you find a blocked event loop? Why can a CPU-heavy route slow all other routes?',
    hints: ['Measure first: autocannon, clinic.js.'],
  }),

  f({
    id: 'fas-vs-express-nest',
    difficulty: 'medium',
    title: 'Fastify vs Express vs NestJS',
    prompt: 'Compare Fastify, Express and NestJS. When would you pick each?',
    shortAnswer: 'Express is the simple, huge-ecosystem classic. Fastify is faster with built-in schemas and plugins. NestJS is an opinionated framework with DI and decorators that can run on top of Fastify.',
    answer:
      'Express is minimal, very popular and has middleware for everything, but it has no built-in validation, schema or structure, and it is slower. Fastify has similar simplicity but adds JSON Schema validation and serialization, encapsulated plugins, built-in logging and better throughput; its ecosystem is smaller but covers the common needs. NestJS is a full framework (modules, controllers, providers, dependency injection, decorators, TypeScript first) that uses Express or Fastify underneath. Choose Express for small apps and quick prototypes or when the team knows it well, Fastify for performance-sensitive APIs and teams who want light structure, and NestJS for large teams that need strong conventions and DI. Fastify 5 requires Node 20 or newer.',
    example: `Feature            Express        Fastify          NestJS
Validation         add-on         built-in schema  pipes + class-validator
Structure          free-form      plugins          modules/controllers
DI container       none           none (decorate)  built-in
Speed              good           very good        depends on adapter
Learning curve     low            low-medium       medium-high`,
    useCase: 'Choosing Fastify for a JSON microservice, and NestJS for a large enterprise monolith with many teams.',
    followUp: 'How big is the real performance gap when the database dominates? Can NestJS use Fastify, and what is lost?',
    hints: ['Think: freedom vs speed vs structure.'],
  }),

  f({
    id: 'fas-migrate-from-express',
    difficulty: 'medium',
    title: 'Migrating from Express to Fastify',
    prompt: 'How would you migrate an Express app to Fastify, and what changes?',
    shortAnswer: 'Move route by route: req/res become request/reply, middleware becomes hooks or plugins, and error handling and validation move to schemas.',
    answer:
      'Start by creating the Fastify app and mounting old routes gradually (@fastify/express lets Express routes run inside Fastify during the transition). Then convert: res.status(201).json(x) becomes reply.code(201).send(x) or return x; req.body, params and query are similar; app.use middleware becomes addHook or an official plugin (cors, helmet, cookie, static); error-handling middleware becomes setErrorHandler; Router becomes a plugin with a prefix; body-parser is built in for JSON. Add JSON Schema for validation and response. Remember that decorators and hooks are scoped, so shared pieces need fp. Express uses req.get for headers while Fastify uses request.headers. Test each converted route with inject, and compare behavior with the old responses.',
    example: `// Express
router.post('/users', auth, async (req, res, next) => {
  try { res.status(201).json(await svc.create(req.body)); } catch (e) { next(e); }
});

// Fastify
module.exports = async (app) => {
  app.post('/users', { onRequest: [app.authenticate], schema: createUserSchema }, async (req, reply) => {
    reply.code(201);
    return svc.create(req.body); // errors go to setErrorHandler automatically
  });
};`,
    useCase: 'Moving a slow, growing Express API to Fastify one module at a time without a big-bang rewrite.',
    followUp: 'How does @fastify/express help during migration? What breaks if middleware relied on the res object being mutated?',
    hints: ['Router becomes a plugin, next(err) becomes throw.'],
  }),
];

module.exports = { questions };
