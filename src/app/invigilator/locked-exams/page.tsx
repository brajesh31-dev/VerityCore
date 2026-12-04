'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  LockClosedIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';
import { getLockedExams, reviewLockedExam, LockedExam } from '@/services/proctorService';

export default function LockedExamsPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; name: string; role: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lockedExams, setLockedExams] = useState<LockedExam[]>([]);
  const [selectedExam, setSelectedExam] = useState<LockedExam | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  useEffect(() => {
    // Check if user is logged in and is an invigilator
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.role === 'invigilator') {
        setUser(parsedUser);
      } else {
        // Redirect to login if not an invigilator
        router.push('/auth/invigilator');
      }
    } else {
      // Redirect to login if not logged in
      router.push('/auth/invigilator');
    }
    
    // Load locked exams
    setLockedExams(getLockedExams());
    
    setIsLoading(false);
  }, [router]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };
  
  const handleReviewExam = (exam: LockedExam) => {
    setSelectedExam(exam);
    setIsReviewModalOpen(true);
  };
  
  const handleReviewDecision = (decision: 'allowed' | 'disqualified') => {
    if (selectedExam && user) {
      reviewLockedExam(selectedExam.id, user.id, decision);
      
      // Update local state
      setLockedExams(getLockedExams());
      
      // Close modal
      setIsReviewModalOpen(false);
      setSelectedExam(null);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <ArrowPathIcon className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading locked exams...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Link 
          href="/invigilator/dashboard" 
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-4"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back to Dashboard
        </Link>
        
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center">
          <LockClosedIcon className="h-8 w-8 text-orange-600 dark:text-orange-400 mr-2" />
          Locked Exams
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Review and manage exams that have been locked due to proctoring violations.
        </p>
      </div>

      {/* Locked Exams Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Exam
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Locked At
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {lockedExams.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    No locked exams found
                  </td>
                </tr>
              ) : (
                lockedExams.map((exam) => (
                  <tr 
                    key={exam.id} 
                    className={exam.reviewed ? '' : 'bg-orange-50 dark:bg-orange-900/10'}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {exam.studentName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {exam.examTitle}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {formatTime(exam.timestamp)} - {formatDate(exam.timestamp)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                      {exam.reason}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {exam.reviewed ? (
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          exam.decision === 'allowed' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {exam.decision === 'allowed' ? 'Allowed to continue' : 'Disqualified'}
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
                          Needs review
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                      {!exam.reviewed ? (
                        <button
                          onClick={() => handleReviewExam(exam)}
                          className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium"
                        >
                          Review Now
                        </button>
                      ) : (
                        <Link
                          href={`/invigilator/students/${exam.studentId}?examId=${exam.examId}`}
                          className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                        >
                          View Details
                        </Link>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Review Modal */}
      {isReviewModalOpen && selectedExam && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Review Locked Exam
            </h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span className="font-medium">Student:</span> {selectedExam.studentName}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span className="font-medium">Exam:</span> {selectedExam.examTitle}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span className="font-medium">Locked at:</span> {formatDate(selectedExam.timestamp)} {formatTime(selectedExam.timestamp)}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                <span className="font-medium">Reason:</span> {selectedExam.reason}
              </p>
              
              <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-md text-sm text-orange-800 dark:text-orange-300 mb-4">
                <p>Please review the student&apos;s behavior and decide whether to allow them to continue or disqualify them from the exam.</p>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => handleReviewDecision('allowed')}
                className="flex-1 py-2 px-4 bg-green-600 hover:bg-green-700 text-white rounded-md flex items-center justify-center"
              >
                <CheckCircleIcon className="h-5 w-5 mr-1" />
                Allow to Continue
              </button>
              
              <button
                onClick={() => handleReviewDecision('disqualified')}
                className="flex-1 py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-md flex items-center justify-center"
              >
                <XCircleIcon className="h-5 w-5 mr-1" />
                Disqualify
              </button>
            </div>
            
            <button
              onClick={() => {
                setIsReviewModalOpen(false);
                setSelectedExam(null);
              }}
              className="mt-3 w-full py-2 px-4 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
} 