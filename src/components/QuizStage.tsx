import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ImageOff,
  X,
  XCircle,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { Question, QuestionUserAnswer, SubQuestion } from '../types/quiz';
import {
  formatChoiceSymbol,
  formatPartCorrectAnswer,
  isQuestionAnswered,
  isQuestionCorrect,
  isSubQuestionCorrect,
} from '../utils/quizEngine';

interface QuizStageProps {
  questions: Question[];
  currentIndex: number;
  answersByQuestionId: Record<number, QuestionUserAnswer>;
  evaluatedByQuestionId: Record<number, boolean>;
  onSelectAnswer: (
    question: Question,
    partKey: string,
    choiceNum: number,
  ) => void;
  onPrev: () => void;
  onNext: () => void;
  onFinish: () => void;
}

const CHAPTER_MAP = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));

export const QuizStage: React.FC<QuizStageProps> = ({
  questions,
  currentIndex,
  answersByQuestionId,
  evaluatedByQuestionId,
  onSelectAnswer,
  onPrev,
  onNext,
  onFinish,
}) => {
  const question = questions[currentIndex];
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setBrokenImages({});
  }, [question?.id]);

  const userAnswer = answersByQuestionId[question.id] ?? {};
  const isEvaluated = Boolean(evaluatedByQuestionId[question.id]);
  const isCorrect = isEvaluated ? isQuestionCorrect(question, userAnswer) : false;
  const chapter = CHAPTER_MAP[question.chapterId];

  const correctCountSoFar = useMemo(
    () =>
      questions.reduce((acc, q) => {
        if (!evaluatedByQuestionId[q.id]) return acc;
        return acc + (isQuestionCorrect(q, answersByQuestionId[q.id] ?? {}) ? 1 : 0);
      }, 0),
    [questions, evaluatedByQuestionId, answersByQuestionId],
  );

  const answeredCountSoFar = useMemo(
    () => questions.filter((q) => evaluatedByQuestionId[q.id]).length,
    [questions, evaluatedByQuestionId],
  );

  // Keyboard shortcuts: 1-9 / 0 for choices on single-part unanswered questions, Enter for next
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (document.querySelector('dialog[open]')) return;

      if (e.key === 'Enter' && isEvaluated) {
        e.preventDefault();
        if (currentIndex + 1 < questions.length) {
          onNext();
        } else {
          onFinish();
        }
        return;
      }

      if (!isEvaluated && question.parts.length === 1) {
        const keyNum = e.key === '0' ? 10 : Number(e.key);
        if (Number.isInteger(keyNum) && keyNum >= 1 && keyNum <= 10) {
          const part = question.parts[0];
          if (part.choices.some((c) => c.num === keyNum)) {
            e.preventDefault();
            onSelectAnswer(question, part.key, keyNum);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [question, isEvaluated, currentIndex, questions.length, onNext, onFinish, onSelectAnswer]);

  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const isLast = currentIndex + 1 >= questions.length;

  const shouldUseTwoColumns = (part: SubQuestion): boolean =>
    part.choices.length >= 4 && part.choices.every((c) => c.label.length <= 22);

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Compact Session Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 tabular-nums">
          <span>
            問題 <strong className="font-semibold text-slate-900">{currentIndex + 1}</strong> /{' '}
            {questions.length}
          </span>
          <span>
            正解 {correctCountSoFar} / {answeredCountSoFar}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-blue-700 transition-all duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* UPPER SECTION: Question Card */}
      <article className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span className="font-medium text-slate-700">
            {chapter ? `${chapter.code} ${chapter.title}` : question.chapterId}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono font-semibold text-slate-900 tabular-nums">問{question.id}</span>
          <span aria-hidden="true">·</span>
          <span>{question.topic}</span>
          <span aria-hidden="true">·</span>
          <span>{question.source}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">目安 {question.minutes}分</span>
        </div>

        <h1 className="text-base sm:text-[17px] leading-relaxed font-normal text-slate-900 whitespace-pre-line">
          {question.prompt}
        </h1>

        {question.images && question.images.length > 0 && (
          <div className="space-y-3">
            {question.images.map((src, idx) => {
              const base = import.meta.env.BASE_URL.endsWith('/')
                ? import.meta.env.BASE_URL
                : `${import.meta.env.BASE_URL}/`;
              const resolvedSrc = src.startsWith('/') ? `${base}${src.slice(1)}` : src;

              return (
                <figure
                  key={src}
                  className="overflow-hidden rounded-lg bg-white pt-2"
                >
                  {brokenImages[src] ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-8 text-slate-500">
                      <ImageOff className="h-6 w-6" />
                      <span className="text-xs">図版を読み込めませんでした（問{question.id}）</span>
                    </div>
                  ) : (
                    <img
                      src={resolvedSrc}
                      alt={`問${question.id}の図表 ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenImages((prev) => ({ ...prev, [src]: true }))}
                      className="mx-auto max-h-[420px] w-auto object-contain"
                    />
                  )}
                </figure>
              );
            })}
          </div>
        )}

        {question.tables && question.tables.length > 0 && (
          <div className="space-y-4">
            {question.tables.map((table, tIdx) => (
              <div key={tIdx} className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-sm tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                      {table.headers.map((header, hIdx) => (
                        <th key={hIdx} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-800">
                    {table.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3.5 py-2.5 whitespace-nowrap">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}
      </article>

      {/* LOWER SECTION: Choices */}
      <section aria-label="選択肢" className="space-y-5">
        {question.parts.map((part) => {
          const selectedNums = userAnswer[part.key] ?? [];
          const partCorrect = isEvaluated ? isSubQuestionCorrect(part, selectedNums) : false;
          const twoCols = shouldUseTwoColumns(part);
          const requiredCount = part.selectCount ?? 1;

          return (
            <div key={part.key} className="space-y-3">
              {(part.prompt || requiredCount > 1) && (
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  {part.prompt && (
                    <p className="text-sm sm:text-base font-semibold text-slate-900 whitespace-pre-line">
                      {part.prompt}
                    </p>
                  )}
                  {requiredCount > 1 && !isEvaluated && (
                    <span className="text-xs font-medium text-blue-700 tabular-nums">
                      {requiredCount}つ選択（選択中 {selectedNums.length}/{requiredCount}）
                    </span>
                  )}
                  {isEvaluated && question.parts.length > 1 && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        partCorrect ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {partCorrect ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>正解</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" />
                          <span>不正解（正解: {formatPartCorrectAnswer(part)}）</span>
                        </>
                      )}
                    </span>
                  )}
                </div>
              )}

              <div className={twoCols ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5' : 'space-y-2.5'}>
                {part.choices.map((choice) => {
                  const isSelected = selectedNums.includes(choice.num);
                  const isRightChoice = part.correctNums.includes(choice.num);
                  const symbol = formatChoiceSymbol(choice.num);
                  // Strip redundant leading circled symbol if label already starts with it
                  const cleanLabel = choice.label.startsWith(`${symbol} `)
                    ? choice.label.slice(symbol.length + 1)
                    : choice.label;

                  let stateClasses =
                    'border-slate-200 bg-white text-slate-900 hover:border-blue-400 hover:bg-slate-50';
                  let badgeClasses = 'text-slate-600 bg-slate-100';

                  if (!isEvaluated && isSelected) {
                    stateClasses = 'border-blue-700 bg-blue-50 text-slate-900';
                    badgeClasses = 'bg-blue-700 text-white';
                  } else if (isEvaluated) {
                    if (isRightChoice) {
                      stateClasses = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                      badgeClasses = 'bg-emerald-600 text-white';
                    } else if (isSelected && !isRightChoice) {
                      stateClasses = 'border-red-500 bg-red-50 text-red-950';
                      badgeClasses = 'bg-red-600 text-white';
                    } else {
                      stateClasses = 'border-slate-200 bg-white text-slate-500 opacity-75';
                      badgeClasses = 'bg-slate-100 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={choice.num}
                      type="button"
                      disabled={isEvaluated}
                      aria-pressed={isSelected}
                      onClick={() => onSelectAnswer(question, part.key, choice.num)}
                      className={`w-full min-h-[48px] flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-default ${stateClasses}`}
                    >
                      <span className="flex items-start gap-3 min-w-0">
                        <span
                          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-sm font-semibold tabular-nums ${badgeClasses}`}
                        >
                          {symbol}
                        </span>
                        <span className="text-sm sm:text-[15px] leading-snug pt-0.5">
                          {cleanLabel}
                        </span>
                      </span>

                      {isEvaluated && isRightChoice && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0 whitespace-nowrap">
                          <Check className="h-4 w-4" />
                          <span>正解</span>
                        </span>
                      )}
                      {isEvaluated && isSelected && !isRightChoice && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 shrink-0 whitespace-nowrap">
                          <X className="h-4 w-4" />
                          <span>選択</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* INSTANT EVALUATION & EXPLANATION */}
      {isEvaluated && (
        <section aria-live="polite" className="space-y-4 pt-1">
          <div
            className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border px-5 py-4 ${
              isCorrect
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-red-200 bg-red-50 text-red-950'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isCorrect ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
              ) : (
                <XCircle className="h-5 w-5 text-red-700 shrink-0" />
              )}
              <span className="text-base font-bold">
                {isCorrect ? '正解' : '不正解'}
              </span>
            </div>

            <div className="text-sm font-semibold tabular-nums">
              {question.parts.length === 1
                ? `正答: ${formatPartCorrectAnswer(question.parts[0])}`
                : `正答: ${question.parts
                    .map((p) => `${p.key} ${formatPartCorrectAnswer(p)}`)
                    .join(' ／ ')}`}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-2">
            <h2 className="text-sm font-bold text-slate-900">解説</h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-800 whitespace-pre-line">
              {question.explanation}
            </p>
          </div>
        </section>
      )}

      {/* Navigation Footer */}
      <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-5">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={onPrev}
          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>前の問題</span>
        </button>

        {isEvaluated ? (
          <button
            type="button"
            onClick={isLast ? onFinish : onNext}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <span>{isLast ? '結果を見る' : '次の問題へ'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={isLast ? onFinish : onNext}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <span>{isLast ? '終了して結果へ' : 'スキップ'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {!isEvaluated && !isQuestionAnswered(question, userAnswer) && question.parts.length === 1 && (
        <p className="hidden sm:block text-center text-xs text-slate-400">
          ヒント: 数字キー（1〜9 / 0）で素早く選択できます
        </p>
      )}
    </main>
  );
};
