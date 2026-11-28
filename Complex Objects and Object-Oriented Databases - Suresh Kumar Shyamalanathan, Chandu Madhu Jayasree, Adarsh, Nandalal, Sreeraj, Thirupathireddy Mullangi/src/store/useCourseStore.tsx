import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { LAB1_MILESTONES, LESSON_SEGMENTS, QUIZ_QUESTIONS, WARMUP_QUESTIONS } from '../data/courseData';
import type { AuthUser, CourseProgressState, RubricCriterion, StageId } from '../types/course';

const STORAGE_KEY = 'objectdb_course_progress_v1';

const DEFAULT_STATE: CourseProgressState = {
  learnerName: 'Student Learner',
  unlockedAllStages: false,
  warmupAnswers: {},
  segmentsRead: [],
  segmentVerifyAnswers: {},
  diagramHotspotsVisited: [],
  labPredictions: {},
  lab1Milestones: [],
  lab2Completed: false,
  lab3Completed: false,
  lab4Completed: false,
  quizAnswers: {},
  quizSubmitted: false,
  quizBestScore: null,
  assignment: {
    schemaCode: `CREATE TABLE film(id int PRIMARY KEY, doc jsonb);\nCREATE INDEX idx_film_cast ON film USING GIN (doc jsonb_path_ops);`,
    queryCode: `SELECT doc->>'title' AS title, doc#>>'{director,name}' AS director\nFROM film\nWHERE doc->'cast' @> '["Amy Adams"]';`,
    resultOutput: `Arrival | Denis Villeneuve\nHer | Spike Jonze\nAmerican Hustle | David O. Russell`,
    tradeoffDefense: '',
    submitted: false,
    autoScore: null,
    feedback: [],
  },
  peerReviews: {},
  selfAssessment: {},
};

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error';

interface CourseContextValue {
  state: CourseProgressState;
  authUser: AuthUser | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  stageStatus: Record<StageId, { unlocked: boolean; completed: boolean }>;
  overallPercent: number;
  gradeBreakdown: {
    labs: number;
    quiz: number;
    assignment: number;
    peerReview: number;
    total: number;
  };
  earnedBadges: { id: string; title: string; subtitle: string }[];
  signUp: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logOut: () => void;
  setLearnerName: (name: string) => void;
  toggleUnlockAll: () => void;
  answerWarmup: (qId: string, optionId: string) => void;
  markSegmentRead: (num: string) => void;
  answerSegmentVerify: (num: string, optionIdx: number) => void;
  visitHotspot: (id: string) => void;
  setLabPrediction: (labId: string, optionIdx: number) => void;
  recordLab1Milestones: (ids: string[]) => void;
  completeLab: (labKey: 'lab2Completed' | 'lab3Completed' | 'lab4Completed') => void;
  answerQuiz: (qId: string, optId: string) => void;
  submitQuiz: () => number;
  resetQuiz: () => void;
  updateAssignmentField: (field: 'schemaCode' | 'queryCode' | 'resultOutput' | 'tradeoffDefense', value: string) => void;
  submitAssignment: () => { score: number; feedback: string[] };
  submitPeerReview: (
    subId: string,
    scores: Record<RubricCriterion['id'], number>,
    instructorScores: Record<RubricCriterion['id'], number>,
    comment: string
  ) => number;
  setSelfAssessment: (outcomeId: string, rating: number) => void;
  loadAssignmentStarter: () => void;
  resetAllProgress: () => void;
}

const CourseContext = createContext<CourseContextValue | null>(null);

function normalizeLoadedState(raw: Partial<CourseProgressState>): CourseProgressState {
  const mergedAssignment = {
    ...DEFAULT_STATE.assignment,
    ...(raw.assignment || {}),
  };
  if (!mergedAssignment.submitted && !mergedAssignment.schemaCode.trim()) {
    mergedAssignment.schemaCode = DEFAULT_STATE.assignment.schemaCode;
  }
  return {
    ...DEFAULT_STATE,
    ...raw,
    assignment: mergedAssignment,
  };
}

function loadGuestState(): CourseProgressState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return normalizeLoadedState(JSON.parse(saved) as Partial<CourseProgressState>);
    }
  } catch {
    // ignore parse errors
  }
  return DEFAULT_STATE;
}

export function CourseProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CourseProgressState>(loadGuestState);
  // Session token lives strictly in React memory (never persisted to localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const skipNextSyncRef = useRef(false);

  // Guest local persistence when signed out
  useEffect(() => {
    if (authUser) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state, authUser]);

  // Cross-PC account cloud persistence when signed in
  useEffect(() => {
    if (!authToken || !authUser) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    setSyncStatus('syncing');
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/progress', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ progress: state }),
        });
        if (!res.ok) {
          setSyncStatus('error');
          return;
        }
        const data = (await res.json()) as { updatedAt?: string };
        setSyncStatus('synced');
        setLastSyncedAt(data.updatedAt || new Date().toISOString());
      } catch {
        setSyncStatus('error');
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [state, authToken, authUser]);

  const signUp = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          initialProgress: state,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        token?: string;
        user?: AuthUser;
        progress?: CourseProgressState;
      };
      if (!res.ok || !data.token || !data.user) {
        return { ok: false, error: data.error || 'Could not create account.' };
      }
      skipNextSyncRef.current = true;
      setAuthToken(data.token);
      setAuthUser(data.user);
      if (data.progress) {
        setState(normalizeLoadedState(data.progress));
      }
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while creating your account.' };
    }
  };

  const logIn = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        error?: string;
        token?: string;
        user?: AuthUser;
        progress?: CourseProgressState;
      };
      if (!res.ok || !data.token || !data.user) {
        return { ok: false, error: data.error || 'Invalid email or password.' };
      }
      skipNextSyncRef.current = true;
      setAuthToken(data.token);
      setAuthUser(data.user);
      if (data.progress) {
        setState(normalizeLoadedState(data.progress));
      }
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while signing in.' };
    }
  };

  const logOut = () => {
    setAuthToken(null);
    setAuthUser(null);
    setSyncStatus('local');
    setLastSyncedAt(null);
    setState(loadGuestState());
  };

  const stageStatus = useMemo<Record<StageId, { unlocked: boolean; completed: boolean }>>(() => {
    const stage1Done = WARMUP_QUESTIONS.every((q) => Boolean(state.warmupAnswers[q.id]));
    const stage2Done =
      state.segmentsRead.length >= 4 && state.diagramHotspotsVisited.length >= 4;
    const stage3Done =
      state.lab1Milestones.length >= 4 &&
      (state.lab2Completed || state.lab3Completed || state.lab4Completed);
    const stage4Done =
      (state.quizBestScore ?? 0) >= 70 && state.assignment.submitted;
    const stage5Done = Object.keys(state.selfAssessment).length >= 3;

    const unlockAll = state.unlockedAllStages;
    return {
      1: { unlocked: true, completed: stage1Done },
      2: { unlocked: unlockAll || stage1Done, completed: stage2Done },
      3: { unlocked: unlockAll || stage2Done, completed: stage3Done },
      4: { unlocked: unlockAll || stage3Done, completed: stage4Done },
      5: { unlocked: unlockAll || stage4Done, completed: stage5Done },
    };
  }, [state]);

  const gradeBreakdown = useMemo(() => {
    const lab1Ratio = Math.min(1, state.lab1Milestones.length / LAB1_MILESTONES.length);
    const otherLabs =
      (state.lab2Completed ? 1 : 0) +
      (state.lab3Completed ? 1 : 0) +
      (state.lab4Completed ? 1 : 0);
    const labsPct = Math.round(((lab1Ratio * 2 + otherLabs) / 5) * 100);
    const quizPct = state.quizBestScore ?? 0;
    const assignmentPct = state.assignment.autoScore ?? 0;
    const peerValues = Object.values(state.peerReviews);
    const peerPct =
      peerValues.length > 0
        ? Math.round(peerValues.reduce((acc, p) => acc + p.accuracy, 0) / peerValues.length)
        : 0;

    const total = Math.round(labsPct * 0.4 + quizPct * 0.3 + assignmentPct * 0.2 + peerPct * 0.1);
    return {
      labs: labsPct,
      quiz: quizPct,
      assignment: assignmentPct,
      peerReview: peerPct,
      total,
    };
  }, [state]);

  const overallPercent = useMemo(() => {
    const checkpoints = [
      WARMUP_QUESTIONS.filter((q) => state.warmupAnswers[q.id]).length / WARMUP_QUESTIONS.length,
      Math.min(1, state.segmentsRead.length / LESSON_SEGMENTS.length),
      Math.min(1, state.diagramHotspotsVisited.length / 8),
      state.lab1Milestones.length / LAB1_MILESTONES.length,
      ((state.lab2Completed ? 1 : 0) + (state.lab3Completed ? 1 : 0) + (state.lab4Completed ? 1 : 0)) / 3,
      state.quizBestScore !== null && state.quizBestScore >= 70 ? 1 : 0,
      state.assignment.submitted ? 1 : 0,
      Object.keys(state.peerReviews).length >= 1 ? 1 : 0,
    ];
    const sum = checkpoints.reduce((a, b) => a + b, 0);
    return Math.round((sum / checkpoints.length) * 100);
  }, [state]);

  const earnedBadges = useMemo(() => {
    const badges: { id: string; title: string; subtitle: string }[] = [];
    if (WARMUP_QUESTIONS.every((q) => Boolean(state.warmupAnswers[q.id]))) {
      badges.push({ id: 'b_warmup', title: 'Workload First', subtitle: 'Completed Stage 1 warm-up' });
    }
    if (state.diagramHotspotsVisited.length >= 8) {
      badges.push({ id: 'b_arch', title: 'Layer Tracer', subtitle: 'Explored all 8 architecture hotspots' });
    }
    if (state.lab1Milestones.length >= LAB1_MILESTONES.length) {
      badges.push({ id: 'b_sql', title: 'JSONB Catalog Builder', subtitle: 'Built catalog from empty schema to GIN EXPLAIN' });
    }
    if (state.lab2Completed) {
      badges.push({ id: 'b_oid', title: 'Identity Architect', subtitle: 'Completed OID vs Embedding simulation' });
    }
    if (state.lab3Completed && state.lab4Completed) {
      badges.push({ id: 'b_odl', title: 'ODMG & Workload Analyst', subtitle: 'Verified OQL & GIN workload trade-offs' });
    }
    if ((state.quizBestScore ?? 0) >= 70) {
      badges.push({ id: 'b_quiz', title: 'Model Scholar', subtitle: `Scored ${state.quizBestScore}% on the module quiz` });
    }
    if (state.assignment.submitted && Object.keys(state.peerReviews).length >= 2) {
      badges.push({ id: 'b_peer', title: 'Trade-off Defender', subtitle: 'Submitted defense & reviewed peers' });
    }
    return badges;
  }, [state]);

  const value: CourseContextValue = {
    state,
    authUser,
    syncStatus,
    lastSyncedAt,
    stageStatus,
    overallPercent,
    gradeBreakdown,
    earnedBadges,
    signUp,
    logIn,
    logOut,
    setLearnerName: (learnerName) => setState((prev) => ({ ...prev, learnerName })),
    toggleUnlockAll: () => setState((prev) => ({ ...prev, unlockedAllStages: !prev.unlockedAllStages })),
    answerWarmup: (qId, optionId) =>
      setState((prev) => ({
        ...prev,
        warmupAnswers: { ...prev.warmupAnswers, [qId]: optionId },
      })),
    markSegmentRead: (num) =>
      setState((prev) =>
        prev.segmentsRead.includes(num)
          ? prev
          : { ...prev, segmentsRead: [...prev.segmentsRead, num] }
      ),
    answerSegmentVerify: (num, optionIdx) =>
      setState((prev) => ({
        ...prev,
        segmentVerifyAnswers: { ...prev.segmentVerifyAnswers, [num]: optionIdx },
        segmentsRead: prev.segmentsRead.includes(num) ? prev.segmentsRead : [...prev.segmentsRead, num],
      })),
    visitHotspot: (id) =>
      setState((prev) =>
        prev.diagramHotspotsVisited.includes(id)
          ? prev
          : { ...prev, diagramHotspotsVisited: [...prev.diagramHotspotsVisited, id] }
      ),
    setLabPrediction: (labId, optionIdx) =>
      setState((prev) => ({
        ...prev,
        labPredictions: { ...prev.labPredictions, [labId]: optionIdx },
      })),
    recordLab1Milestones: (ids) =>
      setState((prev) => {
        const merged = Array.from(new Set([...prev.lab1Milestones, ...ids]));
        return merged.length === prev.lab1Milestones.length ? prev : { ...prev, lab1Milestones: merged };
      }),
    completeLab: (labKey) => setState((prev) => ({ ...prev, [labKey]: true })),
    answerQuiz: (qId, optId) =>
      setState((prev) => ({
        ...prev,
        quizAnswers: { ...prev.quizAnswers, [qId]: optId },
      })),
    submitQuiz: () => {
      let correct = 0;
      for (const q of QUIZ_QUESTIONS) {
        if (state.quizAnswers[q.id] === q.correctOptionId) correct++;
      }
      const pct = Math.round((correct / QUIZ_QUESTIONS.length) * 100);
      setState((prev) => ({
        ...prev,
        quizSubmitted: true,
        quizBestScore: prev.quizBestScore === null ? pct : Math.max(prev.quizBestScore, pct),
      }));
      return pct;
    },
    resetQuiz: () =>
      setState((prev) => ({
        ...prev,
        quizAnswers: {},
        quizSubmitted: false,
      })),
    updateAssignmentField: (field, value) =>
      setState((prev) => ({
        ...prev,
        assignment: { ...prev.assignment, [field]: value },
      })),
    submitAssignment: () => {
      const { schemaCode, queryCode, resultOutput, tradeoffDefense } = state.assignment;
      const feedback: string[] = [];
      let score = 0;

      if (/CREATE\s+TABLE/i.test(schemaCode) && /PRIMARY\s+KEY/i.test(schemaCode) && /jsonb/i.test(schemaCode)) {
        score += 25;
        feedback.push('Schema & Identity (25/25): Stable PRIMARY KEY and jsonb object column verified.');
      } else {
        score += 12;
        feedback.push('Schema & Identity (12/25): Include CREATE TABLE with PRIMARY KEY and jsonb column.');
      }

      if (/SELECT/i.test(queryCode) && (/#>>|->>/.test(queryCode)) && (/@>|\?/.test(queryCode))) {
        score += 25;
        feedback.push('Path & Actor Search Query (25/25): JSON path projection and cast containment verified.');
      } else {
        score += 12;
        feedback.push('Path & Actor Search Query (12/25): Combine ->> / #>> with an actor filter (@> or ?).');
      }

      if (resultOutput.trim().length > 12) {
        score += 25;
        feedback.push('Verified Result (25/25): Output rows documented.');
      } else {
        score += 10;
        feedback.push('Verified Result (10/25): Paste your query result rows.');
      }

      const words = tradeoffDefense.trim().split(/\s+/).filter(Boolean).length;
      const mentionsCosts = /read|write|index|gin|integrity|foreign|embed|reference|oid/i.test(tradeoffDefense);
      if (words >= 20 && mentionsCosts) {
        score += 25;
        feedback.push('Trade-off Defense (25/25): Strong workload-based justification citing concrete costs.');
      } else if (words >= 8) {
        score += 16;
        feedback.push('Trade-off Defense (16/25): Mention both benefits (read locality, GIN) and costs (write amplification, integrity).');
      } else {
        score += 8;
        feedback.push('Trade-off Defense (8/25): Expand your justification to explain why this fits the media catalog workload.');
      }

      setState((prev) => ({
        ...prev,
        assignment: {
          ...prev.assignment,
          submitted: true,
          autoScore: score,
          feedback,
        },
      }));
      return { score, feedback };
    },
    submitPeerReview: (subId, scores, instructorScores, comment) => {
      const diffs = (Object.keys(instructorScores) as RubricCriterion['id'][]).map((k) =>
        Math.abs((scores[k] ?? 0) - instructorScores[k])
      );
      const totalDiff = diffs.reduce((a, b) => a + b, 0);
      const accuracy = Math.max(40, Math.min(100, 100 - totalDiff));
      setState((prev) => ({
        ...prev,
        peerReviews: {
          ...prev.peerReviews,
          [subId]: { scores, comment, submitted: true, accuracy },
        },
      }));
      return accuracy;
    },
    setSelfAssessment: (outcomeId, rating) =>
      setState((prev) => ({
        ...prev,
        selfAssessment: { ...prev.selfAssessment, [outcomeId]: rating },
      })),
    loadAssignmentStarter: () =>
      setState((prev) => ({
        ...prev,
        assignment: {
          ...prev.assignment,
          schemaCode: DEFAULT_STATE.assignment.schemaCode,
          queryCode: prev.assignment.queryCode.trim()
            ? prev.assignment.queryCode
            : DEFAULT_STATE.assignment.queryCode,
          resultOutput: prev.assignment.resultOutput.trim()
            ? prev.assignment.resultOutput
            : DEFAULT_STATE.assignment.resultOutput,
        },
      })),
    resetAllProgress: () =>
      setState((prev) => ({
        ...DEFAULT_STATE,
        learnerName: authUser ? authUser.name : prev.learnerName,
      })),
  };

  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>;
}

export function useCourseStore() {
  const ctx = useContext(CourseContext);
  if (!ctx) throw new Error('useCourseStore must be used inside CourseProvider');
  return ctx;
}
