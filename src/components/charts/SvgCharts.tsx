import { useState } from 'react';
import { DailyActivityPoint, HourlyActivityPoint } from '../../types/planner';

interface DailyActivityBarChartProps {
  data: DailyActivityPoint[];
}

export function DailyActivityBarChart({ data }: DailyActivityBarChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.activityIndex), 100);
  const peakDay = data.reduce((best, cur) =>
    cur.activityIndex > best.activityIndex ? cur : best
  );

  const width = 560;
  const height = 220;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 20;
  const padBottom = 34;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const barStep = chartW / data.length;
  const barW = Math.min(42, barStep * 0.56);

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Grafik aktivitas audiens per hari"
      >
        {[0, 25, 50, 75, 100].map((tick) => {
          const y = padTop + chartH - (tick / maxVal) * chartH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#EAE4DA"
                strokeDasharray={tick === 0 ? undefined : '3 3'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#7A7E7B] text-[11px] font-mono tabular-nums"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {data.map((item, idx) => {
          const barH = (item.activityIndex / maxVal) * chartH;
          const x = padLeft + idx * barStep + (barStep - barW) / 2;
          const y = padTop + chartH - barH;
          const isPeak = item.day === peakDay.day;
          const isHovered = hoveredIdx === idx;

          return (
            <g
              key={item.day}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={6}
                fill={
                  isPeak
                    ? isHovered
                      ? '#5534E0'
                      : '#6D4AFF'
                    : isHovered
                      ? '#2F855A'
                      : '#A3D5BC'
                }
                className="transition-colors duration-150"
              />
              <text
                x={x + barW / 2}
                y={y - 6}
                textAnchor="middle"
                className={`text-[11px] font-mono tabular-nums ${
                  isPeak || isHovered ? 'fill-[#1F2421] font-semibold' : 'fill-[#5C615D]'
                }`}
              >
                {item.activityIndex}
              </text>
              <text
                x={x + barW / 2}
                y={height - 10}
                textAnchor="middle"
                className={`text-[12px] ${
                  isPeak ? 'fill-[#5336CC] font-semibold' : 'fill-[#5C615D]'
                }`}
              >
                {item.shortDay}
              </text>
            </g>
          );
        })}
      </svg>

      {hoveredIdx !== null && data[hoveredIdx] && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FAF7F2] border border-[#E8E2D9] px-3 py-2 text-xs text-[#1F2421]">
          <span className="font-semibold">{data[hoveredIdx].day}</span>
          <span className="font-mono tabular-nums text-[#5C615D]">
            Aktivitas: {data[hoveredIdx].activityIndex}/100 · Rata-rata ER:{' '}
            {data[hoveredIdx].avgEngagementRate}% · ~{data[hoveredIdx].avgInteractions} interaksi
          </span>
        </div>
      )}
    </div>
  );
}

interface HourlyActivityChartProps {
  data: HourlyActivityPoint[];
}

export function HourlyActivityChart({ data }: HourlyActivityChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const width = 560;
  const height = 220;
  const padLeft = 36;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const points = data.map((d, idx) => {
    const x = padLeft + (idx / Math.max(data.length - 1, 1)) * chartW;
    const yAct = padTop + chartH - (d.activityScore / 100) * chartH;
    const yEng = padTop + chartH - (d.engagementScore / 100) * chartH;
    return { x, yAct, yEng, ...d };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yAct.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
    padTop + chartH
  ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`;

  const engPath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yEng.toFixed(1)}`)
    .join(' ');

  const peakHour = data.reduce((best, cur) =>
    cur.activityScore > best.activityScore ? cur : best
  );

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Grafik jam aktif audiens dan tingkat interaksi"
      >
        <defs>
          <linearGradient id="umkmPurpleArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#6D4AFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#6D4AFF" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 25, 50, 75, 100].map((tick) => {
          const y = padTop + chartH - (tick / 100) * chartH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#EAE4DA"
                strokeDasharray={tick === 0 ? undefined : '3 3'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#7A7E7B] text-[11px] font-mono tabular-nums"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#umkmPurpleArea)" />
        <path d={linePath} fill="none" stroke="#6D4AFF" strokeWidth="2.5" strokeLinecap="round" />
        <path
          d={engPath}
          fill="none"
          stroke="#2F855A"
          strokeWidth="2"
          strokeDasharray="5 4"
          strokeLinecap="round"
        />

        {points.map((p, idx) => {
          const isPeak = p.hour === peakHour.hour;
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={p.hour}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle cx={p.x} cy={p.yAct} r={14} fill="transparent" />
              <circle
                cx={p.x}
                cy={p.yAct}
                r={isPeak || isHovered ? 5.5 : 4}
                fill={isPeak ? '#6D4AFF' : '#FFFFFF'}
                stroke="#6D4AFF"
                strokeWidth="2.2"
              />
              <circle
                cx={p.x}
                cy={p.yEng}
                r={isHovered ? 4.5 : 3}
                fill="#2F855A"
              />
              <text
                x={p.x}
                y={height - 10}
                textAnchor="middle"
                className={`text-[11px] font-mono tabular-nums ${
                  isPeak ? 'fill-[#5336CC] font-semibold' : 'fill-[#5C615D]'
                }`}
              >
                {p.hour}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C615D]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#6D4AFF] inline-block" />
            <span>Aktivitas Audiens</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-[#2F855A] inline-block" />
            <span>Skor Interaksi</span>
          </span>
        </div>
        {hoveredIdx !== null && data[hoveredIdx] ? (
          <span className="font-mono tabular-nums text-[#1F2421]">
            {data[hoveredIdx].hour} WIB ({data[hoveredIdx].label}) · Aktif:{' '}
            {data[hoveredIdx].activityScore} · Interaksi: {data[hoveredIdx].engagementScore}
          </span>
        ) : (
          <span className="font-mono tabular-nums">
            Puncak: {peakHour.hour} WIB ({peakHour.label})
          </span>
        )}
      </div>
    </div>
  );
}

interface EngagementBarDatum {
  id: string;
  label: string;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
}

interface EngagementComparisonChartProps {
  data: EngagementBarDatum[];
}

export function EngagementComparisonChart({ data }: EngagementComparisonChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-[#5C615D]">
        Belum ada konten terpublikasi untuk dibandingkan grafiknya.
      </div>
    );
  }

  const maxTotal = Math.max(
    ...data.map((d) => d.likes + d.comments + d.shares + d.saves),
    10
  );
  const niceMax = Math.ceil(maxTotal / 50) * 50;

  const width = 620;
  const height = 250;
  const padLeft = 44;
  const padRight = 16;
  const padTop = 20;
  const padBottom = 50;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const step = chartW / data.length;
  const barW = Math.min(54, step * 0.56);

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Grafik perbandingan engagement antarunggahan"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const val = Math.round(niceMax * ratio);
          const y = padTop + chartH - ratio * chartH;
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#EAE4DA"
                strokeDasharray={ratio === 0 ? undefined : '3 3'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#7A7E7B] text-[11px] font-mono tabular-nums"
              >
                {val}
              </text>
            </g>
          );
        })}

        {data.map((item, idx) => {
          const total = item.likes + item.comments + item.shares + item.saves;
          const x = padLeft + idx * step + (step - barW) / 2;

          const likesH = (item.likes / niceMax) * chartH;
          const savesH = (item.saves / niceMax) * chartH;
          const sharesH = (item.shares / niceMax) * chartH;
          const commentsH = (item.comments / niceMax) * chartH;

          const baseBottom = padTop + chartH;
          const yLikes = baseBottom - likesH;
          const ySaves = yLikes - savesH;
          const yShares = ySaves - sharesH;
          const yComments = yShares - commentsH;

          const shortLabel =
            item.label.length > 14 ? `${item.label.slice(0, 13)}…` : item.label;

          return (
            <g
              key={item.id}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect x={x} y={yLikes} width={barW} height={likesH} fill="#6D4AFF" />
              <rect x={x} y={ySaves} width={barW} height={savesH} fill="#2F855A" />
              <rect x={x} y={yShares} width={barW} height={sharesH} fill="#8FD3B2" />
              <rect
                x={x}
                y={yComments}
                width={barW}
                height={commentsH}
                rx={3}
                fill="#C4B5FD"
              />
              <text
                x={x + barW / 2}
                y={Math.max(padTop - 4, yComments - 6)}
                textAnchor="middle"
                className="fill-[#1F2421] text-[11px] font-mono font-semibold tabular-nums"
              >
                {total}
              </text>
              <text
                x={x + barW / 2}
                y={height - 26}
                textAnchor="middle"
                className="fill-[#5C615D] text-[11px]"
              >
                {shortLabel}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C615D]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#6D4AFF] inline-block" />
            <span>Likes</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#2F855A] inline-block" />
            <span>Saves</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#8FD3B2] inline-block" />
            <span>Shares</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#C4B5FD] inline-block" />
            <span>Komentar</span>
          </span>
        </div>

        {hoveredIdx !== null && data[hoveredIdx] && (
          <span className="font-mono tabular-nums text-[#1F2421]">
            {data[hoveredIdx].label}: {data[hoveredIdx].likes} like ·{' '}
            {data[hoveredIdx].comments} komentar · {data[hoveredIdx].shares} share ·{' '}
            {data[hoveredIdx].saves} save
          </span>
        )}
      </div>
    </div>
  );
}
