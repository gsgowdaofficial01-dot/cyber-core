export type AudienceGroup = 'student' | 'senior' | 'general';

export type AppTab = 'modules' | 'practice' | 'certificate' | 'survey';

export interface QuizQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningModule {
  id: string;
  order: number;
  title: string;
  category: string;
  audienceFocus: string;
  durationMinutes: number;
  summary: string;
  coverImage?: string;
  fictionalScenario: {
    channel: string;
    sender: string;
    message: string;
    note: string;
  };
  warningSigns: string[];
  safeActions: string[];
  sourceReference: {
    agency: string;
    guidance: string;
    url: string;
  };
  questions: QuizQuestion[];
}

export interface PracticeScenario {
  id: string;
  moduleId: string;
  category: string;
  channel: 'SMS' | 'UPI Collect' | 'Phone Call' | 'WhatsApp' | 'Email' | 'Web Store';
  sender: string;
  timestamp: string;
  previewText: string;
  highlightedClues: string[];
  isScam: boolean;
  promptQuestion: string;
  choices: {
    label: string;
    isSafe: boolean;
    feedback: string;
  }[];
}

export interface QuizAttempt {
  moduleId: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  selectedAnswers: Record<string, number>;
  attemptDate: string;
}

export interface SurveyEntry {
  id: string;
  submittedAt: string;
  consentGiven: boolean;
  audienceGroup: AudienceGroup;
  confidenceBefore: number;
  confidenceAfter: number;
  mostUsefulModule: string;
  readabilityRating: 'Clear' | 'Needs Simplification';
  feedbackNote: string;
}

export interface LearnerProfile {
  displayName: string;
  audienceGroup: AudienceGroup;
  seniorMode: boolean;
  createdAt: string;
}

export interface LearnerState {
  profile: LearnerProfile;
  completedLessons: string[];
  practiceCompleted: Record<string, boolean>;
  quizResults: Record<string, QuizAttempt>;
  certificateIssuedAt: string | null;
  certificateId: string | null;
  surveyEntries: SurveyEntry[];
}
