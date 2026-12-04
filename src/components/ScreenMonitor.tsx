import { useEffect } from 'react';
import { VIOLATION_TYPES, VIOLATION_MESSAGES, VIOLATION_SEVERITIES } from '@/services/proctorService';

interface ScreenMonitorProps {
  examId: number;
  studentId: string;
  studentName: string;
  onViolation: (type: string, message: string, severity: 'low' | 'medium' | 'high') => void;
}

export default function ScreenMonitor({
  examId,
  studentId,
  studentName,
  onViolation
}: ScreenMonitorProps) {
  useEffect(() => {
    let lastActiveTime = Date.now();
    let warningTimeout: NodeJS.Timeout | null = null;
    
    // Handle tab visibility change
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab is hidden (user switched tabs)
        onViolation(
          VIOLATION_TYPES.TAB_SWITCH,
          VIOLATION_MESSAGES[VIOLATION_TYPES.TAB_SWITCH],
          VIOLATION_SEVERITIES[VIOLATION_TYPES.TAB_SWITCH] as 'low' | 'medium' | 'high'
        );
      }
    };
    
    // Handle window focus change
    const handleWindowBlur = () => {
      // User switched to another window
      onViolation(
        VIOLATION_TYPES.WINDOW_BLUR,
        VIOLATION_MESSAGES[VIOLATION_TYPES.WINDOW_BLUR],
        VIOLATION_SEVERITIES[VIOLATION_TYPES.WINDOW_BLUR] as 'low' | 'medium' | 'high'
      );
    };
    
    // Handle mouse leave
    const handleMouseLeave = () => {
      lastActiveTime = Date.now();
      warningTimeout = setTimeout(() => {
        // If mouse has been outside for more than 2 seconds
        if (Date.now() - lastActiveTime > 2000) {
          onViolation(
            VIOLATION_TYPES.WINDOW_BLUR,
            VIOLATION_MESSAGES[VIOLATION_TYPES.WINDOW_BLUR],
            VIOLATION_SEVERITIES[VIOLATION_TYPES.WINDOW_BLUR] as 'low' | 'medium' | 'high'
          );
        }
      }, 2000);
    };
    
    // Handle mouse return
    const handleMouseEnter = () => {
      if (warningTimeout) {
        clearTimeout(warningTimeout);
      }
    };
    
    // Add event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    
    // Cleanup
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      if (warningTimeout) {
        clearTimeout(warningTimeout);
      }
    };
  }, [examId, studentId, studentName, onViolation]);
  
  // This component doesn't render anything visible
  return null;
} 