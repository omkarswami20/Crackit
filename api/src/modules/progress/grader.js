const { Worker } = require('node:worker_threads');

// Server-side grading of user code. The code never runs on the main thread:
// it runs inside a worker thread (killed after a hard timeout, memory capped,
// empty environment) and inside a vm context with string code generation
// disabled, which blocks the usual constructor.constructor("return process") escape.
// For a public production service, run this in a container or microVM as well.

const WORKER_SOURCE = `
const { parentPort, workerData } = require('node:worker_threads');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const { code, functionName, tests, perTestMs } = workerData;
const results = [];

for (const test of tests) {
  try {
    const context = vm.createContext(
      { __args: JSON.parse(JSON.stringify(test.input)) },
      { codeGeneration: { strings: false, wasm: false } }
    );
    vm.runInContext(code, context, { timeout: perTestMs });
    const json = vm.runInContext(
      'JSON.stringify({ value: ' + functionName + '(...__args) })',
      context,
      { timeout: perTestMs }
    );
    const actual = JSON.parse(json).value;
    let passed = true;
    try { assert.deepStrictEqual(actual, test.expected); } catch { passed = false; }
    results.push({ passed, actual: passed ? undefined : actual });
  } catch (error) {
    results.push({ passed: false, error: String(error && error.message || error).slice(0, 200) });
  }
}
parentPort.postMessage(results);
`;

function runInWorker({ code, functionName, tests, perTestMs = 1000, totalMs = 8000 }) {
  return new Promise((resolve) => {
    const worker = new Worker(WORKER_SOURCE, {
      eval: true,
      env: {},
      resourceLimits: { maxOldGenerationSizeMb: 64, maxYoungGenerationSizeMb: 16, stackSizeMb: 2 },
      workerData: { code, functionName, tests, perTestMs },
    });
    let done = false;
    const finish = (value) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      worker.terminate();
      resolve(value);
    };
    const timer = setTimeout(() => finish({ timedOut: true }), totalMs);
    worker.once('message', (results) => finish({ results }));
    worker.once('error', (error) => finish({ crashed: true, message: error.message }));
    worker.once('exit', () => finish({ crashed: true }));
  });
}

// tests: [{ input, expected, hidden }]. Returns a result that never exposes hidden test data.
async function gradeSubmission({ code, functionName, tests, ...limits }) {
  const run = await runInWorker({ code, functionName, tests, ...limits });

  if (run.timedOut || run.crashed) {
    return {
      passed: false,
      total: tests.length,
      passedCount: 0,
      error: run.timedOut ? 'Time limit exceeded (possible infinite loop).' : 'Your code crashed or ran out of memory.',
      cases: [],
    };
  }

  const cases = tests.map((test, index) => {
    const result = run.results[index];
    if (test.hidden) return { hidden: true, passed: result.passed };
    return {
      hidden: false,
      passed: result.passed,
      input: test.input,
      expected: test.expected,
      actual: result.actual,
      error: result.error,
    };
  });
  const passedCount = cases.filter((c) => c.passed).length;
  return { passed: passedCount === tests.length, total: tests.length, passedCount, cases };
}

module.exports = { gradeSubmission };
