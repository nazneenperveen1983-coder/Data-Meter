import React, { useEffect, useRef } from 'react';
import { DailyUsageRecord } from '../../types/dataMeter';
import { formatBytes } from '../../utils/formatters';

interface DoughnutChartProps {
  sim1Bytes: number;
  sim2Bytes: number;
  wifiBytes: number;
  sim1Color?: string;
  sim2Color?: string;
  wifiColor?: string;
  sim1Label?: string;
  sim2Label?: string;
  wifiLabel?: string;
}

export const DoughnutChart: React.FC<DoughnutChartProps> = ({
  sim1Bytes,
  sim2Bytes,
  wifiBytes,
  sim1Color = '#3B82F6',
  sim2Color = '#F97316',
  wifiColor = '#10B981',
  sim1Label = 'SIM 1',
  sim2Label = 'SIM 2',
  wifiLabel = 'Wi-Fi'
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const total = sim1Bytes + sim2Bytes + wifiBytes;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 240;
    const height = 240;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const outerRadius = 88;
    const innerRadius = 58;

    if (total === 0) {
      // Empty ring
      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRadius, 0, 2 * Math.PI);
      ctx.arc(centerX, centerY, innerRadius, 2 * Math.PI, 0, true);
      ctx.fillStyle = '#E2E8F0';
      ctx.fill();
      return;
    }

    const segments = [
      { bytes: sim1Bytes, color: sim1Color },
      { bytes: sim2Bytes, color: sim2Color },
      { bytes: wifiBytes, color: wifiColor }
    ];

    let startAngle = -0.5 * Math.PI;

    segments.forEach(seg => {
      if (seg.bytes <= 0) return;
      const sliceAngle = (seg.bytes / total) * 2 * Math.PI;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRadius, startAngle, endAngle);
      ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();

      startAngle = endAngle;
    });

    // Center cutout glow
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius - 4, 0, 2 * Math.PI);
    ctx.fillStyle = document.documentElement.classList.contains('dark') ? '#1E293B' : '#FFFFFF';
    ctx.fill();

  }, [sim1Bytes, sim2Bytes, wifiBytes, sim1Color, sim2Color, wifiColor, total]);

  const sim1Pct = total > 0 ? Math.round((sim1Bytes / total) * 100) : 0;
  const sim2Pct = total > 0 ? Math.round((sim2Bytes / total) * 100) : 0;
  const wifiPct = total > 0 ? Math.max(0, 100 - sim1Pct - sim2Pct) : 0;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-2">
      <div className="relative w-[200px] h-[200px] flex items-center justify-center">
        <canvas ref={canvasRef} style={{ width: '200px', height: '200px' }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total</span>
          <span className="text-base font-bold text-slate-800 dark:text-slate-100">{formatBytes(total).full}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 w-full sm:w-auto">
        <div className="flex items-center justify-between gap-6 text-xs font-medium">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: sim1Color }}></span>
            <span className="text-slate-700 dark:text-slate-300">{sim1Label}</span>
          </div>
          <span className="font-bold text-slate-900 dark:text-white">{sim1Pct}% ({formatBytes(sim1Bytes).full})</span>
        </div>

        <div className="flex items-center justify-between gap-6 text-xs font-medium">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: sim2Color }}></span>
            <span className="text-slate-700 dark:text-slate-300">{sim2Label}</span>
          </div>
          <span className="font-bold text-slate-900 dark:text-white">{sim2Pct}% ({formatBytes(sim2Bytes).full})</span>
        </div>

        <div className="flex items-center justify-between gap-6 text-xs font-medium">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: wifiColor }}></span>
            <span className="text-slate-700 dark:text-slate-300">{wifiLabel}</span>
          </div>
          <span className="font-bold text-slate-900 dark:text-white">{wifiPct}% ({formatBytes(wifiBytes).full})</span>
        </div>
      </div>
    </div>
  );
};

interface BarChartProps {
  records: DailyUsageRecord[];
  limitDays?: number;
  sim1Color?: string;
  sim2Color?: string;
  wifiColor?: string;
}

export const DailyBarChart: React.FC<BarChartProps> = ({
  records,
  limitDays = 7,
  sim1Color = '#3B82F6',
  sim2Color = '#F97316',
  wifiColor = '#10B981'
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const displayRecords = records.slice(-limitDays);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.parentElement?.clientWidth || 340;
    const height = 180;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    if (displayRecords.length === 0) return;

    const maxVal = Math.max(...displayRecords.map(r => r.mobileAggregateBytes + r.wifiBytes), 1024 * 1024 * 100);
    const bottomPadding = 26;
    const topPadding = 16;
    const chartHeight = height - bottomPadding - topPadding;
    const barWidth = Math.max(12, Math.min(28, (width - 40) / (displayRecords.length * 1.8)));
    const step = (width - 30) / displayRecords.length;

    // Grid lines
    ctx.strokeStyle = '#33415522';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = topPadding + (chartHeight / 3) * i;
      ctx.beginPath();
      ctx.moveTo(25, y);
      ctx.lineTo(width - 10, y);
      ctx.stroke();
    }

    displayRecords.forEach((r, idx) => {
      const x = 30 + idx * step + (step - barWidth) / 2;
      const mobileTotal = r.mobileAggregateBytes;
      const wifiTotal = r.wifiBytes;
      const combined = mobileTotal + wifiTotal;

      const totalBarHeight = (combined / maxVal) * chartHeight;
      const wifiHeight = (wifiTotal / maxVal) * chartHeight;
      const mobileHeight = totalBarHeight - wifiHeight;

      // Draw Wi-Fi (bottom)
      const wifiY = height - bottomPadding - wifiHeight;
      ctx.fillStyle = wifiColor;
      ctx.beginPath();
      ctx.roundRect(x, wifiY, barWidth, wifiHeight, [0, 0, 4, 4]);
      ctx.fill();

      // Draw Mobile (top)
      const mobileY = wifiY - mobileHeight;
      ctx.fillStyle = sim1Color;
      ctx.beginPath();
      ctx.roundRect(x, mobileY, barWidth, mobileHeight, [4, 4, 0, 0]);
      ctx.fill();

      // X-Axis Date label
      ctx.fillStyle = '#64748B';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      const label = r.date.slice(5); // MM-DD
      ctx.fillText(label, x + barWidth / 2, height - 8);
    });
  }, [displayRecords, limitDays, sim1Color, sim2Color, wifiColor]);

  return (
    <div className="w-full">
      <div className="relative w-full h-[180px]">
        <canvas ref={canvasRef} style={{ width: '100%', height: '180px' }} />
      </div>
      <div className="flex items-center justify-center gap-6 mt-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded" style={{ backgroundColor: sim1Color }}></span>
          <span className="text-slate-600 dark:text-slate-400">Mobile Data</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded" style={{ backgroundColor: wifiColor }}></span>
          <span className="text-slate-600 dark:text-slate-400">Wi-Fi Data</span>
        </div>
      </div>
    </div>
  );
};

interface LineChartProps {
  records: DailyUsageRecord[];
  limitDays?: number;
}

export const UploadDownloadLineChart: React.FC<LineChartProps> = ({ records, limitDays = 14 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const displayRecords = records.slice(-limitDays);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.parentElement?.clientWidth || 340;
    const height = 180;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);
    if (displayRecords.length < 2) return;

    const maxBytes = Math.max(
      ...displayRecords.map(r => Math.max(r.uploadBytes, r.downloadBytes)),
      1024 * 1024 * 50
    );

    const bottomPadding = 24;
    const topPadding = 16;
    const chartHeight = height - bottomPadding - topPadding;
    const leftPadding = 30;
    const rightPadding = 16;
    const plotWidth = width - leftPadding - rightPadding;

    // Draw lines
    const drawSeries = (color: string, accessor: (r: DailyUsageRecord) => number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();

      displayRecords.forEach((r, idx) => {
        const x = leftPadding + (idx / (displayRecords.length - 1)) * plotWidth;
        const y = height - bottomPadding - (accessor(r) / maxBytes) * chartHeight;

        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Draw points
      ctx.fillStyle = color;
      displayRecords.forEach((r, idx) => {
        const x = leftPadding + (idx / (displayRecords.length - 1)) * plotWidth;
        const y = height - bottomPadding - (accessor(r) / maxBytes) * chartHeight;
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, 2 * Math.PI);
        ctx.fill();
      });
    };

    // Download (Cyan/Indigo)
    drawSeries('#6366F1', r => r.downloadBytes);
    // Upload (Amber)
    drawSeries('#F59E0B', r => r.uploadBytes);

  }, [displayRecords, limitDays]);

  return (
    <div className="w-full">
      <div className="relative w-full h-[180px]">
        <canvas ref={canvasRef} style={{ width: '100%', height: '180px' }} />
      </div>
      <div className="flex items-center justify-center gap-6 mt-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-1.5 rounded-full bg-indigo-500"></span>
          <span className="text-slate-600 dark:text-slate-400">Download Trajectory</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-1.5 rounded-full bg-amber-500"></span>
          <span className="text-slate-600 dark:text-slate-400">Upload Trajectory</span>
        </div>
      </div>
    </div>
  );
};
