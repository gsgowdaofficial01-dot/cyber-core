import {useEffect, useState} from 'react';
import {LEARNING_MODULES} from '../data/cybershieldData';
import {AudienceGroup, LearnerState, QuizAttempt, SurveyEntry} from '../types/cybershield';

const STORAGE_KEY = 'cybershield_learner_state_v1';

const DEFAULT_STATE: LearnerState = {
  profile: {
    displayName: '',
    audienceGroup: 'student',
    seniorMode: false,
    createdAt: new Date().toISOString(),
  },
  completedLessons: [],
  practiceCompleted: {},
  quizResults: {},
  certificateIssuedAt: null,
  certificateId: null,
  surveyEntries: [],
};

function generateCertificateId(name: string): string {
  const clean = (name || 'LEARNER')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 6)
    .padEnd(4, 'X');
  const hash = Math.abs(
    Array.from(name + new Date().toISOString().slice(0, 10)).reduce(
      (acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0,
      7,
    ),
  )
    .toString(36)
    .toUpperCase()
    .slice(0, 5);
  return `CS-1BCP308-${clean}-${hash}`;
}

export function useLearnerState() {
  const [state, setState] = useState<LearnerState>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;
      const parsed = JSON.parse(raw) as Partial<LearnerState>;
      return {
        ...DEFAULT_STATE,
        ...parsed,
        profile: {
          ...DEFAULT_STATE.profile,
          ...(parsed.profile || {}),
        },
        completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
        practiceCompleted: parsed.practiceCompleted || {},
        quizResults: parsed.quizResults || {},
        surveyEntries: Array.isArray(parsed.surveyEntries) ? parsed.surveyEntries : [],
      };
    } catch {
      return DEFAULT_STATE;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.profile.seniorMode) {
      root.classList.add('senior-mode');
    } else {
      root.classList.remove('senior-mode');
    }
  }, [state.profile.seniorMode]);

  const updateProfile = (updates: {
    displayName?: string;
    audienceGroup?: AudienceGroup;
    seniorMode?: boolean;
  }) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...updates,
      },
    }));
  };

  const markLessonRead = (moduleId: string) => {
    setState((prev) => {
      if (prev.completedLessons.includes(moduleId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, moduleId],
      };
    });
  };

  const recordPractice = (scenarioId: string, passed: boolean) => {
    setState((prev) => ({
      ...prev,
      practiceCompleted: {
        ...prev.practiceCompleted,
        [scenarioId]: passed,
      },
    }));
  };

  const submitQuizAttempt = (attempt: QuizAttempt) => {
    setState((prev) => {
      const nextResults = {
        ...prev.quizResults,
        [attempt.moduleId]: attempt,
      };
      const nextLessons = prev.completedLessons.includes(attempt.moduleId)
        ? prev.completedLessons
        : [...prev.completedLessons, attempt.moduleId];

      const allPassed = LEARNING_MODULES.every((m) => nextResults[m.id]?.passed);
      const shouldIssueCert = allPassed && prev.profile.displayName.trim().length > 0 && !prev.certificateId;

      return {
        ...prev,
        completedLessons: nextLessons,
        quizResults: nextResults,
        certificateIssuedAt: shouldIssueCert ? new Date().toISOString() : prev.certificateIssuedAt,
        certificateId: shouldIssueCert ? generateCertificateId(prev.profile.displayName) : prev.certificateId,
      };
    });
  };

  const issueCertificate = (learnerName?: string) => {
    setState((prev) => {
      const nameToUse = (learnerName ?? prev.profile.displayName).trim();
      if (!nameToUse) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          displayName: nameToUse,
        },
        certificateIssuedAt: prev.certificateIssuedAt || new Date().toISOString(),
        certificateId: prev.certificateId || generateCertificateId(nameToUse),
      };
    });
  };

  const addSurveyEntry = (entry: Omit<SurveyEntry, 'id' | 'submittedAt'>) => {
    setState((prev) => ({
      ...prev,
      surveyEntries: [
        {
          ...entry,
          id: `anon-${Date.now().toString(36)}`,
          submittedAt: new Date().toISOString(),
        },
        ...prev.surveyEntries,
      ],
    }));
  };

  const resetProgress = () => {
    setState(DEFAULT_STATE);
  };

  const passedCount = LEARNING_MODULES.filter((m) => state.quizResults[m.id]?.passed).length;
  const totalModules = LEARNING_MODULES.length;
  const averageScore =
    Object.values(state.quizResults).length > 0
      ? Math.round(
          Object.values(state.quizResults).reduce((sum, r) => sum + r.percentage, 0) /
            Object.values(state.quizResults).length,
        )
      : 0;
  const eligibleForCertificate = passedCount === totalModules;

  return {
    state,
    passedCount,
    totalModules,
    averageScore,
    eligibleForCertificate,
    updateProfile,
    markLessonRead,
    recordPractice,
    submitQuizAttempt,
    issueCertificate,
    addSurveyEntry,
    resetProgress,
  };
}
