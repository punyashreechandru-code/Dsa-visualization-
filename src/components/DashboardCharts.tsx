import { useEffect, useRef } from 'react';
import {
  Chart,
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { LANGUAGES } from '../data/languages';
import type { HistoryEntry } from '../types/codelens';

Chart.register(
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

export function LanguageBreakdownChart({ history }: { history: HistoryEntry[] }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (chartRef.current) chartRef.current.destroy();

    const counts = new Map<string, number>();
    for (const h of history) {
      const name = LANGUAGES[h.language]?.name ?? h.language;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }

    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);

    chartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: sorted.map(([lang]) => lang),
        datasets: [
          {
            label: 'Analyses',
            data: sorted.map(([, c]) => c),
            backgroundColor: '#06b6d4',
            borderRadius: 6,
            maxBarThickness: 36,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0f172a',
            borderColor: '#334155',
            borderWidth: 1,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } },
          },
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
              color: '#94a3b8',
              font: { family: '"JetBrains Mono", monospace', size: 11 },
            },
            grid: { color: 'rgba(51, 65, 85, 0.35)' },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [history]);

  return (
    <div className="w-full h-[240px]">
      <canvas ref={canvasRef} aria-label="Language usage frequency chart" />
    </div>
  );
}

export function AnalysisTypeChart({ history }: { history: HistoryEntry[] }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (chartRef.current) chartRef.current.destroy();

    const codeCount = history.filter((h) => h.type === 'code-analysis').length;
    const compCount = history.filter((h) => h.type === 'complexity-analysis').length;
    const expCount = history.filter((h) => h.type === 'explanation').length;

    chartRef.current = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Code Analysis', 'Complexity', 'Explanations'],
        datasets: [
          {
            data: [codeCount, compCount, expCount],
            backgroundColor: ['#3b82f6', '#8b5cf6', '#06b6d4'],
            borderColor: '#0f172a',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '64%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#cbd5e1',
              boxWidth: 12,
              padding: 14,
              font: { size: 12 },
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [history]);

  return (
    <div className="w-full h-[240px]">
      <canvas ref={canvasRef} aria-label="Analysis activity breakdown chart" />
    </div>
  );
}
