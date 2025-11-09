import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  isActive: boolean;
  type: 'user' | 'ai';
}

export function AudioVisualizer({ isActive, type }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!isActive || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: false });
    if (!ctx) return;

    const bars = 50;
    const barWidth = canvas.width / bars;
    const barData: number[] = new Array(bars).fill(0);

    const draw = () => {
      if (!ctx) return;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Generate random bar heights for visualization
      for (let i = 0; i < bars; i++) {
        barData[i] = Math.max(0, barData[i] - 0.05);
        if (Math.random() > 0.7) {
          barData[i] = Math.random();
        }
      }

      barData.forEach((value, i) => {
        const barHeight = value * canvas.height * 0.8;
        const x = i * barWidth;
        const y = (canvas.height - barHeight) / 2;

        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (type === 'user') {
          gradient.addColorStop(0, '#3b82f6');
          gradient.addColorStop(1, '#2563eb');
        } else {
          gradient.addColorStop(0, '#fb923c');
          gradient.addColorStop(1, '#f97316');
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(x + 2, y, barWidth - 4, barHeight);
      });

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isActive, type]);

  return (
    <motion.canvas
      ref={canvasRef}
      width={800}
      height={60}
      className="w-full h-[60px] rounded-lg"
      initial={{ opacity: 0 }}
      animate={{ opacity: isActive ? 1 : 0 }}
    />
  );
}

