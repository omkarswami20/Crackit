const { code, test, coding } = require('./helpers');

const PATTERNS = 'logic-building/patterns';
const OUTPUT = 'logic-building/output-prediction';
const DRY = 'logic-building/dry-run';

const pattern = (q) => coding({ topic: PATTERNS, tags: ['patterns', 'loops', 'logic'], ...q });
const output = (q) => ({ type: 'concept', topic: OUTPUT, tags: ['output', 'javascript', 'logic'], ...q });
const dry = (q) => ({ type: 'concept', topic: DRY, tags: ['dry-run', 'trace', 'logic'], ...q });

const lines = (...rows) => rows.join('\n');

const questions = [
  // ---------------- patterns ----------------
  pattern({
    id: 'lg-pattern-right-triangle',
    difficulty: 'easy',
    title: 'Right triangle of stars',
    statement: 'Write `rightTriangle(n)` that returns a right triangle of stars with n rows. Row i has i stars. Join the rows with "\\n" (no newline at the end, no trailing spaces).',
    input: 'n, a whole number',
    output: 'a string with n lines',
    examples: [{ input: 'rightTriangle(3)', output: '"*\\n**\\n***"', note: 'row 1 has 1 star, row 2 has 2, row 3 has 3' }],
    constraints: ['1 <= n <= 50'],
    functionName: 'rightTriangle',
    starterCode: code`
function rightTriangle(n) {
  // your code here
}
`,
    hints: ['Build one row at a time inside a loop from 1 to n.', 'The string "*".repeat(i) gives i stars.', 'Collect the rows in an array and join them with "\\n".'],
    approach: 'Loop i from 1 to n, make "*" repeated i times, and join all rows with newline.',
    solutionCode: code`
function rightTriangle(n) {
  const rows = [];
  for (let i = 1; i <= n; i++) {
    rows.push('*'.repeat(i));
  }
  return rows.join('\\n');
}
`,
    explanation: 'Each row number equals its star count, so repeat("*") i times for row i. Joining with "\\n" avoids a trailing newline.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n^2)',
    tests: [
      test([3], lines('*', '**', '***')),
      test([1], '*'),
      test([5], lines('*', '**', '***', '****', '*****')),
      test([2], lines('*', '**'), { hidden: true }),
    ],
  }),

  pattern({
    id: 'lg-pattern-pyramid',
    difficulty: 'easy',
    title: 'Star pyramid',
    statement: 'Write `pyramid(n)` that returns a centered pyramid of stars with n rows. Row i has n - i leading spaces and 2*i - 1 stars. No trailing spaces. Join rows with "\\n".',
    input: 'n, a whole number',
    output: 'a string with n lines',
    examples: [{ input: 'pyramid(3)', output: '"  *\\n ***\\n*****"', note: 'row 1 has 2 spaces and 1 star' }],
    constraints: ['1 <= n <= 50'],
    functionName: 'pyramid',
    starterCode: code`
function pyramid(n) {
  // your code here
}
`,
    hints: ['For row i you need two parts: spaces first, then stars.', 'Spaces: n - i. Stars: 2 * i - 1.', 'Use repeat() for both parts and join the rows with "\\n".'],
    approach: 'For each row, put n - i spaces followed by 2i - 1 stars.',
    solutionCode: code`
function pyramid(n) {
  const rows = [];
  for (let i = 1; i <= n; i++) {
    rows.push(' '.repeat(n - i) + '*'.repeat(2 * i - 1));
  }
  return rows.join('\\n');
}
`,
    explanation: 'The number of stars grows by 2 each row (1, 3, 5, ...) and the spaces shrink by 1, which keeps the shape centered.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n^2)',
    tests: [
      test([3], lines('  *', ' ***', '*****')),
      test([1], '*'),
      test([4], lines('   *', '  ***', ' *****', '*******')),
      test([2], lines(' *', '***'), { hidden: true }),
    ],
  }),

  pattern({
    id: 'lg-pattern-inverted-pyramid',
    difficulty: 'easy',
    title: 'Inverted star pyramid',
    statement: 'Write `invertedPyramid(n)` that returns an upside down centered pyramid with n rows. The first row has 2*n - 1 stars and the last row has 1 star. Use leading spaces for centering, no trailing spaces. Join rows with "\\n".',
    input: 'n, a whole number',
    output: 'a string with n lines',
    examples: [{ input: 'invertedPyramid(3)', output: '"*****\\n ***\\n  *"' }],
    constraints: ['1 <= n <= 50'],
    functionName: 'invertedPyramid',
    starterCode: code`
function invertedPyramid(n) {
  // your code here
}
`,
    hints: ['Run the pyramid loop in reverse: i goes from n down to 1.', 'Leading spaces are n - i, stars are 2 * i - 1.'],
    approach: 'Same as the pyramid, but loop i from n down to 1.',
    solutionCode: code`
function invertedPyramid(n) {
  const rows = [];
  for (let i = n; i >= 1; i--) {
    rows.push(' '.repeat(n - i) + '*'.repeat(2 * i - 1));
  }
  return rows.join('\\n');
}
`,
    explanation: 'Going from i = n down to 1 gives the widest row first. Spaces grow by 1 each row as stars shrink by 2.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n^2)',
    tests: [
      test([3], lines('*****', ' ***', '  *')),
      test([1], '*'),
      test([4], lines('*******', ' *****', '  ***', '   *')),
      test([2], lines('***', ' *'), { hidden: true }),
    ],
  }),

  pattern({
    id: 'lg-pattern-number-triangle',
    difficulty: 'easy',
    title: 'Number triangle',
    statement: 'Write `numberTriangle(n)` that returns a triangle where row i contains the numbers 1 to i written next to each other with no spaces. Join rows with "\\n".',
    input: 'n, a whole number',
    output: 'a string with n lines',
    examples: [{ input: 'numberTriangle(4)', output: '"1\\n12\\n123\\n1234"' }],
    constraints: ['1 <= n <= 9'],
    functionName: 'numberTriangle',
    starterCode: code`
function numberTriangle(n) {
  // your code here
}
`,
    hints: ['You need a loop inside a loop: the outer one for rows, the inner one for columns.', 'Build each row as a string by adding j for j = 1..i.'],
    approach: 'Outer loop for rows, inner loop appends the column numbers 1 to i.',
    solutionCode: code`
function numberTriangle(n) {
  const rows = [];
  for (let i = 1; i <= n; i++) {
    let row = '';
    for (let j = 1; j <= i; j++) {
      row += j;
    }
    rows.push(row);
  }
  return rows.join('\\n');
}
`,
    explanation: 'Row i has i columns and each column prints its own column number j. Adding a number to a string converts it to text.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n^2)',
    tests: [
      test([4], lines('1', '12', '123', '1234')),
      test([1], '1'),
      test([3], lines('1', '12', '123')),
      test([5], lines('1', '12', '123', '1234', '12345'), { hidden: true }),
    ],
  }),

  pattern({
    id: 'lg-pattern-diamond',
    difficulty: 'medium',
    title: 'Diamond of stars',
    statement: 'Write `diamond(n)` that returns a diamond made of a pyramid with n rows followed by an inverted pyramid with n - 1 rows (so the widest row appears once). Use leading spaces only, no trailing spaces. Join rows with "\\n".',
    input: 'n, a whole number',
    output: 'a string with 2n - 1 lines',
    examples: [{ input: 'diamond(3)', output: '"  *\\n ***\\n*****\\n ***\\n  *"' }],
    constraints: ['1 <= n <= 30'],
    functionName: 'diamond',
    starterCode: code`
function diamond(n) {
  // your code here
}
`,
    hints: ['A diamond is a pyramid on top and an inverted pyramid below.', 'The middle row must not be repeated, so the bottom half starts from n - 1.', 'Write a small helper that builds one row for a given i.'],
    approach: 'Build rows for i = 1..n and then i = n-1..1 using spaces n - i and stars 2i - 1.',
    solutionCode: code`
function diamond(n) {
  const row = (i) => ' '.repeat(n - i) + '*'.repeat(2 * i - 1);
  const rows = [];
  for (let i = 1; i <= n; i++) rows.push(row(i));
  for (let i = n - 1; i >= 1; i--) rows.push(row(i));
  return rows.join('\\n');
}
`,
    explanation: 'The same row formula works for both halves. The second loop starts at n - 1 so the widest row is printed only once.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n^2)',
    tests: [
      test([3], lines('  *', ' ***', '*****', ' ***', '  *')),
      test([1], '*'),
      test([2], lines(' *', '***', ' *')),
      test([4], lines('   *', '  ***', ' *****', '*******', ' *****', '  ***', '   *'), { hidden: true }),
    ],
  }),

  pattern({
    id: 'lg-pattern-hollow-square',
    difficulty: 'easy',
    title: 'Hollow square',
    statement: 'Write `hollowSquare(n)` that returns an n by n square where only the border is made of stars and the inside is filled with spaces. Join rows with "\\n".',
    input: 'n, a whole number',
    output: 'a string with n lines of n characters each',
    examples: [{ input: 'hollowSquare(4)', output: '"****\\n*  *\\n*  *\\n****"' }],
    constraints: ['1 <= n <= 50'],
    functionName: 'hollowSquare',
    starterCode: code`
function hollowSquare(n) {
  // your code here
}
`,
    hints: ['The first and last rows are all stars.', 'Middle rows have a star only in the first and last column.', 'Check each cell: is it on row 0, row n-1, column 0 or column n-1?'],
    approach: 'For every cell print a star if it is on the border, otherwise a space.',
    solutionCode: code`
function hollowSquare(n) {
  const rows = [];
  for (let r = 0; r < n; r++) {
    let row = '';
    for (let c = 0; c < n; c++) {
      const border = r === 0 || r === n - 1 || c === 0 || c === n - 1;
      row += border ? '*' : ' ';
    }
    rows.push(row);
  }
  return rows.join('\\n');
}
`,
    explanation: 'A cell is on the border when its row or column is the first or last one. Everything else is a space, so every line still has exactly n characters.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n^2)',
    tests: [
      test([4], lines('****', '*  *', '*  *', '****')),
      test([1], '*'),
      test([2], lines('**', '**')),
      test([5], lines('*****', '*   *', '*   *', '*   *', '*****'), { hidden: true }),
    ],
  }),

  pattern({
    id: 'lg-pattern-floyd',
    difficulty: 'medium',
    title: "Floyd's triangle",
    statement: "Write `floydTriangle(n)` that returns Floyd's triangle with n rows. It is filled with consecutive numbers starting at 1, and row i has i numbers separated by a single space. Join rows with \"\\n\".",
    input: 'n, a whole number',
    output: 'a string with n lines',
    examples: [{ input: 'floydTriangle(4)', output: '"1\\n2 3\\n4 5 6\\n7 8 9 10"' }],
    constraints: ['1 <= n <= 30'],
    functionName: 'floydTriangle',
    starterCode: code`
function floydTriangle(n) {
  // your code here
}
`,
    hints: ['Keep one counter outside both loops that never resets.', 'Row i has i numbers. Put them in an array and join with " ".'],
    approach: 'Use a global counter that increases by one for every number printed.',
    solutionCode: code`
function floydTriangle(n) {
  const rows = [];
  let counter = 1;
  for (let i = 1; i <= n; i++) {
    const row = [];
    for (let j = 0; j < i; j++) {
      row.push(counter++);
    }
    rows.push(row.join(' '));
  }
  return rows.join('\\n');
}
`,
    explanation: 'The counter is declared outside the loops so it continues across rows. Row i takes i numbers from it.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n^2)',
    tests: [
      test([4], lines('1', '2 3', '4 5 6', '7 8 9 10')),
      test([1], '1'),
      test([3], lines('1', '2 3', '4 5 6')),
      test([5], lines('1', '2 3', '4 5 6', '7 8 9 10', '11 12 13 14 15'), { hidden: true }),
    ],
  }),

  pattern({
    id: 'lg-pattern-pascal',
    difficulty: 'medium',
    title: "Pascal's triangle",
    statement: "Write `pascalTriangle(n)` that returns the first n rows of Pascal's triangle. Each row has its numbers separated by one space (no centering). Each number is the sum of the two numbers above it, and the edges are 1. Join rows with \"\\n\".",
    input: 'n, a whole number',
    output: 'a string with n lines',
    examples: [{ input: 'pascalTriangle(5)', output: '"1\\n1 1\\n1 2 1\\n1 3 3 1\\n1 4 6 4 1"' }],
    constraints: ['1 <= n <= 15'],
    functionName: 'pascalTriangle',
    starterCode: code`
function pascalTriangle(n) {
  // your code here
}
`,
    hints: ['Every row starts and ends with 1.', 'A middle value is previousRow[j - 1] + previousRow[j].', 'Keep the previous row in a variable and build the next row from it.'],
    approach: 'Build each row from the previous one, then join the rows into text.',
    solutionCode: code`
function pascalTriangle(n) {
  const rows = [];
  let prev = [];
  for (let i = 0; i < n; i++) {
    const row = [1];
    for (let j = 1; j < i; j++) {
      row.push(prev[j - 1] + prev[j]);
    }
    if (i > 0) row.push(1);
    rows.push(row.join(' '));
    prev = row;
  }
  return rows.join('\\n');
}
`,
    explanation: 'Row 0 is just 1. For later rows the first and last are 1 and each middle value adds two neighbours from the previous row.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n^2)',
    tests: [
      test([5], lines('1', '1 1', '1 2 1', '1 3 3 1', '1 4 6 4 1')),
      test([1], '1'),
      test([2], lines('1', '1 1')),
      test([6], lines('1', '1 1', '1 2 1', '1 3 3 1', '1 4 6 4 1', '1 5 10 10 5 1'), { hidden: true }),
    ],
  }),

  pattern({
    id: 'lg-pattern-alphabet-triangle',
    difficulty: 'easy',
    title: 'Alphabet triangle',
    statement: 'Write `alphabetTriangle(n)` that returns a triangle where row i contains the first i capital letters starting from A, written together. Join rows with "\\n".',
    input: 'n, a whole number',
    output: 'a string with n lines',
    examples: [{ input: 'alphabetTriangle(3)', output: '"A\\nAB\\nABC"' }],
    constraints: ['1 <= n <= 26'],
    functionName: 'alphabetTriangle',
    starterCode: code`
function alphabetTriangle(n) {
  // your code here
}
`,
    hints: ['The character code of "A" is 65. Use String.fromCharCode(65 + j) to get a letter.', 'Row i has letters for j = 0..i-1.'],
    approach: 'Nested loops; the inner loop converts the column index to a letter with its char code.',
    solutionCode: code`
function alphabetTriangle(n) {
  const rows = [];
  for (let i = 1; i <= n; i++) {
    let row = '';
    for (let j = 0; j < i; j++) {
      row += String.fromCharCode(65 + j);
    }
    rows.push(row);
  }
  return rows.join('\\n');
}
`,
    explanation: 'Letters follow their char codes in order (A = 65, B = 66, ...). Column j maps to code 65 + j.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n^2)',
    tests: [
      test([3], lines('A', 'AB', 'ABC')),
      test([1], 'A'),
      test([4], lines('A', 'AB', 'ABC', 'ABCD')),
      test([5], lines('A', 'AB', 'ABC', 'ABCD', 'ABCDE'), { hidden: true }),
    ],
  }),

  pattern({
    id: 'lg-pattern-butterfly',
    difficulty: 'hard',
    title: 'Butterfly pattern',
    statement: 'Write `butterfly(n)` that returns a butterfly of stars with 2n - 1 rows. For the top n rows, row i has i stars, then 2*(n - i) spaces, then i stars. The bottom n - 1 rows mirror the top (without repeating the middle row). Join rows with "\\n".',
    input: 'n, a whole number',
    output: 'a string with 2n - 1 lines',
    examples: [{ input: 'butterfly(3)', output: '"*    *\\n**  **\\n******\\n**  **\\n*    *"' }],
    constraints: ['1 <= n <= 30'],
    functionName: 'butterfly',
    starterCode: code`
function butterfly(n) {
  // your code here
}
`,
    hints: ['Each row is: stars, spaces, stars. Write a helper that builds one row from i.', 'Spaces in the middle: 2 * (n - i).', 'After the top half, repeat the rows for i = n - 1 down to 1.'],
    approach: 'Build a helper row(i) = stars(i) + spaces(2(n-i)) + stars(i), then go up to n and back down to 1.',
    solutionCode: code`
function butterfly(n) {
  const row = (i) => '*'.repeat(i) + ' '.repeat(2 * (n - i)) + '*'.repeat(i);
  const rows = [];
  for (let i = 1; i <= n; i++) rows.push(row(i));
  for (let i = n - 1; i >= 1; i--) rows.push(row(i));
  return rows.join('\\n');
}
`,
    explanation: 'The gap in the middle closes as i grows and is zero at i = n. The second loop starts at n - 1 so the widest row appears once.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n^2)',
    tests: [
      test([3], lines('*    *', '**  **', '******', '**  **', '*    *')),
      test([1], '**'),
      test([2], lines('*  *', '****', '*  *')),
      test([4], lines('*      *', '**    **', '***  ***', '********', '***  ***', '**    **', '*      *'), { hidden: true }),
    ],
  }),

  // ---------------- output prediction ----------------
  output({
    id: 'lg-out-hoisting',
    difficulty: 'easy',
    title: 'Hoisting with var, let and functions',
    prompt: 'What is the output?\n\n```js\nconsole.log(a);\nvar a = 5;\nconsole.log(sayHi());\nfunction sayHi() { return "hi"; }\n```',
    shortAnswer: 'undefined, then hi.',
    answer:
      'Output: undefined then hi. Declarations are hoisted to the top of their scope before the code runs. var a is hoisted and initialised with undefined, so the first log prints undefined (the value 5 is assigned later). A function declaration is hoisted completely with its body, so sayHi() works before the line where it is written. If a was declared with let or const, the first log would throw a ReferenceError because the variable is in the temporal dead zone until its declaration line runs.',
    example: 'console.log(b); // ReferenceError with let\nlet b = 1;',
    useCase: 'Knowing hoisting explains why calling a function declaration early works, but calling a function expression stored in a var does not (it is undefined, so you get a TypeError).',
    followUp: 'What happens if sayHi was written as var sayHi = function() {...}? What is the temporal dead zone?',
    hints: ['Think about what the engine does before running any line.'],
  }),

  output({
    id: 'lg-out-closure-loop',
    difficulty: 'medium',
    title: 'Closures in a loop with var and let',
    prompt: 'What is the output of each snippet?\n\n```js\nfor (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}\n\nfor (let j = 0; j < 3; j++) {\n  setTimeout(() => console.log(j), 0);\n}\n```',
    shortAnswer: '3 3 3 for the var loop, then 0 1 2 for the let loop.',
    answer:
      'The first loop prints 3, 3, 3 and the second prints 0, 1, 2 (so the full output is 3 3 3 0 1 2). The callbacks run after the loops finish. var is function scoped, so there is one single i shared by all callbacks, and by the time they run it is 3. let is block scoped and a new j is created for every iteration, so each callback closes over its own value. Both sets run in the order they were scheduled, which is why the var results appear first.',
    example: 'Fix for var: wrap in an IIFE or use let.\nfor (var i = 0; i < 3; i++) {\n  ((k) => setTimeout(() => console.log(k), 0))(i);\n}',
    useCase: 'A classic bug when attaching click handlers in a loop: every button logs the last index if var is used.',
    followUp: 'What if the delay is 1000 ms, does the result change? How would you fix it without let?',
    hints: ['When do the setTimeout callbacks run compared to the loop?'],
  }),

  output({
    id: 'lg-out-loose-equality',
    difficulty: 'medium',
    title: 'Loose equality surprises',
    prompt: 'What does each line print?\n\n```js\nconsole.log(null == undefined);\nconsole.log(null == 0);\nconsole.log("" == 0);\nconsole.log("0" == false);\nconsole.log([] == false);\nconsole.log(null === undefined);\n```',
    shortAnswer: 'true, false, true, true, true, false.',
    answer:
      'Output: true, false, true, true, true, false. The == operator converts types before comparing. null == undefined is true by a special rule, but null is not equal to anything else with == (so null == 0 is false). The empty string becomes 0, so "" == 0 is true. With a boolean, false becomes 0, so "0" == false compares 0 and 0 and is true. [] becomes "" and then 0, so [] == false is true. The strict === does no conversion and the types differ, so null === undefined is false. In practice use === to avoid these rules.',
    example: 'x == null   // true for both null and undefined, a common safe use of ==',
    useCase: 'Interviewers use this to check that you know why most style guides ban == except for the x == null check.',
    followUp: 'Why is NaN == NaN false? What does Object.is do differently from ===?',
    hints: ['If the types differ, == converts both sides toward numbers (except null and undefined).'],
  }),

  output({
    id: 'lg-out-type-coercion',
    difficulty: 'medium',
    title: 'Type coercion with + and -',
    prompt: 'What is printed?\n\n```js\nconsole.log(1 + "2");\nconsole.log("3" - 1);\nconsole.log(true + 1);\nconsole.log("5" * "2");\nconsole.log([1] + [2]);\nconsole.log([] + {});\n```',
    shortAnswer: '"12", 2, 2, 10, "12", "[object Object]".',
    answer:
      'Output: 12 (string), 2, 2, 10, 12 (string), [object Object]. The + operator concatenates if either side is a string, so 1 + "2" is "12". The operators -, * and / always convert to numbers, so "3" - 1 is 2 and "5" * "2" is 10. true becomes 1, so true + 1 is 2. Arrays are turned into strings: [1] becomes "1" and [2] becomes "2", which are then concatenated into "12". [] becomes "" and {} becomes "[object Object]", so the result is "[object Object]".',
    example: 'Number("12") + 1  // 13, convert explicitly to avoid surprises',
    useCase: 'Values from forms and query strings are strings. Adding them without converting gives string joins instead of sums.',
    followUp: 'How would you safely add two values read from input fields?',
    hints: ['Only + can join strings. Other math operators always make numbers.'],
  }),

  output({
    id: 'lg-out-event-loop',
    difficulty: 'medium',
    title: 'setTimeout vs Promise order',
    prompt: 'What is the output order?\n\n```js\nconsole.log("A");\nsetTimeout(() => console.log("B"), 0);\nPromise.resolve().then(() => console.log("C"));\nconsole.log("D");\n```',
    shortAnswer: 'A, D, C, B.',
    answer:
      'Output: A, D, C, B. First all synchronous code runs on the call stack, which prints A and D. Promise callbacks go to the microtask queue and setTimeout callbacks go to the macrotask (task) queue. After the current script finishes, the event loop empties the whole microtask queue first, so C prints. Only then it takes the next macrotask, so B prints last, even though its delay is 0.',
    example: 'setTimeout(() => console.log("t"), 0);\nqueueMicrotask(() => console.log("m"));\n// prints m then t',
    useCase: 'This explains why state updates done in promises are seen before timers fire, and why a long microtask chain can delay rendering.',
    followUp: 'Where does process.nextTick fit in Node.js? What if a promise callback schedules another promise callback?',
    hints: ['Sync code first, then microtasks (promises), then macrotasks (timers).'],
  }),

  output({
    id: 'lg-out-this',
    difficulty: 'hard',
    title: 'The value of this',
    prompt: 'What is the output?\n\n```js\n"use strict";\nconst user = {\n  name: "Om",\n  regular() { return this.name; },\n  arrow: () => typeof this,\n};\nconsole.log(user.regular());\nconst fn = user.regular;\ntry { console.log(fn()); } catch (e) { console.log(e.name); }\n```',
    shortAnswer: 'Om, then TypeError.',
    answer:
      'Output: Om, then TypeError. this depends on how a function is called, not where it is written. user.regular() is called as a method, so this is user and it returns "Om". When the method is copied to fn and called alone, there is no object before the dot. In strict mode this is undefined, so this.name throws a TypeError (in sloppy mode this would be the global object and you would get undefined). Arrow functions have no own this; they use the this of the place where they were created, so user.arrow would not point to user. Use bind, call or an arrow function wrapper to fix a lost this.',
    example: 'const bound = user.regular.bind(user);\nconsole.log(bound()); // Om',
    useCase: 'Passing a class method as a callback (for example to setTimeout or an event listener) loses this unless you bind it.',
    followUp: 'How do call, apply and bind differ? What is this inside an arrow function at the top of a module?',
    hints: ['Look at how each function is called: with an object before the dot or without.'],
  }),

  output({
    id: 'lg-out-array-methods',
    difficulty: 'medium',
    title: 'map with parseInt',
    prompt: 'What is the output?\n\n```js\nconsole.log([1, 2, 3].map(parseInt));\nconsole.log(["10", "10", "10"].map(parseInt));\nconsole.log([1, 2, 3].map(Number));\n```',
    shortAnswer: '[1, NaN, NaN], [10, NaN, 2], [1, 2, 3].',
    answer:
      'map calls the callback with three arguments: (value, index, array). parseInt takes (string, radix), so the index is used as the radix. For [1,2,3]: parseInt(1, 0) is 1 (radix 0 means default 10), parseInt(2, 1) is NaN (radix 1 is invalid) and parseInt(3, 2) is NaN (3 is not a binary digit). For ["10","10","10"]: radix 0 gives 10, radix 1 gives NaN and radix 2 gives binary "10" which is 2. Number only uses the first argument, so the third line prints [1, 2, 3]. A safe way is map((x) => parseInt(x, 10)).',
    example: '["1", "2", "3"].map((x) => parseInt(x, 10)); // [1, 2, 3]',
    useCase: 'Converting an array of numeric strings is common, and passing function references directly to map can hide this extra-arguments problem.',
    followUp: 'Which other built-in functions also behave unexpectedly when passed directly to map or forEach?',
    hints: ['map passes the index as the second argument. What does parseInt do with its second argument?'],
  }),

  output({
    id: 'lg-out-object-reference',
    difficulty: 'easy',
    title: 'Objects are copied by reference',
    prompt: 'What is the output?\n\n```js\nconst a = { x: 1 };\nconst b = a;\nb.x = 2;\nconsole.log(a.x);\nconsole.log(a === { x: 2 });\nconst c = { ...a };\nc.x = 9;\nconsole.log(a.x);\n```',
    shortAnswer: '2, false, 2.',
    answer:
      'Output: 2, false, 2. Objects are stored by reference, so const b = a makes b point to the same object as a. Changing b.x also changes a.x, so the first log prints 2. The === on objects compares references, not contents. A new literal { x: 2 } is a different object, so the second log is false. The spread { ...a } makes a shallow copy, so c is a new object, and changing c.x does not affect a. The last log prints 2. Note that a shallow copy still shares nested objects.',
    example: 'const d = structuredClone({ p: { q: 1 } }); // deep copy',
    useCase: 'Mutating state objects directly is a common bug in React and Redux, because the reference does not change and updates are missed.',
    followUp: 'What is the difference between a shallow and a deep copy? How can you deep copy in modern JavaScript?',
    hints: ['Does const b = a copy the object or the reference to it?'],
  }),

  output({
    id: 'lg-out-typeof',
    difficulty: 'easy',
    title: 'typeof results',
    prompt: 'What does each line print?\n\n```js\nconsole.log(typeof null);\nconsole.log(typeof []);\nconsole.log(typeof NaN);\nconsole.log(typeof undefined);\nconsole.log(typeof function () {});\nconsole.log(typeof typeof 1);\n```',
    shortAnswer: 'object, object, number, undefined, function, string.',
    answer:
      'Output: object, object, number, undefined, function, string. typeof null is "object", which is an old bug in the language that was never fixed. Arrays are objects, so typeof [] is "object" (use Array.isArray to check for arrays). NaN means "not a number" but it is still a value of type number. A function has its own result, "function". typeof always returns a string, so typeof typeof 1 is typeof "number", which is "string".',
    example: 'Array.isArray([]); // true\nvalue === null;     // the right way to check for null',
    useCase: 'Input validation code often needs to separate null, arrays and plain objects, and typeof alone cannot do that.',
    followUp: 'How do you reliably detect an array, a plain object or a Date?',
    hints: ['typeof null is a famous special case.'],
  }),

  output({
    id: 'lg-out-nan',
    difficulty: 'medium',
    title: 'NaN behaviour',
    prompt: 'What is the output?\n\n```js\nconsole.log(NaN === NaN);\nconsole.log(isNaN("abc"));\nconsole.log(Number.isNaN("abc"));\nconsole.log([NaN].includes(NaN));\nconsole.log([NaN].indexOf(NaN));\nconsole.log(0.1 + 0.2 === 0.3);\n```',
    shortAnswer: 'false, true, false, true, -1, false.',
    answer:
      'Output: false, true, false, true, -1, false. NaN is the only value that is not equal to itself, so NaN === NaN is false. The global isNaN converts its argument to a number first: "abc" becomes NaN, so it returns true. Number.isNaN does no conversion and returns true only for the real NaN value, so "abc" gives false. includes uses the SameValueZero algorithm which treats NaN as equal to NaN (true), but indexOf uses strict equality and cannot find it (-1). 0.1 + 0.2 is 0.30000000000000004 because of binary floating point, so the comparison is false.',
    example: 'Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON // true',
    useCase: 'Checking results of parsing (like parseInt) for NaN, and comparing money or measurements safely with a small tolerance.',
    followUp: 'How would you check if a number is NaN without using a built-in function? Why should money be stored in integers?',
    hints: ['NaN is never equal to anything, including itself.'],
  }),

  output({
    id: 'lg-out-increment',
    difficulty: 'medium',
    title: 'Pre and post increment',
    prompt: 'What is the output?\n\n```js\nlet i = 5;\nconsole.log(i++ + ++i);\nconsole.log(i);\n\nlet j = 1;\nconsole.log(j++ * 2);\nconsole.log(j);\n```',
    shortAnswer: '12, 7, 2, 2.',
    answer:
      'Output: 12, 7, 2, 2. i++ (post-increment) returns the old value and then adds 1. ++i (pre-increment) adds 1 first and then returns the new value. In i++ + ++i with i = 5: i++ gives 5 and i becomes 6, then ++i makes i 7 and gives 7. The sum is 5 + 7 = 12 and i is 7. For j = 1: j++ gives 1 and j becomes 2, so 1 * 2 = 2, and then j prints 2. Expressions are evaluated left to right, so the order matters.',
    example: 'let k = 0;\nconst x = k++; // x = 0, k = 1\nconst y = ++k; // y = 2, k = 2',
    useCase: 'Reading loops such as while (i--) or arr[i++] needs a clear understanding of when the change happens.',
    followUp: 'Which is faster, i++ or ++i in JavaScript? When would you avoid using the value of an increment expression?',
    hints: ['Post-increment returns the value before the change. Pre-increment returns it after.'],
  }),

  output({
    id: 'lg-out-scope',
    difficulty: 'medium',
    title: 'Block scope and var leaking',
    prompt: 'What is the output?\n\n```js\nvar x = 1;\nfunction test() {\n  console.log(x);\n  if (true) {\n    var x = 2;\n    let y = 3;\n  }\n  console.log(x);\n  console.log(typeof y);\n}\ntest();\nconsole.log(x);\n```',
    shortAnswer: 'undefined, 2, undefined, 1.',
    answer:
      'Output: undefined, 2, undefined, 1. var is function scoped, so var x inside test is hoisted to the top of the function and shadows the outer x. The first log therefore prints undefined (the local x exists but has no value yet). The assignment x = 2 happens inside the if block but it changes the same function level variable, so the second log prints 2. let y is block scoped and does not exist outside the if block; typeof on an undeclared name safely returns "undefined". The outer x is untouched, so the last log prints 1.',
    example: 'if (true) { let a = 1; }\nconsole.log(typeof a); // "undefined"',
    useCase: 'Shadowing and leaking var variables cause confusing bugs in older code, which is why modern code prefers let and const.',
    followUp: 'What is the temporal dead zone? What would the first log print if x was declared with let inside the function?',
    hints: ['var is scoped to the function, not to the if block.'],
  }),

  // ---------------- dry run ----------------
  dry({
    id: 'lg-dry-sum-digits',
    difficulty: 'easy',
    title: 'Dry run: sum of digits',
    prompt: 'Dry run this code for n = 472 and show the value of each variable at every step. What is returned?\n\n```js\nfunction sumDigits(n) {\n  let sum = 0;\n  while (n > 0) {\n    sum += n % 10;\n    n = Math.floor(n / 10);\n  }\n  return sum;\n}\n```',
    shortAnswer: 'Returns 13 (2 + 7 + 4).',
    answer:
      'Trace (checked at the end of each iteration):\n\nstart: n = 472, sum = 0\n| iteration | n % 10 | sum | n after |\n| 1 | 2 | 2 | 47 |\n| 2 | 7 | 9 | 4 |\n| 3 | 4 | 13 | 0 |\n\nNow n = 0, so n > 0 is false and the loop stops. The function returns 13. The idea: n % 10 gives the last digit and Math.floor(n / 10) removes it.',
    example: 'sumDigits(472) -> 13\nsumDigits(0)   -> 0 (loop never runs)',
    useCase: 'Digit extraction with % 10 and / 10 is the base for palindrome numbers, Armstrong numbers and checksum problems.',
    followUp: 'How would you change it to count digits, or to handle negative numbers?',
    hints: ['Write one row per loop iteration with n, the digit and sum.'],
  }),

  dry({
    id: 'lg-dry-reverse-number',
    difficulty: 'easy',
    title: 'Dry run: reverse a number',
    prompt: 'Dry run this code for n = 1230 and give the value of rev after each iteration. What is the result?\n\n```js\nfunction reverse(n) {\n  let rev = 0;\n  while (n > 0) {\n    rev = rev * 10 + (n % 10);\n    n = Math.floor(n / 10);\n  }\n  return rev;\n}\n```',
    shortAnswer: 'Returns 321 (the trailing zero is lost).',
    answer:
      'Trace:\n\nstart: n = 1230, rev = 0\n| iteration | digit (n % 10) | rev | n after |\n| 1 | 0 | 0 * 10 + 0 = 0 | 123 |\n| 2 | 3 | 0 * 10 + 3 = 3 | 12 |\n| 3 | 2 | 3 * 10 + 2 = 32 | 1 |\n| 4 | 1 | 32 * 10 + 1 = 321 | 0 |\n\nThe loop stops when n is 0 and 321 is returned. The result is 321, not 0321, because numbers do not keep leading zeros.',
    example: 'reverse(123) -> 321\nreverse(1200) -> 21',
    useCase: 'Used in palindrome number checks: a number is a palindrome if reverse(n) === n.',
    followUp: 'How would you reverse the number without losing the zeros? (Hint: treat it as a string.)',
    hints: ['Each step shifts rev one place left (multiply by 10) and adds the new digit.'],
  }),

  dry({
    id: 'lg-dry-fibonacci',
    difficulty: 'easy',
    title: 'Dry run: Fibonacci series',
    prompt: 'Dry run this code for n = 6. What does it return and what are a, b at each step?\n\n```js\nfunction fib(n) {\n  let a = 0, b = 1;\n  const out = [];\n  for (let i = 0; i < n; i++) {\n    out.push(a);\n    const next = a + b;\n    a = b;\n    b = next;\n  }\n  return out;\n}\n```',
    shortAnswer: 'Returns [0, 1, 1, 2, 3, 5].',
    answer:
      'Trace (a and b shown at the start of each iteration):\n\n| i | a | b | pushed | next | a after | b after |\n| 0 | 0 | 1 | 0 | 1 | 1 | 1 |\n| 1 | 1 | 1 | 1 | 2 | 1 | 2 |\n| 2 | 1 | 2 | 1 | 3 | 2 | 3 |\n| 3 | 2 | 3 | 2 | 5 | 3 | 5 |\n| 4 | 3 | 5 | 3 | 8 | 5 | 8 |\n| 5 | 5 | 8 | 5 | 13 | 8 | 13 |\n\nThe loop ends when i reaches 6. The pushed values are [0, 1, 1, 2, 3, 5]. Each new number is the sum of the previous two, and only two variables are needed.',
    example: 'fib(1) -> [0]\nfib(6) -> [0, 1, 1, 2, 3, 5]',
    useCase: 'A simple example of iterative state updates and a way to avoid the exponential cost of naive recursion.',
    followUp: 'Why is the recursive version slow? How does memoization fix it?',
    hints: ['Track a, b and next in a table. Push a before updating.'],
  }),

  dry({
    id: 'lg-dry-gcd',
    difficulty: 'medium',
    title: 'Dry run: GCD with Euclid',
    prompt: 'Dry run this code for gcd(48, 18). What are a and b after each iteration, and what is returned?\n\n```js\nfunction gcd(a, b) {\n  while (b !== 0) {\n    const t = b;\n    b = a % b;\n    a = t;\n  }\n  return a;\n}\n```',
    shortAnswer: 'Returns 6.',
    answer:
      'Trace:\n\nstart: a = 48, b = 18\n| iteration | t | b = a % b | a = t |\n| 1 | 18 | 48 % 18 = 12 | 18 |\n| 2 | 12 | 18 % 12 = 6 | 12 |\n| 3 | 6 | 12 % 6 = 0 | 6 |\n\nNow b = 0, the loop stops and a = 6 is returned. The rule is gcd(a, b) = gcd(b, a % b), and when the remainder reaches 0 the other number is the answer. 6 is the largest number that divides both 48 and 18.',
    example: 'gcd(48, 18) -> 6\ngcd(7, 13)  -> 1',
    useCase: 'GCD is used to reduce fractions and to compute LCM as (a * b) / gcd(a, b).',
    followUp: 'What is the time complexity of Euclid algorithm? What happens if a < b at the start?',
    hints: ['Remember the right side of the assignments uses the old values.'],
  }),

  dry({
    id: 'lg-dry-bubble-sort',
    difficulty: 'medium',
    title: 'Dry run: one pass of bubble sort',
    prompt: 'Dry run the first pass of this bubble sort on [5, 1, 4, 2]. Show each comparison and the array after the pass.\n\n```js\nfunction bubblePass(arr) {\n  for (let j = 0; j < arr.length - 1; j++) {\n    if (arr[j] > arr[j + 1]) {\n      const t = arr[j];\n      arr[j] = arr[j + 1];\n      arr[j + 1] = t;\n    }\n  }\n  return arr;\n}\n```',
    shortAnswer: 'After one pass the array is [1, 4, 2, 5].',
    answer:
      'Trace:\n\nstart: [5, 1, 4, 2]\n| j | compare | swap? | array after |\n| 0 | 5 > 1 | yes | [1, 5, 4, 2] |\n| 1 | 5 > 4 | yes | [1, 4, 5, 2] |\n| 2 | 5 > 2 | yes | [1, 4, 2, 5] |\n\nThe result is [1, 4, 2, 5]. The largest value (5) "bubbles" to the end in one pass, so it is in its final place. A full bubble sort repeats the pass n - 1 times on a shorter range each time, which gives O(n^2) time.',
    example: 'Second pass on [1, 4, 2, 5] -> compare 1,4 no swap; 4,2 swap -> [1, 2, 4, 5]',
    useCase: 'Dry running a sorting pass is a common interview exercise to check that you understand swaps and loop bounds.',
    followUp: 'How can you stop early if no swap happened in a pass? What is the best-case complexity then?',
    hints: ['Compare neighbours only, and swap when the left one is bigger.'],
  }),

  dry({
    id: 'lg-dry-binary-search',
    difficulty: 'medium',
    title: 'Dry run: binary search',
    prompt: 'Dry run this code for arr = [2, 5, 8, 12, 16, 23] and target = 12. Show low, high, mid at each step.\n\n```js\nfunction search(arr, target) {\n  let low = 0, high = arr.length - 1;\n  while (low <= high) {\n    const mid = Math.floor((low + high) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}\n```',
    shortAnswer: 'Returns 3, found in three steps.',
    answer:
      'Trace:\n\n| step | low | high | mid | arr[mid] | decision |\n| 1 | 0 | 5 | 2 | 8 | 8 < 12, so low = 3 |\n| 2 | 3 | 5 | 4 | 16 | 16 > 12, so high = 3 |\n| 3 | 3 | 3 | 3 | 12 | equal, return 3 |\n\nThe function returns index 3. Each step throws away half of the remaining range, so the time is O(log n). The array must be sorted for this to work. If the target was missing, low would pass high and the loop would end with -1.',
    example: 'search([2, 5, 8, 12, 16, 23], 7) -> -1',
    useCase: 'Searching sorted data such as ids, dates and database index lookups.',
    followUp: 'Why is mid calculated as low + Math.floor((high - low) / 2) in some languages? What if the array has duplicates?',
    hints: ['Compute mid as the floor of (low + high) / 2 on each step and move low or high.'],
  }),

  dry({
    id: 'lg-dry-prime-check',
    difficulty: 'easy',
    title: 'Dry run: prime number check',
    prompt: 'Dry run this code for n = 29 and then for n = 21. What does it return each time?\n\n```js\nfunction isPrime(n) {\n  if (n < 2) return false;\n  for (let i = 2; i * i <= n; i++) {\n    if (n % i === 0) return false;\n  }\n  return true;\n}\n```',
    shortAnswer: '29 returns true (prime). 21 returns false (3 divides it).',
    answer:
      'For n = 29, the loop runs while i * i <= 29:\n| i | i * i | 29 % i | action |\n| 2 | 4 | 1 | continue |\n| 3 | 9 | 2 | continue |\n| 4 | 16 | 1 | continue |\n| 5 | 25 | 4 | continue |\n| 6 | 36 | - | 36 > 29, loop ends |\nNo divisor was found, so it returns true.\n\nFor n = 21:\n| i | i * i | 21 % i | action |\n| 2 | 4 | 1 | continue |\n| 3 | 9 | 0 | return false |\n\nIt stops early with false. We only need to check up to the square root, because if n has a divisor larger than its root, it also has a smaller one.',
    example: 'isPrime(1) -> false\nisPrime(2) -> true (loop does not run)',
    useCase: 'Prime checks are used in hashing, cryptography basics and many number puzzle problems.',
    followUp: 'How does the Sieve of Eratosthenes find all primes up to n faster?',
    hints: ['Stop when i * i is bigger than n.'],
  }),

  dry({
    id: 'lg-dry-factorial',
    difficulty: 'medium',
    title: 'Dry run: recursive factorial',
    prompt: 'Dry run this recursive code for factorial(4). Show the calls going down and the values coming back up.\n\n```js\nfunction factorial(n) {\n  if (n <= 1) return 1;\n  return n * factorial(n - 1);\n}\n```',
    shortAnswer: 'Returns 24 (4 * 3 * 2 * 1).',
    answer:
      'Calls going down (the call stack grows):\nfactorial(4) -> needs 4 * factorial(3)\nfactorial(3) -> needs 3 * factorial(2)\nfactorial(2) -> needs 2 * factorial(1)\nfactorial(1) -> base case, returns 1\n\nValues coming back up:\n| call | returns |\n| factorial(1) | 1 |\n| factorial(2) | 2 * 1 = 2 |\n| factorial(3) | 3 * 2 = 6 |\n| factorial(4) | 4 * 6 = 24 |\n\nThe result is 24. Without the base case the function would call itself forever and throw a stack overflow error. The time is O(n) and the stack depth is also O(n).',
    example: 'factorial(0) -> 1\nfactorial(5) -> 120',
    useCase: 'Understanding the call stack for recursion is needed for tree traversal, backtracking and divide and conquer problems.',
    followUp: 'How would you write it with a loop to use O(1) space? What happens for very large n?',
    hints: ['Write the calls until the base case, then multiply while returning.'],
  }),
];

module.exports = { questions };
