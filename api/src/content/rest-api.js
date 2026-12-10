// Concept questions for the REST API track.

const concept = (q) => ({ type: 'concept', topic: 'rest-api/rest-basics', tags: ['rest', 'api'], ...q });
const design = (q) => ({ type: 'concept', topic: 'rest-api/design-and-practice', tags: ['rest', 'api', 'design'], ...q });

const questions = [
  concept({
    id: 'rest-what-is',
    difficulty: 'easy',
    title: 'What is a REST API?',
    prompt: 'What is a REST API and what makes an API "RESTful"?',
    shortAnswer: 'An API where things are resources with URLs, you act on them with HTTP methods, and the server keeps no client state between requests.',
    answer:
      'REST (Representational State Transfer) is a style, not a protocol. Every thing the API manages (a user, an order) is a resource with its own URL. The client uses standard HTTP methods on that URL: GET to read, POST to create, PUT or PATCH to update, DELETE to remove. The server is stateless, so each request carries everything needed to understand it (for example an Authorization header). Responses are representations of the resource, usually JSON, and use proper status codes. Other REST constraints are client-server separation, cacheability and a uniform interface.',
    example: 'GET    /api/v1/users/42      -> read user 42\nPOST   /api/v1/users         -> create a user\nPATCH  /api/v1/users/42      -> change part of user 42\nDELETE /api/v1/users/42      -> remove user 42',
    useCase: 'A React or mobile app talks to the same backend through REST, and each screen only needs the URLs and the JSON shapes.',
    followUp: 'What does stateless mean and why does it help scaling? What is the difference between REST and SOAP or GraphQL?',
    hints: ['Think of nouns (resources) in the URL and verbs (methods) in the HTTP request.'],
  }),

  concept({
    id: 'rest-http-methods',
    difficulty: 'easy',
    title: 'GET, POST, PUT, PATCH, DELETE',
    prompt: 'What does each main HTTP method do, and which ones are safe and idempotent?',
    shortAnswer: 'GET reads, POST creates, PUT replaces, PATCH partially updates, DELETE removes. GET, PUT and DELETE are idempotent. Only GET is also safe.',
    answer:
      'GET reads data and must not change anything (safe). POST creates a new resource or triggers an action, and calling it twice usually creates two things. PUT replaces the whole resource at a known URL. PATCH changes only the fields you send. DELETE removes the resource. Idempotent means repeating the same request leaves the server in the same state as doing it once: GET, PUT and DELETE are idempotent, POST is not, and PATCH depends on how it is written (a "set name" patch is, an "add 1" patch is not).',
    example: 'PUT   /users/42 {"name":"Om","age":25}   // full replacement, run twice = same result\nPATCH /users/42 {"age":26}               // only age changes\nPOST  /orders {"item":"book"}            // run twice = two orders',
    useCase: 'A payment button that might be double-clicked should not use a plain POST. Make it idempotent with an idempotency key so the retry does not charge twice.',
    followUp: 'Why does idempotency matter when a client retries after a timeout? What is an idempotency key?',
    hints: ['Safe means it does not change data. Idempotent means repeating it has no extra effect.'],
  }),

  concept({
    id: 'rest-status-codes',
    difficulty: 'easy',
    title: 'Common HTTP status codes',
    prompt: 'Explain the HTTP status code groups and the codes you use most in an API.',
    shortAnswer: '2xx success, 3xx redirect, 4xx client error, 5xx server error. Common ones: 200, 201, 204, 400, 401, 403, 404, 409, 422, 429, 500.',
    answer:
      '200 OK is a normal success. 201 Created is returned after a POST that created something (with a Location header). 204 No Content means success with no body, typical for DELETE. 400 Bad Request means the request is malformed. 401 Unauthorized means you are not logged in (no or bad credentials). 403 Forbidden means you are logged in but not allowed. 404 Not Found means no such resource. 409 Conflict means the request clashes with current state, such as a duplicate email. 422 Unprocessable Entity means the format is fine but the values fail validation. 429 Too Many Requests is rate limiting. 500 Internal Server Error is an unexpected server bug, and 502/503/504 mean a gateway or upstream problem or overload.',
    example: 'POST /users  (new email)        -> 201 Created\nPOST /users  (email exists)     -> 409 Conflict\nGET  /admin  (normal user)      -> 403 Forbidden\nGET  /admin  (no token)         -> 401 Unauthorized',
    useCase: 'The frontend reads the status code to decide what to do: 401 sends the user to login, 403 shows "not allowed", 429 shows "slow down".',
    followUp: 'What is the difference between 401 and 403? When do you use 400 vs 422?',
    hints: ['The first digit tells you who is at fault.', 'Separate "who are you" (401) from "you cannot do that" (403).'],
  }),

  concept({
    id: 'rest-put-vs-patch',
    difficulty: 'medium',
    title: 'PUT vs PATCH',
    prompt: 'What is the difference between PUT and PATCH?',
    shortAnswer: 'PUT replaces the entire resource. PATCH changes only the fields you send.',
    answer:
      'With PUT you send the full new version of the resource, and any field you leave out is reset or removed. With PATCH you send only the changes, and everything else stays. PUT is always idempotent. PATCH is smaller on the wire and better for large resources, but its idempotency depends on the patch format. PUT can also create the resource at a client-chosen URL if it does not exist.',
    example: "Current: { name: 'Om', city: 'Pune' }\nPUT   { name: 'Om2' }  -> { name: 'Om2' }              (city lost)\nPATCH { name: 'Om2' }  -> { name: 'Om2', city: 'Pune' } (city kept)",
    useCase: 'A profile form that edits one field should send PATCH, so it does not wipe fields the form did not include.',
    followUp: 'What is JSON Patch (RFC 6902)? How do you handle two users editing the same resource (ETag and If-Match)?',
    hints: ['Think about what happens to the fields you do not send.'],
  }),

  concept({
    id: 'rest-stateless',
    difficulty: 'medium',
    title: 'Stateless servers',
    prompt: 'What does "REST is stateless" mean and why is it useful?',
    shortAnswer: 'The server stores no client session between requests. Every request carries all the information needed to handle it.',
    answer:
      'A stateless server does not remember the previous request from a client. Identity travels with each request, for example in a JWT or an API key in the Authorization header. Because no request depends on server memory, any server instance can answer any request. That makes horizontal scaling and load balancing simple, and a crashed instance loses nothing. The cost is that each request is a little bigger, and shared state must live in a database or cache, not in server memory.',
    example: 'GET /orders\nAuthorization: Bearer eyJhbGciOi...\n// any of the 5 server instances can handle this, because the token holds the identity',
    useCase: 'Behind a load balancer with many API instances, a stateless design lets you add or remove servers at any time without logging users out.',
    followUp: 'Is a JWT login stateless? What changes if you use server-side sessions instead (sticky sessions or a shared Redis store)?',
    hints: ['Where does the server get the user identity from on every request?'],
  }),

  concept({
    id: 'rest-authentication',
    difficulty: 'medium',
    title: 'Securing a REST API',
    prompt: 'How do you authenticate and secure a REST API?',
    shortAnswer: 'Use HTTPS, short-lived access tokens (JWT or opaque), strong password hashing, validation, rate limiting and role checks on the server.',
    answer:
      'Always serve over HTTPS. Authenticate with a token sent in the Authorization header: a short-lived JWT access token plus a rotating refresh token, or an API key for server-to-server calls. Hash passwords with bcrypt or argon2. Authorise on the server for every request (never trust the frontend): check the role and also that the user owns the resource. Validate all input, set a CORS allow-list, add rate limiting, limit body sizes, and never return stack traces or internals in errors. Store secrets in environment variables, not in code.',
    example: 'POST /auth/login  -> { accessToken (15 min), refreshToken }\nGET  /orders/9\nAuthorization: Bearer <accessToken>\n// server checks: token valid? role allowed? order 9 belongs to this user?',
    useCase: 'A user opens /orders/9, which belongs to someone else. A correct API returns 403 or 404 even though the token is valid. Missing that check is the classic IDOR bug.',
    followUp: 'What is IDOR? Where should a JWT be stored in the browser and what are the risks? What is the purpose of a refresh token?',
    hints: ['Authentication is who you are. Authorisation is what you may do.', 'The frontend can be bypassed, so where must the checks live?'],
  }),

  design({
    id: 'rest-url-design',
    difficulty: 'easy',
    title: 'Designing REST URLs',
    prompt: 'What are the best practices for naming REST endpoints?',
    shortAnswer: 'Use plural nouns, no verbs, nest only one level, and put filters in the query string.',
    answer:
      'The URL names the resource (a noun) and the HTTP method is the verb, so use /users, not /getUsers. Use plural nouns for collections and the id for one item: /users/42. Nest to show ownership but keep it shallow: /users/42/orders is fine, deeper chains are hard to use. Use lowercase and hyphens. Put filtering, sorting and paging in the query string: /orders?status=paid&sort=-createdAt&page=2. Version the API (/api/v1) so you can change it without breaking old clients.',
    example: 'Good: GET /api/v1/users/42/orders?status=paid\nBad:  GET /api/v1/getPaidOrdersForUser?id=42\nBad:  POST /api/v1/deleteUser',
    useCase: 'Consistent URLs mean a new developer can guess an endpoint without reading the docs.',
    followUp: 'How do you model an action that is not CRUD, such as "cancel an order"? (POST /orders/9/cancel or PATCH status)',
    hints: ['Is the URL a thing or an action?'],
  }),

  design({
    id: 'rest-pagination',
    difficulty: 'medium',
    title: 'Pagination, filtering and sorting',
    prompt: 'How do you paginate a large list in a REST API? Compare offset and cursor pagination.',
    shortAnswer: 'Return a page at a time. Offset pagination (page or offset + limit) is simple. Cursor pagination is faster and stable for big or changing data.',
    answer:
      'Never return an unbounded list. Offset pagination uses ?limit=20&offset=40 (or page=3): it is easy and lets users jump to a page, but a database must skip every earlier row, so deep pages get slow, and rows can repeat or vanish if data changes between requests. Cursor (keyset) pagination returns an opaque cursor for the last item and the next request says "after this one": ?limit=20&cursor=abc. It stays fast on huge tables and is stable while data changes, but you cannot jump to page 50. Always cap the maximum limit and return the total or a next link.',
    example: 'GET /questions?limit=20&offset=40\n-> { items: [...], total: 380, limit: 20, offset: 40 }\n\nGET /feed?limit=20&cursor=eyJpZCI6MTIwfQ\n-> { items: [...], nextCursor: "eyJpZCI6MTQwfQ" }',
    useCase: 'An infinite-scroll social feed uses cursors. An admin table with page numbers uses offset.',
    followUp: 'Why is OFFSET slow for large values? How would you implement keyset pagination in SQL (WHERE id > last_id ORDER BY id LIMIT n)?',
    hints: ['What does the database have to do to reach row 1,000,000 with OFFSET?'],
  }),

  design({
    id: 'rest-versioning-errors',
    difficulty: 'medium',
    title: 'Versioning and error responses',
    prompt: 'How do you version a REST API and design good error responses?',
    shortAnswer: 'Version in the URL (/api/v1) and return a consistent JSON error with the right status code, a stable code and a safe message.',
    answer:
      'Versioning lets you change the API without breaking existing clients. The most common way is a path prefix (/api/v1); alternatives are a header or a media type. Only bump the version for breaking changes, and add new optional fields without one. For errors, always use the correct status code and one consistent JSON shape that has a machine-readable code, a human message and, for validation, the field problems. Never leak stack traces, SQL or file paths. Log the details on the server and give the client a request id to quote.',
    example: 'HTTP/1.1 422 Unprocessable Entity\n{ "error": { "code": "VALIDATION_FAILED", "message": "Invalid input",\n  "details": [{ "field": "email", "message": "must be a valid email" }],\n  "requestId": "req-8f3a" } }',
    useCase: 'The frontend shows field-level messages from details, and support can find the exact failing request from the requestId.',
    followUp: 'What counts as a breaking change? What is the standard "Problem Details" format (RFC 9457)?',
    hints: ['A client must be able to react to the error without parsing the message text.'],
  }),

  design({
    id: 'rest-caching-cors',
    difficulty: 'medium',
    title: 'Caching, ETag and CORS',
    prompt: 'How do HTTP caching and CORS work with a REST API?',
    shortAnswer: 'Cache-Control and ETag let clients reuse responses. CORS is a browser rule that decides which other origins may call your API.',
    answer:
      'Cache-Control tells browsers and CDNs how long a response may be reused (max-age=60) or that it must not be stored (no-store, for private data). An ETag is a fingerprint of the response: the client sends it back in If-None-Match and the server answers 304 Not Modified with no body if nothing changed, which saves bandwidth. CORS (Cross-Origin Resource Sharing) is enforced by the browser: a page on one origin may call your API on another origin only if the API replies with matching Access-Control-Allow-Origin headers. For non-simple requests the browser first sends an OPTIONS preflight. CORS does not protect your API from curl or other servers, it only protects browser users.',
    example: 'GET /tracks\nIf-None-Match: "v12"\n-> 304 Not Modified\n\nAccess-Control-Allow-Origin: https://app.example.com\nAccess-Control-Allow-Headers: Authorization, Content-Type',
    useCase: 'The React app on app.example.com calls api.example.com. Without the CORS allow-list entry, the browser blocks the response even though the server answered 200.',
    followUp: 'What is a preflight request and when is it sent? Why is Access-Control-Allow-Origin: * unsafe with credentials?',
    hints: ['CORS is enforced by whom: the server or the browser?'],
  }),
];

module.exports = { questions };
