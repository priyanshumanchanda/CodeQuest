import assert from 'node:assert/strict';
import test from 'node:test';
import { runLeetCode } from './leetcode.js';

test('builds a typed, problem-specific harness for every Java and C++ challenge', async () => {
  for (let problemId = 1; problemId <= 50; problemId += 1) {
    for (const language of ['Java', 'C++']) {
      const marker = `// user-solution-${problemId}-${language}`;
      let generated;
      const result = await runLeetCode(
        problemId,
        language,
        marker,
        'submit',
        async ({ code }) => {
          generated = code;
          return {
            status: 'Compilation Error',
            stdout: '',
            stderr: '',
            compileOutput: 'mock compile result',
            runtime: '—',
            memory: '—',
          };
        },
      );

      assert.equal(result.status, 'Compilation Error');
      assert.equal(result.passedTests, 0);
      assert.ok(result.totalTests > 0);
      assert.ok(generated.includes(marker), `problem ${problemId} did not include user code`);
      assert.ok(
        generated.includes('emit(1,') || generated.includes('emitRaw(1,'),
        `problem ${problemId} did not generate hidden test cases`,
      );
    }
  }
});

test('compares judge output to expected cases and keeps submit expectations private', async () => {
  const runner = async () => ({
    status: 'Finished',
    stdout: 'CQ_RESULT:0:[0,1]\nCQ_RESULT:1:[1,2]\nCQ_RESULT:2:[0,1]\n',
    stderr: '',
    compileOutput: '',
    runtime: '1 ms',
    memory: '1 MB',
  });

  test('hides harness markers and JVM thread warnings from displayed output', async () => {
    const result = await runLeetCode(
      1,
      'Java',
      'class Solution {}',
      'run',
      async () => ({
        status: 'Finished',
        stdout: '[0.027s][warning][os,thread] Failed to start thread "Unknown thread"\nCQ_RESULT:0:[0,1]\nuser debug output\n',
        stderr: '',
        compileOutput: '',
        runtime: '1 ms',
        memory: '1 MB',
      }),
    );
    assert.equal(result.status, 'Accepted');
    assert.equal(result.stdout, 'user debug output');
  });
  const accepted = await runLeetCode(1, 'Java', 'class Solution {}', 'submit', runner);
  assert.equal(accepted.status, 'Accepted');
  assert.equal(accepted.cases.length, 3);
  assert.equal(accepted.passedTests, 3);
  assert.equal(accepted.totalTests, 3);
  assert.ok(accepted.cases.every((item) => item.passed));
  assert.ok('expected' in accepted.cases[0] && 'input' in accepted.cases[0]);
  assert.ok(accepted.cases.slice(1).every((item) => !('expected' in item) && !('input' in item)));

  const wrongAnswer = await runLeetCode(
    1,
    'Java',
    'class Solution {}',
    'run',
    async () => ({ ...await runner(), stdout: 'CQ_RESULT:0:[0,0]\n' }),
  );
  assert.equal(wrongAnswer.status, 'Wrong Answer');
  assert.equal(wrongAnswer.passedTests, 0);
  assert.equal(wrongAnswer.totalTests, 1);
  assert.equal(wrongAnswer.cases[0].passed, false);
  assert.deepEqual(wrongAnswer.cases[0].expected, [0, 1]);
});
