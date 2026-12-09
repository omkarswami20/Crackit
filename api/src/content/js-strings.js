const { code, test, coding } = require('./helpers');

const TOPIC = 'javascript/strings';

const questions = [
  coding({
    id: 'js-reverse-string',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Reverse a string',
    statement: 'Write a function `reverseString(s)` that returns the string written backwards. Do not use the built-in reverse() method.',
    input: 's, a string',
    output: 'a string',
    examples: [
      { input: 'reverseString("hello")', output: '"olleh"' },
      { input: 'reverseString("")', output: '""' },
    ],
    constraints: ['0 <= s.length <= 100000'],
    functionName: 'reverseString',
    starterCode: code`
function reverseString(s) {
  // your code here
}
`,
    hints: [
      'Strings cannot be changed in place, so you must build a new string.',
      'Loop through the original from the last character to the first. s[s.length - 1] is the last one.',
      'Add each character to the end of a result string.',
    ],
    approach: 'Walk the string from the end to the start and append each character to a new string.',
    solutionCode: code`
function reverseString(s) {
  let result = '';
  for (let i = s.length - 1; i >= 0; i--) {
    result += s[i];
  }
  return result;
}
`,
    explanation: 'The loop starts at the last index and counts down to 0, so characters are added in reverse order. An empty string never enters the loop and returns the empty result.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    tests: [
      test(['hello'], 'olleh'),
      test([''], ''),
      test(['a'], 'a'),
      test(['ab cd'], 'dc ba', { hidden: true }),
      test(['racecar'], 'racecar', { hidden: true }),
    ],
    tags: ['strings', 'loops'],
  }),

  coding({
    id: 'js-valid-palindrome',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Valid palindrome',
    statement:
      'Write a function `isPalindrome(s)` that returns true if the string reads the same forwards and backwards, after ignoring case and ignoring every character that is not a letter or a digit.',
    input: 's, a string',
    output: 'true or false',
    examples: [
      { input: 'isPalindrome("A man, a plan, a canal: Panama")', output: 'true', note: 'cleaned: "amanaplanacanalpanama"' },
      { input: 'isPalindrome("race a car")', output: 'false' },
    ],
    constraints: ['0 <= s.length <= 100000', 'an empty string counts as a palindrome'],
    functionName: 'isPalindrome',
    starterCode: code`
function isPalindrome(s) {
  // your code here
}
`,
    hints: [
      'First decide how to clean the string: lowercase it and keep only letters and digits.',
      'Compare the first character with the last, the second with the second last, and so on. Two pointers (left and right) work well.',
      'Move the pointers toward the middle. If any pair differs return false. If you finish, return true.',
    ],
    approach: 'Clean the string, then compare characters from both ends moving inward.',
    solutionCode: code`
function isPalindrome(s) {
  const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let left = 0;
  let right = cleaned.length - 1;
  while (left < right) {
    if (cleaned[left] !== cleaned[right]) return false;
    left++;
    right--;
  }
  return true;
}
`,
    explanation: 'The regex removes everything that is not a lowercase letter or digit. Two pointers start at the ends and move inward, so each pair is compared once. An empty or single character string never fails, so it returns true.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n) for the cleaned copy',
    tests: [
      test(['A man, a plan, a canal: Panama'], true),
      test(['race a car'], false),
      test([''], true),
      test([' '], true, { hidden: true }),
      test(['0P'], false, { hidden: true }),
      test(['No lemon, no melon'], true, { hidden: true }),
    ],
    tags: ['strings', 'two-pointers'],
  }),

  coding({
    id: 'js-count-vowels',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Count vowels',
    statement: 'Write a function `countVowels(s)` that returns how many vowels (a, e, i, o, u, in any case) are in the string.',
    input: 's, a string',
    output: 'a number',
    examples: [
      { input: 'countVowels("Hello World")', output: '3', note: 'e, o, o' },
      { input: 'countVowels("rhythm")', output: '0' },
    ],
    constraints: ['0 <= s.length <= 100000'],
    functionName: 'countVowels',
    starterCode: code`
function countVowels(s) {
  // your code here
}
`,
    hints: [
      'You need a counter and a loop over every character.',
      'Make the check case-insensitive by converting the character (or the whole string) to lowercase first.',
      'A string like "aeiou" can help: "aeiou".includes(ch) tells you if ch is a vowel.',
    ],
    approach: 'Loop through the characters and count the ones found in "aeiou" after lowercasing.',
    solutionCode: code`
function countVowels(s) {
  const vowels = 'aeiou';
  let count = 0;
  for (const ch of s.toLowerCase()) {
    if (vowels.includes(ch)) {
      count++;
    }
  }
  return count;
}
`,
    explanation: 'Lowercasing once means we only need to compare against lowercase vowels. for...of visits each character, and includes checks membership in the vowel string.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) extra (toLowerCase makes a copy)',
    tests: [
      test(['Hello World'], 3),
      test([''], 0),
      test(['rhythm'], 0),
      test(['AEIOU'], 5, { hidden: true }),
      test(['Programming is fun'], 5, { hidden: true }),
    ],
    tags: ['strings', 'loops'],
  }),

  coding({
    id: 'js-capitalize-words',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Capitalize every word',
    statement: 'Write a function `capitalizeWords(s)` that makes the first letter of every word uppercase and the rest lowercase. Words are separated by a single space.',
    input: 's, a string of words separated by single spaces',
    output: 'a string',
    examples: [
      { input: 'capitalizeWords("hello world")', output: '"Hello World"' },
      { input: 'capitalizeWords("hELLO wORLD")', output: '"Hello World"' },
    ],
    constraints: ['0 <= s.length <= 100000', 'words are separated by exactly one space'],
    functionName: 'capitalizeWords',
    starterCode: code`
function capitalizeWords(s) {
  // your code here
}
`,
    hints: [
      's.split(" ") turns the sentence into an array of words.',
      'For each word, take the first character in uppercase and the remaining characters in lowercase. slice(1) gives everything after the first character.',
      'Watch out for an empty string: it has no first character. Join the fixed words back with a space.',
    ],
    approach: 'Split into words, fix each word, join back with spaces.',
    solutionCode: code`
function capitalizeWords(s) {
  return s
    .split(' ')
    .map((word) => (word === '' ? word : word[0].toUpperCase() + word.slice(1).toLowerCase()))
    .join(' ');
}
`,
    explanation: 'split gives the words, map fixes each one, and join glues them back with the same single spaces. The word === "" check protects against reading word[0] of an empty string.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    tests: [
      test(['hello world'], 'Hello World'),
      test(['a'], 'A'),
      test(['hELLO wORLD'], 'Hello World'),
      test([''], '', { hidden: true }),
      test(['i love js'], 'I Love Js', { hidden: true }),
    ],
    tags: ['strings', 'split-map-join'],
  }),

  coding({
    id: 'js-valid-anagram',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Valid anagram',
    statement: 'Write a function `isAnagram(a, b)` that returns true if b can be made by rearranging the letters of a, using every letter exactly once.',
    input: 'a and b, strings of lowercase letters',
    output: 'true or false',
    examples: [
      { input: 'isAnagram("listen", "silent")', output: 'true' },
      { input: 'isAnagram("rat", "car")', output: 'false' },
    ],
    constraints: ['0 <= a.length, b.length <= 100000', 'only lowercase English letters'],
    functionName: 'isAnagram',
    starterCode: code`
function isAnagram(a, b) {
  // your code here
}
`,
    hints: [
      'If the lengths differ, they cannot be anagrams. Return false immediately.',
      'Count how many times each letter appears. An object works as a counter: counts[ch] = (counts[ch] || 0) + 1.',
      'Add counts for every letter of a, subtract for every letter of b. If any count is not 0 at the end (or goes below 0), return false.',
    ],
    approach: 'Count letters of the first string, then cancel them with the letters of the second.',
    solutionCode: code`
function isAnagram(a, b) {
  if (a.length !== b.length) return false;
  const counts = {};
  for (const ch of a) {
    counts[ch] = (counts[ch] || 0) + 1;
  }
  for (const ch of b) {
    if (!counts[ch]) return false;
    counts[ch]--;
  }
  return true;
}
`,
    explanation: 'Equal lengths plus "every letter of b is available in the counter" means every letter is used exactly once. If a letter of b is missing or already used up, counts[ch] is 0 or undefined and we return false.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) because there are at most 26 letters',
    tests: [
      test(['listen', 'silent'], true),
      test(['rat', 'car'], false),
      test(['a', 'ab'], false),
      test(['', ''], true, { hidden: true }),
      test(['aacc', 'ccac'], false, { hidden: true }),
      test(['anagram', 'nagaram'], true, { hidden: true }),
    ],
    tags: ['strings', 'hashmap'],
  }),

  coding({
    id: 'js-first-unique-char',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'First unique character',
    statement: 'Write a function `firstUniqueChar(s)` that returns the index of the first character that appears only once in the string, or -1 if there is none.',
    input: 's, a string of lowercase letters',
    output: 'a number (an index, or -1)',
    examples: [
      { input: 'firstUniqueChar("leetcode")', output: '0', note: '"l" appears once' },
      { input: 'firstUniqueChar("aabb")', output: '-1' },
    ],
    constraints: ['0 <= s.length <= 100000', 'only lowercase English letters'],
    functionName: 'firstUniqueChar',
    starterCode: code`
function firstUniqueChar(s) {
  // your code here
}
`,
    hints: [
      'You first need to know how many times each character appears.',
      'Loop once to fill a counter object with the count of every character.',
      'Loop a second time in order and return the first index whose character has a count of 1.',
    ],
    approach: 'Two passes: count every character, then find the first one with count 1.',
    solutionCode: code`
function firstUniqueChar(s) {
  const counts = {};
  for (const ch of s) {
    counts[ch] = (counts[ch] || 0) + 1;
  }
  for (let i = 0; i < s.length; i++) {
    if (counts[s[i]] === 1) return i;
  }
  return -1;
}
`,
    explanation: 'The first pass builds the counts, the second pass keeps the original order so the first match is the earliest. If nothing has a count of 1, we return -1 after the loop.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) for 26 letters',
    tests: [
      test(['leetcode'], 0),
      test(['loveleetcode'], 2),
      test(['aabb'], -1),
      test(['z'], 0, { hidden: true }),
      test([''], -1, { hidden: true }),
    ],
    tags: ['strings', 'hashmap'],
  }),

  coding({
    id: 'js-longest-word',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Longest word',
    statement: 'Write a function `longestWord(s)` that returns the longest word in a sentence. If several words have the same longest length, return the first one. Words are separated by a single space.',
    input: 's, a string of words separated by single spaces',
    output: 'a string',
    examples: [
      { input: 'longestWord("I love programming")', output: '"programming"' },
      { input: 'longestWord("cat dog")', output: '"cat"', note: 'tie: the first one wins' },
    ],
    constraints: ['0 <= s.length <= 100000'],
    functionName: 'longestWord',
    starterCode: code`
function longestWord(s) {
  // your code here
}
`,
    hints: [
      'Split the sentence into words first.',
      'Keep a variable with the longest word seen so far.',
      'Replace it only when a word is strictly longer (not equal), so ties keep the earlier word.',
    ],
    approach: 'Split into words and keep the longest, replacing only on a strictly longer word.',
    solutionCode: code`
function longestWord(s) {
  const words = s.split(' ');
  let longest = words[0];
  for (let i = 1; i < words.length; i++) {
    if (words[i].length > longest.length) {
      longest = words[i];
    }
  }
  return longest;
}
`,
    explanation: 'Using > and not >= keeps the first word when lengths are equal. An empty string splits into [""], so the function returns "" without any special case.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n) for the words array',
    tests: [
      test(['I love programming'], 'programming'),
      test(['cat dog'], 'cat'),
      test(['a'], 'a'),
      test(['hello big world'], 'hello', { hidden: true }),
      test([''], '', { hidden: true }),
    ],
    tags: ['strings', 'split'],
  }),

  coding({
    id: 'js-run-length-encode',
    topic: TOPIC,
    difficulty: 'medium',
    title: 'Compress a string',
    statement: 'Write a function `runLengthEncode(s)` that compresses a string by replacing each run of the same character with the character followed by the run length.',
    input: 's, a string',
    output: 'a string',
    examples: [
      { input: 'runLengthEncode("aabcccccaaa")', output: '"a2b1c5a3"' },
      { input: 'runLengthEncode("a")', output: '"a1"', note: 'a single character still gets a count' },
    ],
    constraints: ['0 <= s.length <= 100000'],
    functionName: 'runLengthEncode',
    starterCode: code`
function runLengthEncode(s) {
  // your code here
}
`,
    hints: [
      'A run is a group of the same character in a row. You need to know when a run ends.',
      'Keep the current character and a count. If the next character is the same, increase the count.',
      'When the next character is different (or the string ends), add the character and the count to the result, then start a new run. Do not forget the last run after the loop.',
    ],
    approach: 'One pass, counting the current run and flushing it to the result when the character changes.',
    solutionCode: code`
function runLengthEncode(s) {
  if (s.length === 0) return '';
  let result = '';
  let current = s[0];
  let count = 1;
  for (let i = 1; i < s.length; i++) {
    if (s[i] === current) {
      count++;
    } else {
      result += current + count;
      current = s[i];
      count = 1;
    }
  }
  result += current + count;
  return result;
}
`,
    explanation: 'We only write a run when it ends. The last run never meets a different character, so it is added after the loop. Empty input returns early so that s[0] is never read from an empty string.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    tests: [
      test(['aabcccccaaa'], 'a2b1c5a3'),
      test(['a'], 'a1'),
      test([''], ''),
      test(['abc'], 'a1b1c1', { hidden: true }),
      test(['zzzzzzzzzzzz'], 'z12', { hidden: true }),
    ],
    tags: ['strings', 'loops'],
  }),

  coding({
    id: 'js-char-frequency',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Character frequency',
    statement: 'Write a function `charFrequency(s)` that returns an object where each key is a character of the string and each value is how many times it appears.',
    input: 's, a string',
    output: 'an object mapping characters to counts',
    examples: [
      { input: 'charFrequency("hello")', output: '{ h: 1, e: 1, l: 2, o: 1 }' },
      { input: 'charFrequency("")', output: '{}' },
    ],
    constraints: ['0 <= s.length <= 100000'],
    functionName: 'charFrequency',
    starterCode: code`
function charFrequency(s) {
  // your code here
}
`,
    hints: [
      'Start with an empty object. Its keys will be the characters.',
      'For each character, check whether the object already has a count for it.',
      'If it does, add 1. If not, start it at 1. The pattern counts[ch] = (counts[ch] || 0) + 1 does both.',
    ],
    approach: 'Walk the string once and keep a counter object.',
    solutionCode: code`
function charFrequency(s) {
  const counts = {};
  for (const ch of s) {
    counts[ch] = (counts[ch] || 0) + 1;
  }
  return counts;
}
`,
    explanation: 'For a new character counts[ch] is undefined, so (undefined || 0) + 1 gives 1. For a seen character it adds 1 to the existing count. This frequency counter is one of the most reused patterns in interviews.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k) where k is the number of different characters',
    tests: [
      test(['hello'], { h: 1, e: 1, l: 2, o: 1 }),
      test([''], {}),
      test(['aaa'], { a: 3 }),
      test(['a b a'], { a: 2, ' ': 2, b: 1 }, { hidden: true }),
      test(['AaA'], { A: 2, a: 1 }, { hidden: true }),
    ],
    tags: ['strings', 'hashmap', 'frequency-counter'],
  }),

  coding({
    id: 'js-remove-duplicate-chars',
    topic: TOPIC,
    difficulty: 'easy',
    title: 'Remove duplicate characters',
    statement: 'Write a function `removeDuplicateChars(s)` that returns the string with repeated characters removed, keeping only the first occurrence of each character and the original order.',
    input: 's, a string',
    output: 'a string',
    examples: [
      { input: 'removeDuplicateChars("programming")', output: '"progamin"' },
      { input: 'removeDuplicateChars("aaa")', output: '"a"' },
    ],
    constraints: ['0 <= s.length <= 100000'],
    functionName: 'removeDuplicateChars',
    starterCode: code`
function removeDuplicateChars(s) {
  // your code here
}
`,
    hints: [
      'You need to remember which characters you have already kept.',
      'A Set is perfect for that: set.has(ch) and set.add(ch).',
      'Loop through the string. If the character is not in the set, add it to the set and to the result.',
    ],
    approach: 'Use a Set of seen characters and append a character only the first time you see it.',
    solutionCode: code`
function removeDuplicateChars(s) {
  const seen = new Set();
  let result = '';
  for (const ch of s) {
    if (!seen.has(ch)) {
      seen.add(ch);
      result += ch;
    }
  }
  return result;
}
`,
    explanation: 'The Set gives constant time lookups, so one pass is enough. Because we append while scanning left to right, the original order is kept automatically.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k) where k is the number of different characters',
    tests: [
      test(['programming'], 'progamin'),
      test([''], ''),
      test(['aaa'], 'a'),
      test(['abcabc'], 'abc', { hidden: true }),
      test(['Aa'], 'Aa', { hidden: true }),
    ],
    tags: ['strings', 'set'],
  }),
];

module.exports = { questions };
