'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import WebcamProctor from '@/components/WebcamProctor';
import ScreenMonitor from '@/components/ScreenMonitor';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';
import { ClockIcon } from '@heroicons/react/24/outline';

// Mock exam data
const mockExam = {
  id: 1,
  title: 'Introduction to Computer Science',
  description: 'Final examination covering all course materials from CS101.',
  duration: 60, // minutes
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
      correctAnswer: ''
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
};

// Mock student data
const mockStudent = {
  id: 'S12345',
  name: 'John Doe',
  email: 'john.doe@example.com'
};

export default function ExamPage() {
  const router = useRouter();
  const params = useParams();
  
  // Get exam ID from params
  const examId = parseInt(params.id as string, 10) || 1;
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(mockExam.duration * 60); // in seconds
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [examLocked, setExamLocked] = useState(false);
  const [, setWarnings] = useState<string[]>([]);
  
  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Handle exam timer
  useEffect(() => {
    if (timeLeft <= 0 || examLocked) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    
    return () => clearInterval(timer);
  }, [timeLeft, examLocked]);
  
  const handleAnswerChange = (questionId: number, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };
  
  const handleNextQuestion = () => {
    if (currentQuestion < mockExam.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };
  
  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };
  
  const handleSubmitExam = useCallback(() => {
    if (isSubmitting || examLocked) return;

    setIsSubmitting(true);
    
    // Simulate API call to submit exam
    setTimeout(() => {
      // Calculate score based on correct answers
      const score = mockExam.questions.reduce((total, question) => {
        if (question.type === 'multiple-choice' && answers[question.id] === question.correctAnswer) {
          return total + 1;
        }
        return total;
      }, 0);
      
      const percentage = Math.round((score / mockExam.questions.length) * 100);
      
      // Redirect to results page
      router.push(`/exam/results/${examId}?score=${percentage}`);
    }, 1500);
  }, [answers, examId, examLocked, isSubmitting, router]);

  useEffect(() => {
    if (timeLeft <= 0) handleSubmitExam();
  }, [timeLeft, handleSubmitExam]);
  
  const handleExamLock = useCallback(() => {
    setExamLocked(true);
    // In a real app, you would notify the server that the exam has been locked
  }, []);
  
  const handleViolation = useCallback((type: string, message: string) => {
    // This will be passed to both WebcamProctor and ScreenMonitor
    // to handle violations consistently
    const warning = `${message}`;
    setWarnings(prev => {
      if (prev.length > 0 && prev[prev.length - 1] === warning) {
        return prev;
      }
      return [...prev, warning];
    });
  }, []);
  
  // Current question data
  const question = mockExam.questions[currentQuestion];
  
  // Calculate progress
  const progress = Object.keys(answers).length / mockExam.questions.length * 100;
  
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Exam Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {mockExam.title}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          {mockExam.description}
        </p>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Timer */}
          <div className={`flex items-center ${timeLeft < 300 ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>
            <ClockIcon className="h-5 w-5 mr-2" />
            <span className="font-mono text-lg font-medium">
              {formatTime(timeLeft)}
            </span>
          </div>
          
          {/* Progress */}
          <div className="flex items-center">
            <span className="text-sm text-gray-600 dark:text-gray-400 mr-2">
              Progress: {Object.keys(answers).length}/{mockExam.questions.length} questions answered
            </span>
            <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-600 dark:bg-indigo-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Exam Content */}
        <div className="lg:col-span-2">
          {examLocked ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-8 text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 mb-4">
                <XCircleIcon className="h-10 w-10" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Exam Locked
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Your exam has been locked due to multiple violations of the proctoring rules.
              </p>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                The invigilator has been notified and will review your case. Please wait for further instructions.
              </p>
              <button
                onClick={() => router.push('/dashboard')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                Return to Dashboard
              </button>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              {/* Question Number */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                  Question {currentQuestion + 1} of {mockExam.questions.length}
                </h2>
                {answers[question.id] && (
                  <span className="text-green-600 dark:text-green-500 text-sm font-medium flex items-center">
                    <CheckCircleIcon className="h-4 w-4 mr-1" />
                    Answered
                  </span>
                )}
              </div>
              
              {/* Question Text */}
              <div className="mb-6">
                <p className="text-gray-900 dark:text-white text-lg">
                  {question.text}
                </p>
              </div>
              
              {/* Answer Options */}
              {question.type === 'multiple-choice' && question.options ? (
                <div className="space-y-3">
                  {question.options.map((option, index) => (
                    <label 
                      key={index} 
                      className={`flex items-center p-3 rounded-lg border ${
                        answers[question.id] === option
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                          : 'border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={option}
                        checked={answers[question.id] === option}
                        onChange={() => handleAnswerChange(question.id, option)}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                      />
                      <span className="ml-3 text-gray-900 dark:text-white">
                        {option}
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <div>
                  <textarea
                    rows={6}
                    value={answers[question.id] || ''}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    placeholder="Type your answer here..."
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              )}
              
              {/* Navigation Buttons */}
              <div className="mt-8 flex justify-between">
                <button
                  onClick={handlePrevQuestion}
                  disabled={currentQuestion === 0}
                  className={`px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 ${
                    currentQuestion === 0
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  Previous
                </button>
                
                {currentQuestion < mockExam.questions.length - 1 ? (
                  <button
                    onClick={handleNextQuestion}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitExam}
                    disabled={isSubmitting}
                    className={`px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:bg-green-500 dark:hover:bg-green-600 ${
                      isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Exam'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
        
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Webcam Proctor */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
              Proctoring
            </h3>
            <WebcamProctor 
              examId={examId}
              studentId={mockStudent.id}
              studentName={mockStudent.name}
              examTitle={mockExam.title}
              onExamLock={handleExamLock}
              maxWarnings={3}
              onViolation={handleViolation}
            />
            <ScreenMonitor
              examId={examId}
              studentId={mockStudent.id}
              studentName={mockStudent.name}
              onViolation={handleViolation}
            />
            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
              The demo observes face presence and browser focus. Camera warnings can apply demo score penalties.
            </p>
          </div>
          
          {/* Question Navigator */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
              Question Navigator
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {mockExam.questions.map((q, index) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestion(index)}
                  disabled={examLocked}
                  className={`h-10 w-full flex items-center justify-center rounded-md text-sm font-medium ${
                    currentQuestion === index
                      ? 'bg-indigo-600 text-white'
                      : answers[q.id]
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  } ${examLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </div>
          
          {/* Exam Rules */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
              Exam Rules
            </h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
              <li className="flex items-start">
                <span className="inline-block h-2 w-2 rounded-full bg-red-500 mt-1.5 mr-2"></span>
                <span>You must keep your webcam on at all times</span>
              </li>
              <li className="flex items-start">
                <span className="inline-block h-2 w-2 rounded-full bg-red-500 mt-1.5 mr-2"></span>
                <span>Only one person should be visible in the camera</span>
              </li>
              <li className="flex items-start">
                <span className="inline-block h-2 w-2 rounded-full bg-red-500 mt-1.5 mr-2"></span>
                <span>Do not leave your seat during the exam</span>
              </li>
              <li className="flex items-start">
                <span className="inline-block h-2 w-2 rounded-full bg-red-500 mt-1.5 mr-2"></span>
                <span>No talking or reading questions aloud</span>
              </li>
              <li className="flex items-start">
                <span className="inline-block h-2 w-2 rounded-full bg-red-500 mt-1.5 mr-2"></span>
                <span>Three recorded camera warnings lock the demo exam</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
