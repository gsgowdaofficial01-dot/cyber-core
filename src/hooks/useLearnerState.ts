import {useCallback, useEffect, useRef, useState} from 'react';
import {onAuthStateChanged, signInWithPopup, signOut, type User} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {LEARNING_MODULES} from '../data/cybershieldData';
import {auth, db, googleProvider, handleFirestoreError, OperationType} from '../firebase';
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

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function sanitizeDisplayName(rawName: string, fallbackName?: string | null): string {
  const cleaned = (rawName || fallbackName || 'CyberShield Learner').trim().slice(0, 80);
  return cleaned.length > 0 ? cleaned : 'CyberShield Learner';
}

export function useLearnerState() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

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

  const stateRef = useRef(state);
  stateRef.current = state;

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

  const ensureUserProfileDoc = useCallback(async (currentUser: User) => {
    if (!currentUser.emailVerified) return;
    const userPath = `users/${currentUser.uid}`;
    const userRef = doc(db, 'users', currentUser.uid);
    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const current = stateRef.current;
        const safeName = sanitizeDisplayName(current.profile.displayName, currentUser.displayName);
        const safeLessons = current.completedLessons.slice(0, 10);
        await setDoc(userRef, {
          uid: currentUser.uid,
          displayName: safeName,
          audienceGroup: current.profile.audienceGroup,
          seniorMode: current.profile.seniorMode,
          completedLessons: safeLessons,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  }, []);

  const loadCloudData = useCallback(
    async (currentUser: User) => {
      if (!currentUser.emailVerified) return;
      const uid = currentUser.uid;
      await ensureUserProfileDoc(currentUser);

      // Load user profile
      let cloudProfile: Partial<LearnerState['profile']> = {};
      let cloudCompletedLessons: string[] = [];
      try {
        const userSnap = await getDoc(doc(db, 'users', uid));
        if (userSnap.exists()) {
          const data = userSnap.data();
          cloudProfile = {
            displayName: typeof data.displayName === 'string' ? data.displayName : '',
            audienceGroup: (data.audienceGroup as AudienceGroup) || 'student',
            seniorMode: Boolean(data.seniorMode),
            createdAt: toIsoString(data.createdAt),
          };
          cloudCompletedLessons = Array.isArray(data.completedLessons)
            ? (data.completedLessons as string[]).slice(0, 10)
            : [];
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      }

      // Load quiz results
      const cloudQuizzes: Record<string, QuizAttempt> = {};
      try {
        const quizSnap = await getDocs(query(collection(db, 'users', uid, 'quizResults'), limit(20)));
        quizSnap.forEach((docSnap) => {
          const d = docSnap.data();
          const moduleId = String(d.moduleId || docSnap.id);
          cloudQuizzes[moduleId] = {
            moduleId,
            score: Number(d.score || 0),
            total: Number(d.total || 1),
            percentage: Number(d.percentage || 0),
            passed: Boolean(d.passed),
            selectedAnswers: stateRef.current.quizResults[moduleId]?.selectedAnswers || {},
            attemptDate: toIsoString(d.attemptDate),
          };
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `users/${uid}/quizResults`);
      }

      // Load practice results
      const cloudPractice: Record<string, boolean> = {};
      try {
        const pracSnap = await getDocs(query(collection(db, 'users', uid, 'practice'), limit(20)));
        pracSnap.forEach((docSnap) => {
          const d = docSnap.data();
          const scenarioId = String(d.scenarioId || docSnap.id);
          cloudPractice[scenarioId] = Boolean(d.passed);
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `users/${uid}/practice`);
      }

      // Load certificate
      let cloudCertId: string | null = null;
      let cloudCertDate: string | null = null;
      try {
        const certSnap = await getDocs(query(collection(db, 'users', uid, 'certificates'), limit(5)));
        if (!certSnap.empty) {
          const d = certSnap.docs[0].data();
          cloudCertId = String(d.certificateId || certSnap.docs[0].id);
          cloudCertDate = toIsoString(d.issuedAt);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `users/${uid}/certificates`);
      }

      // Load user's own anonymized survey entries
      const cloudSurveys: SurveyEntry[] = [];
      try {
        const surveySnap = await getDocs(
          query(collection(db, 'surveys'), where('userId', '==', uid), limit(50)),
        );
        surveySnap.forEach((docSnap) => {
          const d = docSnap.data();
          cloudSurveys.push({
            id: docSnap.id,
            submittedAt: toIsoString(d.submittedAt),
            consentGiven: Boolean(d.consentGiven),
            audienceGroup: (d.audienceGroup as AudienceGroup) || 'student',
            confidenceBefore: Number(d.confidenceBefore || 3),
            confidenceAfter: Number(d.confidenceAfter || 5),
            mostUsefulModule: String(d.mostUsefulModule || ''),
            readabilityRating:
              d.readabilityRating === 'Needs Simplification' ? 'Needs Simplification' : 'Clear',
            feedbackNote: String(d.feedbackNote || ''),
          });
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'surveys');
      }

      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...cloudProfile,
          displayName: cloudProfile.displayName || prev.profile.displayName || currentUser.displayName || '',
        },
        completedLessons: Array.from(new Set([...prev.completedLessons, ...cloudCompletedLessons])).slice(0, 10),
        practiceCompleted: {...prev.practiceCompleted, ...cloudPractice},
        quizResults: {...prev.quizResults, ...cloudQuizzes},
        certificateId: cloudCertId || prev.certificateId,
        certificateIssuedAt: cloudCertDate || prev.certificateIssuedAt,
        surveyEntries: cloudSurveys.length > 0 ? cloudSurveys : prev.surveyEntries,
      }));
    },
    [ensureUserProfileDoc],
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void loadCloudData(nextUser).catch(() => {
          // Error already logged/thrown cleanly
        });
      }
    });
    return unsubscribe;
  }, [loadCloudData]);

  const signInWithGoogle = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as {code?: string})?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Sign-in was cancelled. Click the button again whenever you are ready.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the sign-in popup. Please allow popups for this site and try again.');
      } else {
        setAuthError('Unable to complete Google Sign-In right now. Please try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const signOutUser = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOut(auth);
    } catch {
      setAuthError('Unable to sign out right now. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const syncProfileDoc = useCallback(
    async (nextProfile: LearnerState['profile'], completedLessons: string[]) => {
      if (!user || !user.emailVerified) return;
      const path = `users/${user.uid}`;
      await ensureUserProfileDoc(user);
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: sanitizeDisplayName(nextProfile.displayName, user.displayName),
          audienceGroup: nextProfile.audienceGroup,
          seniorMode: nextProfile.seniorMode,
          completedLessons: completedLessons.slice(0, 10),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, ensureUserProfileDoc],
  );

  const updateProfile = (
    updates: {
      displayName?: string;
      audienceGroup?: AudienceGroup;
      seniorMode?: boolean;
    },
    options?: {syncCloud?: boolean},
  ) => {
    setState((prev) => {
      const nextProfile = {
        ...prev.profile,
        ...updates,
      };
      if (options?.syncCloud !== false && user) {
        void syncProfileDoc(nextProfile, prev.completedLessons);
      }
      return {
        ...prev,
        profile: nextProfile,
      };
    });
  };

  const persistProfileNameToCloud = () => {
    if (!user) return;
    void syncProfileDoc(stateRef.current.profile, stateRef.current.completedLessons);
  };

  const markLessonRead = (moduleId: string) => {
    setState((prev) => {
      if (prev.completedLessons.includes(moduleId)) return prev;
      const nextLessons = [...prev.completedLessons, moduleId].slice(0, 10);
      if (user) {
        void syncProfileDoc(prev.profile, nextLessons);
      }
      return {
        ...prev,
        completedLessons: nextLessons,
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

    if (user && user.emailVerified) {
      const uid = user.uid;
      const path = `users/${uid}/practice/${scenarioId}`;
      void (async () => {
        await ensureUserProfileDoc(user);
        try {
          await setDoc(doc(db, 'users', uid, 'practice', scenarioId), {
            userId: uid,
            scenarioId: scenarioId.slice(0, 64),
            passed,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      })();
    }
  };

  const submitQuizAttempt = (attempt: QuizAttempt) => {
    setState((prev) => {
      const nextResults = {
        ...prev.quizResults,
        [attempt.moduleId]: attempt,
      };
      const nextLessons = prev.completedLessons.includes(attempt.moduleId)
        ? prev.completedLessons
        : [...prev.completedLessons, attempt.moduleId].slice(0, 10);

      const allPassed = LEARNING_MODULES.every((m) => nextResults[m.id]?.passed);
      const effectiveName = (prev.profile.displayName || user?.displayName || '').trim();
      const shouldIssueCert = allPassed && effectiveName.length > 0 && !prev.certificateId;
      const newCertId = shouldIssueCert ? generateCertificateId(effectiveName) : prev.certificateId;
      const newCertIssuedAt = shouldIssueCert
        ? new Date().toISOString()
        : prev.certificateIssuedAt;

      if (user && user.emailVerified) {
        const uid = user.uid;
        const quizPath = `users/${uid}/quizResults/${attempt.moduleId}`;
        void (async () => {
          await ensureUserProfileDoc(user);
          await syncProfileDoc(
            {...prev.profile, displayName: sanitizeDisplayName(effectiveName, user.displayName)},
            nextLessons,
          );
          try {
            await setDoc(doc(db, 'users', uid, 'quizResults', attempt.moduleId), {
              userId: uid,
              moduleId: attempt.moduleId.slice(0, 64),
              score: Math.max(0, Math.min(20, attempt.score)),
              total: Math.max(1, Math.min(20, attempt.total)),
              percentage: Math.max(0, Math.min(100, attempt.percentage)),
              passed: Boolean(attempt.passed),
              attemptDate: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, quizPath);
          }

          if (shouldIssueCert && newCertId) {
            const avg = Math.round(
              Object.values(nextResults).reduce((sum, r) => sum + r.percentage, 0) /
                Object.values(nextResults).length,
            );
            const certPath = `users/${uid}/certificates/${newCertId}`;
            try {
              await setDoc(doc(db, 'users', uid, 'certificates', newCertId), {
                certificateId: newCertId,
                userId: uid,
                displayName: sanitizeDisplayName(effectiveName, user.displayName),
                audienceGroup: prev.profile.audienceGroup,
                averageScore: avg,
                issuedAt: serverTimestamp(),
              });
            } catch (error) {
              handleFirestoreError(error, OperationType.CREATE, certPath);
            }
          }
        })();
      }

      return {
        ...prev,
        completedLessons: nextLessons,
        quizResults: nextResults,
        certificateIssuedAt: newCertIssuedAt,
        certificateId: newCertId,
      };
    });
  };

  const issueCertificate = (learnerName?: string) => {
    setState((prev) => {
      const nameToUse = sanitizeDisplayName(learnerName ?? prev.profile.displayName, user?.displayName);
      const certId = prev.certificateId || generateCertificateId(nameToUse);
      const issuedAt = prev.certificateIssuedAt || new Date().toISOString();

      if (user && user.emailVerified) {
        const uid = user.uid;
        const results = Object.values(prev.quizResults);
        const avg =
          results.length > 0
            ? Math.round(results.reduce((s, r) => s + r.percentage, 0) / results.length)
            : 100;
        const certPath = `users/${uid}/certificates/${certId}`;
        void (async () => {
          await ensureUserProfileDoc(user);
          await syncProfileDoc({...prev.profile, displayName: nameToUse}, prev.completedLessons);
          try {
            await setDoc(doc(db, 'users', uid, 'certificates', certId), {
              certificateId: certId,
              userId: uid,
              displayName: nameToUse,
              audienceGroup: prev.profile.audienceGroup,
              averageScore: avg,
              issuedAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.CREATE, certPath);
          }
        })();
      }

      return {
        ...prev,
        profile: {
          ...prev.profile,
          displayName: nameToUse,
        },
        certificateIssuedAt: issuedAt,
        certificateId: certId,
      };
    });
  };

  const addSurveyEntry = (entry: Omit<SurveyEntry, 'id' | 'submittedAt'>) => {
    const newId = `anon-${Date.now().toString(36)}`;
    const clampedEntry: SurveyEntry = {
      ...entry,
      id: newId,
      submittedAt: new Date().toISOString(),
      mostUsefulModule: entry.mostUsefulModule.slice(0, 80),
      feedbackNote: entry.feedbackNote.slice(0, 300),
    };

    setState((prev) => ({
      ...prev,
      surveyEntries: [clampedEntry, ...prev.surveyEntries],
    }));

    if (user && user.emailVerified) {
      const uid = user.uid;
      const surveyPath = `surveys/${newId}`;
      void (async () => {
        try {
          await setDoc(doc(db, 'surveys', newId), {
            userId: uid,
            consentGiven: true,
            audienceGroup: clampedEntry.audienceGroup,
            confidenceBefore: Math.max(1, Math.min(5, clampedEntry.confidenceBefore)),
            confidenceAfter: Math.max(1, Math.min(5, clampedEntry.confidenceAfter)),
            mostUsefulModule: clampedEntry.mostUsefulModule,
            readabilityRating: clampedEntry.readabilityRating,
            feedbackNote: clampedEntry.feedbackNote,
            submittedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, surveyPath);
        }
      })();
    }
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
    user,
    authReady,
    authLoading,
    authError,
    passedCount,
    totalModules,
    averageScore,
    eligibleForCertificate,
    signInWithGoogle,
    signOutUser,
    updateProfile,
    persistProfileNameToCloud,
    markLessonRead,
    recordPractice,
    submitQuizAttempt,
    issueCertificate,
    addSurveyEntry,
    resetProgress,
  };
}
