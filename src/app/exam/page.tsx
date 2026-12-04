'use client';

import Link from 'next/link';
import { useState } from 'react';

// Mock data for exams
const mockExams = [
  {
    id: 1,
    title: 'Introduction to Computer Science',
    description: 'Fundamentals of computer science including algorithms, data structures, and programming concepts.',
    duration: 120,
    questions: 30,
    date: '2023-04-15',
    time: '10:00 AM - 12:00 PM',
    status: 'upcoming',
  },
  {
    id: 2,
    title: 'Data Structures and Algorithms',
    description: 'Advanced concepts in data structures and algorithm design and analysis.',
    duration: 90,
    questions: 25,
    date: '2023-04-20',
    time: '2:00 PM - 4:00 PM',
    status: 'upcoming',
  },
  {
    id: 3,
    title: 'Web Development Fundamentals',
    description: 'Introduction to HTML, CSS, JavaScript, and modern web development practices.',
    duration: 60,
    questions: 20,
    date: '2023-03-10',
    time: '9:00 AM - 11:00 AM',
    status: 'completed',
    score: 85,
  },
  {
    id: 4,
    title: 'Database Management Systems',
    description: 'Relational database concepts, SQL, and database design principles.',
    duration: 90,
    questions: 25,
    date: '2023-03-05',
    time: '1:00 PM - 3:00 PM',
    status: 'completed',
    score: 92,
  },
  {
    id: 5,
    title: 'Artificial Intelligence Basics',
    description: 'Introduction to AI concepts, machine learning, and neural networks.',
    duration: 120,
    questions: 30,
    date: '2023-04-25',
    time: '10:00 AM - 12:00 PM',
    status: 'upcoming',
  },
];

export default function ExamListPage() {
  const [filter, setFilter] = useState('all');
  
  const filteredExams = filter === 'all' 
    ? mockExams 
    : mockExams.filter(exam => exam.status === filter);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Available Exams
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Browse and register for upcoming exams or view your completed exams.
        </p>
      </div>

      {/* Filter Controls */}
      <div className="mb-6">
        <div className="flex space-x-4">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              filter === 'all'
                ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700'
            }`}
          >
            All Exams
          </button>
          <button
            onClick={() => setFilter('upcoming')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              filter === 'upcoming'
                ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700'
            }`}
          >
            Upcoming
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              filter === 'completed'
                ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700'
            }`}
          >
            Completed
          </button>
        </div>
      </div>

      {/* Exam List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredExams.map((exam) => (
          <div
            key={exam.id}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700"
          >
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {exam.title}
                </h2>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    exam.status === 'upcoming'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                  }`}
                >
                  {exam.status === 'upcoming' ? 'Upcoming' : 'Completed'}
                </span>
              </div>
              
              <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                {exam.description}
              </p>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
                  <p className="font-medium text-gray-900 dark:text-white">{exam.date}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Time</p>
                  <p className="font-medium text-gray-900 dark:text-white">{exam.time}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Duration</p>
                  <p className="font-medium text-gray-900 dark:text-white">{exam.duration} mins</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Questions</p>
                  <p className="font-medium text-gray-900 dark:text-white">{exam.questions}</p>
                </div>
              </div>
              
              {exam.status === 'completed' && (
                <div className="mb-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Score</p>
                  <p className="font-medium text-gray-900 dark:text-white">{exam.score}%</p>
                </div>
              )}
              
              <div className="mt-4">
                {exam.status === 'upcoming' ? (
                  <Link
                    href={`/exam/${exam.id}`}
                    className="w-full inline-flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                  >
                    Start Exam
                  </Link>
                ) : (
                  <Link
                    href={`/exam/results/${exam.id}`}
                    className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600"
                  >
                    View Results
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {filteredExams.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
          <p className="text-gray-500 dark:text-gray-400">
            No exams found matching your filter.
          </p>
        </div>
      )}
    </div>
  );
} 