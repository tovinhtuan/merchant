'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface WheelSegment {
  id: number;
  label: string;
  color: string;
}

const segments: WheelSegment[] = [
  { id: 1, label: 'May Mắn 1', color: '#FF6B6B' },
  { id: 2, label: 'May Mắn 2', color: '#4ECDC4' },
  { id: 3, label: 'May Mắn 3', color: '#FFE66D' },
  { id: 4, label: 'May Mắn 4', color: '#95E1D3' },
  { id: 5, label: 'May Mắn 5', color: '#F38181' },
  { id: 6, label: 'May Mắn 6', color: '#AA96DA' },
  { id: 7, label: 'May Mắn 7', color: '#FCBAD3' },
  { id: 8, label: 'May Mắn 8', color: '#A8E6CF' },
];

export default function LuckyWheelPage() {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<WheelSegment | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    drawWheel();
  }, []);

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const radius = canvas.width / 2;
    const centerX = radius;
    const centerY = radius;
    const anglePerSegment = (360 / segments.length) * (Math.PI / 180);

    // Clear canvas
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    segments.forEach((segment, index) => {
      const startAngle = index * anglePerSegment;
      const endAngle = (index + 1) * anglePerSegment;

      // Draw segment
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius - 20, startAngle, endAngle);
      ctx.lineTo(centerX, centerY);
      ctx.fillStyle = segment.color;
      ctx.fill();

      // Draw border
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw text
      const textAngle = startAngle + anglePerSegment / 2;
      const textX = centerX + Math.cos(textAngle) * (radius - 60);
      const textY = centerY + Math.sin(textAngle) * (radius - 60);

      ctx.save();
      ctx.translate(textX, textY);
      ctx.rotate(textAngle + Math.PI / 2);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(segment.label, 0, 0);
      ctx.restore();
    });

    // Draw center circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, 25, 0, 2 * Math.PI);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw center dot
    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, 2 * Math.PI);
    ctx.fillStyle = '#FF6B6B';
    ctx.fill();
  };

  const spinWheel = () => {
    if (isSpinning) return;

    setIsSpinning(true);
    setWinner(null);

    const randomSpin = Math.floor(Math.random() * 360) + 1080;
    const finalRotation = (rotation + randomSpin) % 360;

    let currentRotation = rotation;
    const duration = 4000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth deceleration
      const easeOut = 1 - Math.pow(1 - progress, 3);

      currentRotation = rotation + randomSpin * easeOut;

      const canvas = canvasRef.current;
      if (canvas) {
        canvas.style.transform = `rotate(${currentRotation}deg)`;
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setRotation(finalRotation);
        setIsSpinning(false);

        // Calculate winner
        const normalizedRotation = (360 - finalRotation) % 360;
        const segmentIndex = Math.floor(normalizedRotation / (360 / segments.length));
        setWinner(segments[segmentIndex]);
      }
    };

    animate();
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex flex-col items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 right-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20" />
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20" />
      </div>

      <div className="relative z-10 text-center mb-8">
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
          Vòng Quay May Mắn
        </h1>
        <p className="text-lg text-gray-600">Quay bánh xe và tìm ra phần thưởng của bạn!</p>
      </div>

      {/* Pointer */}
      <div className="relative mb-8 z-10">
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-6 border-l-transparent border-r-transparent border-t-red-500 z-20" />

        {/* Wheel */}
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="rounded-full shadow-2xl"
          style={{
            transform: `rotate(${rotation}deg)`,
            filter: 'drop-shadow(0 20px 25px rgba(0, 0, 0, 0.15))',
            transition: isSpinning ? 'none' : 'transform 0.1s ease-out',
          }}
        />
      </div>

      {/* Spin Button */}
      <Button
        onClick={spinWheel}
        disabled={isSpinning}
        className="relative z-10 mb-8 px-12 py-6 text-xl font-bold bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-full shadow-lg disabled:opacity-50 transition-all transform hover:scale-105 active:scale-95"
      >
        {isSpinning ? 'Đang Quay...' : 'Bắt Đầu Quay'}
      </Button>

      {/* Winner Display */}
      {winner && !isSpinning && (
        <div className="relative z-10 mt-8 p-8 bg-white rounded-2xl shadow-xl text-center border-4 border-yellow-300 animate-pulse">
          <p className="text-gray-600 text-lg mb-3 font-semibold">🎉 Chúc mừng! Bạn đã trúng: 🎉</p>
          <p
            className="text-4xl font-bold text-white p-6 rounded-lg shadow-lg"
            style={{ backgroundColor: winner.color }}
          >
            {winner.label}
          </p>
        </div>
      )}
    </div>
  );
}
