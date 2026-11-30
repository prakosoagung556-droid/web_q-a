export type TabId = "forum" | "materi" | "games";

export type QuestionStatus = "pending" | "answered";

export type QuestionFilter = "all" | "pending" | "answered";

export interface Question {
  id: string;
  authorName: string;
  authorGroup: string;
  slideRef: number | null;
  content: string;
  status: QuestionStatus;
  upvotes: number;
  answer: string;
  answeredBy: string;
  createdAt: number | null;
  answeredAt: number | null;
}

export interface SlideChapter {
  id: string;
  startSlide: number;
  endSlide: number;
  title: string;
  summary: string;
  highlights: string[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  slideRef: string;
}
