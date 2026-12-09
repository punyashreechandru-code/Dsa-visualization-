import { useEffect, useRef } from 'react';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Legend,
  Tooltip,
  Filler,
} from 'chart.js';
import type { ComplexityClass } from '../types/codelens';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Legend,
  Tooltip,
  Filler
);

interface ComplexityChartProps {
  highlighted?: ComplexityClass;
}

const INPUT_SIZES = [2, 4, 8, 12, 16, 20, 24, 28, 32];

const SERIES: { label: ComplexityClass; color: string; fn: (n: number) => number }[] = [
  { label: 'O(1)', color: '#10b981', fn: () => 1 },
  { label: 'O(log n)', color: '#06b6d4', fn: (n) => Math.max(1, Math.log2(n)) },
  { label: 'O(n)', color: '#3b82f6', fn: (n) => n },
  { label: 'O(n log n)', color: '#6366f1', fn: (n) => n * Math.log2(n) },
  { label: 'O(n²)', color: '#f59e0b', fn: (n) => n * n },
  { label: 'O(n³)', color: '#f97316', fn: (n) => Math.min(2500, n * n * n) },
  { label: 'O(2^n)', color: '#ef4444', fn: (n) => Math.min(2500, Math.pow(2, n / 2.2)) },
];

export function ComplexityChart({ highlighted }: ComplexityChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    chartRef.current = new Chart(canvas, {
      type: 'line',
      data: {
        labels: INPUT_SIZES.map((n) => `n=${n}`),
        datasets: SERIES.map((s) => {
          const isTarget = highlighted === s.label;
          return {
            label: isTarget ? `${s.label} (Detected)` : s.label,
            data: INPUT_SIZES.map((n) => Number(s.fn(n).toFixed(2))),
            borderColor: s.color,
            backgroundColor: isTarget ? `${s.color}22` : 'transparent',
            borderWidth: isTarget ? 3.2 : highlighted ? 1.5 : 2,
            borderDash: isTarget || !highlighted ? [] : [4, 4],
            pointRadius: isTarget ? 4 : 2,
            pointHoverRadius: 5,
            tension: 0.3,
            fill: isTarget,
          };
        }),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#cbd5e1',
              boxWidth: 12,
              padding: 14,
              font: {
                family: '"JetBrains Mono", monospace',
                size: 11,
              },
            },
          },
          tooltip: {
            backgroundColor: '#0f172a',
            borderColor: '#334155',
            borderWidth: 1,
            titleColor: '#f8fafc',
            bodyColor: '#cbd5e1',
            callbacks: {
              label: (ctx) => {
                const val = ctx.parsed.y;
                if (val !== null && val >= 2500) {
                  return `${ctx.dataset.label}: >2,500 ops (capped for scale)`;
                }
                return `${ctx.dataset.label}: ~${val} ops`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { color: 'rgba(51, 65, 85, 0.35)' },
            ticks: {
              color: '#94a3b8',
              font: { family: '"JetBrains Mono", monospace', size: 11 },
            },
          },
          y: {
            beginAtZero: true,
            max: 1100,
            title: {
              display: true,
              text: 'Relative Operations (capped at 1,100)',
              color: '#94a3b8',
              font: { family: '"DM Sans", sans-serif', size: 11 },
            },
            grid: { color: 'rgba(51, 65, 85, 0.35)' },
            ticks: {
              color: '#94a3b8',
              font: { family: '"JetBrains Mono", monospace', size: 11 },
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [highlighted]);

  return (
    <div className="w-full h-[320px] sm:h-[360px]">
      <canvas ref={canvasRef} aria-label="Asymptotic time complexity growth comparison chart" />
    </div>
  );
}
