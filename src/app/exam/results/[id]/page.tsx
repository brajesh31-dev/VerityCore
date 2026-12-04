'use client';

import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircleIcon, XCircleIcon, ExclamationTriangleIcon, TrophyIcon } from '@heroicons/react/24/solid';
import { getStudentPenalties, calculateFinalScore } from '@/services/proctorService';

// Mock exam data
const mockExams = {
  1: {
    id: 1,
    duration: 120,
    title: 'Introduction to Computer Science',
    description: 'Final examination covering all course materials from CS101.',
    questions: [
      {
        id: 1,
        text: 'What is the time complexity of a binary search algorithm?',
        type: 'multiple-choice',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctAnswer: 'O(log n)'
      },
      {
        id: 2,
        text: 'Which of the following is NOT a primitive data type in JavaScript?',
        type: 'multiple-choice',
        options: ['String', 'Number', 'Boolean', 'Array'],
        correctAnswer: 'Array'
      },
      {
        id: 3,
        text: 'What does HTML stand for?',
        type: 'multiple-choice',
        options: [
          'Hyper Text Markup Language',
          'High Tech Modern Language',
          'Hyper Transfer Markup Language',
          'Hyperlink Text Management Language'
        ],
        correctAnswer: 'Hyper Text Markup Language'
      },
      {
        id: 4,
        text: 'Explain the difference between var, let, and const in JavaScript.',
        type: 'text',
        correctAnswer: 'var has function scope, let and const have block scope. const cannot be reassigned.'
      },
      {
        id: 5,
        text: 'What is the purpose of the useEffect hook in React?',
        type: 'multiple-choice',
        options: [
          'To handle form submissions',
          'To perform side effects in function components',
          'To create new React components',
          'To optimize rendering performance'
        ],
        correctAnswer: 'To perform side effects in function components'
      }
    ]
  },
  2: {
    id: 2,
    duration: 90,
    title: 'Data Structures and Algorithms',
    description: 'Advanced concepts in data structures and algorithm design and analysis.',
    questions: [
      {
        id: 1,
        text: 'What is the worst-case time complexity of quicksort?',
        type: 'multiple-choice',
        options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
        correctAnswer: 'O(n²)'
      },
      {
        id: 2,
        text: 'Which data structure is best for implementing a priority queue?',
        type: 'multiple-choice',
        options: ['Array', 'Linked List', 'Heap', 'Stack'],
        correctAnswer: 'Heap'
      }
    ]
  }
};

// Mock student answers
const mockStudentAnswers = {
  1: {
    1: 'O(log n)',
    2: 'Array',
    3: 'Hyper Text Markup Language',
    4: 'var is function scoped, while let and const are block scoped. const variables cannot be reassigned after initialization.',
    5: 'To perform side effects in function components'
  },
  2: {
    1: 'O(n log n)',
    2: 'Heap'
  }
};

// Grade calculation helper
const getGrade = (score: number) => {
  if (score >= 90) return { letter: 'A', color: 'text-green-600 dark:text-green-400' };
  if (score >= 80) return { letter: 'B', color: 'text-blue-600 dark:text-blue-400' };
  if (score >= 70) return { letter: 'C', color: 'text-yellow-600 dark:text-yellow-400' };
  if (score >= 60) return { letter: 'D', color: 'text-orange-600 dark:text-orange-400' };
  return { letter: 'F', color: 'text-red-600 dark:text-red-400' };
};

export default function ExamResultsPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  
  const examId = parseInt(params.id as string, 10);
  const rawScore = searchParams.get('score') ? parseInt(searchParams.get('score') as string, 10) : null;
  
  const [exam, setExam] = useState<(typeof mockExams)[keyof typeof mockExams] | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [penalties, setPenalties] = useState<ReturnType<typeof getStudentPenalties>>([]);
  const [scoreDetails, setScoreDetails] = useState<{
    baseScore: number;
    penalties: number;
    fairPlayBonus: number;
    finalScore: number;
  } | null>(null);
  
  useEffect(() => {
    // In a real app, you would fetch this data from an API
    if (examId && mockExams[examId as keyof typeof mockExams] && rawScore !== null) {
      const fixture = mockExams[examId as keyof typeof mockExams];
      setExam(fixture);
      setAnswers(mockStudentAnswers[examId as keyof typeof mockStudentAnswers] || {});
      
      // Get penalties for this student's exam
      const studentPenalties = getStudentPenalties(examId, 'S12345'); // Replace with actual studentId
      setPenalties(studentPenalties);
      
      // Calculate final score with fair play bonus
      const details = calculateFinalScore(examId, 'S12345', rawScore, fixture.duration);
      setScoreDetails(details);
    } else {
      // Redirect to exams page if exam not found
      router.push('/exam');
    }
  }, [examId, rawScore, router]);
  
  if (!exam || !scoreDetails) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">Loading exam results...</p>
        </div>
      </div>
    );
  }
  
  // Determine grade based on final score
  const grade = getGrade(scoreDetails.finalScore);
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Exam Results
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {exam.title}
        </p>
      </div>
      
      {/* Score Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-8">
        <div className="flex flex-col space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Score Breakdown
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                {exam.description}
              </p>
            </div>
            
            <div className="mt-4 md:mt-0">
              <div className="text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">Final Grade</p>
                <p className={`text-4xl font-bold ${grade.color}`}>
                  {grade.letter}
                </p>
              </div>
            </div>
          </div>
          
          {/* Score Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">Raw Score</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {scoreDetails.baseScore}%
              </p>
            </div>
            
            {scoreDetails.penalties > 0 && (
              <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 text-center">
                <p className="text-sm text-red-500 dark:text-red-400">Penalties</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  -{scoreDetails.penalties}%
                </p>
              </div>
            )}
            
            {scoreDetails.fairPlayBonus > 0 && (
              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 text-center">
                <div className="flex items-center justify-center mb-1">
                  <TrophyIcon className="h-5 w-5 text-green-500 dark:text-green-400 mr-1" />
                  <p className="text-sm text-green-500 dark:text-green-400">Fair Play Bonus</p>
                </div>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  +{scoreDetails.fairPlayBonus}%
                </p>
              </div>
            )}
            
            <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4 text-center">
              <p className="text-sm text-indigo-500 dark:text-indigo-400">Final Score</p>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {Math.round(scoreDetails.finalScore)}%
              </p>
            </div>
          </div>
          
          {/* Fair Play Explanation */}
          {scoreDetails.fairPlayBonus > 0 && (
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
              <div className="flex items-start">
                <TrophyIcon className="h-6 w-6 text-green-500 dark:text-green-400 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-medium text-green-800 dark:text-green-300 mb-1">
                    Fair Play Bonus Earned!
                  </h3>
                  <p className="text-sm text-green-700 dark:text-green-400">
                    You&apos;ve earned a {scoreDetails.fairPlayBonus}% bonus for maintaining academic integrity during the exam.
                    {penalties.length === 0 && " Perfect proctoring record - no violations detected!"}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {/* Penalties List */}
          {penalties.length > 0 && (
            <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
              <div className="flex items-start">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-500 dark:text-red-400 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-medium text-red-800 dark:text-red-300 mb-1">
                    Proctoring Violations
                  </h3>
                  <ul className="text-sm text-red-700 dark:text-red-400 space-y-1">
                    {penalties.map((penalty, index) => (
                      <li key={index} className="flex items-center">
                        <span className="mr-2">•</span>
                        <span>{penalty.reason} (-{penalty.penaltyPercentage}%)</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Question Review */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden mb-8">
        <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Question Review
          </h2>
        </div>
        
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {exam.questions.map((question, index) => {
            const isCorrect = question.type === 'multiple-choice' && answers[question.id] === question.correctAnswer;
            
            return (
              <div key={question.id} className="p-6">
                <div className="flex items-start">
                  <div className="flex-shrink-0 mr-4">
                    <span className="flex items-center justify-center h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium">
                      {index + 1}
                    </span>
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      {question.text}
                    </h3>
                    
                    {question.type === 'multiple-choice' ? (
                      <div className="space-y-3 mb-4">
                        {question.options?.map((option: string) => (
                          <div 
                            key={option}
                            className={`p-3 rounded-lg border ${
                              answers[question.id] === option
                                ? option === question.correctAnswer
                                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                  : 'border-red-500 bg-red-50 dark:bg-red-900/20'
                                : option === question.correctAnswer
                                  ? 'border-green-500 bg-green-50/50 dark:bg-green-900/10'
                                  : 'border-gray-200 dark:border-gray-700'
                            }`}
                          >
                            <div className="flex items-center">
                              <span className="flex-1 text-gray-900 dark:text-white">
                                {option}
                              </span>
                              
                              {answers[question.id] === option && (
                                option === question.correctAnswer ? (
                                  <CheckCircleIcon className="h-5 w-5 text-green-600 dark:text-green-400" />
                                ) : (
                                  <XCircleIcon className="h-5 w-5 text-red-600 dark:text-red-400" />
                                )
                              )}
                              
                              {answers[question.id] !== option && option === question.correctAnswer && (
                                <CheckCircleIcon className="h-5 w-5 text-green-600 dark:text-green-400 opacity-50" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mb-4">
                        <div className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                          <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                            {answers[question.id] || 'No answer provided'}
                          </p>
                        </div>
                        
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Sample Answer:
                          </p>
                          <p className="mt-1 text-gray-900 dark:text-white">
                            {question.correctAnswer}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center">
                      {question.type === 'multiple-choice' && (
                        <span className={`text-sm font-medium ${
                          isCorrect 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-red-600 dark:text-red-400'
                        }`}>
                          {isCorrect ? 'Correct' : 'Incorrect'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex justify-between">
        <Link
          href="/exam"
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          Back to Exams
        </Link>
        
        <Link
          href="/dashboard"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
} 