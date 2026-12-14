import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronRight, CircleAlert, Code2, Copy, Loader2, Terminal } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CodeEditor from '../components/CodeEditor';
import DifficultyBadge from '../components/DifficultyBadge';
import SubmissionDetails from '../components/SubmissionDetails';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { problems } from '../data/problems';
import { apiRequest } from '../utils/api';

const languageOptions = ['Java', 'C++'];

export default function ProblemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isReady: isAuthReady } = useAuth();
  const { markSolved, unmarkSolved, progress, syncProgress } = useProgress();
  const problem = problems.find((item) => Number(item.id) === Number(id));

  const [language, setLanguage] = useState('Java');
  const [code, setCode] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [progressError, setProgressError] = useState('');
  const [problemSubmissions, setProblemSubmissions] = useState([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState(null);
  const [activeProblemTab, setActiveProblemTab] = useState('testcases');
  const [copiedSubmissionId, setCopiedSubmissionId] = useState(null);
  const [copyError, setCopyError] = useState('');
  const [copyErrorSubmissionId, setCopyErrorSubmissionId] = useState(null);
  const [editorNotice, setEditorNotice] = useState('');
  const preserveSubmissionCode = useRef(false);
  const editorRef = useRef(null);
  const copyFeedbackTimer = useRef(null);

  // Sync starter code whenever language or problem changes
  useEffect(() => {
    if (!problem) return;
    if (preserveSubmissionCode.current) {
      preserveSubmissionCode.current = false;
      return;
    }
    const starter = problem.starterCode?.[language === 'Java' ? 'java' : 'cpp'] || '';
    setCode(starter);
    setResult(null);
  }, [language, problem]);

  useEffect(() => () => {
    if (copyFeedbackTimer.current) clearTimeout(copyFeedbackTimer.current);
  }, []);

  useEffect(() => {
    let active = true;
    setSelectedSubmissionId(null);
    setProblemSubmissions([]);
    setHistoryError('');
    if (!user || !problem) {
      setIsHistoryLoading(false);
      return () => {
        active = false;
      };
    }

    setIsHistoryLoading(true);
    setHistoryError('');
    apiRequest(`/api/progress/submissions?problemId=${problem.id}`)
      .then(({ submissions }) => {
        if (active) setProblemSubmissions(Array.isArray(submissions) ? submissions : []);
      })
      .catch((error) => {
        if (active) setHistoryError(error.message || 'Unable to load this problem’s submissions.');
      })
      .finally(() => {
        if (active) setIsHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id, problem?.id]);

  const problemIndex = useMemo(
    () => problems.findIndex((item) => Number(item.id) === Number(id)),
    [id]
  );
  const previousProblem = problemIndex > 0 ? problems[problemIndex - 1] : null;
  const nextProblem = problemIndex >= 0 && problemIndex < problems.length - 1 ? problems[problemIndex + 1] : null;

  if (!problem) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-10">
          <p className="text-lg font-semibold text-white">Problem not found</p>
          <button
            type="button"
            onClick={() => navigate('/problems')}
            className="mt-5 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to problems
          </button>
        </div>
      </div>
    );
  }

  const solvedList = Array.isArray(progress?.solved) ? progress.solved : [];
  const isSolved = solvedList.some((sId) => Number(sId) === Number(problem.id));

  const toggleSolved = async () => {
    setProgressError('');
    try {
      if (isSolved) {
        await unmarkSolved(problem.id);
      } else {
        await markSolved(problem.id);
      }
    } catch (error) {
      setProgressError(error.message || 'Unable to update your progress.');
    }
  };

  const handleReset = () => {
    const starter = problem.starterCode?.[language === 'Java' ? 'java' : 'cpp'] || '';
    setCode(starter);
    setResult(null);
  };

  const handleCopySubmissionCode = async (submission) => {
    setCopyError('');
    setCopyErrorSubmissionId(null);
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable in this browser.');
      }
      await navigator.clipboard.writeText(submission.code);
      setCopiedSubmissionId(submission.id);
      if (copyFeedbackTimer.current) clearTimeout(copyFeedbackTimer.current);
      copyFeedbackTimer.current = setTimeout(() => setCopiedSubmissionId(null), 1800);
    } catch (error) {
      setCopyError(error.message || 'Unable to copy the submitted code.');
      setCopyErrorSubmissionId(submission.id);
    }
  };

  const handleLoadSubmission = (submission) => {
    if (submission.language !== language) {
      preserveSubmissionCode.current = true;
      setLanguage(submission.language);
    }
    setCode(submission.code);
    setResult(null);
    setEditorNotice(`${submission.language} submission loaded into the editor.`);
    editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const evaluate = async (action) => {
    if (action === 'run') setIsRunning(true);
    else setIsSubmitting(true);
    setResult(null);
    setProgressError('');
    try {
      const { result: execution, progress: savedProgress, submission: savedSubmission } = await apiRequest(`/api/code/${action}`, {
        method: 'POST',
        body: JSON.stringify({ problemId: problem.id, language, code }),
      });
      setResult(execution);
      if (savedProgress) syncProgress(savedProgress);
      if (savedSubmission) {
        setProblemSubmissions((current) => [
          savedSubmission,
          ...current.filter((submission) => submission.id !== savedSubmission.id),
        ]);
      }
    } catch (error) {
      setProgressError(error.message || `Unable to ${action} code.`);
    } finally {
      if (action === 'run') setIsRunning(false);
      else setIsSubmitting(false);
    }
  };

  const examplesList = Array.isArray(problem.examples) ? problem.examples : [];
  const constraintsList = Array.isArray(problem.constraints) ? problem.constraints : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Navigation header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <button
            type="button"
            onClick={() => navigate('/problems')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-200 hover:border-slate-600 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Problems Catalog
          </button>
        </div>

        <div className="flex items-center gap-2">
          {previousProblem ? (
            <button
              type="button"
              onClick={() => navigate(`/problems/${previousProblem.id}`)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 hover:border-slate-600 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>
          ) : null}
          {nextProblem ? (
            <button
              type="button"
              onClick={() => navigate(`/problems/${nextProblem.id}`)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 hover:border-slate-600 transition"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        {progressError ? (
          <div className="xl:col-span-2 min-w-0 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {progressError}
          </div>
        ) : null}
        {/* Left Column: Problem Information */}
        <div className="min-w-0 space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-slate-400 font-medium">Problem #{problem.id}</div>
                <h1 className="mt-2 text-3xl font-extrabold text-white">{problem.title}</h1>
              </div>
              <DifficultyBadge difficulty={problem.difficulty} />
            </div>

            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs uppercase tracking-[0.16em] text-indigo-200 font-medium">
                {problem.topic}
              </span>

              <button
                type="button"
                onClick={toggleSolved}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  isSolved
                    ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20'
                    : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
                title={isSolved ? 'Click to mark as unsolved' : 'Click to mark as solved'}
              >
                <CheckCircle2 className={`h-3.5 w-3.5 ${isSolved ? 'text-emerald-400' : 'text-slate-500'}`} />
                {isSolved ? 'Solved (Click to undo)' : 'Mark as Solved'}
              </button>
            </div>

            <div className="space-y-6 text-slate-300">
              <div>
                <h3 className="mb-2 text-lg font-semibold text-white">Problem Description</h3>
                <p className="leading-7 text-slate-300">{problem.description}</p>
              </div>

              {constraintsList.length > 0 && (
                <div>
                  <h3 className="mb-2 text-lg font-semibold text-white">Constraints</h3>
                  <ul className="list-inside list-disc space-y-1 text-slate-300">
                    {constraintsList.map((constraint) => (
                      <li key={constraint} className="font-mono text-sm">{constraint}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h3 className="mb-2 text-lg font-semibold text-white">Hints</h3>
                <ul className="list-inside list-disc space-y-2 text-slate-300 text-sm leading-relaxed">
                  <li>Break the problem into smaller logical components.</li>
                  <li>Consider boundary conditions, empty cases, and integer ranges.</li>
                  <li>Click <strong className="text-white">Run Code</strong> to test sample cases before submitting.</li>
                </ul>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 shadow-xl">
              <div
                role="tablist"
                aria-label="Problem test cases and submissions"
                className="flex border-b border-slate-800 bg-slate-950/70 p-2"
              >
                {[
                  ['testcases', 'Test Cases'],
                  ['submissions', 'Submissions'],
                ].map(([tab, label]) => (
                  <button
                    key={tab}
                    id={`problem-tab-${tab}`}
                    type="button"
                    role="tab"
                    aria-selected={activeProblemTab === tab}
                    aria-controls="problem-tab-panel"
                    onClick={() => setActiveProblemTab(tab)}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                      activeProblemTab === tab
                        ? 'bg-indigo-500/15 text-indigo-200'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div
                id="problem-tab-panel"
                role="tabpanel"
                aria-labelledby={`problem-tab-${activeProblemTab}`}
                className="p-5"
              >
                {activeProblemTab === 'testcases' ? (
                  <div>
                    <h2 className="mb-4 text-lg font-semibold text-white">Test Cases</h2>
                    {examplesList.length > 0 ? (
                      <div className="space-y-3">
                        {examplesList.map((example, index) => (
                          <div key={`${example.input}-${index}`} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Example {index + 1}</div>
                            <div>
                              <div className="mb-1 text-xs uppercase tracking-[0.18em] text-slate-400 font-medium">Input</div>
                              <pre className="whitespace-pre-wrap font-mono text-sm text-slate-200">{example.input}</pre>
                            </div>
                            <div>
                              <div className="mb-1 text-xs uppercase tracking-[0.18em] text-slate-400 font-medium">Expected output</div>
                              <pre className="whitespace-pre-wrap font-mono text-sm text-emerald-300">{example.output}</pre>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-xl border border-dashed border-slate-800 bg-slate-950 p-6 text-center text-sm text-slate-400">
                        No example test cases are available for this problem.
                      </p>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-semibold text-white">Submissions for {problem.title}</h2>
                        <p className="mt-1 text-sm text-slate-400">
                          {user ? `${problemSubmissions.length} attempts` : 'Sign in to view your submission history.'}
                        </p>
                      </div>
                    </div>

                    {isHistoryLoading ? (
                      <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-6 text-sm text-slate-400">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading submissions...
                      </div>
                    ) : null}
                    {historyError ? (
                      <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                        {historyError}
                      </div>
                    ) : null}
                    {user && !isHistoryLoading && !historyError && problemSubmissions.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-slate-800 bg-slate-950 p-6 text-center text-sm text-slate-400">
                        No submissions for this problem yet.
                      </p>
                    ) : null}
                    {user && !isHistoryLoading && !historyError && problemSubmissions.length > 0 ? (
                      <div className="space-y-3">
                        {problemSubmissions.map((submission) => (
                          <div key={submission.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                            <button
                              type="button"
                              onClick={() => setSelectedSubmissionId(
                                selectedSubmissionId === submission.id ? null : submission.id
                              )}
                              aria-expanded={selectedSubmissionId === submission.id}
                              className="flex w-full flex-wrap items-center justify-between gap-3 text-left"
                            >
                              <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                                submission.status === 'Accepted'
                                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                  : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                              }`}>
                                {submission.status}
                              </span>
                              <span className="text-sm text-slate-300">{submission.language}</span>
                              <span className="text-xs text-slate-500">{new Date(submission.submittedAt).toLocaleString()}</span>
                            </button>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopySubmissionCode(submission)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                              >
                                {copiedSubmissionId === submission.id
                                  ? <Check className="h-3.5 w-3.5 text-emerald-400" />
                                  : <Copy className="h-3.5 w-3.5" />}
                                {copiedSubmissionId === submission.id ? 'Copied!' : 'Copy Code'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleLoadSubmission(submission)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                              >
                                <Code2 className="h-3.5 w-3.5" />
                                Go to Editor
                              </button>
                              {copyErrorSubmissionId === submission.id ? (
                                <span role="alert" className="text-xs text-rose-300">{copyError}</span>
                              ) : null}
                            </div>
                            {selectedSubmissionId === submission.id ? (
                              <div className="mt-4">
                                <SubmissionDetails submission={submission} />
                              </div>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Code Editor & Execution Panel */}
        <div className="min-w-0 space-y-6">
          <div ref={editorRef} className="min-w-0 rounded-3xl border border-slate-800 bg-slate-900/80 p-4 shadow-xl">
            {editorNotice ? (
              <p role="status" className="mb-3 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                {editorNotice}
              </p>
            ) : null}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-300 font-medium">
                <Terminal className="h-4 w-4 text-indigo-400" />
                Code Workspace
              </div>

              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-slate-100 outline-none focus:border-indigo-500 transition"
              >
                {languageOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            {isAuthReady && !user ? (
              <div className="mb-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-100">
                <button type="button" onClick={() => navigate('/login')} className="font-semibold underline underline-offset-2">
                  Sign in
                </button>
                {' '}to run code.
              </div>
            ) : null}

            <CodeEditor
              language={language}
              starterCode={problem.starterCode?.[language === 'Java' ? 'java' : 'cpp'] || ''}
              currentCode={code}
              onCodeChange={setCode}
              onReset={handleReset}
              onRun={() => evaluate('run')}
              onSubmit={() => evaluate('submit')}
              isRunning={isRunning}
              isSubmitting={isSubmitting}
              canRun={isAuthReady && Boolean(user)}
            />
          </div>

          {/* Execution Output Panel */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-semibold text-white">
                <ChevronRight className="h-5 w-5 text-indigo-400" />
                Execution Results
              </div>
              {result && (
                <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                  <span>Runtime: <strong className="text-slate-200">{result.runtime}</strong></span>
                  <span>Memory: <strong className="text-slate-200">{result.memory}</strong></span>
                </div>
              )}
            </div>

            {result ? (
              <div className="space-y-4">
                <div className={`flex items-center justify-between rounded-2xl p-4 border ${
                  result.status === 'Accepted'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                }`}>
                  <div className="flex items-center gap-2.5 font-semibold text-base">
                    {result.status === 'Accepted' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    ) : (
                      <CircleAlert className="h-5 w-5 text-amber-400 shrink-0" />
                    )}
                    <span>{result.status}</span>
                  </div>
                  <span className="text-xs text-slate-300">
                    {result.message || (result.status === 'Accepted' ? 'All validation tests passed.' : 'Check compiler output for details.')}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                    <div className="mb-1 text-[11px] uppercase tracking-wider text-slate-400">Standard output</div>
                    <pre className="whitespace-pre-wrap font-mono text-sm text-slate-200">{result.stdout || '(no output)'}</pre>
                  </div>
                  {result.compileOutput ? (
                    <div className="rounded-2xl border border-rose-500/30 bg-slate-950 p-4">
                      <div className="mb-1 text-[11px] uppercase tracking-wider text-rose-300">Compiler output</div>
                      <pre className="whitespace-pre-wrap font-mono text-xs text-rose-200">{result.compileOutput}</pre>
                    </div>
                  ) : null}
                  {result.stderr ? (
                    <div className="rounded-2xl border border-amber-500/30 bg-slate-950 p-4">
                      <div className="mb-1 text-[11px] uppercase tracking-wider text-amber-300">Standard error</div>
                      <pre className="whitespace-pre-wrap font-mono text-xs text-amber-200">{result.stderr}</pre>
                    </div>
                  ) : null}
                  {Array.isArray(result.cases) ? (
                    <div className="flex flex-wrap gap-2">
                      {result.cases.map((testCase, index) => (
                        <span
                          key={index}
                          className={`rounded-lg border px-3 py-1.5 text-xs ${
                            testCase.passed
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                          }`}
                        >
                          Test {testCase.index || index + 1}: {testCase.passed ? 'Passed' : 'Failed'}
                          {testCase.expected !== undefined
                            ? ` · expected ${JSON.stringify(testCase.expected)} · actual ${JSON.stringify(testCase.actual)}`
                            : ''}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-950 p-8 text-center text-sm text-slate-400">
                Click <span className="font-semibold text-slate-200">Run Code</span> to check the examples, or <span className="font-semibold text-emerald-400">Submit</span> to run the full validation suite.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
