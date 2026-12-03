import { Question } from '../../types/quiz';
import { CH00_QUESTIONS } from './ch00';
import { CH01_04_QUESTIONS } from './ch01_04';
import { CH05_08_QUESTIONS } from './ch05_08';
import { CH09_11_QUESTIONS } from './ch09_11';
import { CH12_14_QUESTIONS } from './ch12_14';
import { CH15_16_QUESTIONS } from './ch15_16';

export const ALL_QUESTIONS: Question[] = [
  ...CH00_QUESTIONS,
  ...CH01_04_QUESTIONS,
  ...CH05_08_QUESTIONS,
  ...CH09_11_QUESTIONS,
  ...CH12_14_QUESTIONS,
  ...CH15_16_QUESTIONS,
].sort((a, b) => a.id - b.id);

export const QUESTION_BY_ID: Record<number, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q]),
);
