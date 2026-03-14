import { useEffect, useRef, useState, useCallback } from 'react';
import { useStore } from '../store/useStore';

export const useWebcam = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  
  const detectionState = useStore((state) => state.detectionState);
  const setAttentionLevel = useStore((state) => state.setAttentionLevel);
  const setCognitiveLoad = useStore((state) => state.setCognitiveLoad);
  const setDetectionState = useStore((state) => state.setDetectionState);

  const lastFrameData = useRef<Uint8ClampedArray | null>(null);
  const requestRef = useRef<number | null>(null);

  const analyzeFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !isCameraActive) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (!ctx || video.paused || video.ended) {
      requestRef.current = requestAnimationFrame(analyzeFrame);
      return;
    }

    // Draw current video frame to small canvas for performance
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const currentFrame = imageData.data;

    if (lastFrameData.current) {
      let diff = 0;
      // Compare pixels (every 32nd for performance)
      for (let i = 0; i < currentFrame.length; i += 32) {
        const delta = Math.abs(currentFrame[i] - lastFrameData.current[i]);
        if (delta > 30) diff++;
      }

      // Normalize motion score (0-100)
      const motionScore = Math.min(100, (diff / (canvas.width * canvas.height / 8)) * 1000);
      
      // Update states based on real motion
      updateDetectionFromMotion(motionScore);
    }

    lastFrameData.current = new Uint8ClampedArray(currentFrame);
    requestRef.current = requestAnimationFrame(analyzeFrame);
  }, [isCameraActive]);

  const updateDetectionFromMotion = (motion: number) => {
    // Logic to derive states from motion intensity
    let newGaze = detectionState.gaze;
    let newPosture = detectionState.posture;
    let newFidget = 'Low';
    let newEmotion = detectionState.emotion;

    if (motion > 40) {
      newFidget = 'High';
    } else if (motion > 15) {
      newFidget = 'Medium';
    }

    // Randomly shift other states occasionally to keep it dynamic but tied to motion
    if (Math.random() > 0.99) {
      const gazes = ['Centered', 'Off-screen', 'Looking Down'];
      newGaze = gazes[Math.floor(Math.random() * gazes.length)];
    }

    const newState = {
      gaze: newGaze,
      posture: motion < 1 ? 'Slumping' : 'Good', // Very low motion might mean slumping
      fidgeting: newFidget,
      emotion: motion > 60 ? 'Frustrated' : (motion < 5 ? 'Tired' : 'Focused')
    };

    setDetectionState(newState);

    // Calculate attention
    let attention = 90;
    if (newState.gaze !== 'Centered') attention -= 30;
    if (newState.fidgeting === 'High') attention -= 20;
    if (newState.emotion === 'Tired') attention -= 15;
    if (motion > 50) attention -= 10; // Excessive motion drops attention
    
    setAttentionLevel(Math.max(10, Math.min(100, attention)));
    
    // Calculate load
    let load = 20 + (motion / 2);
    if (newState.emotion === 'Frustrated') load += 30;
    setCognitiveLoad(Math.max(5, Math.min(100, load)));
  };

  useEffect(() => {
    if (isCameraActive) {
      // Initialize hidden canvas
      if (!canvasRef.current) {
        const canvas = document.createElement('canvas');
        canvas.width = 160;
        canvas.height = 120;
        canvasRef.current = canvas;
      }
      requestRef.current = requestAnimationFrame(analyzeFrame);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      lastFrameData.current = null;
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isCameraActive, analyzeFrame]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480, frameRate: { ideal: 15 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsCameraActive(true);
        };
      }
    } catch (err: any) {
      console.error("Error accessing webcam:", err);
      const msg = err.name === 'NotAllowedError' ? 
        "Camera access denied. Please enable it in settings." : 
        "Could not access camera. Check if another app is using it.";
      alert(msg);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      setIsCameraActive(false);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
  };

  return { videoRef, isCameraActive, startCamera, stopCamera, detectionState };
};
