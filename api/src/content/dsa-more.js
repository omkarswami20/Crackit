const { code, test, coding } = require('./helpers');

const q = (o) => coding({ ...o, tags: o.tags || [] });

const questions = [
  // ---------------- stack and queue ----------------
  q({
    id: 'dsa-valid-parentheses',
    topic: 'dsa/stack-and-queue',
    difficulty: 'easy',
    title: 'Valid parentheses',
    statement: 'Write `isValid(s)` that checks a string made only of the characters `()[]{}`. It is valid if every opening bracket is closed by the same type of bracket, and brackets close in the correct order.',
    input: 's, a string of bracket characters',
    output: 'true if the string is valid, otherwise false',
    examples: [
      { input: 'isValid("()[]{}")', output: 'true' },
      { input: 'isValid("([)]")', output: 'false', note: 'the square bracket closes before the round one that was opened after it' },
    ],
    constraints: ['1 <= s.length <= 10000', 's contains only ()[]{}'],
    functionName: 'isValid',
    starterCode: code`
function isValid(s) {
  // your code here
}
`,
    hints: [
      'The most recently opened bracket must be the first one to close. Which data structure gives you last in, first out?',
      'Push every opening bracket. When you see a closing bracket, compare it with the top of the stack.',
      'At the end the stack must be empty. Also handle a closing bracket arriving when the stack is already empty.',
    ],
    approach: 'Use a stack. Push openers, pop and match on closers, and require an empty stack at the end.',
    solutionCode: code`
function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if (pairs[ch] === undefined) {
      stack.push(ch);
    } else if (stack.pop() !== pairs[ch]) {
      return false;
    }
  }
  return stack.length === 0;
}
`,
    explanation: 'The stack remembers the openers we still owe a closer to. A closer must match the latest opener, which is the top of the stack. If the stack is empty pop returns undefined, which never matches, so we return false. Leftover openers mean the string is invalid.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    tests: [
      test(['()'], true),
      test(['()[]{}'], true),
      test(['(]'], false),
      test(['([)]'], false, { hidden: true }),
      test(['{[]}'], true, { hidden: true }),
      test(['('], false, { hidden: true }),
      test([']'], false, { hidden: true }),
    ],
    tags: ['stack', 'string'],
  }),

  q({
    id: 'dsa-daily-temperatures',
    topic: 'dsa/stack-and-queue',
    difficulty: 'medium',
    title: 'Daily temperatures',
    statement: 'Write `dailyTemperatures(temps)` that returns an array where each position holds the number of days you must wait after that day to get a warmer temperature. If there is no warmer day in the future, use 0.',
    input: 'temps, an array of integers',
    output: 'an array of the same length with the waiting days',
    examples: [
      { input: 'dailyTemperatures([73,74,75,71,69,72,76,73])', output: '[1,1,4,2,1,1,0,0]' },
      { input: 'dailyTemperatures([30,60,90])', output: '[1,1,0]' },
    ],
    constraints: ['1 <= temps.length <= 100000', '30 <= temps[i] <= 100'],
    functionName: 'dailyTemperatures',
    starterCode: code`
function dailyTemperatures(temps) {
  // your code here
}
`,
    hints: [
      'A brute force that scans ahead for every day is O(n squared). Can you remember the days that are still waiting for a warmer one?',
      'Keep a stack of indexes whose temperatures are still waiting. Their temperatures only ever go down from bottom to top.',
      'When today is warmer than the temperature at the top index, pop it and record today minus that index. Repeat, then push today.',
    ],
    approach: 'Monotonic decreasing stack of indexes. Each warmer day resolves every colder day waiting on the stack.',
    solutionCode: code`
function dailyTemperatures(temps) {
  const result = new Array(temps.length).fill(0);
  const stack = [];
  for (let i = 0; i < temps.length; i++) {
    while (stack.length && temps[i] > temps[stack[stack.length - 1]]) {
      const prev = stack.pop();
      result[prev] = i - prev;
    }
    stack.push(i);
  }
  return result;
}
`,
    explanation: 'Each index is pushed once and popped at most once, so the total work is linear. The first day that is warmer than a waiting day is exactly the answer for that day. Days left on the stack at the end never found a warmer day, so they keep 0.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    tests: [
      test([[73, 74, 75, 71, 69, 72, 76, 73]], [1, 1, 4, 2, 1, 1, 0, 0]),
      test([[30, 40, 50, 60]], [1, 1, 1, 0]),
      test([[30, 60, 90]], [1, 1, 0]),
      test([[90, 80, 70]], [0, 0, 0], { hidden: true }),
      test([[50]], [0], { hidden: true }),
      test([[70, 70, 71]], [2, 1, 0], { hidden: true }),
    ],
    tags: ['stack', 'monotonic-stack', 'array'],
  }),

  q({
    id: 'dsa-queue-using-stacks',
    topic: 'dsa/stack-and-queue',
    difficulty: 'easy',
    title: 'Queue using two stacks',
    statement: 'Build a first-in, first-out queue using only two stacks (plain arrays used with push and pop only). Write `runQueue(ops)` that runs a list of operations and returns the results of every operation except push, in order. Operations are `["push", x]`, `["pop"]` (remove and return the front), `["peek"]` (return the front without removing) and `["empty"]` (true or false).',
    input: 'ops, an array of operations as described above',
    output: 'an array with one result for each pop, peek and empty operation',
    examples: [
      { input: 'runQueue([["push",1],["push",2],["peek"],["pop"],["empty"]])', output: '[1,1,false]' },
      { input: 'runQueue([["push",1],["pop"],["empty"]])', output: '[1,true]' },
    ],
    constraints: ['1 <= ops.length <= 1000', 'pop and peek are only called when the queue is not empty'],
    functionName: 'runQueue',
    starterCode: code`
function runQueue(ops) {
  // your code here
}
`,
    hints: [
      'One stack receives new items. A second stack is used for removing items from the front.',
      'Moving every item from the first stack to the second reverses their order, so the oldest item ends up on top.',
      'Only move items when the second stack is empty. Then each item moves at most once.',
    ],
    approach: 'Use an input stack and an output stack. Refill the output stack from the input stack only when it is empty.',
    solutionCode: code`
function runQueue(ops) {
  const input = [];
  const output = [];
  const shift = () => {
    if (output.length === 0) {
      while (input.length) output.push(input.pop());
    }
  };
  const results = [];
  for (const op of ops) {
    if (op[0] === 'push') {
      input.push(op[1]);
    } else if (op[0] === 'pop') {
      shift();
      results.push(output.pop());
    } else if (op[0] === 'peek') {
      shift();
      results.push(output[output.length - 1]);
    } else {
      results.push(input.length === 0 && output.length === 0);
    }
  }
  return results;
}
`,
    explanation: 'Pouring one stack into another reverses it, which turns last-in-first-out into first-in-first-out. We only pour when the output stack is empty, so the order is never broken and every item is moved at most once. That makes each operation O(1) on average.',
    timeComplexity: 'O(1) amortized per operation',
    spaceComplexity: 'O(n)',
    tests: [
      test([[['push', 1], ['push', 2], ['peek'], ['pop'], ['empty']]], [1, 1, false]),
      test([[['push', 1], ['pop'], ['empty']]], [1, true]),
      test([[['push', 1], ['push', 2], ['pop'], ['push', 3], ['pop'], ['pop'], ['empty']]], [1, 2, 3, true]),
      test([[['empty']]], [true], { hidden: true }),
      test([[['push', 5], ['push', 6], ['peek'], ['peek'], ['pop'], ['peek']]], [5, 5, 5, 6], { hidden: true }),
    ],
    tags: ['stack', 'queue', 'design'],
  }),

  // ---------------- linked lists ----------------
  q({
    id: 'dsa-reverse-linked-list',
    topic: 'dsa/linked-lists',
    difficulty: 'easy',
    title: 'Reverse a linked list',
    statement: 'A singly linked list is given as an array of its values, from head to tail. Write `reverseList(values)` that reverses the list and returns the values of the new list as an array. For practice, build real nodes with `{ val, next }` and reverse the pointers, then read the values back into an array.',
    input: 'values, an array of integers (the list from head to tail, may be empty)',
    output: 'an array with the values of the reversed list',
    examples: [
      { input: 'reverseList([1,2,3,4,5])', output: '[5,4,3,2,1]' },
      { input: 'reverseList([])', output: '[]' },
    ],
    constraints: ['0 <= values.length <= 5000'],
    functionName: 'reverseList',
    starterCode: code`
function reverseList(values) {
  // your code here
}
`,
    hints: [
      'Walk through the list once and flip each next pointer so it points backwards.',
      'Keep two pointers: prev (starts as null) and current (starts at the head).',
      'Before changing current.next, save the old next node, or you will lose the rest of the list.',
    ],
    approach: 'Iterative pointer reversal with prev, current and a saved next.',
    solutionCode: code`
function reverseList(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) {
    head = { val: values[i], next: head };
  }
  let prev = null;
  let current = head;
  while (current) {
    const next = current.next;
    current.next = prev;
    prev = current;
    current = next;
  }
  const result = [];
  for (let node = prev; node; node = node.next) result.push(node.val);
  return result;
}
`,
    explanation: 'At each node we save the next node, point the current node backwards at prev, then step forward. When current becomes null, prev is the new head. The first loop only builds the nodes from the array and the last loop reads them back.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) for the reversal itself',
    tests: [
      test([[1, 2, 3, 4, 5]], [5, 4, 3, 2, 1]),
      test([[1, 2]], [2, 1]),
      test([[]], []),
      test([[7]], [7], { hidden: true }),
      test([[1, 1, 2]], [2, 1, 1], { hidden: true }),
    ],
    tags: ['linked-list', 'pointers'],
  }),

  q({
    id: 'dsa-merge-two-sorted-lists',
    topic: 'dsa/linked-lists',
    difficulty: 'easy',
    title: 'Merge two sorted lists',
    statement: 'Two sorted singly linked lists are given as arrays of values (head to tail, ascending). Write `mergeTwoLists(l1, l2)` that merges them into one sorted list by splicing nodes together, and returns the values of the merged list as an array. Build real `{ val, next }` nodes if you want the practice.',
    input: 'l1 and l2, sorted arrays of integers (either may be empty)',
    output: 'a sorted array containing all values from both lists',
    examples: [
      { input: 'mergeTwoLists([1,2,4], [1,3,4])', output: '[1,1,2,3,4,4]' },
      { input: 'mergeTwoLists([], [0])', output: '[0]' },
    ],
    constraints: ['0 <= l1.length, l2.length <= 5000', 'both arrays are sorted in non-decreasing order'],
    functionName: 'mergeTwoLists',
    starterCode: code`
function mergeTwoLists(l1, l2) {
  // your code here
}
`,
    hints: [
      'This is the merge step of merge sort. Compare the front of each list and take the smaller one.',
      'A dummy head node saves you from special-casing the first node of the result.',
      'When one list runs out, attach the rest of the other list directly.',
    ],
    approach: 'Dummy head and a tail pointer. Repeatedly attach the smaller front node, then attach whichever list remains.',
    solutionCode: code`
function mergeTwoLists(l1, l2) {
  const build = (values) => {
    let head = null;
    for (let i = values.length - 1; i >= 0; i--) head = { val: values[i], next: head };
    return head;
  };
  let a = build(l1);
  let b = build(l2);
  const dummy = { val: 0, next: null };
  let tail = dummy;
  while (a && b) {
    if (a.val <= b.val) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
  }
  tail.next = a || b;
  const result = [];
  for (let node = dummy.next; node; node = node.next) result.push(node.val);
  return result;
}
`,
    explanation: 'Because both lists are already sorted, the smallest remaining value is always at the front of one of them. We keep taking it and moving the tail forward. When one list is empty, the other is already sorted, so we link it in one step.',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(1) extra for the merge itself',
    tests: [
      test([[1, 2, 4], [1, 3, 4]], [1, 1, 2, 3, 4, 4]),
      test([[], []], []),
      test([[], [0]], [0]),
      test([[5], [1, 2, 3]], [1, 2, 3, 5], { hidden: true }),
      test([[1, 3, 5], [2, 4, 6]], [1, 2, 3, 4, 5, 6], { hidden: true }),
    ],
    tags: ['linked-list', 'merge', 'two-pointers'],
  }),

  q({
    id: 'dsa-linked-list-cycle',
    topic: 'dsa/linked-lists',
    difficulty: 'easy',
    title: 'Detect a cycle in a linked list',
    statement: 'A singly linked list is described by an array `values` (head to tail) and an integer `pos`. The tail node points back to the node at index `pos`. If `pos` is -1, the tail points to nothing and there is no cycle. Write `hasCycle(values, pos)` that returns true if the list has a cycle. Build real `{ val, next }` nodes from the array, connect the tail as described, then detect the cycle without using extra memory.',
    input: 'values, an array of integers; pos, the index the tail links back to, or -1',
    output: 'true if the list has a cycle, otherwise false',
    examples: [
      { input: 'hasCycle([3,2,0,-4], 1)', output: 'true', note: 'the tail points back to the node with value 2' },
      { input: 'hasCycle([1,2,3], -1)', output: 'false' },
    ],
    constraints: ['0 <= values.length <= 10000', '-1 <= pos < values.length'],
    functionName: 'hasCycle',
    starterCode: code`
function hasCycle(values, pos) {
  // your code here
}
`,
    hints: [
      'You could store visited nodes in a set, but there is an approach with constant extra memory.',
      'Use two pointers that move at different speeds, one step and two steps at a time.',
      'If there is a cycle, the fast pointer eventually catches the slow one. If the fast pointer reaches null, there is no cycle.',
    ],
    approach: "Floyd's tortoise and hare: slow moves one step, fast moves two. They meet if and only if there is a cycle.",
    solutionCode: code`
function hasCycle(values, pos) {
  const nodes = values.map((val) => ({ val, next: null }));
  for (let i = 0; i + 1 < nodes.length; i++) nodes[i].next = nodes[i + 1];
  if (nodes.length && pos >= 0) nodes[nodes.length - 1].next = nodes[pos];
  let slow = nodes[0] || null;
  let fast = nodes[0] || null;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}
`,
    explanation: 'In a cycle the fast pointer gains one node on the slow pointer each step, so it must land on it eventually. Without a cycle the fast pointer falls off the end. The first part of the function only builds the list from the array.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) for the detection itself',
    tests: [
      test([[3, 2, 0, -4], 1], true),
      test([[1, 2], 0], true),
      test([[1], -1], false),
      test([[1, 2, 3], -1], false),
      test([[1], 0], true, { hidden: true }),
      test([[1, 2, 3, 4, 5], -1], false, { hidden: true }),
      test([[], -1], false, { hidden: true }),
    ],
    tags: ['linked-list', 'two-pointers', 'floyd'],
  }),

  // ---------------- binary search ----------------
  q({
    id: 'dsa-binary-search',
    topic: 'dsa/binary-search',
    difficulty: 'easy',
    title: 'Binary search',
    statement: 'Write `search(nums, target)` that finds `target` in a sorted array of distinct integers and returns its index, or -1 if it is not there. It must run in O(log n) time.',
    input: 'nums, a sorted array of distinct integers; target, an integer',
    output: 'the index of target, or -1',
    examples: [
      { input: 'search([-1,0,3,5,9,12], 9)', output: '4' },
      { input: 'search([-1,0,3,5,9,12], 2)', output: '-1' },
    ],
    constraints: ['1 <= nums.length <= 100000', 'nums is sorted in ascending order with no duplicates'],
    functionName: 'search',
    starterCode: code`
function search(nums, target) {
  // your code here
}
`,
    hints: [
      'Keep a low and a high index that bound the part of the array where the target could still be.',
      'Look at the middle element. If it is too small, the target must be on the right; if too big, on the left.',
      'Loop while low <= high, and move low or high past mid so the range always shrinks.',
    ],
    approach: 'Halve the search range each step by comparing the middle element with the target.',
    solutionCode: code`
function search(nums, target) {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}
`,
    explanation: 'Because the array is sorted, comparing with the middle tells us which half cannot contain the target, so we throw it away. The range halves each time, which gives O(log n). Using mid + 1 and mid - 1 guarantees progress.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[-1, 0, 3, 5, 9, 12], 9], 4),
      test([[-1, 0, 3, 5, 9, 12], 2], -1),
      test([[5], 5], 0),
      test([[5], 3], -1, { hidden: true }),
      test([[1, 3, 5, 7], 1], 0, { hidden: true }),
      test([[1, 3, 5, 7], 7], 3, { hidden: true }),
    ],
    tags: ['binary-search', 'array'],
  }),

  q({
    id: 'dsa-first-last-position',
    topic: 'dsa/binary-search',
    difficulty: 'medium',
    title: 'First and last position of a value',
    statement: 'Write `searchRange(nums, target)` for a sorted array that may contain duplicates. Return `[first, last]`, the first and last index where `target` appears, or `[-1, -1]` if it is not present. It must run in O(log n) time.',
    input: 'nums, a sorted array of integers; target, an integer',
    output: 'an array [first, last] of indexes, or [-1, -1]',
    examples: [
      { input: 'searchRange([5,7,7,8,8,10], 8)', output: '[3,4]' },
      { input: 'searchRange([5,7,7,8,8,10], 6)', output: '[-1,-1]' },
    ],
    constraints: ['0 <= nums.length <= 100000', 'nums is sorted in non-decreasing order'],
    functionName: 'searchRange',
    starterCode: code`
function searchRange(nums, target) {
  // your code here
}
`,
    hints: [
      'A normal binary search stops at any match. You want the leftmost and the rightmost match.',
      'Run the search twice. When you find the target, remember the index but keep searching one side.',
      'To find the first position keep searching left (high = mid - 1). To find the last, keep searching right (low = mid + 1).',
    ],
    approach: 'Two binary searches: one biased to the left to find the first index, one biased to the right to find the last.',
    solutionCode: code`
function searchRange(nums, target) {
  const find = (goLeft) => {
    let low = 0;
    let high = nums.length - 1;
    let found = -1;
    while (low <= high) {
      const mid = low + Math.floor((high - low) / 2);
      if (nums[mid] === target) {
        found = mid;
        if (goLeft) high = mid - 1;
        else low = mid + 1;
      } else if (nums[mid] < target) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return found;
  };
  return [find(true), find(false)];
}
`,
    explanation: 'When a match is found we record it but continue in one direction, in case there is an earlier or later match. After the loop the last recorded index is the boundary. If the target never appears both searches return -1.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[5, 7, 7, 8, 8, 10], 8], [3, 4]),
      test([[5, 7, 7, 8, 8, 10], 6], [-1, -1]),
      test([[], 0], [-1, -1]),
      test([[1], 1], [0, 0], { hidden: true }),
      test([[2, 2, 2, 2], 2], [0, 3], { hidden: true }),
      test([[1, 2, 3], 3], [2, 2], { hidden: true }),
    ],
    tags: ['binary-search', 'array'],
  }),

  q({
    id: 'dsa-integer-square-root',
    topic: 'dsa/binary-search',
    difficulty: 'easy',
    title: 'Square root, rounded down',
    statement: 'Write `mySqrt(x)` that returns the square root of a non-negative integer, rounded down to the nearest integer. Do not use `Math.sqrt` or the `**` operator.',
    input: 'x, a non-negative integer',
    output: 'the largest integer r such that r * r <= x',
    examples: [
      { input: 'mySqrt(4)', output: '2' },
      { input: 'mySqrt(8)', output: '2', note: 'the square root of 8 is about 2.83, rounded down to 2' },
    ],
    constraints: ['0 <= x <= 2147483647'],
    functionName: 'mySqrt',
    starterCode: code`
function mySqrt(x) {
  // your code here
}
`,
    hints: [
      'The answer is a number between 0 and x. Candidates are ordered, so you can binary search them.',
      'For a guess mid, check whether mid * mid is less than or equal to x.',
      'If it is, mid might be the answer, so remember it and try larger. Otherwise try smaller.',
    ],
    approach: 'Binary search over the answer: find the largest number whose square is at most x.',
    solutionCode: code`
function mySqrt(x) {
  let low = 0;
  let high = x;
  let answer = 0;
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (mid * mid <= x) {
      answer = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return answer;
}
`,
    explanation: 'The condition mid * mid <= x is true for small numbers and false for large ones, so it is a sorted yes/no line and we can binary search for the last yes. Remembering the last mid that worked gives the rounded-down root.',
    timeComplexity: 'O(log x)',
    spaceComplexity: 'O(1)',
    tests: [
      test([4], 2),
      test([8], 2),
      test([0], 0),
      test([1], 1, { hidden: true }),
      test([15], 3, { hidden: true }),
      test([16], 4, { hidden: true }),
      test([2147395599], 46339, { hidden: true }),
    ],
    tags: ['binary-search', 'math'],
  }),

  // ---------------- recursion ----------------
  q({
    id: 'dsa-subsets',
    topic: 'dsa/recursion',
    difficulty: 'medium',
    title: 'Subsets',
    statement: 'Write `subsets(nums)` that returns every subset of an array of distinct integers, including the empty subset. Return them in this exact order: start with `[[]]`, then for each number in turn, add a copy of every existing subset with that number appended at the end. For `[1,2,3]` the result is `[[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]`.',
    input: 'nums, an array of distinct integers',
    output: 'an array of all subsets, in the order described above',
    examples: [
      { input: 'subsets([1,2,3])', output: '[[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]' },
      { input: 'subsets([0])', output: '[[],[0]]' },
    ],
    constraints: ['0 <= nums.length <= 10', 'all numbers are distinct'],
    functionName: 'subsets',
    starterCode: code`
function subsets(nums) {
  // your code here
}
`,
    hints: [
      'For each number you have two choices: leave it out of a subset, or put it in.',
      'Think about how the answer for [1,2] grows into the answer for [1,2,3]: every old subset also appears with 3 added.',
      'Start with [[]] and, for each number, append (existing subset + that number) for every existing subset. Be careful not to loop over the list while you are growing it.',
    ],
    approach: 'Build up the answer: for each number, double the list by adding that number to a copy of every current subset.',
    solutionCode: code`
function subsets(nums) {
  let result = [[]];
  for (const n of nums) {
    const size = result.length;
    for (let i = 0; i < size; i++) {
      result.push([...result[i], n]);
    }
  }
  return result;
}
`,
    explanation: 'Each new number doubles the count of subsets, since every existing subset can either skip it or include it. We take the size before adding so we only extend the old subsets. For n numbers there are 2^n subsets, which is why the time is exponential.',
    timeComplexity: 'O(n * 2^n)',
    spaceComplexity: 'O(n * 2^n) for the output',
    tests: [
      test([[1, 2, 3]], [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]]),
      test([[0]], [[], [0]]),
      test([[]], [[]]),
      test([[3, 1]], [[], [3], [1], [3, 1]], { hidden: true }),
      test([[1, 2]], [[], [1], [2], [1, 2]], { hidden: true }),
    ],
    tags: ['recursion', 'backtracking', 'subsets'],
  }),

  q({
    id: 'dsa-permutations',
    topic: 'dsa/recursion',
    difficulty: 'medium',
    title: 'Permutations',
    statement: 'Write `permute(nums)` that returns all permutations of an array of distinct integers. Return them in this exact order: build each permutation by always trying the unused numbers from left to right by their position in `nums`. For `[1,2,3]` the result is `[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]`.',
    input: 'nums, an array of distinct integers',
    output: 'an array of all permutations, in the order described above',
    examples: [
      { input: 'permute([1,2,3])', output: '[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]' },
      { input: 'permute([0,1])', output: '[[0,1],[1,0]]' },
    ],
    constraints: ['1 <= nums.length <= 6', 'all numbers are distinct'],
    functionName: 'permute',
    starterCode: code`
function permute(nums) {
  // your code here
}
`,
    hints: [
      'Build a permutation one position at a time. At each position, which numbers are still available?',
      'Use recursion: choose an unused number, add it to the current path, recurse, then remove it (backtrack).',
      'When the path length equals nums.length, push a copy of the path into the result.',
    ],
    approach: 'Backtracking with a path and a used array. Loop over indexes in order so the output order is predictable.',
    solutionCode: code`
function permute(nums) {
  const result = [];
  const used = new Array(nums.length).fill(false);
  const path = [];
  function backtrack() {
    if (path.length === nums.length) {
      result.push([...path]);
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      path.push(nums[i]);
      backtrack();
      path.pop();
      used[i] = false;
    }
  }
  backtrack();
  return result;
}
`,
    explanation: 'Each recursive call fills the next position with every number not yet used. After exploring, we undo the choice so the next number can take that spot. A full path is one permutation, and we copy it because the path array keeps changing.',
    timeComplexity: 'O(n * n!)',
    spaceComplexity: 'O(n) recursion depth, plus the output',
    tests: [
      test([[1, 2, 3]], [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]),
      test([[0, 1]], [[0, 1], [1, 0]]),
      test([[1]], [[1]]),
      test([[2, 1]], [[2, 1], [1, 2]], { hidden: true }),
      test([[5, 6]], [[5, 6], [6, 5]], { hidden: true }),
    ],
    tags: ['recursion', 'backtracking', 'permutations'],
  }),

  q({
    id: 'dsa-climbing-stairs',
    topic: 'dsa/recursion',
    difficulty: 'easy',
    title: 'Climbing stairs',
    statement: 'You are climbing a staircase with `n` steps. Each time you can climb 1 or 2 steps. Write `climbStairs(n)` that returns the number of distinct ways to reach the top. Use recursion with memoization.',
    input: 'n, a positive integer',
    output: 'the number of distinct ways to climb n steps',
    examples: [
      { input: 'climbStairs(3)', output: '3', note: '1+1+1, 1+2, 2+1' },
      { input: 'climbStairs(5)', output: '8' },
    ],
    constraints: ['1 <= n <= 45'],
    functionName: 'climbStairs',
    starterCode: code`
function climbStairs(n) {
  // your code here
}
`,
    hints: [
      'To stand on step n, your last move came from step n-1 or step n-2.',
      'So ways(n) = ways(n-1) + ways(n-2). That is the Fibonacci pattern. What are the base cases?',
      'Plain recursion recomputes the same values over and over. Store each answer in a map the first time you compute it.',
    ],
    approach: 'Recursive relation ways(n) = ways(n-1) + ways(n-2) with a memo so each value is computed once.',
    solutionCode: code`
function climbStairs(n) {
  const memo = new Map();
  function ways(k) {
    if (k <= 2) return k;
    if (memo.has(k)) return memo.get(k);
    const value = ways(k - 1) + ways(k - 2);
    memo.set(k, value);
    return value;
  }
  return ways(n);
}
`,
    explanation: 'One step has one way and two steps have two ways. Every larger step is reached from the previous step or the one before, so we add those two counts. The memo turns an exponential recursion into a linear one, because each k is solved only once.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    tests: [
      test([1], 1),
      test([2], 2),
      test([3], 3),
      test([5], 8, { hidden: true }),
      test([10], 89, { hidden: true }),
      test([30], 1346269, { hidden: true }),
      test([45], 1836311903, { hidden: true }),
    ],
    tags: ['recursion', 'memoization', 'dynamic-programming'],
  }),

  // ---------------- graphs ----------------
  q({
    id: 'dsa-number-of-islands',
    topic: 'dsa/graphs',
    difficulty: 'medium',
    title: 'Number of islands',
    statement: 'You are given a grid of 1s (land) and 0s (water). An island is a group of land cells connected up, down, left or right (not diagonally). Write `numIslands(grid)` that returns how many islands there are.',
    input: 'grid, a 2D array of 0 and 1 numbers',
    output: 'the number of islands',
    examples: [
      { input: 'numIslands([[1,1,0,0,0],[1,1,0,0,0],[0,0,1,0,0],[0,0,0,1,1]])', output: '3' },
      { input: 'numIslands([[1,1,1],[0,1,0]])', output: '1' },
    ],
    constraints: ['1 <= rows, columns <= 100', 'each cell is 0 or 1'],
    functionName: 'numIslands',
    starterCode: code`
function numIslands(grid) {
  // your code here
}
`,
    hints: [
      'Treat each land cell as a node connected to its four neighbours. An island is a connected component.',
      'Scan every cell. When you find unvisited land, count one island and then explore the whole island.',
      'Explore with DFS or BFS, and mark cells as visited (for example set them to 0) so you never count them again.',
    ],
    approach: 'Scan the grid; on each unvisited land cell start a DFS that sinks the whole island, and count the starts.',
    solutionCode: code`
function numIslands(grid) {
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  const seen = grid.map((row) => row.map(() => false));
  let count = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1 || seen[r][c]) continue;
      count++;
      const stack = [[r, c]];
      seen[r][c] = true;
      while (stack.length) {
        const [cr, cc] = stack.pop();
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1 && !seen[nr][nc]) {
            seen[nr][nc] = true;
            stack.push([nr, nc]);
          }
        }
      }
    }
  }
  return count;
}
`,
    explanation: 'Every time the scan meets land that has not been visited, it must be a brand new island, because any connected land would already have been visited. The search then marks that whole island. Each cell is visited a constant number of times. This version uses an explicit stack and a separate seen grid so the input is not changed.',
    timeComplexity: 'O(rows * cols)',
    spaceComplexity: 'O(rows * cols)',
    tests: [
      test([[[1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 1]]], 3),
      test([[[1, 1, 1], [0, 1, 0]]], 1),
      test([[[0]]], 0),
      test([[[1]]], 1, { hidden: true }),
      test([[[1, 0, 1], [0, 1, 0], [1, 0, 1]]], 5, { hidden: true }),
      test([[[1, 1, 1, 1, 0], [1, 1, 0, 1, 0], [1, 1, 0, 0, 0], [0, 0, 0, 0, 0]]], 1, { hidden: true }),
    ],
    tags: ['graph', 'dfs', 'grid'],
  }),

  q({
    id: 'dsa-shortest-path-bfs',
    topic: 'dsa/graphs',
    difficulty: 'medium',
    title: 'Shortest path with BFS',
    statement: 'An undirected, unweighted graph is given as an adjacency list: `graph[i]` is the array of nodes connected to node `i`. Write `shortestPath(graph, start, end)` that returns the minimum number of edges on a path from `start` to `end`, or -1 if there is no path.',
    input: 'graph, an array of arrays of neighbours; start and end, node numbers',
    output: 'the fewest edges from start to end, or -1',
    examples: [
      { input: 'shortestPath([[1,2],[0,3],[0,3],[1,2]], 0, 3)', output: '2' },
      { input: 'shortestPath([[1],[0],[3],[2]], 0, 3)', output: '-1', note: 'the two pairs are not connected' },
    ],
    constraints: ['1 <= graph.length <= 1000', 'edges are listed in both directions', '0 <= start, end < graph.length'],
    functionName: 'shortestPath',
    starterCode: code`
function shortestPath(graph, start, end) {
  // your code here
}
`,
    hints: [
      'In an unweighted graph, the first time you reach a node by exploring level by level is the shortest way there.',
      'Use a queue. Start with the start node at distance 0, and keep a visited set.',
      'Take a node from the queue, and for each unvisited neighbour mark it visited and enqueue it with distance + 1. Return as soon as you reach end.',
    ],
    approach: 'Breadth-first search from the start node, tracking the distance of each node.',
    solutionCode: code`
function shortestPath(graph, start, end) {
  if (start === end) return 0;
  const dist = new Array(graph.length).fill(-1);
  dist[start] = 0;
  const queue = [start];
  let head = 0;
  while (head < queue.length) {
    const node = queue[head++];
    for (const next of graph[node]) {
      if (dist[next] !== -1) continue;
      dist[next] = dist[node] + 1;
      if (next === end) return dist[next];
      queue.push(next);
    }
  }
  return -1;
}
`,
    explanation: 'BFS visits nodes in order of distance: all nodes one edge away, then two edges, and so on. So the first time we reach end, we have used the fewest edges. Marking distances when we enqueue stops us from visiting a node twice. If the queue empties, end is unreachable.',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    tests: [
      test([[[1, 2], [0, 3], [0, 3], [1, 2]], 0, 3], 2),
      test([[[1], [0], [3], [2]], 0, 3], -1),
      test([[[1], [0]], 0, 1], 1),
      test([[[1], [0, 2], [1, 3], [2]], 0, 3], 3, { hidden: true }),
      test([[[1, 4], [0, 2], [1, 3], [2, 4], [3, 0]], 0, 3], 2, { hidden: true }),
      test([[[1], [0]], 1, 1], 0, { hidden: true }),
    ],
    tags: ['graph', 'bfs', 'shortest-path'],
  }),

  q({
    id: 'dsa-connected-components',
    topic: 'dsa/graphs',
    difficulty: 'medium',
    title: 'Number of connected components',
    statement: 'There are `n` nodes numbered 0 to n-1 and a list of undirected edges, where each edge is a pair `[a, b]`. Write `countComponents(n, edges)` that returns how many connected components the graph has. A node with no edges is its own component.',
    input: 'n, the number of nodes; edges, an array of [a, b] pairs',
    output: 'the number of connected components',
    examples: [
      { input: 'countComponents(5, [[0,1],[1,2],[3,4]])', output: '2' },
      { input: 'countComponents(4, [])', output: '4' },
    ],
    constraints: ['1 <= n <= 2000', '0 <= edges.length <= 5000', 'edges may repeat'],
    functionName: 'countComponents',
    starterCode: code`
function countComponents(n, edges) {
  // your code here
}
`,
    hints: [
      'First turn the edge list into an adjacency list so you can find the neighbours of any node quickly.',
      'Go through every node. If it has not been visited, you have found a new component.',
      'From that node, run DFS or BFS to mark every node in the same component as visited. Alternatively use union-find.',
    ],
    approach: 'Build an adjacency list, then run a DFS from every unvisited node and count how many searches you start.',
    solutionCode: code`
function countComponents(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  const seen = new Array(n).fill(false);
  let count = 0;
  for (let i = 0; i < n; i++) {
    if (seen[i]) continue;
    count++;
    seen[i] = true;
    const stack = [i];
    while (stack.length) {
      const node = stack.pop();
      for (const next of adj[node]) {
        if (!seen[next]) {
          seen[next] = true;
          stack.push(next);
        }
      }
    }
  }
  return count;
}
`,
    explanation: 'Each search covers exactly one whole component, because it reaches every node connected to its start. So the number of times we need to start a new search equals the number of components. Isolated nodes start a search that ends immediately.',
    timeComplexity: 'O(n + e)',
    spaceComplexity: 'O(n + e)',
    tests: [
      test([5, [[0, 1], [1, 2], [3, 4]]], 2),
      test([5, [[0, 1], [1, 2], [2, 3], [3, 4]]], 1),
      test([4, []], 4),
      test([1, []], 1, { hidden: true }),
      test([6, [[0, 1], [2, 3], [4, 5], [1, 2]]], 2, { hidden: true }),
      test([3, [[0, 1], [1, 0]]], 2, { hidden: true }),
    ],
    tags: ['graph', 'dfs', 'union-find'],
  }),

  // ---------------- sorting ----------------
  q({
    id: 'dsa-insertion-sort',
    topic: 'dsa/sorting',
    difficulty: 'easy',
    title: 'Insertion sort',
    statement: 'Implement insertion sort without using the built-in `sort`. Write `insertionSort(nums)` that sorts an array of integers in ascending order and returns it.',
    input: 'nums, an array of integers (may be empty)',
    output: 'the array sorted in ascending order',
    examples: [
      { input: 'insertionSort([5,2,4,6,1,3])', output: '[1,2,3,4,5,6]' },
      { input: 'insertionSort([3,3,1])', output: '[1,3,3]' },
    ],
    constraints: ['0 <= nums.length <= 5000'],
    functionName: 'insertionSort',
    starterCode: code`
function insertionSort(nums) {
  // your code here
}
`,
    hints: [
      'Imagine sorting playing cards in your hand: the left part is always sorted, and you insert the next card into place.',
      'For each index i, take nums[i] as the key and compare it with the sorted elements on its left.',
      'Shift every larger element one step right, then drop the key into the gap.',
    ],
    approach: 'Grow a sorted prefix. For each element, shift larger sorted elements right and insert it into the gap.',
    solutionCode: code`
function insertionSort(nums) {
  for (let i = 1; i < nums.length; i++) {
    const key = nums[i];
    let j = i - 1;
    while (j >= 0 && nums[j] > key) {
      nums[j + 1] = nums[j];
      j--;
    }
    nums[j + 1] = key;
  }
  return nums;
}
`,
    explanation: 'Before each step the first i elements are sorted. We hold the next value, slide larger values one place to the right, and place the held value in the opening. It is stable and fast on nearly sorted data, but quadratic in the worst case.',
    timeComplexity: 'O(n^2) worst case, O(n) when already sorted',
    spaceComplexity: 'O(1)',
    tests: [
      test([[5, 2, 4, 6, 1, 3]], [1, 2, 3, 4, 5, 6]),
      test([[3, 3, 1]], [1, 3, 3]),
      test([[]], []),
      test([[1]], [1], { hidden: true }),
      test([[-1, 5, -3, 0]], [-3, -1, 0, 5], { hidden: true }),
      test([[1, 2, 3]], [1, 2, 3], { hidden: true }),
    ],
    tags: ['sorting', 'insertion-sort', 'in-place'],
  }),

  q({
    id: 'dsa-merge-intervals',
    topic: 'dsa/sorting',
    difficulty: 'medium',
    title: 'Merge intervals',
    statement: 'Write `mergeIntervals(intervals)` that merges all overlapping intervals and returns the result sorted by start. Intervals that only touch at an end point, like `[1,4]` and `[4,5]`, count as overlapping.',
    input: 'intervals, an array of [start, end] pairs',
    output: 'an array of merged, non-overlapping intervals sorted by start',
    examples: [
      { input: 'mergeIntervals([[1,3],[2,6],[8,10],[15,18]])', output: '[[1,6],[8,10],[15,18]]' },
      { input: 'mergeIntervals([[1,4],[4,5]])', output: '[[1,5]]' },
    ],
    constraints: ['1 <= intervals.length <= 10000', 'start <= end for every interval'],
    functionName: 'mergeIntervals',
    starterCode: code`
function mergeIntervals(intervals) {
  // your code here
}
`,
    hints: [
      'If the intervals are in random order, overlaps are hard to spot. What happens if you sort them first?',
      'After sorting by start, an interval can only overlap with the last interval in your result.',
      'If the new start is <= the last end, extend the last end with max(lastEnd, newEnd). Otherwise push the new interval.',
    ],
    approach: 'Sort by start, then sweep once, extending the last merged interval or starting a new one.',
    solutionCode: code`
function mergeIntervals(intervals) {
  const sorted = intervals.map((pair) => [pair[0], pair[1]]).sort((a, b) => a[0] - b[0]);
  const result = [];
  for (const [start, end] of sorted) {
    const last = result[result.length - 1];
    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      result.push([start, end]);
    }
  }
  return result;
}
`,
    explanation: 'Sorting by start means that once an interval does not overlap the last merged one, no later interval can overlap it either. The max on the end handles an interval that sits completely inside the last one. Sorting dominates the running time.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    tests: [
      test([[[1, 3], [2, 6], [8, 10], [15, 18]]], [[1, 6], [8, 10], [15, 18]]),
      test([[[1, 4], [4, 5]]], [[1, 5]]),
      test([[[1, 4], [2, 3]]], [[1, 4]]),
      test([[[5, 6], [1, 2]]], [[1, 2], [5, 6]], { hidden: true }),
      test([[[1, 4], [0, 0]]], [[0, 0], [1, 4]], { hidden: true }),
      test([[[1, 2]]], [[1, 2]], { hidden: true }),
    ],
    tags: ['sorting', 'intervals', 'array'],
  }),

  q({
    id: 'dsa-sort-colors',
    topic: 'dsa/sorting',
    difficulty: 'medium',
    title: 'Sort colors',
    statement: 'An array contains only the numbers 0, 1 and 2 (think red, white and blue). Write `sortColors(nums)` that sorts it in place so all 0s come first, then 1s, then 2s, and returns the array. Do not use the built-in `sort`, and try to do it in a single pass.',
    input: 'nums, an array containing only 0, 1 and 2',
    output: 'the sorted array',
    examples: [
      { input: 'sortColors([2,0,2,1,1,0])', output: '[0,0,1,1,2,2]' },
      { input: 'sortColors([2,0,1])', output: '[0,1,2]' },
    ],
    constraints: ['1 <= nums.length <= 300', 'nums[i] is 0, 1 or 2'],
    functionName: 'sortColors',
    starterCode: code`
function sortColors(nums) {
  // your code here
}
`,
    hints: [
      'Counting the zeros, ones and twos and rewriting the array works, but needs two passes. Can you do it in one?',
      'Use three pointers: low for the next spot for a 0, high for the next spot for a 2, and i for scanning.',
      'Swap a 0 to the low side and a 2 to the high side. After swapping with high, do not move i, because the swapped-in value has not been checked.',
    ],
    approach: 'Dutch national flag: three pointers partition the array into 0s, 1s and 2s in one pass.',
    solutionCode: code`
function sortColors(nums) {
  let low = 0;
  let i = 0;
  let high = nums.length - 1;
  while (i <= high) {
    if (nums[i] === 0) {
      [nums[low], nums[i]] = [nums[i], nums[low]];
      low++;
      i++;
    } else if (nums[i] === 2) {
      [nums[i], nums[high]] = [nums[high], nums[i]];
      high--;
    } else {
      i++;
    }
  }
  return nums;
}
`,
    explanation: 'Everything before low is 0, everything after high is 2, and everything between low and i is 1. A 0 is swapped to the front and a 2 to the back. After a swap with high the new value at i is unknown, so we check it again. Each element is looked at a constant number of times.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    tests: [
      test([[2, 0, 2, 1, 1, 0]], [0, 0, 1, 1, 2, 2]),
      test([[2, 0, 1]], [0, 1, 2]),
      test([[0]], [0]),
      test([[1, 1, 1]], [1, 1, 1], { hidden: true }),
      test([[2, 2, 0, 0]], [0, 0, 2, 2], { hidden: true }),
      test([[1, 2, 0, 1, 2, 0, 0]], [0, 0, 0, 1, 1, 2, 2], { hidden: true }),
    ],
    tags: ['sorting', 'two-pointers', 'in-place'],
  }),
];

module.exports = { questions };
