import { calculateFinalScore } from './proctorService';

// Types
interface StudentResult {
  studentId: string;
  studentName: string;
  examId: number;
  examTitle: string;
  baseScore: number;
  penalties: number;
  fairPlayBonus: number;
  finalScore: number;
  completedAt: string;
  rank?: number;
}

// Mock student data
const mockStudents = {
  'S12345': 'John Doe',
  'S12346': 'Jane Smith',
  'S12347': 'Bob Wilson',
  'S12348': 'Emily Williams',
  'S12349': 'Alex Johnson'
};

// Mock exam results
const examResults: StudentResult[] = [
  {
    studentId: 'S12345',
    studentName: 'John Doe',
    examId: 1,
    examTitle: 'Introduction to Computer Science',
    baseScore: 85,
    penalties: 5,
    fairPlayBonus: 8,
    finalScore: 88,
    completedAt: '2024-03-15T10:30:00Z'
  },
  {
    studentId: 'S12346',
    studentName: 'Jane Smith',
    examId: 1,
    examTitle: 'Introduction to Computer Science',
    baseScore: 92,
    penalties: 0,
    fairPlayBonus: 15,
    finalScore: 95,
    completedAt: '2024-03-15T11:15:00Z'
  },
  {
    studentId: 'S12347',
    studentName: 'Bob Wilson',
    examId: 1,
    examTitle: 'Introduction to Computer Science',
    baseScore: 78,
    penalties: 10,
    fairPlayBonus: 5,
    finalScore: 73,
    completedAt: '2024-03-15T09:45:00Z'
  },
  {
    studentId: 'S12348',
    studentName: 'Emily Williams',
    examId: 2,
    examTitle: 'Data Structures and Algorithms',
    baseScore: 88,
    penalties: 2,
    fairPlayBonus: 10,
    finalScore: 96,
    completedAt: '2024-03-16T14:20:00Z'
  },
  {
    studentId: 'S12349',
    studentName: 'Alex Johnson',
    examId: 2,
    examTitle: 'Data Structures and Algorithms',
    baseScore: 82,
    penalties: 8,
    fairPlayBonus: 6,
    finalScore: 80,
    completedAt: '2024-03-16T15:10:00Z'
  }
];

// Get all exam results with rankings
export const getExamResults = (examId?: number): StudentResult[] => {
  let results = examId 
    ? examResults.filter(result => result.examId === examId)
    : examResults;
  
  // Sort by final score (descending)
  results = [...results].sort((a, b) => b.finalScore - a.finalScore);
  
  // Add rankings
  return results.map((result, index) => ({
    ...result,
    rank: index + 1
  }));
};

// Get top performers (students with highest final scores)
export const getTopPerformers = (limit: number = 5): StudentResult[] => {
  return getExamResults()
    .slice(0, limit);
};

// Get perfect fair play achievers (students with maximum fair play bonus)
export const getPerfectFairPlayAchievers = (): StudentResult[] => {
  return examResults.filter(result => result.fairPlayBonus === 15);
};

// Add a new exam result
export const addExamResult = (
  studentId: string,
  examId: number,
  examTitle: string,
  baseScore: number,
  examDurationMinutes: number
): StudentResult => {
  const scoreDetails = calculateFinalScore(examId, studentId, baseScore, examDurationMinutes);
  
  const result: StudentResult = {
    studentId,
    studentName: mockStudents[studentId as keyof typeof mockStudents] || 'Unknown Student',
    examId,
    examTitle,
    baseScore: scoreDetails.baseScore,
    penalties: scoreDetails.penalties,
    fairPlayBonus: scoreDetails.fairPlayBonus,
    finalScore: scoreDetails.finalScore,
    completedAt: new Date().toISOString()
  };
  
  examResults.push(result);
  return result;
};

// Get student statistics
export const getStudentStats = (studentId: string) => {
  const studentResults = examResults.filter(result => result.studentId === studentId);
  
  return {
    totalExams: studentResults.length,
    averageScore: studentResults.reduce((sum, result) => sum + result.finalScore, 0) / studentResults.length,
    averageFairPlayBonus: studentResults.reduce((sum, result) => sum + result.fairPlayBonus, 0) / studentResults.length,
    perfectFairPlay: studentResults.filter(result => result.fairPlayBonus === 15).length
  };
}; 