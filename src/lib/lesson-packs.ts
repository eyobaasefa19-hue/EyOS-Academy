import eyosLingua from "../data/eyoslingua.json";
import aiPrompt from "../data/lesson-packs/ai-prompt-engineering.json";
import flutter from "../data/lesson-packs/flutter-mobile-mastery.json";

export type QuizQuestion = {
  question: string;
  options: string[];
  answer: number;
  explanation?: string;
};

export type LessonExample = {
  type: string;
  prompt: string;
  explanation?: string;
};

export type LessonExercise = {
  instruction: string;
  sampleAnswer?: string;
};

export type LessonItem = {
  title: string;
  level?: string;
  desc?: string;
  grammar?: string[];
  vocab?: unknown[];
  objectives?: string[];
  examples?: LessonExample[];
  exercise?: LessonExercise;
  commonMistakes?: string[];
  quiz?: QuizQuestion[];
};

/** ኮርስ slug → ትምህርቶች። አዲስ ፓኬጅ ሲጨመር እዚህ ያስመዝግቡት። */
export const LESSON_PACKS: Record<string, LessonItem[]> = {
  "eyoslingua-lessons": (eyosLingua as { lessons: LessonItem[] }).lessons,
  "ai-prompt-engineering": (aiPrompt as { lessons: LessonItem[] }).lessons,
  "flutter-mobile-mastery": (flutter as { lessons: LessonItem[] }).lessons,
};
