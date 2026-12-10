const { Worker } = require('node:worker_threads');

// Server-side grading of user code. The code never runs on the main thread:
// it runs inside a worker thread (killed after a hard timeout, memory capped,
// empty environment) and inside a vm context that has a null-prototype global and
// string code generation disabled. Arguments are passed as a JSON string and parsed
// inside the context, so no host-realm object can be reached from user code.
// node:vm is NOT a hard security boundary. For a public service, also run this worker
// in a container with no network and no secrets.

// Strict mode matters: in a strict caller, a sloppy user function sees `arguments.callee.caller`
// as null, so a thrown object with a getter cannot climb back into this host code.
const WORKER_SOURCE = `
'use strict';
const { parentPort, workerData } = require('node:worker_threads');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const { code, functionName, tests, perTestMs } = workerData;
const OPTIONS = { codeGeneration: { strings: false, wasm: false } };
const results = [];

if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(functionName)) throw new Error('bad function name');

// Runs inside the VM, so JSON.parse, the arguments and the result all belong to the VM realm.
const RUNNER =
  '(function () {' +
  '  try {' +
  '    return JSON.stringify({ ok: true, value: ' + functionName + '.apply(undefined, __args) });' +
  '  } catch (e) {' +
  '    return JSON.stringify({ ok: false, error: String(e && e.message) });' +
  '  }' +
  '})()';

for (const test of tests) {
  try {
    // A null-prototype sandbox means the VM global has no host Object.prototype behind it,
    // and the arguments enter as a string and are parsed INSIDE, so no host object enters the VM.
    const context = vm.createContext(Object.create(null), OPTIONS);
    vm.runInContext('var __args = JSON.parse(' + JSON.stringify(JSON.stringify(test.input)) + ');', context, { timeout: perTestMs });
    vm.runInContext(code, context, { timeout: perTestMs });
    const json = vm.runInContext(RUNNER, context, { timeout: perTestMs });
    if (typeof json !== 'string') {
      results.push({ passed: false, error: 'Your code returned an unreadable result.' });
      continue;
    }
    const outcome = JSON.parse(json);
    if (!outcome.ok) {
      results.push({ passed: false, error: outcome.error.slice(0, 200) });
      continue;
    }
    let passed = true;
    try { assert.deepStrictEqual(outcome.value, test.expected); } catch { passed = false; }
    results.push({ passed, actual: passed ? undefined : outcome.value });
  } catch (error) {
    let message = 'Your code could not run.';
    try { if (typeof error.message === 'string') message = error.message.slice(0, 200); } catch { /* hostile getter */ }
    results.push({ passed: false, error: message });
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
