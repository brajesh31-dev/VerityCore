'use client';

import React, { useRef, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';
import { ExclamationTriangleIcon } from '@heroicons/react/24/solid';
import { addWarning, addScorePenalty, getTotalScorePenalty, VIOLATION_TYPES, VIOLATION_MESSAGES, VIOLATION_SEVERITIES } from '@/services/proctorService';

interface WebcamProctorProps {
  examId: number;
  studentId: string;
  studentName: string;
  examTitle: string;
  onExamLock?: () => void;
  maxWarnings?: number;
  onViolation: (type: string, message: string, severity: 'low' | 'medium' | 'high') => void;
}

export default function WebcamProctor({
  examId,
  studentId,
  studentName,
  onExamLock,
  maxWarnings = 3,
  onViolation,
}: WebcamProctorProps) {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [faceDetected, setFaceDetected] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [currentWarning, setCurrentWarning] = useState('');
  const [cameraError, setCameraError] = useState(false);
  
  // Load face-api models
  useEffect(() => {
    const loadModels = async () => {
      try {
        // Load models from public directory
        await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
        await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
        await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
        await faceapi.nets.faceExpressionNet.loadFromUri('/models');
        
        setIsModelLoaded(true);
        console.log('Face detection models loaded');
      } catch (error) {
        console.error('Error loading face detection models:', error);
      }
    };
    
    loadModels();
  }, []);
  
  // Start face detection when camera and models are ready
  useEffect(() => {
    if (isModelLoaded && isCameraReady && !cameraError) {
      return startFaceDetection();
    }
  }, [isModelLoaded, isCameraReady, cameraError]);
  
  // Handle warnings and exam locking
  useEffect(() => {
    if (warnings.length >= maxWarnings && !isLocked) {
      // Lock the exam
      onExamLock?.();
      
      setIsLocked(true);
    }
  }, [warnings, maxWarnings, onExamLock, isLocked]);
  
  // Check for camera errors and lock exam if camera is off
  useEffect(() => {
    if (cameraError && !isLocked) {
      // Lock the exam due to camera being off
      onExamLock?.();
      
      setIsLocked(true);
    }
  }, [cameraError, isLocked, onExamLock]);
  
  // Auto-hide popup after 5 seconds
  useEffect(() => {
    if (showPopup) {
      const timer = setTimeout(() => {
        setShowPopup(false);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [showPopup]);
  
  const startFaceDetection = () => {
    const interval = setInterval(async () => {
      if (!webcamRef.current || !canvasRef.current) return;
      
      const webcam = webcamRef.current.video;
      if (!webcam) return;
      
      const stream = webcam.srcObject;
      if (webcam.ended || (stream instanceof MediaStream && !stream.active)) {
        setCameraError(true);
        return;
      }
      if (webcam.paused || webcam.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
      
      const canvas = canvasRef.current;
      const displaySize = { width: webcam.width, height: webcam.height };
      
      // Match canvas size to webcam
      faceapi.matchDimensions(canvas, displaySize);
      
      try {
        // Detect faces with landmarks and expressions
        const detections = await faceapi
          .detectAllFaces(webcam, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks()
          .withFaceExpressions();
        
        // Resize detections to match display size
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        
        // Clear canvas and draw detections
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          faceapi.draw.drawDetections(canvas, resizedDetections);
          faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
        }
        
        // Check for violations
        checkViolations(resizedDetections);
        
      } catch (error) {
        console.error('Error during face detection:', error);
        setCameraError(true);
      }
    }, 1000); // Check every second
    
    return () => clearInterval(interval);
  };
  
  const checkViolations = (detections: faceapi.WithFaceDetection<object>[]) => {
    // No face detected
    if (detections.length === 0) {
      setFaceDetected(false);
      if (faceDetected) { // Only add warning if face was previously detected (avoid initial warnings)
        onViolation(
          VIOLATION_TYPES.NO_FACE,
          VIOLATION_MESSAGES[VIOLATION_TYPES.NO_FACE],
          VIOLATION_SEVERITIES[VIOLATION_TYPES.NO_FACE] as 'low' | 'medium' | 'high'
        );
      }
    } else {
      setFaceDetected(true);
      
      // Multiple faces detected
      if (detections.length > 1) {
        onViolation(
          VIOLATION_TYPES.MULTIPLE_FACES,
          VIOLATION_MESSAGES[VIOLATION_TYPES.MULTIPLE_FACES],
          VIOLATION_SEVERITIES[VIOLATION_TYPES.MULTIPLE_FACES] as 'low' | 'medium' | 'high'
        );
      } else {
        
        // Check for other violations with the detected face
        const face = detections[0];
        
        // Example: Check if looking away (based on face position)
        if (face.detection.box.x < 50 || face.detection.box.x > 270) {
          onViolation(
            VIOLATION_TYPES.LOOKING_AWAY,
            VIOLATION_MESSAGES[VIOLATION_TYPES.LOOKING_AWAY],
            VIOLATION_SEVERITIES[VIOLATION_TYPES.LOOKING_AWAY] as 'low' | 'medium' | 'high'
          );
        }
      }
    }
  };
  
  const addWarningMessage = (message: string, type: string, severity: 'low' | 'medium' | 'high') => {
    setWarnings(prev => {
      // Only add if not the same as the last warning
      if (prev.length > 0 && prev[prev.length - 1] === message) {
        return prev;
      }
      
      // Add to local state for UI
      const newWarnings = [...prev, message];
      
      // Add warning and score penalty
      addWarning(
        examId,
        studentId,
        studentName,
        type,
        message,
        severity
      );
      
      // Add score penalty
      addScorePenalty(
        examId,
        studentId,
        severity,
        message
      );
      
      // Show popup notification with penalty information
      const penalty = severity === 'low' ? '2%' : severity === 'medium' ? '5%' : '10%';
      const totalPenalty = getTotalScorePenalty(examId, studentId);
      setCurrentWarning(`${message} (Score penalty: -${penalty}, Total penalty: -${totalPenalty}%)`);
      setShowPopup(true);
      
      return newWarnings;
    });
  };
  
  const handleUserMedia = () => {
    setIsCameraReady(true);
    setCameraError(false);
  };
  
  const handleCameraError = (error: string | DOMException) => {
    console.error('Camera error:', error);
    setCameraError(true);
  };
  
  // Get student warnings from service
  const studentWarnings = getTotalScorePenalty(examId, studentId);
  
  return (
    <div className="relative">
      <div className="relative rounded-lg overflow-hidden bg-black aspect-video">
        <Webcam
          ref={webcamRef}
          audio={false}
          muted
          width={320}
          height={240}
          screenshotFormat="image/jpeg"
          videoConstraints={{
            width: 320,
            height: 240,
            facingMode: "user"
          }}
          onUserMedia={handleUserMedia}
          onUserMediaError={handleCameraError}
          className="w-full h-auto"
        />
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full"
        />
        
        {!isCameraReady && !cameraError && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-75 text-white">
            <p>Loading camera...</p>
          </div>
        )}
        
        {cameraError && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-900 bg-opacity-75 text-white">
            <div className="text-center p-4">
              <ExclamationTriangleIcon className="h-10 w-10 mx-auto mb-2" />
              <p className="font-bold mb-1">Camera Error</p>
              <p className="text-sm">Your webcam is turned off or disconnected.</p>
              <p className="text-sm mt-2">Your exam has been locked. Please contact your invigilator.</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Status indicators */}
      <div className="mt-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">Face detected:</span>
          <span className={`text-sm font-medium ${faceDetected ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {faceDetected ? 'Yes' : 'No'}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">Warnings:</span>
          <span className={`text-sm font-medium ${
            warnings.length === 0 
              ? 'text-green-600 dark:text-green-400' 
              : warnings.length < maxWarnings - 1
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-red-600 dark:text-red-400'
          }`}>
            {warnings.length}/{maxWarnings}
          </span>
        </div>
      </div>
      
      {/* Warnings Display */}
      {warnings.length > 0 && (
        <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/20 rounded-md">
          <div className="flex items-start">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-600 dark:text-red-400 mr-2 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-red-800 dark:text-red-300">
                Proctoring Warnings
              </h4>
              <ul className="mt-1 text-xs text-red-700 dark:text-red-400 space-y-1">
                {warnings.slice(-3).map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs font-medium text-red-800 dark:text-red-300">
                Total Score Penalty: -{studentWarnings}%
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Warning Popup */}
      {showPopup && (
        <div className="absolute top-0 left-0 right-0 p-4 bg-yellow-100 dark:bg-yellow-900/30 rounded-md shadow-lg z-10">
          <div className="flex items-start">
            <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mr-2 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-yellow-800 dark:text-yellow-300">
                {currentWarning}
              </p>
            </div>
          </div>
          <div className="mt-2 flex justify-end">
            <button
              onClick={() => setShowPopup(false)}
              className="text-xs text-yellow-800 dark:text-yellow-300 hover:text-yellow-900 dark:hover:text-yellow-200"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
} 
