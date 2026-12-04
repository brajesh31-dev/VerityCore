// src/services/proctorService.ts
// This service handles exam proctoring, warnings, and notifications

// Types
export interface Warning {
  id: number;
  examId: number;
  studentId: string;
  studentName: string;
  timestamp: string;
  type: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
}

export interface LockedExam {
  id: number;
  examId: number;
  studentId: string;
  studentName: string;
  examTitle: string;
  timestamp: string;
  reason: string;
  reviewed: boolean;
  reviewedBy?: string;
  reviewTimestamp?: string;
  decision?: 'allowed' | 'disqualified';
}

// Add score penalty tracking
interface ScorePenalty {
  examId: number;
  studentId: string;
  penaltyPercentage: number;
  reason: string;
  timestamp: string;
}

// Add fair play tracking
interface FairPlayScore {
  examId: number;
  studentId: string;
  baseScore: number;
  bonusPercentage: number;
  timestamp: string;
}

// Mock data storage (in a real app, this would be a database)
const warnings: Warning[] = [];
const lockedExams: LockedExam[] = [];
const scorePenalties: ScorePenalty[] = [];
let fairPlayScores: FairPlayScore[] = [];
let lastWarningId = 0;
let lastLockedExamId = 0;

// Add a warning for a student
export const addWarning = (
  examId: number,
  studentId: string,
  studentName: string,
  type: string,
  description: string,
  severity: 'low' | 'medium' | 'high'
): Warning => {
  const warning: Warning = {
    id: ++lastWarningId,
    examId,
    studentId,
    studentName,
    timestamp: new Date().toISOString(),
    type,
    description,
    severity
  };
  
  warnings.push(warning);
  
  // Return the created warning
  return warning;
};

// Get all warnings for a student in an exam
export const getStudentWarnings = (examId: number, studentId: string): Warning[] => {
  return warnings.filter(w => w.examId === examId && w.studentId === studentId);
};

// Get all warnings for an exam
export const getExamWarnings = (examId: number): Warning[] => {
  return warnings.filter(w => w.examId === examId);
};

// Lock an exam for a student
export const lockExam = (
  examId: number,
  studentId: string,
  studentName: string,
  examTitle: string,
  reason: string
): LockedExam => {
  const lockedExam: LockedExam = {
    id: ++lastLockedExamId,
    examId,
    studentId,
    studentName,
    examTitle,
    timestamp: new Date().toISOString(),
    reason,
    reviewed: false
  };
  
  lockedExams.push(lockedExam);
  
  // In a real app, this would trigger a notification to invigilators
  // For now, we'll just return the locked exam object
  return lockedExam;
};

// Get all locked exams
export const getLockedExams = (): LockedExam[] => {
  return [...lockedExams];
};

// Get all unreviewed locked exams
export const getUnreviewedLockedExams = (): LockedExam[] => {
  return lockedExams.filter(e => !e.reviewed);
};

// Review a locked exam
export const reviewLockedExam = (
  lockedExamId: number,
  invigilatorId: string,
  decision: 'allowed' | 'disqualified'
): LockedExam | null => {
  const index = lockedExams.findIndex(e => e.id === lockedExamId);
  
  if (index === -1) {
    return null;
  }
  
  lockedExams[index] = {
    ...lockedExams[index],
    reviewed: true,
    reviewedBy: invigilatorId,
    reviewTimestamp: new Date().toISOString(),
    decision
  };
  
  return lockedExams[index];
};

// Check if a student's exam is locked
export const isExamLocked = (examId: number, studentId: string): boolean => {
  return lockedExams.some(e => e.examId === examId && e.studentId === studentId);
};

// Add tab switching violation type
export const VIOLATION_TYPES = {
  NO_FACE: 'no_face',
  MULTIPLE_FACES: 'multiple_faces',
  LOOKING_AWAY: 'looking_away',
  TAB_SWITCH: 'tab_switch',
  WINDOW_BLUR: 'window_blur'
} as const;

// Update calculatePenalty to include tab switching violations
export const calculatePenalty = (severity: 'low' | 'medium' | 'high'): number => {
  switch (severity) {
    case 'low':
      return 2; // 2% reduction
    case 'medium':
      return 5; // 5% reduction
    case 'high':
      return 10; // 10% reduction
    default:
      return 0;
  }
};

// Add violation messages
export const VIOLATION_MESSAGES = {
  [VIOLATION_TYPES.NO_FACE]: 'No face detected in camera',
  [VIOLATION_TYPES.MULTIPLE_FACES]: 'Multiple faces detected in camera',
  [VIOLATION_TYPES.LOOKING_AWAY]: 'Student looking away from screen',
  [VIOLATION_TYPES.TAB_SWITCH]: 'Student switched to another tab',
  [VIOLATION_TYPES.WINDOW_BLUR]: 'Student switched to another window'
} as const;

// Add violation severities
export const VIOLATION_SEVERITIES = {
  [VIOLATION_TYPES.NO_FACE]: 'medium',
  [VIOLATION_TYPES.MULTIPLE_FACES]: 'high',
  [VIOLATION_TYPES.LOOKING_AWAY]: 'low',
  [VIOLATION_TYPES.TAB_SWITCH]: 'high',
  [VIOLATION_TYPES.WINDOW_BLUR]: 'high'
} as const;

// Add a score penalty for a violation
export const addScorePenalty = (
  examId: number,
  studentId: string,
  severity: 'low' | 'medium' | 'high',
  reason: string
): ScorePenalty => {
  const penalty: ScorePenalty = {
    examId,
    studentId,
    penaltyPercentage: calculatePenalty(severity),
    reason,
    timestamp: new Date().toISOString()
  };
  
  scorePenalties.push(penalty);
  return penalty;
};

// Get total score penalty for a student in an exam
export const getTotalScorePenalty = (examId: number, studentId: string): number => {
  const penalties = scorePenalties.filter(p => p.examId === examId && p.studentId === studentId);
  return penalties.reduce((total, penalty) => total + penalty.penaltyPercentage, 0);
};

// Get all penalties for a student in an exam
export const getStudentPenalties = (examId: number, studentId: string): ScorePenalty[] => {
  return scorePenalties.filter(p => p.examId === examId && p.studentId === studentId);
};

// Calculate fair play bonus based on violation count and exam duration
export const calculateFairPlayBonus = (
  examId: number,
  studentId: string,
  examDurationMinutes: number
): number => {
  const studentPenalties = getStudentPenalties(examId, studentId);
  const studentWarnings = getStudentWarnings(examId, studentId);
  
  // Base bonus starts at 10%
  let bonusPercentage = 10;
  
  // Reduce bonus based on number of penalties
  bonusPercentage -= studentPenalties.length * 2;
  
  // Reduce bonus based on severity of warnings
  const severeWarnings = studentWarnings.filter(w => w.severity === 'high').length;
  const mediumWarnings = studentWarnings.filter(w => w.severity === 'medium').length;
  bonusPercentage -= (severeWarnings * 3 + mediumWarnings * 1);
  
  // Extra bonus for longer exams with no violations
  if (examDurationMinutes >= 60 && studentPenalties.length === 0) {
    bonusPercentage += 5;
  }
  
  // Ensure bonus doesn't go negative and caps at 15%
  return Math.max(0, Math.min(15, bonusPercentage));
};

// Add or update fair play score
export const updateFairPlayScore = (
  examId: number,
  studentId: string,
  baseScore: number,
  examDurationMinutes: number
): FairPlayScore => {
  const bonusPercentage = calculateFairPlayBonus(examId, studentId, examDurationMinutes);
  
  const fairPlayScore: FairPlayScore = {
    examId,
    studentId,
    baseScore,
    bonusPercentage,
    timestamp: new Date().toISOString()
  };
  
  // Remove any existing fair play score for this exam/student
  fairPlayScores = fairPlayScores.filter(
    fps => !(fps.examId === examId && fps.studentId === studentId)
  );
  
  fairPlayScores.push(fairPlayScore);
  return fairPlayScore;
};

// Get fair play score for a student in an exam
export const getFairPlayScore = (examId: number, studentId: string): FairPlayScore | null => {
  return fairPlayScores.find(
    fps => fps.examId === examId && fps.studentId === studentId
  ) || null;
};

// Calculate final score with penalties and fair play bonus
export const calculateFinalScore = (
  examId: number,
  studentId: string,
  baseScore: number,
  examDurationMinutes: number
): { 
  baseScore: number;
  penalties: number;
  fairPlayBonus: number;
  finalScore: number;
} => {
  // Get total penalties
  const totalPenalty = getTotalScorePenalty(examId, studentId);
  
  // Calculate fair play bonus
  const fairPlayBonus = calculateFairPlayBonus(examId, studentId, examDurationMinutes);
  
  // Calculate final score
  const scoreAfterPenalties = Math.max(0, baseScore - totalPenalty);
  const bonusPoints = (scoreAfterPenalties * fairPlayBonus) / 100;
  const finalScore = Math.min(100, scoreAfterPenalties + bonusPoints);
  
  // Update fair play score record
  updateFairPlayScore(examId, studentId, baseScore, examDurationMinutes);
  
  return {
    baseScore,
    penalties: totalPenalty,
    fairPlayBonus,
    finalScore
  };
};

// For demo purposes, add some mock data
export const initializeMockData = () => {
  // Add some mock warnings
  if (warnings.length === 0) {
    addWarning(1, 'S12345', 'John Doe', 'multiple_faces', 'Multiple faces detected in camera', 'high');
    addWarning(1, 'S12345', 'John Doe', 'no_face', 'No face detected in camera', 'medium');
    addWarning(1, 'S12346', 'Jane Smith', 'looking_away', 'Student looking away from screen', 'low');
    addWarning(2, 'S12348', 'Emily Williams', 'object_detected', 'Unauthorized object detected (mobile phone)', 'high');
  }
  
  // Add some mock locked exams
  if (lockedExams.length === 0) {
    lockExam(1, 'S12349', 'Alex Johnson', 'Introduction to Computer Science', 'Multiple violations of proctoring rules');
  }
};

// Initialize mock data
initializeMockData(); 