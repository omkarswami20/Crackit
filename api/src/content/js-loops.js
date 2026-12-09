const { code, test, coding } = require('./helpers');

const TOPIC = 'javascript/loops-and-logic';
const table = (n) => Array.from({ length: 10 }, (_, i) => n * (i + 1));

const questions = [
  coding({
    id: 'js-sum-to-n',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Sum of 1 to N',
    statement: 'Write a function `sumToN(n)` that returns the sum of all whole numbers from 1 to n. Use a loop (not the formula).',
    input: 'n, a whole number',
    output: 'a number: 1 + 2 + ... + n',
    examples: [
      { input: 'sumToN(5)', output: '15', note: '1 + 2 + 3 + 4 + 5 = 15' },
      { input: 'sumToN(0)', output: '0', note: 'there is nothing to add' },
    ],
    constraints: ['0 <= n <= 100000', 'n is a whole number'],
    functionName: 'sumToN',
    starterCode: code`
function sumToN(n) {
  // your code here
}
`,
    hints: [
      'You need a variable that keeps the running total. What should it start at?',
      'Use a for loop that visits every number from 1 up to n.',
      'Inside the loop, add the current number to the total. Return the total after the loop.',
    ],
    approach: 'Keep a running total and add each number from 1 to n in a loop.',
    solutionCode: code`
function sumToN(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total += i;
  }
  return total;
}
`,
    explanation: 'total starts at 0. The loop runs for i = 1, 2, ..., n and adds each i. When n is 0 the loop body never runs, so 0 is returned.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([5], 15),
      test([1], 1),
      test([100], 5050),
      test([0], 0, { hidden: true }),
      test([10], 55, { hidden: true }),
    ],
    tags: ['loops', 'basics'],
  }),

  coding({
    id: 'js-even-numbers',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Even numbers up to N',
    statement: 'Write a function `evenNumbers(n)` that returns an array of all even numbers from 1 to n, in increasing order.',
    input: 'n, a whole number',
    output: 'an array of numbers',
    examples: [
      { input: 'evenNumbers(10)', output: '[2, 4, 6, 8, 10]' },
      { input: 'evenNumbers(1)', output: '[]', note: '1 is odd and there are no other numbers' },
    ],
    constraints: ['0 <= n <= 10000'],
    functionName: 'evenNumbers',
    starterCode: code`
function evenNumbers(n) {
  // your code here
}
`,
    hints: [
      'Create an empty array first. You will fill it as you go.',
      'Loop from 1 to n. How can you tell if a number is even? Think about the remainder operator %.',
      'If i % 2 is 0, push i into the array. Return the array at the end.',
    ],
    approach: 'Loop through 1..n and push the numbers whose remainder after dividing by 2 is 0.',
    solutionCode: code`
function evenNumbers(n) {
  const result = [];
  for (let i = 1; i <= n; i++) {
    if (i % 2 === 0) {
      result.push(i);
    }
  }
  return result;
}
`,
    explanation: 'A number is even when i % 2 === 0. We collect those numbers in an array. For n = 0 or 1 nothing matches, so the array stays empty.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n) for the result',
    tests: [
      test([10], [2, 4, 6, 8, 10]),
      test([7], [2, 4, 6]),
      test([1], []),
      test([0], [], { hidden: true }),
      test([2], [2], { hidden: true }),
    ],
    tags: ['loops', 'arrays', 'modulo'],
  }),

  coding({
    id: 'js-fizzbuzz',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'FizzBuzz',
    statement:
      'Write a function `fizzBuzz(n)` that returns an array of strings for the numbers 1 to n. For multiples of 3 use "Fizz", for multiples of 5 use "Buzz", for multiples of both use "FizzBuzz". Otherwise use the number as a string.',
    input: 'n, a whole number',
    output: 'an array of n strings',
    examples: [
      { input: 'fizzBuzz(5)', output: '["1", "2", "Fizz", "4", "Buzz"]' },
      { input: 'fizzBuzz(0)', output: '[]' },
    ],
    constraints: ['0 <= n <= 10000'],
    functionName: 'fizzBuzz',
    starterCode: code`
function fizzBuzz(n) {
  // your code here
}
`,
    hints: [
      'Loop from 1 to n and build an array of results.',
      'The order of your checks matters. Which case must you check first so that 15 does not become just "Fizz"?',
      'Check "divisible by both 3 and 5" first, then 3, then 5, then the plain number. Remember the number must become a string.',
    ],
    approach: 'Check the most specific case (multiple of 15) first, then the others.',
    solutionCode: code`
function fizzBuzz(n) {
  const result = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) {
      result.push('FizzBuzz');
    } else if (i % 3 === 0) {
      result.push('Fizz');
    } else if (i % 5 === 0) {
      result.push('Buzz');
    } else {
      result.push(String(i));
    }
  }
  return result;
}
`,
    explanation: 'A multiple of both 3 and 5 is a multiple of 15, so that check goes first. If we checked 3 first, 15 would wrongly become "Fizz". Numbers that match nothing are converted with String(i).',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    tests: [
      test([5], ['1', '2', 'Fizz', '4', 'Buzz']),
      test([15], ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz']),
      test([1], ['1']),
      test([0], [], { hidden: true }),
      test([3], ['1', '2', 'Fizz'], { hidden: true }),
    ],
    tags: ['loops', 'conditions', 'classic'],
  }),

  coding({
    id: 'js-factorial',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Factorial with a loop',
    statement: 'Write a function `factorial(n)` that returns n! (n factorial) using a loop. n! is 1 x 2 x 3 x ... x n, and 0! is 1.',
    input: 'n, a whole number',
    output: 'a number',
    examples: [
      { input: 'factorial(5)', output: '120', note: '1 x 2 x 3 x 4 x 5' },
      { input: 'factorial(0)', output: '1' },
    ],
    constraints: ['0 <= n <= 12'],
    functionName: 'factorial',
    starterCode: code`
function factorial(n) {
  // your code here
}
`,
    hints: [
      'This time you multiply instead of add. What should the starting value be so that it does not ruin the multiplication?',
      'Loop from 2 up to n (or 1 up to n) and multiply the result by each number.',
      'If n is 0 or 1 the loop does nothing and the starting value of 1 is the answer.',
    ],
    approach: 'Start the product at 1 and multiply it by every number from 2 to n.',
    solutionCode: code`
function factorial(n) {
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}
`,
    explanation: 'Starting at 1 means 0! and 1! need no special case. For n = 5 the loop multiplies 1 x 2 x 3 x 4 x 5 = 120.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([0], 1),
      test([1], 1),
      test([5], 120),
      test([10], 3628800, { hidden: true }),
      test([12], 479001600, { hidden: true }),
    ],
    tags: ['loops', 'math'],
  }),

  coding({
    id: 'js-count-digits',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Count the digits of a number',
    statement: 'Write a function `countDigits(n)` that returns how many digits a non-negative whole number has. Do not convert it to a string.',
    input: 'n, a non-negative whole number',
    output: 'a number',
    examples: [
      { input: 'countDigits(12345)', output: '5' },
      { input: 'countDigits(0)', output: '1', note: 'zero is written with one digit' },
    ],
    constraints: ['0 <= n <= 1000000000'],
    functionName: 'countDigits',
    starterCode: code`
function countDigits(n) {
  // your code here
}
`,
    hints: [
      'Dividing a number by 10 and dropping the decimal part removes its last digit. Math.floor(n / 10) does that.',
      'Repeat that in a loop and count how many times you could do it before the number became 0.',
      'Careful with 0: the loop would never run, but the answer should be 1.',
    ],
    approach: 'Remove the last digit again and again with integer division by 10 and count the rounds.',
    solutionCode: code`
function countDigits(n) {
  if (n === 0) return 1;
  let count = 0;
  while (n > 0) {
    n = Math.floor(n / 10);
    count++;
  }
  return count;
}
`,
    explanation: 'Each round removes one digit, so the number of rounds is the digit count. 0 is handled separately because the while loop would not run at all.',
    timeComplexity: 'O(d) where d is the number of digits',
    spaceComplexity: 'O(1)',
    tests: [
      test([12345], 5),
      test([0], 1),
      test([7], 1),
      test([1000], 4, { hidden: true }),
      test([99999999], 8, { hidden: true }),
    ],
    tags: ['loops', 'math', 'while'],
  }),

  coding({
    id: 'js-sum-of-digits',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Sum of digits',
    statement: 'Write a function `sumOfDigits(n)` that returns the sum of the digits of a non-negative whole number.',
    input: 'n, a non-negative whole number',
    output: 'a number',
    examples: [
      { input: 'sumOfDigits(123)', output: '6', note: '1 + 2 + 3' },
      { input: 'sumOfDigits(0)', output: '0' },
    ],
    constraints: ['0 <= n <= 1000000000'],
    functionName: 'sumOfDigits',
    starterCode: code`
function sumOfDigits(n) {
  // your code here
}
`,
    hints: [
      'The remainder n % 10 gives you the last digit.',
      'Add the last digit to a total, then remove it with Math.floor(n / 10).',
      'Keep going while n is greater than 0.',
    ],
    approach: 'Take the last digit with % 10, add it, remove it with integer division, repeat.',
    solutionCode: code`
function sumOfDigits(n) {
  let total = 0;
  while (n > 0) {
    total += n % 10;
    n = Math.floor(n / 10);
  }
  return total;
}
`,
    explanation: 'For 123: last digit 3, then 12; last digit 2, then 1; last digit 1, then 0. Total is 6. For 0 the loop never runs and the total stays 0.',
    timeComplexity: 'O(d) where d is the number of digits',
    spaceComplexity: 'O(1)',
    tests: [
      test([123], 6),
      test([0], 0),
      test([9999], 36),
      test([1000], 1, { hidden: true }),
      test([505], 10, { hidden: true }),
    ],
    tags: ['loops', 'math', 'while'],
  }),

  coding({
    id: 'js-reverse-number',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Reverse a number',
    statement: 'Write a function `reverseNumber(n)` that returns the digits of a non-negative whole number in reverse order, as a number. Do not convert it to a string.',
    input: 'n, a non-negative whole number',
    output: 'a number',
    examples: [
      { input: 'reverseNumber(123)', output: '321' },
      { input: 'reverseNumber(1200)', output: '21', note: 'leading zeros disappear in a number' },
    ],
    constraints: ['0 <= n <= 1000000000'],
    functionName: 'reverseNumber',
    starterCode: code`
function reverseNumber(n) {
  // your code here
}
`,
    hints: [
      'Build the answer one digit at a time. Start with reversed = 0.',
      'Each round: shift reversed one place left (reversed * 10) and add the last digit of n (n % 10).',
      'Then remove the last digit from n with Math.floor(n / 10). Stop when n reaches 0.',
    ],
    approach: 'Pop the last digit of n and push it onto the end of the reversed number.',
    solutionCode: code`
function reverseNumber(n) {
  let reversed = 0;
  while (n > 0) {
    reversed = reversed * 10 + (n % 10);
    n = Math.floor(n / 10);
  }
  return reversed;
}
`,
    explanation: 'For 123: reversed goes 0, then 3, then 32, then 321. Trailing zeros of the input become leading zeros of the result, which a number cannot keep, so 1200 gives 21.',
    timeComplexity: 'O(d)',
    spaceComplexity: 'O(1)',
    tests: [
      test([123], 321),
      test([1200], 21),
      test([5], 5),
      test([0], 0, { hidden: true }),
      test([9876], 6789, { hidden: true }),
    ],
    tags: ['loops', 'math', 'while'],
  }),

  coding({
    id: 'js-is-prime',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Prime number check',
    statement: 'Write a function `isPrime(n)` that returns true if n is a prime number and false otherwise. A prime is greater than 1 and divisible only by 1 and itself.',
    input: 'n, a whole number',
    output: 'true or false',
    examples: [
      { input: 'isPrime(17)', output: 'true' },
      { input: 'isPrime(1)', output: 'false', note: '1 is not prime' },
    ],
    constraints: ['0 <= n <= 1000000'],
    functionName: 'isPrime',
    starterCode: code`
function isPrime(n) {
  // your code here
}
`,
    hints: [
      'Numbers below 2 are never prime. Return false for them first.',
      'Try dividing n by 2, 3, 4, ... If any of them divides it exactly (remainder 0), it is not prime.',
      'You do not need to check all the way to n. If n has a factor, it has one that is at most its square root, so stop when i * i > n.',
    ],
    approach: 'Reject numbers below 2, then test divisors from 2 up to the square root of n.',
    solutionCode: code`
function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}
`,
    explanation: 'If n = a x b, one of a or b is at most sqrt(n), so checking divisors up to sqrt(n) is enough. Returning false as soon as a divisor is found avoids useless work. Going to n instead would still be correct but much slower.',
    timeComplexity: 'O(sqrt(n))',
    spaceComplexity: 'O(1)',
    tests: [
      test([2], true),
      test([17], true),
      test([18], false),
      test([1], false),
      test([0], false, { hidden: true }),
      test([97], true, { hidden: true }),
      test([100], false, { hidden: true }),
    ],
    tags: ['loops', 'math', 'optimization'],
  }),

  coding({
    id: 'js-fibonacci-n',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Nth Fibonacci number',
    statement: 'Write a function `fibonacciN(n)` that returns the nth Fibonacci number using a loop. The sequence starts 0, 1, 1, 2, 3, 5, 8, ... and counting starts at 0, so fibonacciN(0) is 0 and fibonacciN(1) is 1.',
    input: 'n, a whole number',
    output: 'a number',
    examples: [
      { input: 'fibonacciN(10)', output: '55' },
      { input: 'fibonacciN(1)', output: '1' },
    ],
    constraints: ['0 <= n <= 50'],
    functionName: 'fibonacciN',
    starterCode: code`
function fibonacciN(n) {
  // your code here
}
`,
    hints: [
      'Each number is the sum of the two before it. You only need to remember the last two.',
      'Keep two variables, for example prev = 0 and curr = 1.',
      'In each round compute next = prev + curr, then move forward: prev takes curr, curr takes next. Repeat n times and return prev.',
    ],
    approach: 'Walk forward n steps keeping only the last two values.',
    solutionCode: code`
function fibonacciN(n) {
  let prev = 0;
  let curr = 1;
  for (let i = 0; i < n; i++) {
    const next = prev + curr;
    prev = curr;
    curr = next;
  }
  return prev;
}
`,
    explanation: 'After 0 steps prev is F(0) = 0. Each step moves the pair (F(k), F(k+1)) to (F(k+1), F(k+2)), so after n steps prev is F(n). Memory stays constant, unlike storing the whole sequence.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([0], 0),
      test([1], 1),
      test([10], 55),
      test([20], 6765, { hidden: true }),
      test([2], 1, { hidden: true }),
    ],
    tags: ['loops', 'math', 'fibonacci'],
  }),

  coding({
    id: 'js-gcd',
    topic: TOPIC,
    difficulty: 'medium',
    title: 'Greatest common divisor',
    statement: 'Write a function `gcd(a, b)` that returns the greatest common divisor of two non-negative whole numbers: the largest number that divides both exactly.',
    input: 'a and b, non-negative whole numbers (not both 0)',
    output: 'a number',
    examples: [
      { input: 'gcd(12, 18)', output: '6' },
      { input: 'gcd(7, 13)', output: '1', note: 'they share no factor except 1' },
    ],
    constraints: ['0 <= a, b <= 1000000000', 'a and b are not both 0'],
    functionName: 'gcd',
    starterCode: code`
function gcd(a, b) {
  // your code here
}
`,
    hints: [
      'A simple way: try every number from the smaller value downwards until one divides both. It works but is slow for big inputs.',
      'A faster idea (Euclid): gcd(a, b) is the same as gcd(b, a % b).',
      'Repeat that replacement in a while loop until b becomes 0. The answer is then a.',
    ],
    approach: "Euclid's algorithm: replace (a, b) with (b, a % b) until b is 0.",
    solutionCode: code`
function gcd(a, b) {
  while (b !== 0) {
    const remainder = a % b;
    a = b;
    b = remainder;
  }
  return a;
}
`,
    explanation: 'Any number that divides both a and b also divides a % b, so the pair can be shrunk without changing the answer. When b reaches 0, a holds the gcd. gcd(0, 5) works too: the first round turns (0, 5) into (5, 0).',
    timeComplexity: 'O(log(min(a, b)))',
    spaceComplexity: 'O(1)',
    tests: [
      test([12, 18], 6),
      test([7, 13], 1),
      test([100, 10], 10),
      test([0, 5], 5, { hidden: true }),
      test([48, 18], 6, { hidden: true }),
      test([17, 17], 17, { hidden: true }),
    ],
    tags: ['loops', 'math', 'euclid'],
  }),

  coding({
    id: 'js-is-leap-year',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Leap year check',
    statement: 'Write a function `isLeapYear(year)` that returns true if the year is a leap year. A year is a leap year if it is divisible by 4, except years divisible by 100 are not, unless they are also divisible by 400.',
    input: 'year, a positive whole number',
    output: 'true or false',
    examples: [
      { input: 'isLeapYear(2024)', output: 'true' },
      { input: 'isLeapYear(1900)', output: 'false', note: 'divisible by 100 but not by 400' },
    ],
    constraints: ['1 <= year <= 9999'],
    functionName: 'isLeapYear',
    starterCode: code`
function isLeapYear(year) {
  // your code here
}
`,
    hints: [
      'Write the rule as conditions with the % operator.',
      'Divisible by 400 means leap. Otherwise divisible by 100 means not leap.',
      'Otherwise divisible by 4 means leap. Everything else is not leap.',
    ],
    approach: 'Combine the three divisibility rules in the right order.',
    solutionCode: code`
function isLeapYear(year) {
  if (year % 400 === 0) return true;
  if (year % 100 === 0) return false;
  return year % 4 === 0;
}
`,
    explanation: 'The exceptions must be checked before the general rule. 2000 is divisible by 400, so it is a leap year. 1900 is divisible by 100 but not by 400, so it is not. 2024 is divisible by 4 only, so it is.',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
    tests: [
      test([2000], true),
      test([1900], false),
      test([2024], true),
      test([2023], false, { hidden: true }),
      test([2100], false, { hidden: true }),
      test([1600], true, { hidden: true }),
    ],
    tags: ['conditions', 'basics'],
  }),

  coding({
    id: 'js-largest-in-array',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Largest number in an array',
    statement: 'Write a function `largestInArray(arr)` that returns the largest number in an array. Do not use Math.max or sort.',
    input: 'arr, an array of at least one number',
    output: 'the largest number',
    examples: [
      { input: 'largestInArray([3, 9, 2])', output: '9' },
      { input: 'largestInArray([-5, -2, -9])', output: '-2', note: 'works with negative numbers' },
    ],
    constraints: ['1 <= arr.length <= 100000', 'numbers can be negative'],
    functionName: 'largestInArray',
    starterCode: code`
function largestInArray(arr) {
  // your code here
}
`,
    hints: [
      'Keep a variable for the biggest value seen so far.',
      'Do not start it at 0. That breaks when all numbers are negative. Start it at the first element instead.',
      'Loop through the rest. Whenever an element is bigger than your variable, replace it.',
    ],
    approach: 'One pass keeping the best value seen so far, starting from the first element.',
    solutionCode: code`
function largestInArray(arr) {
  let largest = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > largest) {
      largest = arr[i];
    }
  }
  return largest;
}
`,
    explanation: 'Starting from arr[0] instead of 0 keeps it correct for all-negative arrays. We look at every element exactly once, so one pass is enough. No sorting is needed, which would be slower.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[3, 9, 2]], 9),
      test([[-5, -2, -9]], -2),
      test([[7]], 7),
      test([[1, 1, 1]], 1, { hidden: true }),
      test([[0, -1, 5, 5, 4]], 5, { hidden: true }),
    ],
    tags: ['loops', 'arrays'],
  }),

  coding({
    id: 'js-multiplication-table',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Multiplication table',
    statement: 'Write a function `multiplicationTable(n)` that returns an array with the first 10 multiples of n: n x 1, n x 2, ..., n x 10.',
    input: 'n, a whole number',
    output: 'an array of 10 numbers',
    examples: [
      { input: 'multiplicationTable(3)', output: '[3, 6, 9, 12, 15, 18, 21, 24, 27, 30]' },
      { input: 'multiplicationTable(0)', output: '[0, 0, 0, 0, 0, 0, 0, 0, 0, 0]' },
    ],
    constraints: ['-1000 <= n <= 1000'],
    functionName: 'multiplicationTable',
    starterCode: code`
function multiplicationTable(n) {
  // your code here
}
`,
    hints: [
      'You always need exactly 10 results, so the loop runs 10 times.',
      'In round i (from 1 to 10) the value is n * i.',
      'Push each value into an array and return the array.',
    ],
    approach: 'Loop i from 1 to 10 and collect n * i.',
    solutionCode: code`
function multiplicationTable(n) {
  const result = [];
  for (let i = 1; i <= 10; i++) {
    result.push(n * i);
  }
  return result;
}
`,
    explanation: 'The loop count is fixed at 10 and does not depend on n. Each round multiplies n by the round number.',
    timeComplexity: 'O(1) (always 10 steps)',
    spaceComplexity: 'O(1) (always 10 values)',
    tests: [
      test([3], table(3)),
      test([1], table(1)),
      test([0], table(0)),
      test([12], table(12), { hidden: true }),
      test([-2], table(-2), { hidden: true }),
    ],
    tags: ['loops', 'arrays'],
  }),
];

module.exports = { questions };
