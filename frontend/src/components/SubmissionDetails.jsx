import { Link } from 'react-router-dom';

export default function SubmissionDetails({ submission }) {
  const testResults = Array.isArray(submission.testResults) ? submission.testResults : [];
  const passedTests = Number.isInteger(submission.passedTests)
    ? submission.passedTests
    : testResults.filter((testResult) => testResult.passed).length;
  const totalTests = Number.isInteger(submission.totalTests)
    ? submission.totalTests
    : testResults.length;

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500">Submission ID</p>
          <p className="mt-1 break-all font-mono text-xs text-slate-300">{submission.id}</p>
          <h2 className="mt-3 text-lg font-semibold text-white">{submission.problemTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">
            {submission.language} · {submission.status}
          </p>
        </div>
        <Link
          to={`/problems/${submission.problemId}`}
          className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-sm font-medium text-indigo-200 transition hover:bg-indigo-500/20"
        >
          Open problem
        </Link>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        {[
          ['Runtime', submission.runtime || '—'],
          ['Memory', submission.memory || '—'],
          ['Tests passed', `${passedTests} / ${totalTests}`],
          ['Submitted at', new Date(submission.submittedAt).toLocaleString()],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-sm text-slate-200">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <h3 className="mb-2 text-sm font-semibold text-slate-200">Submitted source code</h3>
        <pre className="max-h-96 overflow-auto rounded-xl border border-slate-800 bg-slate-900 p-4 font-mono text-sm leading-6 text-slate-300">
          {submission.code || 'No code recorded for this submission.'}
        </pre>
      </div>

      {testResults.length > 0 ? (
        <div className="mt-4">
          <h3 className="mb-2 text-sm font-semibold text-slate-200">Test case results</h3>
          <div className="space-y-2">
            {testResults.map((testResult, index) => (
              <details key={`${submission.id}-test-${testResult.index || index}`} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                <summary className={`cursor-pointer text-sm font-medium ${testResult.passed ? 'text-emerald-300' : 'text-rose-300'}`}>
                  Test {testResult.index || index + 1}: {testResult.passed ? 'Passed' : 'Failed'}
                </summary>
                {testResult.input !== undefined ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {[
                      ['Input', testResult.input],
                      ['Expected', testResult.expected],
                      ['Actual', testResult.actual],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xs text-slate-500">{label}</p>
                        <pre className="mt-1 whitespace-pre-wrap font-mono text-xs text-slate-300">{value}</pre>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">Private validation case details are hidden.</p>
                )}
              </details>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
