
import React, { useRef, useEffect, useState } from 'react';
import { Gesture } from '../types';

interface CameraPreviewProps {
  onGestureRecognized: (gesture: Gesture) => void;
  onSwipeRight: () => void;
  onSwipeLeft: () => void;
  isPinchMode: boolean;
}

const CameraPreview: React.FC<CameraPreviewProps> = ({ 
  onGestureRecognized, 
  onSwipeRight, 
  onSwipeLeft,
  isPinchMode 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [debug, setDebug] = useState(false);
  
  // Tracking for swipe
  const lastXRef = useRef<number | null>(null);
  const swipeThreshold = 0.05;
  const cooldownRef = useRef<number>(0);

  useEffect(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const hands = new (window as any).Hands({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    const onResults = (results: any) => {
      const canvasCtx = canvasRef.current!.getContext('2d')!;
      canvasCtx.save();
      canvasCtx.clearRect(0, 0, canvasRef.current!.width, canvasRef.current!.height);
      
      if (debug) {
        canvasCtx.drawImage(results.image, 0, 0, canvasRef.current!.width, canvasRef.current!.height);
      }

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        if (debug) {
          (window as any).drawConnectors(canvasCtx, landmarks, (window as any).HAND_CONNECTIONS, { color: '#00FF00', lineWidth: 5 });
          (window as any).drawLandmarks(canvasCtx, landmarks, { color: '#FF0000', lineWidth: 2 });
        }

        // Gesture Detection Logic
        const gesture = recognizeGesture(landmarks);
        
        // Cooldown mechanism
        if (Date.now() > cooldownRef.current) {
          onGestureRecognized(gesture);
          if (gesture !== Gesture.IDLE) {
            cooldownRef.current = Date.now() + 500; // 500ms debounce
          }
        }

        // Swipe Detection (only in Pinch Mode)
        if (isPinchMode && gesture === Gesture.PINCH) {
          const currentX = landmarks[8].x; // Index finger tip
          if (lastXRef.current !== null) {
            const diff = currentX - lastXRef.current;
            if (diff > swipeThreshold) {
              onSwipeRight();
              lastXRef.current = null; // reset to avoid double trigger
              cooldownRef.current = Date.now() + 1000;
            } else if (diff < -swipeThreshold) {
              onSwipeLeft();
              lastXRef.current = null;
              cooldownRef.current = Date.now() + 1000;
            }
          } else {
            lastXRef.current = currentX;
          }
        } else {
          lastXRef.current = null;
        }
      }
      canvasCtx.restore();
    };

    hands.onResults(onResults);

    const camera = new (window as any).Camera(videoRef.current, {
      onFrame: async () => {
        await hands.send({ image: videoRef.current! });
      },
      width: 640,
      height: 480,
    });
    camera.start();

    return () => {
      camera.stop();
    };
  }, [debug, isPinchMode, onGestureRecognized, onSwipeRight, onSwipeLeft]);

  const recognizeGesture = (landmarks: any[]): Gesture => {
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];
    const wrist = landmarks[0];

    const getDist = (p1: any, p2: any) => Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
    
    // Pinch: Thumb tip near Index tip
    const pinchDist = getDist(thumbTip, indexTip);
    if (pinchDist < 0.05) return Gesture.PINCH;

    // Fingers extended check
    const isIndexExtended = indexTip.y < landmarks[6].y;
    const isMiddleExtended = middleTip.y < landmarks[10].y;
    const isRingExtended = ringTip.y < landmarks[14].y;
    const isPinkyExtended = pinkyTip.y < landmarks[18].y;
    const isThumbExtended = thumbTip.x > landmarks[2].x || thumbTip.x < landmarks[2].x; // broad check

    // Fist: All fingers folded
    if (!isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) return Gesture.FIST;

    // Palm: All fingers extended
    if (isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended) return Gesture.PALM;

    // Victory: Index and Middle extended, others folded
    if (isIndexExtended && isMiddleExtended && !isRingExtended && !isPinkyExtended) return Gesture.VICTORY;

    // Thumb Up: Only thumb extended, point up
    if (thumbTip.y < wrist.y - 0.1 && !isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) return Gesture.THUMB_UP;

    return Gesture.IDLE;
  };

  return (
    <div className="absolute bottom-6 right-6 group">
      <div className="relative w-48 h-36 md:w-64 md:h-48 rounded-xl overflow-hidden border-2 border-white/20 shadow-2xl bg-black">
        <video ref={videoRef} className="hidden" playsInline muted />
        <canvas ref={canvasRef} className="w-full h-full object-cover scale-x-[-1]" />
        
        <button 
          onClick={() => setDebug(!debug)}
          className="absolute top-2 right-2 p-1 bg-black/50 rounded text-[10px] text-white/70 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          {debug ? 'Hide Skeleton' : 'Show Skeleton'}
        </button>
        
        <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-red-600/80 rounded text-[10px] font-bold uppercase tracking-wider">
          Live Track
        </div>
      </div>
    </div>
  );
};

export default CameraPreview;
