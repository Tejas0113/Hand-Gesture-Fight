import React, { useEffect, useRef } from 'react';
import { HandTrackingState } from '../types';

interface CameraBackgroundProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraEnabled: boolean;
  mirrorCamera: boolean;
  handState: HandTrackingState | null;
}

export const CameraBackground: React.FC<CameraBackgroundProps> = ({
  videoRef,
  cameraEnabled,
  mirrorCamera,
  handState,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Render holographic hand skeleton & energy glow points on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (handState && handState.hands.length > 0) {
        handState.hands.forEach(hand => {
          // Draw subtle glowing connection lines
          const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
            [0, 5], [5, 6], [6, 7], [7, 8], // Index
            [5, 9], [9, 10], [10, 11], [11, 12], // Middle
            [9, 13], [13, 14], [14, 15], [15, 16], // Ring
            [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
            [0, 17], // Palm base
          ];

          ctx.strokeStyle = hand.isPinching 
            ? 'rgba(244, 63, 94, 0.6)' 
            : hand.isOpenPalm 
              ? 'rgba(6, 182, 212, 0.6)' 
              : 'rgba(56, 189, 248, 0.4)';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';

          connections.forEach(([i, j]) => {
            const p1 = hand.landmarks[i];
            const p2 = hand.landmarks[j];
            if (!p1 || !p2) return;

            const x1 = mirrorCamera ? (1 - p1.x) * canvas.width : p1.x * canvas.width;
            const y1 = p1.y * canvas.height;
            const x2 = mirrorCamera ? (1 - p2.x) * canvas.width : p2.x * canvas.width;
            const y2 = p2.y * canvas.height;

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          });

          // Draw small glowing joint points
          hand.landmarks.forEach((p, idx) => {
            const x = mirrorCamera ? (1 - p.x) * canvas.width : p.x * canvas.width;
            const y = p.y * canvas.height;

            const isTip = [4, 8, 12, 16, 20].includes(idx);
            const radius = isTip ? 4.5 : 2.5;

            ctx.fillStyle = isTip ? '#38bdf8' : 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();

            if (isTip) {
              // Outer pulse ring
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
              ctx.stroke();
            }
          });

          // Hand center targeting beacon
          const palmX = mirrorCamera ? (1 - hand.palmPosition.x) * canvas.width : hand.palmPosition.x * canvas.width;
          const palmY = hand.palmPosition.y * canvas.height;

          ctx.strokeStyle = 'rgba(6, 182, 212, 0.5)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(palmX, palmY, 24, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        });
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [handState, mirrorCamera]);

  // Keep canvas sized
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-slate-950">
      {/* Video Element */}
      <video
        ref={videoRef as React.LegacyRef<HTMLVideoElement>}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          cameraEnabled ? 'opacity-40 filter contrast-125 saturate-75 brightness-90' : 'opacity-0'
        } ${mirrorCamera ? 'scale-x-[-1]' : ''}`}
      />

      {/* Futuristic Deep Space Dark Gradient Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(3,7,18,0.92)_90%)]" />

      {/* Subtle Holographic Grid Pattern */}
      <div className="absolute inset-0 opacity-15 bg-[linear-gradient(to_right,#06b6d412_1px,transparent_1px),linear-gradient(to_bottom,#06b6d412_1px,transparent_1px)] bg-[size:4rem_4rem]" />

      {/* Subtle Scanlines Overlay */}
      <div className="absolute inset-0 scanlines opacity-40 pointer-events-none" />

      {/* Dynamic Hand Skeleton Overlay Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
      />
    </div>
  );
};
