// Concept questions for the Node.js track.

const core = (q) => ({ type: 'concept', topic: 'node/node-core', tags: ['node', 'core'], ...q });
const backend = (q) => ({ type: 'concept', topic: 'node/node-backend', tags: ['node', 'backend'], ...q });

const questions = [
  core({
    id: 'node-what-is-node',
    difficulty: 'easy',
    title: 'What is Node.js and why is it single-threaded?',
    prompt: 'What is Node.js, and how does it handle many requests with a single thread?',
    shortAnswer: 'A JavaScript runtime built on V8 that runs your JS on one thread and uses an event loop with non-blocking I/O to serve many connections.',
    answer:
      'Node.js is a runtime that runs JavaScript outside the browser. It embeds the V8 engine and uses libuv for the event loop, the thread pool and asynchronous I/O. Your JavaScript runs on a single main thread, but I/O such as network sockets, file reads and DNS is handed to the operating system or to libuv worker threads, so the main thread is not blocked while waiting. When the work finishes, a callback is queued and the event loop runs it. This makes Node very good for I/O-bound workloads with many concurrent connections, and weak for long CPU-bound work, which blocks the one thread and delays every other request.',
    example: 'const http = require("node:http");\nhttp.createServer((req, res) => {\n  res.end("hello");\n}).listen(3000);\n// one thread, thousands of open connections',
    useCase: 'An API server that mostly waits on a database and other services can serve a very large number of clients on one process.',
    followUp: 'What happens to other requests if one handler runs a heavy loop? How would you use more than one CPU core?',
    hints: ['V8 runs the JS, libuv does the async I/O.', 'Single-threaded refers to your JS code, not the whole process.'],
  }),

  core({
    id: 'node-event-loop-phases',
    difficulty: 'medium',
    title: 'Event loop phases',
    prompt: 'Describe the phases of the Node.js event loop and what runs in each.',
    shortAnswer: 'Timers, pending callbacks, idle/prepare, poll, check, close callbacks. Between each callback, the nextTick and microtask queues are drained.',
    answer:
      'The loop goes through phases in order. Timers runs expired setTimeout and setInterval callbacks. Pending callbacks runs some deferred system callbacks. Idle and prepare are internal. Poll retrieves new I/O events and runs their callbacks, and it may block here waiting for I/O if nothing else is scheduled. Check runs setImmediate callbacks. Close callbacks runs things like socket close handlers. After each individual callback (since Node 11) the process.nextTick queue and then the promise microtask queue are drained before moving on. Timer delays are a minimum, not a guarantee, because a busy loop delays them.',
    example: 'setTimeout(() => console.log("timeout"), 0);\nsetImmediate(() => console.log("immediate"));\n// from the main module the order is not guaranteed;\n// inside an I/O callback, immediate always runs first',
    useCase: 'Understanding the phases explains why a timer fires late when the loop is busy and why long synchronous work freezes the whole server.',
    followUp: 'Why is the order of setTimeout 0 and setImmediate not deterministic in the main module? What blocks the loop?',
    hints: ['Poll waits for I/O, check runs setImmediate.'],
  }),

  core({
    id: 'node-nexttick-setimmediate-microtasks',
    difficulty: 'medium',
    title: 'process.nextTick vs setImmediate vs microtasks',
    prompt: 'What is the difference between process.nextTick, promise microtasks, setTimeout 0 and setImmediate?',
    shortAnswer: 'nextTick runs first after the current operation, then promise microtasks, then timers and setImmediate in their loop phases.',
    answer:
      'process.nextTick queues a callback to run right after the current operation completes, before the event loop continues and before promise microtasks. Promise callbacks (then, catch, await continuations) and queueMicrotask go into the microtask queue, which is drained right after the nextTick queue. Both queues are drained fully, so a recursive nextTick or microtask can starve the event loop and block I/O. setTimeout(fn, 0) runs in the timers phase of a later iteration, and setImmediate runs in the check phase of the current iteration, right after poll. Prefer queueMicrotask or setImmediate in new code, and use nextTick mainly for the rare case where you must run before anything else, such as emitting an event after a constructor returns.',
    example: 'setTimeout(() => console.log("timeout"), 0);\nsetImmediate(() => console.log("immediate"));\nPromise.resolve().then(() => console.log("promise"));\nprocess.nextTick(() => console.log("tick"));\nconsole.log("sync");\n// sync, tick, promise, then timeout/immediate',
    useCase: 'A class emits an event in its constructor path. Using nextTick lets the caller attach a listener before the event fires.',
    followUp: 'How can too many nextTick calls starve I/O? When would you choose setImmediate to yield to the loop?',
    hints: ['Order: sync code, nextTick, microtasks, then the loop phases.'],
  }),

  core({
    id: 'node-callbacks-promises-async',
    difficulty: 'easy',
    title: 'Callbacks, promises and async/await',
    prompt: 'Compare callbacks, promises and async/await in Node.js. How do you convert a callback API to a promise?',
    shortAnswer: 'Callbacks are the original style and lead to nesting. Promises chain and compose. async/await is syntax over promises that reads like sync code.',
    answer:
      'Node core APIs started with error-first callbacks: callback(err, result). Deep nesting made code hard to read and handle errors in. Promises represent a future value, can be chained, and combine with Promise.all, allSettled, race and any. async/await is syntactic sugar over promises: an async function always returns a promise, await pauses that function (not the thread) until the promise settles, and errors become exceptions you catch with try/catch. You can convert a callback function with util.promisify, or use the promise versions such as require("node:fs/promises"). Remember to run independent awaits in parallel with Promise.all instead of one after another.',
    example: 'const fs = require("node:fs/promises");\nasync function load() {\n  try {\n    const [a, b] = await Promise.all([fs.readFile("a.txt", "utf8"), fs.readFile("b.txt", "utf8")]);\n    return a + b;\n  } catch (err) {\n    console.error(err);\n  }\n}',
    useCase: 'A route handler fetches a user and their orders concurrently with Promise.all and returns both in one response.',
    followUp: 'What is the difference between Promise.all and Promise.allSettled? What is an unhandled rejection and how does Node 20 treat it?',
    hints: ['await only pauses the current async function.'],
  }),

  core({
    id: 'node-commonjs-vs-esm',
    difficulty: 'medium',
    title: 'CommonJS vs ES modules',
    prompt: 'What are the differences between CommonJS and ES modules in Node.js?',
    shortAnswer: 'CommonJS uses require and module.exports and loads synchronously. ES modules use import/export, are static and async, and support top-level await.',
    answer:
      'CommonJS (require, module.exports) loads modules synchronously at runtime, so require can be called conditionally and the result is a copy of the exports object. ES modules (import, export) are statically analyzable, load asynchronously, use live bindings, are always in strict mode and support top-level await. Node picks the system from the file extension (.cjs, .mjs) or the "type" field in package.json. In ESM there are no __dirname, __filename or require by default; use import.meta.url, import.meta.dirname (Node 20.11+) or createRequire. ESM can import CommonJS easily, while require of ESM was historically not possible and is only recently supported in newer Node versions.',
    example: '// CommonJS\nconst path = require("node:path");\nmodule.exports = { add };\n\n// ESM (package.json "type": "module")\nimport path from "node:path";\nexport function add(a, b) { return a + b; }',
    useCase: 'New services use ESM to share syntax with the frontend and use top-level await for startup, while older libraries are still consumed as CommonJS.',
    followUp: 'What are live bindings? How do you get __dirname in an ES module?',
    hints: ['Static import enables tree shaking; require is a runtime function call.'],
  }),

  core({
    id: 'node-streams-backpressure',
    difficulty: 'hard',
    title: 'Streams and backpressure',
    prompt: 'What are streams in Node.js and what is backpressure?',
    shortAnswer: 'Streams process data in chunks instead of loading it all in memory. Backpressure is the signal for a fast producer to slow down for a slow consumer.',
    answer:
      'A stream handles data piece by piece. There are four kinds: Readable, Writable, Duplex and Transform. This keeps memory use flat for large files and lets processing start before all data arrives. Backpressure appears when the producer is faster than the consumer, for example reading from disk faster than a slow client downloads. writable.write returns false when its internal buffer is above highWaterMark, meaning the producer should pause until the drain event. Using pipe or, better, stream.pipeline (or require("node:stream/promises").pipeline) handles backpressure and also cleans up and propagates errors correctly. Ignoring the return value of write makes memory grow without limit.',
    example: 'const { pipeline } = require("node:stream/promises");\nconst fs = require("node:fs");\nconst zlib = require("node:zlib");\nawait pipeline(\n  fs.createReadStream("big.log"),\n  zlib.createGzip(),\n  fs.createWriteStream("big.log.gz")\n);',
    useCase: 'Serving or compressing a multi-gigabyte file download without holding the whole file in memory.',
    followUp: 'Why is pipeline preferred over pipe? What is highWaterMark? How do async iterators work with streams?',
    hints: ['write() returning false means stop and wait for drain.'],
  }),

  core({
    id: 'node-buffer',
    difficulty: 'easy',
    title: 'Buffer in Node.js',
    prompt: 'What is a Buffer in Node.js and when do you use it?',
    shortAnswer: 'A Buffer is a fixed-size chunk of raw binary data, a Uint8Array subclass, used for files, sockets, encodings and crypto.',
    answer:
      'JavaScript strings are text, but files, network packets, images and hashes are bytes. A Buffer holds raw bytes outside the V8 heap in a fixed-size block and is a subclass of Uint8Array. You create one with Buffer.from(string, encoding), Buffer.alloc(size) (zero-filled and safe) or Buffer.concat. Avoid the deprecated new Buffer() and prefer alloc over allocUnsafe unless you immediately overwrite the memory, since unsafe may expose old data. Buffers convert to strings with toString(encoding) such as utf8, hex or base64. When concatenating stream chunks, collect Buffers and join once rather than converting each chunk to a string, because a multi-byte UTF-8 character can be split across chunks.',
    example: 'const buf = Buffer.from("hello", "utf8");\nconsole.log(buf);                    // <Buffer 68 65 6c 6c 6f>\nconsole.log(buf.toString("base64")); // aGVsbG8=\nconst data = Buffer.concat([buf, Buffer.from(" world")]);',
    useCase: 'Decoding a base64 image upload, computing a hash, or reading a binary protocol from a TCP socket.',
    followUp: 'Why is Buffer.allocUnsafe risky? Why can converting chunks to strings individually corrupt text?',
    hints: ['Think bytes, not characters.'],
  }),

  core({
    id: 'node-worker-threads-cluster',
    difficulty: 'hard',
    title: 'Worker threads vs cluster',
    prompt: 'How do worker threads and the cluster module differ, and when do you use each?',
    shortAnswer: 'Cluster forks multiple processes to share one port and use all cores. Worker threads run JS in threads within one process for CPU-heavy tasks and can share memory.',
    answer:
      'The cluster module (or a process manager such as PM2 or container replicas) starts several Node processes, one per core, that share the same server port. Each process has its own memory and event loop, so it scales request throughput and gives some fault isolation, but processes cannot share objects directly. worker_threads runs additional JavaScript threads inside one process, each with its own V8 isolate and event loop. They communicate with postMessage (structured clone) and can share memory with SharedArrayBuffer and Atomics. Use cluster or multiple instances to scale an I/O-bound web server across cores, and worker threads to offload CPU-bound jobs like image processing or hashing so the main loop stays responsive. Worker pools such as piscina avoid the cost of spawning a worker per task.',
    example: 'const { Worker, isMainThread, parentPort, workerData } = require("node:worker_threads");\nif (isMainThread) {\n  const w = new Worker(__filename, { workerData: 40 });\n  w.on("message", (n) => console.log(n));\n} else {\n  const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));\n  parentPort.postMessage(fib(workerData));\n}',
    useCase: 'Run four API processes behind a load balancer for throughput, and use a worker pool for PDF generation inside each.',
    followUp: 'Why not just spawn a worker per request? How do worker threads differ from child_process?',
    hints: ['Processes for scaling requests, threads for heavy computation.'],
  }),

  core({
    id: 'node-eventemitter',
    difficulty: 'easy',
    title: 'EventEmitter',
    prompt: 'What is EventEmitter and how is it used in Node.js?',
    shortAnswer: 'A class from node:events that implements the publish-subscribe pattern with on, once, emit and off. Streams, servers and many core objects extend it.',
    answer:
      'EventEmitter lets objects emit named events and lets other code register listeners with on, once, prependListener and remove them with off. emit calls listeners synchronously in the order they were added, which surprises people who expect async behavior. If an "error" event is emitted with no listener, Node throws and can crash the process, so always handle errors on emitters. Adding more than 10 listeners to one event prints a possible memory leak warning, which usually means listeners are never removed. Many core classes such as http.Server, streams and process extend it, and you can extend it for your own domain events. For awaiting an event as a promise, use events.once.',
    example: 'const EventEmitter = require("node:events");\nclass Orders extends EventEmitter {}\nconst orders = new Orders();\norders.on("created", (o) => console.log("send email for", o.id));\norders.emit("created", { id: 1 });',
    useCase: 'Decoupling order creation from side effects such as emails and analytics inside one service.',
    followUp: 'Are listeners called synchronously or asynchronously? What happens on an unhandled error event?',
    hints: ['emit is synchronous.'],
  }),

  core({
    id: 'node-fs-sync-vs-async',
    difficulty: 'easy',
    title: 'Sync vs async file system calls',
    prompt: 'What is the difference between fs.readFileSync, the callback fs.readFile and fs.promises.readFile? When is sync acceptable?',
    shortAnswer: 'Sync versions block the event loop until done. Callback and promise versions do the work off the main thread and let other requests run meanwhile.',
    answer:
      'fs.readFileSync blocks the single JavaScript thread until the disk read is finished, so no other request or timer can run. The callback form and the fs/promises form hand the work to the libuv thread pool and resume your code when finished, keeping the server responsive. Sync calls are fine at startup (loading config or certificates once), in CLI scripts and in build tools, where blocking does no harm. Inside request handlers they are a performance bug. For large files use streams (createReadStream) rather than reading the whole file into memory. The libuv pool has 4 threads by default (UV_THREADPOOL_SIZE), so many concurrent fs, crypto or DNS lookups can queue.',
    example: '// startup only\nconst config = JSON.parse(fs.readFileSync("config.json", "utf8"));\n\n// inside a handler\napp.get("/report", async (req, res) => {\n  const text = await require("node:fs/promises").readFile("report.txt", "utf8");\n  res.send(text);\n});',
    useCase: 'Load TLS certificates synchronously on boot, but read user uploaded files asynchronously or via streams.',
    followUp: 'What is the libuv thread pool and what else uses it? Why use streams for large files?',
    hints: ['Sync blocks every other request on the same process.'],
  }),

  backend({
    id: 'node-middleware',
    difficulty: 'easy',
    title: 'Middleware in Express',
    prompt: 'What is middleware in Express and how does the order of middleware matter?',
    shortAnswer: 'Functions with (req, res, next) that run in order for each request and can modify it, end the response, or pass control with next().',
    answer:
      'Middleware are functions that sit in the request pipeline. Each receives req, res and next, and may read or change the request, send a response, or call next() to continue to the next function. Common uses are logging, parsing JSON bodies, CORS, authentication, validation and rate limiting. Order matters because they run in the order registered: body parsing and authentication must be registered before the routes that need them, and the error-handling middleware (four arguments: err, req, res, next) must come last. If a middleware neither responds nor calls next, the request hangs. Passing an error to next(err) skips to the error handler. In Express 5, rejected promises from async handlers are forwarded to the error handler automatically.',
    example: 'app.use(express.json());\napp.use((req, res, next) => {\n  console.log(req.method, req.url);\n  next();\n});\napp.use("/api", requireAuth, apiRouter);\napp.use((err, req, res, next) => res.status(500).json({ error: "Server error" }));',
    useCase: 'An auth middleware verifies a token once and attaches req.user so every protected route can rely on it.',
    followUp: 'What happens if you forget to call next()? Why must the error handler have exactly four parameters?',
    hints: ['Think of a pipeline where each step can stop the request.'],
  }),

  backend({
    id: 'node-async-error-handling',
    difficulty: 'medium',
    title: 'Error handling in async code',
    prompt: 'How do you handle errors in async Node.js code and in an Express application?',
    shortAnswer: 'Use try/catch with await, forward errors to one central error middleware, use custom error classes, and handle unhandledRejection and uncaughtException at the process level.',
    answer:
      'With async/await, wrap awaited calls in try/catch or let the error bubble up. A callback in a try/catch cannot catch errors thrown later, so use promises. In Express 4 a rejected promise in an async handler is not caught, so wrap handlers or forward with next(err); Express 5 does this automatically. Centralize handling in one error middleware that maps known errors (a custom AppError with statusCode and isOperational) to responses and hides internals for unknown ones, while logging the stack. Distinguish operational errors (bad input, database down) from programmer bugs. At process level, log unhandledRejection and uncaughtException and then shut down gracefully, because after an uncaught exception the state may be corrupt; let a supervisor restart the process.',
    example: 'class AppError extends Error {\n  constructor(message, status = 400) { super(message); this.status = status; }\n}\nconst wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);\napp.get("/users/:id", wrap(async (req, res) => {\n  const user = await repo.find(req.params.id);\n  if (!user) throw new AppError("Not found", 404);\n  res.json(user);\n}));\napp.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.message }));',
    useCase: 'Every failure returns a consistent JSON error shape, and unexpected errors are logged with a request id without leaking stack traces.',
    followUp: 'Why restart the process after an uncaughtException? What is the difference between operational and programmer errors?',
    hints: ['One place to translate errors into HTTP responses.'],
  }),

  backend({
    id: 'node-jwt-auth',
    difficulty: 'medium',
    title: 'Authentication with JWT',
    prompt: 'How does JWT authentication work in a Node.js API and what are the security pitfalls?',
    shortAnswer: 'On login the server signs a token with the user identity and expiry; the client sends it in the Authorization header and middleware verifies the signature on each request.',
    answer:
      'After verifying the password (hashed with bcrypt or argon2, never stored in plain text), the server issues a signed JSON Web Token containing claims such as sub (user id), role and exp. The client sends it as Authorization: Bearer <token>. A middleware verifies the signature and expiry with a secret or public key and attaches the user to the request, so the server needs no session store. Pitfalls: a JWT payload is only encoded, not encrypted, so never put secrets in it; always set a short expiry; pin the allowed algorithm; keep the secret in environment config; and remember that a stateless token cannot easily be revoked. A common design is a short-lived access token plus a longer-lived refresh token stored in an httpOnly, secure cookie and rotated on use. Storing tokens in localStorage exposes them to XSS.',
    example: 'const jwt = require("jsonwebtoken");\nconst token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "15m" });\n\nfunction requireAuth(req, res, next) {\n  const raw = (req.headers.authorization || "").replace("Bearer ", "");\n  try {\n    req.user = jwt.verify(raw, process.env.JWT_SECRET, { algorithms: ["HS256"] });\n    next();\n  } catch {\n    res.status(401).json({ error: "Unauthorized" });\n  }\n}',
    useCase: 'A single-page app and a mobile app authenticate against the same stateless API.',
    followUp: 'How would you revoke a JWT? Why use refresh tokens and where should they be stored?',
    hints: ['Signed does not mean encrypted.'],
  }),

  backend({
    id: 'node-input-validation',
    difficulty: 'easy',
    title: 'Input validation',
    prompt: 'Why and how do you validate input in a Node.js API?',
    shortAnswer: 'Never trust client data: validate type, shape and limits at the edge with a schema library such as zod or Joi and reject bad input with 400 or 422.',
    answer:
      'Request bodies, query strings, params and headers all come from users and can be malformed or malicious. Validate them at the boundary before they reach business logic, using a schema library such as zod, Joi, Ajv (JSON Schema, which Fastify uses built in) or express-validator. Check types, required fields, string length, number ranges, enums and formats, strip unknown fields, and coerce where sensible. Return a clear error list with status 400 or 422. Validation protects against crashes, bad data and injection, but it does not replace parameterized queries, output encoding and authorization checks. Also validate on the server even if the frontend validates, since the frontend can be bypassed. Limit body size to avoid memory abuse.',
    example: 'const { z } = require("zod");\nconst createUser = z.object({\n  email: z.string().email(),\n  age: z.number().int().min(13).max(120),\n});\napp.post("/users", (req, res) => {\n  const parsed = createUser.safeParse(req.body);\n  if (!parsed.success) return res.status(422).json({ errors: parsed.error.issues });\n  res.status(201).json(parsed.data);\n});',
    useCase: 'A signup endpoint rejects a request where email is not a string, which would otherwise become a NoSQL injection object.',
    followUp: 'How can unvalidated input cause NoSQL injection? What is the difference between validation and sanitization?',
    hints: ['Validate at the edge, once, with a schema.'],
  }),

  backend({
    id: 'node-rate-limiting',
    difficulty: 'medium',
    title: 'Rate limiting',
    prompt: 'How would you implement rate limiting for a Node.js API?',
    shortAnswer: 'Count requests per client key in a time window and return 429 when over the limit, using a shared store like Redis when running multiple instances.',
    answer:
      'Rate limiting protects the API from abuse, brute-force logins and accidental overload. Common algorithms are fixed window, sliding window, token bucket and leaky bucket. The client is identified by IP, API key or user id. In Express, express-rate-limit is a quick option; in Fastify, @fastify/rate-limit. An in-memory counter only works for a single process, so with several instances or restarts you need a shared store such as Redis with atomic increments and expiry. Return 429 Too Many Requests with a Retry-After header and ideally RateLimit headers. Use stricter limits on sensitive routes like login. If the app is behind a proxy, configure trust proxy correctly or every user will appear to have the proxy IP.',
    example: 'const rateLimit = require("express-rate-limit");\napp.use("/api/auth", rateLimit({\n  windowMs: 15 * 60 * 1000,\n  limit: 10,\n  standardHeaders: true,\n  legacyHeaders: false,\n}));',
    useCase: 'Limit login attempts to 10 per 15 minutes per IP to slow credential stuffing, and allow 100 requests per minute on normal routes.',
    followUp: 'Why does in-memory rate limiting fail with several instances? What is the token bucket algorithm?',
    hints: ['Where do you store the counters when there are many servers?'],
  }),

  backend({
    id: 'node-environment-config',
    difficulty: 'easy',
    title: 'Environment configuration',
    prompt: 'How should a Node.js app handle configuration and secrets across environments?',
    shortAnswer: 'Read config from environment variables, validate it at startup, keep secrets out of git, and use separate values per environment.',
    answer:
      'Following the twelve-factor approach, configuration that differs between environments (database URL, JWT secret, ports, API keys) lives in environment variables, not in code. Locally you can load a .env file with dotenv or Node 20 built-in --env-file flag, but .env must be in .gitignore, and production values come from the platform or a secret manager. Validate and parse the config once at startup with a schema (for example zod), fail fast with a clear message when something is missing, and export a typed config object rather than reading process.env all over the code. Environment variables are always strings, so convert numbers and booleans explicitly. Never log secrets, and rotate any secret that was committed by mistake.',
    example: '// node --env-file=.env server.js\nconst { z } = require("zod");\nconst env = z.object({\n  PORT: z.coerce.number().default(3000),\n  MONGO_URL: z.string().url(),\n  JWT_SECRET: z.string().min(32),\n}).parse(process.env);\nmodule.exports = env;',
    useCase: 'The same Docker image runs in staging and production with different database URLs and secrets injected at deploy time.',
    followUp: 'Why fail fast on missing config? Why is NODE_ENV=production important?',
    hints: ['Process.env values are strings.'],
  }),

  backend({
    id: 'node-graceful-shutdown',
    difficulty: 'medium',
    title: 'Graceful shutdown',
    prompt: 'What is graceful shutdown and how do you implement it in a Node.js server?',
    shortAnswer: 'On SIGTERM stop accepting new connections, finish in-flight requests, close database connections, then exit, with a timeout as a safety net.',
    answer:
      'When a deployment, container orchestrator or process manager stops your service it sends SIGTERM (and later SIGKILL). If the process dies immediately, in-flight requests are cut and database writes may be lost. A graceful shutdown listens for SIGTERM and SIGINT, calls server.close() so no new connections are accepted while existing ones finish, then closes the database pool and other resources, and finally exits with code 0. Add a forced-exit timer in case something hangs, and on newer Node use server.closeIdleConnections() so keep-alive connections do not hold the server open. Also expose a readiness endpoint that starts failing during shutdown so the load balancer stops routing to the instance. In Docker, make sure Node is PID 1 or uses an init process, otherwise signals may not arrive.',
    example: 'const server = app.listen(3000);\nasync function shutdown(signal) {\n  console.log(signal, "received");\n  setTimeout(() => process.exit(1), 10000).unref();\n  server.close(async () => {\n    await mongoose.disconnect();\n    process.exit(0);\n  });\n  server.closeIdleConnections();\n}\nprocess.on("SIGTERM", () => shutdown("SIGTERM"));\nprocess.on("SIGINT", () => shutdown("SIGINT"));',
    useCase: 'Zero-downtime rolling deployments where old pods finish their active requests before being replaced.',
    followUp: 'What is the difference between SIGTERM and SIGKILL? Why does keep-alive delay server.close()?',
    hints: ['Stop taking new work, finish current work, release resources.'],
  }),

  backend({
    id: 'node-cpu-heavy-work',
    difficulty: 'hard',
    title: 'Handling CPU-heavy work',
    prompt: 'How do you handle CPU-intensive tasks in Node.js without blocking the event loop?',
    shortAnswer: 'Move the work off the main thread with worker threads, a job queue with separate worker processes, or another service, and keep request handlers short.',
    answer:
      'A long synchronous computation (large JSON parsing, image resizing, password hashing with a sync API, a heavy loop) blocks the event loop and freezes every request. Options: run the task in a worker thread, ideally from a pool such as piscina; push the job to a queue (BullMQ with Redis, SQS) and process it in separate worker processes, returning 202 Accepted with a job id the client can poll; use native async APIs that already use the libuv pool (crypto.pbkdf2, bcrypt async); or split the work into chunks yielding with setImmediate. For very heavy compute, a service in a language better suited for it may be right. Monitor event loop lag (perf_hooks monitorEventLoopDelay) to detect blocking.',
    example: 'app.post("/reports", async (req, res) => {\n  const job = await reportQueue.add("generate", { userId: req.user.sub });\n  res.status(202).json({ jobId: job.id });\n});\n// a separate worker process consumes the queue and does the heavy work',
    useCase: 'Generating a large PDF or CSV export without making the rest of the API slow for other users.',
    followUp: 'How would you detect that the event loop is blocked? Why is a queue often better than a worker thread for long jobs?',
    hints: ['Keep the main thread for I/O and coordination.'],
  }),

  backend({
    id: 'node-memory-leaks',
    difficulty: 'hard',
    title: 'Memory leaks in Node.js',
    prompt: 'What typically causes memory leaks in a Node.js service and how do you find them?',
    shortAnswer: 'Objects that stay reachable: unbounded caches or arrays, global state, forgotten listeners and timers, and closures. Find them with heap snapshots.',
    answer:
      'A leak is memory that is still referenced and so never garbage collected. Common causes are unbounded in-memory caches or maps keyed by user or request, global arrays that only grow, event listeners added on every request and never removed, uncleared setInterval timers, closures capturing large objects, and unconsumed streams or open connections. Symptoms are steadily growing RSS or heap used and eventual out-of-memory crashes or long GC pauses. To investigate, watch process.memoryUsage(), take heap snapshots with node --inspect and Chrome DevTools (or v8.writeHeapSnapshot) at intervals and compare retained objects, or use clinic.js. Fixes include bounded caches with LRU and TTL (or Redis), removing listeners, using WeakMap or WeakRef for caches keyed by objects, and streaming instead of buffering. You can raise the heap limit with --max-old-space-size, but that only delays a leak.',
    example: '// leak: grows forever\nconst cache = {};\napp.get("/user/:id", async (req, res) => {\n  cache[req.params.id] = await loadUser(req.params.id);\n  res.json(cache[req.params.id]);\n});\n// fix: use an LRU with a max size and TTL',
    useCase: 'A service restarts every few hours with out-of-memory errors; heap snapshots show millions of entries in a per-request cache object.',
    followUp: 'How does a heap snapshot comparison help? When would you use WeakMap?',
    hints: ['Ask what still holds a reference to the object.'],
  }),

  backend({
    id: 'node-express-vs-fastify-layers',
    difficulty: 'medium',
    title: 'Express vs Fastify and layered architecture',
    prompt: 'How do Express and Fastify compare, and why structure a backend into routes, services and repositories?',
    shortAnswer: 'Express is minimal and ubiquitous; Fastify is faster with built-in schema validation and plugins. Layers separate HTTP handling, business logic and data access.',
    answer:
      'Express is the most widely used framework: tiny, flexible, huge ecosystem, but validation, typing and structure are left to you. Fastify has lower overhead, JSON schema validation and serialization built in, an encapsulated plugin system, first-class logging with pino and good async support, so it often gives higher throughput. Either works well; choose by team familiarity and needs. Independent of framework, split the code into layers. The route or controller layer deals only with HTTP: parse and validate input, call a service, map the result to a status code. The service layer holds business rules and orchestration and knows nothing about req or res. The repository layer encapsulates database access. This makes the logic testable without HTTP or a real database, lets you swap the database or framework with limited changes, and avoids fat route handlers with queries mixed with rules.',
    example: 'routes/users.js    -> validates input, calls userService.register(dto)\nservices/user.js   -> checks email unique, hashes password, calls userRepo.create()\nrepos/user.js      -> Mongo or SQL query code only',
    useCase: 'The team replaces MongoDB with PostgreSQL by rewriting only repositories, and unit-tests services with a fake repository.',
    followUp: 'Where should validation and authorization live? How do you test a service in isolation?',
    hints: ['Routes know HTTP, services know business, repositories know the database.'],
  }),
];

module.exports = { questions };
