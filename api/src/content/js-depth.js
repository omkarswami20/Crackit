// JavaScript depth: concept questions (javascript/depth) and hand-written coding questions (javascript/depth-coding).

const { code, test, coding } = require('./helpers');

const concept = (q) => ({ type: 'concept', topic: 'javascript/depth', tags: ['javascript', 'depth'], ...q });

const CODING_TOPIC = 'javascript/depth-coding';

const questions = [
  concept({
    id: 'js-event-loop',
    difficulty: 'medium',
    title: 'Event loop, microtasks and macrotasks',
    prompt: 'How does the JavaScript event loop work? What is the difference between microtasks and macrotasks?',
    shortAnswer:
      'JavaScript runs one thing at a time on a call stack. The event loop picks the next job when the stack is empty. Microtasks (promise callbacks) always run before the next macrotask (timers, events).',
    answer:
      'JavaScript has a single thread and one call stack. Slow work like timers, network calls and clicks is handled by the browser or Node, and when it finishes, a callback is put in a queue. The event loop keeps checking: if the call stack is empty, take the next job from a queue and run it. There are two kinds of queues. Macrotasks include setTimeout, setInterval, I/O and UI events. Microtasks include promise .then callbacks, await continuations and queueMicrotask. After every macrotask, the engine empties the whole microtask queue before it takes the next macrotask. That is why a promise callback always runs before a setTimeout with 0 delay.',
    example: code`
console.log('1 start');
setTimeout(() => console.log('4 timeout'), 0);
Promise.resolve().then(() => console.log('3 microtask'));
console.log('2 end');
// Output order:
// 1 start
// 2 end
// 3 microtask
// 4 timeout
`,
    useCase:
      'If you run a huge loop on the main thread, the page freezes because the event loop cannot pick up clicks. Splitting the work into chunks with setTimeout lets the browser stay responsive.',
    followUp: 'Where does requestAnimationFrame fit in? Can a never-ending chain of microtasks block the page?',
    hints: ['Think about which queue is emptied first after the current code finishes.', 'Synchronous code always finishes before any callback.'],
  }),

  concept({
    id: 'js-promises',
    difficulty: 'medium',
    title: 'Promises: states, chaining and errors',
    prompt: 'What is a Promise? Explain its states, how chaining works and how errors are handled.',
    shortAnswer:
      'A Promise is an object for a value that will arrive later. It is pending, then fulfilled or rejected, and never changes again. .then returns a new promise, so you can chain, and .catch handles errors anywhere above it.',
    answer:
      'A Promise has three states: pending, fulfilled (it has a value) and rejected (it has a reason). Once it settles, it is final. .then(onSuccess) returns a new promise. If your callback returns a normal value, the next promise is fulfilled with it. If your callback returns another promise, the chain waits for it. If your callback throws, the next promise is rejected. A rejection skips all .then calls until it finds a .catch. .finally runs in both cases and is good for cleanup. If nobody handles a rejection, you get an unhandled rejection error.',
    example: code`
function getUser() {
  return Promise.resolve({ id: 1 });
}

getUser()
  .then((user) => user.id)              // returns a plain value
  .then((id) => {
    if (id === 1) throw new Error('bad id');
    return id;
  })
  .then(() => console.log('skipped'))   // skipped because of the throw
  .catch((err) => console.log(err.message)) // bad id
  .finally(() => console.log('done'));
`,
    useCase: 'Loading a user, then their orders, then showing them: each step is a .then, and one .catch shows a single error message for all of them.',
    followUp: 'What happens if you forget to return inside a .then? How do you turn a callback API into a promise?',
    hints: ['Each .then gives back a brand new promise.', 'A throw inside .then becomes a rejection.'],
  }),

  concept({
    id: 'js-async-await',
    difficulty: 'medium',
    title: 'async/await and error handling',
    prompt: 'How does async/await work, and how do you handle errors with it?',
    shortAnswer:
      'An async function always returns a promise. await pauses that function until a promise settles, without blocking the thread. Use try/catch to handle rejections.',
    answer:
      'async/await is syntax on top of promises. An async function returns a promise, and a returned value becomes the fulfilled value. Inside it, await waits for a promise, and the rest of the function continues later as a microtask. Other code keeps running in the meantime. If the awaited promise rejects, await throws, so you can use a normal try/catch. A common mistake is awaiting things one by one when they do not depend on each other. Start them together and await Promise.all instead. Also remember that forEach does not wait for async callbacks; use a for...of loop.',
    example: code`
async function loadData() {
  try {
    const a = await Promise.resolve(1);
    const b = await Promise.reject(new Error('network down'));
    return a + b;
  } catch (err) {
    console.log('caught:', err.message); // caught: network down
    return 0;
  } finally {
    console.log('cleanup');
  }
}
loadData().then((v) => console.log(v)); // caught..., cleanup, 0
`,
    useCase: 'In an Express route, wrap awaited database calls in try/catch and send a 500 response if anything fails.',
    followUp: 'What does an async function return if it throws? How do you run two awaits in parallel?',
    hints: ['await turns a rejection into a thrown error.', 'Independent calls should not wait for each other.'],
  }),

  concept({
    id: 'js-promise-combinators',
    difficulty: 'medium',
    title: 'Promise.all vs allSettled vs race vs any',
    prompt: 'What is the difference between Promise.all, Promise.allSettled, Promise.race and Promise.any?',
    shortAnswer:
      'all waits for every promise and fails on the first failure. allSettled waits for every promise and never fails. race gives the first one to settle. any gives the first one to succeed.',
    answer:
      'Promise.all takes a list of promises and fulfills with an array of results in the same order. If any one rejects, all rejects straight away. Promise.allSettled always fulfills, with an array of objects like { status: "fulfilled", value } or { status: "rejected", reason }, so you see every outcome. Promise.race settles as soon as the first promise settles, whether it succeeded or failed, which is handy for timeouts. Promise.any fulfills with the first successful promise and ignores failures; it rejects with an AggregateError only if all of them fail.',
    example: code`
const ok = (v, ms) => new Promise((r) => setTimeout(() => r(v), ms));
const bad = (ms) => new Promise((_, r) => setTimeout(() => r(new Error('x')), ms));

Promise.all([ok('a', 10), ok('b', 20)]).then(console.log);      // ['a', 'b']
Promise.allSettled([ok('a', 10), bad(20)]).then((r) =>
  console.log(r.map((x) => x.status)));                          // ['fulfilled', 'rejected']
Promise.race([ok('slow', 50), ok('fast', 10)]).then(console.log); // 'fast'
Promise.any([bad(10), ok('winner', 30)]).then(console.log);       // 'winner'
`,
    useCase:
      'A dashboard loads five widgets: use allSettled so one broken widget does not hide the others. Use race with a timer promise to put a timeout on a slow request.',
    followUp: 'What does Promise.all return for an empty array? What is an AggregateError?',
    hints: ['Think about what each one does when a promise fails.', 'race cares about speed, any cares about success.'],
  }),

  concept({
    id: 'js-this-rules',
    difficulty: 'medium',
    title: 'How "this" is decided',
    prompt: 'How does JavaScript decide the value of this? Explain the rules.',
    shortAnswer:
      'this depends on how a function is called, not where it is written. The rules are: new, explicit (call/apply/bind), implicit (obj.method()), and default. Arrow functions ignore these and use this from where they were created.',
    answer:
      'There are five cases. 1) new: this is the brand new object being built. 2) Explicit binding: call, apply or bind set this to what you pass. 3) Implicit binding: in obj.method(), this is obj, the thing to the left of the dot. 4) Default: a plain call like fn() gives undefined in strict mode (or the global object in sloppy mode). 5) Arrow functions have no this of their own; they use the this of the surrounding code, and it can never be changed. A classic bug is passing obj.method as a callback: the dot is lost, so this is lost too.',
    example: code`
const user = {
  name: 'Om',
  hello() { return 'hi ' + this.name; },
  later() { return [1].map(() => this.name); }, // arrow keeps this
};
console.log(user.hello());       // hi Om  (implicit)
const loose = user.hello;
// loose() would fail: this is undefined in strict mode
console.log(loose.call({ name: 'Sam' })); // hi Sam (explicit)
console.log(user.later());       // ['Om']

function Person(n) { this.n = n; }
console.log(new Person('Ann').n); // Ann (new)
`,
    useCase: 'In a React class component, a method passed as onClick loses this. People fix it with bind in the constructor or an arrow function property.',
    followUp: 'What is this inside a setTimeout callback? Can you bind an arrow function?',
    hints: ['Look at how the function is called, not where it lives.', 'Arrow functions are the exception.'],
  }),

  concept({
    id: 'js-call-apply-bind',
    difficulty: 'easy',
    title: 'call vs apply vs bind',
    prompt: 'What is the difference between call, apply and bind?',
    shortAnswer:
      'All three set this. call runs the function now with arguments listed one by one. apply runs it now with arguments in an array. bind does not run it; it returns a new function with this fixed.',
    answer:
      'call(thisValue, a, b) calls the function immediately. apply(thisValue, [a, b]) also calls it immediately but takes the arguments as an array. bind(thisValue, a) returns a new function that always uses that this, and it can also pre-fill some arguments (partial application). A bound function cannot be re-bound later. Today, with spread syntax, apply is rarely needed: fn.call(obj, ...args) does the same job.',
    example: code`
function intro(greeting, punct) {
  return greeting + ', ' + this.name + punct;
}
const p = { name: 'Om' };
console.log(intro.call(p, 'Hi', '!'));      // Hi, Om!
console.log(intro.apply(p, ['Hello', '.'])); // Hello, Om.
const hi = intro.bind(p, 'Hey');
console.log(hi('?'));                        // Hey, Om?
`,
    useCase: 'Borrowing a method: Array.prototype.slice.call(arguments) turns the old arguments object into a real array. bind is used to pass a method as an event handler.',
    followUp: 'How would you write your own bind? What does Math.max.apply(null, nums) do?',
    hints: ['One of them does not run the function at all.', 'The difference between call and apply is only in how arguments are passed.'],
  }),

  concept({
    id: 'js-prototype-chain',
    difficulty: 'medium',
    title: 'Prototypes and the prototype chain',
    prompt: 'What is a prototype in JavaScript and what is the prototype chain?',
    shortAnswer:
      'Every object has a hidden link to another object, its prototype. When you read a property that is not on the object, JavaScript follows the links up the chain until it finds it or reaches null.',
    answer:
      'Objects in JavaScript inherit from other objects through the prototype link, which you can read with Object.getPrototypeOf(obj). When you access obj.x, the engine checks obj itself, then its prototype, then the prototype of that, and so on, until the end of the chain, which is null. This is how an array can use .map: it is found on Array.prototype, which is next in the chain, and above that is Object.prototype. Writing a property always writes on the object itself, so it does not change the prototype; it just shadows it. Use Object.create(proto) to make an object with a chosen prototype.',
    example: code`
const animal = { eats: true, speak() { return 'some sound'; } };
const dog = Object.create(animal);
dog.barks = true;

console.log(dog.barks);   // true  (own property)
console.log(dog.eats);    // true  (found on animal)
console.log(dog.speak()); // some sound
console.log(Object.getPrototypeOf(dog) === animal); // true
console.log(dog.hasOwnProperty('eats'));            // false
console.log([].toString === Array.prototype.toString); // true
`,
    useCase: 'Putting a method on a constructor prototype means all instances share one copy of it, which saves memory compared to copying the method into each object.',
    followUp: 'What is the difference between __proto__ and prototype? What does hasOwnProperty check?',
    hints: ['Think of it as a chain of fallbacks for property lookup.', 'The chain ends at null.'],
  }),

  concept({
    id: 'js-class-vs-prototype',
    difficulty: 'medium',
    title: 'Classes vs prototypes',
    prompt: 'Are JavaScript classes real classes? How do they relate to prototypes?',
    shortAnswer:
      'No. A class is mostly syntactic sugar over constructor functions and prototypes. Methods you write in a class end up on the prototype.',
    answer:
      'The class keyword gives a cleaner way to write what was done before with constructor functions and prototype assignments. typeof a class is "function". Methods declared in the class body are put on ClassName.prototype, and extends sets up the prototype chain between two classes. There are a few real differences: a class must be called with new, it is not hoisted like a function (it has a temporal dead zone), its code runs in strict mode, and it supports private fields like #secret and static members. But under the hood, it is still prototype-based inheritance.',
    example: code`
class Dog {
  constructor(name) { this.name = name; }
  speak() { return this.name + ' barks'; }
}

function Cat(name) { this.name = name; }
Cat.prototype.speak = function () { return this.name + ' meows'; };

console.log(typeof Dog);                       // function
console.log(new Dog('Rex').speak());           // Rex barks
console.log(new Cat('Tom').speak());           // Tom meows
console.log(Dog.prototype.speak === new Dog('a').speak); // true
`,
    useCase: 'Most modern code and frameworks use class syntax for readability, but understanding the prototype underneath helps you debug inheritance and method sharing.',
    followUp: 'What does super do? How are private fields (#x) different from a normal property?',
    hints: ['What does typeof say about a class?', 'Where do class methods get stored?'],
  }),

  concept({
    id: 'js-debounce-throttle',
    difficulty: 'medium',
    title: 'Debounce vs throttle',
    prompt: 'What is the difference between debounce and throttle? Show a simple implementation.',
    shortAnswer:
      'Debounce waits until the events stop for a set time and then runs once. Throttle runs at most once every set time while events keep coming.',
    answer:
      'Both limit how often a function runs when events fire very fast. Debounce restarts a timer on every event, so the function only runs after the user has been quiet for the delay. Throttle runs the function right away and then ignores further events until the delay has passed, so it keeps running at a steady pace. Pick debounce when only the final value matters (search box), and throttle when you want regular updates during the action (scrolling, resizing).',
    example: code`
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function throttle(fn, delay) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= delay) {
      last = now;
      fn.apply(this, args);
    }
  };
}
// input.addEventListener('input', debounce(search, 300));
// window.addEventListener('scroll', throttle(onScroll, 200));
`,
    useCase: 'Debounce the search-as-you-type box so you call the API once after the user pauses. Throttle the scroll handler that updates a progress bar.',
    followUp: 'How would you add a "leading" option to debounce? Why do both use closures?',
    hints: ['One waits for silence, the other limits the rate.', 'Both keep a timer or timestamp in a closure.'],
  }),

  concept({
    id: 'js-event-delegation',
    difficulty: 'medium',
    title: 'Event bubbling, capturing and delegation',
    prompt: 'Explain event bubbling and capturing. What is event delegation and why is it useful?',
    shortAnswer:
      'An event first travels down from the window to the target (capturing), then back up (bubbling). Event delegation means putting one listener on a parent and using event.target to see which child was clicked.',
    answer:
      'When you click an element, the browser runs the event in three phases: capturing (from the window down to the element), the target itself, and bubbling (back up to the window). Listeners run in the bubbling phase by default; pass true or { capture: true } to listen while capturing. event.target is the element that was actually clicked, and event.currentTarget is the element the listener is on. stopPropagation stops the event from travelling further. Because events bubble, you can attach a single listener to a parent and handle clicks for all its children, even ones added later. That is event delegation: fewer listeners, less memory and it works for dynamic lists.',
    example: code`
// <ul id="list"><li data-id="1">A</li><li data-id="2">B</li></ul>
const list = document.getElementById('list');
list.addEventListener('click', (event) => {
  const item = event.target.closest('li');
  if (!item || !list.contains(item)) return;
  console.log('clicked item', item.dataset.id);
});
// New <li> elements added later work automatically.
`,
    useCase: 'A todo list with hundreds of rows and a delete button on each: one listener on the list handles every button, including rows added after the page loaded.',
    followUp: 'Which events do not bubble? What is the difference between stopPropagation and preventDefault?',
    hints: ['Events travel down and then up through the parents.', 'event.target tells you who started it.'],
  }),

  concept({
    id: 'js-closures-practice',
    difficulty: 'medium',
    title: 'Closures in practice',
    prompt: 'What is a closure? Give practical examples such as a counter, once and memoize.',
    shortAnswer:
      'A closure is a function that remembers the variables from the place where it was created, even after that outer function has finished.',
    answer:
      'Every function carries a reference to the scope it was created in. If you return an inner function, it can still read and change the outer variables, and nobody else can touch them. That gives you private state without classes. Three common patterns: a counter that hides its number, once() that runs a function only the first time by remembering a flag, and memoize that remembers past results in a cache object. The cost is that closed-over variables stay in memory as long as the function is alive, so a closure that holds a big object can cause a memory leak.',
    example: code`
function makeCounter() {
  let count = 0;
  return () => ++count;
}
const next = makeCounter();
console.log(next(), next()); // 1 2

function once(fn) {
  let done = false, result;
  return (...args) => {
    if (!done) { done = true; result = fn(...args); }
    return result;
  };
}
const init = once(() => { console.log('init!'); return 42; });
console.log(init(), init()); // init! then 42 42

function memoize(fn) {
  const cache = new Map();
  return (n) => {
    if (!cache.has(n)) cache.set(n, fn(n));
    return cache.get(n);
  };
}
const slowSquare = memoize((n) => n * n);
console.log(slowSquare(9), slowSquare(9)); // 81 81 (second is from cache)
`,
    useCase: 'once() is used for one-time setup like connecting to a database. memoize is used to avoid repeating an expensive calculation with the same input.',
    followUp: 'Why does a var loop with setTimeout print the same number? How can a closure cause a memory leak?',
    hints: ['The inner function keeps a link to the outer variables.', 'The remembered variable is private to that closure.'],
  }),

  concept({
    id: 'js-shallow-deep-copy',
    difficulty: 'medium',
    title: 'Shallow copy vs deep copy',
    prompt: 'What is the difference between a shallow copy and a deep copy? How do you make each?',
    shortAnswer:
      'A shallow copy copies only the top level, so nested objects are still shared. A deep copy copies everything, so the copy is fully independent. structuredClone makes a deep copy.',
    answer:
      'Objects are copied by reference when you assign them. Spread ({ ...obj }), Object.assign and slice() make shallow copies: the new object has new top-level keys, but any nested object or array inside is the same one in memory, so changing it changes the original too. For a deep copy use structuredClone(value), which is built in, and handles dates, maps, sets and circular references. The older trick JSON.parse(JSON.stringify(x)) loses functions, undefined, Dates (they become strings) and fails on circular data. structuredClone cannot copy functions either, and it throws for them.',
    example: code`
const original = { name: 'Om', tags: ['a', 'b'] };

const shallow = { ...original };
shallow.tags.push('c');
console.log(original.tags); // ['a', 'b', 'c']  (shared!)

const deep = structuredClone(original);
deep.tags.push('d');
console.log(original.tags); // ['a', 'b', 'c']  (unchanged)
console.log(deep.tags);     // ['a', 'b', 'c', 'd']
`,
    useCase: 'In Redux or React state, you must not mutate nested state. Copy the levels you change instead, or deep clone a draft before editing it.',
    followUp: 'Why does JSON.stringify lose Dates? When is a shallow copy enough?',
    hints: ['What happens to nested objects when you spread?', 'Is there a built-in that copies everything?'],
  }),

  concept({
    id: 'js-higher-order-functions',
    difficulty: 'easy',
    title: 'Higher-order functions: map, filter, reduce',
    prompt: 'What is a higher-order function? Explain map, filter and reduce.',
    shortAnswer:
      'A higher-order function takes a function as an argument or returns one. map transforms each item, filter keeps some items, and reduce combines all items into one value.',
    answer:
      'Functions are values in JavaScript, so they can be passed around. A function that takes or returns another function is higher-order. map(fn) returns a new array with fn applied to every item, same length. filter(fn) returns a new array with only the items where fn returns true. reduce(fn, start) walks the array and carries an accumulator: fn(accumulator, item) returns the new accumulator, and the last one is the result. None of them change the original array, and they can be chained. Always give reduce a starting value, or it will throw on an empty array.',
    example: code`
const nums = [1, 2, 3, 4, 5];

const doubled = nums.map((n) => n * 2);          // [2, 4, 6, 8, 10]
const evens = nums.filter((n) => n % 2 === 0);   // [2, 4]
const sum = nums.reduce((acc, n) => acc + n, 0); // 15

const total = nums
  .filter((n) => n > 2)
  .map((n) => n * 10)
  .reduce((acc, n) => acc + n, 0);
console.log(total); // 120
`,
    useCase: 'Take a list of orders, keep only the paid ones, pick the amount from each, and add them up to get revenue.',
    followUp: 'How can you build map with reduce? What does reduce do without an initial value?',
    hints: ['Think: transform, select, combine.', 'None of them modify the original array.'],
  }),

  concept({
    id: 'js-destructuring-spread-rest',
    difficulty: 'easy',
    title: 'Destructuring, spread and rest',
    prompt: 'Explain destructuring, the spread operator and rest parameters.',
    shortAnswer:
      'Destructuring pulls values out of arrays or objects into variables. Spread (...) expands an array or object into pieces. Rest (...) collects the remaining pieces into one array or object.',
    answer:
      'Destructuring lets you write const { name, age } = user or const [first, second] = list. You can rename (name: n), set defaults (age = 18) and go into nested objects. The three dots mean two things depending on position. Spread, on the right side or in a call, opens something up: [...a, ...b], { ...obj, extra: 1 }, fn(...args). Rest, on the left side or in a function parameter list, gathers what is left: const [head, ...tail] = list, function f(...nums). Spread makes shallow copies and later keys win when objects are merged.',
    example: code`
const user = { name: 'Om', age: 25, city: 'Pune' };
const { name, age = 18, ...others } = user;
console.log(name, age, others); // Om 25 { city: 'Pune' }

const [first, ...rest] = [1, 2, 3];
console.log(first, rest); // 1 [2, 3]

const merged = { ...user, city: 'Delhi' };
console.log(merged.city); // Delhi

function total(...nums) { return nums.reduce((a, b) => a + b, 0); }
console.log(total(...[1, 2, 3])); // 6
`,
    useCase: 'Updating state without mutation: setUser({ ...user, age: user.age + 1 }). Function options: function connect({ host, port = 80 }) { ... }.',
    followUp: 'How do you swap two variables with destructuring? Is spread a deep copy?',
    hints: ['The same ... symbol: is it opening something up or gathering something?', 'Position decides the meaning.'],
  }),

  concept({
    id: 'js-optional-chaining-nullish',
    difficulty: 'easy',
    title: 'Optional chaining and nullish coalescing',
    prompt: 'What do ?. and ?? do, and how is ?? different from ||?',
    shortAnswer:
      '?. stops and returns undefined if the left side is null or undefined. ?? gives the right side only if the left side is null or undefined. || gives the right side for any falsy value.',
    answer:
      'Optional chaining user?.address?.city safely reads deep properties: if any part is null or undefined, the whole expression is undefined instead of throwing a TypeError. It also works for method calls (obj.fn?.()) and arrays (list?.[0]). Nullish coalescing a ?? b returns b only when a is null or undefined. The older a || b returns b for every falsy value, including 0, "" and false, which are often valid. So use ?? for defaults when 0 or an empty string is a real value. You can combine them: user?.age ?? 18.',
    example: code`
const user = { name: 'Om', address: null, score: 0 };

console.log(user.address?.city);      // undefined (no error)
console.log(user.getName?.());        // undefined (method does not exist)
console.log(user.score || 10);        // 10  (wrong, 0 was valid)
console.log(user.score ?? 10);        // 0   (correct)
console.log(user.address?.city ?? 'unknown'); // unknown
`,
    useCase: 'Reading a field from an API response where some parts may be missing, and showing a default text without a chain of && checks.',
    followUp: 'Can you mix ?? with || without brackets? What does ??= do?',
    hints: ['One protects against missing values, the other provides a default.', 'Which values count as "nullish"?'],
  }),

  concept({
    id: 'js-error-handling',
    difficulty: 'medium',
    title: 'Error handling, custom errors and finally',
    prompt: 'How do you handle errors in JavaScript? Explain try/catch/finally and custom error classes.',
    shortAnswer:
      'Use try/catch to handle thrown errors, finally for cleanup that must always run, and custom classes that extend Error so callers can tell error types apart.',
    answer:
      'Code in try runs normally; if anything throws, control jumps to catch with the error object. finally runs afterwards whether or not there was an error, even if you return inside try, so it is the place for cleanup like closing a connection. You can throw any value, but throw an Error object so you get a message and a stack trace. To distinguish problems, extend Error: set this.name and add extra fields, then check with instanceof in catch. try/catch only catches synchronous errors and awaited promises; it does not catch an error thrown inside a plain setTimeout callback or an un-awaited promise.',
    example: code`
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

function parseAge(value) {
  if (Number.isNaN(Number(value))) throw new ValidationError('age must be a number', 'age');
  return Number(value);
}

try {
  parseAge('abc');
} catch (err) {
  if (err instanceof ValidationError) console.log(err.name, err.field); // ValidationError age
  else throw err; // not ours, pass it on
} finally {
  console.log('always runs');
}
`,
    useCase: 'An API throws NotFoundError or ValidationError, and one central error handler maps each type to the right HTTP status code.',
    followUp: 'What happens if finally has a return statement? What is the error cause option?',
    hints: ['Which block always runs?', 'Extending Error lets you use instanceof.'],
  }),

  // ------------------------------------------------------------------ coding

  coding({
    id: 'js-flatten-array',
    topic: CODING_TOPIC,
    difficulty: 'medium',
    title: 'Flatten a nested array',
    statement: 'Write a function `flattenArray(arr)` that turns an array with any depth of nesting into one flat array. Do not use `.flat()`.',
    input: 'arr, an array that can contain numbers and other arrays',
    output: 'a flat array of the numbers in the original order',
    examples: [
      { input: 'flattenArray([1, [2, [3, 4]], 5])', output: '[1, 2, 3, 4, 5]' },
      { input: 'flattenArray([[], [[]]])', output: '[]', note: 'empty arrays contribute nothing' },
    ],
    constraints: ['The array only contains numbers and arrays', 'Nesting depth is at most 1000', 'Do not change the input'],
    functionName: 'flattenArray',
    starterCode: code`
function flattenArray(arr) {
  // your code here
}
`,
    hints: [
      'Go through the items one by one. Each item is either an array or not.',
      'If an item is an array, you need to flatten it too. That sounds like recursion.',
      'Use Array.isArray(item). For an array, push the items of flattenArray(item) into the result; otherwise push the item.',
    ],
    approach: 'Loop through the items. For a nested array, flatten it with a recursive call and add its items. For anything else, add it directly.',
    solutionCode: code`
function flattenArray(arr) {
  const result = [];
  for (const item of arr) {
    if (Array.isArray(item)) {
      result.push(...flattenArray(item));
    } else {
      result.push(item);
    }
  }
  return result;
}
`,
    explanation:
      'The function builds a new array. When it meets a nested array, it calls itself on it, which returns a flat array, and spreads those values into the result. Plain values are pushed as they are. Empty arrays give an empty flat array, so nothing is added.',
    timeComplexity: 'O(n) where n is the total number of items',
    spaceComplexity: 'O(n)',
    tests: [
      test([[1, [2, [3, 4]], 5]], [1, 2, 3, 4, 5]),
      test([[1, 2, 3]], [1, 2, 3]),
      test([[[], [[]]]], []),
      test([[]], [], { hidden: true }),
      test([[[[1]], [2, [[3]]], 4]], [1, 2, 3, 4], { hidden: true }),
      test([[0, [0, [-1]]]], [0, 0, -1], { hidden: true }),
    ],
    tags: ['javascript', 'depth', 'recursion', 'arrays'],
  }),

  coding({
    id: 'js-deep-clone',
    topic: CODING_TOPIC,
    difficulty: 'medium',
    title: 'Deep clone JSON-like data',
    statement:
      'Write a function `deepClone(value)` that returns a deep copy of JSON-like data: numbers, strings, booleans, null, arrays and plain objects. Do not use JSON.stringify or structuredClone.',
    input: 'value, any JSON-like value',
    output: 'a new value that is equal to the input but shares no nested objects with it',
    examples: [
      { input: "deepClone({ a: 1, b: [2, 3] })", output: '{ a: 1, b: [2, 3] }' },
      { input: 'deepClone(null)', output: 'null' },
    ],
    constraints: ['Only JSON-like data (no functions, dates or cycles)', 'Nesting depth is at most 1000'],
    functionName: 'deepClone',
    starterCode: code`
function deepClone(value) {
  // your code here
}
`,
    hints: [
      'Plain values like numbers, strings, booleans and null can be returned as they are.',
      'Arrays and objects need new containers, with every child cloned too.',
      'Careful: typeof null is "object". Check for null first, then Array.isArray, then loop over Object.keys.',
    ],
    approach: 'Return primitives and null directly. For arrays, map each item through deepClone. For objects, build a new object and clone each value.',
    solutionCode: code`
function deepClone(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(deepClone);
  const copy = {};
  for (const key of Object.keys(value)) {
    copy[key] = deepClone(value[key]);
  }
  return copy;
}
`,
    explanation:
      'Primitives and null are immutable, so they can be shared. Arrays are copied with map, which clones each item recursively. Objects get a fresh object and each property value is cloned. Since every container is new, changing the copy never affects the original.',
    timeComplexity: 'O(n) where n is the number of values in the data',
    spaceComplexity: 'O(n)',
    tests: [
      test([{ a: 1, b: [2, 3] }], { a: 1, b: [2, 3] }),
      test([[1, [2, [3]]]], [1, [2, [3]]]),
      test([null], null),
      test([5], 5, { hidden: true }),
      test([{ a: { b: { c: null } }, d: [] }], { a: { b: { c: null } }, d: [] }, { hidden: true }),
      test([[{ x: 'hi' }, { y: false }]], [{ x: 'hi' }, { y: false }], { hidden: true }),
    ],
    tags: ['javascript', 'depth', 'recursion', 'objects'],
  }),

  coding({
    id: 'js-group-by',
    topic: CODING_TOPIC,
    difficulty: 'easy',
    title: 'Group objects by a key',
    statement:
      'Write a function `groupBy(items, key)` that takes an array of objects and a property name, and returns an object where each key is a value of that property and each value is the array of items that have it, in the original order.',
    input: 'items, an array of objects. key, a string property name',
    output: 'an object mapping each value of the property to an array of items',
    examples: [
      {
        input: "groupBy([{ t: 'a', n: 1 }, { t: 'b', n: 2 }, { t: 'a', n: 3 }], 't')",
        output: "{ a: [{ t: 'a', n: 1 }, { t: 'a', n: 3 }], b: [{ t: 'b', n: 2 }] }",
      },
      { input: "groupBy([], 't')", output: '{}' },
    ],
    constraints: ['Every item has the property and its value is a string or a number', '0 <= items.length <= 10000'],
    functionName: 'groupBy',
    starterCode: code`
function groupBy(items, key) {
  // your code here
}
`,
    hints: [
      'Start with an empty object to collect the groups.',
      'For each item, read item[key]. That is the name of its group.',
      'If the group does not exist yet, create it as an empty array. Then push the item into it.',
    ],
    approach: 'Walk through the items once, and push each item into the array stored under its key value, creating the array when needed.',
    solutionCode: code`
function groupBy(items, key) {
  const groups = {};
  for (const item of items) {
    const name = item[key];
    if (!groups[name]) groups[name] = [];
    groups[name].push(item);
  }
  return groups;
}
`,
    explanation:
      'We keep an object of arrays. For each item we find its group name, create the array if it is missing and add the item. Because we go in order, each group keeps the original order of its items.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    tests: [
      test(
        [[{ t: 'a', n: 1 }, { t: 'b', n: 2 }, { t: 'a', n: 3 }], 't'],
        { a: [{ t: 'a', n: 1 }, { t: 'a', n: 3 }], b: [{ t: 'b', n: 2 }] },
      ),
      test([[], 't'], {}),
      test([[{ age: 20, name: 'x' }, { age: 30, name: 'y' }, { age: 20, name: 'z' }], 'age'], {
        20: [{ age: 20, name: 'x' }, { age: 20, name: 'z' }],
        30: [{ age: 30, name: 'y' }],
      }),
      test([[{ k: 'only' }], 'k'], { only: [{ k: 'only' }] }, { hidden: true }),
      test([[{ k: 'a' }, { k: 'a' }, { k: 'a' }], 'k'], { a: [{ k: 'a' }, { k: 'a' }, { k: 'a' }] }, { hidden: true }),
    ],
    tags: ['javascript', 'depth', 'objects', 'arrays'],
  }),

  coding({
    id: 'js-chunk-array',
    topic: CODING_TOPIC,
    difficulty: 'easy',
    title: 'Chunk an array',
    statement: 'Write a function `chunk(arr, size)` that splits an array into smaller arrays of the given size. The last one can be shorter.',
    input: 'arr, an array. size, a whole number of at least 1',
    output: 'an array of arrays',
    examples: [
      { input: 'chunk([1, 2, 3, 4, 5], 2)', output: '[[1, 2], [3, 4], [5]]' },
      { input: 'chunk([], 3)', output: '[]' },
    ],
    constraints: ['1 <= size <= 10000', '0 <= arr.length <= 100000'],
    functionName: 'chunk',
    starterCode: code`
function chunk(arr, size) {
  // your code here
}
`,
    hints: [
      'Move through the array in steps of size, not one by one.',
      'A for loop with i += size works well.',
      'At each step take arr.slice(i, i + size) and push it. slice handles a short last piece for you.',
    ],
    approach: 'Loop with a step of size and push arr.slice(i, i + size) each time.',
    solutionCode: code`
function chunk(arr, size) {
  const result = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}
`,
    explanation:
      'Starting at index 0 we jump forward by size each time. slice(i, i + size) returns up to size items, and fewer if we run past the end, so the last chunk is automatically shorter. An empty array never enters the loop.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    tests: [
      test([[1, 2, 3, 4, 5], 2], [[1, 2], [3, 4], [5]]),
      test([[1, 2, 3, 4], 2], [[1, 2], [3, 4]]),
      test([[], 3], []),
      test([[1, 2, 3], 1], [[1], [2], [3]], { hidden: true }),
      test([[1, 2, 3], 10], [[1, 2, 3]], { hidden: true }),
      test([['a', 'b', 'c', 'd', 'e', 'f', 'g'], 3], [['a', 'b', 'c'], ['d', 'e', 'f'], ['g']], { hidden: true }),
    ],
    tags: ['javascript', 'depth', 'arrays'],
  }),

  coding({
    id: 'js-unique-by',
    topic: CODING_TOPIC,
    difficulty: 'easy',
    title: 'Unique items by key, keep order',
    statement:
      'Write a function `uniqueBy(items, key)` that removes objects with a repeated value for the given property. Keep the first one of each and keep the original order.',
    input: 'items, an array of objects. key, a string property name',
    output: 'a new array without repeated key values',
    examples: [
      { input: "uniqueBy([{ id: 1, v: 'a' }, { id: 2, v: 'b' }, { id: 1, v: 'c' }], 'id')", output: "[{ id: 1, v: 'a' }, { id: 2, v: 'b' }]" },
      { input: "uniqueBy([], 'id')", output: '[]' },
    ],
    constraints: ['0 <= items.length <= 100000', 'The property value is a string or a number'],
    functionName: 'uniqueBy',
    starterCode: code`
function uniqueBy(items, key) {
  // your code here
}
`,
    hints: [
      'You need to remember which values you have already seen.',
      'A Set is perfect for this: it has add and has, and both are fast.',
      'Go through the items in order. If the Set has item[key], skip it. Otherwise add it to the Set and to the result.',
    ],
    approach: 'Keep a Set of seen key values. Only add an item to the result the first time its key value appears.',
    solutionCode: code`
function uniqueBy(items, key) {
  const seen = new Set();
  const result = [];
  for (const item of items) {
    const value = item[key];
    if (!seen.has(value)) {
      seen.add(value);
      result.push(item);
    }
  }
  return result;
}
`,
    explanation:
      'Going in order means the first item with each value is met first, and that is the one we keep. The Set makes each check fast, so we do not need a nested loop.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    tests: [
      test([[{ id: 1, v: 'a' }, { id: 2, v: 'b' }, { id: 1, v: 'c' }], 'id'], [{ id: 1, v: 'a' }, { id: 2, v: 'b' }]),
      test([[], 'id'], []),
      test([[{ n: 'x' }, { n: 'y' }], 'n'], [{ n: 'x' }, { n: 'y' }]),
      test([[{ n: 3 }, { n: 3 }, { n: 3 }], 'n'], [{ n: 3 }], { hidden: true }),
      test([[{ k: 'b', i: 1 }, { k: 'a', i: 2 }, { k: 'b', i: 3 }, { k: 'a', i: 4 }], 'k'], [{ k: 'b', i: 1 }, { k: 'a', i: 2 }], { hidden: true }),
    ],
    tags: ['javascript', 'depth', 'arrays', 'set'],
  }),

  coding({
    id: 'js-reduce-with',
    topic: CODING_TOPIC,
    difficulty: 'easy',
    title: 'reduceWith: sum, max or product',
    statement:
      'Write a function `reduceWith(nums, op)` that combines an array of numbers by hand with a loop, based on the operation name: "sum", "max" or "product". For an empty array, "sum" gives 0, "product" gives 1 and "max" gives null.',
    input: 'nums, an array of numbers. op, one of "sum", "max", "product"',
    output: 'a number, or null for the max of an empty array',
    examples: [
      { input: "reduceWith([1, 2, 3, 4], 'sum')", output: '10' },
      { input: "reduceWith([], 'max')", output: 'null' },
    ],
    constraints: ['0 <= nums.length <= 10000', 'op is always valid', 'Do not use Array.prototype.reduce, Math.max with spread, or similar built-in shortcuts'],
    functionName: 'reduceWith',
    starterCode: code`
function reduceWith(nums, op) {
  // your code here
}
`,
    hints: [
      'A reduce has two parts: a starting value and a rule to combine the value so far with the next number.',
      'Starting values: 0 for sum, 1 for product. For max there is no safe start, so use the first number.',
      'Handle the empty array for max first and return null. Then loop and update the accumulator with if/else on op.',
    ],
    approach: 'Pick a starting value from the operation, then loop once and combine the accumulator with each number.',
    solutionCode: code`
function reduceWith(nums, op) {
  if (op === 'max') {
    if (nums.length === 0) return null;
    let best = nums[0];
    for (let i = 1; i < nums.length; i++) {
      if (nums[i] > best) best = nums[i];
    }
    return best;
  }
  let acc = op === 'sum' ? 0 : 1;
  for (const n of nums) {
    acc = op === 'sum' ? acc + n : acc * n;
  }
  return acc;
}
`,
    explanation:
      'Sum starts at 0 and product at 1 because those do not change the result of the first step. Max has no neutral start for negative numbers, so we start from the first element and return null if there is none. After that it is one pass through the array.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[1, 2, 3, 4], 'sum'], 10),
      test([[1, 2, 3, 4], 'product'], 24),
      test([[3, 9, 2], 'max'], 9),
      test([[], 'sum'], 0, { hidden: true }),
      test([[], 'product'], 1, { hidden: true }),
      test([[], 'max'], null, { hidden: true }),
      test([[-5, -2, -9], 'max'], -2, { hidden: true }),
    ],
    tags: ['javascript', 'depth', 'reduce'],
  }),

  coding({
    id: 'js-run-pipeline',
    topic: CODING_TOPIC,
    difficulty: 'medium',
    title: 'Run a pipeline of operations',
    statement:
      'Write a function `runPipeline(value, ops)` that applies a list of named operations to a number, one after another, like function composition. The operations are: "double" (x * 2), "increment" (x + 1), "square" (x * x) and "negate" (-x).',
    input: 'value, a number. ops, an array of operation names',
    output: 'the number after all operations have been applied in order',
    examples: [
      { input: "runPipeline(3, ['double', 'increment'])", output: '7', note: '3 -> 6 -> 7' },
      { input: "runPipeline(5, [])", output: '5', note: 'no operations, the value stays the same' },
    ],
    constraints: ['0 <= ops.length <= 1000', 'Every name is one of the four operations', 'Results stay within safe integer range'],
    functionName: 'runPipeline',
    starterCode: code`
function runPipeline(value, ops) {
  // your code here
}
`,
    hints: [
      'Think of the value as something that flows through each operation in turn.',
      'Make an object that maps each name to a small function, for example { double: (x) => x * 2 }.',
      'Loop over ops and replace the current value with table[name](current). Return it at the end.',
    ],
    approach: 'Keep a lookup table from operation name to function, then update the running value for each name in the list.',
    solutionCode: code`
function runPipeline(value, ops) {
  const table = {
    double: (x) => x * 2,
    increment: (x) => x + 1,
    square: (x) => x * x,
    negate: (x) => -x,
  };
  let current = value;
  for (const name of ops) {
    current = table[name](current);
  }
  return current;
}
`,
    explanation:
      'A lookup table avoids a long chain of if statements. The running value is passed through each function in order, which is exactly what compose or pipe does. With no operations the loop does nothing and the original value is returned.',
    timeComplexity: 'O(k) where k is the number of operations',
    spaceComplexity: 'O(1)',
    tests: [
      test([3, ['double', 'increment']], 7),
      test([5, []], 5),
      test([2, ['square', 'negate']], -4),
      test([3, ['increment', 'double']], 8, { hidden: true }),
      test([-3, ['square', 'increment', 'double']], 20, { hidden: true }),
      test([0, ['negate', 'double', 'square']], 0, { hidden: true }),
    ],
    tags: ['javascript', 'depth', 'higher-order'],
  }),

  coding({
    id: 'js-word-frequency',
    topic: CODING_TOPIC,
    difficulty: 'easy',
    title: 'Count word frequency',
    statement:
      'Write a function `wordFrequency(text)` that counts how many times each word appears. Ignore upper or lower case, and treat any character that is not a letter or digit as a separator.',
    input: 'text, a string',
    output: 'an object mapping each lowercase word to its count',
    examples: [
      { input: "wordFrequency('The cat and the hat')", output: "{ the: 2, cat: 1, and: 1, hat: 1 }" },
      { input: "wordFrequency('')", output: '{}' },
    ],
    constraints: ['0 <= text.length <= 100000', 'Words are made of letters a-z and digits 0-9'],
    functionName: 'wordFrequency',
    starterCode: code`
function wordFrequency(text) {
  // your code here
}
`,
    hints: [
      'First make the text lowercase so "The" and "the" are the same word.',
      'Split on anything that is not a letter or digit. A regular expression like /[^a-z0-9]+/ does that.',
      'Splitting can leave empty strings at the ends, so skip them. For each word do counts[word] = (counts[word] || 0) + 1.',
    ],
    approach: 'Lowercase the text, split it into words on non-alphanumeric characters, skip empty pieces and count with an object.',
    solutionCode: code`
function wordFrequency(text) {
  const counts = {};
  const words = text.toLowerCase().split(/[^a-z0-9]+/);
  for (const word of words) {
    if (word === '') continue;
    counts[word] = (counts[word] || 0) + 1;
  }
  return counts;
}
`,
    explanation:
      'After lowercasing, split cuts the text at every run of other characters. Leading or trailing punctuation creates empty strings, which we skip. Then each word either starts at 1 or goes up by 1.',
    timeComplexity: 'O(n) where n is the length of the text',
    spaceComplexity: 'O(w) where w is the number of different words',
    tests: [
      test(['The cat and the hat'], { the: 2, cat: 1, and: 1, hat: 1 }),
      test([''], {}),
      test(['Hello, hello! HELLO...'], { hello: 3 }),
      test(['  one   two  '], { one: 1, two: 1 }, { hidden: true }),
      test(['a1 b2 a1'], { a1: 2, b2: 1 }, { hidden: true }),
      test(['!!! ???'], {}, { hidden: true }),
    ],
    tags: ['javascript', 'depth', 'strings', 'objects'],
  }),

  coding({
    id: 'js-deep-equal',
    topic: CODING_TOPIC,
    difficulty: 'hard',
    title: 'Deep equal of two JSON values',
    statement:
      'Write a function `deepEqual(a, b)` that returns true if two JSON-like values (numbers, strings, booleans, null, arrays, plain objects) have the same structure and values. Object key order does not matter. Do not use JSON.stringify.',
    input: 'a and b, any JSON-like values',
    output: 'true or false',
    examples: [
      { input: 'deepEqual({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 })', output: 'true', note: 'key order does not matter' },
      { input: 'deepEqual([1, 2], [2, 1])', output: 'false', note: 'array order matters' },
    ],
    constraints: ['Only JSON-like data', 'Nesting depth is at most 1000', 'An array is never equal to an object'],
    functionName: 'deepEqual',
    starterCode: code`
function deepEqual(a, b) {
  // your code here
}
`,
    hints: [
      'If a === b, they are equal. This covers equal numbers, strings, booleans and null.',
      'If either is null or not an object, and they were not ===, they are different. Also check that both are arrays or both are not.',
      'For arrays compare lengths and then each index. For objects compare the number of keys, then check each key of a exists in b and the values are deepEqual.',
    ],
    approach: 'Compare primitives with ===. For containers, make sure they are the same kind and size, then compare children recursively.',
    solutionCode: code`
function deepEqual(a, b) {
  if (a === b) return true;
  if (a === null || b === null) return false;
  if (typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;

  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!deepEqual(a[key], b[key])) return false;
  }
  return true;
}
`,
    explanation:
      'Identical primitives are caught by the first line. If we get past the type checks, both are arrays or both are plain objects. Arrays must have the same length and equal items at each index. Objects must have the same number of keys, and every key of a must exist in b with an equal value, so key order does not matter.',
    timeComplexity: 'O(n) where n is the total size of the data',
    spaceComplexity: 'O(d) for recursion, where d is the nesting depth',
    tests: [
      test([{ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 }], true),
      test([[1, 2], [2, 1]], false),
      test([1, 1], true),
      test([null, null], true, { hidden: true }),
      test([null, {}], false, { hidden: true }),
      test([[], {}], false, { hidden: true }),
      test([{ a: { b: [1, { c: 2 }] } }, { a: { b: [1, { c: 3 }] } }], false, { hidden: true }),
      test([{ a: 1 }, { a: 1, b: 2 }], false, { hidden: true }),
      test([{ a: 1 }, { b: 1 }], false, { hidden: true }),
    ],
    tags: ['javascript', 'depth', 'recursion', 'objects'],
  }),
];

module.exports = { questions };
