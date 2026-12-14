import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';
import { Progress, Submission } from './models.js';

test('submission records validate and retain case results', () => {
  const progress = new Progress({
    userId: new mongoose.Types.ObjectId(),
    submissions: [{
      problemId: 1,
      problemTitle: 'Two Sum',
      language: 'Java',
      code: 'class Solution {}',
      status: 'Wrong Answer',
      runtime: '4 ms',
      memory: '42 MB',
      passedTests: 1,
      totalTests: 2,
      testResults: [
        { index: 1, passed: false, input: 'nums = [2,7], target = 9', expected: '[0,1]', actual: '[0,0]' },
        { index: 2, passed: true },
      ],
    }],
  });

  assert.equal(progress.validateSync(), undefined);
  assert.deepEqual(progress.submissions[0].testResults.map((item) => item.passed), [false, true]);
  assert.equal(progress.submissions[0].runtime, '4 ms');
  assert.equal(progress.submissions[0].passedTests, 1);
});

test('submission history stores each attempt as a separate document', () => {
  const userId = new mongoose.Types.ObjectId();
  const attempts = Array.from({ length: 60 }, (_, index) => new Submission({
    userId,
    problemId: 1,
    problemTitle: 'Two Sum',
    language: 'Java',
    code: `class Solution { // attempt ${index} }`,
    status: index === 59 ? 'Accepted' : 'Wrong Answer',
    runtime: '4 ms',
    memory: '42 MB',
    passedTests: index === 59 ? 3 : 1,
    totalTests: 3,
  }));

  assert.equal(attempts.every((submission) => submission.validateSync() === undefined), true);
  assert.equal(attempts.length, 60);
  assert.equal(attempts[0].userId.toString(), attempts[59].userId.toString());
  assert.equal(attempts[59].totalTests, 3);
});
