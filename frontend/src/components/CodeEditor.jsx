import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { BookOpenCheck, RotateCcw, Play, Send, Loader2 } from 'lucide-react';

export default function CodeEditor({
  language,
  starterCode,
  currentCode,
  onCodeChange,
  onReset,
  onRun,
  onSubmit,
  isRunning = false,
  isSubmitting = false,
  canRun = true,
}) {
  const [editorValue, setEditorValue] = useState(currentCode || starterCode || '');

  useEffect(() => {
    setEditorValue(currentCode || starterCode || '');
  }, [currentCode, starterCode]);

  const handleEditorChange = (value) => {
    const val = value || '';
    setEditorValue(val);
    onCodeChange(val);
  };

  const editorLanguage = language === 'Java' ? 'java' : 'cpp';

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">
        <div className="flex items-center gap-2 text-sm text-slate-300 font-medium">
          <BookOpenCheck className="h-4 w-4 text-indigo-400" />
          Solution Editor
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={onRun}
            disabled={isRunning || isSubmitting || !editorValue.trim() || !canRun}
            title={canRun ? "Runs this problem's example tests." : 'Sign in to run code.'}
            aria-busy={isRunning}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isRunning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" />
            ) : (
              <Play className="h-3.5 w-3.5 text-emerald-400 fill-emerald-400" />
            )}
            {isRunning ? 'Running...' : 'Run Code'}
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isRunning || isSubmitting || !editorValue.trim() || !canRun}
            title={canRun ? 'Run the full validation test suite.' : 'Sign in to submit a solution.'}
            aria-busy={isSubmitting}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-emerald-400/40 bg-emerald-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-emerald-950/30 transition hover:border-emerald-300 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-white" />
            ) : (
              <Send className="h-3.5 w-3.5 text-white" />
            )}
            {isSubmitting ? 'Submitting...' : 'Submit Solution'}
          </button>
        </div>
      </div>

      <div className="relative h-[340px] border-b border-slate-800">
        <Editor
          height="100%"
          language={editorLanguage}
          theme="vs-dark"
          value={editorValue}
          onChange={handleEditorChange}
          loading={
            <div className="flex h-full items-center justify-center bg-slate-950 text-sm text-slate-400">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-indigo-400" />
              Loading Code Editor...
            </div>
          }
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbersMinChars: 3,
            automaticLayout: true,
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            padding: { top: 12 },
          }}
        />
      </div>

      <div className="flex items-center justify-between bg-slate-900/95 px-4 py-2.5 text-xs text-slate-400 border-t border-slate-800">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
          <span className="font-medium text-slate-300">Editor Ready</span>
        </div>
        <div className="flex items-center gap-4 text-slate-400">
          <span>Spaces: 4</span>
          <span>UTF-8</span>
          <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-indigo-300 border border-slate-700">
            {language}
          </span>
        </div>
      </div>
    </div>
  );
}
