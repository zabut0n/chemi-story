import React from 'react';

export type AppView = 'setup' | 'quiz' | 'results';

interface HeaderProps {
  currentView: AppView;
  canStartQuiz: boolean;
  hasQuizSession: boolean;
  onGoSetup: () => void;
  onStartQuiz: () => void;
  onFinishQuiz: () => void;
  onOpenConstants: () => void;
  onResetRecords: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  canStartQuiz,
  hasQuizSession,
  onGoSetup,
  onStartQuiz,
  onFinishQuiz,
  onOpenConstants,
  onResetRecords,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 sm:gap-8 px-4 sm:px-6 h-14 sm:h-16">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={onGoSetup}
          className="text-sm sm:text-lg font-bold tracking-tight text-slate-900 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          Chemi-Story 化学演習
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="メインナビゲーション" className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={onGoSetup}
            className={`hidden sm:inline-block transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
              currentView === 'setup'
                ? 'border-blue-700 text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            出題設定
          </button>
          <button
            type="button"
            onClick={onOpenConstants}
            className="transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
          >
            原子量・定数
          </button>
          <button
            type="button"
            onClick={onResetRecords}
            className="hidden sm:inline-block transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
          >
            履歴リセット
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          {currentView === 'setup' && (
            <button
              type="button"
              disabled={!canStartQuiz}
              onClick={onStartQuiz}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              演習スタート
            </button>
          )}
          {currentView === 'quiz' && (
            <button
              type="button"
              onClick={hasQuizSession ? onFinishQuiz : onGoSetup}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {hasQuizSession ? '結果を見る' : '設定に戻る'}
            </button>
          )}
          {currentView === 'results' && (
            <button
              type="button"
              onClick={onGoSetup}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              範囲を変える
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
