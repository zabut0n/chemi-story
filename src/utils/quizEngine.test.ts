import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUESTIONS, QUESTION_BY_ID } from '../data/questions';
import { QuestionRecord, QuizSettings } from '../types/quiz';
import {
  buildQuizQueue,
  computeProgressStats,
  filterQuestions,
  formatChoiceSymbol,
  formatPartCorrectAnswer,
  getPresetChapterIds,
  isQuestionAnswered,
  isQuestionCorrect,
  isSubQuestionCorrect,
} from './quizEngine';

test('dataset integrity: all 242 questions have valid metadata, choices, explanations, and images', () => {
  assert.equal(ALL_QUESTIONS.length, 242);

  const chapterIds = new Set(CHAPTERS.map((c) => c.id));
  const seenIds = new Set<number>();

  for (const q of ALL_QUESTIONS) {
    assert.ok(!seenIds.has(q.id), `Duplicate question id: ${q.id}`);
    seenIds.add(q.id);
    assert.ok(chapterIds.has(q.chapterId), `Invalid chapterId on Q${q.id}: ${q.chapterId}`);
    assert.ok(q.prompt.trim().length > 0, `Empty prompt on Q${q.id}`);
    assert.ok(q.explanation.trim().length > 0, `Empty explanation on Q${q.id}`);
    assert.ok(q.parts.length >= 1, `No parts on Q${q.id}`);

    const seenPartKeys = new Set<string>();
    for (const part of q.parts) {
      assert.ok(!seenPartKeys.has(part.key), `Duplicate part key on Q${q.id}: ${part.key}`);
      seenPartKeys.add(part.key);

      const expectedCount = part.selectCount ?? 1;
      assert.equal(
        part.correctNums.length,
        expectedCount,
        `Q${q.id} part ${part.key} expected ${expectedCount} answers, got ${part.correctNums.length}`,
      );

      const choiceNums = new Set(part.choices.map((c) => c.num));
      assert.equal(
        choiceNums.size,
        part.choices.length,
        `Duplicate choice num on Q${q.id} part ${part.key}`,
      );

      for (const ans of part.correctNums) {
        assert.ok(
          choiceNums.has(ans),
          `Q${q.id} part ${part.key} correct num ${ans} missing from choices`,
        );
      }
    }

    if (q.images) {
      for (const imgPath of q.images) {
        assert.ok(imgPath.startsWith('/qimg/'), `Unexpected image path on Q${q.id}: ${imgPath}`);
        const diskPath = path.resolve(process.cwd(), 'public', imgPath.slice(1));
        assert.ok(fs.existsSync(diskPath), `Missing image file on disk for Q${q.id}: ${diskPath}`);
      }
    }
  }
});

test('formatChoiceSymbol and formatPartCorrectAnswer handle circled numerals', () => {
  assert.equal(formatChoiceSymbol(1), '①');
  assert.equal(formatChoiceSymbol(9), '⑨');
  assert.equal(formatChoiceSymbol(10), '⑩');
  assert.equal(formatChoiceSymbol(0), '⓪');

  const q27 = QUESTION_BY_ID[27];
  assert.ok(q27);
  assert.equal(formatPartCorrectAnswer(q27.parts[0]), '③・⑤');
});

test('grading handles single-choice, multi-select (2つ選べ), and multi-part questions', () => {
  const q1 = QUESTION_BY_ID[1];
  assert.equal(isQuestionAnswered(q1, { main: [6] }), true);
  assert.equal(isQuestionCorrect(q1, { main: [6] }), true);
  assert.equal(isQuestionCorrect(q1, { main: [5] }), false);

  // Multi-select Q27 (2つ選べ: [3, 5], order-independent)
  const q27 = QUESTION_BY_ID[27];
  assert.equal(isQuestionAnswered(q27, { main: [3] }), false);
  assert.equal(isQuestionAnswered(q27, { main: [5, 3] }), true);
  assert.equal(isQuestionCorrect(q27, { main: [5, 3] }), true);
  assert.equal(isSubQuestionCorrect(q27.parts[0], [3, 4]), false);

  // Multi-part Q293 (A: [4], B: [2])
  const q293 = QUESTION_BY_ID[293];
  assert.equal(isQuestionAnswered(q293, { A: [4] }), false);
  assert.equal(isQuestionAnswered(q293, { A: [4], B: [2] }), true);
  assert.equal(isQuestionCorrect(q293, { A: [4], B: [2] }), true);
  assert.equal(isQuestionCorrect(q293, { A: [4], B: [1] }), false);
});

test('filtering, sequential vs random ordering, and limit work deterministically', () => {
  const records: Record<number, QuestionRecord> = {
    272: { questionId: 272, attempts: 1, correctCount: 1, lastCorrect: true, lastAnsweredAt: 100 },
    273: { questionId: 273, attempts: 1, correctCount: 0, lastCorrect: false, lastAnsweredAt: 200 },
  };

  const baseSettings: QuizSettings = {
    chapterIds: ['ch15'],
    order: 'sequential',
    filterMode: 'all',
    limit: null,
  };

  const ch15All = filterQuestions(ALL_QUESTIONS, baseSettings, records);
  assert.equal(ch15All.length, 11);
  assert.deepEqual(
    ch15All.map((q) => q.id),
    [272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282],
  );

  const ch15Unanswered = filterQuestions(
    ALL_QUESTIONS,
    { ...baseSettings, filterMode: 'unanswered' },
    records,
  );
  assert.equal(ch15Unanswered.length, 9);
  assert.equal(ch15Unanswered.some((q) => q.id === 272 || q.id === 273), false);

  const ch15Wrong = filterQuestions(
    ALL_QUESTIONS,
    { ...baseSettings, filterMode: 'wrong' },
    records,
  );
  assert.deepEqual(
    ch15Wrong.map((q) => q.id),
    [273],
  );

  // Deterministic RNG shuffle
  let seed = 0.25;
  const pseudoRng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const randomized = buildQuizQueue(
    ALL_QUESTIONS,
    { ...baseSettings, order: 'random', limit: 5 },
    records,
    pseudoRng,
  );
  assert.equal(randomized.length, 5);
  assert.notDeepEqual(
    randomized.map((q) => q.id),
    [272, 273, 274, 275, 276],
  );
});

test('progress stats and category presets calculate accurately', () => {
  const records: Record<number, QuestionRecord> = {
    1: { questionId: 1, attempts: 1, correctCount: 1, lastCorrect: true, lastAnsweredAt: 10 },
    2: { questionId: 2, attempts: 2, correctCount: 1, lastCorrect: false, lastAnsweredAt: 20 },
  };

  const stats = computeProgressStats(ALL_QUESTIONS, records, CHAPTERS);
  assert.equal(stats.total, 242);
  assert.equal(stats.answered, 2);
  assert.equal(stats.correct, 1);
  assert.equal(stats.wrong, 1);
  assert.equal(stats.accuracy, 50);
  assert.equal(stats.byChapter.ch00.total, 30);
  assert.equal(stats.byChapter.ch00.answered, 2);

  assert.deepEqual(getPresetChapterIds('高分子', CHAPTERS), ['ch15', 'ch16']);
  assert.deepEqual(getPresetChapterIds('基礎', CHAPTERS), ['ch00']);
  assert.deepEqual(getPresetChapterIds('none', CHAPTERS), []);
});
