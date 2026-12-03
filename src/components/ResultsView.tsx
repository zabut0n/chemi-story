import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, SlidersHorizontal, XCircle } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { QUESTION_BY_ID } from '../data/questions';
import { SessionEntry } from '../types/quiz';
import { formatChoiceSymbol, formatPartCorrectAnswer } from '../utils/quizEngine';

interface ResultsViewProps {
  entries: SessionEntry[];
  totalPlanned: number;
  onRetryWrong: (wrongIds: number[]) => void;
  onRetrySame: () => void;
  onGoSetup: () => void;
}

const CHAPTER_MAP = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));

export const ResultsView: React.FC<ResultsViewProps> = ({
  entries,
  totalPlanned,
  onRetryWrong,
  onRetrySame,
  onGoSetup,
}) => {
  const [filter, setFilter] = useState<'all' | 'wrong' | 'correct'>('all');

  const answeredCount = entries.length;
  const correctCount = entries.filter((e) => e.isCorrect).length;
  const wrongEntries = entries.filter((e) => !e.isCorrect);
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const visibleEntries = entries.filter((entry) => {
    if (filter === 'wrong') return !entry.isCorrect;
    if (filter === 'correct') return entry.isCorrect;
    return true;
  });

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-8">
      {/* Score Summary Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900">演習結果</h1>
          <p className="text-sm text-slate-600 tabular-nums">
            予定 {totalPlanned} 問中 {answeredCount} 問を解答しました。
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 border-y border-slate-200 py-5 tabular-nums">
          <div>
            <div className="text-xs font-medium text-slate-500">正答率</div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">{accuracy}%</div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">正解数</div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold text-emerald-700">
              {correctCount}
              <span className="text-base font-medium text-slate-500"> / {answeredCount}</span>
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">不正解</div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold text-red-700">
              {wrongEntries.length}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {wrongEntries.length > 0 && (
            <button
              type="button"
              onClick={() => onRetryWrong(wrongEntries.map((e) => e.questionId))}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <RotateCcw className="h-4 w-4" />
              <span>間違えた問題だけ解き直す（{wrongEntries.length}問）</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRetrySame}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            同じ条件でもう一度
          </button>
          <button
            type="button"
            onClick={onGoSetup}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>出題設定へ戻る</span>
          </button>
        </div>
      </section>

      {/* Review List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">解答と解説の振り返り</h2>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {[
              { key: 'all' as const, label: `すべて (${entries.length})` },
              { key: 'wrong' as const, label: `不正解 (${wrongEntries.length})` },
              { key: 'correct' as const, label: `正解 (${correctCount})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                aria-pressed={filter === tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
                  filter === tab.key
                    ? 'bg-white text-slate-900 font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            該当する問題はありません。
          </div>
        ) : (
          <div className="space-y-4">
            {visibleEntries.map((entry) => {
              const q = QUESTION_BY_ID[entry.questionId];
              if (!q) return null;
              const ch = CHAPTER_MAP[q.chapterId];

              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        問{q.id}
                      </span>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span>{ch ? `${ch.code} ${ch.title}` : q.chapterId}</span>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span>{q.topic}</span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        entry.isCorrect ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {entry.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          <span>正解</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4" />
                          <span>不正解</span>
                        </>
                      )}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-slate-900 whitespace-pre-line line-clamp-3">
                    {q.prompt}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-700 tabular-nums border-t border-slate-100 pt-2.5">
                    <span>
                      あなたの解答:{' '}
                      <strong className="font-semibold">
                        {q.parts
                          .map((p) => {
                            const sel = entry.userAnswer[p.key] ?? [];
                            const formatted = sel.map(formatChoiceSymbol).join('・') || '未回答';
                            return q.parts.length > 1 ? `${p.key}:${formatted}` : formatted;
                          })
                          .join(' / ')}
                      </strong>
                    </span>
                    <span>
                      正答:{' '}
                      <strong className="font-semibold text-emerald-700">
                        {q.parts
                          .map((p) =>
                            q.parts.length > 1
                              ? `${p.key}:${formatPartCorrectAnswer(p)}`
                              : formatPartCorrectAnswer(p),
                          )
                          .join(' / ')}
                      </strong>
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                    {q.explanation}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};
