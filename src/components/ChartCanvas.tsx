import React, { useEffect, useRef } from 'react';
import {
  Chart,
  ChartConfiguration,
  ChartData,
  ChartOptions,
  ChartType,
  registerables,
} from 'chart.js';
import { useCockpit } from '../context/CockpitContext';

Chart.register(...registerables);

interface ChartCanvasProps<T extends ChartType = ChartType> {
  type: T;
  data: ChartData<T>;
  options?: ChartOptions<T>;
  height?: number;
}

export function ChartCanvas<T extends ChartType>({
  type,
  data,
  options,
  height = 260,
}: ChartCanvasProps<T>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);
  const { theme } = useCockpit();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const isDark = theme === 'dark';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.2)';
    const textColor = isDark ? '#cbd5e1' : '#475569';

    const mergedOptions: ChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: textColor,
            boxWidth: 10,
            boxHeight: 10,
            padding: 14,
            font: { family: "'Public Sans', sans-serif", size: 11 },
          },
        },
        tooltip: {
          backgroundColor: isDark ? '#0f172a' : '#1e293b',
          titleColor: '#f8fafc',
          bodyColor: '#e2e8f0',
          padding: 10,
          cornerRadius: 8,
        },
      },
      scales:
        type === 'doughnut' || type === 'pie'
          ? undefined
          : {
              x: {
                grid: { display: false },
                ticks: { color: textColor, font: { size: 11 } },
              },
              y: {
                grid: { color: gridColor },
                ticks: { color: textColor, font: { size: 11 } },
              },
            },
      ...(options as ChartOptions),
    };

    const config: ChartConfiguration = {
      type,
      data: data as ChartData,
      options: mergedOptions,
    };

    chartRef.current = new Chart(canvas, config);

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [type, data, options, theme]);

  return (
    <div style={{ height }} className="relative w-full">
      <canvas ref={canvasRef} />
    </div>
  );
}
