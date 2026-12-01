import { BASE_DAILY_ACTIVITY, BASE_HOURLY_ACTIVITY } from '../data/seedData';
import {
  ContentItem,
  ContentType,
  DailyActivityPoint,
  EngagementMetrics,
  EvaluationInsight,
  HourlyActivityPoint,
  TimeRecommendation,
} from '../types/planner';

const DAYS_INDO = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_INDO = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function getDayNameIndo(dateStr?: string): string {
  if (!dateStr) return 'Jumat';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return 'Jumat';
  const dt = new Date(y, m - 1, d);
  return DAYS_INDO[dt.getDay()] ?? 'Jumat';
}

export function formatTanggalIndo(dateStr?: string, withDay = false): string {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  const base = `${d} ${MONTHS_INDO[m - 1]} ${y}`;
  return withDay ? `${DAYS_INDO[dt.getDay()]}, ${base}` : base;
}

export function getMonthYearIndo(year: number, monthIndex: number): string {
  return `${MONTHS_INDO[monthIndex]} ${year}`;
}

export function getTotalEngagement(m: EngagementMetrics): number {
  return m.likes + m.comments + m.shares + m.saves;
}

export function getEngagementRate(m: EngagementMetrics, followersCount: number): number {
  const denom = m.reach > 0 ? m.reach : Math.max(followersCount, 1);
  const total = getTotalEngagement(m);
  return Number(((total / denom) * 100).toFixed(1));
}

export function getAdjustedDailyActivity(
  contentType: ContentType | 'Semua',
  targetAudience: string,
  publishedContents: ContentItem[],
  appliedInsight?: EvaluationInsight | null
): DailyActivityPoint[] {
  return BASE_DAILY_ACTIVITY.map((point) => {
    let bonus = 0;

    if (contentType === 'Reels' && (point.day === 'Jumat' || point.day === 'Sabtu')) {
      bonus += 4;
    } else if (contentType === 'Feed' && (point.day === 'Rabu' || point.day === 'Kamis')) {
      bonus += 5;
    } else if (contentType === 'Story' && (point.day === 'Senin' || point.day === 'Minggu')) {
      bonus += 6;
    }

    if (targetAudience.includes('Ibu Rumah Tangga') && (point.day === 'Rabu' || point.day === 'Sabtu')) {
      bonus += 4;
    } else if (targetAudience.includes('Pekerja') && (point.day === 'Jumat' || point.day === 'Kamis')) {
      bonus += 3;
    }

    // Factor in actual published posts on that day
    const matchingPosts = publishedContents.filter(
      (c) => getDayNameIndo(c.scheduledDate || c.plannedDate) === point.day
    );
    let actualBoost = 0;
    if (matchingPosts.length > 0) {
      const avgActual =
        matchingPosts.reduce((sum, c) => sum + getTotalEngagement(c.engagement), 0) /
        matchingPosts.length;
      actualBoost = Math.min(8, Math.round((avgActual - 300) / 60));
    }

    if (appliedInsight && appliedInsight.bestDay === point.day) {
      bonus += 4;
    }

    const activityIndex = Math.max(40, Math.min(99, point.activityIndex + bonus + actualBoost));
    const avgInteractions = Math.max(120, Math.round(point.avgInteractions * (activityIndex / point.activityIndex)));
    const avgEngagementRate = Number(
      Math.max(2.5, point.avgEngagementRate + (bonus + actualBoost) * 0.12).toFixed(1)
    );

    return {
      ...point,
      activityIndex,
      avgInteractions,
      avgEngagementRate,
    };
  });
}

export function getAdjustedHourlyActivity(
  contentType: ContentType | 'Semua',
  targetAudience: string,
  appliedInsight?: EvaluationInsight | null
): HourlyActivityPoint[] {
  return BASE_HOURLY_ACTIVITY.map((slot) => {
    let shift = 0;

    if (contentType === 'Story' && (slot.hour === '12:00' || slot.hour === '15:00')) {
      shift += 8;
    } else if (contentType === 'Reels' && (slot.hour === '19:00' || slot.hour === '20:00')) {
      shift += 4;
    } else if (contentType === 'Feed' && (slot.hour === '12:00' || slot.hour === '18:00')) {
      shift += 5;
    }

    if (targetAudience.includes('Ibu Rumah Tangga') && (slot.hour === '09:00' || slot.hour === '12:00')) {
      shift += 7;
    } else if (targetAudience.includes('Pekerja') && (slot.hour === '18:00' || slot.hour === '19:00')) {
      shift += 3;
    }

    if (appliedInsight && appliedInsight.bestTime.slice(0, 2) === slot.hour.slice(0, 2)) {
      shift += 4;
    }

    const activityScore = Math.max(30, Math.min(99, slot.activityScore + shift));
    const engagementScore = Math.max(28, Math.min(98, slot.engagementScore + shift));

    return {
      ...slot,
      activityScore,
      engagementScore,
    };
  });
}

export function computeTimeRecommendations(
  content: ContentItem,
  allContents: ContentItem[],
  followersCount: number,
  appliedInsight?: EvaluationInsight | null,
  customThresholdShift = 0
): TimeRecommendation[] {
  const published = allContents.filter((c) => c.status === 'Sudah dipublikasikan');
  const daily = getAdjustedDailyActivity(
    content.contentType,
    content.targetAudience,
    published,
    appliedInsight
  );
  const hourly = getAdjustedHourlyActivity(
    content.contentType,
    content.targetAudience,
    appliedInsight
  );

  const sortedDays = [...daily].sort((a, b) => b.activityIndex - a.activityIndex);
  const sortedHours = [...hourly].sort((a, b) => b.activityScore - a.activityScore);

  const priorityBonus = content.priority === 'Tinggi' ? 3 : content.priority === 'Sedang' ? 1 : -2;

  const candidatePairs = [
    { dayObj: sortedDays[0], hourObj: sortedHours[0], minuteOffset: '00' },
    { dayObj: sortedDays[1], hourObj: sortedHours[0], minuteOffset: '30' },
    { dayObj: sortedDays[0], hourObj: sortedHours[1], minuteOffset: '00' },
    { dayObj: sortedDays[2], hourObj: sortedHours[2], minuteOffset: '00' },
  ];

  const targetDate = content.scheduledDate || content.plannedDate;

  return candidatePairs.map((pair, idx) => {
    const timeStr = `${pair.hourObj.hour.slice(0, 2)}:${pair.minuteOffset}`;
    const rawScore = Math.round(
      pair.dayObj.activityIndex * 0.52 +
        pair.hourObj.activityScore * 0.48 +
        priorityBonus -
        idx * 3 +
        customThresholdShift
    );
    const matchScore = Math.max(55, Math.min(98, rawScore));

    const hasConflict = allContents.some(
      (other) =>
        other.id !== content.id &&
        other.status === 'Terjadwal' &&
        other.scheduledDate === targetDate &&
        other.scheduledTime === timeStr
    );

    const baseReach = Math.round(followersCount * (0.45 + matchScore / 180));
    const typeMultiplier =
      content.contentType === 'Reels' ? 1.35 : content.contentType === 'Feed' ? 1.0 : 0.82;
    const estimatedReach = Math.round(baseReach * typeMultiplier);
    const estimatedEngagement = Math.round(
      estimatedReach * (pair.dayObj.avgEngagementRate / 100) * (matchScore / 90)
    );

    const reasonParts = [
      `Aktivitas audiens ${pair.dayObj.day} (${pair.dayObj.activityIndex}/100)`,
      `Slot ${pair.hourObj.label.toLowerCase()} (${timeStr} WIB)`,
    ];
    if (content.priority === 'Tinggi') {
      reasonParts.push('Diprioritaskan untuk konten bobot tinggi');
    }

    return {
      id: `rec-${idx + 1}`,
      day: pair.dayObj.day,
      time: timeStr,
      matchScore,
      estimatedReach,
      estimatedEngagement,
      reason: reasonParts.join(' · '),
      hasConflict,
    };
  });
}

export interface EvaluationSummary {
  rankedContents: Array<ContentItem & { totalEngagement: number; engagementRate: number }>;
  bestContent: (ContentItem & { totalEngagement: number; engagementRate: number }) | null;
  bestDay: string;
  bestTime: string;
  bestContentType: ContentType;
  avgEngagement: number;
  nextSuggestionText: string;
}

export function computeEvaluationSummary(
  allContents: ContentItem[],
  followersCount: number
): EvaluationSummary {
  const published = allContents.filter((c) => c.status === 'Sudah dipublikasikan');

  const ranked = published
    .map((c) => ({
      ...c,
      totalEngagement: getTotalEngagement(c.engagement),
      engagementRate: getEngagementRate(c.engagement, followersCount),
    }))
    .sort((a, b) => b.totalEngagement - a.totalEngagement);

  if (ranked.length === 0) {
    return {
      rankedContents: [],
      bestContent: null,
      bestDay: 'Jumat',
      bestTime: '19:00',
      bestContentType: 'Reels',
      avgEngagement: 0,
      nextSuggestionText:
        'Belum ada konten berstatus Sudah dipublikasikan. Simulasikan publikasi konten terlebih dahulu untuk mendapatkan evaluasi performa.',
    };
  }

  const bestContent = ranked[0];
  const avgEngagement = Math.round(
    ranked.reduce((sum, item) => sum + item.totalEngagement, 0) / ranked.length
  );

  // Aggregate by day
  const dayScores: Record<string, { sum: number; count: number }> = {};
  const hourScores: Record<string, { sum: number; count: number }> = {};
  const typeScores: Record<ContentType, { sum: number; count: number }> = {
    Feed: { sum: 0, count: 0 },
    Reels: { sum: 0, count: 0 },
    Story: { sum: 0, count: 0 },
  };

  for (const item of ranked) {
    const day = getDayNameIndo(item.scheduledDate || item.plannedDate);
    const time = item.scheduledTime || item.recommendedTime || '19:00';
    dayScores[day] = dayScores[day] || { sum: 0, count: 0 };
    dayScores[day].sum += item.totalEngagement;
    dayScores[day].count += 1;

    hourScores[time] = hourScores[time] || { sum: 0, count: 0 };
    hourScores[time].sum += item.totalEngagement;
    hourScores[time].count += 1;

    typeScores[item.contentType].sum += item.totalEngagement;
    typeScores[item.contentType].count += 1;
  }

  const bestDay =
    Object.entries(dayScores).sort(
      (a, b) => b[1].sum / b[1].count - a[1].sum / a[1].count
    )[0]?.[0] || 'Jumat';

  const bestTime =
    Object.entries(hourScores).sort(
      (a, b) => b[1].sum / b[1].count - a[1].sum / a[1].count
    )[0]?.[0] || '19:00';

  const bestContentType =
    (Object.entries(typeScores)
      .filter(([, val]) => val.count > 0)
      .sort((a, b) => b[1].sum / b[1].count - a[1].sum / a[1].count)[0]?.[0] as ContentType) ||
    'Reels';

  const nextSuggestionText = `Berdasarkan ${ranked.length} konten yang telah dipublikasikan, format ${bestContentType} pada hari ${bestDay} pukul ${bestTime} WIB menghasilkan interaksi rata-rata tertinggi (${bestContent.totalEngagement} interaksi pada "${bestContent.title}"). Disarankan menjadwalkan konten promo prioritas tinggi berikutnya di rentang jam tersebut.`;

  return {
    rankedContents: ranked,
    bestContent,
    bestDay,
    bestTime,
    bestContentType,
    avgEngagement,
    nextSuggestionText,
  };
}
