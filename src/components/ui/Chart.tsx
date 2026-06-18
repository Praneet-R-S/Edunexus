'use client';

import { useRef, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  ArcElement, Title, Tooltip, Legend, Filler,
  LineController, BarController, DoughnutController, PieController,
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  ArcElement, Title, Tooltip, Legend, Filler,
  LineController, BarController, DoughnutController, PieController
);

// Set global defaults
ChartJS.defaults.color = '#A0A6C0';
ChartJS.defaults.borderColor = 'rgba(255,255,255,0.06)';
ChartJS.defaults.font.family = 'Inter, sans-serif';

interface ChartProps {
  type: 'line' | 'bar' | 'doughnut' | 'pie';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  options?: any;
  height?: number;
}

export default function ChartComponent({ type, data, options, height = 300 }: ChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<ChartJS | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Destroy previous chart instance
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    // Update defaults based on current theme
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ChartJS.defaults.color = isDark ? '#A0A6C0' : '#5A5F7A';
    ChartJS.defaults.borderColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

    chartRef.current = new ChartJS(ctx, {
      type,
      data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: type === 'doughnut' || type === 'pie',
            position: 'bottom' as const,
            labels: { padding: 16, usePointStyle: true },
          },
          tooltip: {
            backgroundColor: isDark ? '#1A1E35' : '#FFFFFF',
            titleColor: isDark ? '#F1F3F9' : '#1A1E35',
            bodyColor: isDark ? '#A0A6C0' : '#5A5F7A',
            borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
            borderWidth: 1,
            cornerRadius: 8,
            padding: 12,
          },
        },
        ...options,
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [type, data, options]);

  return (
    <div style={{ position: 'relative', height: `${height}px`, width: '100%' }}>
      <canvas ref={canvasRef} />
    </div>
  );
}
