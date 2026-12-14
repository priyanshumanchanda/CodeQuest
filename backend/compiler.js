const LANGUAGE_IDS = {
  Java: 91,
  'C++': 105,
};

const OUTPUT_LIMIT = 20_000;

function decodeOutput(value) {
  if (typeof value !== 'string' || !value) {
    return '';
  }
  return Buffer.from(value, 'base64').toString('utf8').slice(0, OUTPUT_LIMIT);
}

export async function executeWithJudge0({
  language,
  code,
  stdin = '',
  env = process.env,
  fetchImpl = fetch,
}) {
  const languageId = LANGUAGE_IDS[language];
  if (!languageId) {
    throw new Error('Choose Java or C++.');
  }

  const baseUrl = (env.JUDGE0_API_URL || 'https://ce.judge0.com').replace(/\/+$/, '');
  const parsedUrl = new URL(baseUrl);
  if (parsedUrl.protocol !== 'https:' &&
      !['localhost', '127.0.0.1'].includes(parsedUrl.hostname)) {
    throw new Error('JUDGE0_API_URL must use HTTPS, except for a local self-hosted service.');
  }

  const headers = { 'Content-Type': 'application/json' };
  if (env.JUDGE0_API_KEY) {
    headers['X-RapidAPI-Key'] = env.JUDGE0_API_KEY;
    headers['X-RapidAPI-Host'] = env.JUDGE0_API_HOST || parsedUrl.hostname;
  }

  let response;
  try {
    response = await fetchImpl(
      `${baseUrl}/submissions?base64_encoded=true&wait=true`,
      {
        method: 'POST',
        headers,
        signal: AbortSignal.timeout(20_000),
        body: JSON.stringify({
          source_code: Buffer.from(code, 'utf8').toString('base64'),
          language_id: languageId,
          stdin: Buffer.from(stdin, 'utf8').toString('base64'),
          cpu_time_limit: 2,
          cpu_extra_time: 1,
          wall_time_limit: 5,
          memory_limit: 128_000,
          stack_limit: 64_000,
          max_processes_and_or_threads: language === 'Java' ? 60 : 20,
          max_file_size: 1_024,
          enable_network: false,
        }),
      }
    );
  } catch (error) {
    const reason = error?.name === 'TimeoutError'
      ? 'the request timed out'
      : 'the request could not connect';
    throw new Error(`Judge0 ${reason}. Check JUDGE0_API_URL and network access.`);
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(`Compiler service returned an invalid response (${response.status}).`);
  }
  if (!response.ok) {
    const detail = [result.error, result.message]
      .filter((value) => typeof value === 'string' && value.trim())
      .join(' ');
    throw new Error(
      `Compiler service request failed (${response.status})${detail ? `: ${detail.slice(0, 300)}` : '.'}`
    );
  }
  if (!result?.status || typeof result.status.description !== 'string') {
    throw new Error('Compiler service response is missing execution status.');
  }

  const runtime = result.time === null || result.time === undefined || !Number.isFinite(Number(result.time))
    ? '—'
    : `${Math.round(Number(result.time) * 1000)} ms`;
  const memory = result.memory === null || result.memory === undefined || !Number.isFinite(Number(result.memory))
    ? '—'
    : `${(Number(result.memory) / 1024).toFixed(1)} MB`;

  return {
    status: Number(result.status.id) === 3 ? 'Finished' : result.status.description,
    stdout: decodeOutput(result.stdout),
    stderr: decodeOutput(result.stderr),
    compileOutput: decodeOutput(result.compile_output),
    runtime,
    memory,
  };
}
