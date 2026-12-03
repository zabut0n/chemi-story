import { ChapterInfo } from '../types/quiz';

export const CHAPTERS: ChapterInfo[] = [
  { id: 'ch00', code: '序章', title: '化学基礎の復習', category: '基礎', pageStart: 2 },
  { id: 'ch01', code: '第1章', title: '固体の構造', category: '理論', pageStart: 10 },
  { id: 'ch02', code: '第2章', title: '状態変化', category: '理論', pageStart: 14 },
  { id: 'ch03', code: '第3章', title: '気体の性質', category: '理論', pageStart: 17 },
  { id: 'ch04', code: '第4章', title: '溶液の性質', category: '理論', pageStart: 21 },
  { id: 'ch05', code: '第5章', title: '化学反応と熱・光', category: '理論', pageStart: 26 },
  { id: 'ch06', code: '第6章', title: '電池・電気分解', category: '理論', pageStart: 30 },
  { id: 'ch07', code: '第7章', title: '反応の速さ', category: '理論', pageStart: 35 },
  { id: 'ch08', code: '第8章', title: '化学平衡', category: '理論', pageStart: 38 },
  { id: 'ch09', code: '第9章', title: '非金属元素の性質', category: '無機', pageStart: 45 },
  { id: 'ch10', code: '第10章', title: '金属元素の性質', category: '無機', pageStart: 51 },
  { id: 'ch11', code: '第11章', title: '無機物質の性質（総合）', category: '無機', pageStart: 57 },
  { id: 'ch12', code: '第12章', title: '炭化水素', category: '有機', pageStart: 59 },
  { id: 'ch13', code: '第13章', title: '酸素を含む脂肪族化合物', category: '有機', pageStart: 63 },
  { id: 'ch14', code: '第14章', title: '芳香族化合物', category: '有機', pageStart: 68 },
  { id: 'ch15', code: '第15章', title: '天然高分子化合物', category: '高分子', pageStart: 75 },
  { id: 'ch16', code: '第16章', title: '合成高分子化合物', category: '高分子', pageStart: 80 },
];

export const ATOMIC_WEIGHTS: Array<{ symbol: string; value: string }> = [
  { symbol: 'H', value: '1.0' },
  { symbol: 'He', value: '4.0' },
  { symbol: 'C', value: '12' },
  { symbol: 'N', value: '14' },
  { symbol: 'O', value: '16' },
  { symbol: 'Na', value: '23' },
  { symbol: 'Mg', value: '24' },
  { symbol: 'Al', value: '27' },
  { symbol: 'S', value: '32' },
  { symbol: 'Cl', value: '35.5' },
  { symbol: 'Ar', value: '40' },
  { symbol: 'K', value: '39' },
  { symbol: 'Ca', value: '40' },
  { symbol: 'Fe', value: '56' },
  { symbol: 'Ni', value: '59' },
  { symbol: 'Cu', value: '64' },
  { symbol: 'Zn', value: '65' },
  { symbol: 'Ag', value: '108' },
  { symbol: 'Ba', value: '137' },
  { symbol: 'Pb', value: '207' },
];

export const PHYSICAL_CONSTANTS: Array<{ name: string; value: string }> = [
  { name: '水のイオン積 Kw', value: '1.0 × 10⁻¹⁴ [mol/L]²' },
  { name: 'アボガドロ定数 NA', value: '6.0 × 10²³ [/mol]' },
  { name: '標準状態での気体のモル体積', value: '22.4 L/mol' },
  { name: '気体定数 R', value: '8.3 × 10³ [Pa・L/(K・mol)]' },
  { name: 'ファラデー定数 F', value: '9.65 × 10⁴ [C/mol]' },
];
