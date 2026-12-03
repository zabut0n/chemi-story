import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { ChapterCategory, Question, QuestionRecord, QuizFilterMode, QuizOrder, QuizSettings } from '../types/quiz';
import {
  OverallProgressStats,
  getEstimatedMinutes,
  getPresetChapterIds,
} from '../utils/quizEngine';

interface SetupViewProps {
  settings: QuizSettings;
  matchingQuestions: Question[];
  stats: OverallProgressStats;
  records: Record<number, QuestionRecord>;
  onChangeSettings: (next: QuizSettings) => void;
  onStartQuiz: () => void;
  onResetRecords: () => void;
}

const PRESETS: Array<{ key: 'all' | 'none' | ChapterCategory; label: string }> = [
  { key: 'all', label: 'すべて' },
  { key: 'none', label: '全解除' },
  { key: '基礎', label: '化学基礎' },
  { key: '理論', label: '理論化学' },
  { key: '無機', label: '無機化学' },
  { key: '有機', label: '有機化学' },
  { key: '高分子', label: '高分子' },
];

const ORDER_OPTIONS: Array<{ value: QuizOrder; label: string }> = [
  { value: 'sequential', label: '順番通り' },
  { value: 'random', label: 'ランダム' },
];

const FILTER_OPTIONS: Array<{ value: QuizFilterMode; label: string }> = [
  { value: 'all', label: '全問' },
  { value: 'unanswered', label: '未解答' },
  { value: 'wrong', label: '誤答のみ' },
];

const LIMIT_OPTIONS: Array<{ value: number | null; label: string }> = [
  { value: null, label: 'すべて' },
  { value: 10, label: '10問' },
  { value: 20, label: '20問' },
  { value: 30, label: '30問' },
];

export const SetupView: React.FC<SetupViewProps> = ({
  settings,
  matchingQuestions,
  stats,
  onChangeSettings,
  onStartQuiz,
  onResetRecords,
}) => {
  const selectedSet = new Set(settings.chapterIds);
  const actualCount =
    settings.limit !== null && settings.limit > 0
      ? Math.min(matchingQuestions.length, settings.limit)
      : matchingQuestions.length;
  const estMinutes = getEstimatedMinutes(
    settings.limit !== null && settings.limit > 0
      ? matchingQuestions.slice(0, settings.limit)
      : matchingQuestions,
  );

  const toggleChapter = (chapterId: string) => {
    const next = new Set(selectedSet);
    if (next.has(chapterId)) {
      next.delete(chapterId);
    } else {
      next.add(chapterId);
    }
    onChangeSettings({
      ...settings,
      chapterIds: CHAPTERS.map((c) => c.id).filter((id) => next.has(id)),
    });
  };

  const applyPreset = (preset: 'all' | 'none' | ChapterCategory) => {
    onChangeSettings({
      ...settings,
      chapterIds: getPresetChapterIds(preset, CHAPTERS),
    });
  };

  const isPresetActive = (preset: 'all' | 'none' | ChapterCategory): boolean => {
    const target = getPresetChapterIds(preset, CHAPTERS);
    return (
      target.length === settings.chapterIds.length &&
      target.every((id) => selectedSet.has(id))
    );
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            高3 化学共通テスト演習
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            単元・出題順を選んでテンポよく演習。選択するとすぐに正誤判定と解説が表示されます。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 tabular-nums">
          <span>
            全 <strong className="font-semibold text-slate-900">{stats.total}</strong> 問
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>
            解答済 <strong className="font-semibold text-slate-900">{stats.answered}</strong> 問
          </span>
          {stats.answered > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>
                正答率 <strong className="font-semibold text-emerald-700">{stats.accuracy}%</strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>
                誤答 <strong className="font-semibold text-red-700">{stats.wrong}</strong> 問
              </span>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Chapter Scope Selection */}
        <section aria-labelledby="scope-heading" className="lg:col-span-8 space-y-4">
          <div className="space-y-3">
            <h2 id="scope-heading" className="text-base font-semibold text-slate-900">
              出題範囲（選択中: {settings.chapterIds.length} / {CHAPTERS.length} 章）
            </h2>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="分野プリセット">
              {PRESETS.map((preset) => {
                const active = isPresetActive(preset.key);
                return (
                  <button
                    key={preset.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => applyPreset(preset.key)}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? 'border-blue-700 bg-blue-50 text-blue-800 font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CHAPTERS.map((chapter) => {
              const checked = selectedSet.has(chapter.id);
              const chStat = stats.byChapter[chapter.id] ?? {
                total: 0,
                answered: 0,
                correct: 0,
                wrong: 0,
              };
              const pct = chStat.total > 0 ? Math.round((chStat.answered / chStat.total) * 100) : 0;

              return (
                <label
                  key={chapter.id}
                  className={`group flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors focus-within:ring-2 focus-within:ring-blue-600 ${
                    checked
                      ? 'border-blue-600 bg-white'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleChapter(chapter.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs text-slate-500">
                        {chapter.code}
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        {chapter.category}
                      </span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                        {chStat.total}問
                      </span>
                    </div>

                    <div className="text-sm font-semibold text-slate-900 leading-snug">
                      {chapter.title}
                    </div>

                    <div className="space-y-1">
                      <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full bg-sky-600 transition-transform origin-left"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                        <span>解答 {chStat.answered}/{chStat.total}</span>
                        {chStat.wrong > 0 && (
                          <span className="text-red-700 font-medium">誤答 {chStat.wrong}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        {/* Right: Quiz Options & Launch Deck */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            <h2 className="text-base font-semibold text-slate-900">出題オプション</h2>

            {/* Order */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-600">出題順</div>
              <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1">
                {ORDER_OPTIONS.map((opt) => {
                  const active = settings.order === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangeSettings({ ...settings, order: opt.value })}
                      className={`min-h-[40px] px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-white text-slate-900 font-semibold shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter mode */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-600">絞り込み</div>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1">
                {FILTER_OPTIONS.map((opt) => {
                  const active = settings.filterMode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangeSettings({ ...settings, filterMode: opt.value })}
                      className={`min-h-[40px] px-2 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-white text-slate-900 font-semibold shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Count limit */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-600">出題数</div>
              <div className="grid grid-cols-4 gap-1.5 rounded-lg bg-slate-100 p-1">
                {LIMIT_OPTIONS.map((opt) => {
                  const active = settings.limit === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangeSettings({ ...settings, limit: opt.value })}
                      className={`min-h-[40px] px-2 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-white text-slate-900 font-semibold shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Summary & CTA */}
            <div className="border-t border-slate-200 pt-5 space-y-4">
              {actualCount > 0 ? (
                <div className="flex items-baseline justify-between text-sm text-slate-600 tabular-nums">
                  <span>出題予定</span>
                  <span>
                    <strong className="text-lg font-bold text-slate-900">{actualCount}</strong> 問
                    <span className="ml-1.5 text-xs text-slate-500">（目安 約{estMinutes}分）</span>
                  </span>
                </div>
              ) : (
                <p className="text-sm text-red-700 font-medium">
                  条件に一致する問題がありません。範囲または絞り込み条件を変更してください。
                </p>
              )}

              <button
                type="button"
                disabled={actualCount === 0}
                onClick={onStartQuiz}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-base font-semibold text-white hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <span>演習スタート（{actualCount}問）</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {stats.answered > 0 && (
                <button
                  type="button"
                  onClick={onResetRecords}
                  className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-red-700 transition-colors sm:hidden"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>学習履歴をリセット</span>
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};
