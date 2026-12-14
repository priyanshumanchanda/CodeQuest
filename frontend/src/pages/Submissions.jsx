import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import SubmissionDetails from '../components/SubmissionDetails';
import { problems } from '../data/problems';
import { apiRequest } from '../utils/api';

const relativeTime = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

function formatRelativeTime(value) {
  const submittedAt = new Date(value);
  const seconds = Math.round((submittedAt.getTime() - Date.now()) / 1000);
  const units = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ];
  const unit = units.find(([, unitSeconds]) => Math.abs(seconds) >= unitSeconds);
  if (!unit) return relativeTime.format(seconds, 'second');
  return relativeTime.format(Math.round(seconds / unit[1]), unit[0]);
}

function statusStyle(status) {
  return status === 'Accepted'
    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
    : 'border-rose-500/30 bg-rose-500/10 text-rose-300';
}

export default function Submissions() {
  const [submissionsList, setSubmissionsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [problemSearch, setProblemSearch] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest('/api/progress/submissions')
      .then(({ submissions }) => {
        if (active) setSubmissionsList(Array.isArray(submissions) ? submissions : []);
      })
      .catch((error) => {
        if (active) setLoadError(error.message || 'Unable to load submission history.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const statuses = useMemo(
    () => [...new Set(submissionsList.map((submission) => submission.status))].sort(),
    [submissionsList]
  );
  const languages = useMemo(
    () => [...new Set(submissionsList.map((submission) => submission.language))].sort(),
    [submissionsList]
  );
  const acceptedCount = submissionsList.filter((submission) => submission.status === 'Accepted').length;
  const displayedSubmissions = useMemo(() => {
    const search = problemSearch.trim().toLowerCase();
    return submissionsList
      .filter((submission) => {
        const problem = problems.find((item) => item.id === Number(submission.problemId));
        if (statusFilter !== 'all' && submission.status !== statusFilter) return false;
        if (languageFilter !== 'all' && submission.language !== languageFilter) return false;
        if (difficultyFilter !== 'all' && problem?.difficulty !== difficultyFilter) return false;
        if (search && !(submission.problemTitle || '').toLowerCase().includes(search)) return false;
        return true;
      })
      .sort((left, right) => {
        const difference = new Date(left.submittedAt).getTime() - new Date(right.submittedAt).getTime();
        return sortOrder === 'newest' ? -difference : difference;
      });
  }, [submissionsList, statusFilter, languageFilter, difficultyFilter, problemSearch, sortOrder]);

  const selectedSubmission = submissionsList.find((submission) => submission.id === selectedSubmissionId);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">Submission history</p>
        <h1 className="mt-2 text-3xl font-extrabold text-white">All Submissions</h1>
        <p className="mt-2 text-sm text-slate-400">
          {acceptedCount} accepted · {submissionsList.length - acceptedCount} not accepted
        </p>
      </div>

      {loadError ? (
        <div role="alert" className="mb-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {loadError}
        </div>
      ) : null}

      {isLoading ? (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-12 text-center text-slate-400">
          Loading submission history...
        </div>
      ) : null}

      {!isLoading && !loadError && submissionsList.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/80 p-12 text-center text-slate-400">
          No submissions recorded yet. Submit a solution from any problem to see it here.
        </div>
      ) : null}

      {!isLoading && !loadError && submissionsList.length > 0 ? (
        <>
          <div className="mb-5 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:grid-cols-2 xl:grid-cols-5">
            <label className="text-xs font-medium text-slate-400">
              Status
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              >
                <option value="all">All statuses</option>
                {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>

            <label className="text-xs font-medium text-slate-400">
              Language
              <select
                value={languageFilter}
                onChange={(event) => setLanguageFilter(event.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              >
                <option value="all">All languages</option>
                {languages.map((language) => <option key={language} value={language}>{language}</option>)}
              </select>
            </label>

            <label className="text-xs font-medium text-slate-400">
              Problem name
              <input
                type="search"
                value={problemSearch}
                onChange={(event) => setProblemSearch(event.target.value)}
                placeholder="Search problems"
                className="mt-1.5 block w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600"
              />
            </label>

            <label className="text-xs font-medium text-slate-400">
              Difficulty
              <select
                value={difficultyFilter}
                onChange={(event) => setDifficultyFilter(event.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              >
                <option value="all">All difficulties</option>
                {['Easy', 'Medium', 'Hard'].map((difficulty) => (
                  <option key={difficulty} value={difficulty}>{difficulty}</option>
                ))}
              </select>
            </label>

            <label className="text-xs font-medium text-slate-400">
              Sort by date
              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </label>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/80">
            <div className="min-w-[760px]">
              <div className="grid grid-cols-[1.2fr_2fr_1fr_0.8fr_0.8fr_1.2fr_auto] gap-3 border-b border-slate-800 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Status</span>
                <span>Problem</span>
                <span>Language</span>
                <span>Runtime</span>
                <span>Memory</span>
                <span>Submitted</span>
                <span>Action</span>
              </div>
              {displayedSubmissions.map((submission) => {
                const problem = problems.find((item) => item.id === Number(submission.problemId));
                const selected = submission.id === selectedSubmissionId;
                return (
                  <div
                    key={submission.id}
                    className={`grid grid-cols-[1.2fr_2fr_1fr_0.8fr_0.8fr_1.2fr_auto] items-center gap-3 border-b border-slate-800/80 px-4 py-2 text-sm transition last:border-b-0 ${
                      selected ? 'bg-indigo-500/10' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedSubmissionId(selected ? null : submission.id)}
                      aria-expanded={selected}
                      className="col-span-6 grid h-full grid-cols-[1.2fr_2fr_1fr_0.8fr_0.8fr_1.2fr] items-center gap-3 py-2 text-left transition hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-400"
                    >
                      <span>
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyle(submission.status)}`}>
                          {submission.status}
                        </span>
                      </span>
                      <span className="text-slate-100">
                        {submission.problemTitle}
                        <span className="ml-2 text-xs text-slate-500">{problem?.difficulty || ''}</span>
                      </span>
                      <span className="font-mono text-slate-300">{submission.language}</span>
                      <span className="text-slate-300">{submission.runtime || '—'}</span>
                      <span className="text-slate-300">{submission.memory || '—'}</span>
                      <span className="flex items-center gap-1.5 text-slate-400" title={new Date(submission.submittedAt).toLocaleString()}>
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        {formatRelativeTime(submission.submittedAt)}
                      </span>
                    </button>
                    <Link
                      to={`/problems/${submission.problemId}`}
                      aria-label={`Go to ${submission.problemTitle}`}
                      className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-2 text-xs font-semibold text-indigo-200 transition hover:border-indigo-400/50 hover:bg-indigo-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                    >
                      Go to Problem
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
              {displayedSubmissions.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-400">No submissions match these filters.</p>
              ) : null}
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Showing {displayedSubmissions.length} of {submissionsList.length} submissions. Select a row to view its details.
          </p>

          {selectedSubmission ? (
            <div className="mt-5">
              <SubmissionDetails submission={selectedSubmission} />
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
