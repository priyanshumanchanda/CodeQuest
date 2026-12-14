import assert from 'node:assert/strict';
import test from 'node:test';
import { executeWithJudge0 } from './compiler.js';

test('encodes Java source and stdin and decodes execution output', async () => {
  let request;
  const result = await executeWithJudge0({
    language: 'Java',
    code: 'class Main {}',
    stdin: 'hello',
    env: { JUDGE0_API_URL: 'https://judge0.example.test' },
    fetchImpl: async (url, options) => {
      request = { url, options };
      return {
        ok: true,
        status: 200,
        json: async () => ({
          status: { id: 3, description: 'Accepted' },
          stdout: Buffer.from('hello\n').toString('base64'),
          stderr: null,
          compile_output: null,
          time: '0.012',
          memory: 2048,
        }),
      };
    },
  });

  const payload = JSON.parse(request.options.body);
  assert.equal(request.url, 'https://judge0.example.test/submissions?base64_encoded=true&wait=true');
  assert.equal(payload.language_id, 91);
  assert.equal(payload.max_processes_and_or_threads, 60);
  assert.equal(Buffer.from(payload.source_code, 'base64').toString('utf8'), 'class Main {}');
  assert.equal(Buffer.from(payload.stdin, 'base64').toString('utf8'), 'hello');
  assert.equal(result.status, 'Finished');
  assert.equal(result.stdout, 'hello\n');
  assert.equal(result.runtime, '12 ms');
  assert.equal(result.memory, '2.0 MB');
});

test('maps C++ to Judge0 language 105', async () => {
  let languageId;
  await executeWithJudge0({
    language: 'C++',
    code: 'int main() {}',
    env: { JUDGE0_API_URL: 'https://judge0.example.test' },
    fetchImpl: async (_url, options) => {
      languageId = JSON.parse(options.body).language_id;
      return {
        ok: true,
        status: 200,
        json: async () => ({ status: { id: 6, description: 'Compilation Error' } }),
      };
    },
  });
  assert.equal(languageId, 105);
});

test('preserves zero runtime and memory measurements', async () => {
  const result = await executeWithJudge0({
    language: 'Java',
    code: 'class Main {}',
    env: { JUDGE0_API_URL: 'https://judge0.example.test' },
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: { id: 3, description: 'Accepted' },
        time: '0',
        memory: 0,
      }),
    }),
  });

  assert.equal(result.runtime, '0 ms');
  assert.equal(result.memory, '0.0 MB');
});

test('rejects unsupported languages before contacting Judge0', async () => {
  let requested = false;
  await assert.rejects(
    executeWithJudge0({
      language: 'Python',
      code: 'print(1)',
      fetchImpl: async () => {
        requested = true;
      },
    }),
    /Choose Java or C\+\+/,
  );
  assert.equal(requested, false);
});

test('rejects non-successful compiler responses', async () => {
  await assert.rejects(
    executeWithJudge0({
      language: 'C++',
      code: 'int main() {}',
      env: { JUDGE0_API_URL: 'https://judge0.example.test' },
      fetchImpl: async () => ({
        ok: false,
        status: 429,
        json: async () => ({ message: 'rate limited' }),
      }),
    }),
    /Compiler service request failed \(429\): rate limited/,
  );
});

test('reports Judge0 connection failures with actionable configuration guidance', async () => {
  await assert.rejects(
    executeWithJudge0({
      language: 'Java',
      code: 'class Main {}',
      env: { JUDGE0_API_URL: 'https://judge0.example.test' },
      fetchImpl: async () => {
        throw new TypeError('network unavailable');
      },
    }),
    /Judge0 the request could not connect\. Check JUDGE0_API_URL and network access\./,
  );
});
