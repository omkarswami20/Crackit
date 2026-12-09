// Concept (theory) questions for the JavaScript > Basics topic.
// Every question has: short answer, deeper answer, example, real use case and a follow-up.

const concept = (q) => ({ type: 'concept', topic: 'javascript/basics', tags: ['javascript', 'basics'], ...q });

const questions = [
  concept({
    id: 'js-var-let-const',
    difficulty: 'easy',
    title: 'var vs let vs const',
    prompt: 'What is the difference between var, let and const in JavaScript?',
    shortAnswer: 'var is function-scoped and can be redeclared. let and const are block-scoped. const cannot be reassigned.',
    answer:
      'var belongs to the whole function (or the global scope) and is hoisted with the value undefined, so you can use it before the line where it is declared. let and const belong only to the nearest { } block and cannot be used before their declaration (they sit in the temporal dead zone). let can be reassigned. const cannot be reassigned, but if it holds an object or array you can still change what is inside it. In modern code, use const by default and let only when the value must change. Avoid var.',
    example:
      'if (true) { var a = 1; let b = 2; }\nconsole.log(a); // 1\nconsole.log(b); // ReferenceError: b is not defined\n\nconst list = [1];\nlist.push(2);   // allowed, the array is changed, not reassigned\nlist = [];      // TypeError: Assignment to constant variable',
    useCase:
      'In a for loop, "for (let i = 0; ...)" gives every iteration its own i, so callbacks created inside the loop see the right value. With var they all see the final value.',
    followUp: 'What is the temporal dead zone? Why does a setTimeout inside a var loop print the same number every time?',
    hints: ['Think about scope: where can each one be seen?', 'Think about what you are allowed to do to the variable after creating it.'],
  }),

  concept({
    id: 'js-equality',
    difficulty: 'easy',
    title: '== vs ===',
    prompt: 'What is the difference between == and === in JavaScript?',
    shortAnswer: '=== compares value and type. == converts the types first and then compares.',
    answer:
      '=== is strict equality: if the types differ, the result is false straight away. == is loose equality: JavaScript tries to convert both sides to a common type first, which gives surprising results. Because of those surprises, most teams use === everywhere. The one common exception is "x == null", which is true for both null and undefined.',
    example: "0 == '0'       // true  (string is converted to number)\n0 === '0'      // false (different types)\nnull == undefined   // true\nnull === undefined  // false\nNaN === NaN    // false (use Number.isNaN)",
    useCase: 'Comparing a value from an input box (always a string) with a number. Use === and convert the string yourself, so the code says exactly what it means.',
    followUp: 'Why is NaN !== NaN? How do you correctly check for NaN? What does Object.is do?',
    hints: ['One of them changes the types before comparing.'],
  }),

  concept({
    id: 'js-null-undefined',
    difficulty: 'easy',
    title: 'null vs undefined',
    prompt: 'What is the difference between null and undefined?',
    shortAnswer: 'undefined means "no value has been assigned". null means "intentionally empty".',
    answer:
      'JavaScript gives undefined to a variable that was declared but not assigned, to a missing object property, to a function that returns nothing, and to a missing argument. null is something you assign yourself to say "there is deliberately no value here". typeof undefined is "undefined" but typeof null is "object", which is a famous old bug in the language. Both are falsy.',
    example: "let a;\nconsole.log(a);            // undefined\nconst user = { name: 'Om' };\nconsole.log(user.age);       // undefined\nlet selected = null;         // nothing selected yet, on purpose\nconsole.log(typeof null);    // 'object'",
    useCase: 'An API field that has no value yet is returned as null. A React state that starts as null means "not loaded yet".',
    followUp: 'How do ?? and ?. help with null and undefined? How is null different from 0 and an empty string?',
    hints: ['Who sets the value: JavaScript or you?'],
  }),

  concept({
    id: 'js-truthy-falsy',
    difficulty: 'easy',
    title: 'Truthy and falsy values',
    prompt: 'What are truthy and falsy values? List the falsy ones.',
    shortAnswer: 'A falsy value acts like false in a condition. There are only eight: false, 0, -0, 0n, "", null, undefined and NaN.',
    answer:
      'When JavaScript needs a boolean (in if, while, &&, ||, !), it converts the value. Exactly eight values become false: false, 0, -0, 0n (BigInt zero), "" (empty string), null, undefined and NaN. Everything else is truthy, including "0", "false", [] and {}. This is why "if (count)" is a bug when 0 is a valid count.',
    example: "if ([]) console.log('empty array is truthy');\nif ('0') console.log('the string zero is truthy');\nconst count = 0;\nconsole.log(count || 10);  // 10 (wrong if 0 is valid)\nconsole.log(count ?? 10);  // 0  (correct)",
    useCase: 'Showing a default value: use ?? so a real 0 or empty string is not replaced by the default.',
    followUp: 'What is the difference between || and ?? ? What does !!value do?',
    hints: ['There are eight, and an empty array is not one of them.'],
  }),

  concept({
    id: 'js-loops-types',
    difficulty: 'easy',
    title: 'for, for...of, for...in and forEach',
    prompt: 'What are the different ways to loop in JavaScript, and when do you use each?',
    shortAnswer: 'for for counting, for...of for values of arrays and strings, for...in for object keys, forEach for a simple callback per item.',
    answer:
      'A classic for loop gives you full control of the index, and you can use break and continue. for...of walks the values of anything iterable (arrays, strings, Maps, Sets) and also supports break and continue. for...in walks the enumerable keys of an object, so use it for objects and not for arrays. forEach calls a function for each array item, but you cannot break out of it and it does not wait for async callbacks. while and do...while repeat until a condition is false; do...while always runs at least once.',
    example: "const nums = [10, 20, 30];\nfor (let i = 0; i < nums.length; i++) console.log(nums[i]);\nfor (const n of nums) console.log(n);\nconst user = { name: 'Om', age: 25 };\nfor (const key in user) console.log(key, user[key]);\nnums.forEach((n) => console.log(n));",
    useCase: 'Use for...of with await when you need to process items one after another. forEach will not wait for each await.',
    followUp: 'What happens if you use for...in on an array? How do break and continue differ? Why does forEach ignore await?',
    hints: ['Think about what each loop gives you: an index, a value, or a key.'],
  }),

  concept({
    id: 'js-break-continue',
    difficulty: 'easy',
    title: 'break vs continue',
    prompt: 'What is the difference between break and continue in a loop?',
    shortAnswer: 'break stops the whole loop. continue skips the rest of this round and goes to the next one.',
    answer:
      'break leaves the loop completely and the code after the loop runs. continue ends only the current iteration and jumps to the next one (in a for loop it still runs the update step, like i++). Both only affect the innermost loop unless you use a label. They work in for, while, do...while, for...of and for...in, but not inside forEach.',
    example: 'for (let i = 1; i <= 5; i++) {\n  if (i === 2) continue; // skip 2\n  if (i === 4) break;    // stop at 4\n  console.log(i);        // 1, 3\n}',
    useCase: 'Searching for the first match in a list: break as soon as you find it so you do not check the rest.',
    followUp: 'How would you break out of two nested loops? Can you use break inside forEach?',
    hints: ['One of them ends the loop, the other only ends one round.'],
  }),

  concept({
    id: 'js-string-immutable',
    difficulty: 'easy',
    title: 'Strings are immutable',
    prompt: 'What does it mean that strings are immutable in JavaScript?',
    shortAnswer: 'You cannot change a string in place. String methods return a new string and leave the original unchanged.',
    answer:
      'Once a string is created, its characters cannot be modified. Assigning to a character like s[0] = "H" does nothing (and throws in strict mode). Methods such as toUpperCase, replace, slice and trim do not change the original; they return a new string, so you must use the result. Building a long string in a loop with + creates many temporary strings. For heavy work, collect the pieces in an array and call join once.',
    example: "let s = 'hello';\ns[0] = 'H';\nconsole.log(s);              // 'hello' (unchanged)\ns.toUpperCase();\nconsole.log(s);              // 'hello' (result was thrown away)\ns = s.toUpperCase();\nconsole.log(s);              // 'HELLO'",
    useCase: 'Reversing a string by hand: convert it to an array of characters (or loop from the end), build a new string, and return that.',
    followUp: 'How do you reverse a string without using reverse()? Why is join faster than += in a big loop?',
    hints: ['Think about what toUpperCase() returns and what happens if you ignore it.'],
  }),

  concept({
    id: 'js-primitives-vs-reference',
    difficulty: 'medium',
    title: 'Primitive vs reference types',
    prompt: 'What is the difference between primitive and reference types in JavaScript?',
    shortAnswer: 'Primitives are copied by value. Objects, arrays and functions are copied by reference, so two variables can point to the same thing.',
    answer:
      'Primitives (string, number, boolean, null, undefined, symbol, bigint) are stored and copied by value, so changing a copy never affects the original. Objects, arrays and functions are reference types: the variable holds a reference to the data, so assigning it to another variable copies the reference and both see the same data. That is why mutating an array inside a function changes the caller\'s array too, and why === on two separate but identical objects is false.',
    example: "let a = 1; let b = a; b = 2;\nconsole.log(a); // 1\n\nconst x = { n: 1 }; const y = x; y.n = 2;\nconsole.log(x.n); // 2 (same object)\nconsole.log({} === {}); // false",
    useCase: 'In React state, mutating an object or array directly means React sees the same reference and may not re-render. Create a new copy instead: setItems([...items, newItem]).',
    followUp: 'What is the difference between a shallow copy and a deep copy? How would you deep copy an object?',
    hints: ['What exactly does the variable hold: the data or a pointer to it?'],
  }),
];

module.exports = { questions };
