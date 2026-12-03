import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConstantsModal } from './components/ConstantsModal';
import { AppView, Header } from './components/Header';
import { QuizStage } from './components/QuizStage';
import { ResultsView } from './components/ResultsView';
import { SetupView } from './components/SetupView';
import { CHAPTERS } from './data/chapters';
import { ALL_QUESTIONS, QUESTION_BY_ID } from './data/questions';
import {
  Question,
  QuestionRecord,
  QuestionUserAnswer,
  QuizSettings,
  SessionEntry,
} from './types/quiz';
import {
  buildQuizQueue,
  computeProgressStats,
  filterQuestions,
  isQuestionAnswered,
  isQuestionCorrect,
} from './utils/quizEngine';

const RECORDS_STORAGE_KEY = 'chemi_story_records_v1';
const SETTINGS_STORAGE_KEY = 'chemi_story_settings_v1';

const DEFAULT_SETTINGS: QuizSettings = {
  chapterIds: CHAPTERS.map((c) => c.id),
  order: 'sequential',
  filterMode: 'all',
  limit: null,
};

function loadRecords(): Record<number, QuestionRecord> {
  try {
    const raw = window.localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<number, QuestionRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadSettings(): QuizSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<QuizSettings>;
    return {
      chapterIds: Array.isArray(parsed.chapterIds)
        ? parsed.chapterIds
        : DEFAULT_SETTINGS.chapterIds,
      order: parsed.order === 'random' ? 'random' : 'sequential',
      filterMode:
        parsed.filterMode === 'unanswered' || parsed.filterMode === 'wrong'
          ? parsed.filterMode
          : 'all',
      limit:
        parsed.limit === null || (typeof parsed.limit === 'number' && parsed.limit > 0)
          ? parsed.limit
          : null,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [records, setRecords] = useState<Record<number, QuestionRecord>>(loadRecords);
  const [settings, setSettings] = useState<QuizSettings>(loadSettings);
  const [view, setView] = useState<AppView>('setup');
  const [constantsOpen, setConstantsOpen] = useState(false);

  const [queue, setQueue] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersByQuestionId, setAnswersByQuestionId] = useState<
    Record<number, QuestionUserAnswer>
  >({});
  const [evaluatedByQuestionId, setEvaluatedByQuestionId] = useState<Record<number, boolean>>({});
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore quota errors
    }
  }, [records]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }, [settings]);

  const matchingQuestions = useMemo(
    () => filterQuestions(ALL_QUESTIONS, settings, records),
    [settings, records],
  );

  const stats = useMemo(
    () => computeProgressStats(ALL_QUESTIONS, records, CHAPTERS),
    [records],
  );

  const startSessionWithQueue = useCallback((nextQueue: Question[]) => {
    if (nextQueue.length === 0) return;
    setQueue(nextQueue);
    setCurrentIndex(0);
    setAnswersByQuestionId({});
    setEvaluatedByQuestionId({});
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleStartQuiz = useCallback(() => {
    const nextQueue = buildQuizQueue(ALL_QUESTIONS, settings, records);
    startSessionWithQueue(nextQueue);
  }, [settings, records, startSessionWithQueue]);

  // Support ?autostart=1 for direct quiz launch
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const nextQueue = buildQuizQueue(ALL_QUESTIONS, DEFAULT_SETTINGS, {});
      startSessionWithQueue(nextQueue);
    }
  }, [startSessionWithQueue]);

  const handleSelectAnswer = useCallback(
    (question: Question, partKey: string, choiceNum: number) => {
      if (evaluatedByQuestionId[question.id]) return;

      const part = question.parts.find((p) => p.key === partKey);
      if (!part) return;

      const prevAnswer = answersByQuestionId[question.id] ?? {};
      const prevSelected = prevAnswer[partKey] ?? [];
      const requiredCount = part.selectCount ?? 1;

      let nextSelected: number[];
      if (requiredCount === 1) {
        nextSelected = [choiceNum];
      } else if (prevSelected.includes(choiceNum)) {
        nextSelected = prevSelected.filter((n) => n !== choiceNum);
      } else if (prevSelected.length < requiredCount) {
        nextSelected = [...prevSelected, choiceNum];
      } else {
        nextSelected = [...prevSelected.slice(1), choiceNum];
      }

      const nextAnswer: QuestionUserAnswer = {
        ...prevAnswer,
        [partKey]: nextSelected,
      };

      setAnswersByQuestionId((prev) => ({
        ...prev,
        [question.id]: nextAnswer,
      }));

      if (isQuestionAnswered(question, nextAnswer)) {
        const correct = isQuestionCorrect(question, nextAnswer);
        setEvaluatedByQuestionId((prev) => ({
          ...prev,
          [question.id]: true,
        }));
        setRecords((prev) => {
          const existing = prev[question.id];
          return {
            ...prev,
            [question.id]: {
              questionId: question.id,
              attempts: (existing?.attempts ?? 0) + 1,
              correctCount: (existing?.correctCount ?? 0) + (correct ? 1 : 0),
              lastCorrect: correct,
              lastAnsweredAt: Date.now(),
            },
          };
        });
      }
    },
    [answersByQuestionId, evaluatedByQuestionId],
  );

  const sessionEntries: SessionEntry[] = useMemo(
    () =>
      queue
        .filter((q) => evaluatedByQuestionId[q.id])
        .map((q) => {
          const userAnswer = answersByQuestionId[q.id] ?? {};
          return {
            questionId: q.id,
            userAnswer,
            isCorrect: isQuestionCorrect(q, userAnswer),
          };
        }),
    [queue, evaluatedByQuestionId, answersByQuestionId],
  );

  const handleRetryWrong = useCallback(
    (wrongIds: number[]) => {
      const wrongQueue = wrongIds
        .map((id) => QUESTION_BY_ID[id])
        .filter((q): q is Question => Boolean(q));
      startSessionWithQueue(wrongQueue);
    },
    [startSessionWithQueue],
  );

  const handleConfirmReset = () => {
    setRecords({});
    setConfirmResetOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Header
        currentView={view}
        canStartQuiz={matchingQuestions.length > 0}
        hasQuizSession={sessionEntries.length > 0}
        onGoSetup={() => setView('setup')}
        onStartQuiz={handleStartQuiz}
        onFinishQuiz={() => setView('results')}
        onOpenConstants={() => setConstantsOpen(true)}
        onResetRecords={() => setConfirmResetOpen(true)}
      />

      {view === 'setup' && (
        <SetupView
          settings={settings}
          matchingQuestions={matchingQuestions}
          stats={stats}
          records={records}
          onChangeSettings={setSettings}
          onStartQuiz={handleStartQuiz}
          onResetRecords={() => setConfirmResetOpen(true)}
        />
      )}

      {view === 'quiz' && queue[currentIndex] && (
        <QuizStage
          questions={queue}
          currentIndex={currentIndex}
          answersByQuestionId={answersByQuestionId}
          evaluatedByQuestionId={evaluatedByQuestionId}
          onSelectAnswer={handleSelectAnswer}
          onPrev={() => {
            setCurrentIndex((i) => Math.max(0, i - 1));
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onNext={() => {
            setCurrentIndex((i) => Math.min(queue.length - 1, i + 1));
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onFinish={() => {
            setView('results');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
        />
      )}

      {view === 'results' && (
        <ResultsView
          entries={sessionEntries}
          totalPlanned={queue.length}
          onRetryWrong={handleRetryWrong}
          onRetrySame={handleStartQuiz}
          onGoSetup={() => setView('setup')}
        />
      )}

      <ConstantsModal open={constantsOpen} onClose={() => setConstantsOpen(false)} />

      {/* Custom accessible confirmation overlay for history reset (avoiding window.confirm/alert) */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
        >
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-xl">
            <h2 id="reset-dialog-title" className="text-base font-bold text-slate-900">
              学習履歴をリセットしますか？
            </h2>
            <p className="text-sm text-slate-600">
              解答済み数・正答率・間違えた問題の記録がすべて消去されます。
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="min-h-[40px] px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[40px] px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
              >
                リセットする
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
