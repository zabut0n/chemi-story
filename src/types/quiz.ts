export type ChapterCategory = '基礎' | '理論' | '無機' | '有機' | '高分子';

export interface ChapterInfo {
  id: string;
  code: string;
  title: string;
  category: ChapterCategory;
  pageStart: number;
}

export interface ChoiceItem {
  num: number; // 1-based circled number (① = 1, ② = 2, ..., ⑩ = 10, 0 = 10)
  label: string;
}

export interface SubQuestion {
  key: string; // e.g. 'main', 'a', 'b', 'ア', 'イ', 'ウ'
  prompt?: string;
  selectCount?: number; // default 1; 2 when "2つ選べ"
  choices: ChoiceItem[];
  correctNums: number[]; // e.g. [6] or [3, 5]
}

export interface QuestionTable {
  headers: string[];
  rows: string[][];
}

export interface Question {
  id: number; // Problem number from the print (1..300)
  chapterId: string;
  topic: string; // e.g. "純物質", "分離操作"
  minutes: number;
  source: string; // e.g. "15センター追"
  prompt: string;
  images?: string[]; // e.g. ["/qimg/q004.png"]
  tables?: QuestionTable[];
  parts: SubQuestion[];
  explanation: string;
}

export type QuizOrder = 'sequential' | 'random';
export type QuizFilterMode = 'all' | 'unanswered' | 'wrong';

export interface QuizSettings {
  chapterIds: string[];
  order: QuizOrder;
  filterMode: QuizFilterMode;
  limit: number | null; // null = all matching questions
}

// Map of subQuestion key -> selected choice numbers
export type QuestionUserAnswer = Record<string, number[]>;

export interface QuestionRecord {
  questionId: number;
  attempts: number;
  correctCount: number;
  lastCorrect: boolean;
  lastAnsweredAt: number;
}

export interface SessionEntry {
  questionId: number;
  userAnswer: QuestionUserAnswer;
  isCorrect: boolean;
}
