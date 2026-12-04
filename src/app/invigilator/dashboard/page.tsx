'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ClipboardDocumentCheckIcon, 
  UserGroupIcon, 
  ExclamationTriangleIcon,
  ArrowPathIcon,
  EyeIcon,
  LockClosedIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { getLockedExams, getUnreviewedLockedExams, reviewLockedExam, LockedExam } from '@/services/proctorService';

// Mock data for ongoing exams
const mockOngoingExams = [
  {
    id: 1,
    title: 'Introduction to Computer Science',
    course: 'CS101',
    startTime: '2023-04-15T10:00:00',
    endTime: '2023-04-15T12:00:00',
    studentsEnrolled: 45,
    studentsActive: 42,
    warningCount: 8,
  },
  {
    id: 2,
    title: 'Data Structures and Algorithms',
    course: 'CS202',
    startTime: '2023-04-15T14:00:00',
    endTime: '2023-04-15T16:00:00',
    studentsEnrolled: 38,
    studentsActive: 36,
    warningCount: 3,
  },
];

// Mock data for recent warnings
const mockWarnings = [
  {
    id: 1,
    examId: 1,
    studentId: 'S12345',
    studentName: 'John Doe',
    timestamp: '2023-04-15T10:15:23',
    type: 'multiple_faces',
    description: 'Multiple faces detected in camera',
    severity: 'high',
  },
  {
    id: 2,
    examId: 1,
    studentId: 'S12346',
    studentName: 'Jane Smith',
    timestamp: '2023-04-15T10:18:45',
    type: 'no_face',
    description: 'No face detected in camera',
    severity: 'medium',
  },
  {
    id: 3,
    examId: 1,
    studentId: 'S12347',
    studentName: 'Michael Johnson',
    timestamp: '2023-04-15T10:22:12',
    type: 'looking_away',
    description: 'Student looking away from screen',
    severity: 'low',
  },
  {
    id: 4,
    examId: 2,
    studentId: 'S12348',
    studentName: 'Emily Williams',
    timestamp: '2023-04-15T14:05:33',
    type: 'object_detected',
    description: 'Unauthorized object detected (mobile phone)',
    severity: 'high',
  },
];

export default function InvigilatorDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; name: string; role: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lockedExams, setLockedExams] = useState<LockedExam[]>([]);
  const [unreviewedExams, setUnreviewedExams] = useState<LockedExam[]>([]);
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
    setUnreviewedExams(getUnreviewedLockedExams());
    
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

  const getTimeDifference = (startTime: string, endTime: string) => {
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();
    const now = new Date().getTime();
    
    if (now < start) {
      return 'Not started';
    } else if (now > end) {
      return 'Completed';
    } else {
      const remainingMs = end - now;
      const minutes = Math.floor(remainingMs / 60000);
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours}h ${mins}m remaining`;
    }
  };

  const getSeverityClass = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'low':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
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
      setUnreviewedExams(getUnreviewedLockedExams());
      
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
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Invigilator Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Welcome back, {user.name}! Monitor ongoing exams and review proctoring alerts.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0 mr-4">
              <div className="h-12 w-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center">
                <ClipboardDocumentCheckIcon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                Ongoing Exams
              </h3>
              <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                {mockOngoingExams.length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0 mr-4">
              <div className="h-12 w-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                <UserGroupIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                Active Students
              </h3>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                {mockOngoingExams.reduce((total, exam) => total + exam.studentsActive, 0)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0 mr-4">
              <div className="h-12 w-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                Proctoring Alerts
              </h3>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                {mockWarnings.length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0 mr-4">
              <div className="h-12 w-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                <LockClosedIcon className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                Locked Exams
              </h3>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {lockedExams.length}
              </p>
              {unreviewedExams.length > 0 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                  {unreviewedExams.length} need review
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Locked Exams Section */}
      {unreviewedExams.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden mb-8">
          <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center bg-orange-50 dark:bg-orange-900/10">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
              <LockClosedIcon className="h-5 w-5 text-orange-600 dark:text-orange-400 mr-2" />
              Exams Requiring Review
            </h2>
            <Link
              href="/invigilator/locked-exams"
              className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              View all locked exams
            </Link>
          </div>
          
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
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {unreviewedExams.map((exam) => (
                  <tr key={exam.id} className="bg-orange-50 dark:bg-orange-900/10">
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                      <button
                        onClick={() => handleReviewExam(exam)}
                        className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium"
                      >
                        Review Now
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Ongoing Exams */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden mb-8">
        <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Ongoing Exams
          </h2>
          <Link
            href="/invigilator/exams"
            className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            View all exams
          </Link>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Exam Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Course
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Students
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Warnings
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {mockOngoingExams.map((exam) => (
                <tr key={exam.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    {exam.title}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {exam.course}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {formatTime(exam.startTime)} - {formatTime(exam.endTime)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                      {getTimeDifference(exam.startTime, exam.endTime)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {exam.studentsActive}/{exam.studentsEnrolled}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      exam.warningCount > 5 
                        ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' 
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                    }`}>
                      {exam.warningCount}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                    <Link
                      href={`/invigilator/exams/${exam.id}`}
                      className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                    >
                      Monitor
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Warnings */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Recent Proctoring Alerts
          </h2>
          <Link
            href="/invigilator/alerts"
            className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            View all alerts
          </Link>
        </div>
        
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
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Alert Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Severity
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {mockWarnings.map((warning) => (
                <tr key={warning.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    {warning.studentName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {mockOngoingExams.find(exam => exam.id === warning.examId)?.title || 'Unknown Exam'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {formatTime(warning.timestamp)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {warning.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityClass(warning.severity)}`}>
                      {warning.severity.charAt(0).toUpperCase() + warning.severity.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                    <Link
                      href={`/invigilator/students/${warning.studentId}?examId=${warning.examId}`}
                      className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 inline-flex items-center"
                    >
                      <EyeIcon className="h-4 w-4 mr-1" />
                      View
                    </Link>
                  </td>
                </tr>
              ))}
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