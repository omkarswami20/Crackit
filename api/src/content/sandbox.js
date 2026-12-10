const vm = require('node:vm');
const assert = require('node:assert/strict');

// Runs one function call inside an isolated VM context with a time limit.
// Used only by the seed validator to prove that shipped solutions really pass
// their own test cases. User submissions are graded by modules/progress/grader.js.
function callFunction(code, functionName, args, timeoutMs = 1000) {
  // Same pattern as the server grader: null-prototype global, no string code generation,
  // arguments parsed inside the context so no host object enters it.
  const context = vm.createContext(Object.create(null), { codeGeneration: { strings: false, wasm: false } });
  vm.runInContext(`var __args = JSON.parse(${JSON.stringify(JSON.stringify(args))});`, context, { timeout: timeoutMs });
  vm.runInContext(code, context, { timeout: timeoutMs });
  const json = vm.runInContext(
    `JSON.stringify({ value: ${functionName}(...__args) })`,
    context,
    { timeout: timeoutMs }
  );
  return JSON.parse(json).value; // undefined results come back as undefined
}

function sameValue(actual, expected) {
  try {
    assert.deepStrictEqual(actual, expected);
    return true;
  } catch {
    return false;
  }
}

// Returns a list of failure descriptions (empty when every test passes).
function runTestCases({ code, functionName, tests, timeoutMs }) {
  const failures = [];
  tests.forEach((test, index) => {
    try {
      const actual = callFunction(code, functionName, test.input, timeoutMs);
      if (!sameValue(actual, test.expected)) {
        failures.push(
          `test ${index + 1}: input ${JSON.stringify(test.input)} expected ${JSON.stringify(
            test.expected
          )} but got ${JSON.stringify(actual)}`
        );
      }
    } catch (error) {
      failures.push(`test ${index + 1}: threw ${error.message}`);
    }
  });
  return failures;
}

module.exports = { callFunction, runTestCases };
