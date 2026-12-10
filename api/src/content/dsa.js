const { code, test, coding } = require('./helpers');

const q = (o) => coding({ ...o, tags: o.tags || [] });

const questions = [
  // ---------------- arrays ----------------
  q({
    id: 'dsa-max-subarray-sum',
    topic: 'dsa/arrays',
    difficulty: 'medium',
    title: 'Maximum subarray sum',
    statement: "Write `maxSubArray(nums)` that returns the largest sum of any non-empty contiguous subarray (Kadane's algorithm).",
    input: 'nums, an array of integers (at least one element)',
    output: 'a number, the largest contiguous sum',
    examples: [
      { input: 'maxSubArray([-2,1,-3,4,-1,2,1,-5,4])', output: '6', note: '[4,-1,2,1] sums to 6' },
      { input: 'maxSubArray([-3,-1,-2])', output: '-1' },
    ],
    constraints: ['1 <= nums.length <= 100000', '-10000 <= nums[i] <= 10000'],
    functionName: 'maxSubArray',
    starterCode: code`
function maxSubArray(nums) {
  // your code here
}
`,
    hints: [
      'At each index, decide: extend the previous subarray or start a new one here.',
      'Keep the best sum of a subarray ending at the current index.',
      'Track a separate global maximum and update it at every step. Do not start it at 0, because all numbers may be negative.',
    ],
    approach: "Kadane's algorithm: current = max(x, current + x); best = max(best, current).",
    solutionCode: code`
function maxSubArray(nums) {
  let current = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }
  return best;
}
`,
    explanation: 'If the running sum before an element is negative it only hurts, so we restart at the element. The best value seen across all positions is the answer. Initialising with nums[0] handles all-negative arrays.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[-2, 1, -3, 4, -1, 2, 1, -5, 4]], 6),
      test([[1]], 1),
      test([[5, 4, -1, 7, 8]], 23),
      test([[-3, -1, -2]], -1, { hidden: true }),
      test([[-1, 2]], 2, { hidden: true }),
    ],
    tags: ['array', 'kadane', 'dynamic-programming'],
  }),

  q({
    id: 'dsa-move-zeros',
    topic: 'dsa/arrays',
    difficulty: 'easy',
    title: 'Move zeros to the end',
    statement: 'Write `moveZeroes(nums)` that moves all zeros to the end while keeping the order of the non-zero elements. Return the resulting array.',
    input: 'nums, an array of integers',
    output: 'the array with all zeros at the end',
    examples: [
      { input: 'moveZeroes([0,1,0,3,12])', output: '[1,3,12,0,0]' },
      { input: 'moveZeroes([0])', output: '[0]' },
    ],
    constraints: ['1 <= nums.length <= 10000'],
    functionName: 'moveZeroes',
    starterCode: code`
function moveZeroes(nums) {
  // your code here
}
`,
    hints: [
      'Use a write pointer that marks where the next non-zero value should go.',
      'Scan the array; whenever you see a non-zero, place it at the write pointer and advance the pointer.',
      'After the scan, fill the rest of the array with zeros.',
    ],
    approach: 'Two passes with a write index: compact the non-zero values, then fill zeros.',
    solutionCode: code`
function moveZeroes(nums) {
  let write = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] !== 0) nums[write++] = nums[i];
  }
  while (write < nums.length) nums[write++] = 0;
  return nums;
}
`,
    explanation: 'The write pointer never passes the read pointer, so no unread value is overwritten. Non-zero values keep their relative order, and the tail is filled with zeros.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[0, 1, 0, 3, 12]], [1, 3, 12, 0, 0]),
      test([[0]], [0]),
      test([[1, 2, 3]], [1, 2, 3]),
      test([[0, 0, 5]], [5, 0, 0], { hidden: true }),
      test([[4, 0, 0, 2, 0, 1]], [4, 2, 1, 0, 0, 0], { hidden: true }),
    ],
    tags: ['array', 'two-pointers', 'in-place'],
  }),

  q({
    id: 'dsa-rotate-array',
    topic: 'dsa/arrays',
    difficulty: 'medium',
    title: 'Rotate array to the right',
    statement: 'Write `rotate(nums, k)` that rotates the array to the right by k steps and returns it.',
    input: 'nums, an array of integers; k, a non-negative integer',
    output: 'the rotated array',
    examples: [
      { input: 'rotate([1,2,3,4,5,6,7], 3)', output: '[5,6,7,1,2,3,4]' },
      { input: 'rotate([-1,-100,3,99], 2)', output: '[3,99,-1,-100]' },
    ],
    constraints: ['1 <= nums.length <= 100000', '0 <= k <= 1000000000'],
    functionName: 'rotate',
    starterCode: code`
function rotate(nums, k) {
  // your code here
}
`,
    hints: [
      'Rotating by the array length does nothing, so reduce k with the remainder operator.',
      'Reversing the whole array puts the last k items in front, but backwards.',
      'Reverse the whole array, then reverse the first k items, then reverse the remaining items.',
    ],
    approach: 'Three reversals: whole array, first k, last n-k.',
    solutionCode: code`
function rotate(nums, k) {
  const n = nums.length;
  k = k % n;
  const reverse = (l, r) => {
    while (l < r) {
      [nums[l], nums[r]] = [nums[r], nums[l]];
      l++;
      r--;
    }
  };
  reverse(0, n - 1);
  reverse(0, k - 1);
  reverse(k, n - 1);
  return nums;
}
`,
    explanation: 'After reversing everything, the last k elements are at the front in reverse order. Reversing each of the two parts restores their internal order, giving a right rotation in place.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[1, 2, 3, 4, 5, 6, 7], 3], [5, 6, 7, 1, 2, 3, 4]),
      test([[-1, -100, 3, 99], 2], [3, 99, -1, -100]),
      test([[1, 2], 0], [1, 2]),
      test([[1, 2, 3], 4], [3, 1, 2], { hidden: true }),
      test([[7], 5], [7], { hidden: true }),
    ],
    tags: ['array', 'in-place', 'reversal'],
  }),

  q({
    id: 'dsa-product-except-self',
    topic: 'dsa/arrays',
    difficulty: 'medium',
    title: 'Product of array except self',
    statement: 'Write `productExceptSelf(nums)` that returns an array where each element is the product of all other elements. Do not use division.',
    input: 'nums, an array of integers',
    output: 'an array of the same length',
    examples: [
      { input: 'productExceptSelf([1,2,3,4])', output: '[24,12,8,6]' },
      { input: 'productExceptSelf([2,3])', output: '[3,2]' },
    ],
    constraints: ['2 <= nums.length <= 100000', 'Products fit in a 32-bit integer'],
    functionName: 'productExceptSelf',
    starterCode: code`
function productExceptSelf(nums) {
  // your code here
}
`,
    hints: [
      'The answer at i is (product of everything left of i) times (product of everything right of i).',
      'Fill the result with prefix products in a left-to-right pass.',
      'Then walk right-to-left keeping a running suffix product and multiply it in.',
    ],
    approach: 'Prefix products stored in the result, then multiply by suffix products in a reverse pass.',
    solutionCode: code`
function productExceptSelf(nums) {
  const n = nums.length;
  const result = new Array(n).fill(1);
  let prefix = 1;
  for (let i = 0; i < n; i++) {
    result[i] = prefix;
    prefix *= nums[i];
  }
  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    result[i] *= suffix;
    suffix *= nums[i];
  }
  return result;
}
`,
    explanation: 'First pass stores the product of all elements before i. Second pass multiplies in the product of all elements after i. Zeros work naturally because no division is used.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) extra, excluding the output',
    tests: [
      test([[1, 2, 3, 4]], [24, 12, 8, 6]),
      test([[2, 3]], [3, 2]),
      test([[-1, 1, 0, -3, 3]], [0, 0, 9, 0, 0]),
      test([[0, 0, 2]], [0, 0, 0], { hidden: true }),
      test([[5, 1, 1, 2]], [2, 10, 10, 5], { hidden: true }),
    ],
    tags: ['array', 'prefix-sum'],
  }),

  q({
    id: 'dsa-merge-sorted-arrays',
    topic: 'dsa/arrays',
    difficulty: 'easy',
    title: 'Merge two sorted arrays',
    statement: 'Write `mergeSorted(a, b)` that merges two arrays sorted in ascending order into one new sorted array.',
    input: 'a and b, sorted arrays of integers',
    output: 'a new sorted array containing all elements',
    examples: [
      { input: 'mergeSorted([1,3,5],[2,4,6])', output: '[1,2,3,4,5,6]' },
      { input: 'mergeSorted([],[1])', output: '[1]' },
    ],
    constraints: ['0 <= a.length, b.length <= 100000'],
    functionName: 'mergeSorted',
    starterCode: code`
function mergeSorted(a, b) {
  // your code here
}
`,
    hints: [
      'Use one pointer per array, both starting at 0.',
      'Compare the two current elements and push the smaller one, moving that pointer.',
      'When one array is exhausted, append whatever remains of the other.',
    ],
    approach: 'Two-pointer merge as in merge sort.',
    solutionCode: code`
function mergeSorted(a, b) {
  const result = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) result.push(a[i++]);
    else result.push(b[j++]);
  }
  while (i < a.length) result.push(a[i++]);
  while (j < b.length) result.push(b[j++]);
  return result;
}
`,
    explanation: 'Because both inputs are sorted, the smallest remaining element is always at one of the two pointers. Taking it each time yields a sorted result in a single pass.',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(n + m)',
    tests: [
      test([[1, 3, 5], [2, 4, 6]], [1, 2, 3, 4, 5, 6]),
      test([[], [1]], [1]),
      test([[1, 2, 2], [2, 3]], [1, 2, 2, 2, 3]),
      test([[], []], [], { hidden: true }),
      test([[5, 6, 7], [1, 2]], [1, 2, 5, 6, 7], { hidden: true }),
    ],
    tags: ['array', 'two-pointers', 'merge'],
  }),

  q({
    id: 'dsa-missing-number',
    topic: 'dsa/arrays',
    difficulty: 'easy',
    title: 'Find the missing number',
    statement: 'Given an array containing n distinct numbers taken from 0..n, write `missingNumber(nums)` that returns the one number in that range that is missing.',
    input: 'nums, an array of n distinct integers in the range 0..n',
    output: 'the missing integer',
    examples: [
      { input: 'missingNumber([3,0,1])', output: '2' },
      { input: 'missingNumber([0,1])', output: '2' },
    ],
    constraints: ['1 <= n <= 10000'],
    functionName: 'missingNumber',
    starterCode: code`
function missingNumber(nums) {
  // your code here
}
`,
    hints: [
      'You know what the sum of 0..n should be.',
      'The sum of 0..n is n * (n + 1) / 2, where n is the array length.',
      'Subtract the actual sum of the array from the expected sum.',
    ],
    approach: 'Expected sum minus actual sum.',
    solutionCode: code`
function missingNumber(nums) {
  const n = nums.length;
  let sum = 0;
  for (const x of nums) sum += x;
  return (n * (n + 1)) / 2 - sum;
}
`,
    explanation: 'The full range 0..n sums to n(n+1)/2. Since exactly one value is absent, the difference between that and the array sum is the missing number.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[3, 0, 1]], 2),
      test([[0, 1]], 2),
      test([[9, 6, 4, 2, 3, 5, 7, 0, 1]], 8),
      test([[1]], 0, { hidden: true }),
      test([[0]], 1, { hidden: true }),
    ],
    tags: ['array', 'math'],
  }),

  // ---------------- strings and hashing ----------------
  q({
    id: 'dsa-valid-anagram',
    topic: 'dsa/strings-and-hashing',
    difficulty: 'easy',
    title: 'Valid anagram',
    statement: 'Write `isAnagram(s, t)` that returns true if t is an anagram of s (same letters with the same counts).',
    input: 's and t, lowercase strings',
    output: 'a boolean',
    examples: [
      { input: 'isAnagram("anagram","nagaram")', output: 'true' },
      { input: 'isAnagram("rat","car")', output: 'false' },
    ],
    constraints: ['0 <= s.length, t.length <= 50000'],
    functionName: 'isAnagram',
    starterCode: code`
function isAnagram(s, t) {
  // your code here
}
`,
    hints: [
      'If the lengths differ, they cannot be anagrams.',
      'Count how often each character appears using an object or Map.',
      'Increment counts for s, decrement for t, and check that nothing is left over.',
    ],
    approach: 'Frequency count with a hash map.',
    solutionCode: code`
function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const count = {};
  for (const ch of s) count[ch] = (count[ch] || 0) + 1;
  for (const ch of t) {
    if (!count[ch]) return false;
    count[ch]--;
  }
  return true;
}
`,
    explanation: 'After checking lengths, every character of t must consume one available occurrence from s. If a count is missing or zero, t has a character s cannot supply.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k) where k is the alphabet size',
    tests: [
      test(['anagram', 'nagaram'], true),
      test(['rat', 'car'], false),
      test(['', ''], true),
      test(['aab', 'abb'], false, { hidden: true }),
      test(['ab', 'abc'], false, { hidden: true }),
    ],
    tags: ['string', 'hash-map'],
  }),

  q({
    id: 'dsa-first-unique-char',
    topic: 'dsa/strings-and-hashing',
    difficulty: 'easy',
    title: 'First non-repeating character',
    statement: 'Write `firstUniqChar(s)` that returns the index of the first character that appears exactly once, or -1 if none exists.',
    input: 's, a string',
    output: 'an index or -1',
    examples: [
      { input: 'firstUniqChar("leetcode")', output: '0' },
      { input: 'firstUniqChar("aabb")', output: '-1' },
    ],
    constraints: ['0 <= s.length <= 100000'],
    functionName: 'firstUniqChar',
    starterCode: code`
function firstUniqChar(s) {
  // your code here
}
`,
    hints: [
      'First count the occurrences of every character.',
      'A second pass over the string, in order, finds the first character whose count is 1.',
    ],
    approach: 'Two passes: build a frequency map, then scan for the first count of 1.',
    solutionCode: code`
function firstUniqChar(s) {
  const count = new Map();
  for (const ch of s) count.set(ch, (count.get(ch) || 0) + 1);
  for (let i = 0; i < s.length; i++) {
    if (count.get(s[i]) === 1) return i;
  }
  return -1;
}
`,
    explanation: 'The map gives constant-time access to each character count. Scanning in original order ensures the first unique character is returned.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k)',
    tests: [
      test(['leetcode'], 0),
      test(['loveleetcode'], 2),
      test(['aabb'], -1),
      test([''], -1, { hidden: true }),
      test(['abcabcd'], 6, { hidden: true }),
    ],
    tags: ['string', 'hash-map'],
  }),

  q({
    id: 'dsa-group-anagrams',
    topic: 'dsa/strings-and-hashing',
    difficulty: 'medium',
    title: 'Group anagrams',
    statement: 'Write `groupAnagrams(words)` that groups words that are anagrams of each other. To make the output deterministic, sort the words inside each group alphabetically, then sort the groups by their first word.',
    input: 'words, an array of lowercase strings',
    output: 'an array of groups (arrays of strings)',
    examples: [
      { input: 'groupAnagrams(["eat","tea","tan","ate","nat","bat"])', output: '[["ate","eat","tea"],["bat"],["nat","tan"]]' },
      { input: 'groupAnagrams([""])', output: '[[""]]' },
    ],
    constraints: ['1 <= words.length <= 10000'],
    functionName: 'groupAnagrams',
    starterCode: code`
function groupAnagrams(words) {
  // your code here
}
`,
    hints: [
      'Anagrams become identical when their letters are sorted. Use that as a map key.',
      'Map each sorted key to a list of words.',
      'At the end, sort each group and then sort the groups by first word for stable output.',
    ],
    approach: 'Hash map keyed by the sorted letters of each word.',
    solutionCode: code`
function groupAnagrams(words) {
  const map = new Map();
  for (const w of words) {
    const key = w.split('').sort().join('');
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(w);
  }
  const groups = [...map.values()].map((g) => g.sort());
  groups.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return groups;
}
`,
    explanation: 'The sorted-letters key is the same for all anagrams. Grouping by that key takes one pass; the final sorts only exist to make the output order predictable.',
    timeComplexity: 'O(n * k log k) where k is the max word length',
    spaceComplexity: 'O(n * k)',
    tests: [
      test([['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], [['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']]),
      test([['']], [['']]),
      test([['a']], [['a']]),
      test([['ab', 'ba', 'abc', 'cab', 'x']], [['ab', 'ba'], ['abc', 'cab'], ['x']], { hidden: true }),
    ],
    tags: ['string', 'hash-map', 'sorting'],
  }),

  q({
    id: 'dsa-two-sum-hash',
    topic: 'dsa/strings-and-hashing',
    difficulty: 'easy',
    title: 'Two sum with a hash map',
    statement: 'Write `twoSum(nums, target)` that returns the indices [i, j] (i < j) of the two numbers that add up to target. Exactly one solution exists.',
    input: 'nums, an array of integers; target, an integer',
    output: 'an array [i, j] with i < j',
    examples: [
      { input: 'twoSum([2,7,11,15], 9)', output: '[0,1]' },
      { input: 'twoSum([3,2,4], 6)', output: '[1,2]' },
    ],
    constraints: ['2 <= nums.length <= 100000', 'Exactly one valid pair exists'],
    functionName: 'twoSum',
    starterCode: code`
function twoSum(nums, target) {
  // your code here
}
`,
    hints: [
      'A brute force check of all pairs is O(n^2). Can you remember what you have seen?',
      'For each number x, the partner you need is target - x.',
      'Store each value with its index in a Map; look up the partner before inserting the current number.',
    ],
    approach: 'One pass with a map from value to index.',
    solutionCode: code`
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}
`,
    explanation: 'When we reach index i, every earlier number is in the map. If target - nums[i] is there, we found the pair. Checking before inserting avoids using the same element twice.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    tests: [
      test([[2, 7, 11, 15], 9], [0, 1]),
      test([[3, 2, 4], 6], [1, 2]),
      test([[3, 3], 6], [0, 1]),
      test([[-1, -2, -3, -4, -5], -8], [2, 4], { hidden: true }),
      test([[0, 4, 3, 0], 0], [0, 3], { hidden: true }),
    ],
    tags: ['array', 'hash-map'],
  }),

  q({
    id: 'dsa-longest-common-prefix',
    topic: 'dsa/strings-and-hashing',
    difficulty: 'easy',
    title: 'Longest common prefix',
    statement: 'Write `longestCommonPrefix(strs)` that returns the longest prefix shared by all strings, or an empty string if there is none.',
    input: 'strs, an array of lowercase strings',
    output: 'a string',
    examples: [
      { input: 'longestCommonPrefix(["flower","flow","flight"])', output: '"fl"' },
      { input: 'longestCommonPrefix(["dog","racecar","car"])', output: '""' },
    ],
    constraints: ['1 <= strs.length <= 200', '0 <= strs[i].length <= 200'],
    functionName: 'longestCommonPrefix',
    starterCode: code`
function longestCommonPrefix(strs) {
  // your code here
}
`,
    hints: [
      'Start by assuming the first string is the prefix.',
      'For each other string, shorten the prefix until the string starts with it.',
      'Use startsWith, and stop early if the prefix becomes empty.',
    ],
    approach: 'Shrink a candidate prefix against each string.',
    solutionCode: code`
function longestCommonPrefix(strs) {
  let prefix = strs[0];
  for (let i = 1; i < strs.length; i++) {
    while (!strs[i].startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
      if (prefix === '') return '';
    }
  }
  return prefix;
}
`,
    explanation: 'The common prefix of all strings can never be longer than the prefix shared by the first i strings. Trimming one character at a time until the next string matches keeps that invariant.',
    timeComplexity: 'O(S) where S is the total number of characters',
    spaceComplexity: 'O(1)',
    tests: [
      test([['flower', 'flow', 'flight']], 'fl'),
      test([['dog', 'racecar', 'car']], ''),
      test([['alone']], 'alone'),
      test([['', 'abc']], '', { hidden: true }),
      test([['ab', 'ab', 'abc']], 'ab', { hidden: true }),
    ],
    tags: ['string'],
  }),

  q({
    id: 'dsa-isomorphic-strings',
    topic: 'dsa/strings-and-hashing',
    difficulty: 'medium',
    title: 'Isomorphic strings',
    statement: 'Two strings are isomorphic if the characters of s can be replaced to get t, where each character maps to exactly one character and no two characters map to the same one. Write `isIsomorphic(s, t)`.',
    input: 's and t, strings of equal length',
    output: 'a boolean',
    examples: [
      { input: 'isIsomorphic("egg","add")', output: 'true' },
      { input: 'isIsomorphic("foo","bar")', output: 'false', note: 'o would need to map to both a and r' },
    ],
    constraints: ['s.length === t.length', '0 <= s.length <= 50000'],
    functionName: 'isIsomorphic',
    starterCode: code`
function isIsomorphic(s, t) {
  // your code here
}
`,
    hints: [
      'You need a consistent mapping from s characters to t characters.',
      'The mapping must also be one-to-one, so track the reverse direction too.',
      'Use two maps and return false on the first conflict.',
    ],
    approach: 'Maintain forward and reverse maps while scanning both strings.',
    solutionCode: code`
function isIsomorphic(s, t) {
  if (s.length !== t.length) return false;
  const forward = new Map();
  const backward = new Map();
  for (let i = 0; i < s.length; i++) {
    const a = s[i];
    const b = t[i];
    if (forward.has(a) && forward.get(a) !== b) return false;
    if (backward.has(b) && backward.get(b) !== a) return false;
    forward.set(a, b);
    backward.set(b, a);
  }
  return true;
}
`,
    explanation: 'The forward map ensures a character in s always maps to the same character in t. The backward map ensures two different characters in s never map to the same one.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k)',
    tests: [
      test(['egg', 'add'], true),
      test(['foo', 'bar'], false),
      test(['paper', 'title'], true),
      test(['badc', 'baba'], false, { hidden: true }),
      test(['', ''], true, { hidden: true }),
    ],
    tags: ['string', 'hash-map'],
  }),

  // ---------------- two pointers ----------------
  q({
    id: 'dsa-valid-palindrome',
    topic: 'dsa/two-pointers',
    difficulty: 'easy',
    title: 'Valid palindrome',
    statement: 'Write `isPalindrome(s)` that returns true if s reads the same forwards and backwards after ignoring case and every character that is not a letter or digit.',
    input: 's, a string',
    output: 'a boolean',
    examples: [
      { input: 'isPalindrome("A man, a plan, a canal: Panama")', output: 'true' },
      { input: 'isPalindrome("race a car")', output: 'false' },
    ],
    constraints: ['0 <= s.length <= 200000'],
    functionName: 'isPalindrome',
    starterCode: code`
function isPalindrome(s) {
  // your code here
}
`,
    hints: [
      'Put one pointer at each end of the string.',
      'Skip characters that are not letters or digits.',
      'Compare lowercase versions; any mismatch means false.',
    ],
    approach: 'Two pointers moving inward, skipping non-alphanumeric characters.',
    solutionCode: code`
function isPalindrome(s) {
  const isAlnum = (c) => /[a-z0-9]/i.test(c);
  let l = 0;
  let r = s.length - 1;
  while (l < r) {
    while (l < r && !isAlnum(s[l])) l++;
    while (l < r && !isAlnum(s[r])) r--;
    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;
    l++;
    r--;
  }
  return true;
}
`,
    explanation: 'The pointers converge, comparing only meaningful characters. If they cross without a mismatch, the cleaned string is a palindrome. Empty or punctuation-only strings are palindromes.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test(['A man, a plan, a canal: Panama'], true),
      test(['race a car'], false),
      test([' '], true),
      test(['0P'], false, { hidden: true }),
      test(['.,'], true, { hidden: true }),
    ],
    tags: ['string', 'two-pointers'],
  }),

  q({
    id: 'dsa-two-sum-sorted',
    topic: 'dsa/two-pointers',
    difficulty: 'easy',
    title: 'Two sum II (sorted array)',
    statement: 'Given a sorted array, write `twoSumSorted(numbers, target)` that returns the 1-based indices [i, j] (i < j) of two numbers adding up to target. Exactly one solution exists. Use O(1) extra space.',
    input: 'numbers, an ascending array of integers; target, an integer',
    output: 'an array [i, j] of 1-based indices',
    examples: [
      { input: 'twoSumSorted([2,7,11,15], 9)', output: '[1,2]' },
      { input: 'twoSumSorted([2,3,4], 6)', output: '[1,3]' },
    ],
    constraints: ['2 <= numbers.length <= 30000', 'Exactly one solution exists'],
    functionName: 'twoSumSorted',
    starterCode: code`
function twoSumSorted(numbers, target) {
  // your code here
}
`,
    hints: [
      'The array is sorted, so you can use that instead of a hash map.',
      'Start with pointers at both ends and look at their sum.',
      'If the sum is too big move the right pointer left, if too small move the left pointer right.',
    ],
    approach: 'Converging two pointers using the sorted order.',
    solutionCode: code`
function twoSumSorted(numbers, target) {
  let l = 0;
  let r = numbers.length - 1;
  while (l < r) {
    const sum = numbers[l] + numbers[r];
    if (sum === target) return [l + 1, r + 1];
    if (sum < target) l++;
    else r--;
  }
  return [];
}
`,
    explanation: 'Moving the left pointer increases the sum and moving the right pointer decreases it. Every move safely discards values that can no longer be part of the answer.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[2, 7, 11, 15], 9], [1, 2]),
      test([[2, 3, 4], 6], [1, 3]),
      test([[-1, 0], -1], [1, 2]),
      test([[1, 2, 3, 4, 4, 9, 56, 90], 8], [4, 5], { hidden: true }),
      test([[-5, -3, 0, 3, 8], 3], [1, 5], { hidden: true }),
    ],
    tags: ['array', 'two-pointers'],
  }),

  q({
    id: 'dsa-remove-duplicates-sorted',
    topic: 'dsa/two-pointers',
    difficulty: 'easy',
    title: 'Remove duplicates from sorted array',
    statement: 'Write `removeDuplicates(nums)` that removes duplicates from a sorted array in place so each value appears once, and returns the new length k.',
    input: 'nums, a sorted array of integers',
    output: 'the number of unique elements',
    examples: [
      { input: 'removeDuplicates([1,1,2])', output: '2' },
      { input: 'removeDuplicates([0,0,1,1,1,2,2,3,3,4])', output: '5' },
    ],
    constraints: ['0 <= nums.length <= 30000', 'nums is sorted in non-decreasing order'],
    functionName: 'removeDuplicates',
    starterCode: code`
function removeDuplicates(nums) {
  // your code here
}
`,
    hints: [
      'Use a slow pointer for the end of the unique section and a fast pointer for scanning.',
      'Because the array is sorted, duplicates are adjacent.',
      'When nums[fast] differs from nums[slow], advance slow and copy the value.',
    ],
    approach: 'Slow and fast pointers.',
    solutionCode: code`
function removeDuplicates(nums) {
  if (nums.length === 0) return 0;
  let slow = 0;
  for (let fast = 1; fast < nums.length; fast++) {
    if (nums[fast] !== nums[slow]) {
      slow++;
      nums[slow] = nums[fast];
    }
  }
  return slow + 1;
}
`,
    explanation: 'The slow pointer marks the last unique value kept. Each time the fast pointer finds a new value, it is written right after the unique section. The length is slow + 1.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[1, 1, 2]], 2),
      test([[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]], 5),
      test([[1, 2, 3]], 3),
      test([[]], 0, { hidden: true }),
      test([[7, 7, 7, 7]], 1, { hidden: true }),
    ],
    tags: ['array', 'two-pointers', 'in-place'],
  }),

  q({
    id: 'dsa-container-most-water',
    topic: 'dsa/two-pointers',
    difficulty: 'medium',
    title: 'Container with most water',
    statement: 'Each value in `height` is a vertical line at that index. Write `maxArea(height)` that returns the maximum amount of water two lines can hold with the x-axis.',
    input: 'height, an array of non-negative integers',
    output: 'the maximum area',
    examples: [
      { input: 'maxArea([1,8,6,2,5,4,8,3,7])', output: '49', note: 'lines at index 1 and 8: min(8,7) * 7' },
      { input: 'maxArea([1,1])', output: '1' },
    ],
    constraints: ['2 <= height.length <= 100000', '0 <= height[i] <= 10000'],
    functionName: 'maxArea',
    starterCode: code`
function maxArea(height) {
  // your code here
}
`,
    hints: [
      'Area is the distance between the lines times the shorter line.',
      'Start with the widest container using pointers at both ends.',
      'Move the pointer at the shorter line inward; moving the taller one can never help.',
    ],
    approach: 'Converging pointers, always moving the shorter side.',
    solutionCode: code`
function maxArea(height) {
  let l = 0;
  let r = height.length - 1;
  let best = 0;
  while (l < r) {
    const area = Math.min(height[l], height[r]) * (r - l);
    if (area > best) best = area;
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}
`,
    explanation: 'The width only shrinks as pointers move, so the only way to improve is a taller shorter-side. Keeping the taller line and moving the shorter one is the only move that can increase the area.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[1, 8, 6, 2, 5, 4, 8, 3, 7]], 49),
      test([[1, 1]], 1),
      test([[4, 3, 2, 1, 4]], 16),
      test([[1, 2, 1]], 2, { hidden: true }),
      test([[0, 0, 0]], 0, { hidden: true }),
    ],
    tags: ['array', 'two-pointers', 'greedy'],
  }),

  q({
    id: 'dsa-three-sum',
    topic: 'dsa/two-pointers',
    difficulty: 'medium',
    title: '3Sum',
    statement: 'Write `threeSum(nums)` that returns all unique triplets [a, b, c] with a + b + c = 0. Each triplet must be sorted ascending, and the list of triplets must be sorted lexicographically.',
    input: 'nums, an array of integers',
    output: 'an array of triplets, no duplicates',
    examples: [
      { input: 'threeSum([-1,0,1,2,-1,-4])', output: '[[-1,-1,2],[-1,0,1]]' },
      { input: 'threeSum([0,1,1])', output: '[]' },
    ],
    constraints: ['0 <= nums.length <= 3000'],
    functionName: 'threeSum',
    starterCode: code`
function threeSum(nums) {
  // your code here
}
`,
    hints: [
      'Sort the array first. Sorted order makes duplicates easy to skip.',
      'Fix the first number, then solve two-sum on the rest with two pointers.',
      'Skip repeated values for the first number and after finding a triplet, otherwise you get duplicate triplets.',
    ],
    approach: 'Sort, fix one element, and use converging pointers for the other two.',
    solutionCode: code`
function threeSum(nums) {
  const a = [...nums].sort((x, y) => x - y);
  const result = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (a[i] > 0) break;
    if (i > 0 && a[i] === a[i - 1]) continue;
    let l = i + 1;
    let r = a.length - 1;
    while (l < r) {
      const sum = a[i] + a[l] + a[r];
      if (sum === 0) {
        result.push([a[i], a[l], a[r]]);
        l++;
        r--;
        while (l < r && a[l] === a[l - 1]) l++;
        while (l < r && a[r] === a[r + 1]) r--;
      } else if (sum < 0) {
        l++;
      } else {
        r--;
      }
    }
  }
  return result;
}
`,
    explanation: 'Sorting lets two pointers find pairs for each fixed first value in linear time. Skipping equal neighbours removes duplicate triplets, and because the loops visit values in ascending order, the output is already lexicographically sorted.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(1) extra, excluding the output and the sorted copy',
    tests: [
      test([[-1, 0, 1, 2, -1, -4]], [[-1, -1, 2], [-1, 0, 1]]),
      test([[0, 1, 1]], []),
      test([[0, 0, 0]], [[0, 0, 0]]),
      test([[-2, 0, 0, 2, 2]], [[-2, 0, 2]], { hidden: true }),
      test([[-2, 0, 1, 1, 2]], [[-2, 0, 2], [-2, 1, 1]], { hidden: true }),
    ],
    tags: ['array', 'two-pointers', 'sorting'],
  }),

  // ---------------- sliding window ----------------
  q({
    id: 'dsa-max-sum-subarray-k',
    topic: 'dsa/sliding-window',
    difficulty: 'easy',
    title: 'Maximum sum of a subarray of size k',
    statement: 'Write `maxSumK(nums, k)` that returns the maximum sum of any contiguous subarray of exactly k elements. If k is larger than the array, return 0.',
    input: 'nums, an array of integers; k, a positive integer',
    output: 'the maximum window sum',
    examples: [
      { input: 'maxSumK([2,1,5,1,3,2], 3)', output: '9', note: '5 + 1 + 3' },
      { input: 'maxSumK([1,2], 3)', output: '0' },
    ],
    constraints: ['1 <= k', '0 <= nums.length <= 100000'],
    functionName: 'maxSumK',
    starterCode: code`
function maxSumK(nums, k) {
  // your code here
}
`,
    hints: [
      'Recomputing each window from scratch costs O(n * k).',
      'Compute the sum of the first k elements once.',
      'Slide the window: add the new element entering on the right and subtract the one leaving on the left.',
    ],
    approach: 'Fixed-size sliding window with a running sum.',
    solutionCode: code`
function maxSumK(nums, k) {
  if (k > nums.length) return 0;
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;
  for (let i = k; i < nums.length; i++) {
    sum += nums[i] - nums[i - k];
    if (sum > best) best = sum;
  }
  return best;
}
`,
    explanation: 'Each slide changes the window sum by exactly one addition and one subtraction, so every window is evaluated in constant time.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[2, 1, 5, 1, 3, 2], 3], 9),
      test([[2, 3, 4, 1, 5], 2], 7),
      test([[1, 2], 3], 0),
      test([[-1, -2, -3, -4], 2], -3, { hidden: true }),
      test([[5], 1], 5, { hidden: true }),
    ],
    tags: ['array', 'sliding-window'],
  }),

  q({
    id: 'dsa-longest-substring-no-repeat',
    topic: 'dsa/sliding-window',
    difficulty: 'medium',
    title: 'Longest substring without repeating characters',
    statement: 'Write `lengthOfLongestSubstring(s)` that returns the length of the longest substring that contains no repeated characters.',
    input: 's, a string',
    output: 'a number',
    examples: [
      { input: 'lengthOfLongestSubstring("abcabcbb")', output: '3', note: '"abc"' },
      { input: 'lengthOfLongestSubstring("bbbbb")', output: '1' },
    ],
    constraints: ['0 <= s.length <= 100000'],
    functionName: 'lengthOfLongestSubstring',
    starterCode: code`
function lengthOfLongestSubstring(s) {
  // your code here
}
`,
    hints: [
      'Keep a window [left, right] that always has unique characters.',
      'Remember the last index where each character was seen.',
      'When the new character was seen inside the window, move left just past that previous index.',
    ],
    approach: 'Variable window with a map of last seen indices.',
    solutionCode: code`
function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch) && last.get(ch) >= left) left = last.get(ch) + 1;
    last.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
`,
    explanation: 'The window never contains a duplicate because left jumps beyond the earlier occurrence of a repeated character. The largest window size seen is the answer.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k)',
    tests: [
      test(['abcabcbb'], 3),
      test(['bbbbb'], 1),
      test(['pwwkew'], 3),
      test([''], 0, { hidden: true }),
      test(['abba'], 2, { hidden: true }),
    ],
    tags: ['string', 'sliding-window', 'hash-map'],
  }),

  q({
    id: 'dsa-min-size-subarray-sum',
    topic: 'dsa/sliding-window',
    difficulty: 'medium',
    title: 'Minimum size subarray sum',
    statement: 'Given an array of positive integers and a target, write `minSubArrayLen(target, nums)` that returns the minimal length of a contiguous subarray whose sum is at least target, or 0 if none exists.',
    input: 'target, a positive integer; nums, an array of positive integers',
    output: 'the minimal length or 0',
    examples: [
      { input: 'minSubArrayLen(7, [2,3,1,2,4,3])', output: '2', note: '[4,3]' },
      { input: 'minSubArrayLen(100, [1,2,3])', output: '0' },
    ],
    constraints: ['1 <= target', '1 <= nums.length <= 100000', 'nums[i] > 0'],
    functionName: 'minSubArrayLen',
    starterCode: code`
function minSubArrayLen(target, nums) {
  // your code here
}
`,
    hints: [
      'Because all numbers are positive, growing the window increases the sum and shrinking decreases it.',
      'Expand the right edge, adding to the running sum.',
      'While the sum is at least target, record the window length and shrink from the left.',
    ],
    approach: 'Variable-size window that shrinks while the condition holds.',
    solutionCode: code`
function minSubArrayLen(target, nums) {
  let left = 0;
  let sum = 0;
  let best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}
`,
    explanation: 'Each element enters and leaves the window at most once. Whenever the window is valid we try to make it smaller, so the shortest valid window is recorded.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([7, [2, 3, 1, 2, 4, 3]], 2),
      test([4, [1, 4, 4]], 1),
      test([11, [1, 1, 1, 1, 1, 1, 1, 1]], 0),
      test([15, [1, 2, 3, 4, 5]], 5, { hidden: true }),
      test([5, [5]], 1, { hidden: true }),
    ],
    tags: ['array', 'sliding-window'],
  }),

  q({
    id: 'dsa-longest-repeating-char-replacement',
    topic: 'dsa/sliding-window',
    difficulty: 'hard',
    title: 'Longest repeating character replacement',
    statement: 'You may change at most k characters of the string s to any other uppercase letter. Write `characterReplacement(s, k)` that returns the length of the longest substring of identical letters you can obtain.',
    input: 's, a string of uppercase letters; k, a non-negative integer',
    output: 'a number',
    examples: [
      { input: 'characterReplacement("ABAB", 2)', output: '4' },
      { input: 'characterReplacement("AABABBA", 1)', output: '4', note: '"AABA" -> "AAAA"' },
    ],
    constraints: ['0 <= s.length <= 100000', '0 <= k <= s.length'],
    functionName: 'characterReplacement',
    starterCode: code`
function characterReplacement(s, k) {
  // your code here
}
`,
    hints: [
      'A window is valid if (window size - count of its most frequent letter) <= k.',
      'Track letter counts inside the window and the highest count seen.',
      'If the window becomes invalid, move left forward until it is valid again.',
    ],
    approach: 'Sliding window tracking the max frequency inside the window.',
    solutionCode: code`
function characterReplacement(s, k) {
  const count = {};
  let left = 0;
  let maxFreq = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    count[s[right]] = (count[s[right]] || 0) + 1;
    maxFreq = Math.max(maxFreq, count[s[right]]);
    while (right - left + 1 - maxFreq > k) {
      count[s[left]]--;
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
`,
    explanation: 'The characters needing replacement are window size minus the count of the dominant letter. If that exceeds k we shrink from the left. maxFreq is only ever allowed to grow, since a smaller stale value can never produce a larger valid window.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) (26 letters)',
    tests: [
      test(['ABAB', 2], 4),
      test(['AABABBA', 1], 4),
      test(['AAAA', 0], 4),
      test(['ABCDE', 0], 1, { hidden: true }),
      test(['', 0], 0, { hidden: true }),
    ],
    tags: ['string', 'sliding-window'],
  }),

  q({
    id: 'dsa-permutation-in-string',
    topic: 'dsa/sliding-window',
    difficulty: 'medium',
    title: 'Permutation in string',
    statement: 'Write `checkInclusion(s1, s2)` that returns true if some permutation of s1 appears as a contiguous substring of s2.',
    input: 's1 and s2, lowercase strings',
    output: 'a boolean',
    examples: [
      { input: 'checkInclusion("ab","eidbaooo")', output: 'true', note: '"ba" is a permutation of "ab"' },
      { input: 'checkInclusion("ab","eidboaoo")', output: 'false' },
    ],
    constraints: ['1 <= s1.length', '0 <= s2.length <= 100000'],
    functionName: 'checkInclusion',
    starterCode: code`
function checkInclusion(s1, s2) {
  // your code here
}
`,
    hints: [
      'A permutation has exactly the same letter counts as s1.',
      'Use a fixed-size window of length s1.length over s2.',
      'Maintain letter counts for the window and compare to the counts of s1 as the window slides.',
    ],
    approach: 'Fixed window of size |s1| with frequency arrays compared at each step.',
    solutionCode: code`
function checkInclusion(s1, s2) {
  if (s1.length > s2.length) return false;
  const need = new Array(26).fill(0);
  const have = new Array(26).fill(0);
  const idx = (c) => c.charCodeAt(0) - 97;
  for (const c of s1) need[idx(c)]++;
  const same = () => need.every((v, i) => v === have[i]);
  for (let i = 0; i < s2.length; i++) {
    have[idx(s2[i])]++;
    if (i >= s1.length) have[idx(s2[i - s1.length])]--;
    if (i >= s1.length - 1 && same()) return true;
  }
  return false;
}
`,
    explanation: 'As the window slides we add the incoming letter and remove the outgoing one. Matching 26-element count arrays means the window is an anagram, hence a permutation, of s1.',
    timeComplexity: 'O(26 * n)',
    spaceComplexity: 'O(1)',
    tests: [
      test(['ab', 'eidbaooo'], true),
      test(['ab', 'eidboaoo'], false),
      test(['adc', 'dcda'], true),
      test(['abc', 'ab'], false, { hidden: true }),
      test(['a', 'a'], true, { hidden: true }),
    ],
    tags: ['string', 'sliding-window', 'hash-map'],
  }),

  // ---------------- trees ----------------
  q({
    id: 'dsa-tree-max-depth',
    topic: 'dsa/trees',
    difficulty: 'easy',
    title: 'Maximum depth of a binary tree',
    statement: 'A binary tree is given as a heap-layout array: the children of index i are at 2i+1 and 2i+2, and `null` marks a missing node (children of a missing node are also null placeholders). Write `maxDepth(tree)` that returns the number of nodes along the longest root-to-leaf path.',
    input: 'tree, an array of numbers and nulls in heap layout',
    output: 'the depth as a number',
    examples: [
      { input: 'maxDepth([3,9,20,null,null,15,7])', output: '3' },
      { input: 'maxDepth([])', output: '0' },
    ],
    constraints: ['0 <= tree.length <= 10000', 'Missing children are represented by null at their heap positions'],
    functionName: 'maxDepth',
    starterCode: code`
function maxDepth(tree) {
  // node i has children 2*i+1 and 2*i+2
}
`,
    hints: [
      'Depth of a node = 1 + max(depth of left child, depth of right child).',
      'An index outside the array, or one holding null, has depth 0.',
      'Write a recursive helper depth(i) and call it with 0.',
    ],
    approach: 'Recursive depth over heap indices.',
    solutionCode: code`
function maxDepth(tree) {
  const depth = (i) => {
    if (i >= tree.length || tree[i] === null) return 0;
    return 1 + Math.max(depth(2 * i + 1), depth(2 * i + 2));
  };
  return depth(0);
}
`,
    explanation: 'The recursion mirrors the definition of tree height. Null or out-of-range positions are empty subtrees with depth 0.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h) recursion depth',
    tests: [
      test([[3, 9, 20, null, null, 15, 7]], 3),
      test([[1, null, 2]], 2),
      test([[]], 0),
      test([[1]], 1, { hidden: true }),
      test([[1, 2, null, 3, null, null, null, 4]], 4, { hidden: true }),
    ],
    tags: ['tree', 'recursion', 'dfs'],
  }),

  q({
    id: 'dsa-tree-inorder',
    topic: 'dsa/trees',
    difficulty: 'easy',
    title: 'Inorder traversal',
    statement: 'A binary tree is given as a heap-layout array (children of index i at 2i+1 and 2i+2, `null` for missing nodes). Write `inorder(tree)` that returns the values in inorder: left subtree, node, right subtree.',
    input: 'tree, an array of numbers and nulls in heap layout',
    output: 'an array of values',
    examples: [
      { input: 'inorder([1,null,2,null,null,3])', output: '[1,3,2]' },
      { input: 'inorder([2,1,3])', output: '[1,2,3]' },
    ],
    constraints: ['0 <= tree.length <= 10000'],
    functionName: 'inorder',
    starterCode: code`
function inorder(tree) {
  // node i has children 2*i+1 and 2*i+2
}
`,
    hints: [
      'Inorder means: visit left, then the node, then right.',
      'Use a recursive helper taking an index; stop at out-of-range indices and nulls.',
      'Push the node value into a result array between the two recursive calls.',
    ],
    approach: 'Recursive DFS over heap indices.',
    solutionCode: code`
function inorder(tree) {
  const result = [];
  const walk = (i) => {
    if (i >= tree.length || tree[i] === null) return;
    walk(2 * i + 1);
    result.push(tree[i]);
    walk(2 * i + 2);
  };
  walk(0);
  return result;
}
`,
    explanation: 'Visiting the left subtree first, then the node, then the right subtree gives inorder. For a binary search tree this yields values in sorted order.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    tests: [
      test([[1, null, 2, null, null, 3]], [1, 3, 2]),
      test([[2, 1, 3]], [1, 2, 3]),
      test([[]], []),
      test([[4, 2, 6, 1, 3, 5, 7]], [1, 2, 3, 4, 5, 6, 7], { hidden: true }),
      test([[1, 2, null, 3]], [3, 2, 1], { hidden: true }),
    ],
    tags: ['tree', 'dfs', 'traversal'],
  }),

  q({
    id: 'dsa-tree-level-order',
    topic: 'dsa/trees',
    difficulty: 'medium',
    title: 'Level order traversal',
    statement: 'A binary tree is given as a heap-layout array (children of index i at 2i+1 and 2i+2, `null` for missing nodes). Write `levelOrder(tree)` that returns the node values grouped by level, from top to bottom and left to right.',
    input: 'tree, an array of numbers and nulls in heap layout',
    output: 'an array of arrays, one per level',
    examples: [
      { input: 'levelOrder([3,9,20,null,null,15,7])', output: '[[3],[9,20],[15,7]]' },
      { input: 'levelOrder([])', output: '[]' },
    ],
    constraints: ['0 <= tree.length <= 10000'],
    functionName: 'levelOrder',
    starterCode: code`
function levelOrder(tree) {
  // node i has children 2*i+1 and 2*i+2
}
`,
    hints: [
      'Breadth-first search uses a queue.',
      'Start the queue with index 0 (if it exists and is not null).',
      'Process the queue one level at a time: collect the values of the current level and enqueue valid children.',
    ],
    approach: 'BFS with a queue of heap indices, processing one level per iteration.',
    solutionCode: code`
function levelOrder(tree) {
  const result = [];
  if (tree.length === 0 || tree[0] === null) return result;
  let queue = [0];
  while (queue.length > 0) {
    const level = [];
    const next = [];
    for (const i of queue) {
      level.push(tree[i]);
      for (const c of [2 * i + 1, 2 * i + 2]) {
        if (c < tree.length && tree[c] !== null) next.push(c);
      }
    }
    result.push(level);
    queue = next;
  }
  return result;
}
`,
    explanation: 'Each loop iteration handles exactly one level: it collects the values and gathers the children that exist for the next level. Children are enqueued left then right to preserve order.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(w) where w is the maximum width',
    tests: [
      test([[3, 9, 20, null, null, 15, 7]], [[3], [9, 20], [15, 7]]),
      test([[1]], [[1]]),
      test([[]], []),
      test([[1, 2, 3, 4, null, null, 5]], [[1], [2, 3], [4, 5]], { hidden: true }),
      test([[1, null, 2, null, null, null, 3]], [[1], [2], [3]], { hidden: true }),
    ],
    tags: ['tree', 'bfs', 'queue'],
  }),

  q({
    id: 'dsa-tree-symmetric',
    topic: 'dsa/trees',
    difficulty: 'easy',
    title: 'Symmetric tree',
    statement: 'A binary tree is given as a heap-layout array (children of index i at 2i+1 and 2i+2, `null` for missing nodes). Write `isSymmetric(tree)` that returns true if the tree is a mirror image of itself around its center.',
    input: 'tree, an array of numbers and nulls in heap layout',
    output: 'a boolean',
    examples: [
      { input: 'isSymmetric([1,2,2,3,4,4,3])', output: 'true' },
      { input: 'isSymmetric([1,2,2,null,3,null,3])', output: 'false' },
    ],
    constraints: ['0 <= tree.length <= 10000'],
    functionName: 'isSymmetric',
    starterCode: code`
function isSymmetric(tree) {
  // node i has children 2*i+1 and 2*i+2
}
`,
    hints: [
      'Compare the left subtree with the right subtree as mirrors.',
      'Two nodes mirror each other if their values are equal, a.left mirrors b.right, and a.right mirrors b.left.',
      'Treat out-of-range indices and nulls as empty; two empties match, one empty does not.',
    ],
    approach: 'Recursive mirror comparison of the two root subtrees.',
    solutionCode: code`
function isSymmetric(tree) {
  const get = (i) => (i < tree.length ? tree[i] : null);
  const mirror = (a, b) => {
    const x = get(a);
    const y = get(b);
    if (x === null && y === null) return true;
    if (x === null || y === null || x !== y) return false;
    return mirror(2 * a + 1, 2 * b + 2) && mirror(2 * a + 2, 2 * b + 1);
  };
  if (tree.length === 0) return true;
  return mirror(1, 2);
}
`,
    explanation: 'The root is always symmetric with itself, so we compare its two subtrees. At each pair the outer children are compared with each other, and so are the inner children.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    tests: [
      test([[1, 2, 2, 3, 4, 4, 3]], true),
      test([[1, 2, 2, null, 3, null, 3]], false),
      test([[]], true),
      test([[1]], true, { hidden: true }),
      test([[1, 2, 3]], false, { hidden: true }),
    ],
    tags: ['tree', 'recursion', 'dfs'],
  }),

  q({
    id: 'dsa-bst-lca',
    topic: 'dsa/trees',
    difficulty: 'medium',
    title: 'Lowest common ancestor in a BST',
    statement: 'A binary search tree is given as a heap-layout array (children of index i at 2i+1 and 2i+2, `null` for missing nodes). Write `lowestCommonAncestor(tree, p, q)` that returns the value of the lowest node that has both p and q as descendants (a node may be a descendant of itself). Both values exist in the tree.',
    input: 'tree, a BST in heap layout; p and q, values present in the tree',
    output: 'the value of the lowest common ancestor',
    examples: [
      { input: 'lowestCommonAncestor([6,2,8,0,4,7,9,null,null,3,5], 2, 8)', output: '6' },
      { input: 'lowestCommonAncestor([6,2,8,0,4,7,9,null,null,3,5], 2, 4)', output: '2', note: 'a node can be its own ancestor' },
    ],
    constraints: ['2 <= tree.length <= 10000', 'All values are unique', 'p and q exist in the tree'],
    functionName: 'lowestCommonAncestor',
    starterCode: code`
function lowestCommonAncestor(tree, p, q) {
  // node i has children 2*i+1 and 2*i+2
}
`,
    hints: [
      'Use the BST property: left values are smaller, right values are larger.',
      'Start at the root. If both p and q are smaller than the node, go left; if both are larger, go right.',
      'The first node where they split (or equal one of them) is the answer.',
    ],
    approach: 'Walk down from the root until p and q fall on different sides.',
    solutionCode: code`
function lowestCommonAncestor(tree, p, q) {
  let i = 0;
  while (i < tree.length && tree[i] !== null) {
    const v = tree[i];
    if (p < v && q < v) i = 2 * i + 1;
    else if (p > v && q > v) i = 2 * i + 2;
    else return v;
  }
  return null;
}
`,
    explanation: 'While both values lie on the same side of the current node, the LCA must be on that side. Once they diverge, or one equals the node, the current node is the lowest shared ancestor.',
    timeComplexity: 'O(h)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8], 6),
      test([[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4], 2),
      test([[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 3, 5], 4),
      test([[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 7, 9], 8, { hidden: true }),
      test([[2, 1], 2, 1], 2, { hidden: true }),
    ],
    tags: ['tree', 'bst'],
  }),
];

module.exports = { questions };
