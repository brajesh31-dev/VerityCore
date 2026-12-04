'use client';

import { useState, useEffect } from 'react';
import { 
  TrophyIcon, 
  AcademicCapIcon, 
  ChartBarIcon,
  UserGroupIcon
} from '@heroicons/react/24/solid';
import { getExamResults, getTopPerformers, getPerfectFairPlayAchievers } from '@/services/leaderboardService';

// Mock exam data (you can move this to a separate file)
const exams = [
  { id: 1, title: 'Introduction to Computer Science' },
  { id: 2, title: 'Data Structures and Algorithms' }
];

export default function LeaderboardPage() {
  const [selectedExam, setSelectedExam] = useState<number | undefined>(undefined);
  const [results, setResults] = useState<ReturnType<typeof getExamResults>>([]);
  const [topPerformers, setTopPerformers] = useState<ReturnType<typeof getExamResults>>([]);
  const [fairPlayAchievers, setFairPlayAchievers] = useState<ReturnType<typeof getExamResults>>([]);
  
  useEffect(() => {
    // Get results based on selected exam
    const examResults = getExamResults(selectedExam);
    setResults(examResults);
    
    // Get top performers
    setTopPerformers(getTopPerformers(3));
    
    // Get fair play achievers
    setFairPlayAchievers(getPerfectFairPlayAchievers());
  }, [selectedExam]);
  
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 dark:text-green-400';
    if (score >= 80) return 'text-blue-600 dark:text-blue-400';
    if (score >= 70) return 'text-yellow-600 dark:text-yellow-400';
    if (score >= 60) return 'text-orange-600 dark:text-orange-400';
    return 'text-red-600 dark:text-red-400';
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Exam Leaderboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          View top performers and fair play achievements
        </p>
      </div>
      
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <TrophyIcon className="h-8 w-8 text-yellow-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">Top Score</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {topPerformers[0]?.finalScore || 0}%
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <AcademicCapIcon className="h-8 w-8 text-green-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">Perfect Fair Play</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {fairPlayAchievers.length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <UserGroupIcon className="h-8 w-8 text-blue-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {results.length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <ChartBarIcon className="h-8 w-8 text-purple-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">Average Score</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {Math.round(results.reduce((sum, r) => sum + r.finalScore, 0) / results.length || 0)}%
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Top Performers Podium */}
      {topPerformers.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
            <TrophyIcon className="h-6 w-6 text-yellow-500 mr-2" />
            Top Performers
          </h2>
          
          <div className="flex justify-center items-end space-x-4 mb-6">
            {/* Second Place */}
            {topPerformers[1] && (
              <div className="text-center">
                <div className="w-24 bg-gray-100 dark:bg-gray-700 rounded-t-lg p-4 h-32">
                  <div className="text-xl font-bold text-gray-900 dark:text-white mb-1">2nd</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 truncate">
                    {topPerformers[1].studentName}
                  </div>
                  <div className={`text-lg font-bold ${getScoreColor(topPerformers[1].finalScore)}`}>
                    {topPerformers[1].finalScore}%
                  </div>
                </div>
              </div>
            )}
            
            {/* First Place */}
            {topPerformers[0] && (
              <div className="text-center">
                <div className="w-24 bg-yellow-50 dark:bg-yellow-900/20 rounded-t-lg p-4 h-40">
                  <TrophyIcon className="h-6 w-6 text-yellow-500 mx-auto mb-2" />
                  <div className="text-xl font-bold text-gray-900 dark:text-white mb-1">1st</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 truncate">
                    {topPerformers[0].studentName}
                  </div>
                  <div className={`text-lg font-bold ${getScoreColor(topPerformers[0].finalScore)}`}>
                    {topPerformers[0].finalScore}%
                  </div>
                </div>
              </div>
            )}
            
            {/* Third Place */}
            {topPerformers[2] && (
              <div className="text-center">
                <div className="w-24 bg-gray-100 dark:bg-gray-700 rounded-t-lg p-4 h-28">
                  <div className="text-xl font-bold text-gray-900 dark:text-white mb-1">3rd</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 truncate">
                    {topPerformers[2].studentName}
                  </div>
                  <div className={`text-lg font-bold ${getScoreColor(topPerformers[2].finalScore)}`}>
                    {topPerformers[2].finalScore}%
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Results Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 md:mb-0">
              Exam Results
            </h2>
            
            <div className="flex items-center space-x-4">
              <select
                value={selectedExam || ''}
                onChange={(e) => setSelectedExam(e.target.value ? Number(e.target.value) : undefined)}
                className="rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">All Exams</option>
                {exams.map(exam => (
                  <option key={exam.id} value={exam.id}>
                    {exam.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Rank
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Exam
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Base Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Penalties
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Fair Play Bonus
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Final Score
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {results.map((result) => (
                <tr key={`${result.studentId}-${result.examId}`}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      #{result.rank}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {result.studentName}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {result.studentId}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {result.examTitle}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {result.baseScore}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {result.penalties > 0 ? (
                      <div className="text-sm text-red-600 dark:text-red-400">
                        -{result.penalties}%
                      </div>
                    ) : (
                      <div className="text-sm text-green-600 dark:text-green-400">
                        None
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-green-600 dark:text-green-400">
                      +{result.fairPlayBonus}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm font-bold ${getScoreColor(result.finalScore)}`}>
                      {result.finalScore}%
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Fair Play Achievers */}
      {fairPlayAchievers.length > 0 && (
        <div className="mt-8 bg-green-50 dark:bg-green-900/20 rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-green-800 dark:text-green-300 mb-4 flex items-center">
            <AcademicCapIcon className="h-6 w-6 text-green-600 dark:text-green-400 mr-2" />
            Perfect Fair Play Achievers
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {fairPlayAchievers.map((achiever) => (
              <div 
                key={`${achiever.studentId}-${achiever.examId}`}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 flex items-center"
              >
                <TrophyIcon className="h-8 w-8 text-green-500 mr-3" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {achiever.studentName}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {achiever.examTitle}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 