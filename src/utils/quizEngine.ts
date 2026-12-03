import {
  ChapterCategory,
  ChapterInfo,
  Question,
  QuestionRecord,
  QuestionUserAnswer,
  QuizSettings,
  SubQuestion,
} from '../types/quiz';

const CIRCLED_NUMS: Record<number, string> = {
  0: '⓪',
  1: '①',
  2: '②',
  3: '③',
  4: '④',
  5: '⑤',
  6: '⑥',
  7: '⑦',
  8: '⑧',
  9: '⑨',
  10: '⑩',
};

export function formatChoiceSymbol(num: number): string {
  return CIRCLED_NUMS[num] ?? `(${num})`;
}

export function formatPartCorrectAnswer(part: SubQuestion): string {
  return [...part.correctNums]
    .sort((a, b) => a - b)
    .map(formatChoiceSymbol)
    .join('・');
}

export function isSubQuestionAnswered(part: SubQuestion, selectedNums: number[]): boolean {
  const required = part.selectCount ?? 1;
  return selectedNums.length === required;
}

export function isQuestionAnswered(question: Question, userAnswer: QuestionUserAnswer): boolean {
  return question.parts.every((part) => isSubQuestionAnswered(part, userAnswer[part.key] ?? []));
}

export function isSubQuestionCorrect(part: SubQuestion, selectedNums: number[]): boolean {
  const required = part.selectCount ?? 1;
  if (selectedNums.length !== required || part.correctNums.length !== required) {
    return false;
  }
  const a = [...selectedNums].sort((x, y) => x - y);
  const b = [...part.correctNums].sort((x, y) => x - y);
  return a.every((val, idx) => val === b[idx]);
}

export function isQuestionCorrect(question: Question, userAnswer: QuestionUserAnswer): boolean {
  return question.parts.every((part) => isSubQuestionCorrect(part, userAnswer[part.key] ?? []));
}

export function filterQuestions(
  questions: Question[],
  settings: QuizSettings,
  records: Record<number, QuestionRecord>,
): Question[] {
  const allowedChapters = new Set(settings.chapterIds);
  return questions
    .filter((q) => {
      if (!allowedChapters.has(q.chapterId)) return false;
      const rec = records[q.id];
      if (settings.filterMode === 'unanswered') {
        return !rec || rec.attempts === 0;
      }
      if (settings.filterMode === 'wrong') {
        return Boolean(rec && rec.attempts > 0 && !rec.lastCorrect);
      }
      return true;
    })
    .sort((a, b) => a.id - b.id);
}

export function shuffleQuestions(
  questions: Question[],
  rng: () => number = Math.random,
): Question[] {
  const copy = [...questions];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function buildQuizQueue(
  questions: Question[],
  settings: QuizSettings,
  records: Record<number, QuestionRecord>,
  rng: () => number = Math.random,
): Question[] {
  const filtered = filterQuestions(questions, settings, records);
  const ordered = settings.order === 'random' ? shuffleQuestions(filtered, rng) : filtered;
  if (settings.limit !== null && settings.limit > 0) {
    return ordered.slice(0, settings.limit);
  }
  return ordered;
}

export interface ChapterStats {
  chapterId: string;
  total: number;
  answered: number;
  correct: number;
  wrong: number;
}

export interface OverallProgressStats {
  total: number;
  answered: number;
  correct: number;
  wrong: number;
  accuracy: number;
  byChapter: Record<string, ChapterStats>;
}

export function computeProgressStats(
  questions: Question[],
  records: Record<number, QuestionRecord>,
  chapters: ChapterInfo[],
): OverallProgressStats {
  const byChapter: Record<string, ChapterStats> = {};
  for (const ch of chapters) {
    byChapter[ch.id] = {
      chapterId: ch.id,
      total: 0,
      answered: 0,
      correct: 0,
      wrong: 0,
    };
  }

  let total = 0;
  let answered = 0;
  let correct = 0;
  let wrong = 0;

  for (const q of questions) {
    total += 1;
    const chStat = byChapter[q.chapterId];
    if (chStat) {
      chStat.total += 1;
    }

    const rec = records[q.id];
    if (rec && rec.attempts > 0) {
      answered += 1;
      if (chStat) chStat.answered += 1;
      if (rec.lastCorrect) {
        correct += 1;
        if (chStat) chStat.correct += 1;
      } else {
        wrong += 1;
        if (chStat) chStat.wrong += 1;
      }
    }
  }

  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  return { total, answered, correct, wrong, accuracy, byChapter };
}

export function getPresetChapterIds(
  preset: 'all' | 'none' | ChapterCategory,
  chapters: ChapterInfo[],
): string[] {
  if (preset === 'all') return chapters.map((c) => c.id);
  if (preset === 'none') return [];
  return chapters.filter((c) => c.category === preset).map((c) => c.id);
}

export function getEstimatedMinutes(questions: Question[]): number {
  return questions.reduce((sum, q) => sum + q.minutes, 0);
}
