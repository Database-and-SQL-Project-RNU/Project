export type AppRoute =
  | 'overview'
  | 'learn'
  | 'labs'
  | 'assess'
  | 'playground'
  | 'lesson-plan';

export type StageId = 1 | 2 | 3 | 4 | 5;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface WarmupQuestion {
  id: string;
  question: string;
  context: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    explanation: string;
  }[];
}

export interface LessonSegment {
  number: string; // "01/08" .. "08/08"
  index: number;
  title: string;
  durationMinutes: number;
  summary: string;
  concepts: string[];
  promptQuestion: string;
  bodyParagraphs: string[];
  codeExample?: {
    label: string;
    language: 'sql' | 'odl' | 'json';
    code: string;
  };
  askPredictVerify: {
    ask: string;
    predictOptions: string[];
    correctIndex: number;
    verifyExplanation: string;
  };
  speakerNotes: string[];
}

export interface ArchitectureHotspot {
  id: string;
  step: number;
  layer: 'Client' | 'Logical' | 'Physical' | 'Result';
  title: string;
  summary: string;
  detail: string;
  exampleCode: string;
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  codeSnippet?: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
  misconceptions: Record<string, string>;
}

export interface RubricCriterion {
  id: 'schema' | 'query' | 'result' | 'tradeoff';
  title: string;
  maxPoints: number;
  description: string;
}

export interface SampleSubmission {
  id: string;
  studentName: string;
  approach: string;
  schemaCode: string;
  queryCode: string;
  resultOutput: string;
  tradeoffDefense: string;
  instructorScores: Record<RubricCriterion['id'], number>;
  instructorNote: string;
}

export interface LabMilestone {
  id: string;
  label: string;
  hint: string;
}

export interface FilmDoc {
  title: string;
  year?: number;
  genre?: string;
  director: {
    id?: string;
    name: string;
    country?: string;
  };
  cast: string[];
  rating?: number;
}

export interface TableRow {
  id: number;
  doc: Record<string, unknown>;
}

export interface TableSchema {
  name: string;
  columns: { name: string; type: string; primaryKey?: boolean }[];
  rows: TableRow[];
  indexes: {
    name: string;
    column: string;
    type: 'BTREE' | 'GIN';
    operatorClass?: string;
  }[];
}

export interface SqlExecutionResult {
  ok: boolean;
  statementType: 'CREATE' | 'INSERT' | 'SELECT' | 'UPDATE' | 'DELETE' | 'INDEX' | 'EXPLAIN' | 'DROP' | 'OQL' | 'ERROR';
  message: string;
  columns?: string[];
  rows?: Record<string, unknown>[];
  explainLines?: string[];
  executionMs: number;
  usedIndex?: string;
  triggeredMilestones?: string[];
}

export interface CourseProgressState {
  learnerName: string;
  unlockedAllStages: boolean;
  warmupAnswers: Record<string, string>;
  segmentsRead: string[]; // "01/08" .. "08/08"
  segmentVerifyAnswers: Record<string, number>;
  diagramHotspotsVisited: string[];
  labPredictions: Record<string, number>;
  lab1Milestones: string[];
  lab2Completed: boolean;
  lab3Completed: boolean;
  lab4Completed: boolean;
  quizAnswers: Record<string, string>;
  quizSubmitted: boolean;
  quizBestScore: number | null;
  assignment: {
    schemaCode: string;
    queryCode: string;
    resultOutput: string;
    tradeoffDefense: string;
    submitted: boolean;
    autoScore: number | null;
    feedback: string[];
  };
  peerReviews: Record<
    string,
    {
      scores: Record<RubricCriterion['id'], number>;
      comment: string;
      submitted: boolean;
      accuracy: number;
    }
  >;
  selfAssessment: Record<string, number>;
}
